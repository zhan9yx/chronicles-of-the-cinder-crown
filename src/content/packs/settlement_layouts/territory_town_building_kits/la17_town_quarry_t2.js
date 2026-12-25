/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_quarry_t2.js
 * Unified Single Gold Version (Batch L2-Arch #34) — Territory Town Quarry & Stonecutting Yard Tier 2:
 * `c7_town_quarry_t2` (采石石匠坊二阶 / Pulley Hoist Stonecutting Yard T2).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `silk`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Fixes ALL 16 legacy 6-arg `g.clear(...)` calls to `g.clearBox(...)`, genuinely hollowing 1F/2F
 *   interiors, arched workshop portal, side doorways, stairwell, west forge firebox + continuous
 *   through-flue chimney, dry quench trough, clerestory monitor vents, and all 18 wall windows!
 * - Replaces legacy `lockRoof()` with explicit semantic slate pitched gable roof & hipped clerestory
 *   monitor roof (cupola posts outside glazing envelope, interior cleared strictly after roof slopes).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded ashlar foundation, East crane
 *   loading yard with forged-iron rails & flatbed cart, West chisel-repair forge with dry closed-shell
 *   stone quench trough (`fluidContainers` + `fluidSources`, ZERO static water voxels).
 * - 4 separable canonical-material kinetic child groups (`crane_jib_boom`, `hoist_winch_drum`,
 *   `workshop_portal_door`, `quarry_wind_pennant`) with exact `ctx.inspectGrid(subGrid, nodeName, voxelOffset)`.
 * - Zero floating/dropped/shifted/declipped cloth (`0.00` vox pin gap on iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, canopy valances tagged `kind: 'awning'`, RGB tint channels `<= 0xf0`).
 * - Reconciled 8-socket union (`la17 + p4s2`), `roomKit`, and frozen 10-field pure-data `frontageSpec`
 *   on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_quarry_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 228;
const DIM_Y = 200;
const DIM_Z = 192;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m

const A = 34;
const B = 154;
const C = 34;
const D = 144;
const MID_X = 94;
const FLOOR2 = 66;
const PLATE = 112;
const RISE = 34;
const RIDGE_Y = PLATE + RISE; // 146

const CRANE_X = 195;
const CRANE_Z = 71;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const JIB_NODE = 'crane_jib_boom';
const WINCH_NODE = 'hoist_winch_drum';
const DOOR_NODE = 'workshop_portal_door';
const PENNANT_NODE = 'quarry_wind_pennant';

// Nominal occupied center: X = 8..216 (cx = 112.5), Z = 28..176 (cz = 102.5), Y = 0..173
const NOMINAL_CX = 112.5;
const NOMINAL_CZ = 102.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell stone chisel-quench & wet-polishing trough (West forge bay, ZERO water voxels)
// Cavity voxel bounds: x = 16..22, y = GRADE+8..GRADE+12 (22..26), z = 106..112
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'quench_polishing_trough',
    kind: 'masonry_quench_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 487,
    spillRimY: toWorldY(GRADE + 12),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'quench_polishing_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX(19.5),
          y: toWorldY(GRADE + 12),
          z: toWorldZ(109.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'quench_polishing_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX(23.5),
          y: toWorldY(GRADE + 18),
          z: toWorldZ(109.5),
        }),
        normal: Object.freeze({ x: -0.7, y: -0.7, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'quench_polishing_trough_source',
    kind: 'spout_inlet',
    containerId: 'quench_polishing_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX(23.5),
      y: toWorldY(GRADE + 18),
      z: toWorldZ(109.5),
    }),
    normal: Object.freeze({ x: -0.7, y: -0.7, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.0625,
  depthM: 9.3125,
  storeyHeightsM: Object.freeze([3.25, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_stonecutting_portal_and_canopy_facade',
      planeCoordM: 4.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.0625,
      flushFace: false,
      cornerType: 'coursed_ashlar_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'stepped_buttress_and_workshop_window_facade',
      planeCoordM: -4.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.0625,
      flushFace: false,
      cornerType: 'coursed_ashlar_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_chisel_smithy_forge_chimney_and_quench_bay',
      planeCoordM: -6.5313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'forge_shed_post',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_stone_hoist_crane_yard_and_rail_track',
      planeCoordM: 6.5313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'crane_loading_apron',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_quarry_main_arch',
      kind: 'main_door',
      side: 'front',
      clearWidthM: 3.0,
      clearHeightM: 2.5,
      localPos: Object.freeze([toWorldX(MID_X), toWorldY(GRADE + 4), toWorldZ(D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.5313, -4.6563]),
    Object.freeze([6.5313, -4.6563]),
    Object.freeze([6.5313, 4.6563]),
    Object.freeze([-6.5313, 4.6563]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'quarry_granite_plinth' }),
    Object.freeze({ zone: 'ground_wall', materialKey: MAT_ASHLAR, surfaceKit: 'coursed_quarry_ashlar' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'lime_plaster_half_timber' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'heavy_quarry_oak' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'blue_slate_shingle_roof' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_crane_jib', kind: 'hoist_crane', side: 'right', localPos: Object.freeze([toWorldX(CRANE_X), toWorldY(144), toWorldZ(CRANE_Z)]) }),
    Object.freeze({ id: 'fix_hoist_winch', kind: 'winch_drum', side: 'right', localPos: Object.freeze([toWorldX(CRANE_X), toWorldY(GRADE + 30), toWorldZ(CRANE_Z - 9)]) }),
    Object.freeze({ id: 'fix_wind_pennant', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(MID_X), toWorldY(RIDGE_Y + 21), toWorldZ(89)]) }),
    Object.freeze({ id: 'fix_quench_trough', kind: 'fluid_container', side: 'left', localPos: Object.freeze([toWorldX(19.5), toWorldY(GRADE + 12), toWorldZ(109.5)]) }),
  ]),
});

