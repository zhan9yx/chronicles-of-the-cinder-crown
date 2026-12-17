/**
 * @file src/content/packs/cultures/marches_ironthorn/p3b_c3_it_bld_crenellated_signal_watchhouse.js
 * Phase 3 Wave P3B11 Seat 4 Standalone Architectural Module:
 * `c3_it_bld_crenellated_signal_watchhouse` - 霜脊黑花岗岩烽火边防哨楼 (Frostspine Black-Granite Crenellated Signal Watchhouse).
 *
 * Reworked Ironthorn Marches three-level fortified border watchhouse:
 *  1. Preserves Frostspine black-granite & obsidian ashlar masonry, riveted black-iron corner
 *     straps, sawtooth Ironthorn crenellated merlons, heraldic crimson-iron shield crests,
 *     glowing pine-resin summit signal beacon brazier (`facilities.hearths`), and warm nocturnal
 *     arrow-slit watch lights.
 *  2. Fixes `levels_disconnected` via two continuous two-flight L-shaped interior smoked-larch
 *     staircases (0.08m rise / 0.16m tread, 1.28m clear width, generous stairwell headroom)
 *     linking 1F garrison guardroom (`0.16m`) -> 2F officer watch gallery (`3.28m`) -> 3F
 *     open-air crenellated signal battlement deck (`6.48m`).
 *  3. Unobstructed South portcullis gatehouse portal and East supply-yard doorway (zero glass
 *     in passage), dry-carved fire-quench cistern (`waterLayout` v2), 10 warm-lit recessed arrow
 *     slits (`glassPanes`), and 4 wind-swaying Ironthorn watch banners (`clothParts`).
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `watchhouse_signal_lantern_arm`, `watchhouse_alarm_bell`, and `watchhouse_ironthorn_vane`,
 *     wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_it_bld_crenellated_signal_watchhouse';

const VS = 0.08;
const W = 152;
const H = 148;
const D = 136;

const A = 18;
const B = 108;
const C = 22;
const D_WALL = 108;
const MID_X = 63;
const MID_Z = 65;

const FLOOR1 = 2; // 0.16m
const FLOOR2 = 40; // 3.20m (top 41 -> 3.28m)
const DECK3 = 80; // 6.40m (top 81 -> 6.48m)
const MERLON_TOP = 92;

const LANTERN_NODE = 'watchhouse_signal_lantern_arm';
const BELL_NODE = 'watchhouse_alarm_bell';
const VANE_NODE = 'watchhouse_ironthorn_vane';

function toLocalX(gx) {
  return +((gx - W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - D * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2 + 1,
  floor3Top: DECK3 + 1,
  plate: DECK3,
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'ironthorn_watchhouse_quench_cistern',
      kind: 'fortified_fire_quench_cistern',
      dryCarved: true,
      floorY: toLocalY(4),
      rimY: toLocalY(10),
      waterLevelY: toLocalY(8),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(116), y: toLocalY(4), z: toLocalZ(74) }),
        max: Object.freeze({ x: toLocalX(132), y: toLocalY(10), z: toLocalZ(94) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'watchhouse_guardroom_hearth',
      roomId: 'garrison_guardroom_1f',
      positionMeters: Object.freeze([toLocalX(32), toLocalY(6), toLocalZ(18)]),
      flueExitMeters: Object.freeze([toLocalX(32), toLocalY(112), toLocalZ(18)]),
      throughFlue: true,
    }),
    Object.freeze({
      id: 'turret_crown_signal_beacon_brazier',
      roomId: 'crenellated_beacon_deck_3f',
      positionMeters: Object.freeze([toLocalX(118), toLocalY(88), toLocalZ(41)]),
      flueExitMeters: Object.freeze([toLocalX(118), toLocalY(104), toLocalZ(41)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '霜脊黑花岗岩烽火边防哨楼',
  nameEn: 'Frostspine Black-Granite Crenellated Signal Watchhouse',
  lore: '铁棘边疆霜脊黑花岗岩三层垛口烽火哨楼，铆接黑铁角箍与锯齿女墙拱卫边防箭孔，室内双段熏落叶松折梯直通二层哨廊与三层露天烽火垛台，夜色下松脂烽火与信号灯笼遥相呼应。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'marches_ironthorn',
  buildingRole: 'crenellated_signal_watchhouse',
  massingTopology: 'fortified_signal_watchhouse',
  stories: 3,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(MERLON_TOP * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_marches_ironthorn',
    'building',
    'watchhouse',
    'signal_beacon',
    'crenellated',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4),
    +((DECK3 - FLOOR2) * VS).toFixed(4),
    +((124 - DECK3) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_portcullis_gate_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_supply_yard_portal',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 23,
      heightCells: 28,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'garrison_guardroom_1f',
      name: '一层边防驻军值守厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'officer_watch_gallery_2f',
      name: '二层哨官箭廊与军械室',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(DECK3 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'crenellated_beacon_deck_3f',
      name: '三层锯齿垛口与烽火信号台',
      floor: 3,
      floorY: toLocalY(DECK3 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(DECK3 + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(134), y: toLocalY(124), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'watchhouse_l_stair_1f_to_2f',
      fromRoom: 'garrison_guardroom_1f',
      toRoom: 'officer_watch_gallery_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'watchhouse_l_stair_2f_to_3f',
      fromRoom: 'officer_watch_gallery_2f',
      toRoom: 'crenellated_beacon_deck_3f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'south_signal_lantern_pendulum',
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(98), toLocalZ(D_WALL + 4)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: 'beacon_gantry_alarm_bell',
    node: BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(118), toLocalY(108), toLocalZ(41)]),
    amplitudeRad: 0.22,
    speedRadPerSec: 2.1,
  }),
  Object.freeze({
    id: 'turret_ironthorn_weathervane',
    node: VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(118), toLocalY(122), toLocalZ(41)]),
    speedRadPerSec: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'crenellated_signal_watchhouse',
  stories: 3,
  floors: 3,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_portcullis_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_signal_lantern_crane',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - 16) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_alarm_bell_rope',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(110), y: toLocalY(DECK3 + 1), z: toLocalZ(41) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(DECK3 + 1), z: toLocalZ(41) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(DECK3 + 1), z: toLocalZ(41) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(DECK3 + 1), z: toLocalZ(41) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_turret_vane_gauge',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(118), y: toLocalY(DECK3 + 1), z: toLocalZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: toLocalY(DECK3 + 1), z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: toLocalY(DECK3 + 1), z: toLocalZ(52) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: toLocalY(DECK3 + 1), z: toLocalZ(60) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_frontier_dispatch_board',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchhouse_signal_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_signal_lantern_crane',
      at: Object.freeze([toLocalX(MID_X), toLocalY(98), toLocalZ(D_WALL + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_alarm_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_alarm_bell_rope',
      at: Object.freeze([toLocalX(118), toLocalY(108), toLocalZ(41)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_weathervane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_turret_vane_gauge',
      at: Object.freeze([toLocalX(118), toLocalY(122), toLocalZ(41)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_south_gate_door',
      kind: 'door',
      socket: 'sock_south_portcullis_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_dispatch_board_text',
      kind: 'text',
      socket: 'sock_frontier_dispatch_board',
      at: Object.freeze([toLocalX(MID_X - 18), toLocalY(FLOOR1 + 14), toLocalZ(D_WALL + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (_x, y, _z) => ((Math.floor(y / 6) & 1) === 0 ? baseHex : lightHex);
}
function makeSolid(hex) {
  return () => hex;
}

function createPalette() {
  return {
    graniteBlack: makeStone(0x2f3238, 0x393d45),
    obsidianAshlar: makeStone(0x444852, 0x525763),
    ironBlack: makeSolid(0x22252b),
    ironSteel: makeSolid(0x555c66),
    larchDark: makeSolid(0x4b3322),
    larchPlank: makeSolid(0x6b4a32),
    larchLight: makeSolid(0x825b3e),
    crimsonCrest: makeSolid(0x8c2828),
    bronzeBell: makeSolid(0xc49540),
    beaconFire: makeSolid(0xff7824),
    lanternAmber: makeSolid(0xffc04d),
  };
}

function buildWatchhouse(g, P, glassPanes) {
  // 1. Grounded Frostspine Black-Granite Rampart Plinth & 1F Guardroom Floor (y = 0..1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, P.graniteBlack(MID_X, 0, MID_Z));
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, P.obsidianAshlar(MID_X, 1, MID_Z));

  // 2. Two-Story Black-Granite Keep & 3F Open-Air Crenellated Battlement Deck (y = 2..DECK3)
  g.box(A, 2, C, B, DECK3, D_WALL, P.graniteBlack(MID_X, 40, MID_Z));
  g.clearBox(A + 4, FLOOR1, C + 4, B - 4, FLOOR2 - 2, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, DECK3 - 2, D_WALL - 4);
  // 2F smoked-larch watch gallery slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, P.larchPlank(MID_X, FLOOR2, MID_Z));
  // 3F black-granite battlement deck slab (y = DECK3 - 1 .. DECK3)
  g.box(A + 3, DECK3 - 1, C + 3, B - 3, DECK3, D_WALL - 3, P.obsidianAshlar(MID_X, DECK3, MID_Z));

  // Riveted black-iron corner straps, stepped bastion buttresses & smoked-larch hoarding belt
  for (const bx of [A, A + 30, B - 30, B]) {
    g.box(bx - 2, 0, C - 2, bx + 2, DECK3, C + 1, P.obsidianAshlar(bx, 40, C));
    g.box(bx - 2, 0, D_WALL - 1, bx + 2, DECK3, D_WALL + 2, P.obsidianAshlar(bx, 40, D_WALL));
  }
  for (const bz of [C, MID_Z - 16, MID_Z + 16, D_WALL]) {
    g.box(A - 2, 0, bz - 2, A + 1, DECK3, bz + 2, P.obsidianAshlar(A, 40, bz));
    g.box(B - 1, 0, bz - 2, B + 2, DECK3, bz + 2, P.obsidianAshlar(B, 40, bz));
  }
  // Smoked-larch hoarding cornice belt under 3F parapet
  g.box(A - 2, DECK3 - 3, C - 2, B + 2, DECK3, C + 1, P.larchDark(MID_X, DECK3 - 1, C));
  g.box(A - 2, DECK3 - 3, D_WALL - 1, B + 2, DECK3, D_WALL + 2, P.larchDark(MID_X, DECK3 - 1, D_WALL));
  g.box(A - 2, DECK3 - 3, C - 2, A + 1, DECK3, D_WALL + 2, P.larchDark(A, DECK3 - 1, MID_Z));
  g.box(B - 1, DECK3 - 3, C - 2, B + 2, DECK3, D_WALL + 2, P.larchDark(B, DECK3 - 1, MID_Z));

  // 3. Crenellated Sawtooth Ironthorn Parapet & Merlons around 3F Battlement Deck (y = 81..92)
  g.box(A - 2, DECK3 + 1, C - 2, B + 2, DECK3 + 7, C + 2, P.graniteBlack(MID_X, DECK3 + 4, C));
  g.box(A - 2, DECK3 + 1, D_WALL - 2, B + 2, DECK3 + 7, D_WALL + 2, P.graniteBlack(MID_X, DECK3 + 4, D_WALL));
  g.box(A - 2, DECK3 + 1, C - 2, A + 2, DECK3 + 7, D_WALL + 2, P.graniteBlack(A, DECK3 + 4, MID_Z));
  g.box(B - 2, DECK3 + 1, C - 2, B + 2, DECK3 + 7, D_WALL + 2, P.graniteBlack(B, DECK3 + 4, MID_Z));
  // Sawtooth merlons with ironthorn spikes
  for (let mx = A; mx <= B - 6; mx += 12) {
    g.box(mx, DECK3 + 8, C - 2, mx + 6, MERLON_TOP, C + 2, P.obsidianAshlar(mx + 3, 89, C));
    g.box(mx + 2, MERLON_TOP + 1, C - 1, mx + 4, MERLON_TOP + 3, C + 1, P.ironBlack(mx + 3, MERLON_TOP + 2, C));
    g.box(mx, DECK3 + 8, D_WALL - 2, mx + 6, MERLON_TOP, D_WALL + 2, P.obsidianAshlar(mx + 3, 89, D_WALL));
    g.box(mx + 2, MERLON_TOP + 1, D_WALL - 1, mx + 4, MERLON_TOP + 3, D_WALL + 1, P.ironBlack(mx + 3, MERLON_TOP + 2, D_WALL));
  }
  for (let mz = C + 8; mz <= D_WALL - 10; mz += 12) {
    g.box(A - 2, DECK3 + 8, mz, A + 2, MERLON_TOP, mz + 6, P.obsidianAshlar(A, 89, mz + 3));
    g.box(A - 1, MERLON_TOP + 1, mz + 2, A + 1, MERLON_TOP + 3, mz + 4, P.ironBlack(A, MERLON_TOP + 2, mz + 3));
  }

  // 4. Northeast Crenellated Signal Beacon Turret Extension (x = B..134, z = 20..62, deck = DECK3)
  g.box(B - 2, 0, 20, 134, DECK3, 62, P.graniteBlack(120, 40, 41));
  // Open walkway connecting main 3F battlement deck directly onto NE beacon turret deck
  g.clearBox(B - 4, DECK3 + 1, 26, B + 4, DECK3 + 22, 56);
  // Parapet around NE beacon turret deck
  g.box(B, DECK3 + 1, 20, 134, DECK3 + 7, 23, P.graniteBlack(118, DECK3 + 4, 21));
  g.box(B, DECK3 + 1, 59, 134, DECK3 + 7, 62, P.graniteBlack(118, DECK3 + 4, 60));
  g.box(131, DECK3 + 1, 20, 134, DECK3 + 7, 62, P.graniteBlack(132, DECK3 + 4, 41));
  for (const [mx, mz] of [[112, 21], [126, 21], [132, 34], [132, 48], [112, 60], [126, 60]]) {
    g.box(mx - 2, DECK3 + 8, mz - 2, mx + 2, MERLON_TOP, mz + 2, P.obsidianAshlar(mx, 89, mz));
  }
  // Blazing Forged-Iron Pine-Resin Signal Beacon Brazier & Timber Bell Gantry at (118, 41)
  g.box(112, DECK3 + 1, 35, 124, DECK3 + 6, 47, P.ironBlack(118, DECK3 + 3, 41));
  g.box(114, DECK3 + 7, 37, 122, DECK3 + 11, 45, P.beaconFire(118, DECK3 + 9, 41), 'emissive_lamp');
  // 4 Tall Smoked-Larch Gantry Posts rising around beacon to hold alarm bell & weathervane mast (y = 81..114)
  for (const [gx, gz] of [[111, 34], [125, 34], [111, 48], [125, 48]]) {
    g.box(gx - 1, DECK3 + 1, gz - 1, gx + 1, 112, gz + 1, P.larchDark(gx, 96, gz));
  }
  g.box(110, 111, 33, 126, 114, 49, P.ironBlack(118, 112, 41));
  g.clearBox(113, 111, 36, 123, 114, 46);
  // Central crossbeam holding alarm bell + static spire mast rising to y = 120
  g.box(110, 111, 40, 126, 113, 42, P.ironBlack(118, 112, 41));
  g.box(117, 114, 40, 119, 120, 42, P.ironSteel(118, 117, 41));

  // 5. Two Unobstructed True-Carved Doorways (South Portcullis Gate & East Supply Yard, ZERO glass)
  // South main portcullis gatehouse portal (x = 51..75, y = 2..31, 2.00m x 2.40m)
  g.clearBox(MID_X - 12, FLOOR1, D_WALL - 5, MID_X + 12, FLOOR1 + 30, D_WALL + 4);
  g.box(MID_X - 16, 0, D_WALL + 1, MID_X + 16, 1, D_WALL + 9, P.obsidianAshlar(MID_X, 1, D_WALL + 5));
  g.box(MID_X - 18, 0, D_WALL + 10, MID_X + 18, 0, D_WALL + 13, P.graniteBlack(MID_X, 0, D_WALL + 11));
  // Portcullis iron teeth lintel & flanking heraldic Ironthorn crimson-and-iron shield crests
  for (let tx = MID_X - 10; tx <= MID_X + 10; tx += 4) {
    g.box(tx, FLOOR1 + 29, D_WALL + 1, tx + 1, FLOOR1 + 32, D_WALL + 2, P.ironBlack(tx, FLOOR1 + 30, D_WALL + 1));
  }
  for (const sx of [MID_X - 20, MID_X + 20]) {
    g.box(sx - 3, 24, D_WALL + 1, sx + 3, 32, D_WALL + 2, P.ironBlack(sx, 28, D_WALL + 1));
    g.box(sx - 2, 25, D_WALL + 2, sx + 2, 31, D_WALL + 2, P.crimsonCrest(sx, 28, D_WALL + 2));
  }
  // Flanking gatehouse torches
  g.box(MID_X - 15, 22, D_WALL + 2, MID_X - 14, 26, D_WALL + 3, P.lanternAmber(MID_X - 15, 24, D_WALL + 2), 'emissive_lamp');
  g.box(MID_X + 14, 22, D_WALL + 2, MID_X + 15, 26, D_WALL + 3, P.lanternAmber(MID_X + 15, 24, D_WALL + 2), 'emissive_lamp');

  // East supply-yard portal (z = 54..76, y = 2..29, 1.84m x 2.24m)
  g.clearBox(B - 5, FLOOR1, MID_Z - 11, B + 4, FLOOR1 + 28, MID_Z + 11);

  // 6. Two Continuous Walkable L-Shaped Interior Smoked-Larch Staircases (1F -> 2F -> 3F)
  // Staircase 1 (1F y = 2 -> 2F y = 40): West-North inner wall
  g.clearBox(24, FLOOR2 - 1, 28, 42, FLOOR2 + 12, 86);
  g.clearBox(24, FLOOR2 - 1, 28, 80, FLOOR2 + 12, 44);
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 82 - i * 2;
    const z0 = z1 - 1;
    g.box(25, FLOOR1, z0, 40, sy, z1, P.larchDark(32, sy, z0));
    g.box(25, sy, z0, 40, sy, z1, P.larchLight(32, sy, z0));
  }
  g.box(25, FLOOR1, 28, 40, 20, 46, P.larchDark(32, 18, 37));
  g.box(25, 20, 28, 40, 20, 46, P.larchLight(32, 20, 37));
  for (let i = 0; i < 20; i += 1) {
    const sy = 21 + i; // 21..40
    const x0 = 41 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, sy - 2, 28, x1, sy, 43, P.larchDark(x0, sy, 35));
    g.box(x0, sy, 28, x1, sy, 43, P.larchLight(x0, sy, 35));
  }
  g.box(78, FLOOR1, 28, 80, 39, 30, P.ironBlack(79, 20, 29));
  g.box(78, FLOOR1, 41, 80, 39, 43, P.ironBlack(79, 20, 42));

  // Staircase 2 (2F y = 40 -> 3F Crenellated Battlement Deck y = 80): South-East inner wall
  g.clearBox(46, DECK3 - 1, 84, 102, DECK3 + 14, 102);
  g.clearBox(84, DECK3 - 1, 41, 102, DECK3 + 14, 102);
  // Flight 2A (South inner wall: z = 85..100, 16 cells = 1.28m wide): 18 steps climbing East x = 48..83 (y = 41..58)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR2 + 1 + i; // 41..58
    const x0 = 48 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, FLOOR2 + 1, 85, x1, sy, 100, P.larchDark(x0, sy, 92));
    g.box(x0, sy, 85, x1, sy, 100, P.larchLight(x0, sy, 92));
  }
  // Mid-landing 2 (x = 84..100, z = 85..100, y = 58)
  g.box(84, FLOOR2 + 1, 85, 100, 58, 100, P.larchDark(92, 56, 92));
  g.box(84, 58, 85, 100, 58, 100, P.larchLight(92, 58, 92));
  // Flight 2B (East inner wall: x = 85..100, 16 cells = 1.28m wide): 22 steps climbing North z = 84..41 (y = 59..80)
  for (let i = 0; i < 22; i += 1) {
    const sy = 59 + i; // 59..80
    const z1 = 84 - i * 2;
    const z0 = z1 - 1;
    g.box(85, sy - 2, z0, 100, sy, z1, P.larchDark(92, sy, z0));
    g.box(85, sy, z0, 100, sy, z1, P.larchLight(92, sy, z0));
  }
  g.box(85, FLOOR2 + 1, 41, 87, 79, 43, P.ironBlack(86, 60, 42));
  g.box(98, FLOOR2 + 1, 41, 100, 79, 43, P.ironBlack(99, 60, 42));

  // 7. Southeast Fortified Supply Yard & Dry-Carved Black-Granite Fire-Quench Cistern (zero baked water)
  g.box(B, 0, 62, 136, 1, D_WALL, P.graniteBlack(122, 0, 85));
  g.box(B, 2, D_WALL - 3, 136, 22, D_WALL, P.graniteBlack(122, 12, D_WALL - 1));
  g.box(133, 2, 62, 136, 22, D_WALL, P.graniteBlack(134, 12, 85));
  // Dry-carved fire-quench cistern (x = 114..132, z = 72..96, y = 2..10)
  g.box(114, 2, 72, 132, 10, 96, P.obsidianAshlar(123, 6, 84));
  g.clearBox(116, 4, 74, 130, 12, 94);

  // 8. Northwest Garrison Warming Hearth & Continuous Hollow-Flue Chimney (x = 26..38, z = 12..24, y = 0..112)
  g.box(26, 0, 12, 38, 42, 24, P.graniteBlack(32, 20, 18));
  g.clearBox(28, 2, 14, 36, 10, 22);
  g.box(29, 2, 15, 35, 4, 21, P.beaconFire(32, 3, 18), 'emissive_lamp');
  g.box(27, 43, 13, 37, 110, 23, P.obsidianAshlar(32, 76, 18));
  g.box(26, 110, 12, 38, 112, 24, P.ironBlack(32, 111, 18));
  g.clearBox(30, 6, 16, 34, 114, 20);

  // 9. Ten Recessed Warm-Lit Arrow-Slit Watch Windows (`glassPanes`, strictly outside passages)
  for (const wx of [MID_X - 24, MID_X, MID_X + 24]) {
    const wy = FLOOR2 + 12;
    // South (+Z)
    g.clearBox(wx - 3, wy, D_WALL - 4, wx + 3, wy + 14, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
    // North (-Z)
    g.clearBox(wx - 3, wy, C - 2, wx + 3, wy + 14, C + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(C + 1)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
  }
  for (const wz of [MID_Z - 18, MID_Z + 18]) {
    const wy = FLOOR2 + 12;
    g.clearBox(A - 2, wy, wz - 3, A + 4, wy + 14, wz + 3);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 7), toLocalZ(wz)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
    g.clearBox(B - 4, wy, wz - 3, B + 2, wy + 14, wz + 3);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 7), toLocalZ(wz)]),
      size: Object.freeze([+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
  }

  // 10. Real Forged-Iron Crossbars Supporting All 4 Swaying Ironthorn Watch Banners
  for (const bx of [MID_X - 24, MID_X + 24]) {
    g.box(bx - 4, 34, D_WALL + 4, bx + 4, 35, D_WALL + 5, P.ironBlack(bx, 34, D_WALL + 4));
    g.box(bx - 3, 34, D_WALL, bx - 3, 35, D_WALL + 4, P.ironSteel(bx - 3, 34, D_WALL + 2));
    g.box(bx + 3, 34, D_WALL, bx + 3, 35, D_WALL + 4, P.ironSteel(bx + 3, 34, D_WALL + 2));
  }
  for (const bz of [MID_Z - 18, MID_Z + 18]) {
    g.box(A - 5, 34, bz - 4, A - 4, 35, bz + 4, P.ironBlack(A - 4, 34, bz));
    g.box(A - 4, 34, bz - 3, A, 35, bz - 3, P.ironSteel(A - 2, 34, bz - 3));
    g.box(A - 4, 34, bz + 3, A, 35, bz + 3, P.ironSteel(A - 2, 34, bz + 3));
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static gantries -> 0 detached cells)
  // Static iron crane post on South crenellated parapet at (MID_X, DECK3+1..100, D_WALL)
  g.box(MID_X - 1, DECK3 + 1, D_WALL - 1, MID_X + 1, 100, D_WALL + 1, P.ironBlack(MID_X, 90, D_WALL));
  g.box(MID_X - 1, 98, D_WALL + 1, MID_X + 1, 100, D_WALL + 5, P.ironBlack(MID_X, 99, D_WALL + 3));
  // Kinetic 1: Swinging Signal Lantern Arm (`watchhouse_signal_lantern_arm`)
  g.box(MID_X, 91, D_WALL + 4, MID_X, 98, D_WALL + 4, P.ironSteel(MID_X, 95, D_WALL + 4), LANTERN_NODE);
  g.box(MID_X - 2, 85, D_WALL + 2, MID_X + 2, 90, D_WALL + 6, P.lanternAmber(MID_X, 88, D_WALL + 4), LANTERN_NODE);
  g.box(MID_X - 3, 84, D_WALL + 1, MID_X + 3, 85, D_WALL + 7, P.ironBlack(MID_X, 84, D_WALL + 4), LANTERN_NODE);

  // Kinetic 2: Swinging Bronze Alarm Bell (`watchhouse_alarm_bell`) beneath NE beacon gantry crossbeam
  g.box(118, 107, 41, 118, 111, 41, P.ironSteel(118, 109, 41), BELL_NODE);
  g.box(116, 103, 39, 120, 107, 43, P.bronzeBell(118, 105, 41), BELL_NODE);
  g.box(115, 100, 38, 121, 102, 44, P.bronzeBell(118, 101, 41), BELL_NODE);

  // Kinetic 3: Spinning Ironthorn Wind-Vane (`watchhouse_ironthorn_vane`) atop beacon turret spire
  g.box(118, 120, 41, 118, 130, 41, P.ironBlack(118, 125, 41), VANE_NODE);
  g.box(111, 124, 41, 125, 126, 41, P.crimsonCrest(118, 125, 41), VANE_NODE);
  g.box(111, 123, 41, 113, 127, 41, P.bronzeBell(112, 125, 41), VANE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 24), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b4048,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 24), toLocalY(26), toLocalZ(D_WALL + 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8c2828,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4.5), toLocalY(26), toLocalZ(MID_Z - 18)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x3b4048,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.15,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4.5), toLocalY(26), toLocalZ(MID_Z + 18)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8c2828,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.2,
      phase: 3.7,
    }),
  ]);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([LANTERN_NODE, BELL_NODE, VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildWatchhouse(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}
