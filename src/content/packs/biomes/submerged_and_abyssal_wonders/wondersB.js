/**
 * @file src/content/packs/biomes/submerged_and_abyssal_wonders/wondersB.js
 * Two monumental pure-data geological and botanical biome wonders (vs = 0.05m):
 *   3. `wnd_canyon_leviathan_rib_arch` (amber_canyon_badlands)
 *   4. `wnd_mistfen_petrified_spirit_root_arch` (mistfen_willow_mire)
 *
 * Zero Three.js imports, zero static fluids, zero fallback solid types,
 * zero spaced middots, zero emoji.
 */

import {
  BLOCK_Q,
  ID_LEVIATHAN_RIB_ARCH,
  ID_SPIRIT_ROOT_ARCH,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  buildWonderHandle,
  clamp,
  drawEllipticalArch,
  drawTube,
  fbm2,
  lerp,
  lerpColorHex,
  paint,
  pick,
  qHash2,
  qHash3,
  safeClear,
  safeSet,
  smoothstep,
  stampAligned2x2Node,
  stampEllipsoid,
} from './wonderPrimitives.js';

// ============================================================================
// 3. wnd_canyon_leviathan_rib_arch (~5.60 x 4.10 x 4.50m, vs = 0.05m)
//    Target biome: amber_canyon_badlands
//    Sun-bleached pale-ivory colossal ancient leviathan ribs arching
//    symmetrically out of wind-fluted red terracotta sandstone scree,
//    draped with desert sagebrush and weathered ochre sand ripples.
// ============================================================================

