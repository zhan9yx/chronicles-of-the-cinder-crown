/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/wt_01_octagonal_water_basin.js
 * Phase 1 Procedural Water Features Mastercraft furnishing module for WT-01 Seat 10:
 * `c10_urb_octagonal_water_basin` (八角饮水池 / Octagonal Bluestone Drinking Basin).
 *
 * Stepped octagonal bluestone town-square drinking basin:
 * - Grounded at y = 0 on a mossy octagonal granite-cobble curb base with radial drainage
 *   groove and stepped plinth molding.
 * - Carved octagonal bluestone basin walls with recessed relief panels, bronze corner clamps,
 *   beveled coping ledges, and a deep hollow dry-stone octagonal basin cavity (zero baked flat
 *   water voxels!).
 * - Central fluted bronze spout pillar with verdigris patina accents, four cardinal sculpted
 *   lion-mask spouts, upper lotus finial cap, and a chained burnished-copper drinking dipper
 *   resting on the beveled coping ledge.
 * - Clean recessed dry-stone cavities recorded in `interiorMeta.waterCavities`,
 *   paired with pure-data `fluidContainers` (closed octagonal dry shell) and 4 cardinal `fluidSources`.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_octagonal_water_basin';

const VOXEL_SIZE = 0.018; // 0.018m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 116; // 2.088m
const DIM_Y = 92; // 1.656m
const DIM_Z = 116; // 2.088m

const CX = 58;
const CZ = 58;

const FLOOR_V = 9;
const RIM_V = 36;
const WATER_V = 31.5;

export const facadePlan = Object.freeze({
  a: 12,
  b: 104,
  c: 12,
  d: 104,
  grade: 4,
  plate: 84,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Four non-overlapping open dry-stone basin lobes surrounding the central bronze spout pillar
const WATER_CAVITIES = Object.freeze([
  Object.freeze({
    id: 'basin_south_lobe',
    kind: 'drinking_basin_cavity',
    floorY: r4(FLOOR_V * VOXEL_SIZE),
    bedY: r4(FLOOR_V * VOXEL_SIZE),
    rimY: r4(RIM_V * VOXEL_SIZE),
    lipY: r4(RIM_V * VOXEL_SIZE),
    waterY: r4(WATER_V * VOXEL_SIZE),
    surfaceY: r4(WATER_V * VOXEL_SIZE),
    freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 44, y0: 10, z0: 71, x1: 72, y1: 35, z1: 89 }),
    min: localNominal(44, 10, 71),
    max: localNominal(73, 35, 90),
    liveShaderWater: false,
  }),
  Object.freeze({
    id: 'basin_north_lobe',
    kind: 'drinking_basin_cavity',
    floorY: r4(FLOOR_V * VOXEL_SIZE),
    bedY: r4(FLOOR_V * VOXEL_SIZE),
    rimY: r4(RIM_V * VOXEL_SIZE),
    lipY: r4(RIM_V * VOXEL_SIZE),
    waterY: r4(WATER_V * VOXEL_SIZE),
    surfaceY: r4(WATER_V * VOXEL_SIZE),
    freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 44, y0: 10, z0: 27, x1: 72, y1: 35, z1: 45 }),
    min: localNominal(44, 10, 27),
    max: localNominal(73, 35, 46),
    liveShaderWater: false,
  }),
  Object.freeze({
    id: 'basin_west_lobe',
    kind: 'drinking_basin_cavity',
    floorY: r4(FLOOR_V * VOXEL_SIZE),
    bedY: r4(FLOOR_V * VOXEL_SIZE),
    rimY: r4(RIM_V * VOXEL_SIZE),
    lipY: r4(RIM_V * VOXEL_SIZE),
    waterY: r4(WATER_V * VOXEL_SIZE),
    surfaceY: r4(WATER_V * VOXEL_SIZE),
    freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 27, y0: 10, z0: 44, x1: 45, y1: 35, z1: 72 }),
    min: localNominal(27, 10, 44),
    max: localNominal(46, 35, 73),
    liveShaderWater: false,
  }),
  Object.freeze({
    id: 'basin_east_lobe',
    kind: 'drinking_basin_cavity',
    floorY: r4(FLOOR_V * VOXEL_SIZE),
    bedY: r4(FLOOR_V * VOXEL_SIZE),
    rimY: r4(RIM_V * VOXEL_SIZE),
    lipY: r4(RIM_V * VOXEL_SIZE),
    waterY: r4(WATER_V * VOXEL_SIZE),
    surfaceY: r4(WATER_V * VOXEL_SIZE),
    freeboard: r4((RIM_V - WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 71, y0: 10, z0: 44, x1: 89, y1: 35, z1: 72 }),
    min: localNominal(71, 10, 44),
    max: localNominal(90, 35, 73),
    liveShaderWater: false,
  }),
]);

