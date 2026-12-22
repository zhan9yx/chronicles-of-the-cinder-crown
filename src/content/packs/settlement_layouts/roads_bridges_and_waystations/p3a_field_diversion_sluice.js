/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3a_field_diversion_sluice.js
 * Phase 3 Wave P3A01 Mastercraft rework module:
 * `c10_rdw_field_diversion_sluice` (分水石闸门 / Field-Diversion Stone Sluice Gate).
 *
 * Carved bluestone irrigation diversion weir and timber-and-iron sluice gate:
 * - Grounded at y = 0 with mossy cobble outer aprons, watertight bluestone canal walls,
 *   pointed central stone cutwater splitter nose, and Y-branched downstream field canals
 *   with carved depth water-gauge notches and enclosed end curbs.
 * - Twin grooved bluestone cheek-piers guiding a partially raised elm-and-iron vertical
 *   sluice paddle board suspended from an overhead oak winch beam with a forged-iron
 *   ratchet wheel, locking pawl, and side hand crank (`kineticMetadata`).
 * - Strictly hollow dry-stone canal basins paired with Turn 14 3D `waterLayout` v2
 *   featuring high-amplitude canal ripples (`waveM: 0.032..0.034`) and dual-branch
 *   under-sluice diversion cascades (`west_diversion_cascade`, `east_diversion_cascade`).
 */

import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_rdw_field_diversion_sluice';

const VOXEL_SIZE = 0.008;
const DIM_X = 116; // occupied x = 2..113 -> 112 voxels = 0.896m
const DIM_Y = 96; // occupied y = 0..93 -> 94 voxels = 0.752m
const DIM_Z = 100; // occupied z = 2..97 -> 96 voxels = 0.768m

