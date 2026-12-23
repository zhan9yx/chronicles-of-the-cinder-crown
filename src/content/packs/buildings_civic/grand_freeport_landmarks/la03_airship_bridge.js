/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_airship_bridge.js
 * Phase 2 Part B (Wave P2R13 Seat 1) Reworked Freeport Landmark Module (Track B 0.0625m):
 * `c9_fpt_airship_mooring_bridge` - 飞艇系泊廊桥
 * (Airship Sky-Mooring Gantry Bridge).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone / ashlar: harbor-limestone bridge piers, battered plinth, corner quoins & vaulted arch relief
 *  - iron / forged_metal / brass: riveted Warren-truss skyway, mooring winch, anemometer wind vane, railings
 *  - timber: seasoned teak concourse & cantilevered boarding jetty decks, interior pier staircases
 *  - tile: verdigris-copper bridgehead turret domes (dry shell, zero static water voxels)
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_airship_mooring_bridge';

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


const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.92 from 0.12m)
const S = 0.12 / VS; // 1.92
const sc = (n) => Math.round(n * S);

const GRID_W = sc(140); // 269 -> 16.81m width
const GRID_H = sc(128); // 246 -> 15.38m height
const GRID_D = sc(112); // 215 -> 13.44m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(34); // 65 -> 4.0625m
const FLOOR3 = sc(64); // 123 -> 7.6875m
const PLATE = sc(94); // 180 -> 11.25m

// Twin stone bridge piers & central arched harbor passage
const WEST_X0 = sc(14); // 27
const WEST_X1 = sc(52); // 100
const EAST_X0 = sc(88); // 169
const EAST_X1 = sc(126); // 242
const PIER_Z0 = sc(18); // 35
const PIER_Z1 = sc(92); // 177

const WEST_CX = sc(33); // 63
const EAST_CX = sc(107); // 205
const MID = sc(70); // 134

// Unobstructed ground pier arched entrances
const DOOR_W_CELLS = sc(18); // 35 -> 2.1875m clear width
const DOOR_H_CELLS = sc(24); // 46 -> 2.875m clear height

// Upper sky-mooring boarding portal
const BOARD_W_CELLS = sc(20); // 38 -> 2.375m clear width
const BOARD_H_CELLS = sc(24); // 46 -> 2.875m clear height

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4);
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(4);
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(4);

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
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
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
    +((EAST_X1 - WEST_X0 - sc(4)) * VS).toFixed(4),
    +((PIER_Z1 - PIER_Z0 - sc(4)) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_pier_customs_hall',
      name: '西桥塔底层通关与登梯大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'bridge_pier_hall',
    }),
    Object.freeze({
      id: 'east_pier_winch_hall',
      name: '东桥塔底层绞盘与系泊值守厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'bridge_pier_hall',
    }),
    Object.freeze({
      id: 'second_truss_skyway_concourse',
      name: '二层锻铁钢木桁架候艇天桥廊道',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'skyway_concourse',
    }),
    Object.freeze({
      id: 'third_sky_mooring_boarding_deck',
      name: '三层悬挑飞艇系泊登艇栈台',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(4),
      ceilingM: STORY3_M,
      kind: 'airship_mooring_deck',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_pier_south_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_pier_south_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_skyway_boarding_portal',
      face: 'south',
      floor: 2,
      clearWidthMeters: +(BOARD_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(BOARD_H_CELLS * VS).toFixed(4),
    }),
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
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_airship_mooring_winch',
    kind: 'control',
    label: '操控系泊塔顶黄铜系缆绞盘',
    part: WINCH_NODE,
    approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(92)), 0),
    contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M + 1.2, toLocalZ(sc(96)), 0),
    exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(88)), Math.PI),
  }),
  Object.freeze({
    id: 'sock_airship_wind_vane',
    kind: 'control',
    label: '校准飞艇廊桥风速风向标',
    part: VANE_NODE,
    approachLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(sc(72)), 0),
    contactLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M + 1.3, toLocalZ(sc(66)), 0),
    exitLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(sc(76)), Math.PI),
  }),
  Object.freeze({
    id: 'sock_west_pier_main_portal',
    kind: 'door',
    label: '步入西桥塔通关拱门',
    approachLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 + sc(10)), Math.PI),
    contactLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1), Math.PI),
    exitLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 - sc(10)), Math.PI),
  }),
  Object.freeze({
    id: 'sock_east_pier_main_portal',
    kind: 'door',
    label: '步入东桥塔值守拱门',
    approachLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 + sc(10)), Math.PI),
    contactLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1), Math.PI),
    exitLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 - sc(10)), Math.PI),
  }),
  Object.freeze({
    id: 'sock_airship_dispatch_schedule_board',
    kind: 'text',
    label: '查阅飞艇云泊班次与风况牌',
    approachLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 0, toLocalZ(PIER_Z1 + sc(9)), Math.PI),
    contactLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 1.5, toLocalZ(PIER_Z1 + sc(2)), Math.PI),
    exitLocal: makeSocketPose(toLocalX(WEST_CX + sc(14)), 0, toLocalZ(PIER_Z1 + sc(12)), 0),
  }),
  Object.freeze({
    id: 'sock_airship_dockmaster_station',
    kind: 'station',
    label: '使用飞艇廊桥调度值守台',
    approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(60)), 0),
    contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(56)), 0),
    exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(64)), Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 3,
  floors: 3,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'airship_mooring_winch_control',
      kind: 'control',
      socket: 'sock_airship_mooring_winch',
      node: WINCH_NODE,
      at: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'airship_wind_vane_control',
      kind: 'control',
      socket: 'sock_airship_wind_vane',
      node: VANE_NODE,
      at: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'west_pier_main_portal',
      kind: 'door',
      socket: 'sock_west_pier_main_portal',
      at: Object.freeze([toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1)]),
    }),
    Object.freeze({
      id: 'east_pier_main_portal',
      kind: 'door',
      socket: 'sock_east_pier_main_portal',
      at: Object.freeze([toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1)]),
    }),
    Object.freeze({
      id: 'airship_dispatch_schedule_board',
      kind: 'text',
      socket: 'sock_airship_dispatch_schedule_board',
      at: Object.freeze([toLocalX(WEST_CX + sc(14)), 1.5, toLocalZ(PIER_Z1 + sc(2))]),
    }),
    Object.freeze({
      id: 'airship_dockmaster_station',
      kind: 'station',
      domain: 'navigation',
      socket: 'sock_airship_dockmaster_station',
      at: Object.freeze([toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(sc(56))]),
    }),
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
});

