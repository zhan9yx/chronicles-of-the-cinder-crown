/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_airship_bridge.js
 * Unified Single Gold Version (Batch L2-Arch #12) — Greyharbor Freeport Core Landmark:
 * `c9_fpt_airship_mooring_bridge` (飞艇系泊廊桥 / Airship Sky-Mooring Gantry Bridge).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero illegal/node-name material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `fabric`, `emissive_lamp`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`airship_bridge_mooring_winch` and
 *   `airship_bridge_wind_vane`, both continuous `'rotate'` with `amplitude` omitted) centered
 *   strictly on exact post-carve pivots.
 * - Eliminates monotonous horizontal striping and blank upper turret walls via orthogonal
 *   face-tangent harbor-limestone ashlar (`plane: 'xy'|'zy'|'xz'`), battered dark basalt plinths,
 *   corner quoins across all 3 storeys, riveted diagonal Warren-truss struts, brass mooring bollards,
 *   3F side & rear turret nautical windows, and hipped verdigris-copper roofs with brass hip ribs.
 * - Zero occluded `glassPanes`, zero floating `clothParts`, 100% dry shell (`0` static water),
 *   full socket union, and 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_airship_mooring_bridge';
export const entryId = id;

const VS = 0.0625;
const S = 0.12 / VS; // 1.92
const sc = (n) => Math.round(n * S);

const GRID_W = sc(140); // 269
const GRID_H = sc(128); // 246
const GRID_D = sc(112); // 215

const GRADE = 0;
const FLOOR2 = sc(34); // 65
const FLOOR3 = sc(64); // 123
const PLATE = sc(94); // 180

const WEST_X0 = sc(14); // 27
const WEST_X1 = sc(52); // 100
const EAST_X0 = sc(88); // 169
const EAST_X1 = sc(126); // 242
const PIER_Z0 = sc(18); // 35
const PIER_Z1 = sc(92); // 177

const WEST_CX = sc(33); // 63
const EAST_CX = sc(107); // 205
const MID = sc(70); // 134

const DOOR_W_CELLS = sc(18); // 35
const DOOR_H_CELLS = sc(24); // 46
const BOARD_W_CELLS = sc(20); // 38
const BOARD_H_CELLS = sc(24); // 46

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const r4 = (v) => +v.toFixed(4);
function toLocalX(gx) { return r4((gx - GRID_W * 0.5) * VS); }
function toLocalY(gy) { return r4(gy * VS); }
function toLocalZ(gz) { return r4((gz - GRID_D * 0.5) * VS); }

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) return raw(u0, v0, d0, u1, v1, d1, 0);
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((FLOOR3 - FLOOR2) * VS);
const STORY3_M = r4((PLATE - FLOOR3) * VS);

export const facadePlan = Object.freeze({
  a: WEST_X0,
  b: EAST_X1,
  c: PIER_Z0,
  d: PIER_Z1,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: Object.freeze([0.1875, 4.0625, 7.6875]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_W_CELLS * VS),
    height: r4(DOOR_H_CELLS * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: WEST_CX,
    cellY: GRADE,
    cellZ: PIER_Z1,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    r4((EAST_X1 - WEST_X0 - sc(4)) * VS),
    r4((PIER_Z1 - PIER_Z0 - sc(4)) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({ id: 'west_pier_customs_hall', name: '西桥塔底层通关与登梯大厅', floor: 0, floorY: r4(2 * VS), ceilingM: STORY1_M, kind: 'bridge_pier_hall' }),
    Object.freeze({ id: 'east_pier_winch_hall', name: '东桥塔底层绞盘与系泊值守厅', floor: 0, floorY: r4(2 * VS), ceilingM: STORY1_M, kind: 'bridge_pier_hall' }),
    Object.freeze({ id: 'second_truss_skyway_concourse', name: '二层锻铁钢木桁架候艇天桥廊道', floor: 1, floorY: STORY1_M, ceilingM: STORY2_M, kind: 'skyway_concourse' }),
    Object.freeze({ id: 'third_sky_mooring_boarding_deck', name: '三层悬挑飞艇系泊登艇栈台', floor: 2, floorY: r4(STORY1_M + STORY2_M), ceilingM: STORY3_M, kind: 'airship_mooring_deck' }),
  ]),
  doors: Object.freeze([
    Object.freeze({ id: 'west_pier_south_portal', face: 'south', floor: 0, clearWidthMeters: r4(DOOR_W_CELLS * VS), clearHeightMeters: r4(DOOR_H_CELLS * VS) }),
    Object.freeze({ id: 'east_pier_south_portal', face: 'south', floor: 0, clearWidthMeters: r4(DOOR_W_CELLS * VS), clearHeightMeters: r4(DOOR_H_CELLS * VS) }),
    Object.freeze({ id: 'upper_skyway_boarding_portal', face: 'south', floor: 2, clearWidthMeters: r4(BOARD_W_CELLS * VS), clearHeightMeters: r4(BOARD_H_CELLS * VS) }),
  ]),
});

const WINCH_NODE = 'airship_bridge_mooring_winch';
const VANE_NODE = 'airship_bridge_wind_vane';

const WINCH_PIVOT_X = toLocalX(MID);
const WINCH_PIVOT_Y = toLocalY(sc(70));
const WINCH_PIVOT_Z = toLocalZ(sc(99));

const VANE_PIVOT_X = toLocalX(EAST_CX);
const VANE_PIVOT_Y = toLocalY(sc(116));
const VANE_PIVOT_Z = toLocalZ(sc(55));

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: r4(x), y: r4(y), z: r4(z) }),
    yaw,
  });
}

