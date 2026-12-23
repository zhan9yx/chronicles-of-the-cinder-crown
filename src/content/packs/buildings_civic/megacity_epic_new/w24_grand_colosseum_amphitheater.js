import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_grand_colosseum_amphitheater';
export const entryId = id;
export const category = 'buildings_civic';

const GRID_VS = 0.25; // VoxelCraftKernel max grid voxelSizeMeters
const MACRO_SCALE = 1.5; // Uniform post-mesh scale -> effective 0.375m/vox (6x original)
const VS = GRID_VS * MACRO_SCALE; // 0.375m effective: 53.625m x 30.75m x 46.125m, >=4.5m clear arcade portals
const DIM_X = 148;
const DIM_Y = 88;
const DIM_Z = 132;
const CX = 74;
const CZ = 66;

const RX_PLINTH = 70;
const RZ_PLINTH = 61;
const RX_OUT = 66;
const RZ_OUT = 57;
const RX_ARENA = 28;
const RZ_ARENA = 22;
const N_BAYS = 16;
const D_THETA = (Math.PI * 2) / N_BAYS;

const MATERIAL_KEYS = [
  'stone',
  'ashlar',
  'sand',
  'fabric',
  'brass',
  'iron',
  'timber',
  'foliage',
  'emissive_rune',
  'roof',
];

