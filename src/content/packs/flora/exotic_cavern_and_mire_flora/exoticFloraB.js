/**
 * @file src/content/packs/flora/exotic_cavern_and_mire_flora/exoticFloraB.js
 * Two museum-grade rare sub-biome flora & crystal-botanical landmarks:
 *   4. `flr_exo_emerald_fern_canopy_arch` (`ancient_dense_pinewood`)
 *   5. `flr_exo_frostpeak_ice_lotus_cluster` (`alpine_snowpeak`)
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
  evalCatmullRom,
  finalizeExoticFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampCrystalPetal,
  stampEllipsoid,
  stampEvenBlock2,
  stampFoliageCloud,
} from './exoticFloraHelpers.js';

export const FERN_ARCH_ID = 'flr_exo_emerald_fern_canopy_arch';
export const ICE_LOTUS_ID = 'flr_exo_frostpeak_ice_lotus_cluster';

// ============================================================================
// 4. Emerald Fern Canopy Arch (`ancient_dense_pinewood`)
//    Towering prehistoric giant emerald tree-fern twin arch framing a mossy
//    forest trail, with curled fiddlehead spirals, fibrous scaly trunks, and
//    pale-gold woodland dew-blossoms (`emissive_rune`).
// ============================================================================

const FA_DIM_X = 136;
const FA_DIM_Y = 122;
const FA_DIM_Z = 92;
const FA_CX = 68;
const FA_CZ = 46;
const FA_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'emissive_rune'];

const FA_LOAM = [0x2b2218, 0x3b2f21, 0x4b3c2a];
const FA_TRAIL_SAND = [0x857152, 0x998360, 0x705e44];
const FA_FLAGSTONE = [0x585e58, 0x6b726b, 0x7f867f, 0x494f49];
const FA_SCALY_BARK = [0x2f2116, 0x422f1f, 0x573e28, 0x6c4e33];
const FA_SCAR_RIM = [0x785a3a, 0x8f6c47, 0x5c422a];
const FA_MOSS = [0x1f4b26, 0x2c6632, 0x3d823e, 0x529e4c, 0x6cb85b];
const FA_FERN = [0x163b21, 0x20572c, 0x307838, 0x459944, 0x64b852, 0x8ad164];
const FA_FIDDLEHEAD = [0x265e2e, 0x3f8a3d, 0x6cb854, 0x9ad96e];
const FA_DEW_GOLD = [0xdde675, 0xf5e98e, 0xfff8c8];

const paintTrailStone = paint('ashlar', 0x6b726b, { plane: 'xz', blockW: 8, blockD: 8, mortar: false, variance: 0.08 });

function addGiantCompoundFrond(g, ox, oy, oz, dirAng, len, riseH, dropEnd, maxW, seed) {
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const sx = -sinA;
  const sz = cosA;
  const p0 = [ox, oy, oz];
  const p1 = [ox + cosA * len * 0.34, oy + riseH, oz + sinA * len * 0.34];
  const p2 = [ox + cosA * len * 0.72, oy + riseH * 0.72, oz + sinA * len * 0.72];
  const p3 = [ox + cosA * len, oy + riseH * 0.16 - dropEnd, oz + sinA * len];

  const rachisSamples = drawTube(g, [p0, p1, p2, p3], 1.8, 1.0, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(FA_FERN, clamp(0.18 + t * 0.42, 0, 0.99)),
    mat: t < 0.25 ? 'timber' : 'foliage',
  }), { steps: Math.max(28, Math.round(len * 0.9)), minThick2: true });

  // Staggered lush pinnate leaflet pairs (2-vox thick so they stay full and crisp at LOD1!)
  for (let i = 3; i < rachisSamples.length - 1; i += 2) {
    const [rx, ry, rz, , t] = rachisSamples[i];
    const env = Math.sin(Math.pow(clamp((t - 0.04) / 0.96, 0, 1), 0.72) * Math.PI);
    const pinnaLen = maxW * env;
    if (pinnaLen < 2.2) continue;

    for (const side of [-1, 1]) {
      const sweepFwd = pinnaLen * 0.22;
      const tip = [
        rx + sx * side * pinnaLen + cosA * sweepFwd,
        ry - pinnaLen * 0.18,
        rz + sz * side * pinnaLen + sinA * sweepFwd,
      ];
      const baseTone = 0.22 + t * 0.34;
      bridgeLine(g, [rx, ry, rz], tip, (bx, by, bz, bt) => ({
        color: pick(FA_FERN, clamp(baseTone + bt * 0.42 + (hash2(bx, bz, seed) - 0.5) * 0.12, 0, 0.99)),
        mat: 'foliage',
      }));
      bridgeLine(g, [rx, ry + 1, rz], [tip[0], tip[1] + 1, tip[2]], (bx, by, bz, bt) => ({
        color: pick(FA_FERN, clamp(baseTone + bt * 0.46 + 0.06, 0, 0.99)),
        mat: 'foliage',
      }));
      // Slight leaflet broadening near midpoint for unmistakable fern-pinna silhouette
      if (pinnaLen >= 5.5) {
        const ax = lerp(rx, tip[0], 0.48);
        const ay = lerp(ry, tip[1], 0.48);
        const az = lerp(rz, tip[2], 0.48);
        const midX = ax + cosA * 1.1;
        const midY = ay;
        const midZ = az + sinA * 1.1;
        bridgeLine(g, [ax, ay, az], [midX, midY, midZ], () => ({
          color: pick(FA_FERN, clamp(baseTone + 0.28, 0, 0.99)),
          mat: 'foliage',
        }));
        bridgeLine(g, [ax, ay + 1, az], [midX, midY + 1, midZ], () => ({
          color: pick(FA_FERN, clamp(baseTone + 0.35, 0, 0.99)),
          mat: 'foliage',
        }));
      }
    }
  }
}

function addFiddleheadSpiral(g, ox, oy, oz, dirAng, stemH, coilR, seed) {
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const pts = [
    [ox, oy, oz],
    [ox + cosA * 2.5, oy + stemH * 0.48, oz + sinA * 2.5],
    [ox + cosA * 5.0, oy + stemH * 0.88, oz + sinA * 5.0],
  ];
  // Tight logarithmic crozier spiral rolling inward/downward
  const cx = ox + cosA * (5.0 + coilR * 0.9);
  const cy = oy + stemH * 0.88;
  const cz = oz + sinA * (5.0 + coilR * 0.9);
  const spiralSteps = 10;
  for (let i = 0; i <= spiralSteps; i += 1) {
    const f = i / spiralSteps;
    const ang = Math.PI - f * Math.PI * 2.15;
    const r = lerp(coilR, coilR * 0.22, f);
    pts.push([cx + cosA * Math.cos(ang) * r, cy + Math.sin(ang) * r, cz + sinA * Math.cos(ang) * r]);
  }
  drawTube(g, pts, 1.8, 1.1, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(FA_FIDDLEHEAD, clamp(0.18 + t * 0.72 + (hash3(vx, vy, vz, seed) - 0.5) * 0.14, 0, 0.99)),
    mat: 'foliage',
  }), { steps: 36, minThick2: true });
}

export function buildEmeraldFernCanopyArch(opts = {}) {
  const g = new VoxelCraftGrid(FA_DIM_X, FA_DIM_Y, FA_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: FA_MATS,
  });

  // Organic forest trail mound with irregular harmonic contour & gently tapering mossy rim (zero cookie-slab edge!)
  for (let z = 6; z < FA_DIM_Z - 6; z += 1) {
    for (let x = 6; x < FA_DIM_X - 6; x += 1) {
      const nx = (x - FA_CX) / 56;
      const nz = (z - FA_CZ) / 37;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 5 + 0.4) * 0.13 + Math.cos(ang * 3 - 0.8) * 0.09;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;
      const trailCenter = FA_CX + Math.sin((z - FA_CZ) * 0.08) * 3.5;
      const trailDist = Math.abs(x - trailCenter);
      const isTrail = trailDist < 12;
      const edgeTaper = clamp((1.0 - d) / 0.28, 0, 1);
      const bankRaise = isTrail ? 0 : Math.min(8.5, (trailDist - 12) * 0.34) * edgeTaper;
      const h = Math.max(0, Math.round((1.5 + bankRaise + edgeTaper * 1.8) + Math.sin(x * 0.2 + z * 0.16) * 0.55));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 331);
          if (isTrail) {
            if (trailDist < 8.5 && n > 0.35) {
              g.set(x, y, z, pick(FA_TRAIL_SAND, n), 'sand');
            } else {
              g.set(x, y, z, pick(FA_LOAM, n), 'soil');
            }
          } else {
            g.set(x, y, z, pick(FA_MOSS, clamp(0.24 + (1 - d) * 0.38 + n * 0.35, 0, 0.99)), 'foliage');
          }
        } else {
          g.set(x, y, z, pick(FA_LOAM, hash3(x, y, z, 83)), 'soil');
        }
      }
    }
  }

  // Mossy woodland boulders anchoring outer arch edges organically into the earth
  const archRocks = [
    [FA_CX - 48, 2.2, FA_CZ - 10, 5.2, 3.6, 4.4],
    [FA_CX + 48, 2.2, FA_CZ + 12, 5.0, 3.4, 4.2],
    [FA_CX - 26, 2.0, FA_CZ + 21, 4.4, 2.8, 3.8],
    [FA_CX + 26, 2.0, FA_CZ - 20, 4.2, 2.6, 3.6],
  ];
  for (let i = 0; i < archRocks.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = archRocks[i];
    stampEllipsoid(g, rx, ry, rz, sx, sy, sz, (vx, vy, vz, nx, ny) => ({
      color: ny > 0.38 ? pick(FA_MOSS, clamp(0.4 + ny * 0.4, 0, 0.99)) : pick(FA_FLAGSTONE, clamp(0.25 + (ny + 1) * 0.3, 0, 0.99)),
      mat: ny > 0.38 ? 'foliage' : 'stone',
    }));
  }

  // Weathered woodland stepping flagstones nestled along central forest trail
  const stones = [
    [FA_CX - 2, FA_CZ - 20, 6.2, 4.4],
    [FA_CX + 3, FA_CZ - 8, 5.8, 4.8],
    [FA_CX - 1, FA_CZ + 4, 6.4, 4.6],
    [FA_CX + 2, FA_CZ + 16, 5.6, 4.2],
    [FA_CX - 2, FA_CZ + 26, 5.2, 3.8],
  ];
  for (let i = 0; i < stones.length; i += 1) {
    const [sx, sz, rx, rz] = stones[i];
    const base = findSurfaceY(g, sx, sz, 10, 2);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        if ((dx / rx) ** 2 + (dz / rz) ** 2 <= 0.96) {
          const vx = Math.round(sx + dx);
          const vz = Math.round(sz + dz);
          for (let y = base; y <= base + 1; y += 1) {
            safeSet(g, vx, y, vz, paintTrailStone(vx, y, vz), y === base + 1 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Twin curved scaly giant tree-fern trunks rising from left & right embankments and leaning inward!
  const trunkSampler = (vx, vy, vz, dx, dy, dz, r, t) => {
    const ang = Math.atan2(dz, dx);
    // Diamond-imbricated fibrous leaf-scar pattern characteristic of tree-ferns
    const scar = Math.sin(ang * 5 + vy * 0.48) * Math.sin(-ang * 5 + vy * 0.48);
    if (vy < 18 && hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 401) > 0.56) {
      return { color: pick(FA_MOSS, clamp(0.32 + (1 - t) * 0.45, 0, 0.99)), mat: 'foliage' };
    }
    if (scar > 0.52) {
      return { color: pick(FA_SCAR_RIM, clamp(0.3 + t * 0.4, 0, 0.99)), mat: 'endgrain' };
    }
    return { color: pick(FA_SCALY_BARK, clamp(0.2 + t * 0.45 + (scar + 1) * 0.14, 0, 0.99)), mat: 'timber' };
  };

  const leftCrown = [FA_CX - 18, 76, FA_CZ - 1];
  const rightCrown = [FA_CX + 18, 73, FA_CZ + 2];

  const leftTrunk = [
    [FA_CX - 34, 2, FA_CZ - 3],
    [FA_CX - 38, 28, FA_CZ - 5],
    [FA_CX - 31, 56, FA_CZ - 3],
    leftCrown,
  ];
  const rightTrunk = [
    [FA_CX + 34, 2, FA_CZ + 4],
    [FA_CX + 38, 27, FA_CZ + 6],
    [FA_CX + 30, 54, FA_CZ + 4],
    rightCrown,
  ];
  drawTube(g, leftTrunk, 7.2, 4.4, trunkSampler, { steps: 64, fluteAmp: 0.9, fluteFreq: 7, fluteTwist: 0.22, minThick2: true });
  drawTube(g, rightTrunk, 6.8, 4.2, trunkSampler, { steps: 64, fluteAmp: 0.9, fluteFreq: 7, fluteTwist: -0.22, minThick2: true });

  // Living mossy buttress roots gripping the trailside embankments
  const roots = [
    [[FA_CX - 34, 16, FA_CZ - 3], [FA_CX - 43, 8, FA_CZ - 9], [FA_CX - 49, 1, FA_CZ - 12]],
    [[FA_CX - 32, 14, FA_CZ], [FA_CX - 25, 6, FA_CZ + 9], [FA_CX - 21, 1, FA_CZ + 13]],
    [[FA_CX - 36, 13, FA_CZ - 2], [FA_CX - 45, 7, FA_CZ + 7], [FA_CX - 50, 1, FA_CZ + 11]],
    [[FA_CX + 34, 16, FA_CZ + 4], [FA_CX + 43, 8, FA_CZ + 10], [FA_CX + 49, 1, FA_CZ + 13]],
    [[FA_CX + 32, 14, FA_CZ + 2], [FA_CX + 25, 6, FA_CZ - 8], [FA_CX + 21, 1, FA_CZ - 12]],
    [[FA_CX + 36, 12, FA_CZ + 3], [FA_CX + 45, 6, FA_CZ - 7], [FA_CX + 50, 1, FA_CZ - 11]],
  ];
  for (const r of roots) {
    drawTube(g, r, 3.2, 1.6, trunkSampler, { steps: 22, minThick2: true });
  }

  // Sweeping twin crown fronds arching inward & interlocking overhead to form the cathedral fern arch!
  const crowns = [
    { pos: leftCrown, inward: 0, sign: 1, seedBase: 11 },
    { pos: rightCrown, inward: Math.PI, sign: -1, seedBase: 47 },
  ];
  for (const cr of crowns) {
    const [cx, cy, cz] = cr.pos;
    // Dense fibrous frond collar cap
    stampEllipsoid(g, cx, cy, cz, 5.2, 3.6, 5.2, (vx, vy, vz, nx, ny) => ({
      color: pick(ny > 0 ? FA_MOSS : FA_SCALY_BARK, clamp(0.35 + ny * 0.4, 0, 0.99)),
      mat: ny > 0.2 ? 'foliage' : 'timber',
    }));

    // Hero bridging arch fronds reaching well past centerline so the canopy weaves seamlessly overhead!
    addGiantCompoundFrond(g, cx, cy + 1, cz, cr.inward + 0.08 * cr.sign, 52, 22, 3, 11.8, cr.seedBase);
    addGiantCompoundFrond(g, cx, cy + 1, cz, cr.inward - 0.30 * cr.sign, 46, 19, 5, 10.8, cr.seedBase + 5);
    addGiantCompoundFrond(g, cx, cy + 1, cz, cr.inward + 0.42 * cr.sign, 44, 18, 5, 10.2, cr.seedBase + 9);
    // Dramatic outward & flanking crown fronds for full 360-degree silhouette
    addGiantCompoundFrond(g, cx, cy, cz, cr.inward + 1.25 * cr.sign, 36, 15, 9, 9.2, cr.seedBase + 13);
    addGiantCompoundFrond(g, cx, cy, cz, cr.inward - 1.25 * cr.sign, 35, 14, 10, 9.0, cr.seedBase + 17);
    addGiantCompoundFrond(g, cx, cy, cz, cr.inward + 2.35 * cr.sign, 38, 12, 12, 9.5, cr.seedBase + 21);
    addGiantCompoundFrond(g, cx, cy, cz, cr.inward - 2.35 * cr.sign, 37, 13, 12, 9.5, cr.seedBase + 25);
    addGiantCompoundFrond(g, cx, cy, cz, cr.inward + Math.PI, 36, 10, 14, 9.2, cr.seedBase + 29);

    // 2 iconic curled fiddlehead spirals springing straight up from each crown!
    addFiddleheadSpiral(g, cx, cy + 2, cz, cr.inward + 0.65 * cr.sign, 19, 5.2, cr.seedBase + 41);
    addFiddleheadSpiral(g, cx, cy + 2, cz, cr.inward - 1.85 * cr.sign, 16, 4.4, cr.seedBase + 43);
  }

  // Two trailside sprouting fiddleheads near base embankments
  addFiddleheadSpiral(g, FA_CX - 22, findSurfaceY(g, FA_CX - 22, FA_CZ - 16, 16, 3), FA_CZ - 16, 0.4, 18, 4.8, 91);
  addFiddleheadSpiral(g, FA_CX + 23, findSurfaceY(g, FA_CX + 23, FA_CZ + 16, 16, 3), FA_CZ + 16, -2.5, 16, 4.5, 97);

  // Lush basal moss & fern pillows flanking embankments
  const pillows = [
    [FA_CX - 28, 7, FA_CZ + 14, 10, 4.5, 8],
    [FA_CX + 29, 7, FA_CZ - 14, 10, 4.5, 8],
    [FA_CX - 43, 5, FA_CZ - 1, 9, 4.2, 10],
    [FA_CX + 44, 5, FA_CZ + 2, 9, 4.2, 10],
  ];
  for (let i = 0; i < pillows.length; i += 1) {
    const [px, py, pz, rx, ry, rz] = pillows[i];
    stampFoliageCloud(g, px, py, pz, rx, ry, rz, FA_MOSS, { seed: 211 + i * 19, lobes: 4, blockQ: 2 });
  }

  // Pale-gold woodland dew-blossoms (`emissive_rune`, even 2x2x2-aligned!) along flanks, arch inner collar, and trail edges
  const dewSpots = [
    [FA_CX - 34, 24, FA_CZ + 2],
    [FA_CX - 34, 42, FA_CZ - 8],
    [FA_CX - 26, 62, FA_CZ + 2],
    [FA_CX + 34, 26, FA_CZ - 2],
    [FA_CX + 34, 44, FA_CZ + 9],
    [FA_CX + 26, 60, FA_CZ - 2],
    [FA_CX - 20, 8, FA_CZ + 12],
    [FA_CX + 20, 8, FA_CZ - 12],
    [FA_CX - 22, 6, FA_CZ - 10],
    [FA_CX + 22, 6, FA_CZ + 10],
  ];
  for (const [bx, by, bz] of dewSpots) {
    const ex = Math.floor(bx / 2) * 2;
    const ey = Math.floor(by / 2) * 2;
    const ez = Math.floor(bz / 2) * 2;
    // Green mossy calyx seat connected solidly to adjacent trunk/mound
    for (let dz = -1; dz <= 2; dz += 1) {
      for (let dx = -1; dx <= 2; dx += 1) {
        safeSet(g, ex + dx, ey - 1, ez + dz, pick(FA_MOSS, 0.55), 'foliage');
      }
    }
    stampEvenBlock2(g, ex, ey, ez, FA_DEW_GOLD[1], 'emissive_rune');
    safeSet(g, ex, ey + 2, ez, FA_DEW_GOLD[2], 'emissive_rune');
    safeSet(g, ex + 1, ey + 2, ez, FA_DEW_GOLD[2], 'emissive_rune');
    safeSet(g, ex, ey + 2, ez + 1, FA_DEW_GOLD[2], 'emissive_rune');
    safeSet(g, ex + 1, ey + 2, ez + 1, FA_DEW_GOLD[2], 'emissive_rune');
  }

  return finalizeExoticFloraGrid(FERN_ARCH_ID, g, opts, 'ancient_dense_pinewood');
}

// ============================================================================
// 5. Frostpeak Ice-Lotus Cluster (`alpine_snowpeak`)
//    Snow-rimmed alpine granite rock shelf blooming with faceted glacial-blue
//    crystalline ice-lotus rosettes, frosted evergreen alpine juniper needles,
//    and luminous pale-cyan frost-heart buds (`emissive_rune`).
// ============================================================================

const IL_DIM_X = 110;
const IL_DIM_Y = 92;
const IL_DIM_Z = 102;
const IL_CX = 55;
const IL_CZ = 51;
const IL_MATS = ['stone', 'ashlar', 'snow', 'ice', 'glass', 'timber', 'endgrain', 'foliage', 'emissive_rune'];

const IL_GRANITE = [0x2b3442, 0x3b4759, 0x4d5d73, 0x62748c];
const IL_SNOW = [0xd6e6f5, 0xe7f2fc, 0xf4f9ff];
const IL_ICE = [0x1a5b99, 0x2d7ec2, 0x52aae6, 0x8ad2f5];
const IL_ICE_EDGE = 0xdaf5ff;
const IL_FROST_HEART = [0x2ee8ff, 0x85f4ff, 0xd8fdff];
const IL_JUNIPER_WOOD = [0x382d27, 0x4d3d33, 0x634f42];
const IL_JUNIPER = [0x1c3d35, 0x295447, 0x3b705e, 0x508c75];

const paintAlpineGranite = paint('ashlar', 0x465468, { blockW: 9, courseH: 6, mortar: false, variance: 0.08 });

function stampIceLotusRosette(g, cx, cy, cz, scale, seed, tiltPitch = 0) {
  // Glacial ice calyx base rooted firmly into shelf pocket
  stampEllipsoid(g, cx, cy - 1, cz, 5.2 * scale, 3.0 * scale, 5.2 * scale, (vx, vy, vz, nx, ny) => ({
    color: pick(IL_ICE, clamp(0.18 + (ny + 1) * 0.25, 0, 0.99)),
    mat: 'ice',
  }));

  // 3 concentric faceted glacial-blue ice petal whorls with rich cobalt->cerulean->ice contrast
  const whorls = [
    { count: 8, pitch0: 0.44 + tiltPitch, pitch1: 0.14 + tiltPitch, len: 24 * scale, w: 5.2 * scale, t: 1.9 * scale, tipSplit: 0.80, mat: 'ice', tipMat: 'glass' },
    { count: 6, pitch0: 0.86 + tiltPitch, pitch1: 0.48 + tiltPitch, len: 18 * scale, w: 4.5 * scale, t: 1.7 * scale, tipSplit: 0.84, mat: 'ice', tipMat: 'glass' },
    { count: 5, pitch0: 1.18 + tiltPitch, pitch1: 0.88 + tiltPitch, len: 13 * scale, w: 3.6 * scale, t: 1.5 * scale, tipSplit: 0.90, mat: 'ice', tipMat: 'ice' },
  ];
  for (let wi = 0; wi < whorls.length; wi += 1) {
    const wh = whorls[wi];
    for (let pi = 0; pi < wh.count; pi += 1) {
      const a = (pi / wh.count) * Math.PI * 2 + wi * 0.45 + seed * 0.19;
      stampCrystalPetal(
        g,
        [cx + Math.cos(a) * (2.5 * scale), cy, cz + Math.sin(a) * (2.5 * scale)],
        a,
        wh.pitch0,
        wh.pitch1,
        wh.len,
        wh.w,
        wh.t,
        {
          palette: IL_ICE,
          edgeColor: IL_ICE_EDGE,
          innerColor: IL_ICE[0],
          mat: wh.mat,
          tipMat: wh.tipMat,
          cup: 1.1,
        }
      );
    }
  }

  // Luminous pale-cyan frost-heart bud strictly even 2x2x2-aligned inside rosette hollow!
  const ex = Math.floor(cx / 2) * 2;
  const ey = Math.floor((cy + 1) / 2) * 2;
  const ez = Math.floor(cz / 2) * 2;
  const heartH = Math.max(6, Math.round(10 * scale));
  for (let dy = 0; dy < heartH; dy += 2) {
    const col = dy >= heartH - 2 ? IL_FROST_HEART[2] : dy >= 4 ? IL_FROST_HEART[1] : IL_FROST_HEART[0];
    stampEvenBlock2(g, ex, ey + dy, ez, col, 'emissive_rune');
    if (dy <= 4) {
      stampEvenBlock2(g, ex + 2, ey + dy, ez, IL_FROST_HEART[0], 'emissive_rune');
      stampEvenBlock2(g, ex - 2, ey + dy, ez, IL_FROST_HEART[0], 'emissive_rune');
      stampEvenBlock2(g, ex, ey + dy, ez + 2, IL_FROST_HEART[0], 'emissive_rune');
      stampEvenBlock2(g, ex, ey + dy, ez - 2, IL_FROST_HEART[0], 'emissive_rune');
    }
  }
}

export function buildFrostpeakIceLotusCluster(opts = {}) {
  const g = new VoxelCraftGrid(IL_DIM_X, IL_DIM_Y, IL_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: IL_MATS,
  });

  // Stepped snow-rimmed dark alpine granite rock shelf (strong slate exposure so bright ice lotuses pop!)
  for (let z = 6; z < IL_DIM_Z - 6; z += 1) {
    for (let x = 6; x < IL_DIM_X - 6; x += 1) {
      const nx = (x - IL_CX) / 42;
      const nz = (z - IL_CZ) / 38;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + Math.sin(ang * 4 - 0.5) * 0.14 + Math.cos(ang * 3 + 0.8) * 0.09;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const rearLift = clamp((IL_CZ - z) / 28, -0.35, 1.0) * 10;
      const shelfBase = d < 0.48 ? 14 : d < 0.78 ? 8 : 3;
      const crag = Math.sin(x * 0.21 - z * 0.17) * 1.4;
      const edgeDrop = clamp((1.0 - d) / 0.2, 0.25, 1.0);
      const h = Math.max(1, Math.round((shelfBase + rearLift * (1 - d * 0.55) + crag) * edgeDrop));

      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1) {
          const n = hash3(x, y, z, 409);
          // Accent snow rims clinging to outer drift pockets & upper leeward ridge (dark slate remains visible!)
          const snowBand = y === h && ((d > 0.72 && Math.sin(x * 0.18 + z * 0.16) > 0.05) || (z < IL_CZ - 10 && n > 0.45));
          if (snowBand) {
            g.set(x, y, z, pick(IL_SNOW, clamp(0.32 + n * 0.64, 0, 0.99)), 'snow');
          } else {
            g.set(x, y, z, paintAlpineGranite(x, y, z), 'ashlar');
          }
        } else {
          g.set(x, y, z, pick(IL_GRANITE, clamp(y / 22 + (hash3(x, y, z, 67) - 0.5) * 0.22, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Towering translucent glacial ice-quartz spires rising asymmetrically behind the hero lotus!
  const spires = [
    [IL_CX - 10, IL_CZ - 18, -1.35, 1.42, 1.32, 46, 5.2, 2.8],
    [IL_CX + 6, IL_CZ - 21, -1.65, 1.38, 1.24, 54, 5.8, 3.0],
    [IL_CX + 18, IL_CZ - 14, -0.95, 1.32, 1.15, 38, 4.4, 2.4],
    [IL_CX - 22, IL_CZ - 10, -2.15, 1.28, 1.12, 34, 4.2, 2.2],
  ];
  for (const [sx, sz, dir, p0, p1, len, w, t] of spires) {
    const sy = findSurfaceY(g, sx, sz, 32, 10) - 2;
    stampCrystalPetal(g, [sx, sy, sz], dir, p0, p1, len, w, t, {
      palette: IL_ICE,
      edgeColor: IL_ICE_EDGE,
      innerColor: IL_ICE[0],
      mat: 'ice',
      tipMat: 'glass',
      tipSplit: 0.66,
      cup: 0.35,
    });
  }

  // Three faceted glacial-blue crystalline ice-lotus rosettes!
  // Hero central open rosette + two angled flanking blooms
  stampIceLotusRosette(g, IL_CX, 17, IL_CZ - 2, 1.12, 11, 0.04);
  stampIceLotusRosette(g, IL_CX - 21, 10, IL_CZ + 11, 0.78, 29, 0.12);
  stampIceLotusRosette(g, IL_CX + 22, 10, IL_CZ + 9, 0.74, 43, 0.14);

  // Frosted evergreen alpine juniper boughs hugging low along outer granite shelf edges
  const juniperBranches = [
    [[IL_CX - 28, 5, IL_CZ - 2], [IL_CX - 36, 9, IL_CZ + 8], [IL_CX - 38, 11, IL_CZ + 18]],
    [[IL_CX + 27, 6, IL_CZ - 1], [IL_CX + 35, 10, IL_CZ + 7], [IL_CX + 37, 11, IL_CZ + 17]],
    [[IL_CX - 14, 4, IL_CZ + 22], [IL_CX - 6, 7, IL_CZ + 28], [IL_CX + 4, 8, IL_CZ + 29]],
    [[IL_CX + 24, 9, IL_CZ - 14], [IL_CX + 33, 14, IL_CZ - 16], [IL_CX + 38, 15, IL_CZ - 12]],
  ];
  for (let i = 0; i < juniperBranches.length; i += 1) {
    const pts = juniperBranches[i];
    drawTube(g, pts, 2.5, 1.2, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(IL_JUNIPER_WOOD, clamp(0.2 + t * 0.55, 0, 0.99)),
      mat: t < 0.35 ? 'timber' : 'endgrain',
    }), { steps: 20, minThick2: true });
    // Tiered needle foliage pads capped with rime frost snow
    for (let k = 1; k < pts.length; k += 1) {
      const [px, py, pz] = pts[k];
      stampFoliageCloud(g, px, py + 1.5, pz, 8.2, 3.8, 7.2, IL_JUNIPER, {
        seed: 521 + i * 19 + k * 7,
        lobes: 5,
        flatBottom: 0.55,
        blockQ: 2,
      });
      // Frost-rime snow dusting across upper needle crown
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const sy = findSurfaceY(g, px + dx, pz + dz, Math.round(py + 7), -1);
          if (sy >= py + 3 && hash2(px + dx, pz + dz, 613 + i) > 0.36) {
            safeSet(g, px + dx, sy, pz + dz, pick(IL_SNOW, clamp(0.45 + hash2(dx, dz, 631) * 0.5, 0, 0.99)), 'snow');
          }
        }
      }
    }
  }

  // Small luminous frost-heart dew crystal shoots tucked in front crevices
  const shoots = [
    [IL_CX - 10, IL_CZ + 19],
    [IL_CX + 12, IL_CZ + 19],
    [IL_CX - 30, IL_CZ - 10],
  ];
  for (const [sx, sz] of shoots) {
    const sy = findSurfaceY(g, sx, sz, 18, 3);
    const ex = Math.floor(sx / 2) * 2;
    const ey = Math.floor(sy / 2) * 2;
    const ez = Math.floor(sz / 2) * 2;
    stampEvenBlock2(g, ex, ey, ez, IL_ICE[1], 'ice');
    stampEvenBlock2(g, ex, ey + 2, ez, IL_FROST_HEART[1], 'emissive_rune');
  }

  return finalizeExoticFloraGrid(ICE_LOTUS_ID, g, opts, 'alpine_snowpeak');
}