const PRIMARY_AIRSHIP_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_airship_mooring_winch', kind: 'control', label: '操控系泊塔顶黄铜系缆绞盘', part: WINCH_NODE, approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(92)), 0), contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M + 1.2, toLocalZ(sc(96)), 0), exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(88)), Math.PI) }),
  Object.freeze({ id: 'sock_airship_wind_vane', kind: 'control', label: '校准飞艇廊桥风速风向标', part: VANE_NODE, approachLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(sc(72)), 0), contactLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M + 1.3, toLocalZ(sc(66)), 0), exitLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(sc(76)), Math.PI) }),
  Object.freeze({ id: 'sock_west_pier_main_portal', kind: 'door', label: '步入西桥塔通关拱门', approachLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 + sc(10)), Math.PI), contactLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1), Math.PI), exitLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 - sc(10)), Math.PI) }),
  Object.freeze({ id: 'sock_east_pier_main_portal', kind: 'door', label: '步入东桥塔值守拱门', approachLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 + sc(10)), Math.PI), contactLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1), Math.PI), exitLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 - sc(10)), Math.PI) }),
  Object.freeze({ id: 'sock_airship_dispatch_schedule_board', kind: 'text', label: '查阅飞艇云泊班次与风况牌', approachLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 0, toLocalZ(PIER_Z1 + sc(9)), Math.PI), contactLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 1.5, toLocalZ(PIER_Z1 + sc(2)), Math.PI), exitLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 0, toLocalZ(PIER_Z1 + sc(12)), 0) }),
  Object.freeze({ id: 'sock_airship_dockmaster_station', kind: 'station', label: '使用飞艇廊桥调度值守台', approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(60)), 0), contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(56)), 0), exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(64)), Math.PI) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 7.05 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 6.15 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 7.05 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4107, y: 1.65, z: -0.056 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4107, y: 1.65, z: -0.756 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4107, y: 1.65, z: -0.056 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.6459, y: 0.75, z: -0.434 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.6459, y: 0.75, z: -1.134 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6459, y: 0.75, z: -0.434 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_AIRSHIP_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 3,
  floors: 3,
  isPureEmptyShell: true,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'airship_mooring_winch_control', kind: 'control', socket: 'sock_airship_mooring_winch', node: WINCH_NODE, at: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]) }),
    Object.freeze({ id: 'airship_wind_vane_control', kind: 'control', socket: 'sock_airship_wind_vane', node: VANE_NODE, at: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]) }),
    Object.freeze({ id: 'west_pier_main_portal', kind: 'door', socket: 'sock_west_pier_main_portal', at: Object.freeze([toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1)]) }),
    Object.freeze({ id: 'east_pier_main_portal', kind: 'door', socket: 'sock_east_pier_main_portal', at: Object.freeze([toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1)]) }),
    Object.freeze({ id: 'airship_dispatch_schedule_board', kind: 'text', socket: 'sock_airship_dispatch_schedule_board', at: Object.freeze([toLocalX(WEST_CX + sc(14)), 1.5, toLocalZ(PIER_Z1 + sc(2))]) }),
    Object.freeze({ id: 'airship_dockmaster_station', kind: 'station', domain: 'navigation', socket: 'sock_airship_dockmaster_station', at: Object.freeze([toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(56))]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.0,
  depthM: 11.4375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'sky_pier_harbor_front', planeCoordM: 5.7188, normal: Object.freeze([0, 0, 1]), spanM: 14.0, flushFace: false, cornerType: 'twin_pier_gantry_jetty' }),
    Object.freeze({ side: 'rear', kind: 'sky_pier_thoroughfare', planeCoordM: -5.7188, normal: Object.freeze([0, 0, -1]), spanM: 14.0, flushFace: false, cornerType: 'twin_pier_arch_rear' }),
    Object.freeze({ side: 'left', kind: 'freestanding_pier_flank', planeCoordM: -7.0, normal: Object.freeze([-1, 0, 0]), spanM: 11.4375, flushFace: false, cornerType: 'quoined_bridge_pier' }),
    Object.freeze({ side: 'right', kind: 'freestanding_pier_flank', planeCoordM: 7.0, normal: Object.freeze([1, 0, 0]), spanM: 11.4375, flushFace: false, cornerType: 'quoined_bridge_pier' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_west_pier_main_portal', portId: 'west_pier_main_portal', role: 'west_pier_portal', at: Object.freeze([toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1)]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(DOOR_W_CELLS * VS), clearHeightM: r4(DOOR_H_CELLS * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_east_pier_main_portal', portId: 'east_pier_main_portal', role: 'east_pier_portal', at: Object.freeze([toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1)]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(DOOR_W_CELLS * VS), clearHeightM: r4(DOOR_H_CELLS * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: null, role: 'central_harbor_arch_passage', at: Object.freeze([0, 0.75, 6.15]), normal: Object.freeze([0, 0, 1]), clearWidthM: 4.3, clearHeightM: 3.3, thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_airship_bridge_twin_piers', minX: -7.0, maxX: 7.0, minZ: -5.7188, maxZ: 5.7188, baseY: 0, topY: 0.125, profile: 'twin_harbor_bridge_pier_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'pier_battered_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([0, 0.75]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'pier_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.75, 11.25]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_airship_mooring_winch', kind: 'winch_drum', at: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]), normal: Object.freeze([0, 0, 1]), clearanceM: 8.375 }),
    Object.freeze({ id: 'fix_airship_wind_vane', kind: 'weathervane', at: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]), normal: Object.freeze([0, 1, 0]), clearanceM: 13.9375 }),
    Object.freeze({ id: 'fix_airship_schedule_board', kind: 'plaque', at: Object.freeze([toLocalX(WEST_CX + sc(14)), 1.5, toLocalZ(PIER_Z1 + sc(2))]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.5 }),
    Object.freeze({ id: 'fix_airship_jetty_beacon_w', kind: 'lantern', at: Object.freeze([toLocalX(sc(47)), toLocalY(FLOOR3 + sc(11)), toLocalZ(sc(103))]), normal: Object.freeze([0, 0, 1]), clearanceM: 8.9 }),
    Object.freeze({ id: 'fix_airship_jetty_beacon_e', kind: 'lantern', at: Object.freeze([toLocalX(sc(93)), toLocalY(FLOOR3 + sc(11)), toLocalZ(sc(103))]), normal: Object.freeze([0, 0, 1]), clearanceM: 8.9 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '飞艇系泊廊桥',
  nameEn: 'Airship Sky-Mooring Gantry Bridge',
  pack: 'pack_c9_grand_freeport_landmarks',
  buildingRole: 'airship_mooring_bridge',
  massingTopology: 'gantry_bridge',
  stories: 3,
  floors: 3,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

// Continuous rotate parts omit `amplitude` per Skill 24 v1.6 (`SurfaceSpec` compliance)
export const kineticParts = Object.freeze([
  Object.freeze({ node: WINCH_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]), speed: 0.55 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]), speed: 0.4 }),
]);

export const fluidContainers = Object.freeze([]);

const PAL = Object.freeze({
  plinthStone: 0x525860,
  harborStoneA: 0xa49e90,
  harborStoneB: 0x8e887b,
  quoinStone: 0xbcb6a6,
  corniceStone: 0xc9c2b2,
  ironDark: 0x2c323a,
  ironMid: 0x444e5a,
  brassGold: 0xcf9f46,
  verdigrisDome: 0x4e7e72,
  verdigrisDark: 0x385c54,
  teakDeck: 0x734f33,
  teakBeam: 0x4e3420,
  floorStone: 0x75787c,
  cobaltBanner: 0x224672,
  lampGlow: 0xffc666,
});

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftBuffersToPivot(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffersToPivot(bufs, (occ.cx - pivotVox[0]) * VS, (occ.minY - pivotVox[1]) * VS, (occ.cz - pivotVox[2]) * VS);
  return {
    name: childName,
    type: 'Group',
    position: _makeVec3(worldPos[0], worldPos[1], worldPos[2]),
    quaternion: _makeQuat(0, 0, 0, 1),
    updateMatrix() {},
    buffers: bufs,
    children: [],
  };
}

function buildAirshipKineticSubmeshes(ironMetal, brassMetal, verdigrisTile, teakCraft, winchPos, vanePos, finishOpts) {
  // 1. `airship_bridge_mooring_winch`: Rotating brass-flanged mooring cable drum + iron gear spokes
  const wg = new VoxelCraftGrid(28, 16, 16, { voxelSizeMeters: VS });
  wg.box(1, 6, 6, 26, 9, 9, ironMetal, MAT_IRON); // central steel axle
  wg.box(4, 4, 4, 23, 11, 11, teakCraft, MAT_TIMBER); // coiled mooring hawser
  // Flanking spoked brass brake drums
  for (const fx of [2, 24]) {
    wg.box(fx, 2, 2, fx + 1, 13, 13, brassMetal, MAT_BRASS);
    wg.box(fx, 7, 1, fx + 1, 8, 14, ironMetal, MAT_FORGED);
    wg.box(fx, 1, 7, fx + 1, 14, 8, ironMetal, MAT_FORGED);
  }
  const winchChild = buildCompactKineticChild(WINCH_NODE, wg, [14, 8, 8], winchPos, finishOpts);

  // 2. `airship_bridge_wind_vane`: Rotating brass & verdigris airship directional vane + wind-cup crossbars
  const vg = new VoxelCraftGrid(36, 28, 24, { voxelSizeMeters: VS });
  vg.box(17, 0, 11, 19, 25, 13, brassMetal, MAT_BRASS); // vertical bronze spindle
  vg.box(5, 14, 11, 31, 17, 13, brassMetal, MAT_BRASS); // main vane spar
  vg.box(27, 12, 10, 34, 19, 14, verdigrisTile, MAT_TILE); // arrow-head airship rudder tip
  vg.box(2, 10, 11, 9, 21, 13, PAL.cobaltBanner, MAT_FABRIC); // cobalt tailfin banner blade
  // Anemometer spinning cross-arms with brass wind cups
  vg.box(17, 22, 2, 19, 24, 21, ironMetal, MAT_FORGED);
  vg.box(8, 22, 11, 28, 24, 13, ironMetal, MAT_FORGED);
  for (const [cx, cz] of [[18, 2], [18, 21], [8, 12], [28, 12]]) {
    vg.box(cx - 1, 21, cz - 1, cx + 1, 25, cz + 1, brassMetal, MAT_BRASS);
  }
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [18, 12, 12], vanePos, finishOpts);

  return [winchChild, vaneChild];
}

