/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/wt_02_dual_level_sluice_lock.js
 * Phase 1 Procedural Water Features Mastercraft puzzle prop module for WT-02 Seat 3:
 * `c11_trp_dual_level_sluice_lock` (高低水连通闸 / Dual Water Level Sluice Lock).
 *
 * Dungeon stepped dual-tier stone hydraulic sluice lock chamber:
 * - Grounded at y = 0 on mossy dungeon flagstone aprons with stepped inspection walkways
 *   flanking north and south lock walls.
 * - Upper west intake lock basin and lower east discharge lock basin carved as clean recessed
 *   dry-stone cavities (zero baked flat water voxels!), separated by a heavy stone divider dam
 *   and a bronze-bound vertical sluice gate.
 * - Overhead iron-and-stone sluice winch gantry featuring a brass spoked handwheel, rack-and-
 *   pinion lifting shaft, twin iron haul chains, and a carved equalizer culvert port.
 * - Clean recessed dual dry-stone cavities recorded in `spec.waterBasin` and
 *   `interiorMeta.waterCavities`, paired with runtime procedural `waterFeatures` (upper & lower
 *   pool surfaces + equalizer cascade) and `kineticMetadata`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_dual_level_sluice_lock';
const CANONICAL_MATERIALS = Object.freeze(['stone', 'timber', 'forged_metal', 'brass']);

const VOXEL_SIZE = 0.008; // 0.008m (<= 0.008m V3 small_props_culinary_relics standard)
const DIM_X = 132; // 1.056m
const DIM_Y = 92; // 0.736m
const DIM_Z = 100; // 0.800m

const CX = 66;
const CZ = 50;

const UP_FLOOR_V = 28;
const UP_RIM_V = 46;
const UP_WATER_V = 42.5;

const LOW_FLOOR_V = 8;
const LOW_RIM_V = 26;
const LOW_WATER_V = 22.5;