export const facadePlan = Object.freeze({
  a: 12,
  b: 104,
  c: 10,
  d: 90,
  grade: 7,
  plate: 78,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Occupied footprint spans x = 2..113 (cx = 58), z = 2..97 (cz = 50), y = 0..93 (minY = 0)
const NOMINAL_CX = 58;
const NOMINAL_CZ = 50;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const UPSTREAM_FLOOR_VY = 7; // bottomY = 0.056m
const UPSTREAM_RIM_VY = 26; // rimY = 0.208m
const UPSTREAM_WATER_VY = 19.5; // levelY = 0.156m
const UPSTREAM_WAVE_M = 0.034; // 0.056 < 0.122 && 0.190 < 0.208

const BRANCH_FLOOR_VY = 4; // bottomY = 0.032m
const BRANCH_RIM_VY = 22; // rimY = 0.176m
const BRANCH_WATER_VY = 12.5; // levelY = 0.100m
const BRANCH_WAVE_M = 0.032; // 0.032 < 0.068 && 0.132 < 0.176

const SLUICE_MAIN_CHANNEL = Object.freeze({
  id: 'upstream_intake_pool',
  kind: 'irrigation_sluice_channel',
  floorY: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  waterY: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  freeboard: r4((UPSTREAM_RIM_VY - UPSTREAM_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(58, BRANCH_WATER_VY, 94),
  bedYMeters: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: UPSTREAM_FLOOR_VY, z0: 5, x1: 79, y1: UPSTREAM_RIM_VY, z1: 43 }),
  rimBoundsVoxels: Object.freeze({ x0: 18, y0: 0, z0: 2, x1: 97, y1: 27, z1: 97 }),
  min: localPos(36, UPSTREAM_FLOOR_VY, 5),
  max: localPos(80, UPSTREAM_RIM_VY, 44),
  liveShaderWater: true,
});

const WEST_BRANCH_CANAL = Object.freeze({
  id: 'west_branch_pool',
  kind: 'irrigation_branch_canal',
  floorY: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  waterY: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  freeboard: r4((BRANCH_RIM_VY - BRANCH_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(32, BRANCH_WATER_VY, 94),
  bedYMeters: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 18, y0: BRANCH_FLOOR_VY, z0: 50, x1: 45, y1: BRANCH_RIM_VY, z1: 94 }),
  min: localPos(18, BRANCH_FLOOR_VY, 50),
  max: localPos(46, BRANCH_RIM_VY, 95),
  liveShaderWater: true,
});

const EAST_BRANCH_CANAL = Object.freeze({
  id: 'east_branch_pool',
  kind: 'irrigation_branch_canal',
  floorY: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  waterY: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  freeboard: r4((BRANCH_RIM_VY - BRANCH_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(84, BRANCH_WATER_VY, 94),
  bedYMeters: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 70, y0: BRANCH_FLOOR_VY, z0: 50, x1: 97, y1: BRANCH_RIM_VY, z1: 94 }),
  min: localPos(70, BRANCH_FLOOR_VY, 50),
  max: localPos(98, BRANCH_RIM_VY, 95),
  liveShaderWater: true,
});



export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SLUICE_MAIN_CHANNEL, WEST_BRANCH_CANAL, EAST_BRANCH_CANAL]),
});

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'sluice_ratchet_winch',
    kind: 'ratchet_hand_crank',
    pivot: localPos(58, 72, 44),
    axis: Object.freeze([1, 0, 0]),
    maxAngleRad: r4(Math.PI * 2),
    cycleSeconds: 4.0,
  }),
  Object.freeze({
    id: 'sluice_paddle_board',
    kind: 'vertical_gate_lift',
    pivot: localPos(58, 39, 44),
    axis: Object.freeze([0, 1, 0]),
    travelMeters: r4(24 * VOXEL_SIZE),
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '分水石闸门',
  nameZh: '分水石闸门',
  nameEn: 'Field-Diversion Stone Sluice Gate',
  lore: '农田灌溉水渠分叉处的青石分水闸堰，双槽石墩夹持厚榆木铁箍闸板，横梁装手摇棘轮绞盘，渠壁刻水尺刻度并分出双股青石支渠。',
  category: 'prop',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  sectionGroup: 'waystations_and_waterworks',
  networkRole: 'irrigation_sluice_gate',
  familyId: 'countryside_waterworks',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  footprintW: r4(112 * VOXEL_SIZE),
  footprintD: r4(96 * VOXEL_SIZE),
  totalHeightM: r4(94 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SLUICE_MAIN_CHANNEL,
  tags: Object.freeze(['road_network', 'waterworks', 'irrigation', 'sluice_gate', 'water_feature']),
});

function createScaledOps(g, step) {
  const sLo = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  const sHi = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));

  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
      const ax = sLo(Math.min(x0, x1), g.dimX - 1);
      const bx = sHi(Math.max(x0, x1), g.dimX - 1);
      const ay = sLo(Math.min(y0, y1), g.dimY - 1);
      const by = sHi(Math.max(y0, y1), g.dimY - 1);
      const az = sLo(Math.min(z0, z1), g.dimZ - 1);
      const bz = sHi(Math.max(z0, z1), g.dimZ - 1);
      g.box(ax, ay, az, bx, by, bz, color, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const ax = sLo(Math.min(x0, x1), g.dimX - 1);
      const bx = sHi(Math.max(x0, x1), g.dimX - 1);
      const ay = sLo(Math.min(y0, y1), g.dimY - 1);
      const by = sHi(Math.max(y0, y1), g.dimY - 1);
      const az = sLo(Math.min(z0, z1), g.dimZ - 1);
      const bz = sHi(Math.max(z0, z1), g.dimZ - 1);
      g.clearBox(ax, ay, az, bx, by, bz);
    },
    ellipsoid(cx, cy, cz, rx, ry, rz, color, mat = 'stone') {
      g.ellipsoid(
        Math.round(cx / step),
        Math.round(cy / step),
        Math.round(cz / step),
        Math.max(1, rx / step),
        Math.max(1, ry / step),
        Math.max(1, rz / step),
        color,
        mat,
      );
    },
  };
}

