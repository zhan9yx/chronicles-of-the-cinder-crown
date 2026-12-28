/**
 * @file src/content/packs/flora/alpine_cinder_and_steppe_rare_flora/canyonMeadowSteppeFlora.js
 * Three museum-grade non-forest rare botanical landmarks:
 *   3. `flr_canyon_golden_agave_and_sunbloom_arch` (`amber_canyon_badlands`, `sunspire_sultanate`, tier 2)
 *   4. `flr_meadow_giant_sunflower_and_berry_hedge` (`wildflower_meadow`, `kingdom_morningstar`, tier 1)
 *   5. `flr_steppe_windswept_silver_sage_cairn` (`terracotta_canyon`, `commonwealth_copperanvil`, tier 2)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * only valid VoxelV3SurfaceCraft.paint() presets, grounded y = 0, rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeRareBiomeFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  smoothstep,
  stampCrystalPetal,
  stampEllipsoid,
  stampEvenBlock2,
  stampFoliageCloud,
  stampNaturalRock,
} from './rareFloraHelpers.js';

export const CANYON_AGAVE_ARCH_ID = 'flr_canyon_golden_agave_and_sunbloom_arch';
export const MEADOW_SUNFLOWER_HEDGE_ID = 'flr_meadow_giant_sunflower_and_berry_hedge';
export const STEPPE_SAGE_CAIRN_ID = 'flr_steppe_windswept_silver_sage_cairn';

// ============================================================================
// 3. Canyon Golden Agave & Sunbloom Arch (`amber_canyon_badlands`)
//    Stepped red-sandstone desert shelf with natural eroded rock arch crowned
//    by sculptural blue-green rosette desert agave blades, tall golden flowering
//    desert candle-stalks, and sun-bleached dry drift-roots.
//    Materials: 8 keys (stone, ashlar, sand, timber, endgrain, foliage, silk, glaze)
// ============================================================================

const CA_DIM_X = 114;
const CA_DIM_Y = 94;
const CA_DIM_Z = 86;
const CA_CX = 57;
const CA_CZ = 43;
const CA_MATS = ['stone', 'ashlar', 'sand', 'timber', 'endgrain', 'foliage', 'silk', 'glaze'];

const CA_SANDSTONE = [0x8c3f26, 0xab5130, 0xc9693b, 0xdc8549, 0xe8a463];
const CA_DUNE = [0xc98b52, 0xd9a166, 0xe6b87c];
const CA_AGAVE = [0x26595b, 0x357678, 0x4c9492, 0x6cb3ac, 0x8cc8be];
const CA_AGAVE_EDGE = 0xd9b97e;
const CA_AGAVE_SPINE = 0x4e2b20;
const CA_DRIFTWOOD = [0x8f8373, 0xa89b89, 0xc2b6a4, 0xd6ccbd];
const CA_STALK_WOOD = [0x755532, 0x8f6b3e, 0xa8824c];
const CA_GOLD_BLOOM = [0xd47814, 0xe89c1c, 0xf7c32e, 0xffe463];

const paintSandstoneBand = paint('ashlar', 0xbd6037, {
  plane: 'xy',
  blockW: 10,
  courseH: 5,
  mortar: false,
  variance: 0.09,
});
const paintSandDrift = paint('plaster', 0xdba368, {
  plane: 'xz',
  variance: 0.06,
});
const paintDriftWood = paint('endgrain', 0xb2a593, {
  variance: 0.08,
});

function sandstoneStrataColor(vx, vy, vz, shadeBoost = 0) {
  const wave = Math.sin(vy * 0.42 + Math.sin(vx * 0.09 + vz * 0.07) * 0.9);
  const band = Math.floor((vy + wave * 2.1) / 3.5);
  const t = clamp(0.18 + ((band % 5 + 5) % 5) * 0.17 + shadeBoost, 0, 0.99);
  return pick(CA_SANDSTONE, t);
}

function stampDesertAgaveRosette(g, cx, cy, cz, scale, seed) {
  // Dense woody basal caudex grounding blades into red sandstone
  stampEllipsoid(g, cx, cy, cz, 4.4 * scale, 2.8 * scale, 4.4 * scale, (_vx, _vy, _vz, _nx, ny) => ({
    color: pick(CA_AGAVE, clamp(0.08 + (ny + 1) * 0.15, 0, 0.99)),
    mat: 'foliage',
  }));

  // 3 Fibonacci-staggered whorls of fleshy blue-green sword blades with creamy marginal teeth & dark spines
  const whorls = [
    { count: 9, pitch0: 0.34, pitch1: 0.04, len: 22 * scale, w: 4.0 * scale, t: 1.55 * scale },
    { count: 7, pitch0: 0.78, pitch1: 0.42, len: 18 * scale, w: 3.5 * scale, t: 1.45 * scale },
    { count: 5, pitch0: 1.24, pitch1: 0.96, len: 13 * scale, w: 2.9 * scale, t: 1.35 * scale },
  ];
  for (let wi = 0; wi < whorls.length; wi += 1) {
    const wh = whorls[wi];
    for (let pi = 0; pi < wh.count; pi += 1) {
      const a = (pi / wh.count) * Math.PI * 2 + wi * 0.56 + seed * 0.17;
      stampCrystalPetal(
        g,
        [cx + Math.cos(a) * (1.8 * scale), cy + 1, cz + Math.sin(a) * (1.8 * scale)],
        a,
        wh.pitch0,
        wh.pitch1,
        wh.len,
        wh.w,
        wh.t,
        {
          palette: CA_AGAVE,
          edgeColor: CA_AGAVE_EDGE,
          tipColor: CA_AGAVE_SPINE,
          innerColor: CA_AGAVE[0],
          mat: 'foliage',
          edgeMat: 'glaze',
          tipMat: 'timber',
          tipSplit: 0.88,
          cup: 1.35,
          wideBase: 0.62,
          toothFreq: 5,
          toothAmp: 0.75 * scale,
        }
      );
    }
  }
}

function stampGoldenCandleStalk(g, ox, oy, oz, height, leanX, leanZ, seed) {
  const pts = [
    [ox, oy - 2, oz],
    [ox + leanX * 0.35, oy + height * 0.36, oz + leanZ * 0.35],
    [ox + leanX * 0.8, oy + height * 0.72, oz + leanZ * 0.8],
    [ox + leanX, oy + height, oz + leanZ],
  ];
  const samples = drawTube(g, pts, 2.2, 1.35, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(CA_STALK_WOOD, clamp(0.18 + t * 0.58 + (Math.floor(vy / 4) % 2) * 0.14, 0, 0.99)),
    mat: 'timber',
  }), { steps: Math.max(24, Math.round(height * 0.8)), minThick2: true });

  // Candelabra lateral raceme arms bearing lush golden sunbloom flower panicles
  const armFractions = [0.56, 0.69, 0.82, 0.92];
  for (let i = 0; i < armFractions.length; i += 1) {
    const f = armFractions[i];
    const sIdx = Math.min(samples.length - 1, Math.round(f * (samples.length - 1)));
    const [sx, sy, sz] = samples[sIdx];
    const branchCount = i === 3 ? 1 : 3;
    for (let b = 0; b < branchCount; b += 1) {
      const ang = i * 1.15 + (b / Math.max(1, branchCount)) * Math.PI * 2 + seed * 0.3;
      const reach = i === 3 ? 0 : lerp(8.5, 4.5, i / 3);
      const tx = sx + Math.cos(ang) * reach;
      const ty = sy + (i === 3 ? 5.5 : 3.2);
      const tz = sz + Math.sin(ang) * reach;
      if (reach > 0) {
        drawTube(g, [[sx, sy, sz], [lerp(sx, tx, 0.55), sy + 0.6, lerp(sz, tz, 0.55)], [tx, ty, tz]], 1.4, 1.0, () => ({
          color: CA_STALK_WOOD[1],
          mat: 'timber',
        }), { steps: 10, minThick2: true });
      }
      // Lush layered golden-marigold blossom panicle
      const rx = i === 3 ? 4.2 : 3.6;
      const ry = i === 3 ? 5.0 : 3.4;
      stampEllipsoid(g, tx, ty + 1.5, tz, rx, ry, rx, (vx, vy, vz, nx, ny, nz, d2) => {
        const wave = Math.sin(Math.atan2(nz, nx) * 5 + vy * 0.7) * 0.14;
        if (d2 > 0.9 + wave) return null;
        const shade = clamp(0.18 + (ny + 0.8) * 0.42 + hash3(Math.floor(vx / 2), vy, Math.floor(vz / 2), seed) * 0.24, 0, 0.99);
        return { color: pick(CA_GOLD_BLOOM, shade), mat: 'silk' };
      });
    }
  }
}

export function buildCanyonGoldenAgaveAndSunbloomArch(opts = {}) {
  const g = new VoxelCraftGrid(CA_DIM_X, CA_DIM_Y, CA_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: CA_MATS,
  });

  // 1) Stepped red-sandstone desert shelf apron grounded cleanly at y = 0 (even/odd aligned)
  for (let z = 6; z <= CA_DIM_Z - 7; z += 1) {
    for (let x = 6; x <= CA_DIM_X - 7; x += 1) {
      const nx = (x - CA_CX) / 48;
      const nz = (z - CA_CZ) / 34;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 - 0.4) * 0.12 + Math.cos(ang * 4 + 0.9) * 0.08;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const leftShelf = x < CA_CX + 6 ? smoothstep(CA_CX + 8, CA_CX - 22, x) * 10 : 0;
      const rawH = 2.5 + Math.pow(clamp(1 - d * d, 0, 1), 0.7) * 8 + leftShelf * (1 - d * 0.55);
      const h = Math.max(1, Math.round(Math.floor(rawH / 2) * 2 + 1));

      for (let y = 0; y <= h; y += 1) {
        if (y === h && d > 0.65 && hash2(Math.floor(x / 2), Math.floor(z / 2), 203) > 0.34) {
          g.set(x, y, z, paintSandDrift(x, y, z), 'sand');
        } else if (y >= h - 1) {
          g.set(x, y, z, sandstoneStrataColor(x, y, z, 0.1), 'ashlar');
        } else {
          g.set(x, y, z, sandstoneStrataColor(x, y, z, -0.04), 'stone');
        }
      }
    }
  }

  // 2) Dramatic eroded natural red-sandstone desert arch framing the composition!
  const archPts = [
    [CA_CX - 34, 4, CA_CZ - 6],
    [CA_CX - 30, 26, CA_CZ - 7],
    [CA_CX - 12, 38, CA_CZ - 6],
    [CA_CX + 12, 35, CA_CZ - 4],
    [CA_CX + 32, 22, CA_CZ + 1],
    [CA_CX + 36, 2, CA_CZ + 3],
  ];
  drawTube(g, archPts, 9.8, 7.8, (vx, vy, vz, dx, dy, dz, r, t) => {
    const useAshlar = dy > r * 0.32 || Math.abs(dz) > r * 0.65;
    const col = useAshlar && hash2(Math.floor(vx / 3), Math.floor(vy / 3), 307) > 0.45
      ? paintSandstoneBand(vx, vy, vz)
      : sandstoneStrataColor(vx, vy, vz, dy > 0 ? 0.08 : -0.08);
    return { color: col, mat: useAshlar ? 'ashlar' : 'stone' };
  }, {
    steps: 64,
    scaleY: 0.72,
    radiusFn: (t, r) => r * (t > 0.25 && t < 0.72 ? 0.72 : 1.08),
    fluteAmp: 0.8,
    fluteFreq: 4,
    fluteTwist: 0.05,
    minThick2: true,
  });

  // Stepped flat mesa crown platform resting solidly on the upper sandstone arch crest
  stampNaturalRock(g, CA_CX - 10, 39, CA_CZ - 6, 15.5, 5.2, 10.5, CA_SANDSTONE, CA_DUNE, {
    seed: 419,
    angular: true,
    flatTop: 0.25,
    mat: 'ashlar',
    topMat: 'sand',
    topThreshold: 0.55,
    paintFn: (x, y, z) => sandstoneStrataColor(x, y, z, 0.12),
  });

  // Sandstone talus ledges stepping down the front-left shoulder
  stampNaturalRock(g, CA_CX - 28, 10, CA_CZ + 12, 12.5, 6.4, 9.2, CA_SANDSTONE, CA_DUNE, {
    seed: 443,
    angular: true,
    flatTop: 0.35,
    mat: 'ashlar',
    topMat: 'sand',
    topThreshold: 0.58,
  });
  stampNaturalRock(g, CA_CX + 26, 8, CA_CZ + 14, 10.2, 5.4, 8.2, CA_SANDSTONE, CA_DUNE, {
    seed: 461,
    angular: true,
    flatTop: 0.35,
    mat: 'stone',
    topMat: 'sand',
    topThreshold: 0.58,
  });

  // 3) Sun-bleached dry drift-roots arching over sandstone flanks down to y = 0
  const driftRoots = [
    [[CA_CX - 24, 24, CA_CZ + 1], [CA_CX - 36, 14, CA_CZ + 14], [CA_CX - 38, 1, CA_CZ + 21]],
    [[CA_CX - 18, 18, CA_CZ + 4], [CA_CX - 14, 9, CA_CZ + 18], [CA_CX - 12, 1, CA_CZ + 25]],
    [[CA_CX + 28, 19, CA_CZ - 1], [CA_CX + 38, 12, CA_CZ - 12], [CA_CX + 40, 1, CA_CZ - 17]],
    [[CA_CX + 22, 13, CA_CZ + 12], [CA_CX + 16, 6, CA_CZ + 22], [CA_CX + 10, 1, CA_CZ + 26]],
  ];
  for (const pts of driftRoots) {
    drawTube(g, pts, 2.7, 1.35, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: t > 0.65 ? paintDriftWood(vx, vy, vz) : pick(CA_DRIFTWOOD, clamp(0.25 + t * 0.65, 0, 0.99)),
      mat: t > 0.65 ? 'endgrain' : 'timber',
    }), { steps: 26, fluteAmp: 0.45, fluteFreq: 5, fluteTwist: 0.24, minThick2: true });
  }

  // 4) Sculptural blue-green rosette desert agave blades (hero crown, foreground shelf, side pup)
  const heroAx = CA_CX - 9;
  const heroAz = CA_CZ - 5;
  const heroAy = findSurfaceY(g, heroAx, heroAz, 52, 42);
  stampDesertAgaveRosette(g, heroAx, heroAy, heroAz, 0.98, 17);

  const subAx = CA_CX + 22;
  const subAz = CA_CZ + 12;
  const subAy = findSurfaceY(g, subAx, subAz, 28, 12);
  stampDesertAgaveRosette(g, subAx, subAy, subAz, 0.78, 39);

  const pupAx = CA_CX - 25;
  const pupAz = CA_CZ + 11;
  const pupAy = findSurfaceY(g, pupAx, pupAz, 28, 14);
  stampDesertAgaveRosette(g, pupAx, pupAy, pupAz, 0.60, 61);

  // 5) Towering golden flowering desert candle-stalks rising from the agave crowns!
  stampGoldenCandleStalk(g, heroAx, heroAy + 3, heroAz, 34, 4, 2, 11);
  stampGoldenCandleStalk(g, subAx, subAy + 2, subAz, 36, -5, -3, 29);

  // Low desert sand drift collars hugging boulder toes for grounded integration
  stampEllipsoid(g, CA_CX - 2, 2, CA_CZ + 20, 12, 2.5, 6.5, (vx, vy, vz) => ({
    color: paintSandDrift(vx, vy, vz),
    mat: 'sand',
  }));

  return finalizeRareBiomeFloraGrid(CANYON_AGAVE_ARCH_ID, g, opts, 'amber_canyon_badlands');
}

// ============================================================================
// 4. Meadow Giant Sunflower & Berry Hedge (`wildflower_meadow`)
//    Moss-draped meadow stone-cluster flanked by towering golden-petaled
//    giant sunflowers with rich brown seed-discs, lush blackberry bramble
//    hedge studded with plump dark-violet berries, and daisy tufts.
//    Materials: 7 keys (stone, soil, timber, foliage, silk, glaze, sand)
// ============================================================================

const MS_DIM_X = 110;
const MS_DIM_Y = 88;
const MS_DIM_Z = 90;
const MS_CX = 55;
const MS_CZ = 45;
const MS_MATS = ['stone', 'soil', 'timber', 'foliage', 'silk', 'glaze', 'sand'];

const MS_LOAM = [0x3d2e20, 0x523e2a, 0x664e36];
const MS_STONE = [0x6e716b, 0x858980, 0x9ea296, 0xb5b8ac];
const MS_TURF = [0x2a6128, 0x3b7d31, 0x52993d, 0x6cb34b, 0x88c95b];
const MS_BRAMBLE_LEAF = [0x1c4523, 0x2a5e2f, 0x3c783b, 0x509148];
const MS_CANE = [0x423022, 0x59422e, 0x73563c];
const MS_SUN_PETAL = [0xd98a14, 0xf2b418, 0xffd530, 0xffe86e];
const MS_SEED_DISC = [0x2b1910, 0x422819, 0x5e3b24, 0x7d5132];
const MS_BERRY = [0x1e1330, 0x321c52, 0x4d2878, 0x733ea3];
const MS_DAISY = [0xdce6e0, 0xf0f5f2, 0xf8faf6];
const MS_DAISY_CORE = [0xd99614, 0xf5bd24];

const paintMeadowStone = paint('ashlar', 0x8e9186, {
  blockW: 8,
  blockD: 8,
  courseH: 5,
  mortar: false,
  variance: 0.08,
});

function stampGiantSunflower(g, ox, oy, oz, height, leanX, leanZ, headYaw, headTiltX, headTiltZ, headR, seed) {
  const topX = ox + leanX;
  const topY = oy + height;
  const topZ = oz + leanZ;

  // Sturdy slightly arched fibrous stem (2-vox+ wide so LOD1 holds cleanly!)
  const stemSamples = drawTube(g, [
    [ox, oy - 2, oz],
    [ox + leanX * 0.35, oy + height * 0.42, oz + leanZ * 0.35],
    [ox + leanX * 0.78, oy + height * 0.78, oz + leanZ * 0.78],
    [topX, topY, topZ],
  ], 2.2, 1.65, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(MS_TURF, clamp(0.16 + t * 0.38, 0, 0.99)),
    mat: t < 0.14 ? 'timber' : 'foliage',
  }), { steps: Math.max(24, Math.round(height * 0.85)), minThick2: true });

  // Broad drooping heart-shaped stem leaves paired left/right
  for (let i = 0; i < 4; i += 1) {
    const f = 0.28 + i * 0.16;
    const sIdx = Math.min(stemSamples.length - 1, Math.round(f * (stemSamples.length - 1)));
    const [lx, ly, lz] = stemSamples[sIdx];
    const ang = headYaw + (i % 2 === 0 ? 1.45 : -1.45) + (i > 1 ? 0.45 : -0.2);
    const leafLen = 10 + (3 - i) * 1.4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const sx = -sa;
    const sz = ca;
    let prevMid = [lx, ly, lz];
    for (let s = 0; s <= 12; s += 1) {
      const u = s / 12;
      const dist = u * leafLen;
      const drop = Math.sin(u * Math.PI * 0.85) * 1.8 - u * u * 3.8;
      const wEnv = Math.sin(Math.pow(u, 0.65) * Math.PI) * 3.6;
      const span = Math.ceil(wEnv);
      const midPt = [lx + ca * dist, ly + drop, lz + sa * dist];
      const midCol = pick(MS_TURF, clamp(0.24 + u * 0.45, 0, 0.99));
      bridgeLine(g, prevMid, midPt, () => ({ color: midCol, mat: 'foliage' }));
      bridgeLine(g, [prevMid[0], prevMid[1] - 1, prevMid[2]], [midPt[0], midPt[1] - 1, midPt[2]], () => ({ color: MS_TURF[1], mat: 'foliage' }));
      prevMid = midPt;
      for (let w = -span; w <= span; w += 1) {
        const px = lx + ca * dist + sx * w;
        const py = ly + drop;
        const pz = lz + sa * dist + sz * w;
        const col = pick(MS_TURF, clamp(0.18 + u * 0.45 + (1 - Math.abs(w) / Math.max(1, span)) * 0.18, 0, 0.99));
        bridgeLine(g, [midPt[0], midPt[1], midPt[2]], [px, py, pz], () => ({ color: col, mat: 'foliage' }));
        safeSet(g, px, py - 1, pz, pick(MS_TURF, clamp(0.1 + u * 0.35, 0, 0.99)), 'foliage');
      }
    }
    bridgeLine(g, [lx, ly, lz], [lx + ca * 3, ly, lz + sa * 3], () => ({ color: MS_TURF[1], mat: 'foliage' }));
  }

  // Orthonormal frame facing outward along the flower normal
  const nl = Math.hypot(headTiltX, 0.55, headTiltZ) || 1;
  const fx = headTiltX / nl;
  const fy = 0.55 / nl;
  const fz = headTiltZ / nl;
  // Right vector = normalize((0,1,0) x forward)
  let rx = fz;
  let ry = 0;
  let rz = -fx;
  const rl = Math.hypot(rx, ry, rz);
  if (rl < 0.001) {
    rx = 1; ry = 0; rz = 0;
  } else {
    rx /= rl; rz /= rl;
  }
  const ux = fy * rz - fz * ry;
  const uy = fz * rx - fx * rz;
  const uz = fx * ry - fy * rx;

  const toW = (lu, lv, lf) => [
    topX + rx * lu + ux * lv + fx * lf,
    topY + ry * lu + uy * lv + fy * lf,
    topZ + rz * lu + uz * lv + fz * lf,
  ];

  // Green calyx backing cup solidly welded behind the disc without poking through the face
  stampEllipsoid(g, topX - fx * 3.4, topY - fy * 3.4, topZ - fz * 3.4, headR * 0.46, headR * 0.46, headR * 0.46, (_vx, _vy, _vz, _nx, ny) => ({
    color: pick(MS_BRAMBLE_LEAF, clamp(0.3 + ny * 0.4, 0, 0.99)),
    mat: 'foliage',
  }));
  // Solid green collar bridge from stem tip into calyx core
  bridgeLine(g, [topX, topY, topZ], [topX - fx * 3.2, topY - fy * 3.2, topZ - fz * 3.2], () => ({
    color: MS_BRAMBLE_LEAF[1],
    mat: 'foliage',
  }));

  // 16 overlapping golden-yellow sunflower petals (2 staggered rows for rich depth!)
  const discR = headR * 0.54;
  const petalLen = headR * 0.72;
  const petalCount = 16;
  for (let p = 0; p < petalCount; p += 1) {
    const a = (p / petalCount) * Math.PI * 2 + seed * 0.13;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const backRow = p % 2 === 1;
    const lfBase = backRow ? -0.6 : 0.4;
    const pLen = backRow ? petalLen * 1.04 : petalLen * 0.94;
    let prev = toW(ca * discR * 0.78, sa * discR * 0.78, lfBase);
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const dist = discR * 0.76 + t * pLen;
      const wMax = Math.sin(Math.pow(t, 0.68) * Math.PI * 0.96) * (headR * 0.18);
      const lf = lfBase - Math.pow(t, 1.6) * 1.2;
      const span = Math.ceil(Math.max(0.7, wMax));
      for (let w = -span; w <= span; w += 1) {
        const pu = ca * dist - sa * w;
        const pv = sa * dist + ca * w;
        const pt = toW(pu, pv, lf);
        const col = pick(MS_SUN_PETAL, clamp(0.14 + t * 0.72 + (backRow ? -0.1 : 0.08), 0, 0.99));
        safeSet(g, pt[0], pt[1], pt[2], col, 'silk');
        const ptBack = toW(pu, pv, lf - 1.2);
        bridgeLine(g, pt, ptBack, () => ({ color: pick(MS_SUN_PETAL, clamp(0.06 + t * 0.52, 0, 0.99)), mat: 'silk' }));
        if (w !== 0) {
          const innerPt = toW(ca * dist - sa * (w - Math.sign(w)), sa * dist + ca * (w - Math.sign(w)), lf);
          bridgeLine(g, innerPt, pt, () => ({ color: col, mat: 'silk' }));
        }
      }
      const cur = toW(ca * dist, sa * dist, lf);
      bridgeLine(g, prev, cur, () => ({ color: pick(MS_SUN_PETAL, 0.55), mat: 'silk' }));
      bridgeLine(g, [prev[0] - fx, prev[1] - fy, prev[2] - fz], [cur[0] - fx, cur[1] - fy, cur[2] - fz], () => ({ color: pick(MS_SUN_PETAL, 0.4), mat: 'silk' }));
      prev = cur;
    }
  }

  // Domed rich-brown Fibonacci textured seed-disc (`soil` + warm toasted `sand` floret specks!)
  const discSteps = Math.ceil(discR + 1);
  for (let dv = -discSteps; dv <= discSteps; dv += 1) {
    for (let du = -discSteps; du <= discSteps; du += 1) {
      const rn = Math.hypot(du, dv) / discR;
      if (rn > 1.02) continue;
      const dome = Math.sqrt(Math.max(0, 1 - rn * rn)) * 2.8;
      const ptF = toW(du, dv, dome + 0.6);
      const ptB = toW(du, dv, -0.8);
      const spiral = Math.sin(Math.hypot(du, dv) * 1.9 + Math.atan2(dv, du) * 5);
      const isPollenRing = rn > 0.72 && rn < 0.9 && spiral > 0.25;
      const col = isPollenRing
        ? MS_SUN_PETAL[0]
        : pick(MS_SEED_DISC, clamp(0.18 + (1 - rn) * 0.52 + spiral * 0.16, 0, 0.99));
      const mat = isPollenRing ? 'sand' : 'soil';
      bridgeLine(g, ptB, ptF, () => ({ color: col, mat }));
    }
  }
}

function stampBlackberryCluster(g, cx, cy, cz, scale = 1.0, anchor = null) {
  // Tiny sepal crown cap anchoring berry firmly onto bramble hedge leaf cushion
  safeSet(g, cx, cy + 2, cz, MS_BRAMBLE_LEAF[2], 'foliage');
  safeSet(g, cx + 1, cy + 2, cz, MS_BRAMBLE_LEAF[2], 'foliage');
  if (anchor) {
    bridgeLine(g, [cx, cy, cz], anchor, () => ({ color: MS_CANE[1], mat: 'timber' }));
    bridgeLine(g, [cx, cy + 1, cz], [anchor[0], anchor[1], anchor[2]], () => ({ color: MS_BRAMBLE_LEAF[1], mat: 'foliage' }));
  }
  const r = 1.65 * scale;
  stampEllipsoid(g, cx, cy, cz, r, r * 1.12, r, (vx, vy, vz, nx, ny) => ({
    color: pick(MS_BERRY, clamp(0.2 + (ny + 0.6) * 0.42 + (vx + vz) % 2 * 0.18, 0, 0.99)),
    mat: 'glaze',
  }));
}

function stampDaisyTuft(g, cx, cy, cz, stemH, seed) {
  const tx = Math.round(cx + (hash2(cx, cz, seed) - 0.5) * 2);
  const tz = Math.round(cz + (hash2(cz, cx, seed + 7) - 0.5) * 2);
  const ty = Math.round(cy + stemH);
  bridgeLine(g, [cx, cy - 1, cz], [tx, ty, tz], () => ({ color: MS_TURF[1], mat: 'foliage' }));
  bridgeLine(g, [cx + 1, cy - 1, cz], [tx + 1, ty, tz], () => ({ color: MS_TURF[2], mat: 'foliage' }));
  // White radial daisy petals with 6-connected inner cardinal collar
  const offsets = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [2, 0], [-2, 0], [0, 2], [0, -2],
    [1, 1], [-1, 1], [1, -1], [-1, -1],
  ];
  for (const [dx, dz] of offsets) {
    safeSet(g, tx + dx, ty, tz + dz, pick(MS_DAISY, clamp(0.35 + (dx + dz) * 0.12, 0, 0.99)), 'silk');
    safeSet(g, tx + dx, ty - 1, tz + dz, MS_DAISY[0], 'silk');
  }
  // Sunny saffron center button
  safeSet(g, tx, ty + 1, tz, MS_DAISY_CORE[1], 'sand');
  safeSet(g, tx + 1, ty + 1, tz, MS_DAISY_CORE[0], 'sand');
  safeSet(g, tx, ty + 1, tz + 1, MS_DAISY_CORE[0], 'sand');
  safeSet(g, tx, ty, tz, MS_DAISY_CORE[1], 'sand');
}

export function buildMeadowGiantSunflowerAndBerryHedge(opts = {}) {
  const g = new VoxelCraftGrid(MS_DIM_X, MS_DIM_Y, MS_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MS_MATS,
  });

  // 1) Rolling lush emerald meadow loam mound grounded cleanly at y = 0 (even/odd aligned)
  for (let z = 6; z <= MS_DIM_Z - 7; z += 1) {
    for (let x = 6; x <= MS_DIM_X - 7; x += 1) {
      const nx = (x - MS_CX) / 45;
      const nz = (z - MS_CZ) / 36;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.5) * 0.11 + Math.cos(ang * 3 - 0.7) * 0.08;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const rearLift = clamp((MS_CZ - z) / 28, -0.2, 1.0) * 5;
      const mound = Math.pow(clamp(1 - d * d, 0, 1), 0.7) * 7;
      const h = Math.max(1, Math.round(2 + mound + rearLift * (1 - d * 0.45)));
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1) {
          const n = hash2(Math.floor(x / 2), Math.floor(z / 2), 131);
          g.set(x, y, z, pick(MS_TURF, clamp(0.28 + (1 - d) * 0.35 + n * 0.32, 0, 0.99)), 'foliage');
        } else {
          g.set(x, y, z, pick(MS_LOAM, hash3(x, y, z, 83)), 'soil');
        }
      }
    }
  }

  // 2) Moss-draped meadow limestone stone-cluster anchoring center-front
  const rocks = [
    [MS_CX - 6, 6, MS_CZ + 6, 11.5, 8.2, 9.6, 211],
    [MS_CX + 10, 5, MS_CZ + 12, 8.8, 6.2, 7.6, 239],
    [MS_CX - 18, 4, MS_CZ + 14, 7.4, 5.2, 6.8, 257],
    [MS_CX + 2, 7, MS_CZ - 4, 9.4, 7.4, 8.2, 271],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of rocks) {
    stampNaturalRock(g, rx, ry, rz, sx, sy, sz, MS_STONE, MS_TURF, {
      seed,
      angular: false,
      mat: 'stone',
      topMat: 'foliage',
      topThreshold: 0.38,
      paintFn: paintMeadowStone,
    });
  }

  // 3) Lush curved blackberry bramble hedge weaving behind the stones
  const hedgeArc = [
    [MS_CX - 32, 14, MS_CZ - 10, 10.5, 8.2, 9.2, 307],
    [MS_CX - 18, 16, MS_CZ - 17, 12.2, 9.6, 10.4, 331],
    [MS_CX - 2, 17, MS_CZ - 20, 12.6, 10.2, 10.6, 353],
    [MS_CX + 16, 16, MS_CZ - 17, 12.0, 9.4, 10.2, 379],
    [MS_CX + 30, 14, MS_CZ - 8, 10.8, 8.5, 9.4, 401],
    [MS_CX + 34, 11, MS_CZ + 6, 9.0, 7.0, 8.2, 421],
  ];
  for (const [hx, hy, hz, rx, ry, rz, seed] of hedgeArc) {
    // Ground woody cane root securely below every hedge bush into y = 0
    drawTube(g, [
      [hx, 1, hz],
      [hx + Math.sin(seed) * 3, hy * 0.55, hz + Math.cos(seed) * 2],
      [hx, hy, hz],
    ], 2.2, 1.4, () => ({ color: MS_CANE[1], mat: 'timber' }), { steps: 14, minThick2: true });
    stampFoliageCloud(g, hx, hy, hz, rx, ry, rz, MS_BRAMBLE_LEAF, {
      seed,
      lobes: 6,
      flatBottom: 0.65,
      blockQ: 2,
    });
  }

  // Arching thorny bramble canes draping visibly across the hedge crest
  const canes = [
    [[MS_CX - 28, 18, MS_CZ - 6], [MS_CX - 14, 29, MS_CZ - 15], [MS_CX + 4, 25, MS_CZ - 17]],
    [[MS_CX - 4, 20, MS_CZ - 16], [MS_CX + 14, 30, MS_CZ - 15], [MS_CX + 30, 21, MS_CZ - 4]],
    [[MS_CX + 26, 14, MS_CZ + 2], [MS_CX + 36, 22, MS_CZ + 6], [MS_CX + 38, 11, MS_CZ + 12]],
  ];
  for (const pts of canes) {
    drawTube(g, pts, 1.4, 1.0, () => ({ color: MS_CANE[2], mat: 'timber' }), { steps: 20, minThick2: true });
  }

  // Plump dark-violet blackberry clusters studding front, flanks, and crest of the bramble hedge!
  const berries = [
    [MS_CX - 28, 16, MS_CZ - 1], [MS_CX - 22, 22, MS_CZ - 9], [MS_CX - 13, 18, MS_CZ - 7],
    [MS_CX - 6, 24, MS_CZ - 11], [MS_CX + 4, 22, MS_CZ - 10], [MS_CX + 13, 19, MS_CZ - 8],
    [MS_CX + 21, 23, MS_CZ - 9], [MS_CX + 29, 17, MS_CZ], [MS_CX + 34, 16, MS_CZ + 11],
    [MS_CX - 18, 22, MS_CZ - 24], [MS_CX + 2, 23, MS_CZ - 27], [MS_CX + 18, 21, MS_CZ - 24],
    [MS_CX - 34, 15, MS_CZ - 14], [MS_CX + 29, 19, MS_CZ - 15],
  ];
  for (let i = 0; i < berries.length; i += 1) {
    const [bx, by, bz] = berries[i];
    let bestAnchor = hedgeArc[0];
    let bestDist2 = Infinity;
    for (const h of hedgeArc) {
      const d2 = (bx - h[0]) ** 2 + (by - h[1]) ** 2 + (bz - h[2]) ** 2;
      if (d2 < bestDist2) { bestDist2 = d2; bestAnchor = h; }
    }
    stampBlackberryCluster(g, bx, by, bz, i % 3 === 0 ? 1.15 : 0.96, [bestAnchor[0], bestAnchor[1], bestAnchor[2]]);
  }

  // 4) Towering golden-petaled giant sunflowers (varied heights & angles for 360-degree charm!)
  const sunSpecs = [
    // Hero tall sunflower towering center-left facing sunlit front-right
    [MS_CX - 18, 8, MS_CZ + 3, 52, -4, 4, 0.2, 0.35, 0.92, 11.4, 11],
    // Tall companion sunflower on right facing front-left
    [MS_CX + 20, 8, MS_CZ + 1, 45, 5, 5, -0.3, -0.38, 0.90, 10.2, 29],
    // Mid-height rear-center sunflower peeking slightly sideways/back-right for rich 360 silhouette
    [MS_CX - 2, 9, MS_CZ - 14, 58, 3, -4, 0.4, 0.55, -0.68, 9.6, 47],
    // Shorter cheerful sunflower leaning gracefully near front-left stones
    [MS_CX - 26, 5, MS_CZ + 16, 30, -5, 5, 0.1, -0.45, 0.88, 8.2, 67],
    // Playful younger sunflower tucked near right stone
    [MS_CX + 24, 5, MS_CZ + 16, 26, 4, 6, -0.2, 0.4, 0.9, 7.6, 89],
  ];
  for (const [x, y, z, h, lx, lz, yaw, tx, tz, r, seed] of sunSpecs) {
    const gy = findSurfaceY(g, x, z, 24, y);
    stampGiantSunflower(g, x, gy, z, h, lx, lz, yaw, tx, tz, r, seed);
  }

  // 5) Crisp white-petaled daisy tufts nestled around mossy meadow stones & front apron
  const daisies = [
    [MS_CX - 12, MS_CZ + 22, 7, 13],
    [MS_CX - 4, MS_CZ + 24, 8, 29],
    [MS_CX + 5, MS_CZ + 23, 7, 43],
    [MS_CX + 14, MS_CZ + 22, 6, 59],
    [MS_CX - 32, MS_CZ + 11, 7, 71],
    [MS_CX + 32, MS_CZ + 18, 6, 83],
    [MS_CX - 16, MS_CZ + 6, 6, 97],
  ];
  for (const [dx, dz, h, seed] of daisies) {
    const sy = findSurfaceY(g, dx, dz, 24, 4);
    stampDaisyTuft(g, dx, sy, dz, h, seed);
  }

  return finalizeRareBiomeFloraGrid(MEADOW_SUNFLOWER_HEDGE_ID, g, opts, 'wildflower_meadow');
}

// ============================================================================
// 5. Steppe Windswept Silver-Sage Cairn (`terracotta_canyon`)
//    Wind-carved ochre limestone mound draped in silvery-blue steppe sagebrush
//    bushes, twisted copper-bark juniper roots, golden feather-grass plumes,
//    and glowing amber resin knots (`emissive_rune`).
//    Materials: 8 keys (stone, ashlar, sand, timber, foliage, thatch, endgrain, emissive_rune)
// ============================================================================

const SS_DIM_X = 104;
const SS_DIM_Y = 82;
const SS_DIM_Z = 96;
const SS_CX = 52;
const SS_CZ = 48;
const SS_MATS = ['stone', 'ashlar', 'sand', 'timber', 'foliage', 'thatch', 'endgrain', 'emissive_rune'];

const SS_LIMESTONE = [0x8e6b43, 0xa88252, 0xc29b65, 0xd8b57d, 0xe8cc98];
const SS_GRIT = [0xb08a5a, 0xc49f6c, 0xd6b482];
const SS_SAGE = [0x466361, 0x5c7f7c, 0x769c99, 0x94bab5, 0xb4d1cb];
const SS_COPPER_BARK = [0x5e2c1d, 0x7d3b25, 0x9e4f30, 0xbd6840];
const SS_HEARTWOOD = [0xa89279, 0xc2ad93, 0xd6c4ac];
const SS_GRASS = [0x8c7733, 0xab9341, 0xc9b155, 0xe0cc74, 0xf2e198];
const SS_RESIN = [0xd97314, 0xf59f20, 0xffd75e];

const paintOchreLimestone = paint('ashlar', 0xc29a62, {
  plane: 'xy',
  blockW: 9,
  courseH: 5,
  mortar: false,
  variance: 0.08,
});
const paintSteppeGrit = paint('plaster', 0xc8a370, {
  plane: 'xz',
  variance: 0.07,
});
const paintFeatherGrass = paint('thatch', 0xcbb45a, {
  variance: 0.09,
});

function limestoneStrataColor(vx, vy, vz) {
  const wave = Math.sin(vy * 0.45 + Math.cos(vx * 0.09 - vz * 0.08) * 0.8);
  const t = clamp(0.24 + ((wave + 1) * 0.34) + (hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 193) - 0.5) * 0.16, 0, 0.99);
  return pick(SS_LIMESTONE, t);
}

function stampFeatherGrassPlume(g, ox, oy, oz, height, windX, windZ, seed) {
  // Grounded airy fan of 3 graceful wind-swept golden feather-grass blades (slender & LOD1-safe via y^1 pairing!)
  const count = 3;
  const sideX = Math.abs(windX) >= Math.abs(windZ) ? 0 : 1;
  const sideZ = Math.abs(windX) >= Math.abs(windZ) ? 1 : 0;
  const writeGrassPair = (bx, by, bz, c) => {
    if (g.inBounds(bx, by ^ 1, bz)) g.set(bx, by ^ 1, bz, c, 'thatch');
    return { color: c, mat: 'thatch' };
  };
  for (let i = 0; i < count; i += 1) {
    const spread = i - 1; // -1, 0, +1 fan across the breeze
    const bx = ox + sideX * spread * 3.0 + (hash2(i, seed, 19) - 0.5) * 1.2;
    const bz = oz + sideZ * spread * 3.0 + (hash2(i, seed, 23) - 0.5) * 1.2;
    const h = height * (i === 1 ? 1.04 : 0.72 + hash2(i, seed, 31) * 0.18);
    const wx = windX * (i === 1 ? 1.18 : 0.78 + hash2(i, seed, 61) * 0.25) + sideX * spread * 2.2;
    const wz = windZ * (i === 1 ? 1.18 : 0.78 + hash2(i, seed, 73) * 0.25) + sideZ * spread * 2.2;
    const pts = [
      [bx, oy - 2, bz],
      [bx + wx * 0.24, oy + h * 0.46, bz + wz * 0.24],
      [bx + wx * 0.72, oy + h * 0.88, bz + wz * 0.72],
      [bx + wx, oy + h * 0.76, bz + wz],
    ];
    let prev = pts[0];
    const steps = 16;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const p = evalCatmullRom(pts, t);
      const col = t > 0.6
        ? pick(SS_GRASS, clamp(0.66 + (t - 0.6) * 0.85, 0, 0.99))
        : (t < 0.22 ? SS_GRASS[0] : paintFeatherGrass(Math.round(p[0]), Math.round(p[1]), Math.round(p[2])));
      bridgeLine(g, prev, p, (x, y, z) => writeGrassPair(x, y, z, col));
      if (t > 0.56) {
        // Fluffy sunlit golden plume head leaning gracefully into the steppe wind
        const headCol = pick(SS_GRASS, clamp(0.76 + (t - 0.56) * 0.52, 0, 0.99));
        bridgeLine(
          g,
          [prev[0] + sideX, prev[1], prev[2] + sideZ],
          [p[0] + sideX, p[1], p[2] + sideZ],
          (x, y, z) => writeGrassPair(x, y, z, headCol)
        );
        if (t > 0.66 && t < 0.92) {
          const px = Math.round(p[0]);
          const py = Math.round(p[1]) + 2;
          const pz = Math.round(p[2]);
          writeGrassPair(px, py, pz, SS_GRASS[4]);
          safeSet(g, px, py, pz, SS_GRASS[4], 'thatch');
        }
      }
      prev = p;
    }
  }
}

function stampAmberResinKnot(g, x, y, z, scale = 1.0) {
  const ex = Math.floor(x / 2) * 2;
  const ey = Math.floor(y / 2) * 2;
  const ez = Math.floor(z / 2) * 2;
  // Bark collar anchoring glowing amber knot solidly to copper-bark juniper limb
  for (let dz = -1; dz <= 2; dz += 1) {
    for (let dx = -1; dx <= 2; dx += 1) {
      safeSet(g, ex + dx, ey - 1, ez + dz, SS_COPPER_BARK[1], 'timber');
    }
  }
  stampEvenBlock2(g, ex, ey, ez, SS_RESIN[0], 'emissive_rune');
  stampEvenBlock2(g, ex, ey + 2, ez, SS_RESIN[1], 'emissive_rune');
  if (scale >= 1.0) {
    stampEvenBlock2(g, ex + 2, ey, ez, SS_RESIN[1], 'emissive_rune');
    stampEvenBlock2(g, ex, ey, ez + 2, SS_RESIN[1], 'emissive_rune');
    stampEvenBlock2(g, ex, ey + 4, ez, SS_RESIN[2], 'emissive_rune');
  }
}

export function buildSteppeWindsweptSilverSageCairn(opts = {}) {
  const g = new VoxelCraftGrid(SS_DIM_X, SS_DIM_Y, SS_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: SS_MATS,
  });

  // 1) Wind-carved ochre limestone mound with horizontal terrace steps (even/odd aligned)
  for (let z = 6; z <= SS_DIM_Z - 7; z += 1) {
    for (let x = 6; x <= SS_DIM_X - 7; x += 1) {
      const nx = (x - SS_CX) / 42;
      const nz = (z - SS_CZ) / 38;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 - 0.8) * 0.14 + Math.cos(ang * 5 + 0.5) * 0.08;
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;

      const windScoop = clamp((SS_CX - x) / 34, -0.35, 1.0) * 6;
      const rawH = 2.5 + Math.pow(clamp(1 - d * d, 0, 1), 0.72) * 20 + windScoop * (1 - d * 0.5);
      const stepped = Math.floor(rawH / 3) * 3 + (rawH % 3 > 1.5 ? 2 : 1);
      const h = Math.max(1, Math.round(stepped));

      for (let y = 0; y <= h; y += 1) {
        if (y === h && d > 0.68 && hash2(Math.floor(x / 2), Math.floor(z / 2), 149) > 0.34) {
          g.set(x, y, z, paintSteppeGrit(x, y, z), 'sand');
        } else if (y === h && hash2(Math.floor(x / 2), Math.floor(z / 2), 173) > 0.55) {
          g.set(x, y, z, paintOchreLimestone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, limestoneStrataColor(x, y, z), y >= h - 1 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // 2) Stacked wind-carved flat limestone steppe cairn crowning the ridge crest (flush stacked!)
  const cairnBaseY = findSurfaceY(g, SS_CX - 3, SS_CZ - 4, 38, 22);
  const slabs = [
    [SS_CX - 3, SS_CZ - 4, 10.5, 3.8, 8.8, 211],
    [SS_CX - 4, SS_CZ - 4, 8.4, 3.4, 7.2, 229],
    [SS_CX - 2, SS_CZ - 5, 6.4, 3.0, 5.6, 251],
    [SS_CX - 3, SS_CZ - 4, 4.6, 2.7, 4.2, 271],
  ];
  let stackTopY = cairnBaseY;
  for (const [cx, cz, rx, ry, rz, seed] of slabs) {
    const centerY = stackTopY + Math.max(1, Math.floor(ry * 0.52));
    stampNaturalRock(g, cx, centerY, cz, rx, ry, rz, SS_LIMESTONE, null, {
      seed,
      angular: true,
      flatTop: 0.35,
      mat: 'ashlar',
      paintFn: paintOchreLimestone,
    });
    // Seat core directly onto stackTopY so zero air gaps exist between flat cairn slabs
    bridgeLine(g, [cx, stackTopY - 1, cz], [cx, centerY, cz], () => ({
      color: paintOchreLimestone(cx, centerY, cz),
      mat: 'ashlar',
    }));
    stackTopY = findSurfaceY(g, cx, cz, 56, centerY + 2);
  }
  // Companion shoulder boulder on front-right for balanced asymmetry
  stampNaturalRock(g, SS_CX + 22, 6, SS_CZ + 14, 9.2, 6.2, 7.8, SS_LIMESTONE, SS_GRIT, {
    seed: 293,
    angular: true,
    mat: 'stone',
    topMat: 'sand',
    topThreshold: 0.55,
  });

  // 3) Twisted copper-bark juniper roots & windswept deadwood snags gripping the cairn flanks!
  const juniperMain = [
    [SS_CX - 14, cairnBaseY + 2, SS_CZ + 4],
    [SS_CX - 24, cairnBaseY + 11, SS_CZ + 2],
    [SS_CX - 20, cairnBaseY + 22, SS_CZ - 2],
    [SS_CX - 6, cairnBaseY + 28, SS_CZ + 1],
    [SS_CX + 12, cairnBaseY + 31, SS_CZ + 4],
  ];
  drawTube(g, juniperMain, 3.6, 1.8, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: t > 0.68 && (Math.floor(vy + vx) % 3 === 0)
      ? pick(SS_HEARTWOOD, clamp(0.4 + t * 0.5, 0, 0.99))
      : pick(SS_COPPER_BARK, clamp(0.2 + t * 0.65, 0, 0.99)),
    mat: t > 0.72 && (dx > 0) ? 'endgrain' : 'timber',
  }), { steps: 42, fluteAmp: 0.6, fluteFreq: 5, fluteTwist: 0.28, minThick2: true });

  // Deadwood silver-bleached fork spiraling upward downwind
  const deadFork = [
    [SS_CX - 19, cairnBaseY + 20, SS_CZ - 2],
    [SS_CX - 10, cairnBaseY + 31, SS_CZ - 10],
    [SS_CX + 4, cairnBaseY + 36, SS_CZ - 11],
  ];
  drawTube(g, deadFork, 2.2, 1.1, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(SS_HEARTWOOD, clamp(0.25 + t * 0.65, 0, 0.99)),
    mat: 'endgrain',
  }), { steps: 22, minThick2: true });

  // Copper-bark root tendons clamping tightly down over limestone mound right into y = 0
  const roots = [
    [[SS_CX - 15, cairnBaseY + 3, SS_CZ + 4], [SS_CX - 28, 12, SS_CZ + 14], [SS_CX - 32, 1, SS_CZ + 20]],
    [[SS_CX - 13, cairnBaseY + 2, SS_CZ + 6], [SS_CX - 8, 10, SS_CZ + 21], [SS_CX - 5, 1, SS_CZ + 27]],
    [[SS_CX - 15, cairnBaseY + 2, SS_CZ + 1], [SS_CX - 29, 13, SS_CZ - 12], [SS_CX - 33, 1, SS_CZ - 18]],
    [[SS_CX - 10, cairnBaseY, SS_CZ - 6], [SS_CX + 8, 14, SS_CZ - 18], [SS_CX + 18, 1, SS_CZ - 22]],
  ];
  for (const r of roots) {
    drawTube(g, r, 2.7, 1.35, (vx, vy, vz, dx, dy, dz, rad, t) => ({
      color: pick(SS_COPPER_BARK, clamp(0.18 + t * 0.62, 0, 0.99)),
      mat: 'timber',
    }), { steps: 26, minThick2: true });
  }

  // 4) Silvery-blue steppe sagebrush cushions draping limestone shelves & juniper crown
  const sageBushes = [
    [SS_CX + 12, cairnBaseY + 32, SS_CZ + 4, 11.2, 4.4, 9.2, 401],
    [SS_CX - 4, cairnBaseY + 29, SS_CZ + 2, 9.4, 4.0, 8.2, 421],
    [SS_CX + 14, 15, SS_CZ + 6, 10.6, 5.8, 9.4, 443],
    [SS_CX - 20, 12, SS_CZ + 16, 9.6, 5.4, 8.4, 463],
    [SS_CX + 18, 12, SS_CZ - 12, 9.2, 5.2, 8.2, 487],
    [SS_CX - 22, 13, SS_CZ - 16, 8.8, 4.8, 7.8, 509],
  ];
  for (const [sx, sy, sz, rx, ry, rz, seed] of sageBushes) {
    stampFoliageCloud(g, sx, sy, sz, rx, ry, rz, SS_SAGE, {
      seed,
      lobes: 6,
      flatBottom: 0.62,
      blockQ: 2,
    });
  }

  // 5) Synchronized wind-swept golden feather-grass plumes (`thatch`) leaning +X/+Z!
  const grasses = [
    [SS_CX + 2, SS_CZ + 18, 22, 11, 3, 601],
    [SS_CX + 24, SS_CZ + 2, 24, 12, 4, 619],
    [SS_CX - 16, SS_CZ + 22, 20, 10, 3, 643],
    [SS_CX + 8, SS_CZ - 20, 23, 12, 2, 673],
    [SS_CX - 28, SS_CZ + 6, 19, 10, 2, 691],
    [SS_CX + 28, SS_CZ + 18, 18, 9, 3, 709],
    [SS_CX - 12, SS_CZ - 22, 20, 11, 2, 727],
  ];
  for (const [gx, gz, h, wx, wz, seed] of grasses) {
    const sy = findSurfaceY(g, gx, gz, 38, 8);
    stampFeatherGrassPlume(g, gx, sy, gz, h, wx, wz, seed);
  }

  // 6) Glowing amber resin knots (`emissive_rune`, even 2x2x2-aligned!) oozing from juniper forks & roots
  stampAmberResinKnot(g, SS_CX - 20, cairnBaseY + 18, SS_CZ, 1.15);
  stampAmberResinKnot(g, SS_CX - 10, cairnBaseY + 26, SS_CZ + 2, 1.0);
  stampAmberResinKnot(g, SS_CX - 24, 13, SS_CZ + 12, 1.0);
  stampAmberResinKnot(g, SS_CX - 10, 11, SS_CZ + 19, 0.9);
  stampAmberResinKnot(g, SS_CX + 4, 15, SS_CZ - 16, 0.9);

  return finalizeRareBiomeFloraGrid(STEPPE_SAGE_CAIRN_ID, g, opts, 'terracotta_canyon');
}