const SPOUT_NOZZLE_OFFSET_M = r4(12 * VOXEL_SIZE);
const SPOUT_NOZZLE_Y_M = r4(55 * VOXEL_SIZE);
const OVERFLOW_SILL_VY = 32;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'octagonal_bluestone_drinking_basin_cavity',
    closedShell: true,
    initialMass: 0,
    capacityL: 453.3,
    spillRimY: r4(OVERFLOW_SILL_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'octagonal_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: r4(RIM_V * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(34 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'south_brass_overflow_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: r4(OVERFLOW_SILL_VY * VOXEL_SIZE), z: r4(44 * VOXEL_SIZE) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: r4(2 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'lion_mask_spout_south',
    kind: 'water',
    targetContainerId: 'octagonal_bluestone_drinking_basin_cavity',
    flowRateLps: 0.25,
    localPos: Object.freeze({ x: 0, y: SPOUT_NOZZLE_Y_M, z: SPOUT_NOZZLE_OFFSET_M }),
    direction: Object.freeze({ x: 0, y: -0.94, z: 0.34 }),
    radiusM: r4(1.2 * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'lion_mask_spout_north',
    kind: 'water',
    targetContainerId: 'octagonal_bluestone_drinking_basin_cavity',
    flowRateLps: 0.25,
    localPos: Object.freeze({ x: 0, y: SPOUT_NOZZLE_Y_M, z: r4(-SPOUT_NOZZLE_OFFSET_M) }),
    direction: Object.freeze({ x: 0, y: -0.94, z: -0.34 }),
    radiusM: r4(1.2 * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'lion_mask_spout_east',
    kind: 'water',
    targetContainerId: 'octagonal_bluestone_drinking_basin_cavity',
    flowRateLps: 0.25,
    localPos: Object.freeze({ x: SPOUT_NOZZLE_OFFSET_M, y: SPOUT_NOZZLE_Y_M, z: 0 }),
    direction: Object.freeze({ x: 0.34, y: -0.94, z: 0 }),
    radiusM: r4(1.2 * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'lion_mask_spout_west',
    kind: 'water',
    targetContainerId: 'octagonal_bluestone_drinking_basin_cavity',
    flowRateLps: 0.25,
    localPos: Object.freeze({ x: r4(-SPOUT_NOZZLE_OFFSET_M), y: SPOUT_NOZZLE_Y_M, z: 0 }),
    direction: Object.freeze({ x: -0.34, y: -0.94, z: 0 }),
    radiusM: r4(1.2 * VOXEL_SIZE),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
  fluidContainers,
  fluidSources,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'water_feature',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_basin_south_draw',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.28 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: r4(RIM_V * VOXEL_SIZE), z: 0.82 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
    }),
    Object.freeze({
      id: 'sock_basin_rim_east',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.28, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: r4(RIM_V * VOXEL_SIZE), z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.38, y: 0, z: 0 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basin_water_draw',
      kind: 'water',
      socket: 'sock_basin_south_draw',
      at: Object.freeze([0, r4(RIM_V * VOXEL_SIZE), r4(24 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'basin_coping_ledge_surface',
      kind: 'surface',
      socket: 'sock_basin_rim_east',
      at: Object.freeze([r4(39 * VOXEL_SIZE), r4((RIM_V + 1) * VOXEL_SIZE), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['wooden_bucket', 'pitcher', 'cup', 'mug', 'flask', 'lantern_small']),
      clearanceM: Object.freeze([0.32, 0.36, 0.32]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '八角饮水池',
  nameZh: '八角饮水池',
  nameEn: 'Octagonal Bluestone Drinking Basin',
  lore: '城镇广场中央砌筑的阶梯八角青石饮水池，池沿斜切倒角并嵌铜箍，池心立凹槽青铜四面狮首吐水柱，池边铁链系有红铜汲水饮杯，底部配青苔鹅卵石排水石台。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: facadePlan.grade,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(112 * VOXEL_SIZE),
  footprintD: r3(112 * VOXEL_SIZE),
  totalHeightM: r3(88 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['furnishing', 'urban', 'water_basin', 'fountain', 'bluestone', 'water_feature']),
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

const sampleCol = (c, x, y, z) => (typeof c === 'function' ? c(x, y, z) : c);

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Regular octagon distance metric
function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function addLionMaskSpout(g, dirX, dirZ, P) {
  // Sculpted golden-bronze lion mask mounted on the central fluted bronze pillar at y = 52..63
  const baseX = CX + dirX * 8;
  const baseZ = CZ + dirZ * 8;
  const perpX = dirZ !== 0 ? 1 : 0;
  const perpZ = dirX !== 0 ? 1 : 0;

  // Sculpted mane halo plate (7 voxels wide x 10 voxels tall)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let u = -4; u <= 4; u += 1) {
      const dist = Math.hypot(u / 4.2, dy / 5.2);
      if (dist > 1.0) continue;
      const x = baseX + perpX * u;
      const z = baseZ + perpZ * u;
      const y = 57 + dy;
      const col = dist > 0.72 ? P.bronzeBright : P.bronzeMid;
      g.set(x, y, z, sampleCol(col, x, y, z), 'forged_metal');
      if (dist < 0.78) {
        g.set(x + dirX, y, z + dirZ, sampleCol(dy > 1 ? P.bronzeBright : P.bronzeMid, x + dirX, y, z + dirZ), 'forged_metal');
      }
    }
  }
  // Projecting lion brow, cheeks & eyes
  for (const s of [-2, 2]) {
    g.set(baseX + dirX * 2 + perpX * s, 59, baseZ + dirZ * 2 + perpZ * s, sampleCol(P.bronzeGold, baseX + dirX * 2 + perpX * s, 59, baseZ + dirZ * 2 + perpZ * s), 'forged_metal');
  }
  // Open spout mouth nozzle projecting 4 voxels outward at y = 55..56
  for (let d = 1; d <= 4; d += 1) {
    const sx = baseX + dirX * d;
    const sz = baseZ + dirZ * d;
    clampBox(g, sx - perpX, 55, sz - perpZ, sx + perpX, 56, sz + perpZ, P.bronzeGold, 'forged_metal');
  }
  // Dark recessed spout bore at tip
  g.set(baseX + dirX * 4, 55, baseZ + dirZ * 4, sampleCol(P.ironDark, baseX + dirX * 4, 55, baseZ + dirZ * 4), 'forged_metal');
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    curbDark: paint('ashlar', 0x454c52),
    cobbleMid: paint('ashlar', 0x5d656d),
    cobbleLight: paint('ashlar', 0x777f87),
    bluestoneDeep: paint('ashlar', 0x3b444c),
    bluestoneDark: paint('ashlar', 0x525e68),
    bluestoneBody: paint('ashlar', 0x6b7884),
    bluestoneTrim: paint('ashlar', 0x8694a0),
    bluestoneCap: paint('ashlar', 0xa4b1bc),
    bluestoneHighlight: paint('ashlar', 0xbac5ce),
    wetFloorA: paint('ashlar', 0x3f4950),
    wetFloorB: paint('ashlar', 0x4e5961),
    mossDark: 0x3f663c,
    mossMid: 0x557d4a,
    mossLight: 0x6c9459,
    bronzeDark: paint('metal', 0x6e5129),
    bronzeMid: paint('metal', 0x9c7438),
    bronzeBright: paint('metal', 0xc29548),
    bronzeGold: paint('metal', 0xdcb35c),
    patinaTeal: 0x4b877d,
    copperDark: paint('metal', 0x914f2d),
    copperBright: paint('metal', 0xd17c47),
    ironDark: 0x30363d,
  };

  // =========================================================================
  // 1. GROUNDED MOSSY OCTAGONAL COBBLE CURB BASE & PLINTH (y = 0..8)
  // =========================================================================
  // Full grounded octagonal base from y = 0 (occupied x = 2..113, z = 2..113 -> span 112x112)
  for (let z = 2; z <= 113; z += 1) {
    for (let x = 2; x <= 113; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const od = octDist(dx, dz);
      if (od > 55.5) continue;

      // Grounded curb apron (y = 0..3)
      const isGutter = od >= 47.5 && od <= 50.0;
      const topY = isGutter ? 2 : 3;
      const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      const mossy = od > 46 && (x * 7 + z * 13) % 11 < 3;
      for (let y = 0; y <= topY; y += 1) {
        let col = y === 0 ? P.curbDark : tile ? P.cobbleMid : P.cobbleLight;
        if (y === topY && isGutter) col = P.bluestoneDeep;
        else if (y === topY && mossy) col = (x + z) % 2 === 0 ? P.mossDark : P.mossLight;
        g.set(x, y, z, sampleCol(col, x, y, z), 1);
      }

      // Stepped octagonal stone plinth (y = 4..8, octDist <= 46)
      if (od <= 46.0) {
        const plinthTop = od <= 44.0 ? 8 : 6;
        for (let y = 4; y <= plinthTop; y += 1) {
          let col = y === 8 ? P.bluestoneTrim : y >= 6 ? P.bluestoneDark : P.curbDark;
          if (y === plinthTop && od > 43.2 && (x * 5 + z * 11) % 7 === 0) col = P.mossMid;
          g.set(x, y, z, sampleCol(col, x, y, z), 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. OCTAGONAL BLUESTONE BASIN WALLS, BEVELED COPING & HOLLOW CAVITY (y = 9..36)
  // =========================================================================
  for (let z = 12; z <= 104; z += 1) {
    for (let x = 12; x <= 104; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const od = octDist(dx, dz);
      if (od > 45.2) continue;

      // Watertight dark wet bluestone basin floor at y = 9 (inside octDist <= 42)
      if (od <= 42.0) {
        const checker = (Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0;
        g.set(x, FLOOR_V, z, sampleCol(checker ? P.wetFloorA : P.wetFloorB, x, FLOOR_V, z), 1);
      }

      // Basin exterior wall & beveled coping ring (leaving inner cavity od <= 34.0 completely hollow!)
      if (od > 34.0) {
        for (let y = 10; y <= RIM_V; y += 1) {
          let maxR = 42.0;
          let minR = 34.0;
          if (y >= 31 && y <= 32) {
            maxR = 43.8;
          } else if (y >= 33 && y <= 34) {
            maxR = 45.0;
            minR = 33.2;
          } else if (y >= 35) {
            // Beveled inner & outer coping crest
            maxR = 43.6;
            minR = 34.6;
          } else if (y >= 14 && y <= 26) {
            // Recessed decorative relief panels on the flat centers of all 8 octagonal faces
            const angle = Math.atan2(dz, dx);
            const sector = Math.abs((((angle / (Math.PI / 4)) + 8.5) % 1) - 0.5);
            if (sector < 0.30) maxR = 40.5;
          }
          if (od <= maxR && od >= minR) {
            let col = P.bluestoneBody;
            if (y >= 35) col = P.bluestoneHighlight;
            else if (y >= 31) col = P.bluestoneCap;
            else if (y <= 12) col = P.bluestoneDark;
            else if (od <= 35.2) col = P.bluestoneDeep;
            else if (y === 13 || y === 27) col = P.bluestoneTrim;
            else if (y === 20 && od > 40.2) col = P.bluestoneTrim;
            g.set(x, y, z, sampleCol(col, x, y, z), 1);
          }
        }
      }
    }
  }

  // Carved bronze corner reinforcement clamps at the 8 octagonal basin corners (y = 14..28)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i + 0.5) * (Math.PI / 4);
    const vx = Math.round(CX + Math.cos(ang) * 44.5);
    const vz = Math.round(CZ + Math.sin(ang) * 44.5);
    clampBox(g, vx - 1, 14, vz - 1, vx + 1, 16, vz + 1, P.bronzeMid, 'forged_metal');
    clampBox(g, vx - 1, 26, vz - 1, vx + 1, 28, vz + 1, P.bronzeMid, 'forged_metal');
    clampBox(g, vx - 1, 32, vz - 1, vx + 1, 34, vz + 1, P.bronzeBright, 'forged_metal');
  }

  // Carved brass overflow drain spout notch on the south coping rim (x = 56..60, z = 92..101, y = 31..33)
  g.clearBox(56, 31, 92, 60, 34, 102);
  clampBox(g, 56, 30, 92, 60, 31, 102, P.bronzeMid, 'forged_metal');
  clampBox(g, 56, 31, 98, 56, 33, 102, P.bronzeBright, 'forged_metal');
  clampBox(g, 60, 31, 98, 60, 33, 102, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 3. CENTRAL FLUTED BRONZE SPOUT PILLAR & 4 LION-MASK SPOUTS (y = 9..87)
  // =========================================================================
  // Stepped octagonal bluestone central pedestal rising from basin floor (y = 10..29)
  for (let y = 10; y <= 29; y += 1) {
    const r = y <= 14 ? 12.0 : y <= 25 ? 10.0 : 11.2;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= r) {
          const col = y >= 27 ? P.bluestoneCap : y <= 14 ? P.bluestoneDark : P.bluestoneBody;
          g.set(CX + dx, y, CZ + dz, sampleCol(col, CX + dx, y, CZ + dz), 1);
        }
      }
    }
  }

  // Fluted bronze column shaft with patinated verdigris flutes & torus rings (y = 30..68)
  for (let y = 30; y <= 68; y += 1) {
    const isRing = y === 30 || y === 31 || y === 42 || y === 50 || y === 66 || y === 67;
    const baseR = isRing ? 9.2 : 7.8;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > baseR) continue;
        // Fluted vertical channels around the bronze column shaft
        const ang = Math.atan2(dz, dx);
        const flute = !isRing && dist > 6.6 && Math.cos(ang * 12) < -0.25;
        if (flute) continue;
        let col = isRing ? P.bronzeBright : P.bronzeMid;
        if (!isRing && dist > 6.4 && Math.cos(ang * 12) < 0.05) col = P.patinaTeal;
        if (y === 31 || y === 67) col = P.bronzeGold;
        g.set(CX + dx, y, CZ + dz, sampleCol(col, CX + dx, y, CZ + dz), 'forged_metal');
      }
    }
  }

  // Four cardinal sculpted lion-mask spouts (North, South, East, West)
  addLionMaskSpout(g, 0, 1, P);
  addLionMaskSpout(g, 0, -1, P);
  addLionMaskSpout(g, 1, 0, P);
  addLionMaskSpout(g, -1, 0, P);

  // Flared bronze capital tray & sculpted lotus/pinecone finial spire (y = 69..87)
  for (let y = 69; y <= 87; y += 1) {
    let r = 0;
    let col = P.bronzeBright;
    if (y <= 71) {
      r = 10.5 + (y - 69) * 0.8;
      col = y === 71 ? P.bronzeGold : P.bronzeMid;
    } else if (y === 72) {
      r = 10.0;
      col = P.patinaTeal;
    } else if (y <= 75) {
      r = 6.5 - (y - 73) * 0.8;
      col = P.bronzeDark;
    } else if (y <= 82) {
      // Sculpted lotus/acorn bulb swelling then tapering
      const t = (y - 76) / 6;
      r = 3.2 + Math.sin(t * Math.PI) * 3.8;
      col = y % 2 === 0 ? P.bronzeGold : P.bronzeBright;
    } else {
      // Spire tip reaching y = 87 (occupied height = 88 voxels)
      r = Math.max(0.8, 2.8 - (y - 83) * 0.55);
      col = P.bronzeGold;
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(CX + dx, y, CZ + dz, sampleCol(col, CX + dx, y, CZ + dz), 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 4. CHAINED BURNISHED-COPPER DRINKING DIPPER CUP ON SOUTHEAST COPING LEDGE
  // =========================================================================
  // Hollow copper drinking cup resting at (x = 85, z = 85, y = 36..43)
  const cupX = 85;
  const cupZ = 85;
  for (let y = 36; y <= 42; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= 3.3 && (y === 36 || dist >= 2.1)) {
          g.set(cupX + dx, y, cupZ + dz, sampleCol(y === 42 ? P.copperBright : P.copperDark, cupX + dx, y, cupZ + dz), 'forged_metal');
        }
      }
    }
  }
  // Curved copper cup handle pointing toward the basin rim
  strand(g, [[cupX - 3, 41, cupZ - 2], [cupX - 6, 42, cupZ - 5], [cupX - 8, 40, cupZ - 6]], 0xd17c47, 0, 'forged_metal');
  // Bronze bolt ring mounted on the adjacent coping stone & draped iron security chain
  clampBox(g, 74, 36, 92, 76, 38, 94, P.bronzeGold, 'forged_metal');
  strand(
    g,
    [
      [cupX - 8, 40, cupZ - 6],
      [79, 37, 83],
      [76, 36, 87],
      [75, 37, 92],
    ],
    P.ironDark,
    0,
    'forged_metal'
  );

  // Re-assert clean open air inside all 4 registered waterCavities
  for (const cav of WATER_CAVITIES) {
    const b = cav.boundsVoxels;
    g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);
  }

  return finish(entryId, __w25bTagGrid(g, __W25B_RULES), ctx, {
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  spec,
  fluidContainers,
  fluidSources,
  build,
});


function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('foliage', (r,g,b,h,s,v) => h >= 72 && h <= 145 && s > 0.22 && v < 0.65),
        __w25bRule('glaze', (r,g,b,h,s,v) => h >= 145 && h <= 190 && s > 0.22),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 32 && h <= 58 && s > 0.36 && v > 0.42),
        __w25bRule('timber', (r,g,b,h,s,v) => h >= 14 && h <= 40 && s > 0.24 && v < 0.62),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.14 && v < 0.48),
      ]; rules.fallback = 'ashlar'; return rules;
    })();