function makeSocket(sockId, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sockId,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

// Reconciled 8-socket union (`la17` 2 sockets + `p4s2` 6 sockets)
export const interactionSockets = Object.freeze([
  makeSocket('sock_quarry_main_arch', 'enter_stonecutting_hall', toWorldX(MID_X), 0, toWorldZ(D + 22), toWorldX(MID_X), toWorldY(GRADE + 4), toWorldZ(D), toWorldX(MID_X), 0, toWorldZ(D + 26)),
  makeSocket('sock_quarry_masonry_bench', 'cut_and_dress_ashlar', toWorldX(A + 22), toWorldY(GRADE + 5), toWorldZ(D - 36), toWorldX(A + 22), toWorldY(GRADE + 16), toWorldZ(D - 24), toWorldX(A + 22), toWorldY(GRADE + 5), toWorldZ(D - 40)),
  makeSocket('sock_workshop_portal', 'door', toWorldX(MID_X), 0, toWorldZ(D + 16), toWorldX(MID_X), toWorldY(GRADE + 4), toWorldZ(D), toWorldX(MID_X), 0, toWorldZ(D + 20), DOOR_NODE),
  makeSocket('sock_hoist_winch', 'control', toWorldX(CRANE_X), toWorldY(GRADE + 5), toWorldZ(CRANE_Z - 18), toWorldX(CRANE_X), toWorldY(GRADE + 30), toWorldZ(CRANE_Z - 9), toWorldX(CRANE_X), toWorldY(GRADE + 5), toWorldZ(CRANE_Z - 22), WINCH_NODE),
  makeSocket('sock_quench_trough', 'water', toWorldX(19), toWorldY(GRADE + 5), toWorldZ(118), toWorldX(19), toWorldY(GRADE + 12), toWorldZ(110), toWorldX(19), toWorldY(GRADE + 5), toWorldZ(122)),
  makeSocket('sock_cutting_bench', 'counter', toWorldX(B - 22), toWorldY(GRADE + 5), toWorldZ(D - 36), toWorldX(B - 22), toWorldY(GRADE + 15), toWorldZ(D - 22), toWorldX(B - 22), toWorldY(GRADE + 5), toWorldZ(D - 40)),
  makeSocket('sock_drafting_stool', 'seat', toWorldX(MID_X), toWorldY(FLOOR2 + 4), toWorldZ(104), toWorldX(MID_X), toWorldY(FLOOR2 + 12), toWorldZ(92), toWorldX(MID_X), toWorldY(FLOOR2 + 4), toWorldZ(108)),
  makeSocket('sock_chisel_forge', 'light', toWorldX(21), toWorldY(GRADE + 5), toWorldZ(86), toWorldX(21), toWorldY(GRADE + 16), toWorldZ(77), toWorldX(21), toWorldY(GRADE + 5), toWorldZ(90)),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([13.0625, 9.3125]),
  heightM: 10.875,
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: JIB_NODE,
    node: JIB_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(CRANE_X + 0.5), toWorldY(138), toWorldZ(CRANE_Z + 0.5)]),
    amplitude: 0.32,
    speed: 0.35,
    phase: 0.0,
  }),
  Object.freeze({
    id: WINCH_NODE,
    node: WINCH_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(CRANE_X + 0.5), toWorldY(GRADE + 30), toWorldZ(CRANE_Z - 9)]),
    amplitude: 3.14,
    speed: 1.2,
  }),
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(MID_X - 23), toWorldY(GRADE + 5), toWorldZ(D - 2)]),
    amplitude: 1.4,
    speed: 1.1,
  }),
  Object.freeze({
    id: PENNANT_NODE,
    node: PENNANT_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(MID_X + 0.5), toWorldY(RIDGE_Y + 21), toWorldZ(89.5)]),
    speed: 0.45,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_main_door',
      kind: 'door',
      socket: 'sock_quarry_main_arch',
      at: Object.freeze([toWorldX(MID_X), toWorldY(GRADE + 4), toWorldZ(D)]),
    }),
    Object.freeze({
      id: 'quarry_masonry_station',
      kind: 'station',
      domain: 'masonry',
      socket: 'sock_quarry_masonry_bench',
      at: Object.freeze([toWorldX(A + 22), toWorldY(GRADE + 16), toWorldZ(D - 24)]),
    }),
    Object.freeze({
      id: 'port_workshop_door',
      kind: 'door',
      socket: 'sock_workshop_portal',
      node: DOOR_NODE,
      at: Object.freeze([toWorldX(MID_X), toWorldY(GRADE + 16), toWorldZ(D)]),
    }),
    Object.freeze({
      id: 'port_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_winch',
      node: WINCH_NODE,
      at: Object.freeze([toWorldX(CRANE_X), toWorldY(GRADE + 30), toWorldZ(CRANE_Z - 9)]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toWorldX(19.5), toWorldY(GRADE + 12), toWorldZ(109.5)]),
    }),
    Object.freeze({
      id: 'port_cutting_counter',
      kind: 'counter',
      socket: 'sock_cutting_bench',
      at: Object.freeze([toWorldX(B - 22), toWorldY(GRADE + 15), toWorldZ(D - 22)]),
    }),
    Object.freeze({
      id: 'port_drafting_seat',
      kind: 'seat',
      socket: 'sock_drafting_stool',
      at: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR2 + 12), toWorldZ(92)]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_chisel_forge',
      at: Object.freeze([toWorldX(21), toWorldY(GRADE + 16), toWorldZ(77)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  buildingRole: 'territory_quarry_t2',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 711,
  name: '采石石匠坊二阶',
  nameEn: 'Pulley Hoist Stonecutting Yard',
  lore: '阶梯条石基座与重型扶壁加固的双层精雕切石工坊，东翼矗立大型旋转重木吊石起重塔架配绞盘滑轮与铁轨平车，西翼附设铁匠修凿锻炉与贯穿净烟道石囱，正门宽敞石拱配遮雨装车台，四名石匠可高效切割城墙条石并制图打磨。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_quarry_t2',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: r4(ORIGIN_Y),
  doorClearWidthM: 3.0,
  tags: Object.freeze(['territory_kit', 'stone_quarry', 'tier_2', 'pulley_hoist', 'production']),
  kit: Object.freeze({
    upgradeLineId: 'stone_quarry',
    tier: 2,
    maxTier: 3,
    prerequisiteId: 'c7_town_quarry_t1',
    buildCostGp: 250,
    timberUnits: 44,
    stoneUnits: 42,
    ironUnits: 16,
    residentBeds: 2,
    jobSlots: 4,
    jobRoleTag: 'quarry_mason',
    defenseRating: 15,
  }),
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([3.25, 2.875]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 2.5 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 24,
    doorH: 40,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stonecutting_hall_1f',
      name: '一层精雕切石主厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -5.0, maxX: 2.5, minY: 0.25, maxY: 3.25, minZ: -3.875, maxZ: 3.0 }),
      features: Object.freeze(['重木切石锯架', '精凿条石作业台', '通向西翼修凿锻炉侧门', '通向东翼吊石装车台侧门']),
    }),
    Object.freeze({
      id: 'chisel_forge_bay_1f',
      name: '西翼铁匠修凿锻炉间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -6.625, maxX: -5.0, minY: 0.25, maxY: 3.25, minZ: -2.625, maxZ: 1.375 }),
      features: Object.freeze(['石砌贯通烟道锻炉', '橡木砧墩与铁砧', '石匠凿具淬火石槽']),
    }),
    Object.freeze({
      id: 'mason_drafting_loft_2f',
      name: '二层石匠制图与打磨阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -5.0, maxX: 2.5, minY: 3.5, maxY: 6.125, minZ: -3.875, maxZ: 3.0 }),
      features: Object.freeze(['实心木楼梯直达', '建筑放样制图长案', '柱础雕样陈列架', '石粉打磨工作台']),
    }),
  ]),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + ORIGIN_Y),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function makePalette() {
  return {
    stoneDeepXY: orthoPaint('ashlar', 0x4f5761, 'xy', { courseH: 8, blockW: 16 }),
    stoneDeepZY: orthoPaint('ashlar', 0x4f5761, 'zy', { courseH: 8, blockW: 16 }),
    stoneDeepXZ: orthoPaint('ashlar', 0x4f5761, 'xz', { blockW: 12, blockD: 12 }),
    plinthXY: orthoPaint('ashlar', 0x646d78, 'xy', { courseH: 8, blockW: 16 }),
    plinthZY: orthoPaint('ashlar', 0x646d78, 'zy', { courseH: 8, blockW: 16 }),
    plinthFlat: 0x646d78,
    ashlarXY: orthoPaint('ashlar', 0x7b8490, 'xy', { courseH: 8, blockW: 18 }),
    ashlarZY: orthoPaint('ashlar', 0x7b8490, 'zy', { courseH: 8, blockW: 18 }),
    ashlarLight: orthoPaint('ashlar', 0x949da8, 'xy', { courseH: 8, blockW: 16 }),
    ashlarLightFlat: 0x949da8,
    quoinFlat: 0x8a939f,
    chimneyXY: orthoPaint('ashlar', 0x686e76, 'xy', { courseH: 8, blockW: 14 }),
    chimneyZY: orthoPaint('ashlar', 0x686e76, 'zy', { courseH: 8, blockW: 14 }),
    brickXY: orthoPaint('ashlar', 0x8a4b3c, 'xy', { courseH: 6, blockW: 12 }),
    wallXY: orthoPaint('plaster', 0xdcd2bc, 'xy', { variance: 0.06 }),
    wallZY: orthoPaint('plaster', 0xdcd2bc, 'zy', { variance: 0.06 }),
    timberXY: orthoPaint('timber', 0x4e3422, 'xy'),
    timberZY: orthoPaint('timber', 0x4e3422, 'zy'),
    timberFlat: 0x4e3422,
    timberDarkFlat: 0x382316,
    plankXZ: orthoPaint('timber', 0xa67449, 'xz'),
    plankFlat: 0xa67449,
    plankDarkFlat: 0x845935,
    floorTileXZ: orthoPaint('tile', 0x7d7a74, 'xz', { blockW: 10, blockD: 10 }),
    pavingXZ: orthoPaint('tile', 0x6c727a, 'xz', { blockW: 10, blockD: 10 }),
    slateXZ: orthoPaint('tile', 0x485a68, 'xz', { courseH: 6, blockW: 12 }),
    slateDarkXZ: orthoPaint('tile', 0x354450, 'xz', { courseH: 6, blockW: 12 }),
    shutterFlat: 0x35586b,
    iron: paint('metal', 0x343a44, { variance: 0.05 }),
    ironFlat: 0x343a44,
    ironLightFlat: 0x525a66,
    bronze: paint('metal', 0xc99642, { variance: 0.05 }),
    bronzeBright: 0xd4a44a,
    copperPatina: 0x4e7c72,
    canvasFlat: 0xd8c69d,
    emberGlow: 0xee782c,
    lanternGlow: 0xf0cc74,
    runeGlow: 0x5cd0ee,
  };
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, col, mat) {
  clampBox(g, x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, col, mat);
  clampBox(g, x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, col, mat);
  clampBox(g, x0 - proj, y, z0, x0, y + 1, z1, col, mat);
  clampBox(g, x1, y, z0, x1 + proj, y + 1, z1, col, mat);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, P) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    clampBox(g, x0, y, z0, x1, Math.min(y + 4, y1), z1, P.quoinFlat, MAT_ASHLAR);
  }
}

