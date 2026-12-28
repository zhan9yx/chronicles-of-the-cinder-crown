/**
 * @file src/content/packs/flora/monumental_coral_reefs_and_kelp_groves/coralReefFloraA.js
 * Three vibrant coastal reef botanical landmarks (`coastal_saltmarsh_harbor`):
 *   1. `flr_reef_crimson_staghorn_coral_arch` (rarityTier: 2)
 *   2. `flr_reef_luminous_sea_anemone_cluster` (rarityTier: 3)
 *   3. `flr_reef_giant_kelp_ribbon_canopy` (rarityTier: 2)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * drawCalls <= 8, grounded at y = 0 on LOD0 & LOD1, even 2x2x2 emissive_rune tips.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  finalizeCoralFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampBarnacleCluster,
  stampBrainCoralDome,
  stampEllipsoid,
  stampEvenBlock2,
  stampKelpRibbon,
  stampReefRock,
  stampSeaFan,
} from './coralFloraHelpers.js';

export const STAGHORN_ARCH_ID = 'flr_reef_crimson_staghorn_coral_arch';
export const SEA_ANEMONE_ID = 'flr_reef_luminous_sea_anemone_cluster';
export const KELP_CANOPY_ID = 'flr_reef_giant_kelp_ribbon_canopy';

// ============================================================================
// 1. Crimson Staghorn Coral Arch (`coastal_saltmarsh_harbor`)
//    Branching crimson-and-tangerine staghorn coral fans arching over a dry
//    terraced limestone reef shelf studded with golden brain-coral domes,
//    encrusted violet-rose plates, barnacle volcano tufts, and sea-moss.
//    7 canonical solid material keys (<= 8 draw calls).
// ============================================================================

const SA_DIM_X = 104;
const SA_DIM_Y = 82;
const SA_DIM_Z = 78;
const SA_CX = 52;
const SA_CZ = 39;
const SA_MATS = ['sand', 'stone', 'ashlar', 'scale', 'glaze', 'silk', 'foliage'];

const SA_LIMESTONE = [0x6e6858, 0x89816b, 0xa89f85, 0xc7bda0, 0xdcd3b8];
const SA_TIDE_STONE = [0x455852, 0x566c63, 0x6b8276];
const SA_SAND = [0xc2b28f, 0xd6c7a6, 0xe7dab9];
const SA_MOSS = [0x2a5743, 0x3b7154, 0x528d64, 0x6ca676];
const SA_CORAL_CRIMSON = [0x631122, 0x8d1b2d, 0xbe2b32, 0xe14834, 0xf2713a, 0xfa9e50, 0xfec97c];
const SA_CORAL_ALT = [0x781934, 0xa6263c, 0xd43d3e, 0xee6a42, 0xf89652, 0xfdc578];
const SA_BRAIN_GOLD = [0x8f6214, 0xb8841e, 0xdda834, 0xf2c852, 0xfbe082];
const SA_BRAIN_VALLEY = 0x54380c;
const SA_FAN_ROSE = [0x91305c, 0xbd4a79, 0xe27297, 0xf6a4ba];
const SA_BARNACLE = [0xaba596, 0xc8c2b4, 0xe3dfd4];

const paintLimestone = paint('ashlar', 0xb2a88d, { blockW: 9, courseH: 5, mortar: false, variance: 0.08 });
const paintCoralPlate = paint('scale', 0xc24c78, { variance: 0.08 });

export function buildCrimsonStaghornCoralArch(opts = {}) {
  const g = new VoxelCraftGrid(SA_DIM_X, SA_DIM_Y, SA_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: SA_MATS,
  });

  // 1) Terraced coastal limestone reef base (explicit even min / odd max X & Z, flat y=0 footing)
  for (let z = 8; z <= 69; z += 1) {
    for (let x = 8; x <= 95; x += 1) {
      const dxL = (x - (SA_CX - 22)) / 24;
      const dzL = (z - (SA_CZ + 1)) / 25;
      const dxR = (x - (SA_CX + 23)) / 23;
      const dzR = (z - (SA_CZ - 1)) / 24;
      const dxC = (x - SA_CX) / 38;
      const dzC = (z - SA_CZ) / 24;

      const angL = Math.atan2(dzL, dxL);
      const angR = Math.atan2(dzR, dxR);
      const lobeL = 1 + Math.sin(angL * 3 + 0.4) * 0.12 + Math.cos(angL * 5 - 0.7) * 0.06;
      const lobeR = 1 + Math.cos(angR * 3 - 0.5) * 0.11 + Math.sin(angR * 4 + 0.8) * 0.06;

      const dL = Math.hypot(dxL, dzL) / lobeL;
      const dR = Math.hypot(dxR, dzR) / lobeR;
      const dC = Math.hypot(dxC, dzC);
      if (dL > 1.0 && dR > 1.0 && dC > 0.94) continue;

      const hL = dL <= 1 ? Math.pow(1 - dL * dL, 0.75) * 11.5 : 0;
      const hR = dR <= 1 ? Math.pow(1 - dR * dR, 0.75) * 9.5 : 0;
      const hC = dC <= 0.94 ? Math.pow(1 - (dC / 0.94) ** 2, 0.85) * 4.2 : 0;
      // Stepped limestone wave terraces
      const hStep = Math.floor(Math.max(hL, hR, hC) / 2.2) * 2.2 + ((Math.max(hL, hR, hC) % 2.2) > 1.0 ? 1.2 : 0);
      const h = Math.max(1, Math.round(hStep + Math.sin(x * 0.19 - z * 0.15) * 0.45));

      for (let y = 0; y <= h; y += 1) {
        if (y === 0 || (y <= 2 && Math.max(dL, dR) > 0.82)) {
          g.set(x, y, z, pick(SA_TIDE_STONE, hash3(x, y, z, 19)), 'stone');
        } else if (y === h) {
          const patch = hash2(Math.floor(x / 2), Math.floor(z / 2), 43);
          if (h <= 4 && patch > 0.34) {
            g.set(x, y, z, pick(SA_SAND, patch), 'sand');
          } else if (h >= 5 && patch > 0.68) {
            g.set(x, y, z, pick(SA_MOSS, clamp(0.28 + patch * 0.55, 0, 0.99)), 'foliage');
          } else if (h >= 8 && patch < 0.24) {
            g.set(x, y, z, paintCoralPlate(x, y, z), 'scale');
          } else {
            g.set(x, y, z, paintLimestone(x, y, z), 'ashlar');
          }
        } else {
          g.set(x, y, z, pick(SA_LIMESTONE, clamp(0.22 + (y / 14) * 0.55 + (hash3(x, y, z, 29) - 0.5) * 0.18, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Ensure crisp even-odd outer X/Z pairs (>= 2 voxels per boundary 2x2x2 block) for 0.00% LOD1 drift
  const rockAnchors = [
    [SA_CX - 34, 3, SA_CZ + 4, 8, 5, 7, 17],
    [SA_CX + 35, 3, SA_CZ - 5, 7, 4.5, 6.5, 29],
    [SA_CX - 4, 2, SA_CZ + 20, 7, 3.6, 5.5, 41],
    [SA_CX + 6, 2, SA_CZ - 19, 6.5, 3.8, 5.5, 53],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of rockAnchors) {
    stampReefRock(g, rx, ry, rz, sx, sy, sz, SA_LIMESTONE, SA_MOSS, {
      seed,
      mat: 'stone',
      capMat: 'foliage',
      capThresh: 0.56,
      terraceSteps: 3,
      paintFn: paintLimestone,
    });
  }

  const coralSample = (pal, seed) => (vx, vy, vz) => {
    const q = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), seed);
    const heightNorm = clamp((vy - 6) / 60, 0, 1);
    const tone = clamp(heightNorm * 0.88 + (q - 0.5) * 0.14, 0, 0.99);
    const mat = heightNorm > 0.86 ? 'silk' : 'glaze';
    return { color: pick(pal, tone), mat };
  };

  // 2) Hero sweeping crimson-and-tangerine staghorn arch spanning left & right terraces
  const archMain = [
    [SA_CX - 25, 7, SA_CZ + 1],
    [SA_CX - 27, 25, SA_CZ - 2],
    [SA_CX - 16, 46, SA_CZ - 1],
    [SA_CX + 1, 56, SA_CZ + 1],
    [SA_CX + 18, 49, SA_CZ + 2],
    [SA_CX + 26, 28, SA_CZ - 1],
    [SA_CX + 24, 6, SA_CZ - 2],
  ];
  drawTube(g, archMain, 5.4, 4.8, coralSample(SA_CORAL_CRIMSON, 101), {
    steps: 64,
    fluteAmp: 0.78,
    fluteFreq: 5,
    radiusFn: (t) => {
      if (t < 0.22) return lerp(6.0, 4.2, t / 0.22);
      if (t < 0.5) return lerp(4.2, 3.4, (t - 0.22) / 0.28);
      if (t < 0.78) return lerp(3.4, 3.8, (t - 0.5) / 0.28);
      return lerp(3.8, 5.6, (t - 0.78) / 0.22);
    },
    minThick2: true,
  });

  // Secondary crossing coral rib arch giving striking 3/4 depth from every angle
  const archRear = [
    [SA_CX - 19, 8, SA_CZ - 12],
    [SA_CX - 14, 28, SA_CZ - 14],
    [SA_CX + 2, 44, SA_CZ - 8],
    [SA_CX + 16, 32, SA_CZ + 6],
    [SA_CX + 18, 7, SA_CZ + 11],
  ];
  drawTube(g, archRear, 4.0, 3.6, coralSample(SA_CORAL_ALT, 117), {
    steps: 46,
    fluteAmp: 0.5,
    fluteFreq: 4,
    minThick2: true,
  });

  // 3) Branching antler-like staghorn tines erupting upward & outward from both arch shoulders!
  const antlers = [
    // Left crown antler fan
    [[SA_CX - 25, 22, SA_CZ - 2], [SA_CX - 34, 34, SA_CZ - 7], [SA_CX - 39, 49, SA_CZ - 9]],
    [[SA_CX - 32, 33, SA_CZ - 6], [SA_CX - 33, 44, SA_CZ + 3], [SA_CX - 31, 56, SA_CZ + 6]],
    [[SA_CX - 21, 38, SA_CZ - 2], [SA_CX - 26, 52, SA_CZ - 5], [SA_CX - 25, 65, SA_CZ - 3]],
    [[SA_CX - 25, 50, SA_CZ - 4], [SA_CX - 17, 60, SA_CZ - 10], [SA_CX - 12, 68, SA_CZ - 11]],
    // Crest crown antlers
    [[SA_CX - 9, 51, SA_CZ + 0], [SA_CX - 9, 61, SA_CZ + 6], [SA_CX - 6, 69, SA_CZ + 8]],
    [[SA_CX + 2, 55, SA_CZ + 1], [SA_CX + 4, 64, SA_CZ - 3], [SA_CX + 3, 71, SA_CZ - 4]],
    [[SA_CX + 12, 51, SA_CZ + 2], [SA_CX + 18, 61, SA_CZ + 7], [SA_CX + 21, 68, SA_CZ + 10]],
    // Right shoulder antlers
    [[SA_CX + 22, 38, SA_CZ + 1], [SA_CX + 31, 50, SA_CZ - 4], [SA_CX + 36, 61, SA_CZ - 7]],
    [[SA_CX + 30, 48, SA_CZ - 3], [SA_CX + 34, 56, SA_CZ + 5], [SA_CX + 37, 63, SA_CZ + 8]],
    [[SA_CX + 25, 25, SA_CZ - 1], [SA_CX + 35, 36, SA_CZ + 5], [SA_CX + 41, 46, SA_CZ + 7]],
    // Rear & front lower sprouting antlers
    [[SA_CX - 21, 18, SA_CZ + 8], [SA_CX - 26, 29, SA_CZ + 15], [SA_CX - 24, 39, SA_CZ + 18]],
    [[SA_CX + 18, 17, SA_CZ - 10], [SA_CX + 23, 28, SA_CZ - 16], [SA_CX + 22, 37, SA_CZ - 19]],
    [[SA_CX - 14, 24, SA_CZ - 14], [SA_CX - 19, 38, SA_CZ - 20], [SA_CX - 17, 48, SA_CZ - 21]],
    [[SA_CX + 16, 24, SA_CZ + 7], [SA_CX + 21, 35, SA_CZ + 16], [SA_CX + 20, 44, SA_CZ + 19]],
  ];
  for (let i = 0; i < antlers.length; i += 1) {
    const pts = antlers[i];
    const pal = i % 2 === 0 ? SA_CORAL_CRIMSON : SA_CORAL_ALT;
    drawTube(g, pts, 2.85, 1.5, coralSample(pal, 201 + i * 13), {
      steps: 24,
      minThick2: true,
    });
    // Rounded pale tangerine growth-tip bud (even-aligned 2x2x2 inside bud so LOD1 stays crisp)
    const tip = pts[pts.length - 1];
    const tx = Math.min(g.dimX - 2, Math.max(0, Math.round(tip[0])));
    const ty = Math.min(72, Math.max(0, Math.round(tip[1])));
    const tz = Math.min(g.dimZ - 2, Math.max(0, Math.round(tip[2])));
    stampEllipsoid(g, tx, ty, tz, 1.65, 1.65, 1.65, () => ({
      color: SA_CORAL_CRIMSON[SA_CORAL_CRIMSON.length - 1],
      mat: 'silk',
    }));
  }
  // Ensure highest antler tip finishes squarely on odd maxY=73 with 2x2x2 even-aligned cap
  stampEvenBlock2(g, SA_CX + 2, 72, SA_CZ - 4, SA_CORAL_CRIMSON[6], 'silk');
  // Soft rounded coastal tide-stone cobble lobes blending cleanly to even minZ=12 / odd maxZ=65 (comps=1, 0.00% drift)
  stampReefRock(g, SA_CX + 6.5, 0.5, 16.5, 5.2, 2.2, 4.5, SA_TIDE_STONE, SA_SAND, {
    seed: 71, mat: 'stone', capMat: 'sand', capThresh: 0.62,
  });
  stampReefRock(g, SA_CX - 3.5, 0.5, 60.5, 5.4, 2.2, 4.5, SA_TIDE_STONE, SA_SAND, {
    seed: 83, mat: 'stone', capMat: 'sand', capThresh: 0.62,
  });

  // 4) Nested golden brain coral domes with real carved labyrinthine grooves!
  const brainSpecs = [
    [SA_CX - 17, 10, SA_CZ + 11, 7.6, 5.6, 7.0, 11],
    [SA_CX + 17, 9, SA_CZ - 9, 6.8, 5.2, 6.2, 23],
    [SA_CX + 3, 5, SA_CZ + 10, 5.6, 4.4, 5.4, 37],
    [SA_CX - 28, 7, SA_CZ - 11, 5.2, 4.0, 4.8, 51],
  ];
  for (const [bx, by, bz, rx, ry, rz, seed] of brainSpecs) {
    const sy = findSurfaceY(g, bx, bz, 22, by - 3);
    stampBrainCoralDome(g, bx, sy + 1, bz, rx, ry, rz, SA_BRAIN_GOLD, SA_BRAIN_VALLEY, { seed });
  }

  // 5) Delicate rose-pink gorgonian sea fans flanking reef shelves
  stampSeaFan(g, [SA_CX - 29, findSurfaceY(g, SA_CX - 29, SA_CZ + 8, 22, 6), SA_CZ + 8], 0.6, 0.22, 18, 16, SA_FAN_ROSE, { seed: 31 });
  stampSeaFan(g, [SA_CX + 29, findSurfaceY(g, SA_CX + 29, SA_CZ + 7, 22, 6), SA_CZ + 7], -0.7, 0.18, 16, 14, SA_FAN_ROSE, { seed: 47 });
  stampSeaFan(g, [SA_CX - 6, findSurfaceY(g, SA_CX - 6, SA_CZ - 13, 22, 5), SA_CZ - 13], 2.8, 0.20, 14, 13, SA_FAN_ROSE, { seed: 61 });

  // 6) Barnacle volcano clusters clinging along reef steps & coral pillar bases
  stampBarnacleCluster(g, SA_CX - 33, findSurfaceY(g, SA_CX - 33, SA_CZ + 1, 16, 4), SA_CZ + 1, 5, SA_BARNACLE, 0x3b3832, 19);
  stampBarnacleCluster(g, SA_CX + 33, findSurfaceY(g, SA_CX + 33, SA_CZ - 3, 16, 4), SA_CZ - 3, 5, SA_BARNACLE, 0x3b3832, 37);
  stampBarnacleCluster(g, SA_CX + 11, findSurfaceY(g, SA_CX + 11, SA_CZ + 14, 16, 3), SA_CZ + 14, 4, SA_BARNACLE, 0x3b3832, 53);

  return finalizeCoralFloraGrid(STAGHORN_ARCH_ID, g, opts, 'coastal_saltmarsh_harbor');
}

// ============================================================================
// 2. Luminous Sea-Anemone Cluster (`coastal_saltmarsh_harbor`)
//    Sculpted DRY reef-stone basin ringed by 7 plush violet-and-teal anemone
//    crowns whose glowing aqua-gold tentacle tips (`emissive_rune`) survive
//    crisply at LOD1. 8 canonical solid material keys (<= 8 draw calls).
// ============================================================================

const AN_DIM_X = 76;
const AN_DIM_Y = 54;
const AN_DIM_Z = 72;
const AN_CX = 38;
const AN_CZ = 36;
const AN_MATS = ['stone', 'ashlar', 'sand', 'scale', 'silk', 'glaze', 'foliage', 'emissive_rune'];

const AN_REEF_STONE = [0x4c585c, 0x677270, 0x8a8e82, 0xb0ad9a, 0xcfc9b4];
const AN_SAND_FLOOR = [0xc9ba96, 0xded1ae, 0xede3c6];
const AN_MOSS = [0x224e42, 0x326a56, 0x48896d, 0x64a784];
const AN_STALK_VIOLET = [0x36184f, 0x522473, 0x723799, 0x934fb8];
const AN_TENTACLE_VIOLET = [0x4f2178, 0x7433a3, 0x9d4ec4, 0xc674dc];
const AN_TENTACLE_TEAL = [0x114f5e, 0x1a727f, 0x2a979c, 0x48beb8];
const AN_ORAL_DISK = [0x6d3588, 0x27858c, 0x5dc6bc];
const AN_TIP_AQUA_GOLD = [0x5cf2e8, 0xa2fce2, 0xffe272];

const paintBasinStone = paint('ashlar', 0x989686, { blockW: 8, courseH: 4, mortar: false, variance: 0.08 });

function stampSeaAnemone(g, basePos, stalkR, stalkH, tentCount, tentLen, pal, tipPal, seed) {
  const [bx, by, bz] = basePos;
  const topY = by + stalkH;
  const tiltX = (hash2(seed, 1, 7) - 0.5) * 2.2;
  const tiltZ = (hash2(seed, 2, 13) - 0.5) * 2.2;

  // Muscular fleshy pedal column (subtle vertical ribs)
  drawTube(g, [
    [bx, Math.max(0, by - 2), bz],
    [bx + tiltX * 0.45, by + stalkH * 0.5, bz + tiltZ * 0.45],
    [bx + tiltX, topY, bz + tiltZ],
  ], stalkR * 1.18, stalkR * 1.05, (vx, vy, vz, dx, dy, dz, _r, t) => {
    const rib = Math.cos(Math.atan2(dz, dx) * 9) * 0.14;
    return {
      color: pick(AN_STALK_VIOLET, clamp(0.18 + t * 0.52 + rib, 0, 0.99)),
      mat: t < 0.35 ? 'scale' : 'silk',
    };
  }, { steps: 16, fluteAmp: 0.55, fluteFreq: 7, minThick2: true });

  const ox = bx + tiltX;
  const oy = topY;
  const oz = bz + tiltZ;

  // Sculpted plush oral disk crown with recessed contrasting center ring
  stampEllipsoid(g, ox, oy + 0.6, oz, stalkR * 1.16, 1.85, stalkR * 1.16, (_vx, _vy, _vz, nx, ny, nz, d2) => {
    const r = Math.hypot(nx, nz);
    const isMouth = r < 0.34 && ny > 0;
    if (isMouth) return { color: AN_STALK_VIOLET[0], mat: 'scale' };
    return {
      color: pick(AN_ORAL_DISK, clamp(0.22 + (1 - d2) * 0.45 + (r > 0.6 ? 0.25 : 0), 0, 0.99)),
      mat: 'glaze',
    };
  });

  // Two concentric whorls: graceful fountain-cupped silhouette with unified luminous aqua-gold tips!
  for (let ring = 0; ring < 2; ring += 1) {
    const cnt = ring === 0 ? tentCount : Math.max(6, Math.round(tentCount * 0.6));
    const len = tentLen * (ring === 0 ? 1.05 : 0.78);
    const baseR = stalkR * (ring === 0 ? 0.96 : 0.56);
    const rise = ring === 0 ? len * 0.45 : len * 1.18;

    for (let i = 0; i < cnt; i += 1) {
      const ang = (i / cnt) * Math.PI * 2 + ring * 0.38 + seed * 0.4;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const wobble = Math.sin(i * 2.1 + seed) * 1.0;
      const p0 = [ox + ca * baseR, oy + 0.4, oz + sa * baseR];
      const p1 = [ox + ca * (baseR + len * 0.46) - sa * wobble * 0.35, oy + rise * 0.72, oz + sa * (baseR + len * 0.46) + ca * wobble * 0.35];
      const p2 = [ox + ca * (baseR + len * 0.92) + sa * wobble * 0.5, oy + rise + (ring === 0 ? -0.6 : 2.2), oz + sa * (baseR + len * 0.92) - ca * wobble * 0.5];

      drawTube(g, [p0, p1, p2], 1.25, 0.95, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
        color: pick(pal, clamp(0.14 + t * 0.80, 0, 0.99)),
        mat: t > 0.58 ? 'glaze' : 'silk',
      }), { steps: 10, minThick2: true });

      // Harmonious aqua rim glow on outer whorl, warm aqua-gold crown tips on inner whorl
      const tipColor = ring === 1 ? ((i & 1) === 0 ? tipPal[2] : tipPal[1]) : tipPal[0];
      stampEvenBlock2(g, p2[0], p2[1], p2[2], tipColor, 'emissive_rune');
      const px = Math.floor(p2[0] / 2) * 2;
      const py = Math.floor(p2[1] / 2) * 2;
      const pz = Math.floor(p2[2] / 2) * 2;
      bridgeLine(g, p1, [px, py, pz], () => ({ color: pal[pal.length - 1], mat: 'glaze' }));
    }
  }
}

export function buildLuminousSeaAnemoneCluster(opts = {}) {
  const g = new VoxelCraftGrid(AN_DIM_X, AN_DIM_Y, AN_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: AN_MATS,
  });

  // 1) DRY sculpted concave reef-stone basin (even min=6, odd max=69 X; even min=6, odd max=65 Z)
  for (let z = 6; z <= 65; z += 1) {
    for (let x = 6; x <= 69; x += 1) {
      const dx = (x - AN_CX) / 31;
      const dz = (z - AN_CZ) / 29;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.3) * 0.08 + Math.cos(ang * 3 - 0.6) * 0.06;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      // Raised craggy rim around concave dry shell-sand bowl interior
      const rimProfile = r < 0.56
        ? 4.0 + Math.pow(r / 0.56, 2) * 2.2
        : r < 0.80
          ? 6.2 + Math.sin(((r - 0.56) / 0.24) * Math.PI) * 5.8
          : Math.max(1.5, (1.0 - r) / 0.20 * 8.2);
      const h = Math.max(1, Math.round(rimProfile + Math.sin(ang * 5 + 0.9) * 1.1 * (r > 0.5 ? 1 : 0.2)));

      for (let y = 0; y <= h; y += 1) {
        if (y === h && r < 0.58) {
          g.set(x, y, z, pick(AN_SAND_FLOOR, hash2(Math.floor(x / 2), Math.floor(z / 2), 17)), 'sand');
        } else if (y === h && r >= 0.58 && r < 0.84) {
          const p = hash2(Math.floor(x / 2), Math.floor(z / 2), 31);
          if (p > 0.58) {
            g.set(x, y, z, pick(AN_MOSS, clamp(0.32 + p * 0.55, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, paintBasinStone(x, y, z), 'ashlar');
          }
        } else {
          const strata = Math.sin(y * 0.62 + x * 0.08 - z * 0.06) * 0.16;
          g.set(x, y, z, pick(AN_REEF_STONE, clamp(0.24 + (y / 14) * 0.52 + strata, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Sculpted dry pebble nodules inside basin center (zero static water!)
  stampEllipsoid(g, AN_CX - 3, 5, AN_CZ + 2, 4.4, 2.2, 3.8, (vx, vy, vz) => ({
    color: paintBasinStone(vx, vy, vz),
    mat: 'stone',
  }));
  stampEllipsoid(g, AN_CX + 5, 5, AN_CZ - 4, 3.2, 1.8, 3.0, (vx, vy, vz) => ({
    color: pick(AN_REEF_STONE, 0.62 + hash2(vx, vz, 11) * 0.25),
    mat: 'ashlar',
  }));

  // 2) Seven plush violet, orchid, and electric-teal sea-anemone crowns opening toward +Z to showcase the dry sandy basin
  const anemones = [
    [AN_CX - 14, AN_CZ - 10, 5.2, 17, 14, 9.2, AN_TENTACLE_VIOLET, 11],
    [AN_CX + 13, AN_CZ - 11, 4.8, 15, 12, 8.6, AN_TENTACLE_TEAL, 23],
    [AN_CX + 17, AN_CZ + 7, 4.4, 12, 12, 7.6, AN_TENTACLE_VIOLET, 37],
    [AN_CX - 16, AN_CZ + 8, 4.2, 11, 11, 7.2, AN_TENTACLE_TEAL, 51],
    [AN_CX - 10, AN_CZ + 16, 3.6, 7.5, 9, 6.2, AN_TENTACLE_VIOLET, 67],
    [AN_CX + 2, AN_CZ - 18, 4.0, 11.5, 11, 7.4, AN_TENTACLE_TEAL, 79],
    [AN_CX + 10, AN_CZ + 16, 3.5, 8.0, 9, 6.2, AN_TENTACLE_TEAL, 91],
  ];
  for (const [ax, az, sr, sh, cnt, len, pal, seed] of anemones) {
    const sy = findSurfaceY(g, ax, az, 20, 6);
    stampSeaAnemone(g, [ax, sy, az], sr, sh, cnt, len, pal, AN_TIP_AQUA_GOLD, seed);
  }

  // Pad top tentacle crown beacon at exact odd y max if needed via even-aligned glowing crown tip
  return finalizeCoralFloraGrid(SEA_ANEMONE_ID, g, opts, 'coastal_saltmarsh_harbor');
}

// ============================================================================
// 3. Giant Kelp Ribbon Canopy (`coastal_saltmarsh_harbor`)
//    Sweeping S-curved emerald-olive kelp fronds rising from a rock-clinging
//    holdfast root-crown with golden gas-bladder bulbs (`glaze`) and tiny
//    lavender shell clusters. 8 canonical solid material keys (<= 8 draw calls).
// ============================================================================

const KP_DIM_X = 88;
const KP_DIM_Y = 104;
const KP_DIM_Z = 82;
const KP_CX = 44;
const KP_CZ = 41;
const KP_MATS = ['stone', 'ashlar', 'sand', 'timber', 'foliage', 'glaze', 'scale', 'silk'];

const KP_BOULDER = [0x4c5657, 0x647070, 0x7e8a88, 0x9aa49e];
const KP_SAND = [0xc4b38e, 0xd9c8a3, 0xe8dac0];
const KP_HOLDFAST = [0x3c341d, 0x524828, 0x695d34, 0x7f7140];
const KP_KELP_DARK = [0x173c26, 0x205434, 0x2f7440, 0x49964c, 0x71b554, 0x9dcb5c];
const KP_KELP_BRIGHT = [0x1f5032, 0x2e7040, 0x48944c, 0x6fb453, 0x98c95a, 0xc2d868];
const KP_BLADDER_GOLD = [0xb97c18, 0xdc9d24, 0xf2bf42, 0xffdf72];
const KP_SHELL_LAVENDER = [0x7e6396, 0x9c80b4, 0xbaa0cf, 0xd8c6e8];
const KP_SHELL_LIP = [0xc4b2d4, 0xe6dced];

const paintKelpRock = paint('ashlar', 0x727e7b, { blockW: 8, courseH: 5, mortar: false, variance: 0.08 });
const paintHoldfast = paint('timber', 0x5a4f2c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });

function stampLavenderShellCluster(g, cx, cy, cz, count, seed) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + seed * 0.3;
    const dist = i === 0 ? 0 : 2.6 + hash2(i, seed, 19) * 2.4;
    const sx = cx + Math.cos(ang) * dist;
    const sz = cz + Math.sin(ang) * dist;
    const sy = findSurfaceY(g, sx, sz, 24, cy);
    const r = i === 0 ? 2.4 : 1.7 + hash2(i, seed, 31) * 0.6;
    stampEllipsoid(g, sx, sy + 1.0, sz, r * 1.15, r * 0.92, r, (_vx, _vy, _vz, nx, ny, nz) => {
      const whorl = Math.sin(Math.atan2(nz, nx) * 3 + ny * 4.5);
      if (whorl > 0.65) return { color: pick(KP_SHELL_LIP, clamp(0.4 + ny * 0.5, 0, 0.99)), mat: 'silk' };
      return { color: pick(KP_SHELL_LAVENDER, clamp(0.25 + ny * 0.45 + whorl * 0.16, 0, 0.99)), mat: 'scale' };
    });
  }
}

export function buildGiantKelpRibbonCanopy(opts = {}) {
  const g = new VoxelCraftGrid(KP_DIM_X, KP_DIM_Y, KP_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: KP_MATS,
  });

  // 1) Sculpted coastal reef boulder base with buff shell-sand aprons (even min=8, odd max=79 X; even min=8, odd max=73 Z)
  for (let z = 8; z <= 73; z += 1) {
    for (let x = 8; x <= 79; x += 1) {
      const dx = (x - KP_CX) / 35;
      const dz = (z - KP_CZ) / 32;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.5) * 0.11 + Math.cos(ang * 5 - 0.6) * 0.06;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const hCore = Math.pow(1 - r * r, 0.72) * 14.5;
      const h = Math.max(1, Math.round(hCore + Math.sin(x * 0.18 + z * 0.15) * 0.8));

      for (let y = 0; y <= h; y += 1) {
        if (y === h && r > 0.68) {
          g.set(x, y, z, pick(KP_SAND, hash2(Math.floor(x / 2), Math.floor(z / 2), 23)), 'sand');
        } else if (y === h && r <= 0.68 && hash2(Math.floor(x / 2), Math.floor(z / 2), 41) > 0.52) {
          g.set(x, y, z, pick(KP_KELP_DARK, clamp(0.18 + (1 - r) * 0.3, 0, 0.99)), 'foliage');
        } else {
          const t = clamp(0.18 + (y / 16) * 0.62 + (hash3(x, y, z, 13) - 0.5) * 0.14, 0, 0.99);
          g.set(x, y, z, y >= 4 ? paintKelpRock(x, y, z) : pick(KP_BOULDER, t), y >= 4 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Secondary shoulder boulders for rich coastal massing
  stampReefRock(g, KP_CX - 18, 4, KP_CZ + 12, 8.5, 5.8, 7.2, KP_BOULDER, KP_KELP_DARK, {
    seed: 17, mat: 'stone', capMat: 'foliage', capThresh: 0.48, terraceSteps: 3,
  });
  stampReefRock(g, KP_CX + 17, 3.5, KP_CZ - 11, 7.8, 5.2, 6.8, KP_BOULDER, KP_KELP_DARK, {
    seed: 29, mat: 'stone', capMat: 'foliage', capThresh: 0.50, terraceSteps: 3,
  });

  // 2) Tangled muscular holdfast root-crown (haptera) clutching the reef boulder
  const holdfastSample = (vx, vy, vz, _dx, _dy, _dz, _r, t) => ({
    color: t < 0.7 ? paintHoldfast(vx, vy, vz) : pick(KP_HOLDFAST, clamp(0.35 + t * 0.55, 0, 0.99)),
    mat: 'timber',
  });
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.25;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = KP_CX + ca * (18 + (i % 2) * 5);
    const rz = KP_CZ + sa * (17 + ((i + 1) % 2) * 4);
    drawTube(g, [
      [KP_CX + ca * 2, 21, KP_CZ + sa * 2],
      [KP_CX + ca * 10, 14.5 + (i % 2) * 1.5, KP_CZ + sa * 10],
      [rx, 4, rz],
      [rx + ca * 3, 1, rz + sa * 3],
    ], 2.9, 1.4, holdfastSample, { steps: 20, minThick2: true });
  }

  // Central braided holdfast knot collar
  stampEllipsoid(g, KP_CX, 16, KP_CZ, 7.2, 6.2, 6.8, (vx, vy, vz, nx, ny) => ({
    color: pick(KP_HOLDFAST, clamp(0.2 + (ny + 0.5) * 0.5 + Math.sin(vx * 0.6 + vz * 0.6) * 0.14, 0, 0.99)),
    mat: 'timber',
  }));

  // 3) Five towering S-curved kelp stipes spiraling upward with bulbous golden gas bladders & wide ruffled ribbons!
  const stalks = [
    { pts: [[KP_CX - 2, 16, KP_CZ], [KP_CX - 8, 38, KP_CZ - 5], [KP_CX - 4, 66, KP_CZ + 6], [KP_CX + 6, 88, KP_CZ + 2]], r0: 2.6, r1: 1.4, pal: KP_KELP_BRIGHT },
    { pts: [[KP_CX + 3, 16, KP_CZ + 2], [KP_CX + 12, 36, KP_CZ + 8], [KP_CX + 8, 62, KP_CZ - 4], [KP_CX - 6, 82, KP_CZ - 8]], r0: 2.4, r1: 1.3, pal: KP_KELP_DARK },
    { pts: [[KP_CX - 4, 15, KP_CZ - 3], [KP_CX - 14, 34, KP_CZ + 4], [KP_CX - 12, 56, KP_CZ - 6], [KP_CX - 18, 72, KP_CZ - 2]], r0: 2.2, r1: 1.25, pal: KP_KELP_BRIGHT },
    { pts: [[KP_CX + 2, 15, KP_CZ - 4], [KP_CX + 11, 32, KP_CZ - 10], [KP_CX + 18, 52, KP_CZ + 3], [KP_CX + 16, 68, KP_CZ + 10]], r0: 2.1, r1: 1.2, pal: KP_KELP_DARK },
    { pts: [[KP_CX, 15, KP_CZ + 4], [KP_CX - 3, 30, KP_CZ + 14], [KP_CX + 6, 48, KP_CZ + 16], [KP_CX + 2, 62, KP_CZ + 12]], r0: 2.0, r1: 1.2, pal: KP_KELP_BRIGHT },
  ];

  for (let s = 0; s < stalks.length; s += 1) {
    const { pts, r0, r1, pal } = stalks[s];
    const samples = drawTube(g, pts, r0, r1, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(KP_HOLDFAST, clamp(0.32 + t * 0.45, 0, 0.99)),
      mat: t < 0.5 ? 'timber' : 'foliage',
    }), { steps: 36, minThick2: true });

    // Attach sweeping ruffled kelp ribbons + prominent golden pneumatocyst bladders spiraling outward!
    const ribbonCount = s < 2 ? 5 : 4;
    for (let k = 0; k < ribbonCount; k += 1) {
      const f = 0.24 + (k / ribbonCount) * 0.72;
      const idx = Math.min(samples.length - 1, Math.round(f * (samples.length - 1)));
      const [sx, sy, sz] = samples[idx];
      const yaw = s * 1.15 + k * 2.18 + 0.3;
      const len = Math.min(24, lerp(23, 16, f) + (s === 0 && k === ribbonCount - 1 ? 2 : 0));
      const maxW = lerp(11.5, 8.2, f);
      const droop = lerp(11, 6, f);
      stampKelpRibbon(g, [sx, sy, sz], yaw, len, maxW, droop, pal, KP_BLADDER_GOLD, {
        seed: 31 + s * 19 + k * 7,
        twist: 0.85 + (k % 2) * 0.45,
        ruffleAmp: 1.4,
      });
    }

    // Crown golden bladder bulb at stipe apex
    const apex = pts[pts.length - 1];
    stampEvenBlock2(g, apex[0], apex[1], apex[2], KP_BLADDER_GOLD[3], 'glaze');
    stampEllipsoid(g, apex[0], apex[1] + 1, apex[2], 2.5, 2.8, 2.5, (_vx, _vy, _vz, _nx, ny, _nz, d2) => ({
      color: pick(KP_BLADDER_GOLD, clamp(0.32 + ny * 0.42 + (1 - d2) * 0.34, 0, 0.99)),
      mat: 'glaze',
    }));
  }

  // Natural rounded coastal limestone cobble apron blending smoothly to odd maxZ=75 (comps=1, 0.00% drift)
  stampReefRock(g, KP_CX + 0.5, 0.5, 69.5, 6.2, 2.4, 4.5, KP_BOULDER, KP_SAND, {
    seed: 91, mat: 'stone', capMat: 'sand', capThresh: 0.58,
  });

  // 4) Larger sculptural lavender whelk/turban shell clusters tucked in dry reef sand aprons
  stampLavenderShellCluster(g, KP_CX - 22, 3, KP_CZ + 18, 5, 17);
  stampLavenderShellCluster(g, KP_CX + 23, 3, KP_CZ + 11, 4, 31);
  stampLavenderShellCluster(g, KP_CX - 12, 3, KP_CZ - 22, 4, 47);

  return finalizeCoralFloraGrid(KELP_CANOPY_ID, g, opts, 'coastal_saltmarsh_harbor');
}