const PAL = Object.freeze({
  plinthStone: 0x5d6268,
  harborStoneA: 0x9b968a,
  harborStoneB: 0x898479,
  quoinStone: 0xb2ac9e,
  ironDark: 0x30363e,
  ironMid: 0x454e59,
  brassGold: 0xc99c46,
  verdigrisDome: 0x517d72,
  verdigrisDark: 0x3b5e56,
  teakDeck: 0x6f4d32,
  teakBeam: 0x4f3522,
  floorStone: 0x727476,
  cobaltBanner: 0x264873,
});

function carveNauticalWindowNS(g, cx, y0, y1, wallZ, halfW, matFrame, matAccent) {
  g.clearBox(cx - halfW, y0, wallZ - sc(3), cx + halfW, y1, wallZ + sc(3));
  g.box(cx - halfW - 2, y0 - 2, wallZ - 2, cx + halfW + 2, y0, wallZ + 3, matAccent);
  g.box(cx - halfW - 2, y1, wallZ - 2, cx + halfW + 2, y1 + 2, wallZ + 3, matAccent);
  g.box(cx - halfW - 2, y0, wallZ - 2, cx - halfW, y1, wallZ + 2, matFrame);
  g.box(cx + halfW, y0, wallZ - 2, cx + halfW + 2, y1, wallZ + 2, matFrame);
  g.box(cx, y0 + 2, wallZ, cx + 1, y1 - 2, wallZ, matFrame);
}