function addLantern(g, cx, cy, cz, P) {
  clampBox(g, cx, cy + 5, cz, cx, cy + 8, cz, P.ironFlat, MAT_METAL);
  clampBox(g, cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, P.ironFlat, MAT_METAL);
  clampBox(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, P.lanternGlow, MAT_LAMP);
  clampBox(g, cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, P.ironFlat, MAT_METAL);
  clampBox(g, cx - 2, cy + 1, cz - 2, cx - 2, cy + 3, cz - 2, P.ironFlat, MAT_METAL);
  clampBox(g, cx + 2, cy + 1, cz - 2, cx + 2, cy + 3, cz - 2, P.ironFlat, MAT_METAL);
  clampBox(g, cx - 2, cy + 1, cz + 2, cx - 2, cy + 3, cz + 2, P.ironFlat, MAT_METAL);
  clampBox(g, cx + 2, cy + 1, cz + 2, cx + 2, cy + 3, cz + 2, P.ironFlat, MAT_METAL);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassBright, MAT_BRASS);
  }
}

function addIronMullionWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs, withShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Molded stone sill, corbels, lintel, jambs & open timber shutters FIRST
  wf(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.ashlarLightFlat, MAT_ASHLAR);
  wf(u0 - 1, vBase - 4, 1, u0 + 1, vBase - 3, 2, P.plinthFlat, MAT_STONE);
  wf(u1 - 1, vBase - 4, 1, u1 + 1, vBase - 3, 2, P.plinthFlat, MAT_STONE);
  wf(u0 - 2, vTop + 1, -2, u1 + 2, vTop + 3, 3, P.ashlarLightFlat, MAT_ASHLAR);
  wf(u0 - 1, vBase, -2, u0, vTop, 1, P.quoinFlat, MAT_ASHLAR);
  wf(u1, vBase, -2, u1 + 1, vTop, 1, P.quoinFlat, MAT_ASHLAR);
  if (withShutters) {
    wf(u0 - 4, vBase, 0, u0 - 2, vTop, 2, P.shutterFlat, MAT_TIMBER);
    wf(u1 + 2, vBase, 0, u1 + 4, vTop, 2, P.shutterFlat, MAT_TIMBER);
  }

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -7..+2)
  const p0 = side ? [plane + sign * -7, vBase, u0 + 1] : [u0 + 1, vBase, plane + sign * -7];
  const p1 = side ? [plane + sign * 2, vTop, u1 - 1] : [u1 - 1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior wrought-iron cross-mullions at d = 0..1
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.ironFlat, MAT_METAL);
  const vMid = vBase + Math.floor(winH * 0.5);
  wf(u0 + 1, vMid, 0, u1 - 1, vMid, 1, P.ironFlat, MAT_METAL);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + winH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 3) * VS), r4((winH - 1) * VS)],
    tint: 0x9ec8d9,
    opacity: 0.42,
  });
}

// Separable canonical-material kinetic submeshes
function buildCraneJibSubGrid(P) {
  // Compact 36 x 94 x 44 subgrid anchored at mast collar (x=30, y=68, z=3 -> root CRANE_X=195, y=138, CRANE_Z=71)
  const sg = new VoxelCraftGrid(36, 94, 44, { voxelSizeMeters: VS });
  const mx = 30;
  const mz = 3;
  // Bronze collar & iron cap at mast top (y = 64..92)
  sg.box(mx - 4, 64, mz - 3, mx + 4, 72, mz + 4, P.bronze, MAT_BRASS);
  sg.box(mx - 3, 72, mz - 2, mx + 3, 92, mz + 3, P.timberFlat, MAT_TIMBER);
  sg.box(mx - 4, 88, mz - 3, mx + 4, 92, mz + 4, P.ironFlat, MAT_METAL);
  // Angled heavy-timber jib boom projecting SW toward rail cart (tip at x = 6, z = 38, y = 76)
  for (let step = 0; step <= 32; step += 1) {
    const bz = mz + 3 + step;
    const bx = mx - Math.round((step * 24) / 32);
    const by = 40 + Math.round((step * 36) / 32);
    sg.box(bx - 2, by - 2, bz - 1, bx + 2, by + 2, bz + 1, P.timberFlat, MAT_TIMBER);
  }
  // Horizontal brace tying mast to jib midpoint
  sg.box(mx - 14, 54, mz + 3, mx + 2, 58, mz + 20, P.timberDarkFlat, MAT_TIMBER);
  // Taut wrought-iron upper tie-rod from mast crown (y = 90) to jib tip (y = 76)
  for (let step = 0; step <= 32; step += 1) {
    const tz = mz + 3 + step;
    const tx = mx - Math.round((step * 24) / 32);
    const ty = 90 - Math.round((step * 14) / 32);
    sg.box(tx - 1, ty, tz, tx + 1, ty + 1, tz + 1, P.ironFlat, MAT_METAL);
  }
  // Bronze pulley sheave at jib tip (x = 6, z = 38, y = 70..76) + vertical iron hoist chain + suspended ashlar block
  const tx = mx - 24; // 6
  const tz = mz + 35; // 38
  sg.box(tx - 2, 70, tz - 2, tx + 2, 76, tz + 2, P.bronzeBright, MAT_BRASS);
  sg.box(tx, 14, tz, tx + 1, 70, tz + 1, P.ironFlat, MAT_METAL);
  sg.box(tx - 4, 11, tz - 4, tx + 5, 14, tz + 5, P.ironFlat, MAT_METAL);
  sg.box(tx - 5, 0, tz - 5, tx + 6, 11, tz + 6, P.ashlarLightFlat, MAT_ASHLAR);
  sg.box(tx - 5, 4, tz - 5, tx + 6, 5, tz + 6, P.ironFlat, MAT_METAL);
  return sg;
}

function buildWinchDrumSubGrid(P) {
  const sg = new VoxelCraftGrid(16, 12, 12, { voxelSizeMeters: VS });
  sg.box(3, 3, 3, 12, 8, 8, P.plankDarkFlat, MAT_TIMBER);
  for (let x = 4; x <= 11; x += 2) {
    sg.box(x, 2, 3, x, 9, 8, P.plankFlat, MAT_TIMBER);
    sg.box(x, 3, 2, x, 8, 9, P.plankFlat, MAT_TIMBER);
  }
  sg.box(1, 1, 1, 3, 10, 10, P.ironFlat, MAT_METAL);
  sg.box(12, 1, 1, 14, 10, 10, P.ironFlat, MAT_METAL);
  sg.box(0, 4, 4, 15, 7, 7, P.ironLightFlat, MAT_METAL);
  sg.box(14, 5, 5, 15, 7, 11, P.bronzeBright, MAT_BRASS);
  return sg;
}

function buildPortalDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(4, 34, 16, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 33, 15, P.plankDarkFlat, MAT_TIMBER);
  for (let z = 2; z <= 13; z += 4) {
    sg.box(1, 1, z, 2, 32, z + 2, P.plankFlat, MAT_TIMBER);
  }
  sg.box(0, 7, 0, 3, 9, 15, P.ironFlat, MAT_METAL);
  sg.box(0, 23, 0, 3, 25, 15, P.ironFlat, MAT_METAL);
  sg.box(0, 15, 11, 3, 18, 13, P.bronzeBright, MAT_BRASS);
  return sg;
}

