/**
 * Palace Precinct Ceremonial Grand Staircase Span (宫城正殿前阶御梯跨)
 * Skill 19 Complex Prototype — 8m x 4m x 8m monumental approach staircase module.
 *
 * Architectural features:
 * - Climbs from +Z approach apron (0m) up to -Z palace hall terrace (3.0m deck, 4.0m top newel finials)
 * - Central inclined carved-relief Danbi imperial ramp (丹陛石) with cloud-and-crest relief & bronze medallions
 * - Flanking left and right ascending bluestone & white-marble ceremonial stair flights with mid-height rest
 * - Stepped white-jade marble cheek walls, pierced balustrade panels (栏板), and lotus-capped newel posts (望柱)
 * - +Z carved drum-stone plinths (抱鼓石) and blind-arched granite side flanks
 * - True 3-tier LODs (0.10m / 0.20m / 0.25m) preserving exact 8x4x8m outer envelope
 */

import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_stair';

const COMPLEX_META = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'stair',
  interfaceId: 'stair',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 0.8, 4]),
      widthM: 5.6,
      heightM: 3.0,
      role: 'approach_link',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 4.0, -4]),
      widthM: 5.6,
      heightM: 3.0,
      role: 'hall_terrace_link',
    }),
  ]),
  walkSurfaces: Object.freeze(['ceremonial_stair_steps']),
});

function clampVoxel(v, maxIdx) {
  return Math.max(0, Math.min(maxIdx, v));
}

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toVX = (mx) => Math.round((mx + 4.0) / vs);
  const toVY = (my) => Math.round(my / vs);
  const toVZ = (mz) => Math.round((mz + 4.0) / vs);

  function boxM(x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar') {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.box(vx0, vy0, vz0, vx1, vy1, vz1, brush, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.clearBox(vx0, vy0, vz0, vx1, vy1, vz1);
  }

  return { boxM, clearM };
}

/**
 * Helper returning the stepped ceremonial deck elevation y(z) from +Z (+3.1m) to -Z (-3.0m).
 */
function rampElevationAtZ(z) {
  if (z >= 3.1) return 0.25;
  if (z <= -3.0) return 4.0;
  const t = (3.1 - z) / 6.1;
  return 0.25 + t * 3.75;
}

/**
 * Builds the 8m x 8m granite foundation, +Z approach apron, -Z upper hall terrace,
 * and structural stepped masonry under-massing with recessed flank arches.
 */