function wrapAngle(a) {
  let r = a % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash3(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(ctx = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: GRID_VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal masonry paints (strictly axis-aligned planes, zero diagonal/barcode stripes)
  const paintTravXY = paint('ashlar', 0xd6c6a8, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.025, mortar: false });
  const paintTravZY = paint('ashlar', 0xd1c0a2, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.025, mortar: false });
  const paintBasalt = 0x3f4248;
  const paintBasaltTop = 0x484b52;
  const paintCreamTrim = 0xe2d5bc;
  const paintCreamCol = 0xddd0b7;
  const paintSandMain = 0xd4b685;
  const paintSandTrack = 0xc3a26c;
  const paintCrimson = 0x912626;
  const paintCrimsonDark = 0x761d1d;
  const paintBronze = 0xb68f40;
  const paintBronzeBright = 0xd4aa4f;

  const travAt = (x, y, z, outX, outZ) => (
    Math.abs(outX) >= Math.abs(outZ) ? paintTravZY(x, y, z) : paintTravXY(x, y, z)
  );

  // 3 stacked arcade tiers (continuous watertight 360 elliptical ring)
  const tiers = [
    { y0: 5, y1: 22, yImpost: 15, rxOut: RX_OUT, rzOut: RZ_OUT, depth: 10, parapet: 0, archR: 0.30 },
    { y0: 25, y1: 41, yImpost: 34, rxOut: RX_OUT - 1.5, rzOut: RZ_OUT - 1.5, depth: 9, parapet: 3, archR: 0.28 },
    { y0: 44, y1: 58, yImpost: 51, rxOut: RX_OUT - 3, rzOut: RZ_OUT - 3, depth: 9, parapet: 3, archR: 0.26 },
  ];

  // Radial signed distance in voxels from an elliptical boundary
  const ellipseDist = (dx, dz, rx, rz) => {
    const r = Math.hypot(dx / rx, dz / rz);
    if (r < 1e-6) return -Math.min(rx, rz);
    const scale = 1 / Math.hypot((dx / (rx * rx)) / r, (dz / (rz * rz)) / r);
    return (r - 1) * scale;
  };

  for (let z = 2; z < DIM_Z - 2; z += 1) {
    const dz = z - CZ;
    for (let x = 2; x < DIM_X - 2; x += 1) {
      const dx = x - CX;

      const dPlinth = ellipseDist(dx, dz, RX_PLINTH, RZ_PLINTH);
      if (dPlinth > 2.0) continue;

      const dArena = ellipseDist(dx, dz, RX_ARENA, RZ_ARENA);
      const dOuterBase = ellipseDist(dx, dz, RX_OUT, RZ_OUT);
      const theta = wrapAngle(Math.atan2(dz / RZ_OUT, dx / RX_OUT));
      const bayPos = theta / D_THETA;
      const bayIdx = Math.floor(bayPos);
      const phase = bayPos - bayIdx; // [0, 1)
      const distFromMid = Math.abs(phase - 0.5); // 0 at arch center, 0.5 at pier center
      const isCardinal = (bayIdx % 4 === 0);

      // 1) Solid continuous stepped basalt foundation plinth (y = 0..4)
      if (dPlinth <= 1.0) {
        g.box(x, 0, z, x, 1, z, paintBasaltTop, 'ashlar');
      }
      if (dPlinth <= -1.0) {
        g.box(x, 2, z, x, 3, z, paintBasalt, 'ashlar');
      }
      if (dOuterBase <= 1.8) {
        g.set(x, 4, z, paintBasaltTop, 'ashlar');
      }

      // 2) Warm sand arena floor inside podium wall (y = 5..6)
      if (dArena <= 0.4) {
        const rNorm = Math.hypot(dx / RX_ARENA, dz / RZ_ARENA);
        const isTrack = Math.abs(rNorm - 0.84) < 0.032 || Math.abs(rNorm - 0.54) < 0.025;
        const sandCol = isTrack ? paintSandTrack : paintSandMain;
        g.set(x, 5, z, sandCol, 'sand');
        g.set(x, 6, z, sandCol, 'sand');

        // Central ceremonial compass medallion inlaid flush into sand
        const rCenter = Math.hypot(dx, dz);
        if (rCenter <= 7.0) {
          if (rCenter >= 5.8 || rCenter <= 2.0) {
            g.set(x, 6, z, paintBronze, 'brass');
          } else if (Math.abs(dx) <= 0.9 || Math.abs(dz) <= 0.9) {
            g.set(x, 6, z, paintBasaltTop, 'ashlar');
          } else {
            g.set(x, 6, z, paintCreamTrim, 'ashlar');
          }
        }
      }

      // 3) Carved podium wall & cardinal vomitoria portals around arena (y = 5..15)
      if (dArena > -0.2 && dArena <= 3.5) {
        const cardDist = Math.min(Math.abs(dx), Math.abs(dz));
        const isPortal = (cardDist <= 4.0) && (dArena >= -0.2);
        if (isPortal) {
          const archTop = 11 + Math.round(Math.sqrt(Math.max(0, 16 - cardDist * cardDist)) * 0.55);
          if (dArena >= 2.2) {
            g.box(x, 5, z, x, archTop + 2, z, 0x26282e, 'stone');
          }
          if (dArena <= 1.2 && cardDist >= 3.2) {
            g.box(x, 5, z, x, 14, z, paintCreamTrim, 'ashlar');
          }
          if (dArena <= 1.8) {
            g.box(x, archTop, z, x, 15, z, 0xd1c0a2, 'ashlar');
            if (Math.abs(dArena - 0.9) <= 0.5 && (Math.round(cardDist) % 2 === 0)) {
              g.box(x, 6, z, x, archTop - 1, z, 0x2d3036, 'iron');
            }
          }
        } else {
          for (let y = 5; y <= 13; y += 1) {
            const col = y <= 6 ? paintBasalt : (y >= 12 ? paintCreamTrim : 0xd1c0a2);
            g.set(x, y, z, col, 'ashlar');
          }
          if (dArena <= 1.2) {
            g.set(x, 14, z, paintBronze, 'brass');
            if ((bayIdx + Math.round(phase * 4)) % 2 === 0) {
              g.set(x, 15, z, paintBronzeBright, 'brass');
            }
          }
        }
      }

      // 4) Continuous stepped stone Cavea seating rings descending toward arena
      const dRingInner = ellipseDist(dx, dz, RX_OUT - 12.5, RZ_OUT - 12.5);
      if (dArena > 3.3 && dRingInner <= 0.8) {
        const totalSpan = Math.max(1, dArena - dRingInner);
        const t = dArena / totalSpan;
        let caveaTopY = 13;
        let isWalkway = false;
        let isParapet = false;

        if (t < 0.30) {
          const step = Math.floor((t / 0.30) * 6);
          caveaTopY = 13 + step * 2;
        } else if (t < 0.36) {
          caveaTopY = 25;
          isWalkway = true;
          if (t < 0.324) isParapet = true;
        } else if (t < 0.66) {
          const step = Math.floor(((t - 0.36) / 0.30) * 6);
          caveaTopY = 27 + step * 2;
        } else if (t < 0.72) {
          caveaTopY = 39;
          isWalkway = true;
          if (t < 0.684) isParapet = true;
        } else {
          const step = Math.floor(((t - 0.72) / 0.28) * 5);
          caveaTopY = 41 + step * 2;
        }

        const isStairAisle = distFromMid > 0.44;
        g.box(x, 5, z, x, Math.max(5, caveaTopY - 2), z, paintBasalt, 'stone');

        for (let y = Math.max(5, caveaTopY - 1); y <= caveaTopY; y += 1) {
          let col;
          if (isStairAisle) {
            col = y === caveaTopY ? 0x625e57 : 0x4b4844;
          } else if (isWalkway) {
            col = 0xb9aa8e;
          } else if (y === caveaTopY) {
            col = ((caveaTopY >> 1) % 2 === 0) ? 0xdfd2b8 : 0xcfc0a1;
          } else {
            col = 0xb7a688;
          }
          g.set(x, y, z, col, 'ashlar');
        }
        if (isParapet) {
          g.set(x, caveaTopY + 1, z, paintCreamTrim, 'ashlar');
          g.set(x, caveaTopY + 2, z, paintBronze, 'brass');
        }
      }

      // 5) Watertight 3-tier exterior arched masonry ring (9-10 voxel deep openings!)
      const isPier = distFromMid > 0.34;
      const isHalfCol = distFromMid > 0.43;

      for (let ti = 0; ti < tiers.length; ti += 1) {
        const tier = tiers[ti];
        const dTierOut = ellipseDist(dx, dz, tier.rxOut, tier.rzOut);
        const dTierIn = ellipseDist(dx, dz, tier.rxOut - 12.0, tier.rzOut - 12.0);

        // Continuous projecting stringcourse cornice between tiers
        if (dTierOut <= 2.3 && dTierIn >= -0.8) {
          const yC0 = tier.y1 + 1;
          const yC1 = tier.y1 + 2;
          for (let y = yC0; y <= yC1; y += 1) {
            const proj = y === yC1 ? 2.2 : 1.3;
            if (dTierOut <= proj) {
              g.set(x, y, z, y === yC0 ? 0x52555c : paintCreamTrim, 'ashlar');
            }
          }
          if (ti >= 1 && dTierOut > 1.4 && dTierOut <= 2.3 && distFromMid < 0.08) {
            g.set(x, yC0, z, paintBronze, 'brass');
          }
        }

        // Engaged travertine half-column projecting proud beyond outer arcade wall
        if (isHalfCol && dTierOut > 0 && dTierOut <= 2.1) {
          for (let y = tier.y0; y <= tier.y1; y += 1) {
            const isBase = y <= tier.y0 + 1;
            const isCap = y >= tier.y1 - 1;
            if (dTierOut <= (isBase || isCap ? 2.1 : 1.6)) {
              g.set(x, y, z, isBase || isCap ? 0xe6dcc4 : paintCreamCol, 'ashlar');
            }
          }
        }

        // Main watertight ring shell with deep 9-10 voxel carved arch bays
        if (dTierOut <= 0 && dTierIn >= -0.5) {
          const archNorm = distFromMid / tier.archR;
          const inArchSpan = !isPier && archNorm <= 1.0;
          const archRise = inArchSpan
            ? Math.round(Math.sqrt(Math.max(0, 1 - archNorm * archNorm)) * (tier.y1 - tier.yImpost - 2))
            : 0;
          const archTopY = tier.yImpost + archRise;
          const isVoussoir = (dTierOut >= -1.6) && !isPier && archNorm > 0.88 && archNorm <= 1.20;

          for (let y = tier.y0; y <= tier.y1; y += 1) {
            const inOpening = dTierOut > -tier.depth;
            const aboveParapet = y >= (tier.y0 + tier.parapet);
            const belowArchVault = inArchSpan && y <= archTopY;

            if (inOpening && aboveParapet && belowArchVault) {
              if (y === tier.y0 && ti === 0) {
                g.set(x, y, z, paintBasaltTop, 'ashlar');
              } else if (y === tier.y0 + tier.parapet && tier.parapet > 0 && dTierOut > -1.6) {
                g.set(x, y, z, paintCreamTrim, 'ashlar');
              } else if (isCardinal && ti === 0 && dTierOut > -3.0 && distFromMid < 0.05 && y === tier.yImpost + 2) {
                g.set(x, y, z, 0xf2ad49, 'emissive_rune');
              }
              continue;
            }

            let col;
            if (dTierOut <= -tier.depth) {
              col = y < tier.y0 + 2 ? 0x33363c : 0x5c5850;
            } else if (isVoussoir && y >= tier.yImpost) {
              col = (distFromMid < 0.06 && y >= archTopY) ? 0xebe0c9 : 0xe0d3ba;
            } else {
              col = travAt(x, y, z, dx, dz);
            }
            g.set(x, y, z, col, 'ashlar');
          }
        }
      }

      // 6) OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN Attic Terrace Ring (y = 59..72)
      const dAtticOut = ellipseDist(dx, dz, RX_OUT - 3.5, RZ_OUT - 3.5);
      const dAtticIn = ellipseDist(dx, dz, RX_OUT - 12.5, RZ_OUT - 12.5);
      if (dAtticOut <= 2.0 && dAtticIn >= -0.8) {
        if (dAtticOut > 0 && dAtticOut <= 1.8 && Math.floor(phase * 8) % 2 === 0) {
          g.box(x, 60, z, x, 61, z, paintCreamTrim, 'ashlar');
        }
        if (dAtticOut <= 1.2 && dAtticIn >= -0.5) {
          g.box(x, 59, z, x, 62, z, 0xd1c0a2, 'ashlar');
        }

        // Pierced travertine latticework screens between bay piers (y = 63..71)
        if (dAtticOut <= 0.4 && dAtticOut >= -2.0) {
          if (isPier) {
            g.box(x, 63, z, x, 71, z, travAt(x, 67, z, dx, dz), 'ashlar');
            g.set(x, 72, z, paintCreamTrim, 'ashlar');
            if (isHalfCol && dAtticOut >= -1.3 && dAtticOut <= 0.0) {
              g.box(x, 73, z, x, 75, z, paintBronze, 'brass');
              g.set(x, 76, z, paintBronzeBright, 'brass');
            }
          } else {
            for (let y = 63; y <= 70; y += 1) {
              const gridU = Math.round(phase * 12);
              const gridV = y - 63;
              const isFrame = (y === 63 || y === 70);
              const isBar = ((gridU + gridV) % 4 === 0) || ((gridU - gridV + 16) % 4 === 0);
              if (isFrame || isBar) {
                g.set(x, y, z, 0xe0d2b6, 'ashlar');
              }
            }
            g.set(x, 71, z, paintCreamTrim, 'ashlar');
          }
        }

        // Lush Hanging Garden planter beds tucked behind lattice screen
        if (!isPier && dAtticOut >= -4.8 && dAtticOut <= -1.4) {
          g.box(x, 63, z, x, 64, z, 0x4b4338, 'stone');
          const h = hash3(x, 66, z);
          const bushTop = 66 + Math.round(h * 2);
          for (let y = 65; y <= bushTop; y += 1) {
            g.set(x, y, z, y === bushTop ? 0x589143 : 0x3b6e32, 'foliage');
          }
          if (h > 0.91) g.set(x, bushTop, z, 0xd89c42, 'foliage');
        }

        // Rhythmic cascading green vines spilling over cornice edge
        if (!isPier && dAtticOut > 0 && dAtticOut <= 1.8 && distFromMid > 0.16) {
          const vHash = hash3(x, 12, z);
          if (vHash > 0.44) {
            const drapeLen = 3 + Math.floor(vHash * 7);
            const yTop = 64;
            for (let y = yTop - drapeLen; y <= yTop; y += 1) {
              g.set(x, y, z, y === yTop ? 0x589143 : 0x3e7034, 'foliage');
            }
          }
        }
      }

      // 7) Upper Velarium Masts & Crimson Fabric Sun-Awnings
      const dVelOut = ellipseDist(dx, dz, RX_OUT - 4.0, RZ_OUT - 4.0);
      const dVelIn = ellipseDist(dx, dz, RX_OUT - 19, RZ_OUT - 19);
      if (dVelOut <= 0.4 && dVelIn >= 0.0) {
        if (isHalfCol && dVelOut >= -1.3 && dVelOut <= 0.2) {
          g.box(x, 72, z, x, 80, z, paintBronze, 'brass');
          g.set(x, 81, z, paintBronzeBright, 'brass');
        }
        if (distFromMid < 0.42) {
          const vT = clamp01((0 - dVelOut) / Math.max(1, (0 - dVelOut + dVelIn)));
          const sag = Math.sin(vT * Math.PI) * 2.0;
          const baySag = Math.sin(((phase - 0.08) / 0.84) * Math.PI) * 1.1;
          const ySail = Math.round(79 - vT * 3 - sag - baySag);
          const isTrim = (vT < 0.10 || vT > 0.89 || distFromMid > 0.37);
          const col = isTrim ? paintBronze : paintCrimson;
          const mat = isTrim ? 'brass' : 'fabric';
          g.set(x, ySail, z, col, mat);
          g.set(x, ySail - 1, z, isTrim ? paintBronze : paintCrimsonDark, mat);
        }
      }
    }
  }

  // 8) Imperial Box (Pulvinar) with crimson canopy & 4 brass poles on North arena rim
  const ibX0 = CX - 10;
  const ibX1 = CX + 10;
  const ibZ0 = CZ - RZ_ARENA - 7;
  const ibZ1 = CZ - RZ_ARENA + 3;
  g.box(ibX0, 5, ibZ0, ibX1, 14, ibZ1, 0xd1c0a2, 'ashlar');
  g.box(ibX0 - 1, 14, ibZ0 - 1, ibX1 + 1, 15, ibZ1 + 1, paintCreamTrim, 'ashlar');
  g.box(ibX0, 16, ibZ1, ibX1, 18, ibZ1, 0xd9cab0, 'ashlar');
  g.box(ibX0 + 2, 16, ibZ1 + 1, ibX1 - 2, 18, ibZ1 + 1, paintCrimson, 'fabric');
  g.box(ibX0 + 2, 15, ibZ1 + 1, ibX1 - 2, 15, ibZ1 + 1, paintBronzeBright, 'brass');
  g.box(ibX0, 18, ibZ1, ibX1, 18, ibZ1, paintBronze, 'brass');
  // Throne
  g.box(CX - 2, 16, ibZ0 + 2, CX + 2, 18, ibZ0 + 6, 0x705032, 'timber');
  g.box(CX - 2, 18, ibZ0 + 2, CX + 2, 23, ibZ0 + 3, paintCrimson, 'fabric');
  g.box(CX - 3, 16, ibZ0 + 2, CX - 3, 24, ibZ0 + 3, paintBronzeBright, 'brass');
  g.box(CX + 3, 16, ibZ0 + 2, CX + 3, 24, ibZ0 + 3, paintBronzeBright, 'brass');
  // Four tall brass canopy poles
  for (const [px, pz] of [
    [ibX0 + 1, ibZ0 + 1],
    [ibX1 - 1, ibZ0 + 1],
    [ibX0 + 1, ibZ1 - 1],
    [ibX1 - 1, ibZ1 - 1],
  ]) {
    g.box(px, 15, pz, px, 30, pz, paintBronze, 'brass');
    g.box(px - 1, 31, pz - 1, px + 1, 32, pz + 1, paintBronzeBright, 'brass');
    g.set(px, 33, pz, 0xe8c166, 'brass');
  }
  // Draped crimson imperial canopy roof
  for (let z = ibZ0 - 2; z <= ibZ1 + 2; z += 1) {
    const vz = (z - (ibZ0 - 2)) / (ibZ1 - ibZ0 + 4);
    for (let x = ibX0 - 2; x <= ibX1 + 2; x += 1) {
      const vx = (x - (ibX0 - 2)) / (ibX1 - ibX0 + 4);
      const ridge = Math.min(vz, 1 - vz) * 2;
      const yCan = 30 + Math.round(ridge * 3 - Math.abs(vx - 0.5) * 0.8);
      const isBorder = (z <= ibZ0 - 1 || z >= ibZ1 + 1 || x <= ibX0 - 1 || x >= ibX1 + 1);
      g.set(x, yCan, z, isBorder ? paintBronzeBright : paintCrimson, isBorder ? 'brass' : 'fabric');
      g.set(x, yCan - 1, z, isBorder ? paintBronze : paintCrimsonDark, isBorder ? 'brass' : 'fabric');
    }
  }
  // Flanking warm iron-and-rune braziers
  for (const bx of [ibX0 - 2, ibX1 + 2]) {
    g.box(bx, 14, ibZ1 + 1, bx, 18, ibZ1 + 1, 0x32353c, 'iron');
    g.box(bx - 1, 19, ibZ1, bx + 1, 19, ibZ1 + 2, 0x32353c, 'iron');
    g.set(bx, 20, ibZ1 + 1, 0xf2ad49, 'emissive_rune');
    g.set(bx, 21, ibZ1 + 1, 0xf6c96e, 'emissive_rune');
  }

  const handle = buildCraftAssetHandle(id, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  // Apply uniform MACRO_SCALE (1.5x) so effective scale is 0.375m/vox (53.625 x 30.750 x 46.125m)
  for (const buf of (handle.object3D.buffers || [])) {
    const pos = buf.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 1) pos[i] *= MACRO_SCALE;
    }
  }
  const sb = handle.bounds;
  if (sb && sb.min && sb.max) {
    sb.min.x = +(sb.min.x * MACRO_SCALE).toFixed(4);
    sb.min.y = +(sb.min.y * MACRO_SCALE).toFixed(4);
    sb.min.z = +(sb.min.z * MACRO_SCALE).toFixed(4);
    sb.max.x = +(sb.max.x * MACRO_SCALE).toFixed(4);
    sb.max.y = +(sb.max.y * MACRO_SCALE).toFixed(4);
    sb.max.z = +(sb.max.z * MACRO_SCALE).toFixed(4);
  }
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
    if (handle.object3D.userData) {
      handle.object3D.userData.voxelSizeMeters = VS;
      handle.object3D.userData.macroScale = MACRO_SCALE;
    }
  }
  if (handle.stats) {
    handle.stats = Object.freeze({ ...handle.stats, voxelSizeMeters: VS, macroScale: MACRO_SCALE });
  }
  return handle;
}