function carveNauticalWindowNS(g, cx, y0, y1, wallZ, outDir, halfW, matFrame, matAccent, panesRaw, tint) {
  const zMin = Math.min(wallZ - outDir * sc(4), wallZ + outDir * sc(2));
  const zMax = Math.max(wallZ - outDir * sc(4), wallZ + outDir * sc(2));
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y1, zMax);

  const zOut = wallZ + outDir * 2;
  const zIn = wallZ - outDir * 2;
  const zb0 = Math.min(zIn, zOut);
  const zb1 = Math.max(zIn, zOut);
  g.box(cx - halfW - 2, y0 - 2, zb0, cx + halfW + 2, y0, zb1 + (outDir > 0 ? 1 : 0), matAccent, MAT_BRASS);
  g.box(cx - halfW - 2, y1, zb0, cx + halfW + 2, y1 + 2, zb1 + (outDir > 0 ? 1 : 0), matAccent, MAT_BRASS);
  g.box(cx - halfW - 2, y0, zb0, cx - halfW, y1, zb1, matFrame, MAT_FORGED);
  g.box(cx + halfW, y0, zb0, cx + halfW + 2, y1, zb1, matFrame, MAT_FORGED);

  // Exterior mullion at wallZ + outDir * 0, glass recessed cleanly behind at wallZ - outDir * 3
  const mz = wallZ;
  g.box(cx, y0 + 1, mz, cx + 1, y1 - 1, mz, matFrame, MAT_FORGED);
  g.box(cx - halfW + 1, Math.round((y0 + y1) * 0.5), mz, cx + halfW - 1, Math.round((y0 + y1) * 0.5), mz, matAccent, MAT_BRASS);

  panesRaw.push({
    gx: cx,
    gy: (y0 + y1) * 0.5,
    gz: wallZ - outDir * 3.5,
    wCells: halfW * 2 - 1,
    hCells: y1 - y0 - 1,
    rotY: outDir > 0 ? 0 : Math.PI,
    tint,
  });
}

function carveNauticalWindowEW(g, wallX, outDir, y0, y1, cz, halfW, matFrame, matAccent, panesRaw, tint) {
  const xMin = Math.min(wallX - outDir * sc(4), wallX + outDir * sc(2));
  const xMax = Math.max(wallX - outDir * sc(4), wallX + outDir * sc(2));
  g.clearBox(xMin, y0, cz - halfW, xMax, y1, cz + halfW);

  const xOut = wallX + outDir * 2;
  const xIn = wallX - outDir * 2;
  const xb0 = Math.min(xIn, xOut);
  const xb1 = Math.max(xIn, xOut);
  g.box(xb0, y0 - 2, cz - halfW - 2, xb1 + (outDir > 0 ? 1 : 0), y0, cz + halfW + 2, matAccent, MAT_BRASS);
  g.box(xb0, y1, cz - halfW - 2, xb1 + (outDir > 0 ? 1 : 0), y1 + 2, cz + halfW + 2, matAccent, MAT_BRASS);
  g.box(xb0, y0, cz - halfW - 2, xb1, y1, cz - halfW, matFrame, MAT_FORGED);
  g.box(xb0, y0, cz + halfW, xb1, y1, cz + halfW + 2, matFrame, MAT_FORGED);

  const mx = wallX;
  g.box(mx, y0 + 1, cz, mx, y1 - 1, cz + 1, matFrame, MAT_FORGED);
  g.box(mx, Math.round((y0 + y1) * 0.5), cz - halfW + 1, mx, Math.round((y0 + y1) * 0.5), cz + halfW - 1, matAccent, MAT_BRASS);

  panesRaw.push({
    gx: wallX - outDir * 3.5,
    gy: (y0 + y1) * 0.5,
    gz: cz,
    wCells: halfW * 2 - 1,
    hCells: y1 - y0 - 1,
    rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
    tint,
  });
}