function buildTerraceBaseAndFlanks(m, pal, lod) {
  const { boxM, clearM } = m;

  // Lower approach apron and upper terrace align to exact 0.10 / 0.20 / 0.25 m voxel grids.
  const yApron = lod === 2 ? 0.25 : 0.2;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;

  // 1. Full 8m x 8m granite foundation slab
  boxM(-4.0, 0.0, -4.0, 4.0, yApron, 4.0, pal.graniteDark, 'stone');

  // 2. +Z lower ceremonial approach apron (z = +3.0..+4.0, flush at y = yApron)
  boxM(-4.0, Math.max(0.0, yApron - vs), 3.0, 4.0, yApron, 4.0, (x, y, z) => {
    const seam = x % 4 === 0 || z % 4 === 0;
    return seam ? pal.graniteDark(x, y, z) : pal.bluestoneLight(x, y, z);
  }, 'tile');

  // 3. -Z upper hall terrace platform (z = -4.0..-3.0, y = yApron..4.0 aligning with 2F hall floor)
  boxM(-4.0, yApron, -4.0, 4.0, 0.9, -3.0, pal.graniteMid, 'stone');
  boxM(-4.0, 0.9, -4.0, 4.0, 3.8, -3.0, pal.sandstoneAshlar, 'ashlar');
  // Dressed bluestone & white-jade terrace paving at y = 3.8..4.0
  const halfX = Math.round(4.0 / vs);
  const runnerHalf = Math.round(1.2 / vs);
  boxM(-4.0, 3.8, -4.0, 4.0, 4.0, -3.0, (x, y, z) => {
    const seam = x % 4 === 0 || z % 4 === 0;
    if (seam) return pal.graniteDark(x, y, z);
    return Math.abs(x - halfX) < runnerHalf ? pal.jadeMarble(x, y, z) : pal.bluestoneLight(x, y, z);
  }, 'tile');

  // 4. Stepped structural stone sub-body beneath the stair climb (z = -3.0..+3.0)
  // Keep each sub-body slice strictly under the quantized 19-step stair soffit so it never pokes through a tread.
  const steps = 19;
  for (let i = 0; i < steps; i += 1) {
    const zFront = 3.0 - (i / steps) * 6.0;
    const zBack = 3.0 - ((i + 1) / steps) * 6.0;
    const yStepTop = 0.2 + (i + 1) * 0.2;
    const yTop = Math.max(yApron, yStepTop - vs);
    if (yTop > yApron) {
      boxM(-4.0, yApron, zBack, 4.0, Math.min(0.9, yTop), zFront, pal.graniteMid, 'stone');
      if (yTop > 0.9) {
        boxM(-4.0, 0.9, zBack, 4.0, yTop, zFront, pal.sandstoneSide, 'ashlar');
      }
    }
  }

  // 5. Recessed blind-arch relief niches carved into the tall outer West & East flanks (LOD0/1)
  if (lod <= 1) {
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -4.0 : 3.75;
      const x1 = side < 0 ? -3.75 : 4.0;
      clearM(x0, 0.5, -3.4, x1, 2.2, -2.2);
      clearM(x0, 0.5, -1.6, x1, 1.5, -0.6);
      // Molded white-jade cornice trim along the top of the flank cheek
      boxM(x0, 2.6, -4.0, x1, 2.85, -2.8, pal.jadeMarble, 'ashlar');
      if (lod === 0) {
        boxM(x0, 0.2, -3.5, x1, 0.45, -2.1, pal.graniteDark, 'stone');
        boxM(x0, 0.2, -1.7, x1, 0.45, -0.5, pal.graniteDark, 'stone');
      }
    }
  }
}

/**
 * Builds the left and right ascending ceremonial bluestone & white-marble stair flights
 * flanking the central imperial ramp (x = -3.2..-1.1 and x = +1.1..+3.2).
 */
function buildCeremonialStairFlights(m, pal, lod) {
  const { boxM } = m;
  const vs = lod === 0 ? 0.1 : 0.2;
  // 19 equal 0.20m risers from y = 0.20m apron to y = 4.00m terrace over z = +3.0..-3.0m
  // (tread >= 0.30m on LOD0, >= 0.20m on LOD1; stays within KinematicCapsule maxStepUp = 0.30m).
  const steps = 19;
  const runVoxels = Math.round(6.0 / vs);
  const startVZ = Math.round(7.0 / vs); // z = +3.0m
  for (let i = 0; i < steps; i += 1) {
    const vzFront = startVZ - Math.round((i * runVoxels) / steps);
    const vzBack = startVZ - Math.round(((i + 1) * runVoxels) / steps);
    const zFront = vzFront * vs - 4.0;
    const zBack = vzBack * vs - 4.0;
    const yTop = 0.2 + (i + 1) * 0.2;
    const yBot = Math.max(0.2, yTop - 0.2 - vs);
    const yCapBot = Math.max(yBot, yTop - vs);

    // West stair flight (x = -3.2..-1.1) & East stair flight (x = +1.1..+3.2)
    for (const [x0, x1] of [
      [-3.2, -1.1],
      [1.1, 3.2],
    ]) {
      // Bluestone step riser
      if (yCapBot > yBot) {
        boxM(x0, yBot, zBack, x1, yCapBot, zFront, pal.bluestoneDark, 'stone');
      }
      // Pale white-marble / bluestone tread cap
      boxM(x0, yCapBot, zBack, x1, yTop, zFront, (x, y, z) => {
        const edge = i % 2 === 0;
        return edge ? pal.jadeMarble(x, y, z) : pal.bluestoneLight(x, y, z);
      }, 'tile');
      // Gilded bronze nosing inlay on ceremonial quarter-landing steps (LOD0/1)
      if (lod <= 1 && (i === 0 || i === Math.floor(steps / 2) || i === steps - 1)) {
        boxM(x0 + 0.2, yCapBot, zFront - vs, x1 - 0.2, yTop, zFront, pal.bronzeTrim, 'bronze');
      }
    }
  }
}