export const facadePlan = Object.freeze({
  a: 8,
  b: 123,
  c: 8,
  d: 91,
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

const WATER_CAVITIES = Object.freeze([
  Object.freeze({
    id: 'upper_intake_lock_basin',
    kind: 'sluice_lock_upper_basin',
    floorY: r4(UP_FLOOR_V * VOXEL_SIZE),
    bedY: r4(UP_FLOOR_V * VOXEL_SIZE),
    rimY: r4(UP_RIM_V * VOXEL_SIZE),
    lipY: r4(UP_RIM_V * VOXEL_SIZE),
    waterY: r4(UP_WATER_V * VOXEL_SIZE),
    surfaceY: r4(UP_WATER_V * VOXEL_SIZE),
    freeboard: r4((UP_RIM_V - UP_WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 14, y0: UP_FLOOR_V + 1, z0: 20, x1: 58, y1: UP_RIM_V, z1: 80 }),
    min: localNominal(14, UP_FLOOR_V + 1, 20),
    max: localNominal(59, UP_RIM_V, 81),
    liveShaderWater: true,
  }),
  Object.freeze({
    id: 'lower_discharge_lock_basin',
    kind: 'sluice_lock_lower_basin',
    floorY: r4(LOW_FLOOR_V * VOXEL_SIZE),
    bedY: r4(LOW_FLOOR_V * VOXEL_SIZE),
    rimY: r4(LOW_RIM_V * VOXEL_SIZE),
    lipY: r4(LOW_RIM_V * VOXEL_SIZE),
    waterY: r4(LOW_WATER_V * VOXEL_SIZE),
    surfaceY: r4(LOW_WATER_V * VOXEL_SIZE),
    freeboard: r4((LOW_RIM_V - LOW_WATER_V) * VOXEL_SIZE),
    boundsVoxels: Object.freeze({ x0: 72, y0: LOW_FLOOR_V + 1, z0: 20, x1: 116, y1: LOW_RIM_V, z1: 80 }),
    min: localNominal(72, LOW_FLOOR_V + 1, 20),
    max: localNominal(117, LOW_RIM_V, 81),
    liveShaderWater: true,
  }),
]);

const WATER_BASIN = Object.freeze({
  id: 'dual_level_sluice_lock_basin',
  kind: 'dual_tier_sluice_lock',
  floorY: r4(LOW_FLOOR_V * VOXEL_SIZE),
  rimY: r4(UP_RIM_V * VOXEL_SIZE),
  waterY: r4(LOW_WATER_V * VOXEL_SIZE),
  freeboard: r4((LOW_RIM_V - LOW_WATER_V) * VOXEL_SIZE),
  outlet: localNominal(124, 21, CZ),
  cavities: WATER_CAVITIES,
  liveShaderWater: true,
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'vertical_bronze_sluice_gate',
    role: 'sluice_gate_leaf',
    motion: 'linear_vertical',
    axis: Object.freeze([0, 1, 0]),
    travelMeters: r4(18 * VOXEL_SIZE),
    pivotLocal: localNominal(65, 36, CZ),
  }),
  Object.freeze({
    id: 'brass_winch_handwheel',
    role: 'winch_wheel',
    motion: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivotLocal: localNominal(65, 76, 84),
  }),
  Object.freeze({
    id: 'equalizer_culvert_valve',
    role: 'pressure_equalizer_port',
    motion: 'flow_coupler',
    axis: Object.freeze([1, 0, 0]),
    pivotLocal: localNominal(65, 33, CZ),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
});

export const spec = Object.freeze({
  id: entryId,
  name: '高低水连通闸',
  nameZh: '高低水连通闸',
  nameEn: 'Dual Water Level Sluice Lock',
  lore: '深井地城水利机关所砌阶梯双层连通石闸，西侧高位进水池与东侧低位泄水池以青铜包边竖闸隔开，闸顶架设黄铜手轮绞盘与铁链齿条，闸底开凿平衡暗涵孔，池沿铺设青苔石板。',
  category: 'prop',
  archetype: 'LabyrinthInhabitedStructureBase',
  baseClass: 'LabyrinthInhabitedStructureBase',
  grade: facadePlan.grade,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(128 * VOXEL_SIZE),
  footprintD: r3(96 * VOXEL_SIZE),
  totalHeightM: r3(88 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  tags: Object.freeze(['labyrinth', 'prop', 'puzzle', 'sluice_lock', 'hydraulic', 'water_feature']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 50,
    rimHeightM: 0.368,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.416, 0.064, -0.24]),
      max: Object.freeze([0.4, 0.368, 0.24]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sluice_gate_wheel_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.008, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.008, y: 0.608, z: 0.312 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.008, y: 0, z: 0.74 }) }),
  }),
  Object.freeze({
    id: 'sluice_lock_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.368, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sluice_gate_control',
      kind: 'control',
      socket: 'sluice_gate_wheel_socket',
      at: Object.freeze([-0.008, 0.608, 0.312]),
    }),
    Object.freeze({
      id: 'lock_chamber_water',
      kind: 'water',
      socket: 'sluice_lock_water_socket',
      at: Object.freeze([-0.24, 0.368, 0]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'upper_intake_lock_basin_source',
    kind: 'channel_inlet',
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 0,
      y: 0.618,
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

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: CANONICAL_MATERIALS });

  const P = {
    flagDark: 0x3f454c,
    flagMid: 0x575f67,
    flagLight: 0x707982,
    stoneDeep: 0x353c42,
    stoneDark: 0x4b535b,
    stoneBody: 0x646e77,
    stoneTrim: 0x808b94,
    stoneCap: 0x9aa5ae,
    wetFloorA: 0x3a434a,
    wetFloorB: 0x48525a,
    mossDark: 0x3c633a,
    mossMid: 0x517a48,
    mossLight: 0x699157,
    timberDark: 0x4b3525,
    timberOak: 0x6f4f35,
    ironDark: 0x2f353c,
    ironMid: 0x464e57,
    bronzeDark: 0x7a592b,
    bronzeMid: 0xa67c3c,
    brassBright: 0xcda14e,
    brassGold: 0xe3ba62,
    patina: 0x498278,
  };

  // =========================================================================
  // 1. GROUNDED MOSSY DUNGEON FLAGSTONE APRON & DUAL-TIER LOCK BODY (y = 0..46)
  // =========================================================================
  // Grounded stone slab from y = 0 (occupied x = 2..129 -> 128, z = 2..97 -> 96)
  clampBox(g, 2, 0, 2, 129, 3, 97, P.flagDark);
  // Checkered dungeon flagstones along outer walkways
  for (let z = 4; z <= 92; z += 12) {
    for (let x = 4; x <= 122; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2) === 0;
      clampBox(g, x, 4, z, Math.min(127, x + 10), 4, Math.min(95, z + 10), alt ? P.flagMid : P.flagLight);
    }
  }
  // Moss patches tucked into flagstone seams
  for (const [mx, mz] of [
    [10, 8],
    [42, 6],
    [88, 7],
    [118, 10],
    [14, 90],
    [52, 92],
    [96, 91],
    [120, 88],
  ]) {
    clampBox(g, mx, 4, mz, mx + 5, 5, mz + 4, P.mossDark);
    clampBox(g, mx + 1, 5, mz + 1, mx + 3, 5, mz + 3, P.mossLight);
  }

  // --- UPPER WEST INTAKE LOCK CHAMBER (x = 8..64, z = 12..88, y = 4..46) ---
  clampBox(g, 8, 4, 12, 64, UP_RIM_V - 2, 88, P.stoneBody);
  // Stepped exterior buttress pilasters along upper basin walls
  for (const bx of [14, 36, 56]) {
    clampBox(g, bx - 3, 4, 9, bx + 3, 28, 12, P.stoneDark);
    clampBox(g, bx - 2, 29, 10, bx + 2, 43, 12, P.stoneTrim);
    clampBox(g, bx - 3, 4, 88, bx + 3, 28, 91, P.stoneDark);
    clampBox(g, bx - 2, 29, 88, bx + 2, 43, 90, P.stoneTrim);
  }
  // Molded upper coping stones (y = 45..46)
  clampBox(g, 6, UP_RIM_V - 1, 10, 66, UP_RIM_V, 90, P.stoneCap);
  // Carve deep hollow Upper Intake Basin cavity (x = 14..58, z = 20..80, y = 29..46)
  g.clearBox(14, UP_FLOOR_V + 1, 20, 58, UP_RIM_V + 4, 80);
  // Wet stone mosaic basin floor at y = 28
  clampBox(g, 14, UP_FLOOR_V, 20, 58, UP_FLOOR_V, 80, P.wetFloorA);
  for (let z = 24; z <= 76; z += 12) {
    clampBox(g, 16, UP_FLOOR_V, z, 56, UP_FLOOR_V, z + 5, P.wetFloorB);
  }
  // West intake feeder channel notch (x = 4..14, z = 42..58, y = 41..46)
  g.clearBox(4, 41, 42, 15, UP_RIM_V + 2, 58);
  clampBox(g, 4, 39, 41, 14, 40, 59, P.stoneDeep);
  clampBox(g, 6, 41, 41, 14, 46, 42, P.bronzeMid, 'forged_metal');
  clampBox(g, 6, 41, 58, 14, 46, 59, P.bronzeMid, 'forged_metal');

  // --- LOWER EAST DISCHARGE LOCK CHAMBER (x = 65..122, z = 12..88, y = 4..26) ---
  clampBox(g, 65, 4, 12, 122, LOW_RIM_V - 2, 88, P.stoneBody);
  // Stepped exterior pilasters on lower basin walls
  for (const bx of [76, 98, 116]) {
    clampBox(g, bx - 3, 4, 9, bx + 3, 23, 12, P.stoneDark);
    clampBox(g, bx - 3, 4, 88, bx + 3, 23, 91, P.stoneDark);
  }
  // Molded lower coping stones (y = 25..26)
  clampBox(g, 65, LOW_RIM_V - 1, 10, 124, LOW_RIM_V, 90, P.stoneCap);
  // Carve deep hollow Lower Discharge Basin cavity (x = 72..116, z = 20..80, y = 9..26)
  g.clearBox(72, LOW_FLOOR_V + 1, 20, 116, LOW_RIM_V + 4, 80);
  // Wet stone mosaic lower basin floor at y = 8
  clampBox(g, 72, LOW_FLOOR_V, 20, 116, LOW_FLOOR_V, 80, P.wetFloorA);
  for (let z = 24; z <= 76; z += 12) {
    clampBox(g, 74, LOW_FLOOR_V, z, 114, LOW_FLOOR_V, z + 5, P.wetFloorB);
  }
  // East discharge spillway outlet notch (x = 116..126, z = 42..58, y = 21..26)
  g.clearBox(115, 21, 42, 126, LOW_RIM_V + 2, 58);
  clampBox(g, 116, 19, 41, 126, 20, 59, P.stoneDeep);
  clampBox(g, 116, 21, 41, 125, 25, 42, P.bronzeMid, 'forged_metal');
  clampBox(g, 116, 21, 58, 125, 25, 59, P.bronzeMid, 'forged_metal');

  // Stepped stone stair linking lower east walkway to upper west inspection deck (north & south flanks)
  for (let s = 0; s < 5; s += 1) {
    const sx0 = 66 + s * 4;
    const sy = 42 - s * 4;
    clampBox(g, sx0, 4, 10, sx0 + 3, sy, 18, P.stoneTrim);
    clampBox(g, sx0, 4, 82, sx0 + 3, sy, 90, P.stoneTrim);
  }

  // =========================================================================
  // 2. DIVIDER DAM, EQUALIZER CULVERT PORT & BRONZE-BOUND VERTICAL SLUICE GATE
  // =========================================================================
  // Heavy stone divider dam wall between Upper and Lower basins (x = 59..71, z = 12..88, y = 4..46)
  clampBox(g, 59, 4, 12, 71, UP_RIM_V, 88, P.stoneDark);
  clampBox(g, 58, UP_RIM_V - 1, 10, 72, UP_RIM_V, 90, P.stoneCap);

  // Carve central sluiceway throat & arched equalizer culvert port (z = 36..64, y = 28..46)
  g.clearBox(59, UP_FLOOR_V + 1, 36, 71, UP_RIM_V + 2, 64);
  // Carved equalizer culvert floor sill at y = 28 with bronze guide channels on north/south cheeks
  clampBox(g, 59, UP_FLOOR_V - 2, 36, 71, UP_FLOOR_V, 64, P.stoneDeep);
  clampBox(g, 62, UP_FLOOR_V, 34, 68, 66, 36, P.bronzeDark, 'forged_metal');
  clampBox(g, 62, UP_FLOOR_V, 64, 68, 66, 66, P.bronzeDark, 'forged_metal');

  // Bronze-bound hardwood vertical sluice gate leaf seated in the guide slot (x = 63..67, z = 37..63, y = 36..58)
  // Raised 8 voxels above sill so the carved equalizer culvert port (y = 29..35) stays open for the cascade!
  clampBox(g, 64, 36, 37, 66, 57, 63, P.timberOak);
  // Horizontal bronze reinforcement bands & forged iron studs across the sluice gate
  for (const by of [36, 44, 52, 57]) {
    clampBox(g, 63, by, 36, 67, by + 1, 64, P.bronzeMid, 'forged_metal');
  }
  // Vertical bronze edge stiles & central rack-bar mount
  clampBox(g, 63, 36, 36, 67, 58, 38, P.brassBright, 'forged_metal');
  clampBox(g, 63, 36, 62, 67, 58, 64, P.brassBright, 'forged_metal');
  clampBox(g, 63, 38, 49, 67, 58, 51, P.bronzeMid, 'forged_metal');
  // Patinated verdigris waterline weathering along lower gate band
  clampBox(g, 63, 37, 39, 67, 38, 61, P.patina);

  // =========================================================================
  // 3. OVERHEAD SLUICE WINCH GANTRY, RACK BAR, CHAINS & BRASS HANDWHEEL (y = 46..87)
  // =========================================================================
  // Twin monumental stone-and-iron gantry piers rising at (x = 60..70, z = 14..24 and z = 76..86)
  for (const [gz0, gz1] of [
    [14, 24],
    [76, 86],
  ]) {
    clampBox(g, 60, UP_RIM_V + 1, gz0, 70, 76, gz1, P.stoneBody);
    clampBox(g, 59, UP_RIM_V + 1, gz0 - 1, 71, 49, gz1 + 1, P.stoneCap);
    clampBox(g, 59, 62, gz0 - 1, 71, 64, gz1 + 1, P.stoneTrim);
    clampBox(g, 59, 75, gz0 - 1, 71, 78, gz1 + 1, P.stoneCap);
    // Forged iron bearing housings atop the piers
    clampBox(g, 61, 79, gz0 + 2, 69, 83, gz1 - 2, P.ironDark, 'forged_metal');
  }

  // Overhead double iron winch cross-beam spanning across the lock (y = 75..81, z = 20..80)
  clampBox(g, 61, 75, 22, 69, 80, 78, P.ironDark, 'forged_metal');
  clampBox(g, 62, 81, 24, 68, 82, 76, P.bronzeMid, 'forged_metal');
  // Central bronze gear-box housing atop the gantry (reaching y = 87 -> occupied height = 88 voxels)
  clampBox(g, 60, 74, 44, 70, 84, 56, P.bronzeDark, 'forged_metal');
  clampBox(g, 61, 85, 46, 69, 86, 54, P.brassBright, 'forged_metal');
  clampBox(g, 63, 87, 48, 67, 87, 52, P.brassGold, 'forged_metal');

  // Vertical toothed iron rack-and-pinion lifting bar connecting gate leaf (y = 58) up through gear-box (y = 87)
  clampBox(g, 64, 58, 49, 66, 87, 51, P.ironMid, 'forged_metal');
  for (let ty = 60; ty <= 73; ty += 3) {
    clampBox(g, 67, ty, 49, 68, ty + 1, 51, P.brassGold, 'forged_metal');
  }
  // Twin forged-iron haul chains connecting gate flanks (z = 40 and z = 60) up to overhead winch drum
  for (const cz of [40, 60]) {
    clampBox(g, 64, 58, cz, 66, 75, cz + 1, P.ironDark, 'forged_metal');
    clampBox(g, 63, 73, cz - 1, 67, 77, cz + 2, P.bronzeMid, 'forged_metal');
  }

  // Horizontal bronze axle shaft running through the gantry to the south brass handwheel (z = 76..90, y = 76)
  clampBox(g, 64, 75, 20, 66, 77, 90, P.brassBright, 'forged_metal');
  // Sculpted spoked brass winch handwheel mounted on the south face (x = 65, y = 76, z = 88..90, R = 9)
  const wCX = 65;
  const wCY = 76;
  const wZ = 89;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= 7.2 && dist <= 9.2) {
        clampBox(g, wCX + dx, wCY + dy, wZ - 1, wCX + dx, wCY + dy, wZ + 1, P.brassGold, 'forged_metal');
      } else if (dist <= 2.4) {
        clampBox(g, wCX + dx, wCY + dy, wZ - 1, wCX + dx, wCY + dy, wZ + 1, P.bronzeMid, 'forged_metal');
      } else if (dist < 7.5 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
        g.set(wCX + dx, wCY + dy, wZ, P.brassBright, 'forged_metal');
      }
    }
  }
  // Projecting oak handwheel grip peg
  clampBox(g, wCX + 8, wCY, wZ + 1, wCX + 9, wCY + 1, wZ + 4, P.timberDark);

  // Mossy weathering cushions on upper coping corners
  clampBox(g, 8, UP_RIM_V, 12, 14, UP_RIM_V + 1, 18, P.mossMid);
  clampBox(g, 114, LOW_RIM_V, 82, 122, LOW_RIM_V + 1, 88, P.mossDark);

  // Re-assert clean open air inside both recessed dry-stone lock cavities
  for (const cav of WATER_CAVITIES) {
    const b = cav.boundsVoxels;
    g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);
  }

  // =========================================================================
  // 4. LOCAL WORLD-SPACE MAPPING FOR RUNTIME PROCEDURAL `waterFeatures`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  // 2 horizontal lock pool surfaces (upper & lower) + 1 equalizer culvert cascade curtain
  

  ctx.inspectGrid?.(g, 'root');

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    kineticMetadata,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function build(idOrCtx = {}, maybeCtx) {
  const h = _buildDryRaw(idOrCtx, maybeCtx);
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
  kineticMetadata,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