export function buildCanyonLeviathanRibArch(ctx = {}) {
  const dimX = 116;
  const dimY = 84;
  const dimZ = 96;
  const cx = 58;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'plaster', 'sand', 'foliage', 'timber', 'endgrain'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const canyonDeepRock = [0x6e2a1e, 0x823424, 0x96402c];
  const terracottaStrata = [0xa8482c, 0xbe5a35, 0xcf6e3f, 0xdc854d, 0xe49d63];
  const ochreSandPal = [0xc88d56, 0xd8a067, 0xe5b37c, 0xedc694];
  const ivoryBonePal = [0xcab99f, 0xd9cbb4, 0xe6dcc9, 0xefe7d8];
  const dustBoneBlend = 0xd9a870;
  const marrowPal = [0x5e4735, 0x765a42, 0x907055];
  const sageLeafPal = [0x4c624d, 0x627c63, 0x7a9678, 0x95ad8f];
  const dryScrubWood = [0x5c4738, 0x705846, 0x846a56];

  const paintSandstone = paint('ashlar', 0xc25e37, { courseH: 4, blockW: 18, blockD: 14, mortar: false, variance: 0.08 });
  const paintBone = paint('plaster', 0xe2d6c3, { variance: 0.05 });
  const paintMarrow = paint('endgrain', 0x785c44, { variance: 0.07 });
  const paintWood = paint('timber', 0x6c5442, { plankW: 3, plankLen: 14, mortar: false, variance: 0.08 });

  // 1) Twin wind-fluted red terracotta sandstone scree mounds flanking an open ochre ripple corridor
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = dx / 50.5;
      const nz = dz / 40.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.25) * 0.06 + Math.cos(ang * 5 - 0.5) * 0.04;
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.0) continue;

      const absX = Math.abs(dx);
      const meander = (fbm2(x, z, 13, 89) - 0.5) * 9.0;
      const edgeFade = smoothstep(1.0, 0.78, r);
      const moundMask = smoothstep(14.5, 34.0, absX + meander * 0.65) * (1.0 - smoothstep(42.0, 50.5, absX));
      const zEndFade = 1.0 - smoothstep(26.0, 39.5, Math.abs(dz));
      const yardangFlute = Math.sin(z * 0.24 + fbm2(x, z, 11, 29) * 3.0) * 2.8;
      const n = (fbm2(x, z, 14, 57) - 0.5) * 5.0;

      // Differential erosion terraced sandstone heights
      const rawRidgeH = moundMask * zEndFade * (25.0 + yardangFlute + n);
      const steppedRidgeH = Math.floor(rawRidgeH / 3) * 3;

      // Eolian ochre wind-ripples across the open floor corridor!
      const ripple = (Math.sin(z * 0.55 + Math.sin(x * 0.16) * 1.4) * 0.5 + 0.5) * 1.45 * edgeFade;
      const h = Math.max(2, Math.round(2 + ripple + steppedRidgeH * edgeFade));
      const q = qHash2(x, z, 601, BLOCK_Q);

      for (let y = 0; y <= h; y += 1) {
        if (y <= 1) {
          g.set(x, y, z, canyonDeepRock[0], 'stone');
        } else if (absX + meander * 0.65 < 23.0 && y >= h - 1 && steppedRidgeH < 9) {
          // Wind-rippled ochre sand corridor spilling gently into sandstone toes
          const rPhase = clamp((Math.sin(z * 0.55 + Math.sin(x * 0.16) * 1.4) * 0.5 + 0.5) * 0.8 + q * 0.2, 0, 0.99);
          g.set(x, y, z, pick(ochreSandPal, rPhase), 'sand');
        } else if (y === h && steppedRidgeH >= 9 && r > 0.65 && q > 0.52) {
          g.set(x, y, z, pick(ochreSandPal, clamp(0.2 + q * 0.65, 0, 0.99)), 'sand');
        } else {
          const band = Math.sin(y * 0.52 + fbm2(x, z, 16, 103) * 1.8);
          if (band < -0.52) {
            g.set(x, y, z, pick(canyonDeepRock, clamp(0.2 + q * 0.7, 0, 0.99)), 'stone');
          } else {
            const strataCol = lerpColorHex(
              paintSandstone(x, y, z),
              pick(terracottaStrata, clamp(0.5 + band * 0.45, 0, 0.99)),
              0.52
            );
            g.set(x, y, z, strataCol, 'ashlar');
          }
        }
      }
    }
  }

  // Sculpted angular terracotta scree boulders flanking the ribs for dramatic depth
  const screeBlocks = [
    [cx - 33, 18, cz - 14, 9.5, 11.5, 9.0],
    [cx + 33, 17, cz - 14, 9.5, 10.5, 9.0],
    [cx - 35, 14, cz + 12, 8.5, 9.0, 8.5],
    [cx + 35, 15, cz + 11, 8.5, 9.5, 8.5],
    [cx - 28, 12, cz + 22, 6.5, 6.5, 6.5],
    [cx + 28, 11, cz + 22, 6.5, 6.0, 6.5],
    [cx - 23, 5, cz + 28, 4.8, 3.8, 4.4],
    [cx + 23, 5, cz - 26, 5.2, 4.2, 4.6],
  ];
  for (const [bx, by, bz, rx, ry, rz] of screeBlocks) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const band = Math.sin(vy * 0.55 + vx * 0.08);
      if (ny > 0.65 && qHash3(vx, vy, vz, 77, 3) > 0.45) {
        return { color: pick(ochreSandPal, 0.65), mat: 'sand' };
      }
      return {
        color: lerpColorHex(paintSandstone(vx, vy, vz), pick(terracottaStrata, clamp(0.5 + band * 0.45, 0, 0.99)), 0.45),
        mat: band < -0.5 ? 'stone' : 'ashlar',
      };
    });
  }

  // 2) Massive sun-bleached pale-ivory colossal leviathan ribs arching symmetrically!
  const boneSample = (seed, dustAmount = 0.25) => (vx, vy, vz, t, u, v) => {
    const q = qHash3(vx, vy, vz, seed, 3);
    const crack = Math.abs(Math.sin(t * 22 + seed)) < 0.075 && u > 0.22;
    if (crack) {
      return { color: pick(marrowPal, 0.55), mat: 'endgrain' };
    }
    const baseIvory = lerpColorHex(paintBone(vx, vy, vz), pick(ivoryBonePal, clamp(0.25 + t * 0.55 + q * 0.2, 0, 0.99)), 0.65);
    const baseCol = t < 0.14
      ? lerpColorHex(baseIvory, dustBoneBlend, (1 - t / 0.14) * 0.55)
      : (v > 0.35 && q > 0.45 ? lerpColorHex(baseIvory, dustBoneBlend, dustAmount) : baseIvory);
    return { color: baseCol, mat: 'plaster' };
  };

  // 5 dramatic symmetrical rib pairs spanning the amber canyon corridor (colossal profile!)
  // [zBase, xBase, apexH, apexGapX, sweepZ, thickB, thickN, snapRight]
  const ribPairs = [
    [-22, 34, 52, 4.5, -2.5, 3.6, 2.4, false],
    [-11, 37, 68, 3.0, -1.5, 4.2, 2.7, false],
    [1, 38, 80, 0.0, 0.0, 4.5, 2.9, false],
    [13, 36, 70, 3.8, 1.5, 4.1, 2.6, false],
    [24, 33, 56, 8.5, 2.5, 3.5, 2.3, true],
  ];

  ribPairs.forEach(([zOff, xSpan, apexH, gapX, sweepZ, rB, rN, snapRight], idx) => {
    for (const side of [-1, 1]) {
      const snapped = snapRight && side === 1;
      const baseZ = cz + zOff;
      const pts = snapped
        ? [
            [cx + side * xSpan, 6, baseZ],
            [cx + side * (xSpan + 2.5), 24, baseZ + sweepZ * 0.5],
            [cx + side * (xSpan - 4.0), 39, baseZ + sweepZ],
            [cx + side * (xSpan - 12.0), 47, baseZ + sweepZ * 1.1],
          ]
        : [
            [cx + side * xSpan, 6, baseZ],
            [cx + side * (xSpan + 3.0), apexH * 0.36, baseZ + sweepZ * 0.35],
            [cx + side * (xSpan * 0.78), apexH * 0.72, baseZ + sweepZ * 0.85],
            [cx + side * (xSpan * 0.38), apexH * 0.94, baseZ + sweepZ],
            [cx + side * gapX, apexH, baseZ + sweepZ],
          ];

      drawEllipticalArch(g, pts, {
        steps: snapped ? 30 : 48,
        rxFn: (t) => rB * (1.0 - t * 0.30),
        ryFn: (t) => rN * (1.0 - t * 0.25),
        upRef: [0, 0, 1],
        grooveAmp: 0.22,
        sampleFn: boneSample(1200 + idx * 31 + (side > 0 ? 7 : 0), 0.24),
      });

      stampEllipsoid(g, cx + side * (xSpan - 1.5), 14 + idx * 0.4, baseZ, rB * 1.32, rB * 1.12, rN * 1.42, (vx, vy, vz, nx, ny, nz, d2) => ({
        color: d2 < 0.45 ? paintBone(vx, vy, vz) : lerpColorHex(paintBone(vx, vy, vz), dustBoneBlend, 0.32),
        mat: 'plaster',
      }));

      if (snapped) {
        const endPt = pts[pts.length - 1];
        stampEllipsoid(g, endPt[0], endPt[1], endPt[2], 2.6, 2.3, 2.2, (vx, vy, vz, nx, ny, nz, d2) => ({
          color: d2 < 0.55 ? paintMarrow(vx, vy, vz) : ivoryBonePal[1],
          mat: d2 < 0.55 ? 'endgrain' : 'plaster',
        }));
      }
    }
  });

  // Rounded organic bone keystone boss where the colossal center ribs kiss cleanly (no flat block bar!)
  stampEllipsoid(g, cx, 79.5, cz + 1, 5.2, 3.2, 3.0, (vx, vy, vz, nx, ny, nz, d2) => ({
    color: d2 > 0.72 ? ivoryBonePal[3] : ivoryBonePal[2],
    mat: 'plaster',
  }));

  // Hero fallen weathered rib tip lying half-buried in the front-right sand apron
  drawEllipticalArch(g, [
    [cx + 10, 4, cz + 30],
    [cx + 19, 6, cz + 29],
    [cx + 28, 7, cz + 26],
  ], {
    steps: 22,
    rxFn: (t) => 2.6 - t * 0.6,
    ryFn: (t) => 2.0 - t * 0.4,
    upRef: [0, 1, 0],
    grooveAmp: 0.16,
    sampleFn: boneSample(1550, 0.34),
  });
  stampEllipsoid(g, cx + 10, 4.5, cz + 30, 2.1, 1.9, 2.0, (vx, vy, vz) => ({
    color: paintMarrow(vx, vy, vz),
    mat: 'endgrain',
  }));

  // 3) Monumental fossilized thoracic vertebrae spine arches anchored along the sandstone crests
  for (let i = 0; i < 4; i += 1) {
    const vz = cz - 17 + i * 12;
    for (const side of [-1, 1]) {
      const vx = cx + side * 32;
      const vy = 15 + (i === 1 || i === 2 ? 3 : 0);
      stampEllipsoid(g, vx, vy, vz, 4.8, 3.8, 4.2, (px, py, pz) => ({
        color: Math.abs(pz - vz) > 3.1 ? paintMarrow(px, py, pz) : paintBone(px, py, pz),
        mat: Math.abs(pz - vz) > 3.1 ? 'endgrain' : 'plaster',
      }));
      drawTube(g, [
        [vx, vy + 2, vz],
        [vx + side * 4.5, vy + 8, vz - 1.5],
      ], 2.0, 1.35, (px, py, pz) => ({
        color: pick(ivoryBonePal, 0.6),
        mat: 'plaster',
      }), { steps: 10, minR: 1.25 });
    }
  }

  // 4) Desert sagebrush clusters anchored on gnarled woody stems across ledges & rib roots
  const sageClusters = [
    [cx - 31, 21, cz + 17, 1.0],
    [cx + 32, 22, cz + 15, 0.95],
    [cx - 35, 25, cz - 7, 1.1],
    [cx + 35, 24, cz - 9, 1.0],
    [cx - 26, 15, cz + 25, 0.85],
    [cx + 26, 14, cz + 23, 0.8],
    [cx - 32, 24, cz - 19, 0.9],
    [cx + 31, 24, cz - 18, 0.9],
    [cx - 23, 8, cz + 29, 0.72],
    [cx + 22, 7, cz - 26, 0.76],
  ];
  sageClusters.forEach(([sx, sy, sz, sc], idx) => {
    drawTube(g, [
      [sx, sy - 6, sz],
      [sx + (idx % 2 === 0 ? 1.2 : -1.2), sy - 1, sz + 0.8],
      [sx + (idx % 2 === 0 ? -0.8 : 0.8), sy + 3 * sc, sz - 0.5],
    ], 1.55, 1.15, (px, py, pz) => ({
      color: paintWood(px, py, pz),
      mat: 'timber',
    }), { steps: 12, minR: 1.1 });

    const lobes = [
      [0, 3.2, 0, 4.0, 2.8, 3.8],
      [-2.8, 2.2, 1.6, 3.1, 2.4, 2.9],
      [2.6, 2.5, -1.4, 3.2, 2.5, 2.8],
    ];
    for (const [lx, ly, lz, rx, ry, rz] of lobes) {
      stampEllipsoid(g, sx + lx * sc, sy + ly * sc, sz + lz * sc, rx * sc, ry * sc, rz * sc, (px, py, pz, nx, ny) => {
        const q = qHash3(px, py, pz, 1700 + idx * 13, 2);
        return {
          color: pick(sageLeafPal, clamp(0.2 + (ny * 0.5 + 0.5) * 0.5 + q * 0.3, 0, 0.99)),
          mat: 'foliage',
        };
      });
    }
  });

  return buildWonderHandle(ID_LEVIATHAN_RIB_ARCH, g, ctx, {
    subBiomeId: 'amber_canyon_badlands',
    fluidContainers: Object.freeze([]),
  });
}