/**
 * Builds the central inclined carved-relief Danbi imperial ramp (丹陛石, x = -1.1..+1.1)
 * with stepped white-jade curbing rails, sculpted cloud-and-dragon relief bands,
 * and three bronze royal medallions.
 */
function buildCentralDanbiRamp(m, pal, lod) {
  const { boxM } = m;

  const segments = lod === 0 ? 24 : lod === 1 ? 14 : 9;
  for (let i = 0; i < segments; i += 1) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const zFront = 3.0 - t0 * 6.0;
    const zBack = 3.0 - t1 * 6.0;
    const ySurf = Math.min(3.85, 0.28 + t1 * 3.57);

    // Raised white-jade curbing rails framing both sides of the Danbi stone (x = +/-0.85..+/-1.1)
    boxM(-1.1, ySurf - 0.25, zBack, -0.85, ySurf + 0.22, zFront, pal.jadeMarbleLight, 'ashlar');
    boxM(0.85, ySurf - 0.25, zBack, 1.1, ySurf + 0.22, zFront, pal.jadeMarbleLight, 'ashlar');

    // Recessed bluestone-shadow relief bed of the Danbi slab (x = -0.85..+0.85)
    boxM(-0.85, ySurf - 0.2, zBack, 0.85, ySurf + 0.04, zFront, pal.jadeShadow, 'ashlar');

    // Sculpted proud white-jade cloud & imperial wave relief pattern
    const waveOffset = Math.sin(t1 * Math.PI * 5.0) * 0.35;
    boxM(waveOffset - 0.28, ySurf + 0.04, zBack, waveOffset + 0.28, ySurf + 0.14, zFront, pal.jadeMarbleLight, 'ashlar');
    if (lod <= 1) {
      // Border scroll relief strips along left & right edges of the Danbi slab
      boxM(-0.82, ySurf + 0.04, zBack, -0.66, ySurf + 0.12, zFront, pal.jadeMarble, 'ashlar');
      boxM(0.66, ySurf + 0.04, zBack, 0.82, ySurf + 0.12, zFront, pal.jadeMarble, 'ashlar');
    }
  }

  // Three ceremonial bronze royal sun/cloud medallions inlaid along the Danbi centerline
  for (const zm of [1.8, 0.0, -1.8]) {
    const ym = rampElevationAtZ(zm);
    boxM(-0.32, ym + 0.05, zm - 0.28, 0.32, ym + 0.2, zm + 0.28, pal.bronzeTrim, 'bronze');
    if (lod === 0) {
      boxM(-0.16, ym + 0.16, zm - 0.14, 0.16, ym + 0.25, zm + 0.14, pal.jadeMarbleLight, 'ashlar');
    }
  }
}

/**
 * Builds the outer white-jade marble stepped balustrades (望柱栏板) along x = +/-3.2..+/-4.0,
 * reaching exact y = 4.0m at the uppermost -Z newel posts, plus +Z drum-stone plinths (抱鼓石).
 */
