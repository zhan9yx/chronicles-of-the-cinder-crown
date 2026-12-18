/**
 * @file src/content/packs/cultures/marches_ironthorn/p3b_c3_it_bld_crenellated_signal_watchhouse.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c3_it_bld_crenellated_signal_watchhouse` - 霜脊黑花岗岩烽火边防哨楼 (Frostspine Black-Granite Crenellated Signal Watchhouse).
 *
 * Upgraded Ironthorn Marches three-level fortified border watchhouse at VS = 0.0625m (S = 1.28):
 *  1. Preserves Frostspine black-granite & obsidian ashlar masonry, riveted black-iron corner
 *     straps, sawtooth Ironthorn crenellated merlons, heraldic crimson-iron shield crests,
 *     glowing pine-resin summit signal beacon brazier (`facilities.hearths`), and warm nocturnal
 *     arrow-slit watch lights.
 *  2. Maintains `levels_disconnected = 0` via two continuous two-flight L-shaped interior
 *     smoked-larch staircases (1.25m clear width, generous stairwell headroom) linking 1F garrison
 *     guardroom -> 2F officer watch gallery -> 3F open-air crenellated signal battlement deck.
 *  3. Replaces all flat colors with `paint()` + elevation/temperature weathering, and adds 6.25cm
 *     `ArchitecturalRelief` sculpting (`wallFrame`, `steppedPier`, `archRing`), corbelled
 *     machicolation brackets, deep-recessed arrow-slit mullions, and stepped chimney coping.
 *  4. Preserves 100% of static exports, `kineticParts` nodes (`watchhouse_signal_lantern_arm`,
 *     `watchhouse_alarm_bell`, `watchhouse_ironthorn_vane`), `fluidContainers`, `glassPanes`, and `clothParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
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

export const entryId = 'c3_it_bld_crenellated_signal_watchhouse';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(152); // 195
const H = sc(148); // 189
const D = sc(136); // 174

const A = sc(18);      // 23
const B = sc(108);     // 138
const C = sc(22);      // 28
const D_WALL = sc(108); // 138
const MID_X = sc(63);  // 81
const MID_Z = sc(65);  // 83

const FLOOR1 = sc(2);      // 3 (0.1875m)
const FLOOR2 = sc(40);     // 51 (3.1875m, top 52 -> 3.25m)
const DECK3 = sc(80);      // 102 (6.375m, top 103 -> 6.4375m)
const MERLON_TOP = sc(92); // 118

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ironthorn_watchhouse_quench_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 965,
    spillRimY: toLocalY(sc(10)),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'ironthorn_watchhouse_quench_cistern_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX((sc(116) + sc(130)) * 0.5), y: toLocalY(sc(10)), z: toLocalZ((sc(74) + sc(94)) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.59,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'watchhouse_guardroom_hearth',
      roomId: 'garrison_guardroom_1f',
      positionMeters: Object.freeze([toLocalX(sc(32)), toLocalY(sc(6)), toLocalZ(sc(18))]),
      flueExitMeters: Object.freeze([toLocalX(sc(32)), toLocalY(sc(112)), toLocalZ(sc(18))]),
      throughFlue: true,
    }),
    Object.freeze({
      id: 'turret_crown_signal_beacon_brazier',
      roomId: 'crenellated_beacon_deck_3f',
      positionMeters: Object.freeze([toLocalX(sc(118)), toLocalY(sc(88)), toLocalZ(sc(41))]),
      flueExitMeters: Object.freeze([toLocalX(sc(118)), toLocalY(sc(104)), toLocalZ(sc(41))]),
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
  doorClearWidthM: +(sc(25) * VS).toFixed(4),
  doorClearHeightM: +(sc(30) * VS).toFixed(4),
  fluidContainers,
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
    +((sc(124) - DECK3) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(25) * VS).toFixed(4),
    height: +(sc(30) * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(25),
    heightCells: sc(30),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_portcullis_gate_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: sc(25),
      heightCells: sc(30),
      clearWidthM: +(sc(25) * VS).toFixed(4),
      clearHeightM: +(sc(30) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_supply_yard_portal',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: sc(23),
      heightCells: sc(28),
      clearWidthM: +(sc(23) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - sc(8)) * VS).toFixed(4),
    +((D_WALL - C - sc(8)) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'garrison_guardroom_1f',
      name: '一层边防驻军值守厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + sc(4)), y: toLocalY(FLOOR1), z: toLocalZ(C + sc(4)) }),
        max: Object.freeze({ x: toLocalX(B - sc(4)), y: toLocalY(FLOOR2 - 2), z: toLocalZ(D_WALL - sc(4)) }),
      }),
    }),
    Object.freeze({
      id: 'officer_watch_gallery_2f',
      name: '二层哨官箭廊与军械室',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + sc(4)), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + sc(4)) }),
        max: Object.freeze({ x: toLocalX(B - sc(4)), y: toLocalY(DECK3 - 2), z: toLocalZ(D_WALL - sc(4)) }),
      }),
    }),
    Object.freeze({
      id: 'crenellated_beacon_deck_3f',
      name: '三层锯齿垛口与烽火信号台',
      floor: 3,
      floorY: toLocalY(DECK3 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + sc(4)), y: toLocalY(DECK3 + 1), z: toLocalZ(C + sc(4)) }),
        max: Object.freeze({ x: toLocalX(sc(134)), y: toLocalY(sc(124)), z: toLocalZ(D_WALL - sc(4)) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'watchhouse_l_stair_1f_to_2f',
      fromRoom: 'garrison_guardroom_1f',
      toRoom: 'officer_watch_gallery_2f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'watchhouse_l_stair_2f_to_3f',
      fromRoom: 'officer_watch_gallery_2f',
      toRoom: 'crenellated_beacon_deck_3f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  fluidContainers,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'south_signal_lantern_pendulum',
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(sc(98)), toLocalZ(D_WALL + sc(4))]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: 'beacon_gantry_alarm_bell',
    node: BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sc(118)), toLocalY(sc(108)), toLocalZ(sc(41))]),
    amplitudeRad: 0.22,
    speedRadPerSec: 2.1,
  }),
  Object.freeze({
    id: 'turret_ironthorn_weathervane',
    node: VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(118)), toLocalY(sc(122)), toLocalZ(sc(41))]),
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
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(4)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - sc(10)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_signal_lantern_crane',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - sc(10)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - sc(16)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(DECK3 + 1), z: toLocalZ(D_WALL - sc(16)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_alarm_bell_rope',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(sc(110)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(41)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(41)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(111)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(41)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(104)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(41)) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_turret_vane_gauge',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(sc(118)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(54)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(118)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(60)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(118)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(52)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(118)), y: toLocalY(DECK3 + 1), z: toLocalZ(sc(60)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_frontier_dispatch_board',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID_X - sc(18)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(8)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - sc(18)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - sc(18)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(6)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - sc(18)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + sc(14)) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(sc(98)), toLocalZ(D_WALL + sc(4))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_alarm_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_alarm_bell_rope',
      at: Object.freeze([toLocalX(sc(118)), toLocalY(sc(108)), toLocalZ(sc(41))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_weathervane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_turret_vane_gauge',
      at: Object.freeze([toLocalX(sc(118)), toLocalY(sc(122)), toLocalZ(sc(41))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_south_gate_door',
      kind: 'door',
      socket: 'sock_south_portcullis_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(15)), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchhouse_dispatch_board_text',
      kind: 'text',
      socket: 'sock_frontier_dispatch_board',
      at: Object.freeze([toLocalX(MID_X - sc(18)), toLocalY(FLOOR1 + sc(14)), toLocalZ(D_WALL + sc(3))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR1 + 8) return tintHex(shadeColorHex(c, 0.88), -3, 0, 4);
    if (y <= FLOOR1 + 20) return tintHex(shadeColorHex(c, 0.94), -2, 0, 3);
    if (y >= FLOOR2 - 5 && y <= FLOOR2 + 2) return tintHex(shadeColorHex(c, 0.92), 3, 1, -2);
    if (y >= DECK3 - 8 && y <= DECK3) return tintHex(shadeColorHex(c, 0.90), -3, 1, 4);
    if (y >= DECK3 + 12) return tintHex(shadeColorHex(c, 0.96), 3, 2, -2);
    return c;
  };
}

function createPalette() {
  return {
    graniteBlack: weathered(paint('ashlar', 0x333740)),
    obsidianAshlar: weathered(paint('ashlar', 0x4b505c)),
    graniteTrim: weathered(paint('ashlar', 0x616877)),
    graniteJoint: weathered(paint('ashlar', 0x252830)),
    ironBlack: weathered(paint('metal', 0x252930)),
    ironSteel: weathered(paint('metal', 0x565e6a)),
    larchDark: weathered(paint('timber', 0x4d3423)),
    larchPlank: weathered(paint('timber', 0x6e4c34)),
    larchLight: weathered(paint('timber', 0x875f40)),
    crimsonCrest: weathered(paint('silk', 0x912a2a)),
    bronzeBell: weathered(paint('metal', 0xc99a44)),
    beaconFire: () => 0xff7824,
    lanternAmber: () => 0xffc04d,
  };
}

function buildWatchhouse(g, P, glassPanes) {
  const WALL_T = 5;

  // 1. Grounded Frostspine Black-Granite Rampart Plinth & 1F Guardroom Floor (y = 0..FLOOR1-1)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1 - 1, D_WALL + 4, P.graniteBlack);
  g.box(A - 3, FLOOR1 - 1, C - 3, B + 3, FLOOR1 - 1, D_WALL + 3, P.graniteTrim);
  g.box(A + WALL_T, FLOOR1 - 1, C + WALL_T, B - WALL_T, FLOOR1 - 1, D_WALL - WALL_T, P.obsidianAshlar);

  // 2. Two-Story Black-Granite Keep & 3F Open-Air Crenellated Battlement Deck (y = FLOOR1..DECK3)
  g.box(A, FLOOR1, C, B, DECK3, D_WALL, P.graniteBlack);
  g.clearBox(A + WALL_T, FLOOR1, C + WALL_T, B - WALL_T, FLOOR2 - 3, D_WALL - WALL_T);
  g.clearBox(A + WALL_T, FLOOR2 + 1, C + WALL_T, B - WALL_T, DECK3 - 3, D_WALL - WALL_T);
  // 2F smoked-larch watch gallery slab (y = FLOOR2 - 2 .. FLOOR2)
  g.box(A + WALL_T, FLOOR2 - 2, C + WALL_T, B - WALL_T, FLOOR2, D_WALL - WALL_T, P.larchPlank);
  // 3F black-granite battlement deck slab (y = DECK3 - 2 .. DECK3)
  g.box(A + 4, DECK3 - 2, C + 4, B - 4, DECK3, D_WALL - 4, P.obsidianAshlar);

  // ArchitecturalRelief 6.25cm Sculpted Facades: Stepped Bastion Piers, Quoins, Belt Courses & Machicolations
  const stampS = wallFrame(g, 'front', D_WALL);
  const stampN = wallFrame(g, 'rear', C);
  const stampW = wallFrame(g, 'left', A);
  const stampE = wallFrame(g, 'right', B);

  for (const bx of [A + 2, A + sc(30), B - sc(30), B - 2]) {
    steppedPier(stampS, { center: bx, base: 0, spring: DECK3 - 2, half: 3, stone: P.obsidianAshlar, trim: P.graniteTrim });
    steppedPier(stampN, { center: bx, base: 0, spring: DECK3 - 2, half: 3, stone: P.obsidianAshlar, trim: P.graniteTrim });
    // Riveted black-iron vertical bastion straps
    for (let sy = FLOOR1 + 8; sy <= DECK3 - 10; sy += 16) {
      g.box(bx - 2, sy, D_WALL + 2, bx + 2, sy + 1, D_WALL + 3, P.ironBlack);
      g.box(bx - 2, sy, C - 3, bx + 2, sy + 1, C - 2, P.ironBlack);
    }
  }
  for (const bz of [C + 2, MID_Z - sc(16), MID_Z + sc(16), D_WALL - 2]) {
    steppedPier(stampW, { center: bz, base: 0, spring: DECK3 - 2, half: 3, stone: P.obsidianAshlar, trim: P.graniteTrim });
    if (bz > sc(62)) {
      steppedPier(stampE, { center: bz, base: 0, spring: DECK3 - 2, half: 3, stone: P.obsidianAshlar, trim: P.graniteTrim });
    }
    for (let sy = FLOOR1 + 8; sy <= DECK3 - 10; sy += 16) {
      g.box(A - 3, sy, bz - 2, A - 2, sy + 1, bz + 2, P.ironBlack);
    }
  }

  // Moulded stone floor-2 stringcourse belt around all 4 keep facades
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C + 1, P.graniteTrim);
  g.box(A - 2, FLOOR2 - 1, D_WALL - 1, B + 2, FLOOR2 + 1, D_WALL + 2, P.graniteTrim);
  g.box(A - 2, FLOOR2 - 1, C - 2, A + 1, FLOOR2 + 1, D_WALL + 2, P.graniteTrim);
  g.box(B - 1, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, P.graniteTrim);

  // Smoked-larch hoarding cornice belt + stepped granite machicolation corbels under 3F parapet
  g.box(A - 3, DECK3 - 4, C - 3, B + 3, DECK3, C + 1, P.larchDark);
  g.box(A - 3, DECK3 - 4, D_WALL - 1, B + 3, DECK3, D_WALL + 3, P.larchDark);
  g.box(A - 3, DECK3 - 4, C - 3, A + 1, DECK3, D_WALL + 3, P.larchDark);
  g.box(B - 1, DECK3 - 4, C - 3, B + 3, DECK3, D_WALL + 3, P.larchDark);
  for (let cx = A + 4; cx <= B - 4; cx += 10) {
    g.box(cx - 1, DECK3 - 8, D_WALL + 1, cx + 1, DECK3 - 5, D_WALL + 2, P.graniteTrim);
    g.box(cx - 1, DECK3 - 6, D_WALL + 2, cx + 1, DECK3 - 5, D_WALL + 3, P.obsidianAshlar);
    g.box(cx - 1, DECK3 - 8, C - 2, cx + 1, DECK3 - 5, C - 1, P.graniteTrim);
    g.box(cx - 1, DECK3 - 6, C - 3, cx + 1, DECK3 - 5, C - 2, P.obsidianAshlar);
  }
  for (let cz = C + 4; cz <= D_WALL - 4; cz += 10) {
    g.box(A - 2, DECK3 - 8, cz - 1, A - 1, DECK3 - 5, cz + 1, P.graniteTrim);
    g.box(A - 3, DECK3 - 6, cz - 1, A - 2, DECK3 - 5, cz + 1, P.obsidianAshlar);
  }

  // 3. Crenellated Sawtooth Ironthorn Parapet & Merlons around 3F Battlement Deck
  const PARAPET_TOP = DECK3 + sc(7);
  g.box(A - 3, DECK3 + 1, C - 3, B + 3, PARAPET_TOP, C + 2, P.graniteBlack);
  g.box(A - 3, DECK3 + 1, D_WALL - 2, B + 3, PARAPET_TOP, D_WALL + 3, P.graniteBlack);
  g.box(A - 3, DECK3 + 1, C - 3, A + 2, PARAPET_TOP, D_WALL + 3, P.graniteBlack);
  g.box(B - 2, DECK3 + 1, C - 3, B + 3, PARAPET_TOP, D_WALL + 3, P.graniteBlack);
  // Sawtooth merlons with coping caps & ironthorn spikes
  for (let mx = A; mx <= B - 8; mx += 15) {
    g.box(mx, PARAPET_TOP + 1, C - 3, mx + 8, MERLON_TOP, C + 2, P.obsidianAshlar);
    g.box(mx - 1, MERLON_TOP, C - 3, mx + 9, MERLON_TOP, C + 2, P.graniteTrim);
    g.box(mx + 3, MERLON_TOP + 1, C - 1, mx + 5, MERLON_TOP + 4, C + 1, P.ironBlack);
    g.box(mx, PARAPET_TOP + 1, D_WALL - 2, mx + 8, MERLON_TOP, D_WALL + 3, P.obsidianAshlar);
    g.box(mx - 1, MERLON_TOP, D_WALL - 2, mx + 9, MERLON_TOP, D_WALL + 3, P.graniteTrim);
    g.box(mx + 3, MERLON_TOP + 1, D_WALL - 1, mx + 5, MERLON_TOP + 4, D_WALL + 1, P.ironBlack);
  }
  for (let mz = C + 10; mz <= D_WALL - 12; mz += 15) {
    g.box(A - 3, PARAPET_TOP + 1, mz, A + 2, MERLON_TOP, mz + 8, P.obsidianAshlar);
    g.box(A - 3, MERLON_TOP, mz - 1, A + 2, MERLON_TOP, mz + 9, P.graniteTrim);
    g.box(A - 1, MERLON_TOP + 1, mz + 3, A + 1, MERLON_TOP + 4, mz + 5, P.ironBlack);
  }

  // 4. Northeast Crenellated Signal Beacon Turret Extension (x = B..sc(134), z = sc(20)..sc(62))
  const NE_X1 = sc(134);
  const NE_Z0 = sc(20);
  const NE_Z1 = sc(62);
  g.box(B - 2, 0, NE_Z0, NE_X1, DECK3, NE_Z1, P.graniteBlack);
  // Corner piers & belt course on NE beacon turret
  g.box(NE_X1 - 3, 0, NE_Z0 - 1, NE_X1 + 1, DECK3, NE_Z0 + 3, P.obsidianAshlar);
  g.box(NE_X1 - 3, 0, NE_Z1 - 3, NE_X1 + 1, DECK3, NE_Z1 + 1, P.obsidianAshlar);
  g.box(B, FLOOR2 - 1, NE_Z0 - 1, NE_X1 + 1, FLOOR2 + 1, NE_Z1 + 1, P.graniteTrim);
  // Open walkway connecting main 3F battlement deck directly onto NE beacon turret deck
  g.clearBox(B - 5, DECK3 + 1, sc(26), B + 5, DECK3 + sc(22), sc(56));
  // Parapet around NE beacon turret deck
  g.box(B, DECK3 + 1, NE_Z0, NE_X1, PARAPET_TOP, NE_Z0 + 4, P.graniteBlack);
  g.box(B, DECK3 + 1, NE_Z1 - 4, NE_X1, PARAPET_TOP, NE_Z1, P.graniteBlack);
  g.box(NE_X1 - 4, DECK3 + 1, NE_Z0, NE_X1, PARAPET_TOP, NE_Z1, P.graniteBlack);
  for (const [mx, mz] of [[sc(112), sc(21)], [sc(126), sc(21)], [sc(132), sc(34)], [sc(132), sc(48)], [sc(112), sc(60)], [sc(126), sc(60)]]) {
    g.box(mx - 3, PARAPET_TOP + 1, mz - 3, mx + 3, MERLON_TOP, mz + 3, P.obsidianAshlar);
    g.box(mx - 3, MERLON_TOP, mz - 3, mx + 3, MERLON_TOP, mz + 3, P.graniteTrim);
  }

  // Blazing Forged-Iron Pine-Resin Signal Beacon Brazier & Timber Bell Gantry at (sc(118), sc(41))
  const BCX = sc(118);
  const BCZ = sc(41);
  g.box(sc(112), DECK3 + 1, sc(35), sc(124), DECK3 + sc(6), sc(47), P.ironBlack);
  g.box(sc(111), DECK3 + sc(5), sc(34), sc(125), DECK3 + sc(6), sc(48), P.ironSteel);
  g.box(sc(114), DECK3 + sc(7), sc(37), sc(122), DECK3 + sc(11), sc(45), P.beaconFire, 'emissive_lamp');
  // 4 Tall Smoked-Larch Gantry Posts rising around beacon to hold alarm bell & weathervane mast
  const G_TOP = sc(112);
  for (const [gx, gz] of [[sc(111), sc(34)], [sc(125), sc(34)], [sc(111), sc(48)], [sc(125), sc(48)]]) {
    g.box(gx - 2, DECK3 + 1, gz - 2, gx + 2, G_TOP, gz + 2, P.larchDark);
    g.box(gx - 2, DECK3 + 1, gz - 2, gx + 2, DECK3 + 5, gz + 2, P.ironBlack);
  }
  g.box(sc(110), sc(111), sc(33), sc(126), sc(114), sc(49), P.ironBlack);
  g.clearBox(sc(113), sc(111), sc(36), sc(123), sc(114), sc(46));
  // Central crossbeam holding alarm bell + static spire mast rising to sc(120)
  g.box(sc(110), sc(111), BCZ - 1, sc(126), sc(113), BCZ + 1, P.ironBlack);
  g.box(BCX - 1, sc(114), BCZ - 1, BCX + 1, sc(120), BCZ + 1, P.ironSteel);

  // 5. Two Unobstructed True-Carved Doorways with 6.25cm Stone Arch Rings (ZERO glass)
  // South main portcullis gatehouse portal
  const S_PORTAL_HW = sc(12);
  const S_PORTAL_H = sc(30);
  archRing(stampS, {
    center: MID_X,
    spring: FLOOR1 + S_PORTAL_H - 9,
    radius: S_PORTAL_HW + 2,
    thickness: 4,
    depth: 3,
    stone: P.obsidianAshlar,
    joint: P.graniteJoint,
    key: P.graniteTrim,
  });
  g.clearBox(MID_X - S_PORTAL_HW, FLOOR1, D_WALL - 6, MID_X + S_PORTAL_HW, FLOOR1 + S_PORTAL_H, D_WALL + 5);
  g.box(MID_X - sc(16), 0, D_WALL + 1, MID_X + sc(16), FLOOR1 - 1, D_WALL + sc(9), P.obsidianAshlar);
  g.box(MID_X - sc(18), 0, D_WALL + sc(10), MID_X + sc(18), 1, D_WALL + sc(13), P.graniteBlack);
  // Portcullis iron teeth lintel & flanking heraldic Ironthorn crimson-and-iron shield crests
  for (let tx = MID_X - sc(10); tx <= MID_X + sc(10); tx += 5) {
    g.box(tx, FLOOR1 + S_PORTAL_H - 1, D_WALL + 1, tx + 1, FLOOR1 + S_PORTAL_H + 3, D_WALL + 2, P.ironBlack);
  }
  for (const sx of [MID_X - sc(20), MID_X + sc(20)]) {
    g.box(sx - 4, sc(24), D_WALL + 1, sx + 4, sc(32), D_WALL + 3, P.ironBlack);
    g.box(sx - 3, sc(25), D_WALL + 3, sx + 3, sc(31), D_WALL + 3, P.crimsonCrest);
  }
  // Flanking gatehouse torches
  g.box(MID_X - sc(15), sc(22), D_WALL + 2, MID_X - sc(14), sc(26), D_WALL + 4, P.lanternAmber, 'emissive_lamp');
  g.box(MID_X + sc(14), sc(22), D_WALL + 2, MID_X + sc(15), sc(26), D_WALL + 4, P.lanternAmber, 'emissive_lamp');

  // East supply-yard portal with stone arch ring
  const E_PORTAL_HW = sc(11);
  const E_PORTAL_H = sc(28);
  archRing(stampE, {
    center: MID_Z,
    spring: FLOOR1 + E_PORTAL_H - 8,
    radius: E_PORTAL_HW + 2,
    thickness: 4,
    depth: 3,
    stone: P.obsidianAshlar,
    joint: P.graniteJoint,
    key: P.graniteTrim,
  });
  g.clearBox(B - 6, FLOOR1, MID_Z - E_PORTAL_HW, B + 5, FLOOR1 + E_PORTAL_H, MID_Z + E_PORTAL_HW);

  // 6. Two Continuous Walkable L-Shaped Interior Smoked-Larch Staircases (1F -> 2F -> 3F)
  // Staircase 1 (1F y = FLOOR1=3 -> 2F y = FLOOR2=51): West-North inner wall (48 risers, 1.25m wide)
  g.clearBox(31, FLOOR2 - 2, 35, 53, FLOOR2 + 16, 108);
  g.clearBox(31, FLOOR2 - 2, 35, 102, FLOOR2 + 16, 56);
  for (let i = 0; i < 24; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..27
    const z1 = 104 - i * 2;
    const z0 = z1 - 1;
    g.box(32, FLOOR1, z0, 51, sy, z1, P.larchDark);
    g.box(32, sy, z0, 51, sy, z1, P.larchLight);
  }
  g.box(32, FLOOR1, 36, 51, 27, 56, P.larchDark);
  g.box(32, 27, 36, 51, 27, 56, P.larchLight);
  for (let i = 0; i < 24; i += 1) {
    const sy = 28 + i; // 28..51
    const x0 = 52 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, sy - 3, 36, x1, sy, 55, P.larchDark);
    g.box(x0, sy, 36, x1, sy, 55, P.larchLight);
  }
  g.box(98, FLOOR1, 36, 100, FLOOR2 - 1, 38, P.ironBlack);
  g.box(98, FLOOR1, 53, 100, FLOOR2 - 1, 55, P.ironBlack);

  // Staircase 2 (2F y = FLOOR2=51 -> 3F Crenellated Battlement Deck y = DECK3=102): South-East inner wall
  g.clearBox(58, DECK3 - 2, 108, 130, DECK3 + 18, 130);
  g.clearBox(108, DECK3 - 2, 53, 130, DECK3 + 18, 130);
  // Flight 2A (South inner wall: z = 109..128, 20 cells = 1.25m wide): 24 steps climbing East (y = 52..75)
  for (let i = 0; i < 24; i += 1) {
    const sy = FLOOR2 + 1 + i; // 52..75
    const x0 = 60 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, FLOOR2 + 1, 109, x1, sy, 128, P.larchDark);
    g.box(x0, sy, 109, x1, sy, 128, P.larchLight);
  }
  // Mid-landing 2 (x = 108..128, z = 109..128, y = 75)
  g.box(108, FLOOR2 + 1, 109, 128, 75, 128, P.larchDark);
  g.box(108, 75, 109, 128, 75, 128, P.larchLight);
  // Flight 2B (East inner wall: x = 109..128, 20 cells = 1.25m wide): 27 steps climbing North (y = 76..102)
  for (let i = 0; i < 27; i += 1) {
    const sy = 76 + i; // 76..102
    const z1 = 108 - i * 2;
    const z0 = z1 - 1;
    g.box(109, sy - 3, z0, 128, sy, z1, P.larchDark);
    g.box(109, sy, z0, 128, sy, z1, P.larchLight);
  }
  g.box(109, FLOOR2 + 1, 53, 111, DECK3 - 1, 55, P.ironBlack);
  g.box(126, FLOOR2 + 1, 53, 128, DECK3 - 1, 55, P.ironBlack);

  // 7. Southeast Fortified Supply Yard & Dry-Carved Black-Granite Fire-Quench Cistern (zero baked water)
  const YARD_X1 = sc(136);
  g.box(B, 0, NE_Z1, YARD_X1, FLOOR1 - 1, D_WALL, P.graniteBlack);
  g.box(B, FLOOR1, D_WALL - 4, YARD_X1, sc(22), D_WALL, P.graniteBlack);
  g.box(B, sc(22), D_WALL - 5, YARD_X1, sc(23), D_WALL + 1, P.graniteTrim);
  g.box(YARD_X1 - 4, FLOOR1, NE_Z1, YARD_X1, sc(22), D_WALL, P.graniteBlack);
  g.box(YARD_X1 - 5, sc(22), NE_Z1, YARD_X1 + 1, sc(23), D_WALL + 1, P.graniteTrim);
  // Dry-carved fire-quench cistern
  g.box(sc(114), FLOOR1, sc(72), sc(132), sc(10), sc(96), P.obsidianAshlar);
  g.box(sc(113), sc(10), sc(71), sc(133), sc(10), sc(97), P.graniteTrim);
  g.clearBox(sc(116), sc(4), sc(74), sc(130), sc(12), sc(94));

  // 8. Northwest Garrison Warming Hearth & Continuous Hollow-Flue Chimney with Corbelled Cap
  g.box(sc(26), 0, sc(12), sc(38), sc(42), sc(24), P.graniteBlack);
  g.clearBox(sc(28), FLOOR1, sc(14), sc(36), sc(10), sc(22));
  g.box(sc(29), FLOOR1, sc(15), sc(35), sc(4), sc(21), P.beaconFire, 'emissive_lamp');
  g.box(sc(27), sc(43), sc(13), sc(37), sc(110), sc(23), P.obsidianAshlar);
  // Iron chimney collar bands + stepped corbelled crown
  for (const cy of [sc(58), sc(78), sc(96)]) {
    g.box(sc(26), cy, sc(12), sc(38), cy + 2, sc(24), P.ironBlack);
  }
  g.box(sc(26), sc(108), sc(12), sc(38), sc(109), sc(24), P.graniteTrim);
  g.box(sc(25), sc(110), sc(11), sc(39), sc(112), sc(25), P.ironBlack);
  g.clearBox(sc(30), sc(6), sc(16), sc(34), sc(115), sc(20));

  // 9. Ten Recessed Warm-Lit Arrow-Slit Watch Windows (`glassPanes`, strictly outside passages)
  const WY = FLOOR2 + sc(12);
  const WH = sc(14);
  const WW = sc(3);
  for (const wx of [MID_X - sc(24), MID_X, MID_X + sc(24)]) {
    // South (+Z)
    g.clearBox(wx - WW, WY, D_WALL - 5, wx + WW, WY + WH, D_WALL + 3);
    g.box(wx - WW - 2, WY - 2, D_WALL - 1, wx + WW + 2, WY - 1, D_WALL + 2, P.graniteTrim);
    g.box(wx - WW - 2, WY + WH + 1, D_WALL - 1, wx + WW + 2, WY + WH + 2, D_WALL + 2, P.graniteTrim);
    g.box(wx, WY, D_WALL + 1, wx, WY + WH, D_WALL + 1, P.ironBlack);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(WY + WH * 0.5), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
    // North (-Z)
    g.clearBox(wx - WW, WY, C - 3, wx + WW, WY + WH, C + 5);
    g.box(wx - WW - 2, WY - 2, C - 2, wx + WW + 2, WY - 1, C + 1, P.graniteTrim);
    g.box(wx - WW - 2, WY + WH + 1, C - 2, wx + WW + 2, WY + WH + 2, C + 1, P.graniteTrim);
    g.box(wx, WY, C - 1, wx, WY + WH, C - 1, P.ironBlack);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(WY + WH * 0.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
  }
  for (const wz of [MID_Z - sc(18), MID_Z + sc(18)]) {
    g.clearBox(A - 3, WY, wz - WW, A + 5, WY + WH, wz + WW);
    g.box(A - 2, WY - 2, wz - WW - 2, A + 1, WY - 1, wz + WW + 2, P.graniteTrim);
    g.box(A - 2, WY + WH + 1, wz - WW - 2, A + 1, WY + WH + 2, wz + WW + 2, P.graniteTrim);
    g.box(A - 1, WY, wz, A - 1, WY + WH, wz, P.ironBlack);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(WY + WH * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
    g.clearBox(B - 5, WY, wz - WW, B + 3, WY + WH, wz + WW);
    g.box(B - 1, WY - 2, wz - WW - 2, B + 2, WY - 1, wz + WW + 2, P.graniteTrim);
    g.box(B - 1, WY + WH + 1, wz - WW - 2, B + 2, WY + WH + 2, wz + WW + 2, P.graniteTrim);
    g.box(B + 1, WY, wz, B + 1, WY + WH, wz, P.ironBlack);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(WY + WH * 0.5), toLocalZ(wz)]),
      size: Object.freeze([+(sc(7) * VS).toFixed(4), +(sc(15) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffc470,
      opacity: 0.48,
    }));
  }

  // 10. Real Forged-Iron Crossbars Supporting All 4 Swaying Ironthorn Watch Banners
  const BAR_Y = sc(34);
  for (const bx of [MID_X - sc(24), MID_X + sc(24)]) {
    g.box(bx - 5, BAR_Y, D_WALL + 5, bx + 5, BAR_Y + 1, D_WALL + 6, P.ironBlack);
    g.box(bx - 4, BAR_Y, D_WALL, bx - 4, BAR_Y + 1, D_WALL + 5, P.ironSteel);
    g.box(bx + 4, BAR_Y, D_WALL, bx + 4, BAR_Y + 1, D_WALL + 5, P.ironSteel);
  }
  for (const bz of [MID_Z - sc(18), MID_Z + sc(18)]) {
    g.box(A - 6, BAR_Y, bz - 5, A - 5, BAR_Y + 1, bz + 5, P.ironBlack);
    g.box(A - 5, BAR_Y, bz - 4, A, BAR_Y + 1, bz - 4, P.ironSteel);
    g.box(A - 5, BAR_Y, bz + 4, A, BAR_Y + 1, bz + 4, P.ironSteel);
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static gantries -> 0 detached cells)
  // Static iron crane post on South crenellated parapet
  g.box(MID_X - 1, DECK3 + 1, D_WALL - 1, MID_X + 1, sc(100), D_WALL + 1, P.ironBlack);
  g.box(MID_X - 1, sc(98), D_WALL + 1, MID_X + 1, sc(100), D_WALL + sc(5), P.ironBlack);
  // Kinetic 1: Swinging Signal Lantern Arm (`watchhouse_signal_lantern_arm`)
  const L_Z = D_WALL + sc(4);
  g.box(MID_X, sc(91), L_Z, MID_X, sc(98), L_Z, P.ironSteel, LANTERN_NODE);
  g.box(MID_X - 3, sc(85), L_Z - 3, MID_X + 3, sc(90), L_Z + 3, P.lanternAmber, LANTERN_NODE);
  g.box(MID_X - 4, sc(84), L_Z - 4, MID_X + 4, sc(85), L_Z + 4, P.ironBlack, LANTERN_NODE);

  // Kinetic 2: Swinging Bronze Alarm Bell (`watchhouse_alarm_bell`) beneath NE beacon gantry crossbeam
  g.box(BCX, sc(107), BCZ, BCX, sc(111), BCZ, P.ironSteel, BELL_NODE);
  g.box(BCX - 3, sc(103), BCZ - 3, BCX + 3, sc(107), BCZ + 3, P.bronzeBell, BELL_NODE);
  g.box(BCX - 4, sc(100), BCZ - 4, BCX + 4, sc(102), BCZ + 4, P.bronzeBell, BELL_NODE);

  // Kinetic 3: Spinning Ironthorn Wind-Vane (`watchhouse_ironthorn_vane`) atop beacon turret spire
  g.box(BCX, sc(120), BCZ, BCX, sc(130), BCZ, P.ironBlack, VANE_NODE);
  g.box(sc(111), sc(124), BCZ, sc(125), sc(126), BCZ, P.crimsonCrest, VANE_NODE);
  g.box(sc(111), sc(123), BCZ, sc(113), sc(127), BCZ, P.bronzeBell, VANE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - sc(24)), toLocalY(sc(26)), toLocalZ(D_WALL + sc(4.5))]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b4048,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + sc(24)), toLocalY(sc(26)), toLocalZ(D_WALL + sc(4.5))]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8c2828,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - sc(4.5)), toLocalY(sc(26)), toLocalZ(MID_Z - sc(18))]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x3b4048,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.15,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - sc(4.5)), toLocalY(sc(26)), toLocalZ(MID_Z + sc(18))]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
    fluidContainers,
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
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.375,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4,"hz":3.55,"floorY":0,"ceiling":8.8187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const buildVisual = build;
