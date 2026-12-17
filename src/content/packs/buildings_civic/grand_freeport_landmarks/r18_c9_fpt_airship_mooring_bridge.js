/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/r18_c9_fpt_airship_mooring_bridge.js
 * Phase 2 Part B (Wave P2R13 Seat 1) Reworked Freeport Landmark Module:
 * `c9_fpt_airship_mooring_bridge` - 飞艇系泊廊桥
 * (Airship Sky-Mooring Gantry Bridge).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `airship_bridge_mooring_winch`: heavy brass and forged-iron cable mooring winch drum
 *         with spoked flywheel on the cantilevered 3rd-level boarding jetty (`mode: 'rotate'`,
 *         `axis: [1, 0, 0]`).
 *       - `airship_bridge_wind_vane`: rotating brass and verdigris-copper anemometer and
 *         directional wind vane crowning the East mooring turret (`mode: 'rotate'`,
 *         `axis: [0, 1, 0]`).
 *  2. High-relief 4-sided Grand Freeport stone-and-iron airship landmark architecture: twin
 *     rusticated harbor-limestone bridge piers framing a wide arched harbor cargo passage,
 *     riveted forged-iron and timber Warren-truss skyway concourse, cantilevered sky-mooring
 *     boarding jetty, twin verdigris-domed bridgehead turrets, four wind-direction pennants
 *     (`clothParts`, `pin: 'top'`), and deep-recessed nautical porthole windows on all four
 *     elevations.
 *  3. Self-consistent 3 stories across `spec`, `facadePlan`, `interiorMeta`, and `furnishingMeta`
 *     (`stories: 3`, `floors: 3`, `storyHeightsMeters: [4.08, 3.6, 3.6]`, pure empty walkable
 *     bridge towers and skyway concourse with zero baked cargo crates or rope clutter).
 *  4. True hollowed unobstructed portals (West & East pier arched entrances `2.16m` wide x
 *     `2.88m` tall, central harbor arch `4.32m` wide x `3.36m` tall, upper boarding concourse
 *     portal `2.40m` wide x `2.88m` tall, zero blocking glass or colliders), flush ground
 *     seating (`bufMinY === 0`, `groundOffsetY = 0`), zero `waterFeatures`, compliant
 *     `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_airship_mooring_bridge';

const VS = 0.12; // 120mm monumental freeport limestone, riveted iron truss & brass mooring craft
const GRID_W = 140; // 16.80m width
const GRID_H = 128; // 15.36m height (3-story piers + iron skyway + turrets + rotating wind vane)
const GRID_D = 112; // 13.44m depth (harbor plinth + twin piers + cantilevered mooring jetty)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 ceiling = 4.08m
const FLOOR3 = 64; // Story 2 ceiling = 7.68m
const PLATE = 94; // Story 3 eave plate = 11.28m

// Twin stone bridge piers & central arched harbor passage
const WEST_X0 = 14;
const WEST_X1 = 52;
const EAST_X0 = 88;
const EAST_X1 = 126;
const PIER_Z0 = 18;
const PIER_Z1 = 92;

const WEST_CX = 33;
const EAST_CX = 107;
const MID = 70;

// Unobstructed ground pier arched entrances (South facade, gz = PIER_Z1)
const DOOR_W_CELLS = 18; // 2.16m clear width (>= 1.60m)
const DOOR_H_CELLS = 24; // 2.88m clear height (>= 2.40m)

// Upper sky-mooring boarding portal (Level 3 South facade onto cantilevered jetty)
const BOARD_W_CELLS = 20; // 2.40m clear width (>= 1.60m)
const BOARD_H_CELLS = 24; // 2.88m clear height (>= 2.40m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 4.08m
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(4); // 3.60m
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(4); // 3.60m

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
    +((EAST_X1 - WEST_X0 - 4) * VS).toFixed(4),
    +((PIER_Z1 - PIER_Z0 - 4) * VS).toFixed(4),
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

// Real named kinetic node keys (100% bound to object3D buffers/children, kineticParts, and atomicSpec)
const WINCH_NODE = 'airship_bridge_mooring_winch';
const VANE_NODE = 'airship_bridge_wind_vane';

// Brass mooring cable winch drum on South cantilevered 3F deck (gx = MID, gy = 70, gz = 99)
const WINCH_PIVOT_X = toLocalX(MID);
const WINCH_PIVOT_Y = toLocalY(70);
const WINCH_PIVOT_Z = toLocalZ(99);

// Rotating anemometer & directional wind vane atop East mooring turret (gx = EAST_CX, gy = 116, gz = 55)
const VANE_PIVOT_X = toLocalX(EAST_CX);
const VANE_PIVOT_Y = toLocalY(116);
const VANE_PIVOT_Z = toLocalZ(55);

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
    approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(92), 0),
    contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M + 1.2, toLocalZ(96), 0),
    exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(88), Math.PI),
  }),
  Object.freeze({
    id: 'sock_airship_wind_vane',
    kind: 'control',
    label: '校准飞艇廊桥风速风向标',
    part: VANE_NODE,
    approachLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(72), 0),
    contactLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M + 1.3, toLocalZ(66), 0),
    exitLocal: makeSocketPose(toLocalX(EAST_CX), STORY1_M + STORY2_M, toLocalZ(76), Math.PI),
  }),
  Object.freeze({
    id: 'sock_west_pier_main_portal',
    kind: 'door',
    label: '步入西桥塔通关拱门',
    approachLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1), Math.PI),
    exitLocal: makeSocketPose(toLocalX(WEST_CX), 0, toLocalZ(PIER_Z1 - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_east_pier_main_portal',
    kind: 'door',
    label: '步入东桥塔值守拱门',
    approachLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1), Math.PI),
    exitLocal: makeSocketPose(toLocalX(EAST_CX), 0, toLocalZ(PIER_Z1 - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_airship_dispatch_schedule_board',
    kind: 'text',
    label: '查阅飞艇云泊班次与风况牌',
    approachLocal: makeSocketPose(toLocalX(WEST_CX + 14), 0, toLocalZ(PIER_Z1 + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(WEST_CX + 14), 1.5, toLocalZ(PIER_Z1 + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(WEST_CX + 14), 0, toLocalZ(PIER_Z1 + 12), 0),
  }),
  Object.freeze({
    id: 'sock_airship_dockmaster_station',
    kind: 'station',
    label: '使用飞艇廊桥调度值守台',
    approachLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(60), 0),
    contactLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(56), 0),
    exitLocal: makeSocketPose(toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(64), Math.PI),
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
      at: Object.freeze([toLocalX(WEST_CX + 14), 1.5, toLocalZ(PIER_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'airship_dockmaster_station',
      kind: 'station',
      domain: 'navigation',
      socket: 'sock_airship_dockmaster_station',
      at: Object.freeze([toLocalX(MID), STORY1_M + STORY2_M, toLocalZ(56)]),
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

// Grand Freeport harbor limestone, riveted iron, seasoned teak, polished brass & verdigris copper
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

/**
 * Carve a deep-recessed nautical arched/porthole window on a North/South masonry or iron wall.
 */
function carveNauticalWindowNS(g, cx, y0, y1, wallZ, halfW, matFrame, matAccent) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, matAccent);
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, matAccent);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, matFrame);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, matFrame);
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, matFrame);
}

/**
 * Carve a deep-recessed nautical arched/porthole window on an East/West masonry or iron wall.
 */
function carveNauticalWindowEW(g, wallX, y0, y1, cz, halfW, matFrame, matAccent) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, matAccent);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, matAccent);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, matFrame);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, matFrame);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, matFrame);
}

/**
 * Lazy builder for `c9_fpt_airship_mooring_bridge`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  // Horizontal-only course banding preserves greedy face-merging while giving rich ashlar depth
  const harborStoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.harborStoneA : PAL.harborStoneB);
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. FLUSH HARBOR STONE PLINTH & CENTRAL PASSAGE PAVING (Y = 0..1)
  // =========================================================================
  g.box(WEST_X0 - 2, 0, PIER_Z0 - 2, EAST_X1 + 2, 1, PIER_Z1 + 2, PAL.floorStone);
  // Grounded stone approach aprons on South & North sides (Y = 0 only)
  g.box(WEST_X0, 0, PIER_Z1 + 2, EAST_X1, 0, PIER_Z1 + 8, PAL.plinthStone);
  g.box(WEST_X0, 0, PIER_Z0 - 8, EAST_X1, 0, PIER_Z0 - 2, PAL.plinthStone);

  // =========================================================================
  // 2. TWIN STONE BRIDGE PIERS (STORY 1: Y = 1..FLOOR2, PURE EMPTY HALLS)
  // =========================================================================
  const T = 3; // 360mm thick stone pier walls
  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    // Perimeter walls
    g.box(px0, 1, PIER_Z0, px1, FLOOR2, PIER_Z0 + T, harborStoneBand);
    g.box(px0, 1, PIER_Z1 - T, px1, FLOOR2, PIER_Z1, harborStoneBand);
    g.box(px0, 1, PIER_Z0, px0 + T, FLOOR2, PIER_Z1, harborStoneBand);
    g.box(px1 - T, 1, PIER_Z0, px1, FLOOR2, PIER_Z1, harborStoneBand);
    // Battered sea-stone plinth skirt
    g.box(px0 - 1, 0, PIER_Z0 - 1, px1 + 1, 6, PIER_Z0 + 1, PAL.plinthStone);
    g.box(px0 - 1, 0, PIER_Z1 - 1, px1 + 1, 6, PIER_Z1 + 1, PAL.plinthStone);
    g.box(px0 - 1, 0, PIER_Z0 - 1, px0 + 1, 6, PIER_Z1 + 1, PAL.plinthStone);
    g.box(px1 - 1, 0, PIER_Z0 - 1, px1 + 1, 6, PIER_Z1 + 1, PAL.plinthStone);
    // Corner ashlar quoins
    for (let y = 2; y < FLOOR2; y += 6) {
      g.box(px0 - 1, y, PIER_Z0 - 1, px0 + 3, y + 3, PIER_Z0 + 3, quoinAshlar);
      g.box(px1 - 3, y, PIER_Z0 - 1, px1 + 1, y + 3, PIER_Z0 + 3, quoinAshlar);
      g.box(px0 - 1, y, PIER_Z1 - 3, px0 + 3, y + 3, PIER_Z1 + 1, quoinAshlar);
      g.box(px1 - 3, y, PIER_Z1 - 3, px1 + 1, y + 3, PIER_Z1 + 1, quoinAshlar);
    }
    // Hollow pure empty pier ground hall
    g.clearBox(px0 + T + 1, 2, PIER_Z0 + T + 1, px1 - T - 1, FLOOR2 - 1, PIER_Z1 - T - 1);
  }

  // Grand Vaulted Central Harbor Arch spanning between West & East piers (gx = 52..88, y = 22..34)
  g.box(WEST_X1, 28, PIER_Z0 + 4, EAST_X0, FLOOR2, PIER_Z1 - 4, harborStoneBand);
  // Curved arch haunches on West & East sides of central passage
  for (let step = 0; step < 8; step++) {
    const ay = 20 + step;
    const inset = 8 - step;
    g.box(WEST_X1, ay, PIER_Z0 + 4, WEST_X1 + inset, ay + 1, PIER_Z1 - 4, PAL.plinthStone);
    g.box(EAST_X0 - inset, ay, PIER_Z0 + 4, EAST_X0, ay + 1, PIER_Z1 - 4, PAL.plinthStone);
  }
  // Brass keystone emblems on North & South arch faces
  g.box(MID - 2, 27, PIER_Z0 + 3, MID + 2, 33, PIER_Z0 + 5, brassMetal);
  g.box(MID - 2, 27, PIER_Z1 - 5, MID + 2, 33, PIER_Z1 - 3, brassMetal);

  // =========================================================================
  // 3. STORY 2 RIVETED IRON & TIMBER TRUSS SKYWAY CONCOURSE (Y = 34..64)
  // =========================================================================
  const SKY_Z0 = 24;
  const SKY_Z1 = 86;
  // Continuous riveted iron floor girder & teak concourse deck (topY = FLOOR2 = 34 -> 4.08m)
  g.box(WEST_X0 - 1, FLOOR2 - 2, SKY_Z0 - 1, EAST_X1 + 1, FLOOR2 - 1, SKY_Z1 + 1, PAL.ironDark);
  g.box(WEST_X0 + 2, FLOOR2 - 1, SKY_Z0 + 2, EAST_X1 - 2, FLOOR2 - 1, SKY_Z1 - 2, PAL.teakDeck);

  // Twin pier stone walls continuing up through Story 2
  for (const [px0, px1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    g.box(px0, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z0 + T, harborStoneBand);
    g.box(px0, FLOOR2 + 1, SKY_Z1 - T, px1, FLOOR3, SKY_Z1, harborStoneBand);
    g.box(px0, FLOOR2 + 1, SKY_Z0, px0 + T, FLOOR3, SKY_Z1, harborStoneBand);
    g.box(px1 - T, FLOOR2 + 1, SKY_Z0, px1, FLOOR3, SKY_Z1, harborStoneBand);
  }

  // Central skyway riveted iron-frame sidewalls with Warren truss framing (gx = WEST_X1..EAST_X0)
  g.box(WEST_X1, FLOOR2 + 1, SKY_Z0, EAST_X0, FLOOR2 + 9, SKY_Z0 + 2, PAL.ironMid);
  g.box(WEST_X1, FLOOR2 + 1, SKY_Z1 - 2, EAST_X0, FLOOR2 + 9, SKY_Z1, PAL.ironMid);
  g.box(WEST_X1, FLOOR3 - 5, SKY_Z0, EAST_X0, FLOOR3, SKY_Z0 + 2, PAL.ironDark);
  g.box(WEST_X1, FLOOR3 - 5, SKY_Z1 - 2, EAST_X0, FLOOR3, SKY_Z1, PAL.ironDark);
  // Vertical riveted iron truss stanchions & brass gusset plates
  for (let gx = WEST_X1; gx <= EAST_X0; gx += 12) {
    g.box(gx - 1, FLOOR2 + 1, SKY_Z0 - 1, gx + 1, FLOOR3, SKY_Z0 + 2, PAL.ironDark);
    g.box(gx - 1, FLOOR2 + 1, SKY_Z1 - 2, gx + 1, FLOOR3, SKY_Z1 + 1, PAL.ironDark);
    g.box(gx - 1, FLOOR2 + 8, SKY_Z0 - 1, gx + 1, FLOOR2 + 10, SKY_Z0, PAL.brassGold);
    g.box(gx - 1, FLOOR2 + 8, SKY_Z1, gx + 1, FLOOR2 + 10, SKY_Z1 + 1, PAL.brassGold);
  }
  // Clear full continuous Story 2 passenger concourse interior from West pier to East pier
  g.clearBox(WEST_X0 + T + 1, FLOOR2, SKY_Z0 + T + 1, EAST_X1 - T - 1, FLOOR3 - 1, SKY_Z1 - T - 1);

  // =========================================================================
  // 4. STORY 3 SKY-MOORING BOARDING DECK, CANTILEVERED JETTY & TWIN TURRETS
  // =========================================================================
  // Heavy iron deck girder & teak boarding deck at FLOOR3 (topY = 64 -> 7.68m)
  g.box(WEST_X0 - 1, FLOOR3 - 2, SKY_Z0 - 1, EAST_X1 + 1, FLOOR3 - 1, SKY_Z1 + 1, PAL.ironDark);
  g.box(WEST_X0 + 2, FLOOR3 - 1, SKY_Z0 + 2, EAST_X1 - 2, FLOOR3 - 1, SKY_Z1 - 2, PAL.teakDeck);

  // Cantilevered South Airship Boarding Jetty (gx = 46..94, gz = SKY_Z1..106)
  const JETTY_X0 = 46;
  const JETTY_X1 = 94;
  const JETTY_Z1 = 105;
  g.box(JETTY_X0, FLOOR3 - 2, SKY_Z1, JETTY_X1, FLOOR3 - 1, JETTY_Z1, PAL.ironDark);
  g.box(JETTY_X0 + 1, FLOOR3 - 1, SKY_Z1, JETTY_X1 - 1, FLOOR3 - 1, JETTY_Z1 - 1, PAL.teakDeck);
  // Diagonal riveted iron cantilever struts under boarding jetty
  for (const jx of [JETTY_X0 + 3, MID - 12, MID + 12, JETTY_X1 - 3]) {
    g.box(jx - 1, FLOOR3 - 10, SKY_Z1, jx + 1, FLOOR3 - 1, SKY_Z1 + 5, PAL.ironDark);
    g.box(jx - 1, FLOOR3 - 5, SKY_Z1 + 5, jx + 1, FLOOR3 - 1, SKY_Z1 + 13, PAL.ironDark);
  }
  // Safety iron railings around cantilevered jetty perimeter (leaving front South nose open for gangway)
  g.box(JETTY_X0, FLOOR3 + 7, SKY_Z1, JETTY_X0 + 1, FLOOR3 + 8, JETTY_Z1, PAL.brassGold);
  g.box(JETTY_X1 - 1, FLOOR3 + 7, SKY_Z1, JETTY_X1, FLOOR3 + 8, JETTY_Z1, PAL.brassGold);
  for (let gz = SKY_Z1 + 2; gz <= JETTY_Z1; gz += 5) {
    g.box(JETTY_X0, FLOOR3, gz, JETTY_X0 + 1, FLOOR3 + 7, gz + 1, PAL.ironDark);
    g.box(JETTY_X1 - 1, FLOOR3, gz, JETTY_X1, FLOOR3 + 7, gz + 1, PAL.ironDark);
  }

  // Twin Stone-and-Bronze Bridgehead Turrets (Story 3: y = FLOOR3..PLATE, capped with verdigris domes)
  const TUR_Z0 = 32;
  const TUR_Z1 = 78;
  for (const [tx0, tx1] of [[WEST_X0 + 2, WEST_X1 - 2], [EAST_X0 + 2, EAST_X1 - 2]]) {
    g.box(tx0, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z0 + T, harborStoneBand);
    g.box(tx0, FLOOR3, TUR_Z1 - T, tx1, PLATE, TUR_Z1, harborStoneBand);
    g.box(tx0, FLOOR3, TUR_Z0, tx0 + T, PLATE, TUR_Z1, harborStoneBand);
    g.box(tx1 - T, FLOOR3, TUR_Z0, tx1, PLATE, TUR_Z1, harborStoneBand);
    g.clearBox(tx0 + T + 1, FLOOR3, TUR_Z0 + T + 1, tx1 - T - 1, PLATE - 1, TUR_Z1 - T - 1);
    // Brass cornice band at PLATE
    g.box(tx0 - 1, PLATE - 1, TUR_Z0 - 1, tx1 + 1, PLATE + 1, TUR_Z1 + 1, PAL.ironDark);
    g.box(tx0 - 1, PLATE + 1, TUR_Z0 - 1, tx1 + 1, PLATE + 2, TUR_Z1 + 1, PAL.brassGold);
    // Stepped verdigris-copper turret dome (y = PLATE+2..PLATE+17 = 96..111)
    for (let step = 0; step <= 14; step += 2) {
      const inset = Math.floor(step * 0.9);
      if (tx0 + inset >= tx1 - inset || TUR_Z0 + inset >= TUR_Z1 - inset) break;
      const domeColor = step % 4 === 0 ? PAL.verdigrisDome : PAL.verdigrisDark;
      g.box(tx0 + inset, PLATE + 2 + step, TUR_Z0 + inset, tx1 - inset, PLATE + 4 + step, TUR_Z1 - inset, domeColor);
    }
  }
  // West turret copper lightning finial
  g.box(WEST_CX - 1, PLATE + 16, 54, WEST_CX + 1, PLATE + 24, 56, brassMetal);

  // Central Level 3 Overhead Iron Gantry Archway Canopy connecting the two turrets (y = FLOOR3+1..PLATE)
  g.box(WEST_X1 - 2, PLATE - 4, SKY_Z0 + 6, EAST_X0 + 2, PLATE, SKY_Z1 - 6, PAL.ironDark);
  g.box(WEST_X1 - 2, PLATE, SKY_Z0 + 8, EAST_X0 + 2, PLATE + 2, SKY_Z1 - 8, PAL.verdigrisDome);
  // Central South boarding portal arch framing (y = FLOOR3..PLATE-4)
  g.box(WEST_X1 - 2, FLOOR3, SKY_Z1 - 6, MID - 11, PLATE - 4, SKY_Z1 - 4, PAL.ironMid);
  g.box(MID + 11, FLOOR3, SKY_Z1 - 6, EAST_X0 + 2, PLATE - 4, SKY_Z1 - 4, PAL.ironMid);
  // Ensure upper boarding concourse portal (2.40m x 2.88m) is 100% clear
  g.clearBox(MID - 10, FLOOR3, SKY_Z1 - 10, MID + 10, FLOOR3 + BOARD_H_CELLS, SKY_Z1 + 2);
  // Connect both 3F bridgehead turrets to the central 3F boarding concourse deck
  g.clearBox(WEST_X1 - 7, FLOOR3, 48, WEST_X1 - 1, FLOOR3 + 22, 62);
  g.clearBox(EAST_X0 + 1, FLOOR3, 48, EAST_X0 + 7, FLOOR3 + 22, 62);

  // =========================================================================
  // 5. REAL NAMED MOVABLE SUBMESHES (100% BOUND TO object3D & kineticParts)
  // =========================================================================
  // (A) `airship_bridge_mooring_winch` — Heavy brass & iron mooring cable winch drum on 3F South jetty
  // Centered at (gx = MID = 70, gy = 70, gz = 99)
  g.box(MID - 6, FLOOR3, 97, MID - 4, 73, 101, PAL.ironDark, WINCH_NODE); // West winch pedestal
  g.box(MID + 4, FLOOR3, 97, MID + 6, 73, 101, PAL.ironDark, WINCH_NODE); // East winch pedestal
  g.box(MID - 5, 68, 98, MID + 5, 72, 100, PAL.brassGold, WINCH_NODE); // Central grooved brass cable drum
  g.box(MID - 7, 67, 98, MID - 6, 73, 100, PAL.brassGold, WINCH_NODE); // West spoked handwheel
  g.box(MID + 6, 67, 98, MID + 7, 73, 100, PAL.brassGold, WINCH_NODE); // East spoked handwheel

  // (B) `airship_bridge_wind_vane` — Rotating brass & verdigris anemometer & wind vane atop East turret
  // Centered at (gx = EAST_CX = 107, gy = 110..124, gz = 55)
  g.box(EAST_CX - 1, 110, 54, EAST_CX + 1, 123, 56, PAL.brassGold, VANE_NODE); // Central vertical spindle
  g.box(EAST_CX - 7, 118, 55, EAST_CX + 7, 120, 55, PAL.brassGold, VANE_NODE); // Directional arrow shaft
  g.box(EAST_CX + 5, 117, 54, EAST_CX + 8, 121, 56, PAL.verdigrisDome, VANE_NODE); // Arrowhead pointer
  g.box(EAST_CX - 9, 116, 55, EAST_CX - 6, 122, 55, PAL.cobaltBanner, VANE_NODE); // Tail fin rudder
  g.box(EAST_CX, 122, 50, EAST_CX, 123, 60, PAL.ironDark, VANE_NODE); // Cross-axis anemometer arm

  // =========================================================================
  // 6. TRUE HOLLOWED UNOBSTRUCTED ENTRANCES & FOUR-SIDED NAUTICAL WINDOWS
  // =========================================================================
  // West & East Pier South Arched Portals (2.16m wide x 2.88m tall each, zero obstruction)
  for (const cx of [WEST_CX, EAST_CX]) {
    const dx0 = cx - Math.floor(DOOR_W_CELLS / 2);
    const dx1 = dx0 + DOOR_W_CELLS - 1;
    g.clearBox(dx0, 2, PIER_Z1 - 6, dx1, 1 + DOOR_H_CELLS, PIER_Z1 + 6);
    g.box(dx0 - 2, 1, PIER_Z1 - 2, dx0 - 1, 2 + DOOR_H_CELLS, PIER_Z1 + 2, ironMetal);
    g.box(dx1 + 1, 1, PIER_Z1 - 2, dx1 + 2, 2 + DOOR_H_CELLS, PIER_Z1 + 2, ironMetal);
    g.box(dx0 - 3, 2 + DOOR_H_CELLS, PIER_Z1 - 2, dx1 + 3, 5 + DOOR_H_CELLS, PIER_Z1 + 3, brassMetal);
    // Inner archway connecting each pier hall directly into the central harbor cargo passage
    const innerX = cx === WEST_CX ? WEST_X1 : EAST_X0;
    g.clearBox(innerX - 5, 2, 48, innerX + 5, 24, 62);
  }
  // Dispatch schedule notice board beside West pier entrance (matched to text port)
  g.box(WEST_CX + 11, 10, PIER_Z1, WEST_CX + 17, 18, PIER_Z1 + 2, PAL.teakBeam);

  // Four-sided deep-recessed nautical windows (strictly inside window frames, away from doorways)
  // North facade (Story 1 & Story 2 across both piers)
  carveNauticalWindowNS(g, WEST_CX, 12, 24, PIER_Z0, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, EAST_CX, 12, 24, PIER_Z0, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, WEST_CX, 44, 54, SKY_Z0, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, EAST_CX, 44, 54, SKY_Z0, 5, PAL.ironDark, PAL.brassGold);

  // South facade (Story 2 pier faces & Story 3 turret faces)
  carveNauticalWindowNS(g, WEST_CX, 44, 54, SKY_Z1, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, EAST_CX, 44, 54, SKY_Z1, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, WEST_CX, 74, 84, TUR_Z1, 4, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowNS(g, EAST_CX, 74, 84, TUR_Z1, 4, PAL.ironDark, PAL.brassGold);

  // West outer elevation (Story 1 & Story 2)
  carveNauticalWindowEW(g, WEST_X0, 12, 24, 55, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowEW(g, WEST_X0, 44, 54, 55, 5, PAL.ironDark, PAL.brassGold);

  // East outer elevation (Story 1 & Story 2)
  carveNauticalWindowEW(g, EAST_X1, 12, 24, 55, 5, PAL.ironDark, PAL.brassGold);
  carveNauticalWindowEW(g, EAST_X1, 44, 54, 55, 5, PAL.ironDark, PAL.brassGold);

  // Continuous LOD0/LOD1-walkable pier staircases (rise=2, run=2, width=10, even-aligned)
  // 1F (topY=2) -> 2F (topY=34): West pier straight flight (x=20..29, z=75..44, 16 steps)
  g.clearBox(18, FLOOR2 - 2, 44, 31, FLOOR3 - 3, 77);
  for (let s = 0; s < 16; s += 1) {
    const zLo = 74 - s * 2;
    const zHi = zLo + 1;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(18, yTop, zLo, 31, Math.min(FLOOR3 - 3, yTop + 18), zHi);
    g.box(20, yBot, zLo, 29, yTop - 1, zHi, PAL.teakDeck);
  }
  // 2F (topY=34) -> 3F (topY=64): East pier straight flight (x=108..117, z=71..42, 15 steps)
  g.clearBox(106, FLOOR3 - 2, 42, 119, PLATE - 2, 73);
  for (let s = 0; s < 15; s += 1) {
    const zLo = 70 - s * 2;
    const zHi = zLo + 1;
    const yTop = 36 + s * 2;
    const yBot = Math.max(FLOOR2 - 2, yTop - 4);
    g.clearBox(106, yTop, zLo, 119, Math.min(PLATE - 2, yTop + 18), zHi);
    g.box(108, yBot, zLo, 117, yTop - 1, zHi, PAL.teakDeck);
  }

  // Warm emissive pier doorway, skybridge, jetty & turret lanterns (strictly inside bbox)
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038);
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [WEST_CX - 12, 20, PIER_Z1 + 3, 0, 1],
    [WEST_CX + 12, 22, PIER_Z1 + 3, 0, 1],
    [EAST_CX - 12, 20, PIER_Z1 + 3, 0, 1],
    [EAST_CX + 12, 20, PIER_Z1 + 3, 0, 1],
    [WEST_CX - 10, 49, SKY_Z1 + 3, 0, 1],
    [WEST_CX + 10, 49, SKY_Z1 + 3, 0, 1],
    [EAST_CX - 10, 49, SKY_Z1 + 3, 0, 1],
    [EAST_CX + 10, 49, SKY_Z1 + 3, 0, 1],
    [WEST_X1 + 12, FLOOR2 + 12, SKY_Z1 + 3, 0, 1],
    [EAST_X0 - 12, FLOOR2 + 12, SKY_Z1 + 3, 0, 1],
    [JETTY_X0 + 1, FLOOR3 + 11, JETTY_Z1 - 2, 0, 0],
    [JETTY_X1 - 1, FLOOR3 + 11, JETTY_Z1 - 2, 0, 0],
    [WEST_CX - 9, 79, TUR_Z1 + 3, 0, 1],
    [WEST_CX + 9, 79, TUR_Z1 + 3, 0, 1],
    [EAST_CX - 9, 79, TUR_Z1 + 3, 0, 1],
    [EAST_CX + 9, 79, TUR_Z1 + 3, 0, 1],
    [WEST_X0 - 1, 49, 44, -1, 0],
    [EAST_X1 + 1, 49, 44, 1, 0],
    [WEST_CX - 10, 18, PIER_Z0 - 3, 0, -1],
    [EAST_CX + 10, 18, PIER_Z0 - 3, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // =========================================================================
  // 7. COMPLIANT GLASS PANES, WIND PENNANTS & KINETIC PARTS
  // =========================================================================
  const glassPanes = Object.freeze([
    // North facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(18), toLocalZ(PIER_Z0)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(18), toLocalZ(PIER_Z0)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(49), toLocalZ(SKY_Z0)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(49), toLocalZ(SKY_Z0)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    // South facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(49), toLocalZ(SKY_Z1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(49), toLocalZ(SKY_Z1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_CX), toLocalY(79), toLocalZ(TUR_Z1)]), size: Object.freeze([0.96, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_CX), toLocalY(79), toLocalZ(TUR_Z1)]), size: Object.freeze([0.96, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9be8a, opacity: 0.36 }),
    // West facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(WEST_X0), toLocalY(18), toLocalZ(55)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(WEST_X0), toLocalY(49), toLocalZ(55)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    // East facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(EAST_X1), toLocalY(18), toLocalZ(55)]), size: Object.freeze([1.2, 1.44]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(EAST_X1), toLocalY(49), toLocalZ(55)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9ec4d8, opacity: 0.36 }),
  ]);

  // Four Grand Freeport sky-pier wind-direction banners flanking the bridge piers and jetty
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(WEST_X1 + 2), toLocalY(48), toLocalZ(SKY_Z1 + 2)]),
      size: Object.freeze([0.85, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.cobaltBanner,
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EAST_X0 - 2), toLocalY(48), toLocalZ(SKY_Z1 + 2)]),
      size: Object.freeze([0.85, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.cobaltBanner,
      amplitude: 0.14,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(JETTY_X0 - 1), toLocalY(60), toLocalZ(JETTY_Z1 - 2)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.brassGold,
      amplitude: 0.15,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(JETTY_X1 + 1), toLocalY(60), toLocalZ(JETTY_Z1 - 2)]),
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
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([WINCH_PIVOT_X, WINCH_PIVOT_Y, WINCH_PIVOT_Z]),
      amplitude: 6.2832,
      speed: 0.55,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([VANE_PIVOT_X, VANE_PIVOT_Y, VANE_PIVOT_Z]),
      amplitude: 1.5708,
      speed: 0.4,
    }),
  ]);

  // Mandatory grid inspection hook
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

  // Bind named submesh identifiers onto object3D buffers & children for 100% getObjectByName hit
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === WINCH_NODE || buf.materialKey === VANE_NODE)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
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

  return handle;
}

export default build;