function coarsePaint(kind, base, block = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / block) * block, Math.floor(y / block) * block, Math.floor(z / block) * block);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sluice_channel',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 220,
    rimHeightM: 0.72,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.55, 0.1, -0.45]),
      max: Object.freeze([0.55, 0.68, 0.45]),
    }),
  }),
  Object.freeze({
    id: "upstream_intake_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.208,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upstream_intake_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.208,
          z: -0.208,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "upstream_intake_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.358,
          z: -0.206,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "west_branch_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.176,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_branch_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.208,
          y: 0.176,
          z: 0.18,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "west_branch_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.208,
          y: 0.326,
          z: 0.154,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "east_branch_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.176,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_branch_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.208,
          y: 0.176,
          z: 0.18,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "east_branch_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.208,
          y: 0.326,
          z: 0.154,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "upstream_intake_pool_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 0,
      y: 0.458,
      z: -0.208,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.12 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.576, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.24 }) }),
  }),
  Object.freeze({
    id: 'sock_sluice_channel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.45 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.208, z: -0.208 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.52 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_sluice_gate',
      kind: 'control',
      socket: 'sock_sluice_gate',
      at: Object.freeze([0.36, 0.576, 0.0]),
    }),
    Object.freeze({
      id: 'water_sluice_channel',
      kind: 'water',
      socket: 'sock_sluice_channel',
      at: Object.freeze([0, 0.208, -0.208]),
    }),
  ]),
});

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(
    Math.ceil(DIM_X / step),
    Math.ceil(DIM_Y / step),
    Math.ceil(DIM_Z / step),
    {
      voxelSizeMeters: voxelSize,
      materialKeys: ['stone', 'timber', 'iron', 'brass', 'foliage'],
    },
  );
  const op = createScaledOps(g, step);

  const P = {
    blueStoneDark: coarsePaint('ashlar', 0x454d55, step === 1 ? 5 : 3),
    blueStone: coarsePaint('ashlar', 0x626b74, step === 1 ? 5 : 3),
    blueStoneLight: coarsePaint('ashlar', 0x808890, step === 1 ? 5 : 3),
    stoneCap: 0x9da2a6,
    wetBedStone: 0x343c44,
    wetWeirStone: 0x3d4650,
    gaugeWhite: 0xd9d5c8,
    cobbleApron: coarsePaint('ashlar', 0x77766e, step === 1 ? 5 : 3),
    mossDark: 0x3b5c34,
    mossBright: 0x5d8247,
    elmPlank: coarsePaint('timber', 0x8c643c, step === 1 ? 4 : 2),
    elmDark: 0x5c3e24,
    oakBeam: coarsePaint('timber', 0x4b3320, step === 1 ? 4 : 2),
    oakBeamFlat: 0x4b3320,
    hempRope: 0xc29e58,
    iron: 0x30363e,
    ironBright: 0x5a6470,
    bronze: 0xba8d3f,
  };

  // =========================================================================
  // 1. WATERTIGHT BLUESTONE WEIR APRON & Y-BRANCHED DRY-STONE CANALS (y = 0..27)
  // =========================================================================
  // Full grounded masonry foundation (x = 2..113, z = 2..97, y = 0..2)
  op.box(2, 0, 2, 113, 2, 97, P.blueStoneDark);
  // Main watertight masonry weir body enclosing upstream & branch basins
  op.box(6, 3, 2, 109, 25, 47, P.blueStone);
  op.box(6, 3, 48, 109, 21, 97, P.blueStone);

  // Mossy cobble outer wing aprons & stepped embankment walls
  op.box(2, 3, 2, 15, 15, 97, P.cobbleApron);
  op.box(100, 3, 2, 113, 15, 97, P.cobbleApron);
  op.box(12, 16, 4, 21, 24, 47, P.blueStoneLight);
  op.box(94, 16, 4, 103, 24, 47, P.blueStoneLight);
  op.box(12, 16, 48, 17, 21, 95, P.blueStoneLight);
  op.box(98, 16, 48, 103, 21, 95, P.blueStoneLight);

  // Granite coping caps along canal rim tops and watertight end curbs
  op.box(12, 25, 2, 35, 27, 47, P.stoneCap);
  op.box(80, 25, 2, 103, 27, 47, P.stoneCap);
  op.box(34, 25, 2, 81, 26, 4, P.stoneCap); // Upstream rear headwall curb
  op.box(10, 21, 48, 17, 23, 97, P.stoneCap);
  op.box(98, 21, 48, 105, 23, 97, P.stoneCap);
  op.box(16, 21, 95, 47, 22, 97, P.stoneCap); // West branch tail curb
  op.box(68, 21, 95, 99, 22, 97, P.stoneCap); // East branch tail curb

  // Carve Upstream Main Intake Channel (x = 36..79, z = 5..43, y = 7..30)
  op.clearBox(36, UPSTREAM_FLOOR_VY, 5, 79, 30, 43);
  op.box(36, UPSTREAM_FLOOR_VY - 1, 5, 79, UPSTREAM_FLOOR_VY - 1, 43, P.wetBedStone);

  // Carve Under-Sluice Stepped Weir Crest (z = 44..48) so water surges under the gate
  op.clearBox(36, 17, 44, 79, 30, 46);
  op.box(36, 15, 44, 79, 16, 46, P.wetWeirStone);
  op.clearBox(36, 12, 47, 79, 30, 48);
  op.box(36, 10, 47, 79, 11, 48, P.wetWeirStone);

  // Carve Smooth Diagonal Y-Diversion Spillway Throat (z = 47..57)
  for (let z = 47; z <= 57; z += step) {
    const t = (z - 47) / 10;
    const wx0 = Math.round(36 - 18 * t);
    const wx1 = Math.round(54 - 9 * t);
    const ex0 = Math.round(61 + 9 * t);
    const ex1 = Math.round(79 + 18 * t);
    const carveY = z <= 48 ? 12 : BRANCH_FLOOR_VY;
    op.clearBox(wx0, carveY, z, wx1, 28, z);
    op.clearBox(ex0, carveY, z, ex1, 28, z);
    op.box(wx0, carveY - 1, z, wx1, carveY - 1, z, P.wetBedStone);
    op.box(ex0, carveY - 1, z, ex1, carveY - 1, z, P.wetBedStone);
  }

  // Carve Downstream West & East Branch Canals (z = 50..94, enclosed by z = 95..97 curbs)
  op.clearBox(18, BRANCH_FLOOR_VY, 50, 45, 28, 94);
  op.clearBox(70, BRANCH_FLOOR_VY, 50, 97, 28, 94);
  op.box(18, BRANCH_FLOOR_VY - 1, 50, 45, BRANCH_FLOOR_VY - 1, 94, P.wetBedStone);
  op.box(70, BRANCH_FLOOR_VY - 1, 50, 97, BRANCH_FLOOR_VY - 1, 94, P.wetBedStone);

  // Pointed Central Bluestone Cutwater Splitter Nose (`分水尖`, x = 46..69, z = 49..97)
  for (let z = 49; z <= 63; z += step) {
    const t = (z - 49) / 14;
    const half = Math.max(1, Math.round(1 + 10.5 * t));
    op.box(58 - half, BRANCH_FLOOR_VY, z, 57 + half, 23, z, P.blueStoneLight);
    op.box(58 - half, 24, z, 57 + half, 25, z, P.stoneCap);
  }
  op.box(46, BRANCH_FLOOR_VY, 64, 69, 23, 97, P.blueStone);
  op.box(46, 24, 64, 69, 25, 97, P.stoneCap);

  // Fine surface details at LOD 0 (moss tufts & carved depth water-gauge notches)
  if (lod === 0) {
    for (const [mx, my, mz, rx, rz, col] of [
      [10, 16, 24, 4, 7, P.mossDark],
      [11, 16, 68, 4, 8, P.mossBright],
      [105, 16, 30, 4, 7, P.mossBright],
      [104, 16, 74, 4, 8, P.mossDark],
      [58, 25, 80, 5, 6, P.mossDark],
    ]) {
      op.ellipsoid(mx, my, mz, rx, 2, rz, col, 'foliage');
    }
    for (const [idx, gy] of [10, 14, 18, 22].entries()) {
      op.box(35, gy, 24, 35, gy + 1, 29, idx % 2 === 0 ? P.gaugeWhite : P.bronze, idx % 2 === 0 ? 'stone' : 'brass');
    }
  }

  // =========================================================================
  // 2. TWIN GROOVED BLUESTONE CHEEK-PIERS (x = 20..35 & 80..95, y = 26..78)
  // =========================================================================
  for (const [px0, px1, innerX] of [[20, 35, 35], [80, 95, 80]]) {
    op.box(px0 - 2, 26, 34, px1 + 2, 33, 54, P.blueStoneDark);
    op.box(px0, 34, 36, px1, 75, 52, P.blueStone);
    op.box(px0 - 2, 76, 34, px1 + 2, 78, 54, P.stoneCap);
    // Vertical sluice paddle guide groove into inner pier face (z = 42..46, y = 16..76)
    const gx0 = innerX === 35 ? 32 : 80;
    const gx1 = innerX === 35 ? 35 : 83;
    op.clearBox(gx0, 16, 42, gx1, 76, 46);
    if (lod === 0) {
      op.box(innerX === 35 ? 32 : 83, 16, 43, innerX === 35 ? 32 : 83, 74, 45, P.iron, 'iron');
    }
  }

  // =========================================================================
  // 3. TIMBER-AND-IRON VERTICAL SLUICE PADDLE BOARD & RATCHET WINCH BEAM
  // =========================================================================
  // Partially raised thick elm sluice paddle board (x = 33..82, z = 43..45, y = 22..56)
  // Leaves active underflow slot y = 17..21 cleanly open above the y = 16 weir crest
  for (let y = 22; y <= 54; y += 6) {
    op.box(33, y, 43, 82, Math.min(56, y + 4), 45, P.elmPlank, 'timber');
    op.box(33, Math.min(56, y + 5), 43, 82, Math.min(56, y + 5), 45, P.elmDark, 'timber');
  }
  for (const bx of [44, 58, 72]) {
    op.box(bx - 1, 22, 42, bx + 1, 56, 46, P.oakBeamFlat, 'timber');
  }
  for (const iy of [26, 40, 52]) {
    op.box(35, iy, 42, 80, iy + 1, 46, P.iron, 'iron');
  }
  for (const lx of [44, 72]) {
    op.box(lx - 1, 56, 43, lx + 1, 59, 45, P.ironBright, 'iron');
    op.box(lx, 59, 44, lx, 74, 44, P.iron, 'iron');
  }

  // Overhead heavy oak winch crossbeam spanning between cheek-piers (x = 16..99, y = 78..84)
  op.box(16, 78, 40, 99, 84, 48, P.oakBeam, 'timber');
  for (const ix of [26, 89]) {
    op.box(ix - 2, 76, 39, ix + 2, 85, 49, P.iron, 'iron');
  }
  // Pitched timber weather-hood over the winch beam (y = 85..93)
  for (let dy = 0; dy <= 7; dy += step) {
    const halfZ = Math.max(1, 8 - dy);
    op.box(14, 85 + dy, 44 - halfZ, 101, 85 + dy, 44 + halfZ, dy % 2 === 0 ? P.oakBeamFlat : P.elmDark, 'timber');
  }
  op.box(14, 92, 43, 101, 93, 45, P.bronze, 'brass');

  // Horizontal oak winch axle drum suspended under crossbeam (y = 69..75, z = 41..47)
  op.box(18, 71, 43, 103, 73, 45, P.iron, 'iron');
  op.box(38, 69, 41, 77, 75, 47, P.elmPlank, 'timber');
  for (const rx of [42, 69]) {
    op.box(rx, 68, 41, rx + 4, 76, 47, P.hempRope, 'timber');
  }
  // West-side forged-iron ratchet gear wheel & bronze locking pawl
  op.ellipsoid(16, 72, 44, 1.5, 6, 6, P.iron, 'iron');
  op.box(14, 77, 42, 18, 79, 46, P.bronze, 'brass');
  // East-side L-shaped forged-iron & elm hand crank
  op.box(101, 70, 43, 103, 72, 52, P.ironBright, 'iron');
  op.box(103, 70, 50, 109, 72, 52, P.elmPlank, 'timber');

  ctx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, { ...ctx, lodLevel: lod, lod, lodStep: step }, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const h = _buildDryRaw(idOrOpts, maybeOpts);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  kineticMetadata,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