export const buildVisual = build;

// Tight bounds matching actual rendered geometry extent at VS = 0.375 (Wave-26A megacity rescale)
export const bounds = Object.freeze({
  min: Object.freeze({ x: -26.8125, y: 0, z: -23.0625 }),
  max: Object.freeze({ x: 26.8125, y: 30.75, z: 23.0625 }),
});

export const entry = {
  id,
  entryId,
  name: 'Grand Colosseum Amphitheater',
  category,
  voxelSizeMeters: VS,
  bounds,
  plinth: Object.freeze({
    enabled: true,
    heightMeters: 1.875,
    material: 'ashlar',
    shape: 'ellipse',
  }),
  slopeBearing: Object.freeze({
    maxGrade: 0.08,
    foundationStyle: 'stepped_basalt_plinth',
  }),
  fluidContainers: [],
  atomicSpec: Object.freeze({
    tier: 'megacity_epic_new',
    wave: 'w25d',
    section: 10,
    initialVolumeLiters: 0,
    initialMass: 0,
    dry: true,
  }),
  megacitySpec: Object.freeze({
    landmarkType: 'grand_colosseum_amphitheater',
    motif: 'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN',
    tiers: 3,
    bays: N_BAYS,
    watertightRing: true,
    avatarRefHeightM: 1.75,
    tierClearArcadeHeightsM: Object.freeze([5.625, 4.875, 4.125]),
    rescaledFromVs: 0.0625,
    wave: 'w26a',
  }),
  buildVisual,
  build,
};

export const entries = [entry];
export default build;
