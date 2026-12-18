/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/wt_01_field_diversion_sluice.js
 * Phase 1 Procedural Water Features (WT-01 Seat 7) Mastercraft module:
 * `c10_rdw_field_diversion_sluice` (分水石闸门 / Field-Diversion Stone Sluice Gate).
 *
 * Carved bluestone irrigation diversion weir and timber-and-iron sluice gate:
 * - Grounded at y = 0 with mossy cobble side aprons, carved bluestone canal walls,
 *   pointed central stone cutwater splitter nose, and Y-branched downstream field
 *   canals with carved depth water-gauge notches.
 * - Twin grooved bluestone cheek-piers guiding a partially raised elm-and-iron vertical
 *   sluice paddle board suspended from an overhead oak winch beam with a forged-iron
 *   ratchet wheel, locking pawl, and side hand crank (`kineticMetadata`).
 * - Strictly hollow recessed dry-stone canal cavities (zero baked static flat water
 *   voxels) recorded in `spec.waterBasin` and `interiorMeta.waterCavities`, paired
 *   with live runtime `waterFeatures` (`surface` + `cascade`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_field_diversion_sluice';

const VOXEL_SIZE = 0.008; // <= 0.008m (small_props_culinary_relics V3 standard)
const DIM_X = 116; // 0.928m (occupied x = 2..113 -> 112 voxels = 0.896m)
const DIM_Y = 96; // 0.768m (occupied y = 0..91 -> 92 voxels = 0.736m)
const DIM_Z = 100; // 0.800m (occupied z = 2..97 -> 96 voxels = 0.768m)

export const facadePlan = Object.freeze({
  a: 12,
  b: 104,
  c: 10,
  d: 90,
  grade: 8,
  plate: 78,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Occupied footprint spans x = 2..113 (cx = 58), z = 2..97 (cz = 50), y = 0..91 (minY = 0)
const NOMINAL_CX = 58;
const NOMINAL_CZ = 50;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const UPSTREAM_FLOOR_VY = 8;
const UPSTREAM_RIM_VY = 24;
const UPSTREAM_WATER_VY = 20.5;
const BRANCH_FLOOR_VY = 6;
const BRANCH_RIM_VY = 22;
const BRANCH_WATER_VY = 16.5;

const SLUICE_MAIN_CHANNEL = Object.freeze({
  id: 'upstream_irrigation_intake_channel',
  kind: 'irrigation_sluice_channel',
  floorY: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  waterY: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  freeboard: r4((UPSTREAM_RIM_VY - UPSTREAM_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(58, BRANCH_WATER_VY, 95),
  bedYMeters: r4(UPSTREAM_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(UPSTREAM_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(UPSTREAM_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: UPSTREAM_FLOOR_VY, z0: 4, x1: 80, y1: UPSTREAM_RIM_VY, z1: 44 }),
  rimBoundsVoxels: Object.freeze({ x0: 18, y0: 0, z0: 2, x1: 98, y1: 26, z1: 97 }),
  min: localPos(36, UPSTREAM_FLOOR_VY, 4),
  max: localPos(81, UPSTREAM_RIM_VY, 45),
  liveShaderWater: true,
});

const WEST_BRANCH_CANAL = Object.freeze({
  id: 'west_diversion_branch_canal',
  kind: 'irrigation_branch_canal',
  floorY: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  waterY: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  freeboard: r4((BRANCH_RIM_VY - BRANCH_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(32, BRANCH_WATER_VY, 96),
  bedYMeters: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 18, y0: BRANCH_FLOOR_VY, z0: 50, x1: 46, y1: BRANCH_RIM_VY, z1: 96 }),
  min: localPos(18, BRANCH_FLOOR_VY, 50),
  max: localPos(47, BRANCH_RIM_VY, 97),
  liveShaderWater: true,
});

const EAST_BRANCH_CANAL = Object.freeze({
  id: 'east_diversion_branch_canal',
  kind: 'irrigation_branch_canal',
  floorY: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  waterY: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  freeboard: r4((BRANCH_RIM_VY - BRANCH_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(84, BRANCH_WATER_VY, 96),
  bedYMeters: r4(BRANCH_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(BRANCH_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(BRANCH_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 70, y0: BRANCH_FLOOR_VY, z0: 50, x1: 98, y1: BRANCH_RIM_VY, z1: 96 }),
  min: localPos(70, BRANCH_FLOOR_VY, 50),
  max: localPos(99, BRANCH_RIM_VY, 97),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SLUICE_MAIN_CHANNEL, WEST_BRANCH_CANAL, EAST_BRANCH_CANAL]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '分水石闸门',
  nameZh: '分水石闸门',
  nameEn: 'Field-Diversion Stone Sluice Gate',
  lore: '农田灌溉水渠分叉处的青石分水闸堰，双槽石墩夹持厚榆木铁箍闸板，横梁装手摇棘轮绞盘，渠壁刻水尺刻度并分出双股干石支渠。',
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
  totalHeightM: r4(92 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SLUICE_MAIN_CHANNEL,
  tags: Object.freeze(['road_network', 'waterworks', 'irrigation', 'sluice_gate', 'water_feature']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "upstream_irrigation_intake_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.192,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upstream_irrigation_intake_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.192,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "upstream_irrigation_intake_channel_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.132,
          z: 0.36,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
  Object.freeze({
    id: "west_diversion_branch_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.176,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_diversion_branch_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.176,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "west_diversion_branch_canal_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: -0.208,
          y: 0.132,
          z: 0.368,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
  Object.freeze({
    id: "east_diversion_branch_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 0.176,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_diversion_branch_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.176,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "east_diversion_branch_canal_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0.208,
          y: 0.132,
          z: 0.368,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "upstream_irrigation_intake_channel_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 0,
      y: 0.442,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    blueStoneDark: coarsePaint('ashlar', 0x454d55, 5),
    blueStone: coarsePaint('ashlar', 0x626b74, 5),
    blueStoneLight: coarsePaint('ashlar', 0x808890, 5),
    stoneCap: 0x9da2a6,
    wetBedStone: 0x363e45,
    gaugeWhite: 0xd9d5c8,
    cobbleApron: coarsePaint('ashlar', 0x77766e, 5),
    mossDark: 0x3b5c34,
    mossBright: 0x5d8247,
    elmPlank: coarsePaint('timber', 0x8c643c, 4),
    elmDark: 0x5c3e24,
    oakBeam: coarsePaint('timber', 0x4b3320, 4),
    oakBeamFlat: 0x4b3320,
    hempRope: 0xc29e58,
    iron: 0x30363e,
    ironBright: 0x5a6470,
    bronze: 0xba8d3f,
  };

  // =========================================================================
  // 1. GROUNDED BLUESTONE WEIR APRON & Y-BRANCHED DRY-STONE CANALS (y = 0..25)
  //    (STRICTLY HOLLOW waterCavities - ZERO BAKED STATIC WATER VOXELS!)
  // =========================================================================
  // Full grounded masonry weir foundation (x = 2..113, z = 2..97, y = 0..24)
  clampBox(g, 2, 0, 2, 113, 5, 97, P.blueStoneDark);
  clampBox(g, 6, 6, 4, 109, 23, 95, P.blueStone);
  // Mossy cobble outer wing aprons & stepped embankment curbs
  clampBox(g, 2, 6, 2, 16, 15, 97, P.cobbleApron);
  clampBox(g, 99, 6, 2, 113, 15, 97, P.cobbleApron);
  clampBox(g, 14, 16, 4, 22, 24, 95, P.blueStoneLight);
  clampBox(g, 94, 16, 4, 102, 24, 95, P.blueStoneLight);
  // Granite coping caps along the canal rim tops
  clampBox(g, 12, 23, 4, 35, 25, 48, P.stoneCap);
  clampBox(g, 81, 23, 4, 104, 25, 48, P.stoneCap);
  clampBox(g, 10, 21, 48, 17, 23, 96, P.stoneCap);
  clampBox(g, 99, 21, 48, 106, 23, 96, P.stoneCap);

  // Carve Upstream Main Intake Channel (x = 36..80, z = 2..49, y = 8..28)
  g.clearBox(36, UPSTREAM_FLOOR_VY, 2, 80, 28, 49);
  clampBox(g, 36, UPSTREAM_FLOOR_VY - 1, 2, 80, UPSTREAM_FLOOR_VY - 1, 49, P.wetBedStone);

  // Carve Downstream Y-Branched Field Canals (West x = 18..46, East x = 70..98, z = 48..97)
  // Smooth diagonal Y-diversion throat from z = 44..64
  for (let z = 44; z <= 64; z += 1) {
    const t = (z - 44) / 20;
    const wx0 = Math.round(36 - 18 * t);
    const wx1 = Math.round(56 - 10 * t);
    const ex0 = Math.round(60 + 10 * t);
    const ex1 = Math.round(80 + 18 * t);
    g.clearBox(wx0, BRANCH_FLOOR_VY, z, wx1, 28, z);
    g.clearBox(ex0, BRANCH_FLOOR_VY, z, ex1, 28, z);
    clampBox(g, wx0, BRANCH_FLOOR_VY - 1, z, wx1, BRANCH_FLOOR_VY - 1, z, P.wetBedStone);
    clampBox(g, ex0, BRANCH_FLOOR_VY - 1, z, ex1, BRANCH_FLOOR_VY - 1, z, P.wetBedStone);
  }
  // Straight downstream West & East branch canals (z = 65..97)
  g.clearBox(18, BRANCH_FLOOR_VY, 65, 46, 28, 97);
  g.clearBox(70, BRANCH_FLOOR_VY, 65, 98, 28, 97);
  clampBox(g, 18, BRANCH_FLOOR_VY - 1, 65, 46, BRANCH_FLOOR_VY - 1, 97, P.wetBedStone);
  clampBox(g, 70, BRANCH_FLOOR_VY - 1, 65, 98, BRANCH_FLOOR_VY - 1, 97, P.wetBedStone);

  // Pointed Central Bluestone Cutwater Splitter Nose (`分水尖`, x = 47..69, z = 52..96)
  for (let z = 52; z <= 66; z += 1) {
    const t = (z - 52) / 14;
    const half = Math.max(1, Math.round(1 + 10 * t));
    clampBox(g, 58 - half, BRANCH_FLOOR_VY, z, 58 + half, 23, z, P.blueStoneLight);
    clampBox(g, 58 - half, 24, z, 58 + half, 25, z, P.stoneCap);
  }
  clampBox(g, 47, BRANCH_FLOOR_VY, 67, 69, 23, 96, P.blueStone);
  clampBox(g, 46, 24, 67, 70, 25, 96, P.stoneCap);

  // Moss patches & wet cobble tufts along the outer aprons and cutwater nose
  for (const [mx, my, mz, rx, rz, col] of [
    [10, 16, 24, 4, 7, P.mossDark],
    [11, 16, 68, 4, 8, P.mossBright],
    [105, 16, 30, 4, 7, P.mossBright],
    [104, 16, 74, 4, 8, P.mossDark],
    [58, 25, 80, 5, 6, P.mossDark],
  ]) {
    g.ellipsoid(mx, my, mz, rx, 2, rz, col);
  }

  // Carved Water-Gauge Depth Notches (`水尺刻度`) on inner West upstream wall (x = 35, z = 24..30)
  for (const [idx, gy] of [10, 14, 18, 22].entries()) {
    clampBox(g, 35, gy, 24, 35, gy + 1, 29, idx % 2 === 0 ? P.gaugeWhite : P.bronze, idx % 2 === 0 ? 1 : 'forged_metal');
  }

  // =========================================================================
  // 2. TWIN GROOVED BLUESTONE CHEEK-PIERS (x = 20..36 & 80..96, y = 24..76)
  // =========================================================================
  for (const [px0, px1, innerX] of [[20, 35, 35], [81, 96, 81]]) {
    // Stepped lower pier plinth (y = 24..32)
    clampBox(g, px0 - 2, 24, 34, px1 + 2, 31, 54, P.blueStoneDark);
    // Main ashlar cheek-pier shaft (y = 32..73)
    clampBox(g, px0, 32, 36, px1, 73, 52, P.blueStone);
    // Bevelled granite pier capstone (y = 74..76)
    clampBox(g, px0 - 2, 74, 34, px1 + 2, 76, 54, P.stoneCap);
    // Carve vertical sluice paddle guide groove into the inner pier face (z = 42..46, y = 8..74)
    const gx0 = innerX === 35 ? 32 : 81;
    const gx1 = innerX === 35 ? 35 : 84;
    g.clearBox(gx0, UPSTREAM_FLOOR_VY, 42, gx1, 74, 46);
    // Forged-iron guide channel wear-strip lining the groove
    clampBox(g, innerX === 35 ? 32 : 84, 12, 43, innerX === 35 ? 32 : 84, 72, 45, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 3. TIMBER-AND-IRON VERTICAL SLUICE PADDLE BOARD & RATCHET WINCH BEAM
  // =========================================================================
  // Partially raised thick elm sluice paddle board (x = 33..83, z = 43..45, y = 14..52)
  // Leaves active underflow slot y = 8..13 open beneath the board!
  for (let y = 14; y <= 50; y += 6) {
    clampBox(g, 33, y, 43, 83, Math.min(52, y + 4), 45, P.elmPlank);
    clampBox(g, 33, Math.min(52, y + 5), 43, 83, Math.min(52, y + 5), 45, P.elmDark);
  }
  // Vertical oak stiffener battens & forged-iron cross-straps on paddle board
  for (const bx of [44, 58, 72]) {
    clampBox(g, bx - 1, 14, 42, bx + 1, 52, 46, P.oakBeamFlat);
  }
  for (const iy of [18, 34, 48]) {
    clampBox(g, 35, iy, 42, 81, iy + 1, 46, P.iron, 'forged_metal');
  }
  // Twin forged-iron lifting rods / chains rising from paddle top to winch drum (y = 53..73)
  for (const lx of [44, 72]) {
    clampBox(g, lx - 1, 52, 43, lx + 1, 55, 45, P.ironBright, 'forged_metal');
    clampBox(g, lx, 55, 44, lx, 72, 44, P.iron, 'forged_metal');
  }

  // Overhead heavy oak winch crossbeam spanning between cheek-piers (x = 16..100, y = 76..82)
  clampBox(g, 16, 76, 40, 100, 82, 48, P.oakBeam);
  // Forged-iron tie brackets bolting crossbeam to pier capstones
  for (const ix of [26, 90]) {
    clampBox(g, ix - 2, 74, 39, ix + 2, 83, 49, P.iron, 'forged_metal');
  }
  // Protective miniature pitched timber weather-hood over the winch beam (y = 83..91)
  for (let dy = 0; dy <= 7; dy += 1) {
    const halfZ = 8 - dy;
    clampBox(g, 14, 83 + dy, 44 - halfZ, 102, 83 + dy, 44 + halfZ, dy % 2 === 0 ? P.oakBeamFlat : P.elmDark);
  }
  clampBox(g, 14, 90, 43, 102, 91, 45, P.bronze, 'forged_metal');

  // Rotating horizontal oak winch axle drum suspended under crossbeam (y = 68..73, z = 42..46)
  clampBox(g, 18, 69, 43, 104, 71, 45, P.iron, 'forged_metal');
  clampBox(g, 38, 67, 41, 78, 73, 47, P.elmPlank);
  // Coiled hemp lifting rope wraps around the winch drum at x = 42..47 and x = 69..74
  for (const rx of [42, 70]) {
    clampBox(g, rx, 66, 41, rx + 4, 74, 47, P.hempRope);
  }
  // Forged-iron toothed ratchet gear wheel & locking pawl on West side of winch (x = 15..18)
  g.ellipsoid(16, 70, 44, 1.5, 6, 6, P.iron, 'forged_metal');
  clampBox(g, 14, 75, 42, 18, 77, 46, P.bronze, 'forged_metal');
  // Forged-iron L-shaped hand crank projecting on East side of winch (x = 101..109)
  clampBox(g, 102, 68, 43, 104, 70, 52, P.ironBright, 'forged_metal');
  clampBox(g, 104, 68, 50, 110, 70, 52, P.elmPlank);

  // =========================================================================
  // 4. LOCAL WORLD-SPACE MAPPING FOR `waterFeatures` & `kineticMetadata`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const toLocal = (x, y, z) =>
    Object.freeze([
      r5((x - cx) * VOXEL_SIZE),
      r5((y - minVY) * VOXEL_SIZE),
      r5((z - cz) * VOXEL_SIZE),
    ]);

  

  const kineticParts = Object.freeze([]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'sluice_ratchet_winch',
      kind: 'ratchet_hand_crank',
      pivot: toLocal(58, 70, 44),
      axis: Object.freeze([1, 0, 0]),
      maxAngleRad: r4(Math.PI * 2),
      cycleSeconds: 4.0,
    }),
    Object.freeze({
      id: 'sluice_paddle_board',
      kind: 'vertical_gate_lift',
      pivot: toLocal(58, 33, 44),
      axis: Object.freeze([0, 1, 0]),
      travelMeters: r4(24 * VOXEL_SIZE),
    }),
  ]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