function carveNauticalWindowEW(g, wallX, y0, y1, cz, halfW, matFrame, matAccent) {
  g.clearBox(wallX - sc(3), y0, cz - halfW, wallX + sc(3), y1, cz + halfW);
  g.box(wallX - 2, y0 - 2, cz - halfW - 2, wallX + 3, y0, cz + halfW + 2, matAccent);
  g.box(wallX - 2, y1, cz - halfW - 2, wallX + 3, y1 + 2, cz + halfW + 2, matAccent);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 2, y1, cz - halfW, matFrame);
  g.box(wallX - 2, y0, cz + halfW, wallX + 2, y1, cz + halfW + 2, matFrame);
  g.box(wallX, y0 + 2, cz, wallX, y1 - 2, cz + 1, matFrame);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  // Semantic materials (1-voxel paint() sampling at 0.0625m)
  const harborStoneBand = (_x, y, _z) => (Math.floor(y / 8) % 2 === 0 ? PAL.harborStoneA : PAL.harborStoneB); // semantic: stone
  const quoinAshlar = paint('ashlar', PAL.quoinStone); // semantic: ashlar
  const plinthAshlar = paint('ashlar', PAL.plinthStone); // semantic: stone
  const reliefStone = paint('ashlar', PAL.harborStoneA); // semantic: ashlar
  const reliefJoint = paint('ashlar', PAL.plinthStone); // semantic: stone
  const ironMetal = paint('metal', PAL.ironDark); // semantic: forged_metal
  const ironMidMetal = paint('metal', PAL.ironMid); // semantic: iron
  const brassMetal = paint('metal', PAL.brassGold); // semantic: brass
  const teakCraft = paint('timber', PAL.teakDeck); // semantic: timber
  const verdigrisTile = paint('tile', PAL.verdigrisDome); // semantic: tile

  // =========================================================================
  // 1. FLUSH HARBOR STONE PLINTH & CENTRAL PASSAGE PAVING (Y = 0..2)
  // =========================================================================
  g.box(WEST_X0 - sc(2), 0, PIER_Z0 - sc(2), EAST_X1 + sc(2), sc(1), PIER_Z1 + sc(2), PAL.floorStone);
  g.box(WEST_X0, 0, PIER_Z1 + sc(2), EAST_X1, 0, PIER_Z1 + sc(8), PAL.plinthStone);
  g.box(WEST_X0, 0, PIER_Z0 - sc(8), EAST_X1, 0, PIER_Z0 - sc(2), PAL.plinthStone);

  // =========================================================================
  // 2. TWIN STONE BRIDGE PIERS (STORY 1: Y = 2..FLOOR2, PURE EMPTY HALLS)
  // =========================================================================
  const T = sc(3); // 6 cells = 375mm
  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    g.box(px0, sc(1), PIER_Z0, px1, FLOOR2, PIER_Z0 + T, harborStoneBand);
    g.box(px0, sc(1), PIER_Z1 - T, px1, FLOOR2, PIER_Z1, harborStoneBand);
    g.box(px0, sc(1), PIER_Z0, px0 + T, FLOOR2, PIER_Z1, harborStoneBand);
    g.box(px1 - T, sc(1), PIER_Z0, px1, FLOOR2, PIER_Z1, harborStoneBand);
    // Battered sea-stone plinth skirt
    g.box(px0 - sc(1), 0, PIER_Z0 - sc(1), px1 + sc(1), sc(6), PIER_Z0 + sc(1), plinthAshlar);
    g.box(px0 - sc(1), 0, PIER_Z1 - sc(1), px1 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar);
    g.box(px0 - sc(1), 0, PIER_Z0 - sc(1), px0 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar);
    g.box(px1 - sc(1), 0, PIER_Z0 - sc(1), px1 + sc(1), sc(6), PIER_Z1 + sc(1), plinthAshlar);
    // Corner ashlar quoins
    for (let y = sc(2); y < FLOOR2; y += sc(6)) {
      g.box(px0 - sc(1), y, PIER_Z0 - sc(1), px0 + sc(3), y + sc(3), PIER_Z0 + sc(3), quoinAshlar);
      g.box(px1 - sc(3), y, PIER_Z0 - sc(1), px1 + sc(1), y + sc(3), PIER_Z0 + sc(3), quoinAshlar);
      g.box(px0 - sc(1), y, PIER_Z1 - sc(3), px0 + sc(3), y + sc(3), PIER_Z1 + sc(1), quoinAshlar);
      g.box(px1 - sc(3), y, PIER_Z1 - sc(3), px1 + sc(1), y + sc(3), PIER_Z1 + sc(1), quoinAshlar);
    }
    g.clearBox(px0 + T + 1, sc(2), PIER_Z0 + T + 1, px1 - T - 1, FLOOR2 - 1, PIER_Z1 - T - 1);
  }

  // Grand Vaulted Central Harbor Arch spanning between West & East piers
  g.box(WEST_X1, sc(28), PIER_Z0 + sc(4), EAST_X0, FLOOR2, PIER_Z1 - sc(4), harborStoneBand);
  for (let step = 0; step < 16; step += 1) {
    const ay = sc(20) + step;
    const inset = 16 - step;
    g.box(WEST_X1, ay, PIER_Z0 + sc(4), WEST_X1 + inset, ay + 1, PIER_Z1 - sc(4), PAL.plinthStone);
    g.box(EAST_X0 - inset, ay, PIER_Z0 + sc(4), EAST_X0, ay + 1, PIER_Z1 - sc(4), PAL.plinthStone);
  }
  // Brass keystone emblems
  g.box(MID - sc(2), sc(27), PIER_Z0 + sc(3), MID + sc(2), sc(33), PIER_Z0 + sc(5), brassMetal);
  g.box(MID - sc(2), sc(27), PIER_Z1 - sc(5), MID + sc(2), sc(33), PIER_Z1 - sc(3), brassMetal);

  // ArchitecturalRelief: carved arch rings & stepped piers on South & North harbor passage + pier portals
  const archSouth = wallFrame(g, 'front', PIER_Z1 - sc(4));
  archRing(archSouth, {
    center: MID,
    spring: sc(18),
    radius: sc(16),
    thickness: 5,
    depth: 3,
    stone: reliefStone,
    joint: reliefJoint,
    key: brassMetal,
  });
  const archNorth = wallFrame(g, 'rear', PIER_Z0 + sc(4));
  archRing(archNorth, {
    center: MID,
    spring: sc(18),
    radius: sc(16),
    thickness: 5,
    depth: 3,
    stone: reliefStone,
    joint: reliefJoint,
    key: brassMetal,
  });

  const southPierWall = wallFrame(g, 'front', PIER_Z1);
  for (const cx of [WEST_CX, EAST_CX]) {
    const halfDoor = Math.floor(DOOR_W_CELLS / 2);
    steppedPier(southPierWall, {
      center: cx - halfDoor - 4,
      base: sc(2),
      spring: sc(2) + DOOR_H_CELLS,
      half: 3,
      stone: reliefStone,
      trim: quoinAshlar,
    });
    steppedPier(southPierWall, {
      center: cx + halfDoor + 4,
      base: sc(2),
      spring: sc(2) + DOOR_H_CELLS,
      half: 3,
      stone: reliefStone,
      trim: quoinAshlar,
    });
  }

  // =========================================================================
  // 3. STORY 2 RIVETED IRON & TIMBER TRUSS SKYWAY CONCOURSE (Y = FLOOR2..FLOOR3)
  // =========================================================================
  const SKY_Z0 = sc(24);
  const SKY_Z1 = sc(86);
  g.box(WEST_X0 - sc(1), FLOOR2 - sc(2), SKY_Z0 - sc(1), EAST_X1 + sc(1), FLOOR2 - 1, SKY_Z1 + sc(1), PAL.ironDark);
  g.box(WEST_X0 + sc(2), FLOOR2 - 1, SKY_Z0 + sc(2), EAST_X1 - sc(2), FLOOR2 - 1, SKY_Z1 - sc(2), PAL.teakDeck);

  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    g.box(px0, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z0 + T, harborStoneBand);
    g.box(px0, FLOOR2 + 1, SKY_Z1 - T, px1, FLOOR3, SKY_Z1, harborStoneBand);
    g.box(px0, FLOOR2 + 1, SKY_Z0, px0 + T, FLOOR3, SKY_Z1, harborStoneBand);
    g.box(px1 - T, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z1, harborStoneBand);
  }

  g.box(WEST_X1, FLOOR2 + 1, SKY_Z0, EAST_X0, FLOOR2 + sc(9), SKY_Z0 + sc(2), ironMidMetal);
  g.box(WEST_X1, FLOOR2 + 1, SKY_Z1 - sc(2), EAST_X0, FLOOR2 + sc(9), SKY_Z1, ironMidMetal);
  g.box(WEST_X1, FLOOR3 - sc(5), SKY_Z0, EAST_X0, FLOOR3, SKY_Z0 + sc(2), ironMetal);
  g.box(WEST_X1, FLOOR3 - sc(5), SKY_Z1 - sc(2), EAST_X0, FLOOR3, SKY_Z1, ironMetal);
  for (let gx = WEST_X1; gx <= EAST_X0; gx += sc(12)) {
    g.box(gx - sc(1), FLOOR2 + 1, SKY_Z0 - sc(1), gx + sc(1), FLOOR3, SKY_Z0 + sc(2), ironMetal);
    g.box(gx - sc(1), FLOOR2 + 1, SKY_Z1 - sc(2), gx + sc(1), FLOOR3, SKY_Z1 + sc(1), ironMetal);
    g.box(gx - sc(1), FLOOR2 + sc(8), SKY_Z0 - sc(1), gx + sc(1), FLOOR2 + sc(10), SKY_Z0, brassMetal);
    g.box(gx - sc(1), FLOOR2 + sc(8), SKY_Z1, gx + sc(1), FLOOR2 + sc(10), SKY_Z1 + sc(1), brassMetal);
  }
  g.clearBox(WEST_X0 + T + 1, FLOOR2, SKY_Z0 + T + 1, EAST_X1 - T - 1, FLOOR3 - 1, SKY_Z1 - T - 1);

  // =========================================================================
  // 4. STORY 3 SKY-MOORING BOARDING DECK, CANTILEVERED JETTY & TWIN TURRETS
  // =========================================================================
  g.box(WEST_X0 - sc(1), FLOOR3 - sc(2), SKY_Z0 - sc(1), EAST_X1 + sc(1), FLOOR3 - 1, SKY_Z1 + sc(1), PAL.ironDark);
  g.box(WEST_X0 + sc(2), FLOOR3 - 1, SKY_Z0 + sc(2), EAST_X1 - sc(2), FLOOR3 - 1, SKY_Z1 - sc(2), PAL.teakDeck);

  const JETTY_X0 = sc(46);
  const JETTY_X1 = sc(94);
  const JETTY_Z1 = sc(105);
  g.box(JETTY_X0, FLOOR3 - sc(2), SKY_Z1, JETTY_X1, FLOOR3 - 1, JETTY_Z1, PAL.ironDark);
  g.box(JETTY_X0 + sc(1), FLOOR3 - 1, SKY_Z1, JETTY_X1 - sc(1), FLOOR3 - 1, JETTY_Z1 - sc(1), teakCraft);
  for (const jx of [JETTY_X0 + sc(3), MID - sc(12), MID + sc(12), JETTY_X1 - sc(3)]) {
    g.box(jx - sc(1), FLOOR3 - sc(10), SKY_Z1, jx + sc(1), FLOOR3 - 1, SKY_Z1 + sc(5), ironMetal);
    g.box(jx - sc(1), FLOOR3 - sc(5), SKY_Z1 + sc(5), jx + sc(1), FLOOR3 - 1, SKY_Z1 + sc(13), ironMetal);
  }
  g.box(JETTY_X0, FLOOR3 + sc(7), SKY_Z1, JETTY_X0 + sc(1), FLOOR3 + sc(8), JETTY_Z1, brassMetal);
  g.box(JETTY_X1 - sc(1), FLOOR3 + sc(7), SKY_Z1, JETTY_X1, FLOOR3 + sc(8), JETTY_Z1, brassMetal);
  for (let gz = SKY_Z1 + sc(2); gz <= JETTY_Z1; gz += sc(5)) {
    g.box(JETTY_X0, FLOOR3, gz, JETTY_X0 + sc(1), FLOOR3 + sc(7), gz + sc(1), ironMetal);
    g.box(JETTY_X1 - sc(1), FLOOR3, gz, JETTY_X1, FLOOR3 + sc(7), gz + sc(1), ironMetal);
  }

  // Twin Stone-and-Bronze Bridgehead Turrets
  const TUR_Z0 = sc(32);
  const TUR_Z1 = sc(78);
  for (const [tx0, tx1] of [[WEST_X0 + sc(2), WEST_X1 - sc(2)], [EAST_X0 + sc(2), EAST_X1 - sc(2)]]) {
    g.box(tx0, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z0 + T, harborStoneBand);
    g.box(tx0, FLOOR3, TUR_Z1 - T, tx1, PLATE, TUR_Z1, harborStoneBand);
    g.box(tx0, FLOOR3, TUR_Z0, tx0 + T, PLATE, TUR_Z1, harborStoneBand);
    g.box(tx1 - T, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z1, harborStoneBand);
    g.clearBox(tx0 + T + 1, FLOOR3, TUR_Z0 + T + 1, tx1 - T - 1, PLATE - 1, TUR_Z1 - T - 1);
    g.box(tx0 - sc(1), PLATE - sc(1), TUR_Z0 - sc(1), tx1 + sc(1), PLATE + sc(1), TUR_Z1 + sc(1), PAL.ironDark);
    g.box(tx0 - sc(1), PLATE + sc(1), TUR_Z0 - sc(1), tx1 + sc(1), PLATE + sc(2), TUR_Z1 + sc(1), brassMetal);
    for (let step = 0; step <= 14; step += 2) {
      const inset = Math.floor(sc(step) * 0.9);
      if (tx0 + inset >= tx1 - inset || TUR_Z0 + inset >= TUR_Z1 - inset) break;
      const domeColor = step % 4 === 0 ? verdigrisTile : PAL.verdigrisDark;
      g.box(tx0 + inset, PLATE + sc(2 + step), TUR_Z0 + inset, tx1 - inset, PLATE + sc(4 + step), TUR_Z1 - inset, domeColor);
    }
  }
  g.box(WEST_CX - sc(1), PLATE + sc(16), sc(54), WEST_CX + sc(1), PLATE + sc(24), sc(56), brassMetal);

  // Central Level 3 Overhead Iron Gantry Archway Canopy
  g.box(WEST_X1 - sc(2), PLATE - sc(4), SKY_Z0 + sc(6), EAST_X0 + sc(2), PLATE, SKY_Z1 - sc(6), PAL.ironDark);
  g.box(WEST_X1 - sc(2), PLATE, SKY_Z0 + sc(8), EAST_X0 + sc(2), PLATE + sc(2), SKY_Z1 - sc(8), verdigrisTile);
  g.box(WEST_X1 - sc(2), FLOOR3, SKY_Z1 - sc(6), MID - sc(11), PLATE - sc(4), SKY_Z1 - sc(4), ironMidMetal);
  g.box(MID + sc(11), FLOOR3, SKY_Z1 - sc(6), EAST_X0 + sc(2), PLATE - sc(4), SKY_Z1 - sc(4), ironMidMetal);
  g.clearBox(MID - sc(10), FLOOR3, SKY_Z1 - sc(10), MID + sc(10), FLOOR3 + BOARD_H_CELLS, SKY_Z1 + sc(2));
  g.clearBox(WEST_X1 - sc(7), FLOOR3, sc(48), WEST_X1 - 1, FLOOR3 + sc(22), sc(62));
  g.clearBox(EAST_X0 + 1, FLOOR3, sc(48), EAST_X0 + sc(7), FLOOR3 + sc(22), sc(62));

  // =========================================================================
  // 5. REAL NAMED MOVABLE SUBMESHES
  // =========================================================================
  g.box(MID - sc(6), FLOOR3, sc(97), MID - sc(4), sc(73), sc(101), ironMetal, WINCH_NODE);
  g.box(MID + sc(4), FLOOR3, sc(97), MID + sc(6), sc(73), sc(101), ironMetal, WINCH_NODE);
  g.box(MID - sc(5), sc(68), sc(98), MID + sc(5), sc(72), sc(100), brassMetal, WINCH_NODE);
  g.box(MID - sc(7), sc(67), sc(98), MID - sc(6), sc(73), sc(100), brassMetal, WINCH_NODE);
  g.box(MID + sc(6), sc(67), sc(98), MID + sc(7), sc(73), sc(100), brassMetal, WINCH_NODE);

  g.box(EAST_CX - sc(1), sc(110), sc(54), EAST_CX + sc(1), sc(123), sc(56), brassMetal, VANE_NODE);
  g.box(EAST_CX - sc(7), sc(118), sc(55), EAST_CX + sc(7), sc(120), sc(55), brassMetal, VANE_NODE);
  g.box(EAST_CX + sc(5), sc(117), sc(54), EAST_CX + sc(8), sc(121), sc(56), verdigrisTile, VANE_NODE);
  g.box(EAST_CX - sc(9), sc(116), sc(55), EAST_CX - sc(6), sc(122), sc(55), PAL.cobaltBanner, VANE_NODE);
  g.box(EAST_CX, sc(122), sc(50), EAST_CX + 1, sc(123), sc(60), ironMetal, VANE_NODE);

  // =========================================================================
  // 6. TRUE HOLLOWED UNOBSTRUCTED ENTRANCES & FOUR-SIDED NAUTICAL WINDOWS
  // =========================================================================
  for (const cx of [WEST_CX, EAST_CX]) {
    const dx0 = cx - Math.floor(DOOR_W_CELLS / 2);
    const dx1 = dx0 + DOOR_W_CELLS - 1;
    g.clearBox(dx0, sc(2), PIER_Z1 - sc(6), dx1, sc(1) + DOOR_H_CELLS, PIER_Z1 + sc(6));
    g.box(dx0 - sc(2), sc(1), PIER_Z1 - sc(2), dx0 - 1, sc(2) + DOOR_H_CELLS, PIER_Z1 + sc(2), ironMetal);
    g.box(dx1 + 1, sc(1), PIER_Z1 - sc(2), dx1 + sc(2), sc(2) + DOOR_H_CELLS, PIER_Z1 + sc(2), ironMetal);
    g.box(dx0 - sc(3), sc(2) + DOOR_H_CELLS, PIER_Z1 - sc(2), dx1 + sc(3), sc(5) + DOOR_H_CELLS, PIER_Z1 + sc(3), brassMetal);
    const innerX = cx === WEST_CX ? WEST_X1 : EAST_X0;
    g.clearBox(innerX - sc(5), sc(2), sc(48), innerX + sc(5), sc(24), sc(62));
  }
  g.box(WEST_CX + sc(11), sc(10), PIER_Z1, WEST_CX + sc(17), sc(18), PIER_Z1 + sc(2), teakCraft);

  // Four-sided deep-recessed nautical windows
  carveNauticalWindowNS(g, WEST_CX, sc(12), sc(24), PIER_Z0, sc(5), ironMetal, brassMetal);
  carveNauticalWindowNS(g, EAST_CX, sc(12), sc(24), PIER_Z0, sc(5), ironMetal, brassMetal);
  carveNauticalWindowNS(g, WEST_CX, sc(44), sc(54), SKY_Z0, sc(5), ironMetal, brassMetal);
  carveNauticalWindowNS(g, EAST_CX, sc(44), sc(54), SKY_Z0, sc(5), ironMetal, brassMetal);

  carveNauticalWindowNS(g, WEST_CX, sc(44), sc(54), SKY_Z1, sc(5), ironMetal, brassMetal);
  carveNauticalWindowNS(g, EAST_CX, sc(44), sc(54), SKY_Z1, sc(5), ironMetal, brassMetal);
  carveNauticalWindowNS(g, WEST_CX, sc(74), sc(84), TUR_Z1, sc(4), ironMetal, brassMetal);
  carveNauticalWindowNS(g, EAST_CX, sc(74), sc(84), TUR_Z1, sc(4), ironMetal, brassMetal);

  carveNauticalWindowEW(g, WEST_X0, sc(12), sc(24), sc(55), sc(5), ironMetal, brassMetal);
  carveNauticalWindowEW(g, WEST_X0, sc(44), sc(54), sc(55), sc(5), ironMetal, brassMetal);

  carveNauticalWindowEW(g, EAST_X1, sc(12), sc(24), sc(55), sc(5), ironMetal, brassMetal);
  carveNauticalWindowEW(g, EAST_X1, sc(44), sc(54), sc(55), sc(5), ironMetal, brassMetal);

  // Continuous walkable pier staircases
  g.clearBox(sc(18), FLOOR2 - sc(2), sc(44), sc(31), FLOOR3 - sc(3), sc(77));
  for (let s = 0; s < 16; s += 1) {
    const zLo = sc(74 - s * 2);
    const zHi = sc(76 - s * 2) - 1;
    const yTop = sc(4 + s * 2);
    const yBot = Math.max(0, yTop - sc(4));
    g.clearBox(sc(18), yTop, zLo, sc(31), Math.min(FLOOR3 - sc(3), yTop + sc(18)), zHi);
    g.box(sc(20), yBot, zLo, sc(29), yTop - 1, zHi, PAL.teakDeck);
  }
  g.clearBox(sc(106), FLOOR3 - sc(2), sc(42), sc(119), PLATE - sc(2), sc(73));
  for (let s = 0; s < 15; s += 1) {
    const zLo = sc(70 - s * 2);
    const zHi = sc(72 - s * 2) - 1;
    const yTop = sc(36 + s * 2);
    const yBot = Math.max(FLOOR2 - sc(2), yTop - sc(4));
    g.clearBox(sc(106), yTop, zLo, sc(119), Math.min(PLATE - sc(2), yTop + sc(18)), zHi);
    g.box(sc(108), yBot, zLo, sc(117), yTop - 1, zHi, PAL.teakDeck);
  }

  // Warm emissive lanterns (semantic: emissive_lamp)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 2, cx - dx * sc(4));
    const bx1 = Math.max(cx + 2, cx - dx * sc(4));
    const bz0 = Math.min(cz - 2, cz - dz * sc(4));
    const bz1 = Math.max(cz + 2, cz - dz * sc(4));
    g.box(bx0, cy + sc(3), bz0, bx1, cy + sc(3) + 1, bz1, 0x2c3038);
    g.box(cx - 2, cy - sc(2), cz - 2, cx + 2, cy - sc(2) + 1, cz + 2, 0x2c3038);
    g.box(cx - 2, cy - sc(1), cz - 2, cx + 2, cy + sc(2), cz + 2, 0xffc060, 'emissive_lamp');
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

  // =========================================================================
  // 7. COMPLIANT GLASS PANES, WIND PENNANTS & KINETIC PARTS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(sc(18)), toLocalZ(PIER_Z0)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(sc(18)), toLocalZ(PIER_Z0)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(sc(49)), toLocalZ(SKY_Z0)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(sc(49)), toLocalZ(SKY_Z0)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(sc(49)), toLocalZ(SKY_Z1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(sc(49)), toLocalZ(SKY_Z1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(sc(79)), toLocalZ(TUR_Z1)]), size: Object.freeze([0.96, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(sc(79)), toLocalZ(TUR_Z1)]), size: Object.freeze([0.96, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_X0), toLocalY(sc(18)), toLocalZ(sc(55))]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_X0), toLocalY(sc(49)), toLocalZ(sc(55))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_X1), toLocalY(sc(18)), toLocalZ(sc(55))]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_X1), toLocalY(sc(49)), toLocalZ(sc(55))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
  ]);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 + sc(2)), toLocalY(sc(48)), toLocalZ(SKY_Z1 + sc(2))]),
      size: Object.freeze([0.85, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.cobaltBanner,
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 - sc(2)), toLocalY(sc(48)), toLocalZ(SKY_Z1 + sc(2))]),
      size: Object.freeze([0.85, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.cobaltBanner,
      amplitude: 0.14,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(JETTY_X0 - sc(1)), toLocalY(sc(60)), toLocalZ(JETTY_Z1 - sc(2))]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.brassGold,
      amplitude: 0.15,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(JETTY_X1 + sc(1)), toLocalY(sc(60)), toLocalZ(JETTY_Z1 - sc(2))]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.brassGold,
      amplitude: 0.15,
      phase: 3.1,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: WINCH_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]),
      amplitude: 6.2832,
      speed: 0.55,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]),
      amplitude: 1.5708,
      speed: 0.4,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.24,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  if (Array.isArray(handle.object3D?.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === WINCH_NODE || buf.materialKey === VANE_NODE)) {
        buf.name = `${buf.materialKey}_mesh`;
        let ch = handle.object3D.children[i];
        if (!ch) {
          ch = { name: buf.materialKey, type: 'Group', buffers: [buf], children: [] };
          handle.object3D.children.push(ch);
        } else {
          ch.name = buf.materialKey;
        }
        if (!ch.position || typeof ch.position.clone !== 'function') ch.position = _makeVec3(0, 0, 0);
        if (!ch.quaternion || typeof ch.quaternion.clone !== 'function') ch.quaternion = _makeQuat(0, 0, 0, 1);
        if (typeof ch.updateMatrix !== 'function') ch.updateMatrix = () => {};
      }
    }
  }

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.125,14.875,11.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.349,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.872,0,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.872,3.9667,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.349,0,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.349,3.9667,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.872,"z":0,"hx":3.0905,"hz":4.65,"floorY":0,"ceiling":3.7867},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.1105,"z":-2.149,"hx":2.852,"hz":2.501,"floorY":0,"ceiling":3.7867},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.1105,"z":2.521,"hx":2.852,"hz":2.129,"floorY":0,"ceiling":3.7867},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.872,"z":0,"hx":3.0905,"hz":4.65,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.1105,"z":0,"hx":2.852,"hz":4.65,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.872,"z":0,"hx":3.0905,"hz":4.65,"floorY":7.9334,"ceiling":3.7867},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.1105,"z":0,"hx":2.852,"hz":4.65,"floorY":7.9334,"ceiling":3.7867}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.0177,0,-2.149],[1.3993,0,-2.149]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.1105,0,-0.6484],[3.1105,0,1.2436]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.0177,3.9667,0],[1.3993,3.9667,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.0177,7.9334,0],[1.3993,7.9334,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.872,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.1105,0,-2.149]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.1105,0,2.521]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.872,3.9667,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.1105,3.9667,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.872,7.9334,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.1105,7.9334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.349,"z":0,"hx":2.6135,"hz":4.65,"floorY":0,"ceiling":3.7867},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.6335,"z":-2.521,"hx":3.329,"hz":2.129,"floorY":0,"ceiling":3.7867},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.6335,"z":2.149,"hx":3.329,"hz":2.501,"floorY":0,"ceiling":3.7867},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.349,"z":0,"hx":2.6135,"hz":4.65,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.6335,"z":0,"hx":3.329,"hz":4.65,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.349,"z":0,"hx":2.6135,"hz":4.65,"floorY":7.9334,"ceiling":3.7867},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.6335,"z":0,"hx":3.329,"hz":4.65,"floorY":7.9334,"ceiling":3.7867}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.7809,0,-2.521],[0.6361,0,-2.521]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.6335,0,-1.2436],[2.6335,0,0.6484]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.7809,3.9667,0],[0.6361,3.9667,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.7809,7.9334,0],[0.6361,7.9334,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.349,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.6335,0,-2.521]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.6335,0,2.149]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.349,3.9667,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.6335,3.9667,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.349,7.9334,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.6335,7.9334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "airship_bridge_mooring_winch", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([-0.0313, 8.375, 5.1563]), "amplitude": 6.2832, "speed": 0.55 }), Object.freeze({ "node": "airship_bridge_wind_vane", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([4.4063, 13.9375, -0.0938]), "amplitude": 1.5708, "speed": 0.4 })]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":7.05},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":6.15},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":7.05},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.056},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.756},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4107,"y":1.65,"z":-0.056},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.6459,"y":0.75,"z":-0.434},"yaw":3.1416},"contactLocal":{"position":{"x":1.6459,"y":0.75,"z":-1.134},"yaw":3.1416},"exitLocal":{"position":{"x":1.6459,"y":0.75,"z":-0.434},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