function buildJadeMarbleBalustrades(m, pal, lod) {
  const { boxM } = m;

  for (const side of [-1, 1]) {
    const xOuter = side < 0 ? -4.0 : 3.2;
    const xInner = side < 0 ? -3.2 : 4.0;
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    const xMid = (xMin + xMax) * 0.5;

    // 1. Stepped marble balustrade coping rail & carved balustrade panels (栏板)
    const railSteps = lod === 2 ? 7 : 12;
    for (let i = 0; i < railSteps; i += 1) {
      const zFront = 3.0 - (i / railSteps) * 6.2;
      const zBack = 3.0 - ((i + 1) / railSteps) * 6.2;
      const yBase = rampElevationAtZ((zFront + zBack) * 0.5);

      // Lower marble curb & upper coping handrail (clamped within 4.0m envelope)
      const yCurbTop = Math.min(4.0, yBase + 0.2);
      const yRailBot = Math.min(3.84, yBase + 0.72);
      const yRailTop = Math.min(4.0, yBase + 0.88);
      boxM(xMin + 0.08, yBase, zBack, xMax - 0.08, yCurbTop, zFront, pal.jadeMarble, 'ashlar');
      if (yRailTop > yCurbTop + 0.05) {
        boxM(xMin + 0.05, yRailBot, zBack, xMax - 0.05, yRailTop, zFront, pal.jadeMarbleLight, 'ashlar');
        boxM(xMid - 0.18, yCurbTop, zBack, xMid + 0.18, yRailBot, zFront, pal.jadeShadow, 'ashlar');
        if (lod === 0 && yRailBot - yCurbTop > 0.3) {
          boxM(xMid - 0.22, yCurbTop + 0.12, zBack + 0.08, xMid + 0.22, yRailBot - 0.12, zFront - 0.08, pal.jadeMarbleLight, 'ashlar');
        }
      }
    }

    // 2. Carved white-jade newel pillars (望柱) with lotus-bud finials along the climb
    const pillarZs = [2.6, 1.2, -0.2, -1.6, -3.55];
    for (let idx = 0; idx < pillarZs.length; idx += 1) {
      const pz = pillarZs[idx];
      const isTop = idx === pillarZs.length - 1;
      const yBase = isTop ? 3.2 : rampElevationAtZ(pz);
      const yTop = isTop ? 4.0 : Math.min(4.0, yBase + 0.95);
      const zHalf = isTop ? 0.35 : 0.22;

      // Square carved marble pillar shaft (top pillar reaches exact y = 4.0m and z = -4.0..-3.2)
      const pz0 = isTop ? -4.0 : pz - zHalf;
      const pz1 = isTop ? -3.2 : pz + zHalf;
      boxM(xMin, yBase, pz0, xMax, yTop - 0.2, pz1, pal.jadeMarbleLight, 'ashlar');
      // Bronze lotus collar ring
      if (lod <= 1) {
        boxM(xMin + 0.06, yTop - 0.22, pz0 + 0.06, xMax - 0.06, yTop - 0.14, pz1 - 0.06, pal.bronzeTrim, 'bronze');
      }
      // Tapered white-jade lotus-bud finial cap reaching yTop (exact 4.0m on top newel!)
      boxM(xMin + 0.1, yTop - 0.16, pz0 + 0.1, xMax - 0.1, yTop, pz1 - 0.1, pal.jadeMarbleLight, 'ashlar');
    }

    // 3. Carved drum-stone plinths (抱鼓石) anchoring the +Z foot of both balustrades
    boxM(xMin, 0.25, 3.2, xMax, 1.15, 4.0, pal.jadeMarble, 'ashlar');
    boxM(xMin + 0.08, 1.15, 3.3, xMax - 0.08, 1.38, 3.9, pal.jadeMarbleLight, 'ashlar');
    if (lod <= 1) {
      // Bronze spiral boss on the front of the drum stone & iron banner socket
      boxM(xMid - 0.16, 0.55, 3.9, xMid + 0.16, 0.9, 4.0, pal.bronzeTrim, 'bronze');
      boxM(xMid - 0.1, 1.38, 3.5, xMid + 0.1, 1.62, 3.7, pal.ironSocket, 'blackiron');
    }
  }
}