function _buildRoomKitBase(buildId = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  // Orthogonal face-tangent harbor-limestone painters (eliminates monotonous horizontal striping!)
  const ashlarXY = paint('ashlar', PAL.harborStoneA, { plane: 'xy', variance: 0.085 });
  const ashlarZY = paint('ashlar', PAL.harborStoneA, { plane: 'zy', variance: 0.085 });
  const ashlarXZ = paint('ashlar', PAL.floorStone, { plane: 'xz', variance: 0.08 });
  const quoinAshlar = paint('ashlar', PAL.quoinStone, { plane: 'xy', variance: 0.065 });
  const plinthAshlar = paint('ashlar', PAL.plinthStone, { plane: 'xy', variance: 0.08 });
  const reliefStone = paint('ashlar', PAL.harborStoneA, { plane: 'xy', variance: 0.07 });
  const reliefJoint = paint('ashlar', PAL.plinthStone, { plane: 'xy', variance: 0.06 });
  const ironMetal = paint('metal', PAL.ironDark);
  const ironMidMetal = paint('metal', PAL.ironMid);
  const brassMetal = paint('metal', PAL.brassGold);
  const teakCraft = paint('timber', PAL.teakDeck);
  const teakBeamCraft = paint('timber', PAL.teakBeam);
  const verdigrisTile = paint('tile', PAL.verdigrisDome);
  const verdigrisDark = paint('tile', PAL.verdigrisDark);

  const panesRaw = [];

  // =========================================================================
  // 1. FLUSH HARBOR STONE PLINTH & CENTRAL PASSAGE PAVING (Y = 0..2)
  // =========================================================================
  g.box(WEST_X0 - sc(2), 0, PIER_Z0 - sc(2), EAST_X1 + sc(2), sc(1), PIER_Z1 + sc(2), ashlarXZ, MAT_STONE);
  g.box(WEST_X0, 0, PIER_Z1 + sc(2), EAST_X1, 0, PIER_Z1 + sc(8), plinthAshlar, MAT_STONE);
  g.box(WEST_X0, 0, PIER_Z0 - sc(8), EAST_X1, 0, PIER_Z0 - sc(2), plinthAshlar, MAT_STONE);
  // Central harbor wheel-track flagstones & brass drainage strips through arch passage
  g.box(WEST_X1 + 2, sc(1), PIER_Z0 - sc(1), EAST_X0 - 2, sc(1), PIER_Z1 + sc(1), plinthAshlar, MAT_STONE);
  for (const gx of [WEST_X1 + 10, EAST_X0 - 10]) {
    g.box(gx - 1, sc(1), PIER_Z0, gx + 1, sc(1), PIER_Z1, ironMetal, MAT_IRON);
  }

  // =========================================================================
  // 2. TWIN STONE BRIDGE PIERS (STORY 1: Y = 2..FLOOR2, PURE EMPTY HALLS)
  // =========================================================================
  const T = sc(3); // 6 cells
  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    g.box(px0, sc(1), PIER_Z0, px1, FLOOR2, PIER_Z0 + T, ashlarXY, MAT_ASHLAR);
    g.box(px0, sc(1), PIER_Z1 - T, px1, FLOOR2, PIER_Z1, ashlarXY, MAT_ASHLAR);
    g.box(px0, sc(1), PIER_Z0, px0 + T, FLOOR2, PIER_Z1, ashlarZY, MAT_ASHLAR);
    g.box(px1 - T, sc(1), PIER_Z0, px1, FLOOR2, PIER_Z1, ashlarZY, MAT_ASHLAR);
    // Battered sea-stone plinth skirt
    g.box(px0 - sc(1), 0, PIER_Z0 - sc(1), px1 + sc(1), sc(6), PIER_Z0 + sc(1), plinthAshlar, MAT_STONE);
    g.box(px0 - sc(1), 0, PIER_Z1 - sc(1), px1 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar, MAT_STONE);
    g.box(px0 - sc(1), 0, PIER_Z0 - sc(1), px0 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar, MAT_STONE);
    g.box(px1 - sc(1), 0, PIER_Z0 - sc(1), px1 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar, MAT_STONE);
    // Alternating corner ashlar quoins
    for (let y = sc(2); y < FLOOR2; y += sc(6)) {
      g.box(px0 - sc(1), y, PIER_Z0 - sc(1), px0 + sc(3), y + sc(3), PIER_Z0 + sc(3), quoinAshlar, MAT_ASHLAR);
      g.box(px1 - sc(3), y, PIER_Z0 - sc(1), px1 + sc(1), y + sc(3), PIER_Z0 + sc(3), quoinAshlar, MAT_ASHLAR);
      g.box(px0 - sc(1), y, PIER_Z1 - sc(3), px0 + sc(3), y + sc(3), PIER_Z1 + sc(1), quoinAshlar, MAT_ASHLAR);
      g.box(px1 - sc(3), y, PIER_Z1 - sc(3), px1 + sc(1), y + sc(3), PIER_Z1 + sc(1), quoinAshlar, MAT_ASHLAR);
    }
    g.clearBox(px0 + T + 1, sc(2), PIER_Z0 + T + 1, px1 - T - 1, FLOOR2 - 1, PIER_Z1 - T - 1);
  }

  // Grand Vaulted Central Harbor Arch spanning between West & East piers
  g.box(WEST_X1, sc(28), PIER_Z0 + sc(4), EAST_X0, FLOOR2, PIER_Z1 - sc(4), ashlarXY, MAT_ASHLAR);
  for (let step = 0; step < 16; step += 1) {
    const ay = sc(20) + step;
    const inset = 16 - step;
    g.box(WEST_X1, ay, PIER_Z0 + sc(4), WEST_X1 + inset, ay + 1, PIER_Z1 - sc(4), plinthAshlar, MAT_STONE);
    g.box(EAST_X0 - inset, ay, PIER_Z0 + sc(4), EAST_X0, ay + 1, PIER_Z1 - sc(4), plinthAshlar, MAT_STONE);
  }
  // Coffered bronze arch ribs inside the central harbor passage vault
  for (const rz of [PIER_Z0 + sc(12), sc(55), PIER_Z1 - sc(12)]) {
    g.box(WEST_X1, sc(27), rz - 1, EAST_X0, sc(28), rz + 1, brassMetal, MAT_BRASS);
  }
  g.box(MID - sc(2), sc(27), PIER_Z0 + sc(3), MID + sc(2), sc(33), PIER_Z0 + sc(5), brassMetal, MAT_BRASS);
  g.box(MID - sc(2), sc(27), PIER_Z1 - sc(5), MID + sc(2), sc(33), PIER_Z1 - sc(3), brassMetal, MAT_BRASS);

  // ArchitecturalRelief: carved arch rings & stepped piers (100% canonical MAT_ASHLAR)
  const archSouth = typedWallFrame(g, 'front', PIER_Z1 - sc(4), MAT_ASHLAR);
  archRing(archSouth, { center: MID, spring: sc(18), radius: sc(16), thickness: 5, depth: 3, stone: reliefStone, joint: reliefJoint, key: brassMetal });
  const archNorth = typedWallFrame(g, 'rear', PIER_Z0 + sc(4), MAT_ASHLAR);
  archRing(archNorth, { center: MID, spring: sc(18), radius: sc(16), thickness: 5, depth: 3, stone: reliefStone, joint: reliefJoint, key: brassMetal });

  const southPierWall = typedWallFrame(g, 'front', PIER_Z1, MAT_ASHLAR);
  for (const cx of [WEST_CX, EAST_CX]) {
    const halfDoor = Math.floor(DOOR_W_CELLS / 2);
    steppedPier(southPierWall, { center: cx - halfDoor - 4, base: sc(2), spring: sc(2) + DOOR_H_CELLS, half: 3, stone: reliefStone, trim: quoinAshlar });
    steppedPier(southPierWall, { center: cx + halfDoor + 4, base: sc(2), spring: sc(2) + DOOR_H_CELLS, half: 3, stone: reliefStone, trim: quoinAshlar });
  }

  // =========================================================================
  // 3. STORY 2 RIVETED IRON & TIMBER TRUSS SKYWAY CONCOURSE (Y = FLOOR2..FLOOR3)
  // =========================================================================
  const SKY_Z0 = sc(24);
  const SKY_Z1 = sc(86);
  g.box(WEST_X0 - sc(1), FLOOR2 - sc(2), SKY_Z0 - sc(1), EAST_X1 + sc(1), FLOOR2 - 1, SKY_Z1 + sc(1), ironMetal, MAT_FORGED);
  g.box(WEST_X0 - sc(1), FLOOR2, SKY_Z0 - sc(1), EAST_X1 + sc(1), FLOOR2, SKY_Z1 + sc(1), brassMetal, MAT_BRASS);
  g.box(WEST_X0 + sc(2), FLOOR2 - 1, SKY_Z0 + sc(2), EAST_X1 - sc(2), FLOOR2 - 1, SKY_Z1 - sc(2), teakCraft, MAT_TIMBER);

  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    g.box(px0, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z0 + T, ashlarXY, MAT_ASHLAR);
    g.box(px0, FLOOR2 + 1, SKY_Z1 - T, px1, FLOOR3, SKY_Z1, ashlarXY, MAT_ASHLAR);
    g.box(px0, FLOOR2 + 1, SKY_Z0, px0 + T, FLOOR3, SKY_Z1, ashlarZY, MAT_ASHLAR);
    g.box(px1 - T, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z1, ashlarZY, MAT_ASHLAR);
    // 2F corner quoins
    for (let y = FLOOR2 + 4; y < FLOOR3 - 4; y += sc(6)) {
      g.box(px0 - 1, y, SKY_Z0 - 1, px0 + sc(2), y + sc(3), SKY_Z0 + sc(2), quoinAshlar, MAT_ASHLAR);
      g.box(px1 - sc(2), y, SKY_Z0 - 1, px1 + 1, y + sc(3), SKY_Z0 + sc(2), quoinAshlar, MAT_ASHLAR);
      g.box(px0 - 1, y, SKY_Z1 - sc(2), px0 + sc(2), y + sc(3), SKY_Z1 + 1, quoinAshlar, MAT_ASHLAR);
      g.box(px1 - sc(2), y, SKY_Z1 - sc(2), px1 + 1, y + sc(3), SKY_Z1 + 1, quoinAshlar, MAT_ASHLAR);
    }
  }

  // Riveted Warren-truss iron skyway girders & diagonal X-braces
  g.box(WEST_X1, FLOOR2 + 1, SKY_Z0, EAST_X0, FLOOR2 + sc(9), SKY_Z0 + sc(2), ironMidMetal, MAT_FORGED);
  g.box(WEST_X1, FLOOR2 + 1, SKY_Z1 - sc(2), EAST_X0, FLOOR2 + sc(9), SKY_Z1, ironMidMetal, MAT_FORGED);
  g.box(WEST_X1, FLOOR3 - sc(5), SKY_Z0, EAST_X0, FLOOR3, SKY_Z0 + sc(2), ironMetal, MAT_FORGED);
  g.box(WEST_X1, FLOOR3 - sc(5), SKY_Z1 - sc(2), EAST_X0, FLOOR3, SKY_Z1, ironMetal, MAT_FORGED);
  for (let gx = WEST_X1; gx <= EAST_X0; gx += sc(12)) {
    g.box(gx - sc(1), FLOOR2 + 1, SKY_Z0 - sc(1), gx + sc(1), FLOOR3, SKY_Z0 + sc(2), ironMetal, MAT_FORGED);
    g.box(gx - sc(1), FLOOR2 + 1, SKY_Z1 - sc(2), gx + sc(1), FLOOR3, SKY_Z1 + sc(1), ironMetal, MAT_FORGED);
    g.box(gx - sc(1), FLOOR2 + sc(8), SKY_Z0 - sc(1), gx + sc(1), FLOOR2 + sc(10), SKY_Z0, brassMetal, MAT_BRASS);
    g.box(gx - sc(1), FLOOR2 + sc(8), SKY_Z1, gx + sc(1), FLOOR2 + sc(10), SKY_Z1 + sc(1), brassMetal, MAT_BRASS);
  }
  // Diagonal iron Warren-truss chords across the central skyway bays
  for (let bay = 0; bay < 3; bay += 1) {
    const bx0 = WEST_X1 + bay * sc(12);
    for (let s = 0; s <= 12; s += 1) {
      const dx = Math.round((s / 12) * sc(12));
      const dy = Math.round((s / 12) * sc(16));
      g.box(bx0 + dx - 1, FLOOR2 + sc(9) + dy, SKY_Z0, bx0 + dx + 1, FLOOR2 + sc(9) + dy + 2, SKY_Z0 + 1, ironMetal, MAT_IRON);
      g.box(bx0 + dx - 1, FLOOR2 + sc(9) + dy, SKY_Z1 - 1, bx0 + dx + 1, FLOOR2 + sc(9) + dy + 2, SKY_Z1, ironMetal, MAT_IRON);
    }
  }
  g.clearBox(WEST_X0 + T + 1, FLOOR2, SKY_Z0 + T + 1, EAST_X1 - T - 1, FLOOR3 - 1, SKY_Z1 - T - 1);

  // =========================================================================
  // 4. STORY 3 SKY-MOORING BOARDING DECK, CANTILEVERED JETTY & TWIN TURRETS
  // =========================================================================
  g.box(WEST_X0 - sc(1), FLOOR3 - sc(2), SKY_Z0 - sc(1), EAST_X1 + sc(1), FLOOR3 - 1, SKY_Z1 + sc(1), ironMetal, MAT_FORGED);
  g.box(WEST_X0 + sc(2), FLOOR3 - 1, SKY_Z0 + sc(2), EAST_X1 - sc(2), FLOOR3 - 1, SKY_Z1 - sc(2), teakCraft, MAT_TIMBER);

  const JETTY_X0 = sc(46);
  const JETTY_X1 = sc(94);
  const JETTY_Z1 = sc(105);
  g.box(JETTY_X0, FLOOR3 - sc(2), SKY_Z1, JETTY_X1, FLOOR3 - 1, JETTY_Z1, ironMetal, MAT_FORGED);
  g.box(JETTY_X0 + sc(1), FLOOR3 - 1, SKY_Z1, JETTY_X1 - sc(1), FLOOR3 - 1, JETTY_Z1 - sc(1), teakCraft, MAT_TIMBER);
  // Sculpted iron corbel brackets supporting the cantilevered airship jetty
  for (const jx of [JETTY_X0 + sc(3), MID - sc(12), MID + sc(12), JETTY_X1 - sc(3)]) {
    g.box(jx - sc(1), FLOOR3 - sc(10), SKY_Z1, jx + sc(1), FLOOR3 - 1, SKY_Z1 + sc(5), ironMetal, MAT_FORGED);
    g.box(jx - sc(1), FLOOR3 - sc(5), SKY_Z1 + sc(5), jx + sc(1), FLOOR3 - 1, SKY_Z1 + sc(13), ironMetal, MAT_FORGED);
    g.box(jx - 1, FLOOR3 - sc(5), SKY_Z1 + sc(11), jx + 1, FLOOR3 - sc(3), SKY_Z1 + sc(13), brassMetal, MAT_BRASS);
  }
  // Jetty brass handrails, iron stanchions & heavy brass airship mooring cleats/bollards
  g.box(JETTY_X0, FLOOR3 + sc(7), SKY_Z1, JETTY_X0 + sc(1), FLOOR3 + sc(8), JETTY_Z1, brassMetal, MAT_BRASS);
  g.box(JETTY_X1 - sc(1), FLOOR3 + sc(7), SKY_Z1, JETTY_X1, FLOOR3 + sc(8), JETTY_Z1, brassMetal, MAT_BRASS);
  for (let gz = SKY_Z1 + sc(2); gz <= JETTY_Z1; gz += sc(5)) {
    g.box(JETTY_X0, FLOOR3, gz, JETTY_X0 + sc(1), FLOOR3 + sc(7), gz + sc(1), ironMetal, MAT_FORGED);
    g.box(JETTY_X1 - sc(1), FLOOR3, gz, JETTY_X1, FLOOR3 + sc(7), gz + sc(1), ironMetal, MAT_FORGED);
  }
  for (const bx of [JETTY_X0 + sc(4), JETTY_X1 - sc(4)]) {
    g.box(bx - 2, FLOOR3, JETTY_Z1 - 6, bx + 2, FLOOR3 + 6, JETTY_Z1 - 2, ironMetal, MAT_IRON);
    g.box(bx - 3, FLOOR3 + 6, JETTY_Z1 - 7, bx + 3, FLOOR3 + 8, JETTY_Z1 - 1, brassMetal, MAT_BRASS);
  }
  // Fixed forged-iron A-frame stanchion pillows on jetty holding the rotating `airship_bridge_mooring_winch`
  g.box(MID - sc(7), FLOOR3, sc(97), MID - sc(5), sc(73), sc(101), ironMetal, MAT_FORGED);
  g.box(MID + sc(5), FLOOR3, sc(97), MID + sc(7), sc(73), sc(101), ironMetal, MAT_FORGED);

  // Twin Stone-and-Bronze Bridgehead Turrets with quoins, cornices, verdigris hipped roofs & brass hip ribs
  const TUR_Z0 = sc(32);
  const TUR_Z1 = sc(78);
  for (const [tx0, tx1] of [[WEST_X0 + sc(2), WEST_X1 - sc(2)], [EAST_X0 + sc(2), EAST_X1 - sc(2)]]) {
    g.box(tx0, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z0 + T, ashlarXY, MAT_ASHLAR);
    g.box(tx0, FLOOR3, TUR_Z1 - T, tx1, PLATE, TUR_Z1, ashlarXY, MAT_ASHLAR);
    g.box(tx0, FLOOR3, TUR_Z0, tx0 + T, PLATE, TUR_Z1, ashlarZY, MAT_ASHLAR);
    g.box(tx1 - T, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z1, ashlarZY, MAT_ASHLAR);
    // 3F turret corner pilasters & stringcourse belt so upper elevations have rich relief
    for (let y = FLOOR3 + 4; y < PLATE - 4; y += sc(6)) {
      g.box(tx0 - 1, y, TUR_Z0 - 1, tx0 + sc(2), y + sc(3), TUR_Z0 + sc(2), quoinAshlar, MAT_ASHLAR);
      g.box(tx1 - sc(2), y, TUR_Z0 - 1, tx1 + 1, y + sc(3), TUR_Z0 + sc(2), quoinAshlar, MAT_ASHLAR);
      g.box(tx0 - 1, y, TUR_Z1 - sc(2), tx0 + sc(2), y + sc(3), TUR_Z1 + 1, quoinAshlar, MAT_ASHLAR);
      g.box(tx1 - sc(2), y, TUR_Z1 - sc(2), tx1 + 1, y + sc(3), TUR_Z1 + 1, quoinAshlar, MAT_ASHLAR);
    }
    g.clearBox(tx0 + T + 1, FLOOR3, TUR_Z0 + T + 1, tx1 - T - 1, PLATE - 1, TUR_Z1 - T - 1);
    // Exposed timber rafter corbel dentils & iron/brass eave cornice
    for (let rx = tx0 + 4; rx <= tx1 - 4; rx += 8) {
      g.box(rx, PLATE - 5, TUR_Z0 - 2, rx + 2, PLATE - 2, TUR_Z0, teakBeamCraft, MAT_TIMBER);
      g.box(rx, PLATE - 5, TUR_Z1, rx + 2, PLATE - 2, TUR_Z1 + 2, teakBeamCraft, MAT_TIMBER);
    }
    g.box(tx0 - sc(1), PLATE - sc(1), TUR_Z0 - sc(1), tx1 + sc(1), PLATE + sc(1), TUR_Z1 + sc(1), ironMetal, MAT_FORGED);
    g.box(tx0 - sc(1), PLATE + sc(1), TUR_Z0 - sc(1), tx1 + sc(1), PLATE + sc(2), TUR_Z1 + sc(1), brassMetal, MAT_BRASS);
    for (let step = 0; step <= 14; step += 2) {
      const inset = Math.floor(sc(step) * 0.9);
      if (tx0 + inset >= tx1 - inset || TUR_Z0 + inset >= TUR_Z1 - inset) break;
      const domeColor = step % 4 === 0 ? verdigrisTile : verdigrisDark;
      g.box(tx0 + inset, PLATE + sc(2 + step), TUR_Z0 + inset, tx1 - inset, PLATE + sc(4 + step), TUR_Z1 - inset, domeColor, MAT_TILE);
      // Corner brass hip ribs climbing each verdigris turret dome
      g.box(tx0 + inset, PLATE + sc(2 + step), TUR_Z0 + inset, tx0 + inset + 2, PLATE + sc(4 + step), TUR_Z0 + inset + 2, brassMetal, MAT_BRASS);
      g.box(tx1 - inset - 2, PLATE + sc(2 + step), TUR_Z0 + inset, tx1 - inset, PLATE + sc(4 + step), TUR_Z0 + inset + 2, brassMetal, MAT_BRASS);
      g.box(tx0 + inset, PLATE + sc(2 + step), TUR_Z1 - inset - 2, tx0 + inset + 2, PLATE + sc(4 + step), TUR_Z1 - inset, brassMetal, MAT_BRASS);
      g.box(tx1 - inset - 2, PLATE + sc(2 + step), TUR_Z1 - inset - 2, tx1 - inset, PLATE + sc(4 + step), TUR_Z1 - inset, brassMetal, MAT_BRASS);
    }
  }
  // West turret brass lightning finial + glowing harbor beacon orb
  g.box(WEST_CX - sc(1), PLATE + sc(16), sc(54), WEST_CX + sc(1), PLATE + sc(22), sc(56), brassMetal, MAT_BRASS);
  g.box(WEST_CX - 2, PLATE + sc(22), sc(54), WEST_CX + 2, PLATE + sc(24), sc(56), PAL.lampGlow, MAT_LAMP);
  // East turret fixed base pedestal socket for rotating `airship_bridge_wind_vane`
  g.box(EAST_CX - 3, PLATE + sc(15), sc(54) - 1, EAST_CX + 3, PLATE + sc(17), sc(56) + 1, ironMetal, MAT_FORGED);

  // Central Level 3 Overhead Iron Gantry Archway Canopy with verdigris roof & brass crest
  g.box(WEST_X1 - sc(2), PLATE - sc(4), SKY_Z0 + sc(6), EAST_X0 + sc(2), PLATE, SKY_Z1 - sc(6), ironMetal, MAT_FORGED);
  g.box(WEST_X1 - sc(2), PLATE, SKY_Z0 + sc(8), EAST_X0 + sc(2), PLATE + sc(2), SKY_Z1 - sc(8), verdigrisTile, MAT_TILE);
  g.box(WEST_X1, PLATE + sc(2), sc(54), EAST_X0, PLATE + sc(3), sc(56), brassMetal, MAT_BRASS);
  g.box(WEST_X1 - sc(2), FLOOR3, SKY_Z1 - sc(6), MID - sc(11), PLATE - sc(4), SKY_Z1 - sc(4), ironMidMetal, MAT_FORGED);
  g.box(MID + sc(11), FLOOR3, SKY_Z1 - sc(6), EAST_X0 + sc(2), PLATE - sc(4), SKY_Z1 - sc(4), ironMidMetal, MAT_FORGED);
  g.clearBox(MID - sc(10), FLOOR3, SKY_Z1 - sc(10), MID + sc(10), FLOOR3 + BOARD_H_CELLS, SKY_Z1 + sc(2));
  g.clearBox(WEST_X1 - sc(7), FLOOR3, sc(48), WEST_X1 - 1, FLOOR3 + sc(22), sc(62));
  g.clearBox(EAST_X0 + 1, FLOOR3, sc(48), EAST_X0 + sc(7), FLOOR3 + sc(22), sc(62));

  // =========================================================================
  // 5. TRUE HOLLOWED UNOBSTRUCTED ENTRANCES & FOUR-SIDED NAUTICAL WINDOWS
  // =========================================================================
  for (const cx of [WEST_CX, EAST_CX]) {
    const dx0 = cx - Math.floor(DOOR_W_CELLS / 2);
    const dx1 = dx0 + DOOR_W_CELLS - 1;
    g.clearBox(dx0, sc(2), PIER_Z1 - sc(6), dx1, sc(1) + DOOR_H_CELLS, PIER_Z1 + sc(6));
    g.box(dx0 - sc(2), sc(1), PIER_Z1 - sc(2), dx0 - 1, sc(2) + DOOR_H_CELLS, PIER_Z1 + sc(2), ironMetal, MAT_FORGED);
    g.box(dx1 + 1, sc(1), PIER_Z1 - sc(2), dx1 + sc(2), sc(2) + DOOR_H_CELLS, PIER_Z1 + sc(2), ironMetal, MAT_FORGED);
    g.box(dx0 - sc(3), sc(2) + DOOR_H_CELLS, PIER_Z1 - sc(2), dx1 + sc(3), sc(5) + DOOR_H_CELLS, PIER_Z1 + sc(4), brassMetal, MAT_BRASS);
    // Projecting timber & verdigris rain canopy hood over each pier entrance
    g.box(dx0 - sc(3), sc(5) + DOOR_H_CELLS, PIER_Z1 + 1, dx1 + sc(3), sc(6) + DOOR_H_CELLS, PIER_Z1 + sc(4), verdigrisTile, MAT_TILE);
    const innerX = cx === WEST_CX ? WEST_X1 : EAST_X0;
    g.clearBox(innerX - sc(5), sc(2), sc(48), innerX + sc(5), sc(24), sc(62));
  }
  // Dispatch schedule board frame on west pier front wall
  g.box(WEST_CX + sc(11), sc(10), PIER_Z1, WEST_CX + sc(17), sc(18), PIER_Z1 + sc(2), teakCraft, MAT_TIMBER);
  g.box(WEST_CX + sc(11), sc(18), PIER_Z1, WEST_CX + sc(17), sc(19), PIER_Z1 + sc(3), brassMetal, MAT_BRASS);

  // Four-sided deep-recessed nautical windows (including NEW 3F side & rear turret windows!)
  carveNauticalWindowNS(g, WEST_CX, sc(12), sc(24), PIER_Z0, -1, sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowNS(g, EAST_CX, sc(12), sc(24), PIER_Z0, -1, sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowNS(g, WEST_CX, sc(44), sc(54), SKY_Z0, -1, sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowNS(g, EAST_CX, sc(44), sc(54), SKY_Z0, -1, sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowNS(g, WEST_CX, sc(74), sc(84), TUR_Z0, -1, sc(4), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowNS(g, EAST_CX, sc(74), sc(84), TUR_Z0, -1, sc(4), ironMetal, brassMetal, panesRaw, 0x9ec4d8);

  carveNauticalWindowNS(g, WEST_CX, sc(44), sc(54), SKY_Z1, 1, sc(5), ironMetal, brassMetal, panesRaw, 0xd9be8a);
  carveNauticalWindowNS(g, EAST_CX, sc(44), sc(54), SKY_Z1, 1, sc(5), ironMetal, brassMetal, panesRaw, 0xd9be8a);
  carveNauticalWindowNS(g, WEST_CX, sc(74), sc(84), TUR_Z1, 1, sc(4), ironMetal, brassMetal, panesRaw, 0xd9be8a);
  carveNauticalWindowNS(g, EAST_CX, sc(74), sc(84), TUR_Z1, 1, sc(4), ironMetal, brassMetal, panesRaw, 0xd9be8a);

  carveNauticalWindowEW(g, WEST_X0, -1, sc(12), sc(24), sc(55), sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowEW(g, WEST_X0, -1, sc(44), sc(54), sc(55), sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowEW(g, WEST_X0 + sc(2), -1, sc(74), sc(84), sc(55), sc(4), ironMetal, brassMetal, panesRaw, 0xd9be8a);

  carveNauticalWindowEW(g, EAST_X1, 1, sc(12), sc(24), sc(55), sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowEW(g, EAST_X1, 1, sc(44), sc(54), sc(55), sc(5), ironMetal, brassMetal, panesRaw, 0x9ec4d8);
  carveNauticalWindowEW(g, EAST_X1 - sc(2), 1, sc(74), sc(84), sc(55), sc(4), ironMetal, brassMetal, panesRaw, 0xd9be8a);

  // Continuous walkable L-shaped pier staircases (rise=2, run=4, width>=17 voxels -> 26.6 deg, LOD0 & LOD1 walkable)
  // West Pier F0 (y=2) -> F1 (y=64): Flight 1A north (21 steps), NW landing (y=44), Flight 1B east (10 steps)
  g.clearBox(34, FLOOR2 - sc(2), 55, 51, FLOOR2 + 1, 136);
  g.clearBox(52, FLOOR2 - sc(2), 55, 91, FLOOR2 + 1, 72);
  for (let s = 0; s < 21; s += 1) {
    const zHi = 156 - s * 4;
    const zLo = zHi - 3;
    const yTop = 2 + (s + 1) * 2;
    const yBot = Math.max(2, yTop - 4);
    g.clearBox(34, yTop + 1, zLo, 51, Math.min(FLOOR3 - sc(2) - 1, yTop + 34), zHi);
    g.box(34, yBot, zLo, 51, yTop, zHi, teakCraft, MAT_TIMBER);
  }
  g.box(34, 40, 55, 51, 44, 72, teakCraft, MAT_TIMBER);
  g.clearBox(34, 45, 55, 51, FLOOR3 - sc(2) - 1, 72);
  for (let s = 0; s < 10; s += 1) {
    const xLo = 52 + s * 4;
    const xHi = xLo + 3;
    const yTop = 44 + (s + 1) * 2;
    const yBot = Math.max(40, yTop - 4);
    g.clearBox(xLo, yTop + 1, 55, xHi, FLOOR3 - sc(2) - 1, 72);
    g.box(xLo, yBot, 55, xHi, yTop, 72, teakCraft, MAT_TIMBER);
  }
  // East Pier F1 (y=64) -> F2 (y=122): Flight 2A east (17 steps), SE landing (y=98), Flight 2B north (12 steps)
  g.clearBox(180, FLOOR3 - sc(2), 128, 231, FLOOR3 + 1, 143);
  g.clearBox(214, FLOOR3 - sc(2), 80, 231, FLOOR3 + 1, 127);
  for (let s = 0; s < 17; s += 1) {
    const xLo = 146 + s * 4;
    const xHi = xLo + 3;
    const yTop = 64 + (s + 1) * 2;
    const yBot = Math.max(64, yTop - 4);
    const clearTop = xLo >= 180 ? Math.min(PLATE - 2, yTop + 34) : FLOOR3 - sc(2) - 1;
    g.clearBox(xLo, yTop + 1, 128, xHi, clearTop, 143);
    g.box(xLo, yBot, 128, xHi, yTop, 143, teakCraft, MAT_TIMBER);
  }
  g.box(214, 94, 128, 231, 98, 143, teakCraft, MAT_TIMBER);
  g.clearBox(214, 99, 128, 231, PLATE - 2, 143);
  for (let s = 0; s < 12; s += 1) {
    const zHi = 127 - s * 4;
    const zLo = zHi - 3;
    const yTop = 98 + (s + 1) * 2;
    const yBot = Math.max(94, yTop - 4);
    g.clearBox(214, yTop + 1, zLo, 231, PLATE - 2, zHi);
    g.box(214, yBot, zLo, 231, yTop, zHi, teakCraft, MAT_TIMBER);
  }

  // Warm emissive harbor lanterns (100% canonical MAT_FORGED + MAT_LAMP)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 2, cx - dx * sc(4));
    const bx1 = Math.max(cx + 2, cx - dx * sc(4));
    const bz0 = Math.min(cz - 2, cz - dz * sc(4));
    const bz1 = Math.max(cz + 2, cz - dz * sc(4));
    g.box(bx0, cy + sc(3), bz0, bx1, cy + sc(3) + 1, bz1, PAL.ironDark, MAT_FORGED);
    g.box(cx - 2, cy - sc(2), cz - 2, cx + 2, cy - sc(2) + 1, cz + 2, PAL.ironDark, MAT_FORGED);
    g.box(cx - 2, cy - sc(1), cz - 2, cx + 2, cy + sc(2), cz + 2, PAL.lampGlow, MAT_LAMP);
  };
  for (const [lx, ly, lz, dx, dz] of [
    [WEST_CX - sc(12), sc(20), PIER_Z1 + sc(3), 0, 1],
    [WEST_CX + sc(12), sc(22), PIER_Z1 + sc(3), 0, 1],
    [EAST_CX - sc(12), sc(20), PIER_Z1 + sc(3), 0, 1],
    [EAST_CX + sc(12), sc(20), PIER_Z1 + sc(3), 0, 1],
    [WEST_CX - sc(10), sc(49), SKY_Z1 + sc(3), 0, 1],
    [WEST_CX + sc(10), sc(49), SKY_Z1 + sc(3), 0, 1],
    [EAST_CX - sc(10), sc(49), SKY_Z1 + sc(3), 0, 1],
    [EAST_CX + sc(10), sc(49), SKY_Z1 + sc(3), 0, 1],
    [WEST_X1 + sc(12), FLOOR2 + sc(12), SKY_Z1 + sc(3), 0, 1],
    [EAST_X0 - sc(12), FLOOR2 + sc(12), SKY_Z1 + sc(3), 0, 1],
    [JETTY_X0 + sc(1), FLOOR3 + sc(11), JETTY_Z1 - sc(2), 0, 0],
    [JETTY_X1 - sc(1), FLOOR3 + sc(11), JETTY_Z1 - sc(2), 0, 0],
    [WEST_CX - sc(9), sc(79), TUR_Z1 + sc(3), 0, 1],
    [WEST_CX + sc(9), sc(79), TUR_Z1 + sc(3), 0, 1],
    [EAST_CX - sc(9), sc(79), TUR_Z1 + sc(3), 0, 1],
    [EAST_CX + sc(9), sc(79), TUR_Z1 + sc(3), 0, 1],
    [WEST_X0 - sc(1), sc(49), sc(44), -1, 0],
    [EAST_X1 + sc(1), sc(49), sc(44), 1, 0],
    [WEST_CX - sc(10), sc(18), PIER_Z0 - sc(3), 0, -1],
    [EAST_CX + sc(10), sc(18), PIER_Z0 - sc(3), 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Dedicated wrought-iron & brass banner crossbars anchored to solid piers/jetty at exact cloth topY (maxGap === 0!)
  const clothRaw = [
    { gx: WEST_X1 + sc(2), gy: sc(48), gz: SKY_Z1 + sc(2), size: [0.85, 2.20], tint: PAL.cobaltBanner, amp: 0.14, phase: 0.2 },
    { gx: EAST_X0 - sc(2), gy: sc(48), gz: SKY_Z1 + sc(2), size: [0.85, 2.20], tint: PAL.cobaltBanner, amp: 0.14, phase: 1.4 },
    { gx: JETTY_X0 - sc(1), gy: sc(60), gz: JETTY_Z1 - sc(2), size: [0.75, 1.85], tint: PAL.brassGold, amp: 0.15, phase: 2.2 },
    { gx: JETTY_X1 + sc(1), gy: sc(60), gz: JETTY_Z1 - sc(2), size: [0.75, 1.85], tint: PAL.brassGold, amp: 0.15, phase: 3.1 },
  ];
  for (const c of clothRaw) {
    const halfW = Math.ceil((c.size[0] * 0.5) / VS) + 1;
    const topY = Math.round(c.gy + (c.size[1] * 0.5) / VS);
    g.box(c.gx - halfW, topY - 1, c.gz - 2, c.gx + halfW, topY + 1, c.gz + 1, ironMetal, MAT_FORGED);
    g.box(c.gx - halfW - 1, topY - 1, c.gz - 1, c.gx - halfW, topY + 1, c.gz + 1, brassMetal, MAT_BRASS);
    g.box(c.gx + halfW, topY - 1, c.gz - 1, c.gx + halfW + 1, topY + 1, c.gz + 1, brassMetal, MAT_BRASS);
  }

  // Post-carve occupied bounds measurement for 0.0000m pivot parity!
  const occ = measureOccupied(g);
  const mX = (vx) => r4((vx + 0.5 - occ.cx) * VS);
  const mY = (vy) => r4((vy - occ.minY) * VS);
  const mZ = (vz) => r4((vz + 0.5 - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.gx), mY(p.gy), mZ(p.gz)]),
        size: Object.freeze([r4(p.wCells * VS), r4(p.hCells * VS)]),
        rotation: Object.freeze([0, r4(p.rotY), 0]),
        tint: p.tint,
        opacity: 0.36,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.gx), mY(c.gy), mZ(c.gz)]),
        size: Object.freeze(c.size),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint: c.tint,
        amplitude: c.amp,
        phase: c.phase,
      })
    )
  );

  const winchPivot = Object.freeze([mX(MID), mY(sc(70)), mZ(sc(99))]);
  const vanePivot = Object.freeze([mX(EAST_CX), mY(sc(116)), mZ(sc(55))]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: WINCH_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: winchPivot, speed: 0.55 }),
    Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vanePivot, speed: 0.4 }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0, inspectGrid: undefined };

  const handle = finish(buildId, g, finishOpts, {
    roughness: 0.78,
    metalness: 0.24,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
  });

  const kineticChildren = buildAirshipKineticSubmeshes(ironMetal, brassMetal, verdigrisTile, teakCraft, winchPivot, vanePivot, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      if (this.name === name) return this;
      for (const ch of this.children || []) {
        if (ch?.name === name) return ch;
      }
      return undefined;
    };
  }

  const westStair = Object.freeze({
    x: mX(sc(24.5)),
    z: mZ(sc(60)),
    hx: r4(sc(4.5) * VS),
    hz: r4(sc(16) * VS),
    landing: 'south',
    approach: Object.freeze({ x: mX(sc(24.5)), z: mZ(sc(81)) }),
  });
  const westStairUpper = Object.freeze({
    x: mX(sc(24.5)),
    z: mZ(sc(60)),
    hx: r4(sc(4.5) * VS),
    hz: r4(sc(16) * VS),
    landing: 'north',
    approach: Object.freeze({ x: mX(sc(24.5)), z: mZ(sc(39)) }),
  });
  const eastStair = Object.freeze({
    x: mX(sc(112.5)),
    z: mZ(sc(57)),
    hx: r4(sc(4.5) * VS),
    hz: r4(sc(15) * VS),
    landing: 'north',
    approach: Object.freeze({ x: mX(sc(112.5)), z: mZ(sc(38)) }),
  });
  const pierHz = r4(((PIER_Z1 - PIER_Z0 - sc(8)) * 0.5) * VS);
  const skyHz = r4(sc(28) * VS);
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'west_pier_customs_hall',
        kind: 'bridge_pier_hall',
        floorId: 0,
        floorY: r4(2 * VS),
        ceiling: STORY1_M,
        x: mX(WEST_CX),
        z: mZ((PIER_Z0 + PIER_Z1) * 0.5),
        hx: r4(((WEST_X1 - WEST_X0 - sc(8)) * 0.5) * VS),
        hz: pierHz,
        doors: Object.freeze([
          Object.freeze({ x: mX(WEST_CX), z: mZ(PIER_Z1 - sc(8)), hx: r4(DOOR_W_CELLS * 0.5 * VS), hz: 0.5 }),
        ]),
        stairs: Object.freeze([westStair]),
      }),
      Object.freeze({
        id: 'east_pier_winch_hall',
        kind: 'bridge_pier_hall',
        floorId: 0,
        floorY: r4(2 * VS),
        ceiling: STORY1_M,
        x: mX(EAST_CX),
        z: mZ((PIER_Z0 + PIER_Z1) * 0.5),
        hx: r4(((EAST_X1 - EAST_X0 - sc(8)) * 0.5) * VS),
        hz: pierHz,
        doors: Object.freeze([
          Object.freeze({ x: mX(EAST_CX), z: mZ(PIER_Z1 - sc(8)), hx: r4(DOOR_W_CELLS * 0.5 * VS), hz: 0.5 }),
        ]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'second_truss_skyway_concourse',
        kind: 'skyway_concourse',
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        x: mX(MID),
        z: mZ(sc(60)),
        hx: r4(((EAST_X1 - WEST_X0 - sc(8)) * 0.5) * VS),
        hz: skyHz,
        doors: Object.freeze([]),
        stairs: Object.freeze([westStairUpper, eastStair]),
      }),
      Object.freeze({
        id: 'third_sky_mooring_boarding_deck',
        kind: 'airship_mooring_deck',
        floorId: 2,
        floorY: r4(STORY1_M + STORY2_M),
        ceiling: STORY3_M,
        x: mX(MID),
        z: mZ(sc(60)),
        hx: r4(((EAST_X1 - WEST_X0 - sc(8)) * 0.5) * VS),
        hz: skyHz,
        doors: Object.freeze([]),
        stairs: Object.freeze([eastStair]),
      }),
    ]),
  });

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = Object.freeze({ ...interiorMeta, shellSpec });
  handle.shellSpec = shellSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0.1875, 4.0625, 7.6875]);