// ============================================================================
// 4. wnd_mistfen_petrified_spirit_root_arch (~5.20 x 4.50 x 4.60m, vs = 0.05m)
//    Target biome: mistfen_willow_mire
//    Monumental fossilized pale-silver heartwood stump atop twisted petrified
//    root-bridge arch, emerald shelf-moss, hanging spore tendrils, and glowing
//    jade heart-sap veins (aligned even 2x2x2 for LOD1 survival).
// ============================================================================

export function buildMistfenPetrifiedSpiritRootArch(ctx = {}) {
  const dimX = 112;
  const dimY = 92;
  const dimZ = 96;
  const cx = 56;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'emissive_rune', 'soil', 'plaster'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const peatSoilPal = [0x23201b, 0x2f2b24, 0x3b362d, 0x474136];
  const mireStonePal = [0x3d4442, 0x505a57, 0x65706c];
  const silverBarkPal = [0x828786, 0x999e9c, 0xb0b5b2, 0xc7cbc7];
  const petrifiedRingPal = [0x6b6257, 0x8a8073, 0xaba295, 0xc7bfb3];
  const shelfMossPal = [0x1c5933, 0x2b7842, 0x3f964f, 0x59b460, 0x79cc73];
  const fungiPal = [0xb0c2ae, 0xc8d7c4, 0xdee8d8];
  const tendrilPal = [0x235f39, 0x317a48, 0x449657];
  const jadeSapGlow = [0x2de89d, 0x5df8ba, 0x9effda];

  const paintPetrified = paint('ashlar', 0xa6aba8, { courseH: 6, blockW: 10, blockD: 10, mortar: false, variance: 0.08 });
  const paintHeartwood = paint('timber', 0x857c70, { plankW: 3, plankLen: 18, mortar: false, variance: 0.08 });
  const paintRings = paint('endgrain', 0x9c9285, { variance: 0.07 });
  const paintFungi = paint('plaster', 0xcedac9, { variance: 0.05 });

  // 1) Broad undulating mistfen peat bank mound with smooth fbm2 moss-to-peat floor gradient
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = dx / 48.0;
      const nz = dz / 40.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.2) * 0.07 + Math.cos(ang * 5 - 0.8) * 0.04;
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.0) continue;

      const edge = clamp(1 - r, 0, 1);
      const sideMound = smoothstep(14.0, 32.0, Math.abs(dx)) * (1.0 - smoothstep(38.0, 48.0, Math.abs(dx)));
      const n = (fbm2(x, z, 11, 211) - 0.5) * 4.5;
      const mossField = fbm2(x, z, 10, 777);
      const h = Math.max(2, Math.round(2 + sideMound * 11 * smoothstep(0.0, 0.28, edge) + edge * 2.2 + n * edge * 0.5));

      for (let y = 0; y <= h; y += 1) {
        if (y <= 1) {
          g.set(x, y, z, peatSoilPal[0], 'soil');
        } else if (y === h && Math.abs(dx) > 10 && mossField > 0.42) {
          g.set(x, y, z, pick(shelfMossPal, clamp((mossField - 0.35) * 1.35, 0, 0.99)), 'foliage');
        } else if (y === h && r > 0.55 && mossField < 0.26) {
          g.set(x, y, z, pick(mireStonePal, clamp(mossField * 3.0, 0, 0.99)), 'stone');
        } else {
          // Smooth layered organic peat tonal wave (zero blocky checkerboard!)
          g.set(x, y, z, pick(peatSoilPal, clamp(mossField * 0.72 + (y / 14) * 0.28, 0, 0.99)), 'soil');
        }
      }
    }
  }

  // Scattered lichened mire-stones seated around the root arch base
  const mireBoulders = [
    [cx - 33, 6, cz + 21, 5.2, 4.0, 4.8],
    [cx + 34, 5, cz + 19, 5.6, 3.8, 4.6],
    [cx - 35, 6, cz - 19, 5.0, 4.2, 4.5],
    [cx + 32, 6, cz - 21, 4.8, 3.9, 4.6],
  ];
  for (const [bx, by, bz, rx, ry, rz] of mireBoulders) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      if (ny > 0.52) return { color: pick(shelfMossPal, 0.55), mat: 'foliage' };
      return { color: pick(mireStonePal, clamp(0.25 + (ny * 0.5 + 0.5) * 0.65, 0, 0.99)), mat: 'stone' };
    });
  }

  // 2) Eight twisted petrified buttress roots forming a high walkable natural cavern archway!
  const rootSample = (seed) => (vx, vy, vz, t, rx, ry, rz, rad, ang) => {
    const flute = Math.cos(ang * 5 + vy * 0.14 + seed);
    const topMoss = vy > ry + rad * 0.22 && qHash3(vx, vy, vz, seed + 19, 3) > 0.28;
    if (topMoss) {
      return {
        color: pick(shelfMossPal, clamp(0.28 + t * 0.4 + flute * 0.15, 0, 0.99)),
        mat: 'foliage',
      };
    }
    if (flute < -0.45) {
      return { color: paintHeartwood(vx, vy, vz), mat: 'timber' };
    }
    const stoneBlend = t < 0.28 ? 0.48 : 0.18;
    return {
      color: lerpColorHex(paintPetrified(vx, vy, vz), pick(silverBarkPal, clamp(0.35 + flute * 0.4, 0, 0.99)), 0.55),
      mat: qHash3(vx, vy, vz, seed + 41, 4) < stoneBlend ? 'stone' : 'ashlar',
    };
  };

  const rootSpecs = [
    { pts: [[cx - 10, 46, cz + 6], [cx - 22, 40, cz + 14], [cx - 29, 25, cz + 20], [cx - 33, 6, cz + 24], [cx - 36, 1, cz + 27]], r0: 6.2, r1: 4.0 },
    { pts: [[cx + 10, 46, cz + 6], [cx + 22, 40, cz + 14], [cx + 29, 25, cz + 20], [cx + 33, 6, cz + 24], [cx + 36, 1, cz + 27]], r0: 6.2, r1: 4.0 },
    { pts: [[cx - 9, 46, cz - 7], [cx - 21, 40, cz - 14], [cx - 28, 25, cz - 20], [cx - 33, 6, cz - 24], [cx - 35, 1, cz - 26]], r0: 6.0, r1: 3.8 },
    { pts: [[cx + 9, 46, cz - 7], [cx + 21, 40, cz - 14], [cx + 28, 25, cz - 20], [cx + 33, 6, cz - 24], [cx + 35, 1, cz - 26]], r0: 6.0, r1: 3.8 },
    { pts: [[cx - 12, 44, cz], [cx - 26, 36, cz - 2], [cx - 35, 21, cz + 2], [cx - 40, 4, cz + 3]], r0: 5.5, r1: 3.6 },
    { pts: [[cx + 12, 44, cz], [cx + 26, 36, cz + 2], [cx + 35, 21, cz - 2], [cx + 40, 4, cz - 3]], r0: 5.5, r1: 3.6 },
    { pts: [[cx - 20, 40, cz + 13], [cx - 10, 45, cz + 11], [cx, 47, cz + 10], [cx + 10, 45, cz + 11], [cx + 20, 40, cz + 13]], r0: 4.4, r1: 4.4 },
    { pts: [[cx - 19, 40, cz - 13], [cx - 9, 45, cz - 11], [cx, 47, cz - 10], [cx + 9, 45, cz - 11], [cx + 19, 40, cz - 13]], r0: 4.4, r1: 4.4 },
  ];

  rootSpecs.forEach((spec, idx) => {
    drawTube(g, spec.pts, spec.r0, spec.r1, rootSample(2100 + idx * 17), {
      steps: 36,
      minR: 3.2,
      fluteAmp: 1.1,
      fluteFreq: 5,
      fluteTwist: 0.12,
    });
  });

  // 3) Monumental shattered pale-silver fossilized heartwood stump crowning the root vault
  const stumpBaseY = 40;
  const stumpTopY = 74;
  for (let y = stumpBaseY; y <= stumpTopY + 12; y += 1) {
    const t = clamp((y - stumpBaseY) / (stumpTopY - stumpBaseY), 0, 1);
    const leanX = t * 2.2;
    const radBase = lerp(17.5, 13.5, t) + Math.pow(Math.max(0, 0.35 - t), 2) * 18.0;
    const ir = Math.ceil(radBase + 3);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ax = dx - leanX;
        const ang = Math.atan2(dz, ax);
        const buttressFlute = Math.cos(ang * 7 + y * 0.05) * 1.65 * (1 - t * 0.55)
          + Math.sin(ang * 13 - y * 0.04) * 0.85;
        const dist = Math.hypot(ax, dz);
        const maxR = radBase + buttressFlute;
        if (dist > maxR) continue;

        const splinter = Math.sin(ang * 5 + 0.4) * 5.2 + Math.cos(ang * 9 - 0.8) * 3.4;
        const localTop = stumpTopY + Math.max(0, splinter * smoothstep(0.45, 0.96, dist / Math.max(1, maxR)));
        if (y > Math.round(localTop)) continue;

        const inFrontMouth = y > 48 && y < 68 && dz > -2 && Math.abs(ax) < 6.4 - Math.abs(y - 57) * 0.24;
        const inCoreHollow = y > 49 && y < 74 && Math.hypot(ax, dz - 1.5) < 7.2;
        if (inFrontMouth || inCoreHollow) continue;

        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + dz);
        if (!g.inBounds(wx, y, wz)) continue;

        const isOuter = dist > maxR - 2.3;
        const isCutFace = y >= Math.round(localTop) - 1;
        if (isCutFace) {
          const ring = Math.sin(dist * 1.35) * 0.5 + 0.5;
          g.set(wx, y, wz, lerpColorHex(paintRings(wx, y, wz), pick(petrifiedRingPal, ring), 0.5), 'endgrain');
        } else if (isOuter) {
          const furrow = Math.cos(ang * 14 + y * 0.06);
          if (furrow < -0.55) {
            g.set(wx, y, wz, paintHeartwood(wx, y, wz), 'timber');
          } else {
            g.set(wx, y, wz, lerpColorHex(paintPetrified(wx, y, wz), pick(silverBarkPal, clamp(0.35 + furrow * 0.5, 0, 0.99)), 0.55), furrow > 0.35 ? 'ashlar' : 'stone');
          }
        } else {
          g.set(wx, y, wz, paintHeartwood(wx, y, wz), 'timber');
        }
      }
    }
  }

  // Three grounded jagged splintered crown spires rising continuously out of the stump rim (zero floating teeth!)
  const crownSpires = [
    [[cx - 9, 68, cz - 7], [cx - 7, 84, cz - 8]],
    [[cx + 10, 68, cz - 7], [cx + 8, 82, cz - 6]],
    [[cx - 1, 68, cz - 11], [cx + 1, 86, cz - 10]],
  ];
  for (const [p0, p1] of crownSpires) {
    drawTube(g, [p0, p1], 3.2, 1.4, (vx, vy, vz, t) => ({
      color: t > 0.72 ? silverBarkPal[3] : paintPetrified(vx, vy, vz),
      mat: 'ashlar',
    }), { steps: 14, minR: 1.3 });
  }

  // Lush moss shoulder caps blanketing the stump ledge and outer root arch saddle
  const mossPillows = [
    [cx - 10, 74, cz - 7, 5.8, 3.0, 5.2],
    [cx + 12, 72, cz - 4, 5.6, 2.8, 4.8],
    [cx, 48, cz + 11, 8.5, 2.6, 4.8],
    [cx, 48, cz - 11, 8.2, 2.5, 4.5],
    [cx - 21, 41, cz + 14, 6.2, 2.6, 5.2],
    [cx + 21, 41, cz + 14, 6.2, 2.6, 5.2],
    [cx - 22, 40, cz - 14, 5.8, 2.4, 4.8],
    [cx + 22, 40, cz - 14, 5.8, 2.4, 4.8],
  ];
  for (const [mx, my, mz, rx, ry, rz] of mossPillows) {
    stampEllipsoid(g, mx, my, mz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: pick(shelfMossPal, clamp(0.28 + (ny * 0.5 + 0.5) * 0.65, 0, 0.99)),
      mat: 'foliage',
    }));
  }

  // Tiered pale-jade polypore bracket fungi shelves hugging both shaded flanks & stump collar
  const fungiShelves = [
    [cx - 15, 58, cz + 2, 5.4, 1.5, 4.4],
    [cx - 14, 64, cz - 3, 4.6, 1.4, 3.8],
    [cx - 13, 52, cz + 6, 4.2, 1.3, 3.5],
    [cx + 16, 54, cz + 4, 5.2, 1.5, 4.2],
    [cx + 15, 62, cz - 2, 4.8, 1.4, 3.8],
    [cx + 14, 49, cz + 6, 4.3, 1.3, 3.5],
    [cx - 27, 29, cz + 19, 4.6, 1.4, 3.6],
    [cx + 28, 28, cz - 19, 4.6, 1.4, 3.6],
  ];
  for (const [fx, fy, fz, rx, ry, rz] of fungiShelves) {
    stampEllipsoid(g, fx, fy, fz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: lerpColorHex(paintFungi(vx, vy, vz), pick(fungiPal, clamp(0.3 + (ny * 0.5 + 0.5) * 0.65, 0, 0.99)), 0.5),
      mat: 'plaster',
    }));
  }

  // 4) Hanging spore tendrils (>= 2 vox thick, anchored cleanly upward!) with glowing jade bulbs
  const tendrils = [
    [cx - 14, 43, cz + 13, 14],
    [cx - 7, 45, cz + 12, 11],
    [cx + 7, 45, cz + 12, 12],
    [cx + 14, 43, cz + 13, 15],
    [cx - 13, 43, cz - 13, 13],
    [cx + 13, 43, cz - 13, 14],
    [cx - 26, 33, cz + 2, 12],
    [cx + 26, 33, cz - 2, 11],
  ];
  tendrils.forEach(([tx, ty, tz, dropLen], idx) => {
    const endY = ty - dropLen;
    drawTube(g, [
      [tx, ty + 2, tz],
      [tx + (idx % 2 === 0 ? 1 : -1), ty - dropLen * 0.48, tz + (idx < 4 ? 1 : -1)],
      [tx, endY, tz],
    ], 1.45, 1.25, (vx, vy, vz, t) => ({
      color: pick(tendrilPal, clamp(0.2 + (1 - t) * 0.72, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 14, minR: 1.2 });

    stampAligned2x2Node(g, tx, endY - 1, tz, jadeSapGlow[1], 'emissive_rune', 0);
  });

  // 5) Glowing jade heart-sap veins (aligned even 2x2x2!) grounded solidly against the inner cavity rear wall & front root bark!
  for (let y = 48; y <= 66; y += 2) {
    stampAligned2x2Node(g, cx, y, cz - 6, (vx, vy, vz, lx, ly) =>
      pick(jadeSapGlow, clamp(0.25 + ((y - 48) / 18) * 0.55 + ly * 0.2, 0, 0.99)), 'emissive_rune', 0);
  }
  // Radiant spirit-heart crystal blossom nestled at cavity floor-back junction
  stampAligned2x2Node(g, cx, 50, cz - 4, jadeSapGlow[2], 'emissive_rune', 1);

  // Exterior sap veins spiraling right along the visible front faces of both hero root legs!
  const sapVeins = [
    [cx, 48, cz + 14],
    [cx - 8, 46, cz + 14],
    [cx + 8, 46, cz + 14],
    [cx - 18, 41, cz + 16],
    [cx + 18, 41, cz + 16],
    [cx - 26, 32, cz + 21],
    [cx + 26, 32, cz + 21],
    [cx - 31, 20, cz + 25],
    [cx + 31, 20, cz + 25],
    [cx - 34, 10, cz + 27],
    [cx + 34, 10, cz + 27],
    [cx, 48, cz - 14],
    [cx - 18, 41, cz - 16],
    [cx + 18, 41, cz - 16],
  ];
  for (const [vx, vy, vz] of sapVeins) {
    stampAligned2x2Node(g, vx, vy, vz, jadeSapGlow[1], 'emissive_rune', 0);
  }

  return buildWonderHandle(ID_SPIRIT_ROOT_ARCH, g, ctx, {
    subBiomeId: 'mistfen_willow_mire',
    fluidContainers: Object.freeze([]),
  });
}
