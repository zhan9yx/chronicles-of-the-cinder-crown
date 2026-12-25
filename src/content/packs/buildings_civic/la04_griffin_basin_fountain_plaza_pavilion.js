/**
 * @file src/content/packs/buildings_civic/la04_griffin_basin_fountain_plaza_pavilion.js
 * Unified Gold-Standard Mastercraft Module - `c5_civ_griffin_basin_fountain_plaza_pavilion` (八角石栏涌泉广场饮水凉亭).
 *
 * V3 Mastercraft octagonal open stone plaza pavilion at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - STRICTLY DRY CLOSED-SHELL BASINS: two-tier sculpted hollow octagonal griffin fountain basins with zero
 *   static water voxels (runtime physical fluid fills dynamically via exported `fluidContainers` & `fluidSources`).
 * - 8-pier open classical stone arcade with carved archivolts, gilded keystones, bronze dedication plaque,
 *   pierced diagonal balustrades, inlaid terrace compass paving, coffered oak ceiling with exposed eave rafters,
 *   verdigris copper double-eave spire roof with gilt hip ribs, glazed octagonal clerestory cupola with warm
 *   interior beacon chandelier, sculpted heraldic winged Griffin centerpiece, articulated kinetic
 *   `griffin_fountain_valve_wheel` & `griffin_pavilion_weathervane`, and frozen pure-data `frontageSpec`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_griffin_basin_fountain_plaza_pavilion';

const VS = 1 / 16;
const W = 160;
const H = 188;
const D = 160;

const A = 20;
const B = 140;
const C = 20;
const D_WALL = 140;
const MID = 80;
const GRADE = 14;
const PLATE = 86;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  lowerBasin: Object.freeze({
    shape: 'octagon',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 19 * VS,
    outerRadiusMeters: 24 * VS,
    floorY: (20 - GRADE) * VS,
    rimY: (30 - GRADE) * VS,
    waterSurfaceY: (28 - GRADE) * VS,
  }),
  upperBasin: Object.freeze({
    shape: 'octagon',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 10 * VS,
    outerRadiusMeters: 13 * VS,
    floorY: (47 - GRADE) * VS,
    rimY: (53 - GRADE) * VS,
    waterSurfaceY: (51 - GRADE) * VS,
  }),
  spouts: Object.freeze([
    Object.freeze({ id: 'griffin_crown_spout', position: Object.freeze([0, (61 - GRADE) * VS, 3 * VS]), target: 'upperBasin' }),
    Object.freeze({ id: 'spout_north', position: Object.freeze([0, (44 - GRADE) * VS, -8 * VS]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_south', position: Object.freeze([0, (44 - GRADE) * VS, 8 * VS]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_west', position: Object.freeze([-8 * VS, (44 - GRADE) * VS, 0]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_east', position: Object.freeze([8 * VS, (44 - GRADE) * VS, 0]), target: 'lowerBasin' }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.5]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 4 * VS,
    z: (D_WALL - MID) * VS,
    widthMeters: 36 * VS,
    heightMeters: 58 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'octagonal_griffin_fountain_court',
      name: '八角狮鹫涌泉凉亭中庭',
      story: 1,
      floorY: 4 * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 8 - MID) * VS,
        maxX: (B - 8 - MID) * VS,
        minZ: (C + 8 - MID) * VS,
        maxZ: (D_WALL - 8 - MID) * VS,
      }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 5.0313 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.1313 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 5.0313 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8991, y: 0.25, z: 0.1078 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8991, y: 0.25, z: -0.6422 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8991, y: 0.25, z: 0.1078 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8991, y: 0.25, z: 1.1353 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8991, y: 0.25, z: 0.3853 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8991, y: 0.25, z: 1.1353 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6422, y: 1.1, z: 0.0578 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6422, y: 1.1, z: -0.6422 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6422, y: 1.1, z: 0.0578 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 3.9313 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 3.0813 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 3.9313 }), yaw: 6.2832 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.25, 4.1313]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.8991, 0.25, -0.6422]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.8991, 0.25, 0.3853]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.6422, 1.1, -0.6422]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.65, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.85, 3.0813]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'griffin_fountain_valve_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.875, 0.75, 1.5625]),
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: 'griffin_pavilion_weathervane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 10.6875, 0]),
    amplitude: 0.9,
    speed: 0.35,
  }),
]);

// Strictly DRY closed-shell fluid containers (initialMass === 0, zero static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.0, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.125,
      }),
    ]),
  }),
  Object.freeze({
    id: 'griffin_upper_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 65,
    spillRimY: 2.4375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'griffin_upper_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 2.4375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'griffin_crown_spout',
    kind: 'spout',
    targetContainerId: 'griffin_upper_basin',
    localPos: Object.freeze({ x: 0, y: 2.9375, z: 0.1875 }),
    direction: Object.freeze({ x: 0, y: -0.7071, z: 0.7071 }),
    flowRateLs: 2.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_north',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin',
    localPos: Object.freeze({ x: 0, y: 1.875, z: -0.5 }),
    direction: Object.freeze({ x: 0, y: -0.3, z: -0.9539 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_south',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin',
    localPos: Object.freeze({ x: 0, y: 1.875, z: 0.5 }),
    direction: Object.freeze({ x: 0, y: -0.3, z: 0.9539 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_west',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin',
    localPos: Object.freeze({ x: -0.5, y: 1.875, z: 0 }),
    direction: Object.freeze({ x: -0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_east',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'c5_civ_griffin_basin_fountain_plaza_pavilion_basin',
    localPos: Object.freeze({ x: 0.5, y: 1.875, z: 0 }),
    direction: Object.freeze({ x: 0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.5625,
  depthM: 8.5625,
  storeyHeightsM: Object.freeze([4.5]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'plaza_open_arcade',
      planeCoordM: 4.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'octagonal_arcade_arch',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'plaza_open_arcade',
      planeCoordM: -4.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'octagonal_arcade_arch',
    }),
    Object.freeze({
      side: 'left',
      kind: 'plaza_open_arcade',
      planeCoordM: -4.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'octagonal_arcade_arch',
    }),
    Object.freeze({
      side: 'right',
      kind: 'plaza_open_arcade',
      planeCoordM: 4.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.5625,
      flushFace: false,
      cornerType: 'octagonal_arcade_arch',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'plaza_arcade_south_entry',
      at: Object.freeze([0, 0.25, 4.1313]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(58 * VS).toFixed(4),
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_pavilion_north_arch',
      portId: null,
      role: 'plaza_arcade_north_entry',
      at: Object.freeze([0, 0.25, -4.1313]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(58 * VS).toFixed(4),
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_pavilion_west_arch',
      portId: null,
      role: 'plaza_arcade_west_entry',
      at: Object.freeze([-4.1313, 0.25, 0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(58 * VS).toFixed(4),
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_pavilion_east_arch',
      portId: null,
      role: 'plaza_arcade_east_entry',
      at: Object.freeze([4.1313, 0.25, 0]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(58 * VS).toFixed(4),
      thresholdY: 0.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_octagonal_fountain_terrace',
      minX: -4.0,
      maxX: 4.0,
      minZ: -4.0,
      maxZ: 4.0,
      baseY: -0.875,
      topY: 0.25,
      profile: 'stepped_octagonal_plaza_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'octagonal_plaza_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'pavilion_dressed_arcade_piers',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.25, 4.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_pavilion_lantern_sw', kind: 'lantern', at: Object.freeze([-1.5, 2.375, 4.0625]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_pavilion_lantern_se', kind: 'lantern', at: Object.freeze([1.5, 2.375, 4.0625]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_pavilion_banner_south', kind: 'banner_arm', at: Object.freeze([-1.5, 3.75, 4.1875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.6875 }),
    Object.freeze({ id: 'fix_pavilion_valve_wheel', kind: 'valve_control', at: Object.freeze([0.875, 0.75, 1.5625]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.5 }),
    Object.freeze({ id: 'fix_pavilion_weathervane', kind: 'finial_vane', at: Object.freeze([0, 10.6875, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.5 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '八角石栏涌泉广场饮水凉亭',
  nameEn: 'Griffin Basin Fountain Plaza Pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'griffin_basin_fountain_plaza_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin,
  frontageSpec,
});

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    wf(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
  };
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function fillOctagon(g, cx, cz, y0, y1, radius, color, mat = 'ashlar', hollowInner = 0) {
  const octOuter = Math.round(radius * 1.414);
  const octInner = hollowInner > 0 ? Math.round(hollowInner * 1.414) : 0;
  for (let x = cx - radius; x <= cx + radius; x++) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z++) {
      const az = Math.abs(z - cz);
      if (ax + az > octOuter) continue;
      if (hollowInner > 0 && ax < hollowInner && az < hollowInner && ax + az < octInner) continue;
      g.box(x, y0, z, x, y1, z, color, mat);
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, radius) {
  const oct = Math.round(radius * 1.414);
  for (let x = cx - radius; x <= cx + radius; x++) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z++) {
      const az = Math.abs(z - cz);
      if (ax + az > oct) continue;
      g.clearBox(x, y0, z, x, y1, z);
    }
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.bronze, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.bronze, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.gold, 'brass');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.bronze, 'forged_metal');
}

// Kinetic submesh builders (100% canonical semantic materials, zero undeclared keys!)
function buildValveWheelGrid(pal) {
  const sg = grid(10, 10, 4, VS);
  const cx = 5;
  const cy = 5;
  for (let x = 1; x <= 9; x++) {
    for (let y = 1; y <= 9; y++) {
      const r = Math.hypot(x - cx, y - cy);
      if (r >= 3.2 && r <= 4.3) {
        sg.box(x, y, 1, x, y, 2, pal.gold, 'brass');
      } else if (r <= 1.4) {
        sg.box(x, y, 0, x, y, 3, pal.bronze, 'forged_metal');
      } else if (x === cx || y === cy) {
        sg.box(x, y, 1, x, y, 2, pal.gold, 'brass');
      }
    }
  }
  return sg;
}

function buildPavilionWeathervaneGrid(pal) {
  const sg = grid(16, 14, 16, VS);
  const c = 8;
  // Vertical brass spire rod & cardinal crossbars
  sg.box(c - 1, 0, c - 1, c, 12, c, pal.gold, 'brass');
  sg.box(2, 4, c - 1, 14, 5, c, pal.bronze, 'forged_metal');
  sg.box(c - 1, 4, 2, c, 5, 14, pal.bronze, 'forged_metal');
  // Winged arrow pointer banner atop vane
  sg.box(3, 8, c - 1, 13, 10, c, pal.gold, 'brass');
  sg.box(12, 7, c - 1, 14, 11, c, pal.gold, 'brass');
  sg.box(2, 9, c - 1, 4, 12, c, pal.copperLight, 'forged_metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivot, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, pivot);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivot;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return subHandle;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Rich orthogonal paint palettes (zero flat untextured hex blocks, zero matte_voxel!)
  const plinthBase = paint('ashlar', 0x716c66, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.055 });
  const plinthDamp = paint('ashlar', 0x56554e, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 });
  const pal = {
    plinth: (x, y, z) => (y <= 6 + Math.round(Math.sin(x * 0.2 + z * 0.2) * 1.5) ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    granite: paint('ashlar', 0x938d84, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.055 }),
    stone: paint('ashlar', 0xd4c7b0, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.05 }),
    stoneSide: paint('ashlar', 0xd4c7b0, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.05 }),
    stoneDark: paint('ashlar', 0xa69984, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.055 }),
    basinInner: paint('ashlar', 0x8a867c, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.06 }),
    trim: paint('ashlar', 0xeee3ce, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.04 }),
    terracePave: paint('ashlar', 0xe2d5be, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.05 }),
    griffinStone: paint('ashlar', 0xc2b6a1, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.055 }),
    timber: paint('timber', 0x5c3c28, { plane: 'xz', plankW: 6, variance: 0.05 }),
    copper: paint('tile', 0x3f7b6d, { courseH: 6, blockW: 12, variance: 0.055 }),
    copperLight: paint('tile', 0x549584, { courseH: 6, blockW: 12, variance: 0.05 }),
    bronze: paint('metal', 0x3b352e, { variance: 0.045 }),
    gold: paint('metal', 0xd4a444, { variance: 0.045 }),
    lamp: () => 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8d0de) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid octagonal foundation & 2-step plaza terrace (gy = 0 .. 18, 100% grounded to gy = 0)
  fillOctagon(g, MID, MID, 0, GRADE, 64, pal.plinth, 'stone');
  fillOctagon(g, MID, MID, GRADE + 1, GRADE + 2, 61, pal.granite, 'stone');
  fillOctagon(g, MID, MID, GRADE + 3, GRADE + 4, 58, pal.terracePave, 'ashlar');

  // Inlaid octagonal stone compass medallion & cardinal walkway bands on terrace floor (y = 18)
  fillOctagon(g, MID, MID, GRADE + 4, GRADE + 4, 42, pal.stoneDark, 'ashlar');
  fillOctagon(g, MID, MID, GRADE + 4, GRADE + 4, 30, pal.trim, 'ashlar');
  g.box(MID - 5, GRADE + 4, C - 1, MID + 5, GRADE + 4, D_WALL + 1, pal.trim, 'ashlar');
  g.box(A - 1, GRADE + 4, MID - 5, B + 1, GRADE + 4, MID + 5, pal.trim, 'ashlar');

  // 2. Four cardinal stone arcades with stepped piers, open archways, cheek-wall entry steps & eaves cornice
  const frontW = semanticWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearW = semanticWallFrame(g, 'rear', C, 'ashlar');
  const leftW = semanticWallFrame(g, 'left', A, 'ashlar');
  const rightW = semanticWallFrame(g, 'right', B, 'ashlar');

  const faceConfigs = [
    [frontW, pal.stone],
    [rearW, pal.stone],
    [leftW, pal.stoneSide],
    [rightW, pal.stoneSide],
  ];
  for (const [wf, wallCol] of faceConfigs) {
    steppedPier(wf, { center: 56, base: GRADE + 5, spring: 60, half: 4, stone: wallCol, trim: pal.trim });
    steppedPier(wf, { center: 104, base: GRADE + 5, spring: 60, half: 4, stone: wallCol, trim: pal.trim });
    // Sculpted bronze capital collars on piers
    wf(51, 59, -4, 61, 60, 5, pal.gold, 'brass');
    wf(99, 59, -4, 109, 60, 5, pal.gold, 'brass');
    // Open stone arch ring spanning between piers (clear walk-in portal)
    archRing(wf, { center: MID, spring: 60, radius: 19, thickness: 4, depth: 6, stone: wallCol, joint: pal.stoneDark, key: pal.gold });
    // Spandrel infill masonry with subtle recessed medallion bosses
    for (let u = 56; u <= 104; u++) {
      const du = u - MID;
      const archTop = du * du <= 23 * 23 ? 60 + Math.round(Math.sqrt(23 * 23 - du * du)) : 60;
      if (archTop < 82) {
        wf(u, archTop, -4, u, 82, 0, wallCol, 'ashlar');
      }
    }
    // Carved eaves frieze, dentil corbels, exposed rafter tails & molded cornice
    wf(50, 81, -4, 110, 83, 2, pal.stoneDark, 'ashlar');
    wf(48, 84, -5, 112, 86, 5, pal.trim, 'ashlar');
    for (let u = 52; u <= 108; u += 7) {
      wf(u - 1, 78, 0, u + 1, 82, 3, pal.trim, 'ashlar');
      wf(u, 83, 2, u + 1, 85, 6, pal.timber, 'timber');
    }
    // Low stone entry cheek-blocks flanking each cardinal arch step
    wf(59, GRADE + 3, 1, 62, GRADE + 7, 4, pal.trim, 'ashlar');
    wf(98, GRADE + 3, 1, 101, GRADE + 7, 4, pal.trim, 'ashlar');
    // Warm pavilion arch lanterns on both piers
    buildLantern(wf, 56, 52, 5, pal);
    buildLantern(wf, 104, 52, 5, pal);
  }
  // Bronze dedication plaque mounted on front-right pier
  frontW(101, GRADE + 16, 4, 107, GRADE + 25, 5, pal.bronze, 'forged_metal');
  frontW(102, GRADE + 17, 5, 106, GRADE + 24, 5, pal.gold, 'brass');

  // 4 flowing heraldic civic plaza banners suspended from forged-bronze arms on the 4 cardinal faces
  frontW(51, 74, 2, 61, 75, 8, pal.gold, 'brass');
  pushCloth(rawCloths, 56, 61, D_WALL + 8, 0.65, 1.65, 0x264b7a, 0.06);
  rearW(99, 74, 2, 109, 75, 8, pal.gold, 'brass');
  pushCloth(rawCloths, 104, 61, C - 8, 0.65, 1.65, 0x264b7a, 0.06);
  leftW(51, 74, 2, 61, 75, 8, pal.gold, 'brass');
  pushCloth(rawCloths, A - 8, 61, 56, 0.65, 1.65, 0x9b2e3b, 0.06);
  rightW(99, 74, 2, 109, 75, 8, pal.gold, 'brass');
  pushCloth(rawCloths, B + 8, 61, 104, 0.65, 1.65, 0x9b2e3b, 0.06);

  // 3. Diagonal octagonal stone balustrades, pierced balusters & upper spandrel beams connecting the 8 piers
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const gx = Math.round(MID + sx * (24 + t * 32));
      const gz = Math.round(MID + sz * (56 - t * 32));
      g.box(gx - 2, 0, gz - 2, gx + 2, GRADE + 6, gz + 2, pal.plinth, 'stone');
      g.box(gx - 2, GRADE + 5, gz - 2, gx + 2, GRADE + 8, gz + 2, pal.stoneDark, 'ashlar');
      g.box(gx - 2, GRADE + 19, gz - 2, gx + 2, GRADE + 21, gz + 2, pal.trim, 'ashlar');
      if (i % 5 === 0) {
        g.box(gx - 1, GRADE + 9, gz - 1, gx + 1, GRADE + 18, gz + 1, pal.stone, 'ashlar');
      }
      g.box(gx - 2, 76, gz - 2, gx + 2, 83, gz + 2, pal.stone, 'ashlar');
      g.box(gx - 3, 84, gz - 3, gx + 3, 86, gz + 3, pal.trim, 'ashlar');
    }
  }

  // 4. TWO-TIER SCULPTED GRIFFIN FOUNTAIN BASIN CAVITIES (100% DRY CLOSED-SHELL, ZERO STATIC WATER!)
  // 4a. Lower Octagonal Main Basin (outer r = 24, hollow inner cavity r = 19, floor y = 20, rim y = 30)
  fillOctagon(g, MID, MID, 0, 19, 25, pal.plinth, 'stone');
  fillOctagon(g, MID, MID, 19, 20, 24, pal.basinInner, 'stone');
  fillOctagon(g, MID, MID, 21, 29, 24, pal.stone, 'ashlar', 19);
  // Subtle molded lower basin base ring & overhanging coping lip (y = 29..30)
  fillOctagon(g, MID, MID, 20, 21, 26, pal.stoneDark, 'ashlar', 23);
  fillOctagon(g, MID, MID, 29, 30, 25, pal.trim, 'ashlar', 19);
  // Guarantee clean empty DRY lower basin cavity (y = 21..32, inner r = 18)
  clearOctagon(g, MID, MID, 21, 32, 18);
  // Bronze hydraulic intake pipe flange on SE lower basin exterior for kinetic `griffin_fountain_valve_wheel`
  g.box(MID + 12, 22, MID + 20, MID + 16, 28, MID + 25, pal.bronze, 'forged_metal');

  // 4b. Central Fluted Pedestal & 4 Winged Griffin Relief Brackets + Brass Spouts (y = 20..46)
  fillOctagon(g, MID, MID, 20, 24, 9, pal.stoneDark, 'ashlar');
  fillOctagon(g, MID, MID, 25, 44, 6, pal.griffinStone, 'ashlar');
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    g.box(MID + dx * 6 - 2, 26, MID + dz * 6 - 2, MID + dx * 6 + 2, 43, MID + dz * 6 + 2, pal.griffinStone, 'ashlar');
    g.box(MID + dx * 8 - 1, 42, MID + dz * 8 - 1, MID + dx * 8 + 1, 45, MID + dz * 8 + 1, pal.gold, 'brass');
  }

  // 4c. Upper Catch Basin Dish (outer r = 13, hollow inner cavity r = 10, floor y = 47, rim y = 53)
  fillOctagon(g, MID, MID, 45, 47, 13, pal.stone, 'ashlar');
  fillOctagon(g, MID, MID, 47, 47, 10, pal.basinInner, 'stone');
  fillOctagon(g, MID, MID, 48, 52, 13, pal.stone, 'ashlar', 10);
  fillOctagon(g, MID, MID, 52, 53, 14, pal.trim, 'ashlar', 10);
  // Guarantee clean empty DRY upper basin cavity (y = 48..55, inner r = 9)
  clearOctagon(g, MID, MID, 48, 55, 9);

  // 4d. Sculpted Heraldic Crowned Griffin Statue & Spout Finial rising from upper basin (y = 47..69)
  g.box(MID - 3, 47, MID - 3, MID + 3, 51, MID + 3, pal.stoneDark, 'ashlar');
  g.box(MID - 3, 52, MID - 2, MID + 3, 57, MID + 3, pal.griffinStone, 'ashlar');
  g.box(MID - 2, 58, MID - 2, MID + 2, 65, MID + 2, pal.griffinStone, 'ashlar');
  // Crowned crest & curved bronze eagle beak spout
  g.box(MID - 2, 66, MID - 1, MID + 2, 68, MID + 2, pal.gold, 'brass');
  g.box(MID - 1, 61, MID + 2, MID + 1, 63, MID + 5, pal.gold, 'brass');
  // Layered swept stone & gilded-tip griffin wings (left & right)
  for (const s of [-1, 1]) {
    g.box(MID + s * 3, 54, MID - 2, MID + s * 5, 61, MID + 1, pal.trim, 'ashlar');
    g.box(MID + s * 5, 57, MID - 3, MID + s * 7, 65, MID, pal.trim, 'ashlar');
    g.box(MID + s * 7, 62, MID - 4, MID + s * 8, 68, MID - 1, pal.gold, 'brass');
  }

  // 5. Exposed coffered octagonal timber ceiling beams at y = 84..87
  for (const [dx, dz] of [[0, 1], [1, 0]]) {
    g.box(MID - (dx ? 54 : 2), 84, MID - (dz ? 54 : 2), MID + (dx ? 54 : 2), 87, MID + (dz ? 54 : 2), pal.timber, 'timber');
  }
  fillOctagon(g, MID, MID, 84, 86, 26, pal.timber, 'timber', 22);

  // 6. Lower Octagonal Copper-Tile Roof (y = 87..126, sweeping eave kick, hollow underside)
  for (let y = 87; y <= 126; y++) {
    const t = (y - 87) / 39;
    const kick = Math.pow(1 - t, 3) * 5;
    const rad = Math.max(24, Math.round(62 - t * 38 + kick));
    const inner = Math.max(20, rad - 4);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isHip = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isHip ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col(x, y, z), isHip ? 'brass' : 'forged_metal');
      }
    }
  }

  // 7. Octagonal True-Glass Clerestory Lantern Cupola (y = 127..152) with glowing central beacon & 8 glassPanes
  const cupR = 23;
  fillOctagon(g, MID, MID, 126, 128, cupR + 2, pal.trim, 'ashlar', cupR - 3);
  fillOctagon(g, MID, MID, 150, 152, cupR + 2, pal.trim, 'ashlar', cupR - 3);

  const cupCorners = [
    [MID - 22, MID - 9], [MID - 22, MID + 9],
    [MID + 22, MID - 9], [MID + 22, MID + 9],
    [MID - 9, MID - 22], [MID + 9, MID - 22],
    [MID - 9, MID + 22], [MID + 9, MID + 22],
  ];
  for (const [cx, cz] of cupCorners) {
    g.box(cx - 1, 128, cz - 1, cx + 1, 150, cz + 1, pal.bronze, 'forged_metal');
  }
  fillOctagon(g, MID, MID, 139, 140, cupR, pal.bronze, 'forged_metal', cupR - 1);

  // Warm central glowing bronze chandelier inside clerestory cupola
  g.box(MID - 1, 144, MID - 1, MID + 1, 152, MID + 1, pal.gold, 'brass');
  g.box(MID - 4, 136, MID - 4, MID + 4, 143, MID + 4, pal.lamp, 'emissive_lamp');
  g.box(MID - 5, 135, MID - 5, MID + 5, 135, MID + 5, pal.bronze, 'forged_metal');
  g.box(MID - 5, 144, MID - 5, MID + 5, 144, MID + 5, pal.gold, 'brass');

  // Register 8 true glass panes around all 8 facets of the octagonal clerestory cupola
  const paneH = 21 * VS;
  const paneW = 18 * VS;
  const cupMidY = 139;
  pushPane(rawPanes, MID, cupMidY, MID + cupR - 1, paneW, paneH, 0, 0xb2d8e6);
  pushPane(rawPanes, MID, cupMidY, MID - cupR + 1, paneW, paneH, 0, 0xb2d8e6);
  pushPane(rawPanes, MID - cupR + 1, cupMidY, MID, paneW, paneH, Math.PI / 2, 0xb2d8e6);
  pushPane(rawPanes, MID + cupR - 1, cupMidY, MID, paneW, paneH, Math.PI / 2, 0xb2d8e6);
  const diagOff = 15.5;
  pushPane(rawPanes, MID - diagOff, cupMidY, MID - diagOff, paneW, paneH, Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID + diagOff, cupMidY, MID - diagOff, paneW, paneH, -Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID - diagOff, cupMidY, MID + diagOff, paneW, paneH, -Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID + diagOff, cupMidY, MID + diagOff, paneW, paneH, Math.PI / 4, 0xb2d8e6);

  // 4 warm cupola beacon lanterns on the 4 cardinal piers of the clerestory
  for (const [lx, lz] of [[MID, MID + cupR + 1], [MID, MID - cupR - 1], [MID - cupR - 1, MID], [MID + cupR + 1, MID]]) {
    g.box(lx - 1, 146, lz - 1, lx + 1, 148, lz + 1, pal.lamp, 'emissive_lamp');
  }

  // 8. Upper Octagonal Copper-Tile Spire Roof & Gilt Orb Pedestal (y = 153..182)
  for (let y = 153; y <= 176; y++) {
    const t = (y - 153) / 23;
    const rad = Math.max(2, Math.round(27 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    fillOctagon(g, MID, MID, y, y, rad, y % 4 === 0 ? pal.copperLight : pal.copper, 'forged_metal', inner);
  }
  g.box(MID - 2, 177, MID - 2, MID + 2, 180, MID + 2, pal.gold, 'brass');

  // Exact occupied center for glassPanes, clothParts & kinetic submeshes
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    +((gx - centerX) * VS).toFixed(5),
    +((gy - GRADE) * VS).toFixed(5),
    +((gz - centerZ) * VS).toFixed(5),
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 1,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    frontageSpec,
    moduleMeta,
    spec,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
    handle.object3D.bounds = handle.bounds;
  }

  // Attach articulated kinetic submeshes (canonical semantic materials, zero undeclared keys!)
  const valvePivot = toLocal(MID + 14, 25, MID + 26);
  const vanePivot = toLocal(MID, 187, MID);
  const subHandles = [
    attachKineticChild(handle, 'griffin_fountain_valve_wheel', buildValveWheelGrid(pal), valvePivot, ctx),
    attachKineticChild(handle, 'griffin_pavilion_weathervane', buildPavilionWeathervaneGrid(pal), vanePivot, ctx),
  ];

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }
  handle.object3D.userData.frontageSpec = frontageSpec;

  const baseDispose = handle.dispose.bind(handle);
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.3626, 12.425, 9.3626], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.8221, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -1.5618, z: 0, hx: 1.692, hz: 3.2538, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 1.732, z: 0, hx: 1.5218, hz: 3.2538, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-0.7158, 0, 0], [0.9711, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-1.5618, 0, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [1.732, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -1.8221, z: 0, hx: 1.4317, hz: 3.2538, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 1.4717, z: 0, hx: 1.7822, hz: 3.2538, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.1063, 0, 0], [0.5806, 0, 0]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-1.8221, 0, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [1.4717, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const id = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(id, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D?.userData) {
      handle.object3D.userData.frontageSpec = frontageSpec;
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (gp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (cp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