function build(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.round(options.lod ?? options.lodLevel ?? 0)));
  // Native 3-tier LODs within VoxelCraftGrid's 0.25m ceiling:
  // LOD0=0.10m (80x40x80), LOD1=0.20m (40x20x40), LOD2=0.25m (32x16x32), exact 8x4x8m span.
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vs, materialKeys: ['ashlar'] });

  const pal = {
    graniteDark: paint('ashlar', 0x4f4e4c, { plane: 'xy', courseH: 3, blockW: 8 }),
    graniteMid: paint('ashlar', 0x6e6c68, { plane: 'zy', courseH: 4, blockW: 10 }),
    sandstoneAshlar: paint('ashlar', 0xc2ab8c, { plane: 'xy', courseH: 4, blockW: 10 }),
    sandstoneSide: paint('ashlar', 0xbca586, { plane: 'zy', courseH: 4, blockW: 10 }),

    bluestoneDark: paint('tile', 0x636c73, { plane: 'xz' }),
    bluestoneLight: paint('tile', 0x879199, { plane: 'xz' }),

    jadeShadow: paint('ashlar', 0xbab7ad, { plane: 'xz' }),
    jadeMarble: paint('plaster', 0xd9d5c9, { plane: 'xz' }),
    jadeMarbleLight: paint('plaster', 0xebe8df, { plane: 'xy' }),

    ironSocket: paint('metal', 0x2c3036),
    bronzeTrim: paint('metal', 0xcfa042),
  };

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  if (lod === 2) {
    // Lean LOD2 silhouette at 0.25m (32x16x32, single channel, exact 8x4x8m, bufMinY === 0).
    // 15 equal 0.25m risers from y = 0.25m apron to y = 4.00m terrace over z = +3.0..-3.0m
    // (24 Z voxels; every step rises 0.25m <= maxStepUp = 0.30m).
    const { boxM } = m;
    boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0x4f4e4c, 'stone');
    const steps = 15;
    const runVoxels = 24;
    const startVZ = 28; // z = +3.0m
    for (let i = 0; i < steps; i += 1) {
      const vzFront = startVZ - Math.round((i * runVoxels) / steps);
      const vzBack = startVZ - Math.round(((i + 1) * runVoxels) / steps);
      const zFront = vzFront * 0.25 - 4.0;
      const zBack = vzBack * 0.25 - 4.0;
      const yTop = 0.25 + (i + 1) * 0.25;
      boxM(-4.0, 0.25, zBack, 4.0, yTop, zFront, i % 2 === 0 ? 0xc2ab8c : 0x879199, 'ashlar');
      boxM(-1.0, Math.max(0.25, yTop - 0.25), zBack, 1.0, yTop, zFront, 0xebe8df, 'ashlar');
      if (yTop < 4.0) {
        boxM(-4.0, yTop, zBack, -3.25, Math.min(4.0, yTop + 0.5), zFront, 0xd9d5c9, 'ashlar');
        boxM(3.25, yTop, zBack, 4.0, Math.min(4.0, yTop + 0.5), zFront, 0xd9d5c9, 'ashlar');
      }
    }
    boxM(-4.0, 0.25, -4.0, 4.0, 4.0, -3.0, 0xc2ab8c, 'ashlar');
    boxM(-4.0, 3.75, -4.0, 4.0, 4.0, -3.0, 0xd9d5c9, 'tile');
    boxM(-4.0, 0.25, 3.25, -3.25, 1.25, 4.0, 0xebe8df, 'ashlar');
    boxM(3.25, 0.25, 3.25, 4.0, 1.25, 4.0, 0xebe8df, 'ashlar');
  } else {
    // 1. Full 8m x 8m granite base, +Z approach apron, -Z upper terrace & stepped flanks
    buildTerraceBaseAndFlanks(m, pal, lod);

    // 2. Flanking left & right ascending bluestone & marble ceremonial stair flights
    buildCeremonialStairFlights(m, pal, lod);

    // 3. Central inclined carved-relief Danbi imperial ramp (丹陛石)
    buildCentralDanbiRamp(m, pal, lod);

    // 4. White-jade marble balustrades, lotus-capped newel posts (4.0m at -Z) & drum plinths
    buildJadeMarbleBalustrades(m, pal, lod);
  }

  if (lod === 0) {
    const rawRear = wallFrame(g, 'rear', 4);
    const stampRear = (u0, v0, d0, u1, v1, d1, color, mat) => rawRear(u0, v0, d0, u1, v1, d1, color, mat || 'ashlar');
    steppedPier(stampRear, { center: 6, base: 4, spring: 34, half: 2, stone: pal.sandstoneAshlar, trim: pal.jadeMarble });
    steppedPier(stampRear, { center: 73, base: 4, spring: 34, half: 2, stone: pal.sandstoneAshlar, trim: pal.jadeMarble });
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'stair_approach_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'stair_terrace_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: -3.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: -4.5 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'stair_approach_door', kind: 'door', socket: 'stair_approach_door', at: Object.freeze([0, 0.25, 4.0]) }),
    Object.freeze({ id: 'stair_terrace_door', kind: 'door', socket: 'stair_terrace_door', at: Object.freeze([0, 4.0, -4.0]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'stair', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'jade_marble' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'sandstone_ashlar' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城正殿前阶御梯跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
