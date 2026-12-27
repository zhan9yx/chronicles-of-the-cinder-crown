/**
 * @file src/content/packs/flora/exotic_cavern_and_mire_flora/exoticFloraA.js
 * Three museum-grade rare sub-biome flora & crystal-botanical landmarks:
 *   1. `flr_exo_mistfen_lantern_willow` (`mistfen_willow_mire`)
 *   2. `flr_exo_deepwell_spore_bell_grove` (`deepwell_underdark_cavern`)
 *   3. `flr_exo_cinder_obsidian_bloom` (`cinder_charred_thicket`)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * grounded at y = 0 on both LOD0 and LOD1, even 2x2 emissive_rune accents.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  drawWillowFrondWithPod,
  evalCatmullRom,
  finalizeExoticFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampBracketFungus,
  stampCrystalPetal,
  stampEllipsoid,
  stampEvenBlock2,
  stampFoliageCloud,
  stampHexBasaltColumn,
} from './exoticFloraHelpers.js';

export const MISTFEN_WILLOW_ID = 'flr_exo_mistfen_lantern_willow';
export const SPORE_BELL_GROVE_ID = 'flr_exo_deepwell_spore_bell_grove';
export const OBSIDIAN_BLOOM_ID = 'flr_exo_cinder_obsidian_bloom';

// ============================================================================
// 1. Mistfen Lantern Willow (`mistfen_willow_mire`)
//    Gnarled moss-buttressed marsh willow arch whose drooping teal-emerald
//    fronds terminate in glowing golden-jade nectar pods over dry bog hummocks.
// ============================================================================

const MW_DIM_X = 114;
const MW_DIM_Y = 108;
const MW_DIM_Z = 94;
const MW_CX = 57;
const MW_CZ = 47;
const MW_MATS = ['soil', 'sand', 'stone', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const MW_PEAT = [0x231e16, 0x2d261b, 0x382f22, 0x45392a];
const MW_SILT = [0x6b604a, 0x7a6e54, 0x5c523f];
const MW_COBBLE = [0x46514b, 0x56625b, 0x67746c, 0x79867d];
const MW_BARK = [0x2b291f, 0x393627, 0x494432, 0x59523c, 0x696148];
const MW_HEARTWOOD = [0x54422c, 0x6d5638, 0x856a46, 0x9b7e54];
const MW_MOSS = [0x244625, 0x315c2f, 0x40733a, 0x538a46, 0x669f54];
const MW_WILLOW_CANOPY = [0x153b36, 0x1d4f46, 0x276659, 0x35806c, 0x489c7f, 0x63b793];
const MW_WILLOW_FROND = [0x1b4c45, 0x256459, 0x337f6e, 0x469b83, 0x61b898];
const MW_CALYX_SILK = [0x336e62, 0x4b9482, 0x73bca3];
const MW_NECTAR_POD = [0x6fe8a4, 0xcaf283, 0xfff0a2];
const MW_FUNGUS_TOP = [0x6e4425, 0x8f5d32, 0xb57b45, 0xd49c62];
const MW_FUNGUS_UNDER = [0xa88a62, 0xc4a77a, 0xd9bf94];

const paintWillowBark = paint('timber', 0x494432, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
const paintBogStone = paint('ashlar', 0x5a665f, { blockW: 8, courseH: 6, mortar: false, variance: 0.08 });

export function buildMistfenLanternWillow(opts = {}) {
  const g = new VoxelCraftGrid(MW_DIM_X, MW_DIM_Y, MW_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MW_MATS,
  });

  // Two dry moss-topped bog hummocks bridged by a sunken dry peat causeway (zero static water)
  for (let z = 6; z < MW_DIM_Z - 6; z += 1) {
    for (let x = 6; x < MW_DIM_X - 6; x += 1) {
      const dxL = (x - (MW_CX - 22)) / 24;
      const dzL = (z - (MW_CZ - 3)) / 23;
      const dxR = (x - (MW_CX + 23)) / 21;
      const dzR = (z - (MW_CZ + 4)) / 21;
      const angL = Math.atan2(dzL, dxL);
      const angR = Math.atan2(dzR, dxR);
      const lobeL = 1 + Math.sin(angL * 3 + 0.5) * 0.14 + Math.cos(angL * 5 - 0.8) * 0.07;
      const lobeR = 1 + Math.cos(angR * 3 - 0.6) * 0.13 + Math.sin(angR * 4 + 0.9) * 0.08;
      const dL = Math.sqrt(dxL * dxL + dzL * dzL) / lobeL;
      const dR = Math.sqrt(dxR * dxR + dzR * dzR) / lobeR;
      // Connecting low dry bog saddle across central trail
      const bx = (x - MW_CX) / 28;
      const bz = (z - (MW_CZ + 1)) / 18;
      const dBridge = Math.hypot(bx, bz);
      if (dL > 1.0 && dR > 1.0 && dBridge > 0.95) continue;

      const hL = dL <= 1 ? (1 - dL * dL) * 7.5 : 0;
      const hR = dR <= 1 ? (1 - dR * dR) * 6.0 : 0;
      const hB = dBridge <= 0.95 ? (1 - (dBridge / 0.95) ** 2) * 2.4 : 0;
      const h = Math.max(1, Math.round(Math.max(hL, hR, hB) + Math.sin(x * 0.22 - z * 0.18) * 0.6));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = Math.sin(x * 0.17 + z * 0.14) * 0.4 + Math.cos(z * 0.23 - x * 0.09) * 0.3;
          const n = hash3(x, y, z, 113);
          if (h >= 3 && patch > -0.15) {
            g.set(x, y, z, pick(MW_MOSS, clamp(0.28 + h / 11 + (n - 0.5) * 0.25, 0, 0.99)), 'foliage');
          } else if (patch > -0.35) {
            g.set(x, y, z, pick(MW_SILT, n), 'sand');
          } else {
            g.set(x, y, z, pick(MW_PEAT, n), 'soil');
          }
        } else {
          g.set(x, y, z, pick(MW_PEAT, hash3(x, y, z, 71)), 'soil');
        }
      }
    }
  }

  // Damp mossy granite river cobbles embedded in hummock flanks
  const cobbles = [
    [MW_CX - 34, 2.5, MW_CZ + 10, 5.2, 3.6, 4.4],
    [MW_CX - 10, 2.0, MW_CZ - 15, 4.6, 3.1, 4.0],
    [MW_CX + 35, 2.5, MW_CZ - 5, 4.8, 3.4, 4.1],
    [MW_CX + 12, 2.0, MW_CZ + 18, 4.4, 2.8, 3.8],
    [MW_CX - 22, 2.2, MW_CZ - 19, 4.0, 2.6, 3.6],
  ];
  for (let i = 0; i < cobbles.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz] = cobbles[i];
    stampEllipsoid(g, cx, cy, cz, rx, ry, rz, (vx, vy, vz, nx, ny, nz) => {
      if (ny > 0.42 && hash3(vx, vy, vz, 307 + i) > 0.34) {
        return { color: pick(MW_MOSS, clamp(0.45 + ny * 0.4, 0, 0.99)), mat: 'foliage' };
      }
      return { color: paintBogStone(vx, vy, vz), mat: 'stone' };
    });
  }

  const barkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 149);
    const upward = dy > r * 0.45;
    if (upward && t > 0.08 && n > 0.48) {
      return { color: pick(MW_MOSS, clamp(0.25 + n * 0.65, 0, 0.99)), mat: 'foliage' };
    }
    const baseCol = paintWillowBark(vx, vy, vz);
    const sunMix = clamp(0.18 + (dx * 0.08 + dy * 0.12 + dz * 0.08) + t * 0.25 + (n - 0.5) * 0.25, 0, 0.99);
    return { color: sunMix > 0.7 ? MW_BARK[4] : sunMix < 0.22 ? MW_BARK[0] : baseCol, mat: 'timber' };
  };

  // Hero gnarled primary arch trunk sweeping from left hummock up across the center and arching down to right hummock!
  const archPts = [
    [MW_CX - 23, 2, MW_CZ - 3],
    [MW_CX - 26, 22, MW_CZ - 6],
    [MW_CX - 17, 46, MW_CZ - 2],
    [MW_CX - 1, 61, MW_CZ + 1],
    [MW_CX + 16, 55, MW_CZ + 4],
    [MW_CX + 26, 34, MW_CZ + 6],
    [MW_CX + 23, 3, MW_CZ + 4],
  ];
  drawTube(g, archPts, 7.6, 5.2, barkSample, {
    steps: 78,
    fluteAmp: 1.5,
    fluteFreq: 6,
    fluteTwist: 0.16,
    radiusFn: (t) => {
      if (t < 0.18) return lerp(8.4, 5.8, t / 0.18);
      if (t < 0.52) return lerp(5.8, 4.4, (t - 0.18) / 0.34);
      if (t < 0.84) return lerp(4.4, 3.6, (t - 0.52) / 0.32);
      return lerp(3.6, 6.2, (t - 0.84) / 0.16);
    },
    minThick2: true,
  });

  // Heavy mossy splayed buttress roots gripping left & right bog mounds
  const buttresses = [
    [[MW_CX - 25, 18, MW_CZ - 4], [MW_CX - 33, 9, MW_CZ - 9], [MW_CX - 40, 1, MW_CZ - 12]],
    [[MW_CX - 24, 16, MW_CZ + 1], [MW_CX - 31, 8, MW_CZ + 10], [MW_CX - 36, 1, MW_CZ + 15]],
    [[MW_CX - 20, 15, MW_CZ - 5], [MW_CX - 16, 7, MW_CZ - 14], [MW_CX - 14, 1, MW_CZ - 20]],
    [[MW_CX - 20, 12, MW_CZ + 1], [MW_CX - 14, 6, MW_CZ + 8], [MW_CX - 11, 1, MW_CZ + 12]],
    [[MW_CX + 26, 17, MW_CZ + 6], [MW_CX + 34, 8, MW_CZ + 11], [MW_CX + 38, 1, MW_CZ + 13]],
    [[MW_CX + 24, 14, MW_CZ + 3], [MW_CX + 31, 7, MW_CZ - 5], [MW_CX + 35, 1, MW_CZ - 10]],
    [[MW_CX + 20, 13, MW_CZ + 6], [MW_CX + 14, 6, MW_CZ + 13], [MW_CX + 11, 1, MW_CZ + 17]],
  ];
  for (const pts of buttresses) {
    drawTube(g, pts, 3.8, 1.8, barkSample, { steps: 26, fluteAmp: 0.6, fluteFreq: 4, minThick2: true });
  }

  // Sweeping upper crown boughs supporting tiered weeping canopy pads
  const boughs = [
    [[MW_CX - 19, 44, MW_CZ - 3], [MW_CX - 29, 60, MW_CZ - 9], [MW_CX - 36, 71, MW_CZ - 6]],
    [[MW_CX - 14, 51, MW_CZ - 2], [MW_CX - 18, 70, MW_CZ + 8], [MW_CX - 14, 79, MW_CZ + 14]],
    [[MW_CX - 3, 60, MW_CZ + 1], [MW_CX - 4, 77, MW_CZ - 10], [MW_CX + 2, 85, MW_CZ - 12]],
    [[MW_CX + 8, 58, MW_CZ + 2], [MW_CX + 18, 73, MW_CZ - 5], [MW_CX + 29, 77, MW_CZ - 9]],
    [[MW_CX + 18, 52, MW_CZ + 4], [MW_CX + 29, 62, MW_CZ + 12], [MW_CX + 37, 66, MW_CZ + 13]],
    [[MW_CX - 2, 61, MW_CZ + 2], [MW_CX + 5, 76, MW_CZ + 13], [MW_CX + 12, 81, MW_CZ + 16]],
  ];
  for (const pts of boughs) {
    drawTube(g, pts, 3.6, 1.8, barkSample, { steps: 30, fluteAmp: 0.5, fluteFreq: 5, minThick2: true });
  }

  // Exposed warm heartwood knot scar on inner arch knee
  stampEllipsoid(g, MW_CX - 18, 28, MW_CZ + 1, 2.2, 4.2, 2.2, (vx, vy, vz, nx, ny, nz) => ({
    color: pick(MW_HEARTWOOD, clamp(0.35 + ny * 0.35 + Math.sin(vy * 0.7) * 0.15, 0, 0.99)),
    mat: 'endgrain',
  }));

  // Layered chestnut bracket shelf fungi hugging both damp willow piers
  const fungiSpecs = [
    [MW_CX - 25, 16, MW_CZ + 2, Math.PI * 0.7, 6.2, 2],
    [MW_CX - 24, 24, MW_CZ + 3, Math.PI * 0.52, 5.4, 2],
    [MW_CX - 27, 32, MW_CZ - 2, Math.PI * 0.95, 4.8, 1],
    [MW_CX - 21, 11, MW_CZ + 3, Math.PI * 0.38, 4.4, 1],
    [MW_CX + 24, 15, MW_CZ + 8, Math.PI * 0.32, 5.6, 2],
    [MW_CX + 27, 23, MW_CZ + 2, -Math.PI * 0.25, 4.9, 1],
    [MW_CX + 21, 9, MW_CZ + 8, Math.PI * 0.55, 4.2, 1],
  ];
  for (let i = 0; i < fungiSpecs.length; i += 1) {
    const [fx, fy, fz, ang, r, t] = fungiSpecs[i];
    stampBracketFungus(g, fx, fy, fz, ang, r, t, MW_FUNGUS_TOP, MW_FUNGUS_UNDER, { seed: 41 + i * 17 });
  }

  // Lush asymmetrical tiered teal-emerald willow canopy clouds (richer Z-depth & organic wind-swept crest)
  const canopyPads = [
    [MW_CX - 11, 86, MW_CZ - 2, 23, 11.2, 22, 0.16],
    [MW_CX - 28, 74, MW_CZ - 7, 17, 9.4, 18, 0.05],
    [MW_CX - 15, 79, MW_CZ + 15, 16, 8.8, 16, 0.09],
    [MW_CX + 19, 76, MW_CZ - 7, 18, 9.5, 18, 0.10],
    [MW_CX + 29, 67, MW_CZ + 12, 16, 8.6, 17, 0.02],
    [MW_CX + 7, 80, MW_CZ + 17, 15, 8.4, 16, 0.12],
    [MW_CX - 18, 65, MW_CZ - 16, 15, 8.0, 15, -0.03],
    [MW_CX + 3, 70, MW_CZ - 17, 16, 8.4, 16, 0.06],
  ];
  for (let i = 0; i < canopyPads.length; i += 1) {
    const [px, py, pz, rx, ry, rz, bias] = canopyPads[i];
    stampFoliageCloud(g, px, py, pz, rx, ry, rz, MW_WILLOW_CANOPY, {
      seed: 101 + i * 29,
      lobes: 5 + (i % 3),
      flatBottom: 0.56,
      skirtR: 0.36,
      blockQ: 3,
      crownBias: bias,
    });
  }

  // Drooping 2-vox-thick teal-emerald willow fronds terminating in even-aligned golden-jade nectar pods!
  // Kept predominantly around perimeter so the central marsh arch remains dramatically open.
  const frondSpecs = [
    [MW_CX - 39, 71, MW_CZ - 8, 36, -2, -1, true],
    [MW_CX - 36, 69, MW_CZ + 4, 42, -1, 1, true],
    [MW_CX - 28, 70, MW_CZ + 16, 38, 0, 2, true],
    [MW_CX - 17, 74, MW_CZ + 22, 46, 0, 2, true],
    [MW_CX - 5, 77, MW_CZ + 22, 34, 1, 1, true],
    [MW_CX + 9, 74, MW_CZ + 23, 44, 1, 2, true],
    [MW_CX + 23, 68, MW_CZ + 21, 36, 2, 1, true],
    [MW_CX + 39, 63, MW_CZ + 15, 38, 2, 1, true],
    [MW_CX + 41, 64, MW_CZ + 2, 32, 2, 0, true],
    [MW_CX + 31, 70, MW_CZ - 11, 44, 2, -1, true],
    [MW_CX + 23, 73, MW_CZ - 18, 38, 1, -2, true],
    [MW_CX + 9, 75, MW_CZ - 21, 40, 0, -2, true],
    [MW_CX - 6, 73, MW_CZ - 22, 34, -1, -2, true],
    [MW_CX - 21, 68, MW_CZ - 20, 42, -1, -1, true],
    [MW_CX - 34, 65, MW_CZ - 17, 30, -2, -1, true],
    // Inner arch curtain wisps (higher, framing archway top without blocking walk-through!)
    [MW_CX - 10, 74, MW_CZ + 6, 22, -1, 1, true],
    [MW_CX + 4, 76, MW_CZ - 6, 24, 0, -1, true],
    [MW_CX + 13, 70, MW_CZ + 9, 21, 1, 1, true],
  ];
  for (let i = 0; i < frondSpecs.length; i += 1) {
    const [fx, fy, fz, len, sx, sz, hasPod] = frondSpecs[i];
    // Scan upward until solid canopy pad is hit so every frond bridges securely with 0 floating voxels
    let hitY = -1;
    for (let y = fy - 4; y < MW_DIM_Y - 4; y += 1) {
      if (g.isSolid(fx, y, fz)) {
        hitY = y;
        break;
      }
    }
    const anchorY = hitY >= 0 ? hitY : fy;
    drawWillowFrondWithPod(g, fx, anchorY, fz, len, MW_WILLOW_FROND, {
      seed: 311 + i * 23,
      swayX: sx,
      swayZ: sz,
      hasPod,
      calyxPal: MW_CALYX_SILK,
      podPal: MW_NECTAR_POD,
    });
  }

  // Basal broad marsh leaves & tiny glowing bog-nectar buds anchoring both dry hummocks
  const leafClusters = [
    [MW_CX - 31, MW_CZ + 12, 1.9, 13],
    [MW_CX - 13, MW_CZ + 14, 0.9, 12],
    [MW_CX - 29, MW_CZ - 16, -2.1, 12],
    [MW_CX + 30, MW_CZ + 15, 0.8, 13],
    [MW_CX + 14, MW_CZ - 8, -1.6, 11],
    [MW_CX + 32, MW_CZ - 11, -0.7, 12],
  ];
  for (let i = 0; i < leafClusters.length; i += 1) {
    const [ox, oz, ang, len] = leafClusters[i];
    const by = findSurfaceY(g, ox, oz, 16, 2);
    const p0 = [ox, by, oz];
    const p1 = [ox + Math.cos(ang) * len * 0.45, by + 7, oz + Math.sin(ang) * len * 0.45];
    const p2 = [ox + Math.cos(ang) * len, by + 3, oz + Math.sin(ang) * len];
    drawTube(g, [p0, p1, p2], 2.0, 1.0, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(MW_MOSS, clamp(0.32 + t * 0.55, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 14, minThick2: true });
    if (i % 2 === 0) {
      const gx = Math.floor((ox + Math.cos(ang) * 4) / 2) * 2;
      const gz = Math.floor((oz + Math.sin(ang) * 4) / 2) * 2;
      const gy = findSurfaceY(g, gx, gz, 14, 2);
      safeSet(g, gx, gy + 1, gz, MW_CALYX_SILK[0], 'silk');
      safeSet(g, gx + 1, gy + 1, gz, MW_CALYX_SILK[0], 'silk');
      safeSet(g, gx, gy + 1, gz + 1, MW_CALYX_SILK[1], 'silk');
      safeSet(g, gx + 1, gy + 1, gz + 1, MW_CALYX_SILK[1], 'silk');
      stampEvenBlock2(g, gx, gy + 2, gz, MW_NECTAR_POD[1], 'emissive_rune');
    }
  }

  return finalizeExoticFloraGrid(MISTFEN_WILLOW_ID, g, opts, 'mistfen_willow_mire');
}

// ============================================================================
// 2. Deepwell Spore-Bell Grove (`deepwell_underdark_cavern`)
//    Tiered subterranean cluster of 3 giant translucent-violet umbrella spore-bells
//    on ribbed fluted stalks with glowing cyan gill undersides & toadstool saplings.
// ============================================================================

const SB_DIM_X = 104;
const SB_DIM_Y = 118;
const SB_DIM_Z = 104;
const SB_CX = 52;
const SB_CZ = 52;
const SB_MATS = ['stone', 'ashlar', 'soil', 'sand', 'plaster', 'glaze', 'silk', 'foliage', 'emissive_rune'];

const SB_SLATE = [0x1c222e, 0x262e3d, 0x333c4f, 0x414c63];
const SB_HUMUS = [0x1a1d28, 0x242838, 0x2e3447];
const SB_QUARTZ_GRIT = [0x5d6e82, 0x76899e, 0x91a6ba];
const SB_STALK = [0x8f829c, 0xa89ab8, 0xc3b7d1, 0xdad0e5];
const SB_VELUM = [0x6e4a8c, 0x8f66b0, 0xb48cd4];
const SB_BELL_GLAZE = [0x2f1947, 0x48266d, 0x673996, 0x8953be, 0xab78dc, 0xcba6f0];
const SB_GILL_CYAN = [0x2bc4db, 0x62ebfa, 0xb8f9ff];
const SB_CAVE_MOSS = [0x1b4742, 0x26635b, 0x378276, 0x4da393];

const paintCavernSlate = paint('ashlar', 0x2b3446, { blockW: 10, courseH: 6, mortar: false, variance: 0.08 });
const paintFungalStalk = paint('plaster', 0xb6a8c6, { plane: 'xy', variance: 0.06 });

function stampSporeBell(g, cx, topY, cz, radius, bellH, tiltX, tiltZ, seed) {
  const ir = Math.ceil(radius + 2);
  const cosT = 1 / Math.hypot(1, tiltX, tiltZ);

  // Outer translucent-violet umbrella bell dome (glaze) with cohesive glossy cap bands & scalloped lip
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const scallop = 1.0 + Math.sin(ang * 10 + seed) * 0.055 + Math.cos(ang * 5 - seed) * 0.035;
      const rn = dist / (radius * scallop);
      if (rn > 1.02) continue;

      const tiltOff = dx * tiltX + dz * tiltZ;
      const domeY = Math.cos(rn * Math.PI * 0.52) * bellH - Math.pow(rn, 2.2) * 3.0;
      // Thicker solid shell guarantees glowing cyan gill ribs underneath NEVER poke through the dome top
      const shellThick = rn < 0.3 ? 5.0 : rn < 0.78 ? 3.6 : 2.8;
      const outerY = Math.round(topY + (domeY + tiltOff) * cosT);
      const innerY = Math.round(outerY - shellThick);

      for (let vy = innerY; vy <= outerY; vy += 1) {
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        const isUnder = vy === innerY && rn > 0.16 && rn < 0.94;
        // Larger cohesive circular orchid-violet spots on crown instead of high-frequency confetti
        const qx = Math.floor((dx + 1) / 4);
        const qz = Math.floor((dz + 1) / 4);
        const spot = hash2(qx + seed, qz - seed, 211);
        const isSpot = vy >= outerY - 1 && spot > 0.78 && rn > 0.22 && rn < 0.78;
        if (isUnder) {
          g.set(vx, vy, vz, SB_BELL_GLAZE[0], 'glaze');
        } else if (isSpot) {
          g.set(vx, vy, vz, SB_BELL_GLAZE[5], 'glaze');
        } else if (rn > 0.88 && vy <= innerY + 1) {
          // Subtle pale lavender rim highlight framing glowing cyan underside
          g.set(vx, vy, vz, SB_BELL_GLAZE[3], 'glaze');
        } else {
          const rib = Math.sin(ang * 10 + seed) * 0.05;
          const shade = clamp(0.18 + (1 - rn) * 0.58 + (vy === outerY ? 0.14 : -0.1) + rib, 0, 0.99);
          g.set(vx, vy, vz, pick(SB_BELL_GLAZE, shade), 'glaze');
        }
      }
    }
  }

  // Glowing cyan radial gill lamellae suspended STRICTLY underneath the bell (zero top poke-through!)
  const gillCount = radius >= 16 ? 12 : radius >= 12 ? 10 : 8;
  for (let gi = 0; gi < gillCount; gi += 1) {
    const a = (gi / gillCount) * Math.PI * 2 + seed * 0.17;
    const steps = Math.ceil(radius * 0.9);
    for (let s = 4; s <= steps; s += 2) {
      const rn = s / radius;
      const gx = cx + Math.cos(a) * s;
      const gz = cz + Math.sin(a) * s;
      const domeY = Math.cos(rn * Math.PI * 0.52) * bellH - Math.pow(rn, 2.2) * 3.0;
      const shellThick = rn < 0.3 ? 5.0 : rn < 0.78 ? 3.6 : 2.8;
      // Sit gills cleanly beneath innerY so dome top stays solid violet glaze
      const gy = topY + (domeY + (gx - cx) * tiltX + (gz - cz) * tiltZ) * cosT - shellThick - 0.8;
      const ex = Math.floor(gx / 2) * 2;
      const ey = Math.floor(gy / 2) * 2;
      const ez = Math.floor(gz / 2) * 2;
      const glowCol = rn > 0.65 ? SB_GILL_CYAN[2] : rn > 0.4 ? SB_GILL_CYAN[1] : SB_GILL_CYAN[0];
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (g.inBounds(ex + dx, ey, ez + dz)) g.set(ex + dx, ey, ez + dz, glowCol, 'emissive_rune');
          if (g.inBounds(ex + dx, ey + 1, ez + dz) && !g.isSolid(ex + dx, ey + 1, ez + dz)) {
            g.set(ex + dx, ey + 1, ez + dz, glowCol, 'emissive_rune');
          }
          // Bridge seamlessly upward to underside dark glaze (stop on first solid voxel, never overwrite top!)
          for (let by = ey + 2; by <= ey + 5; by += 1) {
            if (!g.inBounds(ex + dx, by, ez + dz)) break;
            if (g.isSolid(ex + dx, by, ez + dz)) break;
            g.set(ex + dx, by, ez + dz, SB_BELL_GLAZE[0], 'glaze');
          }
        }
      }
    }
  }
}

export function buildDeepwellSporeBellGrove(opts = {}) {
  const g = new VoxelCraftGrid(SB_DIM_X, SB_DIM_Y, SB_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: SB_MATS,
  });

  // Terraced dark blue-slate basalt shelf grounded solid y = 0..2
  for (let z = 8; z < SB_DIM_Z - 8; z += 1) {
    for (let x = 8; x < SB_DIM_X - 8; x += 1) {
      const nx = (x - SB_CX) / 38;
      const nz = (z - SB_CZ) / 35;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + Math.sin(ang * 4 + 0.3) * 0.12 + Math.cos(ang * 3 - 0.8) * 0.11;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const terrace = d < 0.45 ? 10 : d < 0.72 ? 6 : 3;
      const edgeStep = Math.round(Math.sin(x * 0.25 + z * 0.2) * 0.7 + (1 - d) * 3.0);
      const h = Math.max(1, terrace + edgeStep - (d > 0.85 ? 2 : 0));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 223);
          const vein = Math.abs(Math.sin(x * 0.13 - z * 0.16));
          if (d > 0.35 && d < 0.82 && n > 0.56) {
            g.set(x, y, z, pick(SB_CAVE_MOSS, clamp(0.28 + n * 0.65, 0, 0.99)), 'foliage');
          } else if (vein < 0.12) {
            g.set(x, y, z, pick(SB_QUARTZ_GRIT, n), 'sand');
          } else if (d < 0.62 && n > 0.38) {
            g.set(x, y, z, pick(SB_HUMUS, n), 'soil');
          } else {
            g.set(x, y, z, paintCavernSlate(x, y, z), 'stone');
          }
        } else if (y >= h - 2 && d > 0.52) {
          g.set(x, y, z, paintCavernSlate(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, pick(SB_SLATE, clamp(y / 14 + (hash3(x, y, z, 19) - 0.5) * 0.2, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Three stepped fluted fungal stalks + translucent-violet umbrella spore-bells
  const bells = [
    {
      name: 'hero',
      pts: [
        [SB_CX + 3, 2, SB_CZ - 5],
        [SB_CX + 1, 28, SB_CZ - 7],
        [SB_CX + 5, 58, SB_CZ - 3],
        [SB_CX + 2, 85, SB_CZ - 2],
      ],
      r0: 6.2,
      r1: 3.4,
      bellR: 20,
      bellH: 18,
      tiltX: 0.08,
      tiltZ: 0.12,
      velumT: 0.72,
      seed: 13,
    },
    {
      name: 'mid_left',
      pts: [
        [SB_CX - 10, 2, SB_CZ + 4],
        [SB_CX - 18, 22, SB_CZ + 7],
        [SB_CX - 22, 46, SB_CZ + 6],
        [SB_CX - 20, 62, SB_CZ + 4],
      ],
      r0: 4.8,
      r1: 2.8,
      bellR: 15,
      bellH: 14,
      tiltX: -0.22,
      tiltZ: 0.10,
      velumT: 0.68,
      seed: 37,
    },
    {
      name: 'low_right',
      pts: [
        [SB_CX + 12, 2, SB_CZ + 10],
        [SB_CX + 19, 17, SB_CZ + 13],
        [SB_CX + 22, 34, SB_CZ + 14],
        [SB_CX + 20, 44, SB_CZ + 13],
      ],
      r0: 4.2,
      r1: 2.4,
      bellR: 12,
      bellH: 11,
      tiltX: 0.24,
      tiltZ: 0.18,
      velumT: 0.65,
      seed: 61,
    },
  ];

  for (const b of bells) {
    const samples = drawTube(
      g,
      b.pts,
      b.r0,
      b.r1,
      (vx, vy, vz, dx, dy, dz, r, t) => {
        const ang = Math.atan2(dz, dx);
        const ridge = Math.cos(ang * 8 + vy * 0.14);
        const baseTone = clamp(0.28 + t * 0.45 + ridge * 0.16, 0, 0.99);
        const pCol = t > 0.2 ? pick(SB_STALK, baseTone) : paintFungalStalk(vx, vy, vz);
        return { color: pCol, mat: 'plaster' };
      },
      {
        steps: 56,
        fluteAmp: 1.05,
        fluteFreq: 8,
        fluteTwist: 0.14,
        radiusFn: (t) => {
          if (t < 0.2) return lerp(b.r0 * 1.18, b.r0 * 0.78, t / 0.2);
          if (t < 0.85) return lerp(b.r0 * 0.78, b.r1, (t - 0.2) / 0.65);
          return lerp(b.r1, b.r1 * 1.45, (t - 0.85) / 0.15);
        },
        minThick2: true,
      }
    );

    // Flared silky violet velum ring collar beneath each cap
    const vSample = samples[Math.floor(samples.length * b.velumT)];
    const [vx0, vy0, vz0] = vSample;
    for (let dy = -2; dy <= 1; dy += 1) {
      const rRing = (b.r1 + 1.8) + (1 - dy) * 0.75;
      const ir = Math.ceil(rRing + 1);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const dist = Math.hypot(dx, dz);
          const wave = Math.sin(Math.atan2(dz, dx) * 7 + b.seed) * 0.55;
          if (dist >= rRing - 1.7 + wave && dist <= rRing + 0.5 + wave) {
            safeSet(g, vx0 + dx, vy0 + dy, vz0 + dz, pick(SB_VELUM, clamp(0.25 + (dy + 2) * 0.22, 0, 0.99)), 'silk');
          }
        }
      }
    }

    const topPt = b.pts[b.pts.length - 1];
    const bellBaseY = topPt[1] - Math.round(b.bellH * 0.12);
    // Solidly bridge fluted stalk apex into the bell inner crown dome so all 3 bells are 6-connected
    for (let ay = Math.round(topPt[1] - 4); ay <= Math.round(bellBaseY + b.bellH * 0.98); ay += 1) {
      const rPlug = ay > bellBaseY + b.bellH * 0.65 ? b.r1 * 1.15 : b.r1 * 1.38;
      const irP = Math.ceil(rPlug);
      for (let dz = -irP; dz <= irP; dz += 1) {
        for (let dx = -irP; dx <= irP; dx += 1) {
          if (dx * dx + dz * dz <= rPlug * rPlug + 0.2) {
            const isCap = ay >= bellBaseY + b.bellH * 0.85;
            safeSet(
              g,
              topPt[0] + dx,
              ay,
              topPt[2] + dz,
              isCap ? SB_BELL_GLAZE[2] : pick(SB_STALK, 0.55),
              isCap ? 'glaze' : 'plaster'
            );
          }
        }
      }
    }
    stampSporeBell(g, topPt[0], bellBaseY, topPt[2], b.bellR, b.bellH, b.tiltX, b.tiltZ, b.seed);
  }

  // Cluster of speckled toadstool saplings ringing the basalt base
  const saplings = [
    [-22, -14, 15, 5.2],
    [-11, 21, 13, 4.6],
    [2, 23, 18, 5.8],
    [26, -7, 16, 5.4],
    [14, -22, 14, 4.8],
    [-28, -2, 12, 4.2],
    [-4, -24, 19, 6.2],
  ];
  for (let i = 0; i < saplings.length; i += 1) {
    const [dx, dz, h, capR] = saplings[i];
    const ox = SB_CX + dx;
    const oz = SB_CZ + dz;
    const by = findSurfaceY(g, ox, oz, 18, 2);
    const leanX = Math.sign(dx) * 1.8;
    const leanZ = Math.sign(dz) * 1.5;
    drawTube(g, [[ox, Math.max(0, by - 1), oz], [ox + leanX, by + h, oz + leanZ]], 1.9, 1.3, (vx, vy, vz, ddx, ddy, ddz, r, t) => ({
      color: pick(SB_STALK, clamp(0.35 + t * 0.45, 0, 0.99)),
      mat: 'plaster',
    }), { steps: 14, minThick2: true });
    const tx = ox + leanX;
    const ty = by + h;
    const tz = oz + leanZ;
    stampEllipsoid(g, tx, ty + 1, tz, capR, capR * 0.62, capR, (vx, vy, vz, nx, ny, nz) => {
      if (ny < -0.1) return null;
      const spot = hash2(Math.floor(vx / 2), Math.floor(vz / 2), 347 + i);
      return {
        color: spot > 0.78 && ny > 0.25 ? SB_BELL_GLAZE[5] : pick(SB_BELL_GLAZE, clamp(0.24 + ny * 0.55, 0, 0.99)),
        mat: 'glaze',
      };
    });
    // Even 2x2 glowing cyan spore heart directly under sapling cap
    stampEvenBlock2(g, tx, ty - 1, tz, SB_GILL_CYAN[1], 'emissive_rune');
    safeSet(g, Math.floor(tx / 2) * 2, Math.floor((ty - 1) / 2) * 2 + 2, Math.floor(tz / 2) * 2, SB_BELL_GLAZE[1], 'glaze');
  }

  return finalizeExoticFloraGrid(SPORE_BELL_GROVE_ID, g, opts, 'deepwell_underdark_cavern');
}

// ============================================================================
// 3. Cinder Obsidian Bloom (`cinder_charred_thicket`)
//    Volcanic dark-basalt fissure mound crowned by radiating faceted obsidian
//    crystal petals cradling a blazing ember-amber geothermal lotus core
//    (ZERO static magma fluid!) and charred ash-ferns.
// ============================================================================

const OB_DIM_X = 104;
const OB_DIM_Y = 96;
const OB_DIM_Z = 104;
const OB_CX = 52;
const OB_CZ = 52;
const OB_MATS = ['stone', 'ashlar', 'soil', 'sand', 'glaze', 'timber', 'foliage', 'emissive_rune'];

const OB_BASALT = [0x17181d, 0x20222a, 0x2c2f38, 0x393d47];
const OB_ASH = [0x26211e, 0x332c27, 0x453b34];
const OB_PUMICE = [0x594d44, 0x6e5f54, 0x827265];
const OB_OBSIDIAN = [0x090b10, 0x12151f, 0x1c2130, 0x2a3147, 0x3b4461];
const OB_OBSIDIAN_EDGE = 0x566282;
const OB_OBSIDIAN_INNER = 0x6e2614;
const OB_EMBER = [0xc93506, 0xf26714, 0xffa824, 0xffe478];
const OB_CHARRED_STEM = [0x1d1a18, 0x2b2622, 0x3b332c];
const OB_ASH_FERN = [0x2b2b27, 0x3d3b32, 0x544d3e, 0x70583f];

const paintVolcBasalt = paint('ashlar', 0x262932, { blockW: 8, courseH: 6, mortar: false, variance: 0.08 });

export function buildCinderObsidianBloom(opts = {}) {
  const g = new VoxelCraftGrid(OB_DIM_X, OB_DIM_Y, OB_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: OB_MATS,
  });

  // Cracked dark volcanic basalt & pumice fissure mound grounded solid y = 0..2
  for (let z = 8; z < OB_DIM_Z - 8; z += 1) {
    for (let x = 8; x < OB_DIM_X - 8; x += 1) {
      const nx = (x - OB_CX) / 36;
      const nz = (z - OB_CZ) / 36;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + Math.sin(ang * 5 + 0.4) * 0.1 + Math.cos(ang * 3 - 0.5) * 0.09;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;
      const crag = Math.sin(x * 0.25) * Math.cos(z * 0.23) * 1.4;
      const h = Math.max(1, Math.round((1 - d * d) * 13 + 3 + crag));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 281);
          if (d > 0.65 && n > 0.45) {
            g.set(x, y, z, pick(OB_ASH, n), 'soil');
          } else if (d > 0.48 && n > 0.72) {
            g.set(x, y, z, pick(OB_PUMICE, n), 'sand');
          } else {
            g.set(x, y, z, paintVolcBasalt(x, y, z), 'stone');
          }
        } else {
          g.set(x, y, z, pick(OB_BASALT, clamp(y / 16 + (hash3(x, y, z, 43) - 0.5) * 0.2, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Hexagonal basalt column buttresses anchoring mound flanks
  const hexCols = [
    [-25, -14, 5.2, 16],
    [26, -12, 4.8, 19],
    [-22, 20, 4.6, 13],
    [23, 19, 5.0, 15],
    [2, -26, 4.4, 17],
    [-3, 27, 4.2, 12],
  ];
  for (let i = 0; i < hexCols.length; i += 1) {
    const [dx, dz, rad, h] = hexCols[i];
    stampHexBasaltColumn(
      g,
      OB_CX + dx,
      OB_CZ + dz,
      rad,
      h,
      (vx, vy, vz, rn, yn) => ({ color: pick(OB_BASALT, clamp(0.18 + yn * 0.55 + (1 - rn) * 0.15, 0, 0.99)), mat: 'ashlar' }),
      (vx, vy, vz, rn) => ({ color: rn > 0.72 ? OB_BASALT[3] : OB_BASALT[2], mat: 'ashlar' }),
      17 + i * 5
    );
  }

  // Radiating dry fissure veins carrying glowing ember-amber emissive_rune (ZERO static magma!)
  // Oriented visibly around front, sides, and back slopes of the volcanic basalt mound.
  for (let vi = 0; vi < 6; vi += 1) {
    const a = (vi / 6) * Math.PI * 2 + 0.52;
    for (let r = 8; r <= 31; r += 2) {
      const wobble = Math.sin(r * 0.32 + vi * 1.9) * 1.9;
      const fx = OB_CX + Math.cos(a) * r - Math.sin(a) * wobble;
      const fz = OB_CZ + Math.sin(a) * r + Math.cos(a) * wobble;
      const sy = findSurfaceY(g, fx, fz, 24, 3);
      const ex = Math.floor(fx / 2) * 2;
      const ez = Math.floor(fz / 2) * 2;
      const ey = Math.floor((sy + 0.5) / 2) * 2;
      const col = r < 17 ? OB_EMBER[2] : r < 25 ? OB_EMBER[1] : OB_EMBER[0];
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (g.inBounds(ex + dx, ey, ez + dz)) g.set(ex + dx, ey, ez + dz, col, 'emissive_rune');
          if (g.inBounds(ex + dx, Math.max(0, ey - 1), ez + dz)) {
            g.set(ex + dx, Math.max(0, ey - 1), ez + dz, OB_BASALT[0], 'stone');
          }
        }
      }
    }
  }

  // Carved caldera ashlar pedestal supporting lotus heart at exact even height
  const baseY = 14;
  for (let y = baseY - 4; y <= baseY + 2; y += 1) {
    const rad = y >= baseY ? 10 : 12;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          safeSet(g, OB_CX + dx, y, OB_CZ + dz, pick(OB_BASALT, y === baseY + 2 ? 0.6 : 0.25), 'ashlar');
        }
      }
    }
  }

  // Outer whorl of 7 sweeping faceted obsidian crystal petals
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.15;
    const bx = OB_CX + Math.cos(a) * 6.5;
    const bz = OB_CZ + Math.sin(a) * 6.5;
    const len = 38 + (i % 3) * 5;
    stampCrystalPetal(g, [bx, baseY + 1, bz], a, 0.92, 0.42, len, 6.8, 2.2, {
      palette: OB_OBSIDIAN,
      edgeColor: OB_OBSIDIAN_EDGE,
      innerColor: OB_OBSIDIAN_INNER,
      mat: 'glaze',
      cup: 1.25,
    });
  }

  // Inner steeper whorl of 5 angled obsidian crystal petals with warm fire-reflected inner rims
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.62;
    const bx = OB_CX + Math.cos(a) * 4.5;
    const bz = OB_CZ + Math.sin(a) * 4.5;
    const len = 32 + (i % 2) * 4;
    stampCrystalPetal(g, [bx, baseY + 2, bz], a, 1.18, 0.82, len, 5.2, 2.0, {
      palette: OB_OBSIDIAN,
      edgeColor: 0x9e4c2c,
      innerColor: 0x873216,
      mat: 'glaze',
      cup: 1.1,
    });
  }

  // Blazing ember-amber geothermal lotus core (even 2x2x2-aligned crystal segments + arched stamens)
  for (let ly = 0; ly < 22; ly += 2) {
    const t = ly / 20;
    const r = Math.max(2, Math.round(Math.sin(Math.pow(t, 0.72) * Math.PI) * 6.5 + (t < 0.35 ? 2 : 0)));
    const col = t > 0.72 ? OB_EMBER[3] : t > 0.42 ? OB_EMBER[2] : t > 0.16 ? OB_EMBER[1] : OB_EMBER[0];
    for (let dz = -r; dz <= r; dz += 2) {
      for (let dx = -r; dx <= r; dx += 2) {
        if (dx * dx + dz * dz <= r * r + 1.5) {
          stampEvenBlock2(g, OB_CX + dx, baseY + 2 + ly, OB_CZ + dz, col, 'emissive_rune');
        }
      }
    }
  }
  // 6 glowing amber crystal stamen arcs radiating from the lotus heart
  for (let si = 0; si < 6; si += 1) {
    const a = (si / 6) * Math.PI * 2 + 0.25;
    const pts = [
      [OB_CX + Math.cos(a) * 3, baseY + 14, OB_CZ + Math.sin(a) * 3],
      [OB_CX + Math.cos(a) * 10, baseY + 28, OB_CZ + Math.sin(a) * 10],
      [OB_CX + Math.cos(a) * 13, baseY + 38, OB_CZ + Math.sin(a) * 13],
    ];
    drawTube(g, pts, 1.4, 1.1, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: t > 0.65 ? OB_EMBER[3] : t > 0.3 ? OB_EMBER[2] : OB_EMBER[1],
      mat: 'emissive_rune',
    }), { steps: 18, minThick2: true });
    const tip = pts[2];
    stampEvenBlock2(g, tip[0], tip[1], tip[2], OB_EMBER[3], 'emissive_rune');
  }

  // Charred ash-ferns radiating around basalt mound base with curled tips
  const fernCount = 9;
  for (let fi = 0; fi < fernCount; fi += 1) {
    const a = (fi / fernCount) * Math.PI * 2 + 0.1;
    const rad = 18 + (fi % 2) * 5;
    const ox = Math.round(OB_CX + Math.cos(a) * rad);
    const oz = Math.round(OB_CZ + Math.sin(a) * rad);
    const by = findSurfaceY(g, ox, oz, 22, 2);
    const reach = 18 + (fi % 3) * 3;
    const p0 = [ox, Math.max(0, by - 1), oz];
    const p1 = [ox + Math.cos(a) * reach * 0.45, by + 13, oz + Math.sin(a) * reach * 0.45];
    const p2 = [ox + Math.cos(a) * reach * 0.9, by + 15, oz + Math.sin(a) * reach * 0.9];
    const p3 = [ox + Math.cos(a) * reach * 1.1, by + 9, oz + Math.sin(a) * reach * 1.1];
    const pts = drawTube(g, [p0, p1, p2, p3], 1.7, 1.0, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(OB_CHARRED_STEM, clamp(0.15 + t * 0.65, 0, 0.99)),
      mat: 'timber',
    }), { steps: 22, minThick2: true });
    const sx = -Math.sin(a);
    const sz = Math.cos(a);
    for (let k = 4; k < pts.length - 2; k += 3) {
      const [px, py, pz, , t] = pts[k];
      const w = (1 - Math.abs(t - 0.55) * 1.35) * 4.5 + 1.5;
      for (const side of [-1, 1]) {
        const edge = [px + sx * side * w, py + 0.6, pz + sz * side * w];
        bridgeLine(g, [px, py, pz], edge, (bx, by2, bz, bt) => ({
          color: pick(OB_ASH_FERN, clamp(0.18 + bt * 0.58 + t * 0.22, 0, 0.99)),
          mat: 'foliage',
        }));
        bridgeLine(g, [px, py + 1, pz], [edge[0], edge[1] + 1, edge[2]], (bx, by2, bz, bt) => ({
          color: pick(OB_ASH_FERN, clamp(0.28 + bt * 0.55, 0, 0.99)),
          mat: 'foliage',
        }));
      }
    }
  }

  return finalizeExoticFloraGrid(OBSIDIAN_BLOOM_ID, g, opts, 'cinder_charred_thicket');
}