const _ROOMKIT_STATUS = 'enterable';

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'bridge_pier_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -7, y: 0, z: -5.7188 }),
      max: Object.freeze({ x: 7, y: 0.05, z: 5.7188 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 2,
    revision: 1,
    tag: 'turret_verdigris_roofs',
    bounds: Object.freeze({
      min: Object.freeze({ x: -7, y: 11.25, z: -5.7188 }),
      max: Object.freeze({ x: 7, y: 14.1875, z: 5.7188 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 3,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.1875 }),
    Object.freeze({ floorId: 1, topY: 4.0625 }),
    Object.freeze({ floorId: 2, topY: 7.6875 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'west_pier_south_entry', kind: 'street', at: Object.freeze([-5.21875, 0.0625, 4.4375]) }),
    Object.freeze({ id: 'east_pier_south_entry', kind: 'street', at: Object.freeze([4.46875, 0.0625, 4.4375]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_nw_landing', kind: 'decorative', at: Object.freeze([-5.59375, 2.8125, -2.6875]) }),
    Object.freeze({ id: 'stair_se_landing', kind: 'decorative', at: Object.freeze([5.25, 6.25, 1.3125]) }),
    Object.freeze({ id: 'central_arch_passage', kind: 'decorative', at: Object.freeze([0, 0.25, -0.4375]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'bridge_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'twin_pier_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-6.625, 0.25, -4.8125]),
            Object.freeze([6.5, 0.25, 4.1875]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _AIRSHIP_ROOMS = [
  { roomId: 'f0_west_pier', floorId: 0, kind: 'hall', x: -4.28, z: -0.19, hx: 1.75, hz: 3.9, floorY: 0.1875, ceiling: 3.6 },
  { roomId: 'f0_east_pier', floorId: 0, kind: 'workshop', x: 4.28, z: -0.19, hx: 1.75, hz: 3.9, floorY: 0.1875, ceiling: 3.6 },
  { roomId: 'f1_skyway', floorId: 1, kind: 'corridor', x: 0, z: -0.375, hx: 6.0, hz: 3.2, floorY: 4.0625, ceiling: 3.4 },
  { roomId: 'f2_west_turret', floorId: 2, kind: 'office', x: -4.28, z: -0.375, hx: 1.5, hz: 2.1, floorY: 7.6875, ceiling: 3.4 },
  { roomId: 'f2_east_turret', floorId: 2, kind: 'office', x: 4.28, z: -0.6875, hx: 1.5, hz: 1.75, floorY: 7.6875, ceiling: 3.4 },
  { roomId: 'f2_central_deck', floorId: 2, kind: 'hall', x: 0, z: -0.125, hx: 2.2, hz: 2.6, floorY: 7.6875, ceiling: 3.4 },
  { roomId: 'f2_mooring_jetty', floorId: 2, kind: 'hall', x: 0, z: 4.3125, hx: 2.4, hz: 1.38, floorY: 7.6875, ceiling: 3.4 },
];
const _AIRSHIP_TARGETS = [
  { id: 'target_f0_west_pier', kind: 'room', at: [-4.28125, 0.1875, -0.1875] },
  { id: 'target_f0_east_pier', kind: 'room', at: [4.28125, 0.1875, -0.1875] },
  { id: 'target_f1_skyway', kind: 'room', at: [-0.03125, 4.0625, -0.375] },
  { id: 'target_f2_west_turret', kind: 'room', at: [-4.28125, 7.6875, -0.375] },
  { id: 'target_f2_east_turret', kind: 'room', at: [4.28125, 7.6875, -0.6875] },
  { id: 'target_f2_central_deck', kind: 'room', at: [-0.03125, 7.6875, -0.125] },
  { id: 'target_f2_mooring_jetty', kind: 'room', at: [-0.03125, 7.6875, 4.3125] },
];
const _AIRSHIP_CONNECTORS = [
  { id: 'door_f0_piers', kind: 'doorway', from: 'f0_west_pier', to: 'f0_east_pier', points: [[-3.1, 0.1875, -0.1875], [3.1, 0.1875, -0.1875]] },
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_west_pier', to: 'f1_skyway' },
  { id: 'stair_f1_f2', kind: 'stair', from: 'f1_skyway', to: 'f2_east_turret' },
  { id: 'door_f2_east_center', kind: 'doorway', from: 'f2_east_turret', to: 'f2_central_deck', points: [[3.5, 7.6875, -0.375], [1.5, 7.6875, -0.375]] },
  { id: 'door_f2_center_west', kind: 'doorway', from: 'f2_central_deck', to: 'f2_west_turret', points: [[-1.5, 7.6875, -0.375], [-3.5, 7.6875, -0.375]] },
  { id: 'door_f2_center_jetty', kind: 'doorway', from: 'f2_central_deck', to: 'f2_mooring_jetty', points: [[0, 7.6875, 1.8], [0, 7.6875, 3.6]] },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [14.0, 14.1875, 11.4376], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-4.28, 0.1875, -0.19], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-4.025, 0.1875, 0.125], yaw: 0, sizeM: [4.2, 4.5, 7.6], options: ['stair_f0_f1_flight'] },
    { id: 'stair_f1_f2', kind: 'stair', at: [2.925, 4.0625, -0.175], yaw: 0, sizeM: [6.0, 4.2, 4.8], options: ['stair_f1_f2_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.9, points: [[-1.425, 0, 3.075], [-1.425, 2.625, -3.075], [1.425, 3.875, -3.075]] },
    { id: 'stair_f1_f2_flight', kind: 'stair', widthM: 0.9, points: [[-2.275, 0, 1.675], [2.275, 2.125, 1.675], [2.275, 3.625, -1.675]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _AIRSHIP_ROOMS, connectors: _AIRSHIP_CONNECTORS, targets: _AIRSHIP_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_west_pier' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.fluidContainers = fluidContainers;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