function buildWindPennantSubGrid(P) {
  const sg = new VoxelCraftGrid(16, 12, 5, { voxelSizeMeters: VS });
  sg.box(7, 0, 2, 8, 10, 2, P.ironFlat, MAT_METAL);
  sg.box(6, 10, 1, 9, 11, 3, P.bronzeBright, MAT_BRASS);
  sg.box(1, 6, 2, 14, 7, 2, P.bronzeBright, MAT_BRASS);
  sg.box(11, 5, 2, 15, 8, 2, P.bronzeBright, MAT_BRASS);
  sg.box(1, 5, 2, 4, 8, 2, P.bronze, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS + ORIGIN_Y;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function buildQuarryVoxels(g, P, glassSpecs, clothSpecs) {
  // 1. STEPPED CUT-STONE FOUNDATION (y = 0..GRADE+12) & LOADING PLATFORMS
  clampBox(g, A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, P.stoneDeepXZ, MAT_STONE);
  clampBox(g, A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, P.plinthXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 5, C, B, GRADE + 11, D, P.ashlarXY, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, GRADE + 11, 2, P.quoinFlat, MAT_ASHLAR);

  // Front (+Z) stepped stone loading platform & cartway apron
  clampBox(g, A + 10, 0, D + 1, B - 10, GRADE - 1, D + 32, P.stoneDeepXZ, MAT_STONE);
  clampBox(g, A + 12, GRADE, D + 1, B - 12, GRADE + 2, D + 30, P.pavingXZ, MAT_STONE);
  for (let s = 0; s < 3; s += 1) {
    clampBox(g, MID_X - 24, GRADE + s, D + 1, MID_X + 24, GRADE + s + 1, D + 24 - s * 5, P.pavingXZ, MAT_ASHLAR);
  }
  // Stacked dressed ashlar blocks on front-left & front-right apron
  clampBox(g, A + 14, GRADE + 3, D + 8, A + 30, GRADE + 12, D + 20, P.ashlarLight, MAT_ASHLAR);
  clampBox(g, A + 16, GRADE + 13, D + 10, A + 28, GRADE + 19, D + 18, P.quoinFlat, MAT_ASHLAR);
  clampBox(g, B - 30, GRADE + 3, D + 8, B - 14, GRADE + 12, D + 20, P.ashlarLight, MAT_ASHLAR);
  clampBox(g, B - 28, GRADE + 13, D + 10, B - 16, GRADE + 18, D + 18, P.ashlarXY, MAT_ASHLAR);

  // East (+X) heavy stone loading yard & crane foundation (x = B+1..216, z = 44..136)
  clampBox(g, B + 1, 0, 44, 216, GRADE - 1, 136, P.stoneDeepXZ, MAT_STONE);
  clampBox(g, B + 1, GRADE, 46, 214, GRADE + 4, 134, P.plinthZY, MAT_ASHLAR);
  clampBox(g, B + 2, GRADE + 5, 48, 212, GRADE + 5, 132, P.pavingXZ, MAT_STONE);
  for (let s = 0; s < 3; s += 1) {
    clampBox(g, B + 12, GRADE, 135 + s * 3, 206, GRADE + 4 - s, 137 + s * 3, P.quoinFlat, MAT_ASHLAR);
  }

  // West (-X) chisel-repair forge foundation (x = 8..A-1, z = 52..120)
  clampBox(g, 8, 0, 52, A - 1, GRADE - 1, 120, P.stoneDeepXZ, MAT_STONE);
  clampBox(g, 10, GRADE, 54, A - 1, GRADE + 4, 118, P.plinthZY, MAT_ASHLAR);
  clampBox(g, 11, GRADE + 5, 55, A - 1, GRADE + 5, 117, P.pavingXZ, MAT_STONE);

  // 2. MAIN STONECUTTING HALL (1F COURSED ASHLAR + 2F HALF-TIMBER LOFT, ORTHOGONAL PAINTERS)
  clampBox(g, A, GRADE + 12, C, B, FLOOR2, C + 4, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 12, D - 4, B, FLOOR2, D, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 12, C, A + 4, FLOOR2, D, P.ashlarZY, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE + 12, C, B, FLOOR2, D, P.ashlarZY, MAT_ASHLAR);

  for (let y = GRADE + 20; y < FLOOR2; y += 12) {
    clampBox(g, A, y, C, B, y + 1, C + 4, P.plinthFlat, MAT_STONE);
    clampBox(g, A, y, D - 4, B, y + 1, D, P.plinthFlat, MAT_STONE);
    clampBox(g, A, y, C, A + 4, y + 1, D, P.plinthFlat, MAT_STONE);
    clampBox(g, B - 4, y, C, B, y + 1, D, P.plinthFlat, MAT_STONE);
  }

  clampBox(g, A, FLOOR2 + 1, C, B, PLATE, C + 4, P.wallXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, D - 4, B, PLATE, D, P.wallXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, C, A + 4, PLATE, D, P.wallZY, MAT_PLASTER);
  clampBox(g, B - 4, FLOOR2 + 1, C, B, PLATE, D, P.wallZY, MAT_PLASTER);

  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 2, P.timberFlat, MAT_TIMBER);
  addCorniceBand(g, A, B, C, D, FLOOR2 + 2, 1, P.quoinFlat, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, P.timberFlat, MAT_TIMBER);

  // GENUINELY HOLLOW 1F & 2F interiors (`g.clearBox` replacing broken 6-arg `g.clear`)
  g.clearBox(A + 5, GRADE + 5, C + 5, B - 5, FLOOR2 - 1, D - 5);
  clampBox(g, A + 5, GRADE + 4, C + 5, B - 5, GRADE + 4, D - 5, P.floorTileXZ, MAT_TILE);
  g.clearBox(A + 5, FLOOR2 + 4, C + 5, B - 5, PLATE + 24, D - 5);
  clampBox(g, A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 3, D - 5, P.plankXZ, MAT_TIMBER);

  // 3. CORNER QUOINS, HEAVY STEPPED BUTTRESSES & 2F HALF-TIMBER FRAMING
  addQuoinColumn(g, A, C, GRADE + 5, FLOOR2, -1, -1, P);
  addQuoinColumn(g, B, C, GRADE + 5, FLOOR2, 1, -1, P);
  addQuoinColumn(g, A, D, GRADE + 5, FLOOR2, -1, 1, P);
  addQuoinColumn(g, B, D, GRADE + 5, FLOOR2, 1, 1, P);

  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const bx of [A + 5, MID_X - 28, MID_X + 28, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthFlat, trim: P.quoinFlat });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthFlat, trim: P.quoinFlat });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthFlat, trim: P.quoinFlat });

  for (const bz of [C + 8, C + 38, D - 38, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthFlat, trim: P.quoinFlat });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthFlat, trim: P.quoinFlat });
  }

  // 2F exterior projecting timber framing posts, cross-rails & diagonal struts
  for (const tx of [A + 2, A + 32, MID_X - 26, MID_X + 26, B - 32, B - 2]) {
    clampBox(g, tx - 1, FLOOR2 + 1, D, tx + 1, PLATE, D + 1, P.timberFlat, MAT_TIMBER);
    clampBox(g, tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C, P.timberFlat, MAT_TIMBER);
  }
  clampBox(g, A, FLOOR2 + 22, D, B, FLOOR2 + 24, D + 1, P.timberFlat, MAT_TIMBER);
  clampBox(g, A, FLOOR2 + 22, C - 1, B, FLOOR2 + 24, C, P.timberFlat, MAT_TIMBER);

  for (const tz of [C + 2, C + 34, C + 55, D - 34, D - 2]) {
    clampBox(g, A - 1, FLOOR2 + 1, tz - 1, A, PLATE, tz + 1, P.timberFlat, MAT_TIMBER);
    clampBox(g, B, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, P.timberFlat, MAT_TIMBER);
  }
  clampBox(g, A - 1, FLOOR2 + 22, C, A, FLOOR2 + 24, D, P.timberFlat, MAT_TIMBER);
  clampBox(g, B, FLOOR2 + 22, C, B + 1, FLOOR2 + 24, D, P.timberFlat, MAT_TIMBER);

  for (let i = 0; i < 18; i += 1) {
    const t = Math.floor(i * 1.1);
    clampBox(g, A - 1, FLOOR2 + 4 + i, C + 8 + t, A, FLOOR2 + 5 + i, C + 9 + t, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, A - 1, FLOOR2 + 4 + i, D - 8 - t, A, FLOOR2 + 5 + i, D - 9 - t, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, B, FLOOR2 + 4 + i, C + 8 + t, B + 1, FLOOR2 + 5 + i, C + 9 + t, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, B, FLOOR2 + 4 + i, D - 8 - t, B + 1, FLOOR2 + 5 + i, D - 9 - t, P.timberDarkFlat, MAT_TIMBER);
  }

  // 4. EAST (+X) CRANE TOWER MAST & RAIL CART (kinetic jib & winch drum mount directly onto mast!)
  for (const rx of [164, 178]) {
    clampBox(g, rx, GRADE + 6, 52, rx + 1, GRADE + 7, 128, P.ironFlat, MAT_METAL);
  }
  for (let tz = 54; tz <= 126; tz += 6) {
    clampBox(g, 161, GRADE + 5, tz, 182, GRADE + 6, tz + 2, P.timberDarkFlat, MAT_TIMBER);
  }
  // Iron-wheeled flatbed stone cart under crane lift zone
  clampBox(g, 162, GRADE + 8, 94, 181, GRADE + 11, 116, P.plankDarkFlat, MAT_TIMBER);
  for (const [wx, wz] of [[163, 97], [179, 97], [163, 112], [179, 112]]) {
    clampBox(g, wx, GRADE + 7, wz, wx + 1, GRADE + 9, wz + 2, P.ironFlat, MAT_METAL);
  }
  clampBox(g, 165, GRADE + 12, 98, 178, GRADE + 21, 112, P.ashlarLight, MAT_ASHLAR);

  // Heavy cut-stone crane pedestal & braced mast up to collar y = 136 (kinetic `crane_jib_boom` continues above!)
  clampBox(g, CRANE_X - 9, GRADE + 5, CRANE_Z - 9, CRANE_X + 9, GRADE + 16, CRANE_Z + 9, P.plinthXY, MAT_ASHLAR);
  clampBox(g, CRANE_X - 7, GRADE + 17, CRANE_Z - 7, CRANE_X + 7, GRADE + 20, CRANE_Z + 7, P.quoinFlat, MAT_ASHLAR);
  clampBox(g, CRANE_X - 5, GRADE + 21, CRANE_Z - 5, CRANE_X + 5, GRADE + 23, CRANE_Z + 5, P.ironFlat, MAT_METAL);
  clampBox(g, CRANE_X - 3, GRADE + 23, CRANE_Z - 3, CRANE_X + 3, 136, CRANE_Z + 3, P.timberXY, MAT_TIMBER);
  for (const my of [54, 88, 124]) {
    clampBox(g, CRANE_X - 4, my, CRANE_Z - 4, CRANE_X + 4, my + 2, CRANE_Z + 4, P.ironFlat, MAT_METAL);
  }
  for (let s = 0; s < 16; s += 1) {
    const sy = GRADE + 20 + s * 2;
    const off = Math.max(3, 8 - Math.floor(s / 3));
    clampBox(g, CRANE_X - off, sy, CRANE_Z - 1, CRANE_X - off + 2, sy + 2, CRANE_Z + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, CRANE_X + off - 2, sy, CRANE_Z - 1, CRANE_X + off, sy + 2, CRANE_Z + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, CRANE_X - 1, sy, CRANE_Z - off, CRANE_X + 1, sy + 2, CRANE_Z - off + 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, CRANE_X - 1, sy, CRANE_Z + off - 2, CRANE_X + 1, sy + 2, CRANE_Z + off, P.timberDarkFlat, MAT_TIMBER);
  }
  // Winch mounting bracket cheek plates on North face of mast (kinetic `hoist_winch_drum` sits between)
  clampBox(g, CRANE_X - 6, GRADE + 26, CRANE_Z - 12, CRANE_X - 5, GRADE + 34, CRANE_Z - 3, P.ironFlat, MAT_METAL);
  clampBox(g, CRANE_X + 5, GRADE + 26, CRANE_Z - 12, CRANE_X + 6, GRADE + 34, CRANE_Z - 3, P.ironFlat, MAT_METAL);

  // Side doorway from 1F Stonecutting Hall onto East Crane Loading Yard (`g.clearBox`!)
  g.clearBox(B - 6, GRADE + 5, 76, B + 2, GRADE + 40, 102);
  clampBox(g, B - 2, GRADE + 41, 74, B + 2, GRADE + 43, 104, P.timberDarkFlat, MAT_TIMBER);

  // 5. WEST (-X) CHISEL-REPAIR SMITHY FORGE, HOLLOW THROUGH-FLUE CHIMNEY & DRY QUENCH TROUGH
  for (const pz of [56, 86, 116]) {
    clampBox(g, 11, GRADE + 5, pz - 1, 13, FLOOR2 - 6, pz + 1, P.timberZY, MAT_TIMBER);
  }
  clampBox(g, 10, FLOOR2 - 8, 54, 14, FLOOR2 - 5, 118, P.timberDarkFlat, MAT_TIMBER);
  for (let dx = 0; dx <= 24; dx += 1) {
    const cy = FLOOR2 + 4 - Math.floor((dx * 10) / 24);
    clampBox(g, A - dx, cy, 52, A - dx, cy + 2, 120, dx % 4 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }

  // Stone-and-brick forge hearth & TRUE HOLLOW THROUGH-FLUE CHIMNEY (`g.clearBox`!)
  clampBox(g, 14, GRADE + 5, 64, 28, FLOOR2 + 6, 78, P.brickXY, MAT_ASHLAR);
  clampBox(g, 15, FLOOR2 + 7, 65, 27, 160, 77, P.chimneyXY, MAT_STONE);
  clampBox(g, 13, 160, 63, 29, 163, 79, P.quoinFlat, MAT_ASHLAR);
  clampBox(g, 15, 164, 65, 27, 166, 77, P.ironFlat, MAT_METAL);
  g.clearBox(17, GRADE + 14, 71, 25, GRADE + 28, 79);
  g.clearBox(18, GRADE + 18, 68, 24, 168, 74);
  clampBox(g, 17, GRADE + 12, 68, 25, GRADE + 14, 76, P.emberGlow, MAT_LAMP);
  clampBox(g, 16, GRADE + 10, 77, 26, GRADE + 12, 80, P.quoinFlat, MAT_ASHLAR);

  // Heavy oak anvil stump, forged-iron anvil & DRY CLOSED-SHELL stone quench trough (ZERO static water!)
  clampBox(g, 18, GRADE + 5, 92, 24, GRADE + 12, 98, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 17, GRADE + 13, 93, 25, GRADE + 16, 97, P.ironFlat, MAT_METAL);
  clampBox(g, 15, GRADE + 15, 94, 17, GRADE + 16, 96, P.ironLightFlat, MAT_METAL);
  clampBox(g, 14, GRADE + 5, 104, 24, GRADE + 12, 114, P.plinthXY, MAT_ASHLAR);
  g.clearBox(16, GRADE + 8, 106, 22, GRADE + 14, 112);
  clampBox(g, 16, 0, 106, 22, GRADE + 7, 112, P.stoneDeepXZ, MAT_STONE);
  // Patinated bronze gutter spout above quench trough
  clampBox(g, 24, GRADE + 18, 108, 30, GRADE + 20, 111, P.copperPatina, MAT_BRASS);
  clampBox(g, 22, GRADE + 17, 108, 25, GRADE + 19, 111, P.bronzeBright, MAT_BRASS);

  // Side doorway from 1F Stonecutting Hall into West Chisel-Repair Forge Bay (`g.clearBox`!)
  g.clearBox(A - 2, GRADE + 5, 86, A + 6, GRADE + 38, 106);
  clampBox(g, A - 2, GRADE + 39, 84, A + 2, GRADE + 41, 108, P.timberDarkFlat, MAT_TIMBER);

  // West forge canopy valance (`kind: 'awning'`, clearance >= 2.43m, 0.00 pin gap)
  {
    const rodY = FLOOR2 - 6; // 60
    const valH = 0.4375; // 7 vox
    addBannerMount(g, 'left', 10, 86, rodY, 24, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [8.5, rodY + 0.5 - (valH * 0.5) / VS, 86.5],
      size: [3.0, valH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: 0xd8c69d,
      phase: 0.6,
    });
  }

  // 6. EXPLICIT SEMANTIC PITCHED SLATE GABLE ROOF & CENTRAL VENTILATED RIDGE MONITOR
  const over = 6;
  const midZ = Math.floor((C + D) * 0.5); // 89
  const halfZ = Math.floor((D - C) * 0.5); // 55
  const maxDz = halfZ + over; // 61
  for (let dz = 0; dz <= maxDz; dz += 1) {
    const ry = Math.round(RIDGE_Y - (dz / halfZ) * RISE);
    const zN = midZ - dz;
    const zS = midZ + dz;
    const slCol = dz % 3 === 0 ? P.slateDarkXZ : P.slateXZ;
    clampBox(g, A - over, ry, zN, B + over, ry + 2, zN, slCol, MAT_TILE);
    clampBox(g, A - over, ry, zS, B + over, ry + 2, zS, slCol, MAT_TILE);
    clampBox(g, A - over, ry - 1, zN, A - over + 2, ry + 2, zN, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, A - over, ry - 1, zS, A - over + 2, ry + 2, zS, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, B + over - 2, ry - 1, zN, B + over, ry + 2, zN, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, B + over - 2, ry - 1, zS, B + over, ry + 2, zS, P.timberDarkFlat, MAT_TIMBER);
    if (dz <= halfZ && ry > PLATE + 1) {
      clampBox(g, A, PLATE + 1, zN, A + 4, ry - 1, zN, P.wallZY, MAT_PLASTER);
      clampBox(g, A, PLATE + 1, zS, A + 4, ry - 1, zS, P.wallZY, MAT_PLASTER);
      clampBox(g, B - 4, PLATE + 1, zN, B, ry - 1, zN, P.wallZY, MAT_PLASTER);
      clampBox(g, B - 4, PLATE + 1, zS, B, ry - 1, zS, P.wallZY, MAT_PLASTER);
    }
  }
  clampBox(g, A - over, RIDGE_Y, midZ - 2, B + over, RIDGE_Y + 3, midZ + 2, P.timberDarkFlat, MAT_TIMBER);
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    clampBox(g, rx - 1, PLATE - 3, D + 1, rx + 1, PLATE - 1, D + 5, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx - 1, PLATE - 3, C - 5, rx + 1, PLATE - 1, C - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, A - 1, PLATE + 14, C + 18, A, PLATE + 16, D - 18, P.timberFlat, MAT_TIMBER);
  clampBox(g, B, PLATE + 14, C + 18, B + 1, PLATE + 16, D - 18, P.timberFlat, MAT_TIMBER);

  // Central Rooftop Clerestory Dust-Vent Monitor (posts outside glazing, interior cleared AFTER roof!)
  const MON_X0 = MID_X - 22; // 72
  const MON_X1 = MID_X + 22; // 116
  const MON_Z0 = 78;
  const MON_Z1 = 100;
  const MON_Y0 = RIDGE_Y - 4; // 142
  const MON_Y1 = RIDGE_Y + 12; // 158
  // Base curb & 4 corner posts strictly outside glazing span [MID_X-16..MID_X+16]
  clampBox(g, MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y0 + 3, MON_Z1, P.timberFlat, MAT_TIMBER);
  clampBox(g, MON_X0, MON_Y1 - 2, MON_Z0, MON_X1, MON_Y1, MON_Z1, P.timberFlat, MAT_TIMBER);
  for (const px of [MON_X0, MON_X1 - 3]) {
    for (const pz of [MON_Z0, MON_Z1 - 2]) {
      clampBox(g, px, MON_Y0, pz, px + 3, MON_Y1 + 2, pz + 2, P.timberFlat, MAT_TIMBER);
    }
  }
  // Solid West & East monitor end walls
  clampBox(g, MON_X0, MON_Y0, MON_Z0, MON_X0 + 3, MON_Y1, MON_Z1, P.timberFlat, MAT_TIMBER);
  clampBox(g, MON_X1 - 3, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, P.timberFlat, MAT_TIMBER);
  // Explicit semantic hipped monitor roof (MON_Y1..MON_Y1+9 = 158..167)
  for (let dy = 0; dy <= 9; dy += 1) {
    const ry = MON_Y1 + dy;
    const x0 = MON_X0 - 4 + dy * 2;
    const x1 = MON_X1 + 4 - dy * 2;
    const z0 = MON_Z0 - 4 + Math.round(dy * 1.4);
    const z1 = MON_Z1 + 4 - Math.round(dy * 1.4);
    if (x0 <= x1 && z0 <= z1) {
      clampBox(g, x0, ry, z0, x1, ry, z1, dy % 2 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
    }
  }
  // Clear full monitor interior + South/North clerestory openings strictly AFTER monitor roof!
  g.clearBox(MON_X0 + 4, MON_Y0 + 4, MON_Z0 - 1, MON_X1 - 4, MON_Y1 - 3, MON_Z1 + 1);
  // Flanking monitor bronze finials (center reserved for kinetic `quarry_wind_pennant`!)
  for (const fx of [MON_X0 + 6, MON_X1 - 6]) {
    clampBox(g, fx, MON_Y1 + 8, 89, fx, MON_Y1 + 14, 89, P.bronzeBright, MAT_BRASS);
  }
  // 2 unobstructed clerestory monitor glass panes cleanly inset inside cleared cavity (0% occlusion!)
  glassSpecs.push({
    face: 'front',
    plane: MON_Z1,
    u: MID_X + 0.5,
    v: (MON_Y0 + 4 + MON_Y1 - 3 + 1) * 0.5,
    d: -2.0,
    size: [r4(34 * VS), r4(8 * VS)],
    tint: 0xaad4e6,
    opacity: 0.42,
  });
  glassSpecs.push({
    face: 'rear',
    plane: MON_Z0,
    u: MID_X + 0.5,
    v: (MON_Y0 + 4 + MON_Y1 - 3 + 1) * 0.5,
    d: -2.0,
    size: [r4(34 * VS), r4(8 * VS)],
    tint: 0xaad4e6,
    opacity: 0.42,
  });

  // 7. FRONT (+Z) ARCHED STONE PORTAL, DUSTPROOF CANOPY & MASON GUILD BANNERS
  g.clearBox(MID_X - 24, GRADE + 5, D - 6, MID_X + 24, GRADE + 44, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 22,
    thickness: 4,
    depth: 3,
    stone: P.ashlarLightFlat,
    joint: P.plinthFlat,
    key: P.bronzeBright,
  });
  clampBox(g, MID_X - 26, GRADE + 5, D - 2, MID_X - 24, GRADE + 42, D + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, MID_X + 24, GRADE + 5, D - 2, MID_X + 26, GRADE + 42, D + 2, P.timberDarkFlat, MAT_TIMBER);
  // Right static workshop door leaf swung open inward (left door leaf is kinetic `workshop_portal_door`!)
  clampBox(g, MID_X + 21, GRADE + 5, D - 18, MID_X + 23, GRADE + 38, D - 3, P.plankDarkFlat, MAT_TIMBER);
  for (const hy of [GRADE + 12, GRADE + 28]) {
    clampBox(g, MID_X + 20, hy, D - 17, MID_X + 24, hy + 1, D - 4, P.ironFlat, MAT_METAL);
  }
  // Glowing mason guild crest rune in bronze bezel above front portal arch
  clampBox(g, MID_X - 3, GRADE + 49, D, MID_X + 3, GRADE + 54, D + 2, P.bronze, MAT_BRASS);
  clampBox(g, MID_X - 2, GRADE + 50, D + 1, MID_X + 2, GRADE + 53, D + 3, P.runeGlow, MAT_RUNE);

  // Front Heavy-Timber Dustproof Work Canopy
  for (const px of [MID_X - 34, MID_X - 18, MID_X + 18, MID_X + 34]) {
    clampBox(g, px - 2, GRADE + 2, D + 22, px + 2, GRADE + 8, D + 26, P.quoinFlat, MAT_ASHLAR);
    clampBox(g, px - 1, GRADE + 9, D + 23, px + 1, FLOOR2 - 5, D + 25, P.timberXY, MAT_TIMBER);
    for (let k = 0; k < 7; k += 1) {
      clampBox(g, px - 1, FLOOR2 - 11 + k, D + 23 - k, px + 1, FLOOR2 - 10 + k, D + 24 - k, P.timberDarkFlat, MAT_TIMBER);
    }
  }
  clampBox(g, MID_X - 36, FLOOR2 - 7, D + 22, MID_X + 36, FLOOR2 - 4, D + 26, P.timberDarkFlat, MAT_TIMBER);
  for (let dz = 0; dz <= 26; dz += 1) {
    const cy = FLOOR2 + 4 - Math.floor((dz * 8) / 26);
    clampBox(g, MID_X - 38, cy, D + dz, MID_X + 38, cy + 2, D + dz, dz % 4 === 0 ? P.slateDarkXZ : P.slateXZ, MAT_TILE);
  }
  clampBox(g, MID_X - 38, FLOOR2 - 5, D + 26, MID_X + 38, FLOOR2 - 3, D + 27, P.timberDarkFlat, MAT_TIMBER);

  addLantern(g, MID_X - 28, GRADE + 30, D + 15, P);
  addLantern(g, MID_X + 28, GRADE + 30, D + 15, P);

  // Front canvas dust valance (`kind: 'awning'`, clearance >= 2.50m) & solid-pier guild banners (0.00 pin gap!)
  {
    const valRodY = FLOOR2 - 4; // 62
    const valH = 0.5; // 8 vox
    addBannerMount(g, 'front', D + 27, MID_X, valRodY, 32, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [MID_X + 0.5, valRodY + 0.5 - (valH * 0.5) / VS, D + 28.5],
      size: [4.0, valH],
      rotation: [0, 0, 0],
      tint: 0xd8c69d,
      phase: 0.3,
    });
    const banH = 1.25; // 20 vox
    const banHalf = (banH * 0.5) / VS;
    const banRodY = FLOOR2 + 34; // 100 (hangs 80..100, clear of canopy <= 70 & centered on stepped piers!)
    for (const [bx, ph] of [[MID_X - 28, 0.5], [MID_X + 28, 1.4]]) {
      addBannerMount(g, 'front', D, bx, banRodY, 4, 4, P);
      clothSpecs.push({
        pos: [bx + 0.5, banRodY + 0.5 - banHalf, D + 5.5],
        size: [0.5, banH],
        rotation: [0, 0, 0],
        tint: 0x355e73,
        phase: ph,
      });
    }
    addBannerMount(g, 'rear', C, MID_X, 94, 3, 3, P);
    clothSpecs.push({
      pos: [MID_X + 0.5, 94 + 0.5 - (0.8125 * 0.5) / VS, C - 3.5],
      size: [0.375, 0.8125],
      rotation: [0, Math.PI, 0],
      tint: 0x355e73,
      phase: 2.1,
    });
  }

  // 2F Front Projecting Drafting Bay Window / Balcony Hood (clear interior through main wall too!)
  clampBox(g, MID_X - 14, FLOOR2 + 2, D + 1, MID_X + 14, FLOOR2 + 5, D + 8, P.quoinFlat, MAT_ASHLAR);
  clampBox(g, MID_X - 12, FLOOR2 + 6, D + 1, MID_X + 12, FLOOR2 + 34, D + 6, P.wallXY, MAT_PLASTER);
  clampBox(g, MID_X - 13, FLOOR2 + 35, D + 1, MID_X + 13, FLOOR2 + 38, D + 9, P.slateDarkXZ, MAT_TILE);
  g.clearBox(MID_X - 8, FLOOR2 + 10, D - 5, MID_X + 8, FLOOR2 + 30, D + 5);
  addIronMullionWindow(g, 'front', D + 6, MID_X, FLOOR2 + 10, 8, 20, P, glassSpecs, false);

  // 8. 17 RECESSED IRON-MULLION WINDOWS ON ALL 4 FACADES (0% OCCLUSION!)
  addIronMullionWindow(g, 'front', D, A + 14, GRADE + 18, 6, 20, P, glassSpecs, false);
  addIronMullionWindow(g, 'front', D, B - 14, GRADE + 18, 6, 20, P, glassSpecs, false);
  addIronMullionWindow(g, 'front', D, A + 14, FLOOR2 + 10, 6, 22, P, glassSpecs, false);
  addIronMullionWindow(g, 'front', D, B - 14, FLOOR2 + 10, 6, 22, P, glassSpecs, false);

  addIronMullionWindow(g, 'rear', C, A + 17, GRADE + 18, 7, 20, P, glassSpecs);
  addIronMullionWindow(g, 'rear', C, MID_X - 13, GRADE + 18, 6, 20, P, glassSpecs, false);
  addIronMullionWindow(g, 'rear', C, MID_X + 13, GRADE + 18, 6, 20, P, glassSpecs, false);
  addIronMullionWindow(g, 'rear', C, B - 17, GRADE + 18, 7, 20, P, glassSpecs);

  addIronMullionWindow(g, 'rear', C, A + 17, FLOOR2 + 10, 7, 22, P, glassSpecs);
  addIronMullionWindow(g, 'rear', C, MID_X - 13, FLOOR2 + 10, 6, 22, P, glassSpecs, false);
  addIronMullionWindow(g, 'rear', C, MID_X + 13, FLOOR2 + 10, 6, 22, P, glassSpecs, false);
  addIronMullionWindow(g, 'rear', C, B - 17, FLOOR2 + 10, 7, 22, P, glassSpecs);

  addIronMullionWindow(g, 'left', A, C + 21, FLOOR2 + 10, 7, 22, P, glassSpecs);
  addIronMullionWindow(g, 'left', A, D - 21, FLOOR2 + 10, 7, 22, P, glassSpecs);

  addIronMullionWindow(g, 'right', B, C + 21, FLOOR2 + 10, 7, 22, P, glassSpecs);
  addIronMullionWindow(g, 'right', B, D - 21, FLOOR2 + 10, 7, 22, P, glassSpecs);
  addIronMullionWindow(g, 'right', B, C + 21, GRADE + 18, 7, 20, P, glassSpecs);

  // 9. ENTERABLE TWO-STORY INTERIOR: STONECUTTING HALL, SOLID STAIRS & 2F DRAFTING LOFT
  for (const cz of [C + 34, D - 32]) {
    clampBox(g, MID_X - 3, GRADE + 5, cz - 3, MID_X + 3, GRADE + 10, cz + 3, P.quoinFlat, MAT_ASHLAR);
    clampBox(g, MID_X - 2, GRADE + 11, cz - 2, MID_X + 2, FLOOR2 - 1, cz + 2, P.timberFlat, MAT_TIMBER);
  }
  clampBox(g, MID_X - 2, FLOOR2 - 4, C + 5, MID_X + 2, FLOOR2 - 1, D - 5, P.timberDarkFlat, MAT_TIMBER);

  // Solid passable wooden staircase along rear interior wall (inset >= 4 vox from rear windows!)
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C + 9;
  const STAIR_Z1 = C + 25;
  g.clearBox(STAIR_X0 - 4, FLOOR2, STAIR_Z0 - 1, STAIR_X0 + 70, FLOOR2 + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 16; t += 1) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    clampBox(g, sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plankDarkFlat, MAT_TIMBER);
    clampBox(g, sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plankFlat, MAT_TIMBER);
  }
  // 2F stairwell safety railing (`g.clearBox`!)
  clampBox(g, STAIR_X0 - 4, FLOOR2 + 4, STAIR_Z1 + 2, STAIR_X0 + 68, FLOOR2 + 16, STAIR_Z1 + 3, P.timberFlat, MAT_TIMBER);
  g.clearBox(STAIR_X0 - 2, FLOOR2 + 6, STAIR_Z1 + 2, STAIR_X0 + 66, FLOOR2 + 13, STAIR_Z1 + 3);
  for (let px = STAIR_X0; px <= STAIR_X0 + 64; px += 8) {
    clampBox(g, px, FLOOR2 + 4, STAIR_Z1 + 2, px + 1, FLOOR2 + 16, STAIR_Z1 + 3, P.timberDarkFlat, MAT_TIMBER);
  }

  // 1F stonecutting trestle, frame-saw rig & carved column capital block
  clampBox(g, A + 10, GRADE + 5, D - 32, A + 32, GRADE + 16, D - 14, P.timberFlat, MAT_TIMBER);
  clampBox(g, A + 12, GRADE + 17, D - 30, A + 30, GRADE + 26, D - 16, P.ashlarLight, MAT_ASHLAR);
  clampBox(g, A + 20, GRADE + 27, D - 32, A + 22, GRADE + 30, D - 14, P.ironFlat, MAT_METAL);

  clampBox(g, B - 32, GRADE + 5, D - 30, B - 12, GRADE + 15, D - 12, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, B - 28, GRADE + 16, D - 26, B - 16, GRADE + 24, D - 16, P.quoinFlat, MAT_ASHLAR);

  // 2F mason architect drafting table (`g.clearBox`!), stone samples & ceiling beams
  clampBox(g, MID_X - 20, FLOOR2 + 4, 82, MID_X + 20, FLOOR2 + 16, 98, P.plankFlat, MAT_TIMBER);
  g.clearBox(MID_X - 17, FLOOR2 + 4, 84, MID_X + 17, FLOOR2 + 13, 96);
  clampBox(g, MID_X - 14, FLOOR2 + 17, 86, MID_X + 14, FLOOR2 + 17, 94, P.canvasFlat, MAT_SILK);
  clampBox(g, A + 10, FLOOR2 + 4, D - 26, A + 28, FLOOR2 + 16, D - 12, P.ashlarLight, MAT_ASHLAR);
  clampBox(g, B - 28, FLOOR2 + 4, D - 26, B - 10, FLOOR2 + 16, D - 12, P.plankDarkFlat, MAT_TIMBER);
  for (const bx of [A + 28, MID_X, B - 28]) {
    clampBox(g, bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, P.timberDarkFlat, MAT_TIMBER);
  }

  // Re-assert clear front portal & side doorways
  g.clearBox(MID_X - 24, GRADE + 5, D - 6, MID_X + 24, GRADE + 44, D + 4);
  g.clearBox(B - 6, GRADE + 5, 76, B + 2, GRADE + 40, 102);
  g.clearBox(A - 2, GRADE + 5, 86, A + 6, GRADE + 38, 106);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildQuarryVoxels(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: cs.phase,
    })),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Shift root buffers & bounds once by ORIGIN_Y (-0.875m) without double-shifting aliased bounds
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += ORIGIN_Y;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  // Attach 4 separable canonical-material kinetic child groups with exact voxel offsets
  attachKineticChild(h, JIB_NODE, buildCraneJibSubGrid(P), kineticParts[0].pivot, [CRANE_X - 30, 70, CRANE_Z - 3], occ, effectiveCtx);
  attachKineticChild(h, WINCH_NODE, buildWinchDrumSubGrid(P), kineticParts[1].pivot, [CRANE_X - 8, GRADE + 25, CRANE_Z - 14], occ, effectiveCtx);
  attachKineticChild(h, DOOR_NODE, buildPortalDoorSubGrid(P), kineticParts[2].pivot, [MID_X - 24, GRADE + 5, D - 18], occ, effectiveCtx);
  attachKineticChild(h, PENNANT_NODE, buildWindPennantSubGrid(P), kineticParts[3].pivot, [MID_X - 7, RIDGE_Y + 21, 87], occ, effectiveCtx);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.0625, 10.875, 9.3125], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [-1.1563, 0.25, 2.5938], yaw: 0, sizeM: [3, 2.5, 0.5], options: ['quarry_arch_door'] },
    { id: 'stair_1_2', kind: 'stair', at: [0, 0.25, -0.5], yaw: 0, sizeM: [1, 3.5, 4], options: ['loft_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.1563, 0.25, -0.4375], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_1_2_alt', kind: 'stair', at: [0, 0.25, -0.5], yaw: 0, sizeM: [1, 3.5, 4], options: ['loft_stair_alt'] },
    { id: 'entry_door_alt', kind: 'door', at: [1.1563, 0.25, 2.5938], yaw: 0, sizeM: [3, 2.5, 0.5], options: ['quarry_arch_door_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'stonecutting_hall_1f', floorId: 0, kind: 'workshop', x: -1.1563, z: -0.4375, hx: 3.75, hz: 3.4375, floorY: 0.25, ceiling: 3 },
        { roomId: 'chisel_forge_bay_1f', floorId: 0, kind: 'forge', x: -5.8125, z: -0.625, hx: 0.8125, hz: 2, floorY: 0.25, ceiling: 3 },
        { roomId: 'mason_drafting_loft_2f', floorId: 1, kind: 'loft', x: -1.1563, z: -0.4375, hx: 3.75, hz: 3.4375, floorY: 3.5, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'hall_to_forge', kind: 'door', from: 'stonecutting_hall_1f', to: 'chisel_forge_bay_1f', points: [[-4.5, 0.25, -0.5], [-5.4, 0.25, -0.5]] },
        { id: 'stair_1_2', kind: 'stair', from: 'stonecutting_hall_1f', to: 'mason_drafting_loft_2f' },
      ],
      targets: [
        { id: 'hall_target', kind: 'room', at: [-1.1563, 0.25, -0.4375] },
        { id: 'forge_target', kind: 'room', at: [-5.8125, 0.25, -0.625] },
        { id: 'loft_target', kind: 'room', at: [-1.1563, 3.5, -0.4375] },
      ],
      parts: [{ id: 'entry_door', roomId: 'stonecutting_hall_1f' }, { id: 'finish_trim', roomId: 'stonecutting_hall_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'stonecutting_hall_1f', floorId: 0, kind: 'workshop', x: 1.1563, z: -0.4375, hx: 3.75, hz: 3.4375, floorY: 0.25, ceiling: 3 },
        { roomId: 'chisel_forge_bay_1f', floorId: 0, kind: 'forge', x: 5.8125, z: -0.625, hx: 0.8125, hz: 2, floorY: 0.25, ceiling: 3 },
        { roomId: 'mason_drafting_loft_2f', floorId: 1, kind: 'loft', x: 1.1563, z: -0.4375, hx: 3.75, hz: 3.4375, floorY: 3.5, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'hall_to_forge_alt', kind: 'door', from: 'stonecutting_hall_1f', to: 'chisel_forge_bay_1f', points: [[4.5, 0.25, -0.5], [5.4, 0.25, -0.5]] },
        { id: 'stair_1_2_alt', kind: 'stair', from: 'stonecutting_hall_1f', to: 'mason_drafting_loft_2f' },
      ],
      targets: [
        { id: 'hall_target', kind: 'room', at: [1.1563, 0.25, -0.4375] },
        { id: 'forge_target', kind: 'room', at: [5.8125, 0.25, -0.625] },
        { id: 'loft_target', kind: 'room', at: [1.1563, 3.5, -0.4375] },
      ],
      parts: [{ id: 'entry_door_alt', roomId: 'stonecutting_hall_1f' }, { id: 'finish_trim', roomId: 'stonecutting_hall_1f' }],
    },
    { id: 'quarry_arch_door', kind: 'door', frame: 'stone_arch', sizeM: [3, 2.5, 0.5] },
    { id: 'loft_stair', kind: 'stair', widthM: 0.6, points: [[0, 0, 1.5], [0, 3.25, -1.5]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'loft_stair_alt', kind: 'stair', widthM: 0.6, points: [[0, 0, 1.5], [0, 3.25, -1.5]] },
    { id: 'quarry_arch_door_alt', kind: 'door', frame: 'stone_arch', sizeM: [3, 2.5, 0.5] },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
