/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_rusted_winch_gatehouse.js
 * Session 2 Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Upgrade:
 * `c10_run_rusted_winch_gatehouse` - 锈铁绞盘残破门楼遗迹 / 锈绞吊桥台
 * (Rusted-Winch Broken Drawbridge Gatehouse).
 *
 * Preserves 100% of original twin-tower silhouette, 2-story layout, exports, kineticParts
 * (`rusted_gate_winch_drum`, `rusted_portcullis_gate`), interactionSockets, atomicSpec,
 * glassPanes, clothParts, and unobstructed vaulted passage & staircase while upgrading
 * voxel resolution to 0.0625m (1/16m) with ArchitecturalRelief piers, voussoir arches,
 * corner quoins, corbelled machicolations, recessed mullioned slit windows, stepped chimney
 * crown, and multi-layered paint() surface craft.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_rusted_winch_gatehouse';

const VS = 0.0625; // 62.5mm (1/16m) ancient fortified ashlar & rusted iron craft
const S = 1.6; // Scale factor from 0.10m -> 0.0625m
const sc = (v) => Math.round(v * S);

const GRID_W = sc(136); // 218 (13.625m width)
const GRID_H = sc(114); // 182 (11.375m height)
const GRID_D = sc(116); // 186 (11.625m depth)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(40); // 64 -> 4.00m Story 2 winch chamber & battlement gallery
const PLATE = sc(78); // 125 -> 7.8125m gatehouse parapet wall plate

// Main fortified gatehouse footprint (10.00m x 6.8125m)
const A = sc(18); // 29
const B = sc(118); // 189
const C = sc(22); // 35
const D = sc(90); // 144
const MID = sc(68); // 109
const MID_Z = sc(56); // 90

// Central vaulted gatehouse thoroughfare (3.1875m wide x 2.6875m clear below raised portcullis)
const DOOR_W = sc(32); // 51
const DOOR_H = sc(27); // 43

// Continuous walkable 32-step stone staircase in West Tower (ascending South->North, 2-cell rise & run)
const STAIR_X = A + 6; // 35
const STAIR_W = sc(12); // 19 (1.1875m clear stair width)
const STAIR_Z_START = sc(74); // 118 South bottom step
const STAIR_TREADS = 32; // 32 risers of 0.125m = 4.00m rise (flush with FLOOR2 = 64)
const STAIR_RUN = 2;

// Named movable child submesh keys & anchor coordinates
const WINCH_KEY = 'rusted_gate_winch_drum';
const GATE_KEY = 'rusted_portcullis_gate';
const WINCH_X = MID; // 109
const WINCH_Y = FLOOR2 + sc(12); // 83 (5.1875m inside 2F winch chamber)
const WINCH_Z = sc(67); // 107
const GATE_X = MID; // 109
const GATE_Y = sc(31); // 50 (3.125m raised portcullis grille)
const GATE_Z = D - 3; // 141

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 4.00m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.8125m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'ruined_gatehouse',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'gatehouse_vaulted_passage_1f',
      name: '一层门楼拱道与东西塔守卫室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'gatehouse_passage',
      walkable: true,
    }),
    Object.freeze({
      id: 'gatehouse_winch_chamber_2f',
      name: '二层锈铁绞盘机室与城墙巡廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'winch_chamber',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'ruined_gatehouse',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_gatehouse_south_portal',
      role: 'gatehouse_main_portal',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(14)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(2)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(18)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_winch_drum_control',
      role: 'gatehouse_winch_operator',
      part: WINCH_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - sc(10)) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - sc(4)) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - sc(14)) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_portcullis_gate',
      role: 'gatehouse_portcullis_control',
      part: GATE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + sc(10)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + sc(3)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + sc(14)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guardroom_hearth',
      role: 'east_tower_guard_hearth',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(sc(102)), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(sc(110)), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(sc(98)), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(WINCH_X), toLocalY(WINCH_Y), toLocalZ(WINCH_Z)]),
    amplitude: 3.1416,
    speed: 0.35,
  }),
  Object.freeze({
    node: GATE_KEY,
    mode: 'translate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(GATE_X), toLocalY(GATE_Y), toLocalZ(GATE_Z)]),
    amplitude: 0.35,
    speed: 0.45,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_gatehouse_passage',
      kind: 'door',
      socket: 'sock_gatehouse_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(14)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'control_rusted_winch_drum',
      kind: 'control',
      socket: 'sock_winch_drum_control',
      at: Object.freeze([toLocalX(WINCH_X), toLocalY(WINCH_Y), toLocalZ(WINCH_Z)]),
      node: WINCH_KEY,
    }),
    Object.freeze({
      id: 'control_portcullis_gate',
      kind: 'control',
      socket: 'sock_portcullis_gate',
      at: Object.freeze([toLocalX(GATE_X), toLocalY(GATE_Y), toLocalZ(GATE_Z)]),
      node: GATE_KEY,
    }),
    Object.freeze({
      id: 'station_guard_hearth',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'sock_guardroom_hearth',
      at: Object.freeze([toLocalX(sc(110)), 0.7, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_gatehouse_crest',
      kind: 'text',
      socket: 'sock_gatehouse_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(42)), toLocalZ(D + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'rusted_winch_gatehouse',
  name: '锈铁绞盘残破门楼遗迹',
  nameEn: 'Rusted-Winch Broken Drawbridge Gatehouse',
  lore: '双塔拱道古堡门楼遗迹，西塔雉堞犹存、东塔残断覆苔，中央南北贯通拱道上方悬升锈铁吊闸，经西塔连续石梯可达二层绞盘机室操作锈蚀铁齿绞盘鼓，东塔设贯通垂直烟道守卫石灶。',
  category: 'building',
  domain: 'biomes',
  polityId: 'neutral_ancient_ruins',
  buildingRole: 'subterranean_portal_stair',
  massingTopology: 'twin_tower_gatehouse',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'biomes',
    'ancient_ruins',
    'gatehouse',
    'winch',
    'portcullis',
    'p3b08',
  ]),
});

function carveSlitWindowZ(g, cx, y0, wallZ, halfW, totalH, quoinCol, ironCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sZ0 = outDir > 0 ? wallZ - 2 : wallZ - 3;
  const sZ1 = outDir > 0 ? wallZ + 3 : wallZ + 2;
  g.box(cx - halfW - 2, y0 - 2, sZ0, cx + halfW + 2, y0, sZ1, quoinCol);
  g.box(cx - halfW - 2, y0 + totalH + 1, sZ0, cx + halfW + 2, y0 + totalH + 3, sZ1, quoinCol);
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, quoinCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 2, y0 + totalH, wallZ + 1, quoinCol);
  // Deep recessed wrought-iron cross mullion
  const mullZ = outDir > 0 ? wallZ - 2 : wallZ + 2;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH, mullZ, ironCol, 'metal');
  g.box(cx - halfW, y0 + Math.floor(totalH * 0.5), mullZ, cx + halfW, y0 + Math.floor(totalH * 0.5), mullZ, ironCol, 'metal');
}

function carveSlitWindowX(g, cz, y0, wallX, halfW, totalH, quoinCol, ironCol, outDir) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sX0 = outDir > 0 ? wallX - 2 : wallX - 3;
  const sX1 = outDir > 0 ? wallX + 3 : wallX + 2;
  g.box(sX0, y0 - 2, cz - halfW - 2, sX1, y0, cz + halfW + 2, quoinCol);
  g.box(sX0, y0 + totalH + 1, cz - halfW - 2, sX1, y0 + totalH + 3, cz + halfW + 2, quoinCol);
  g.box(wallX - 1, y0, cz - halfW - 2, wallX + 1, y0 + totalH, cz - halfW - 1, quoinCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 2, quoinCol);
  const mullX = outDir > 0 ? wallX - 2 : wallX + 2;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH, cz, ironCol, 'metal');
  g.box(mullX, y0 + Math.floor(totalH * 0.5), cz - halfW, mullX, y0 + Math.floor(totalH * 0.5), cz + halfW, ironCol, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Ancient ruined fortified gatehouse palette (100% paint() surface craft)
  const ashlarGrey = paint('ashlar', 0x938d82);
  const ashlarMid = paint('ashlar', 0x7c766c);
  const ashlarStep = paint('ashlar', 0x6f695f);
  const ashlarDark = paint('ashlar', 0x635f58);
  const ashlarDamp = paint('ashlar', 0x52524c);
  const quoinPale = paint('ashlar', 0xbcb4a5);
  const quoinBright = paint('ashlar', 0xc9c1b2);
  const ditchStone = paint('ashlar', 0x46524e);
  const mossDark = paint('fur', 0x49733c);
  const mossBright = paint('thatch', 0x628a46);
  const rustIron = paint('metal', 0x6c3f2f);
  const castIron = paint('metal', 0x3b3d46);
  const oakOld = paint('timber', 0x5d3e2a);
  const oakEnd = paint('endgrain', 0x4c3221);
  const plankMoss = paint('timber', 0x6e5b3b);

  // =========================================================================
  // 1. GROUND SLAB (gy = 0..1), FORTIFIED TWIN-TOWER SHELL & DRAWBRIDGE APRON
  // =========================================================================
  g.box(A - 3, 0, C - 3, B + 3, 1, D + 3, ditchStone);
  g.box(MID - 29, 0, D, MID + 29, 1, D + 25, plankMoss);

  // Main 2-story fortified perimeter stone walls (6 voxels = 0.375m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 5, ashlarGrey);
  g.box(A, 1, D - 5, B, PLATE, D, ashlarGrey);
  g.box(A, 1, C, A + 5, PLATE, D, ashlarGrey);
  g.box(B - 5, 1, C, B, PLATE, D, ashlarGrey);

  // Heavy battered damp plinth skirt (gy = 1..16) with stepped water-table trim
  g.box(A - 2, 1, C - 2, B + 2, 10, C, ashlarDamp);
  g.box(A - 2, 1, D, B + 2, 10, D + 2, ashlarDamp);
  g.box(A - 2, 1, C - 2, A, 10, D + 2, ashlarDamp);
  g.box(B, 1, C - 2, B + 2, 10, D + 2, ashlarDamp);
  g.box(A - 1, 11, C - 1, B + 1, 16, C, ashlarDark);
  g.box(A - 1, 11, D, B + 1, 16, D + 1, ashlarDark);
  g.box(A - 1, 11, C - 1, A, 16, D + 1, ashlarDark);
  g.box(B, 11, C - 1, B + 1, 16, D + 1, ashlarDark);

  // ArchitecturalRelief engaged stepped piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 4, sc(48), sc(88), B - 4]) {
    steppedPier(frontStamp, { center: bx, base: 2, spring: PLATE - 6, half: 3, stone: ashlarMid, trim: quoinPale });
    steppedPier(rearStamp, { center: bx, base: 2, spring: PLATE - 6, half: 3, stone: ashlarMid, trim: quoinPale });
  }
  for (const bz of [C + 16, D - 16]) {
    steppedPier(leftStamp, { center: bz, base: 2, spring: PLATE - 6, half: 3, stone: ashlarMid, trim: quoinPale });
    steppedPier(rightStamp, { center: bz, base: 2, spring: PLATE - 6, half: 3, stone: ashlarMid, trim: quoinPale });
  }

  // Alternating corner quoins (隅石) along West and East tower corners
  for (let qy = 18; qy < PLATE - 4; qy += 8) {
    const qCol = qy % 16 === 2 ? quoinPale : ashlarDark;
    const len = qy % 16 === 2 ? 7 : 4;
    g.box(A - 1, qy, C - 1, A + len, qy + 5, C + 2, qCol);
    g.box(B - len, qy, C - 1, B + 1, qy + 5, C + 2, qCol);
    g.box(A - 1, qy, D - 2, A + len, qy + 5, D + 1, qCol);
    g.box(B - len, qy, D - 2, B + 1, qy + 5, D + 1, qCol);
  }

  // Interior partition walls flanking the central vaulted gate passage on Story 1
  const westPartX0 = sc(48); // 77
  const westPartX1 = sc(51); // 82
  const eastPartX0 = sc(85); // 136
  const eastPartX1 = sc(88); // 141
  g.box(westPartX0, 2, C + 5, westPartX1, FLOOR2 - 2, D - 5, ashlarMid);
  g.box(eastPartX0, 2, C + 5, eastPartX1, FLOOR2 - 2, D - 5, ashlarMid);

  // Clear Story 1 tower rooms, central gate passage, and Story 2 open winch hall cleanly
  g.clearBox(A + 6, 2, C + 6, westPartX0 - 1, FLOOR2 - 2, D - 6);
  g.clearBox(westPartX1 + 1, 2, C + 6, eastPartX0 - 1, FLOOR2 - 2, D - 6);
  g.clearBox(eastPartX1 + 1, 2, C + 6, B - 6, FLOOR2 - 2, D - 6);
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Interior arched doors connecting central passage into West Tower (stairs) & East Tower (guardroom)
  g.clearBox(westPartX0 - 1, 2, MID_Z - 14, westPartX1 + 1, 40, MID_Z + 14);
  g.clearBox(eastPartX0 - 1, 2, MID_Z - 14, eastPartX1 + 1, 40, MID_Z + 14);

  // Story 2 timber-and-beam floor slab at gy = FLOOR2 - 2..FLOOR2
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, oakOld);
  for (let jz = C + 14; jz <= D - 14; jz += 16) {
    g.box(westPartX1 + 1, FLOOR2 - 4, jz - 1, eastPartX0 - 1, FLOOR2 - 3, jz + 1, oakEnd);
  }

  // Exterior moulded belt course at FLOOR2 & corbelled machicolation cornice at PLATE
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, C, quoinPale);
  g.box(A - 3, FLOOR2 - 2, D, B + 3, FLOOR2 + 1, D + 3, quoinPale);
  g.box(A - 3, FLOOR2 - 2, C - 3, A, FLOOR2 + 1, D + 3, quoinPale);
  g.box(B, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, D + 3, quoinPale);
  for (let cx = A; cx <= B - 4; cx += 9) {
    g.box(cx, PLATE - 5, D + 1, cx + 3, PLATE - 2, D + 3, ashlarDark);
    g.box(cx, PLATE - 5, C - 3, cx + 3, PLATE - 2, C - 1, ashlarDark);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 32-STEP STONE STAIRCASE IN WEST TOWER (FLOOR 0->1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 3, 52, STAIR_X + STAIR_W + 1, FLOOR2 + 3, STAIR_Z_START + 6);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 2 + s * 2; // 2, 4, ..., 64 (top tread flush with FLOOR2 = 64)
    const sz1 = STAIR_Z_START - s * STAIR_RUN; // 118 down to 56
    const sz0 = sz1 - 1;
    const treadCol = s % 2 === 0 ? ashlarMid : ashlarStep;
    g.box(STAIR_X, 2, sz0, STAIR_X + STAIR_W - 1, sy, sz1, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 2 + s * 2;
    const sz1 = STAIR_Z_START - s * STAIR_RUN;
    const sz0 = sz1 - 1;
    g.clearBox(STAIR_X, sy + 1, sz0, STAIR_X + STAIR_W - 1, Math.min(PLATE - 3, sy + 44), sz1);
  }
  // Story 2 stairwell stone parapet seated solidly on uncut Story 2 slab (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 56, STAIR_X + STAIR_W + 3, FLOOR2 + 13, STAIR_Z_START + 7, ashlarMid);
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 13, 56, STAIR_X + STAIR_W + 3, FLOOR2 + 14, STAIR_Z_START + 7, quoinPale);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 7, STAIR_X + STAIR_W + 3, FLOOR2 + 13, STAIR_Z_START + 8, ashlarMid);

  // =========================================================================
  // 3. CENTRAL VAULTED GATEHOUSE THOROUGHFARE & SOUTH DRAWBRIDGE APRON
  // =========================================================================
  const gateHalf = Math.floor(DOOR_W / 2); // 25 (gx = 84..134)
  const gateStraight = sc(22); // 35
  const gateArchR = sc(12); // 19

  // ArchitecturalRelief moulded sandstone voussoir arch rings on South & North portals
  archRing(frontStamp, {
    center: MID,
    spring: gateStraight,
    radius: gateHalf,
    thickness: 5,
    depth: 4,
    stone: quoinPale,
    joint: ashlarDark,
    key: quoinBright,
  });
  archRing(rearStamp, {
    center: MID,
    spring: gateStraight,
    radius: gateHalf,
    thickness: 5,
    depth: 4,
    stone: quoinPale,
    joint: ashlarDark,
    key: quoinBright,
  });

  // Carve wide North-South vaulted gatehouse portals cleanly beneath arch rings
  for (let dx = -gateHalf; dx <= gateHalf; dx += 1) {
    const t = Math.min(1, Math.abs(dx) / gateHalf);
    const ah = gateStraight + Math.round(gateArchR * Math.sqrt(Math.max(0, 1 - t * t)));
    g.clearBox(MID + dx, 2, D - 7, MID + dx, ah, D + 5);
    g.clearBox(MID + dx, 2, C - 5, MID + dx, ah, C + 7);
  }

  // Grounded South drawbridge stone parapet curbs & diagonal rusted-iron lifting chains
  for (const side of [-1, 1]) {
    const px = MID + side * (gateHalf + 3);
    g.box(px - 2, 1, D + 1, px + 2, 12, D + 25, ashlarDark);
    g.box(px - 2, 12, D + 1, px + 2, 14, D + 25, mossDark);
    for (let step = 0; step <= 22; step += 1) {
      const cy = 14 + step * 2;
      const cz = D + 22 - step;
      g.box(px - 1, cy, cz, px + 1, cy + 2, cz + 1, rustIron, 'metal');
    }
  }

  // =========================================================================
  // 4. TWIN TOWER CROWNS (INTACT WEST TOWER, RUINED MOSS-CAPPED EAST TOWER)
  // =========================================================================
  // Central gatehouse bridge roof deck & crenellations (gy = PLATE..PLATE + 12)
  g.box(westPartX0, PLATE, C, eastPartX1, PLATE + 2, D, ashlarDark);
  for (let gx = westPartX0 + 3; gx <= eastPartX1 - 4; gx += 10) {
    g.box(gx, PLATE + 3, D - 2, gx + 5, PLATE + 11, D + 2, ashlarGrey);
    g.box(gx, PLATE + 11, D - 2, gx + 5, PLATE + 12, D + 2, quoinPale);
    g.box(gx, PLATE + 3, C - 2, gx + 5, PLATE + 11, C + 2, ashlarGrey);
    g.box(gx, PLATE + 11, C - 2, gx + 5, PLATE + 12, C + 2, quoinPale);
  }

  // Intact West Tower upper turret (gx = A..westPartX0, gy = PLATE..157) with crenellated crown
  g.box(A, PLATE, C, westPartX0, 147, C + 5, ashlarGrey);
  g.box(A, PLATE, D - 5, westPartX0, 147, D, ashlarGrey);
  g.box(A, PLATE, C, A + 5, 147, D, ashlarGrey);
  g.box(westPartX0 - 5, PLATE, C, westPartX0, 147, D, ashlarGrey);
  g.box(A, 145, C, westPartX0, 147, D, ashlarDark);
  g.box(A - 2, 146, C - 2, westPartX0 + 2, 148, D + 2, quoinPale);
  for (let gx = A; gx <= westPartX0 - 4; gx += 10) {
    g.box(gx, 149, D - 2, gx + 5, 157, D + 2, quoinPale);
    g.box(gx, 149, C - 2, gx + 5, 157, C + 2, quoinPale);
  }
  for (let gz = C; gz <= D - 4; gz += 10) {
    g.box(A - 2, 149, gz, A + 2, 157, gz + 5, quoinPale);
  }

  // Fractured East Tower upper ruin (gx = eastPartX1..B, jagged moss-capped walls)
  g.box(eastPartX1, PLATE, C, B, 141, C + 5, ashlarMid);
  g.box(eastPartX1, PLATE, D - 5, B, 134, D, ashlarMid);
  g.box(eastPartX1, PLATE, C, eastPartX1 + 5, 138, D, ashlarMid);
  g.box(B - 5, PLATE, C, B, 131, D, ashlarMid);
  // Jagged ruined crest & vibrant moss cap on East tower
  g.box(eastPartX1, 138, C, sc(102), 146, C + 5, ashlarGrey);
  g.box(eastPartX1, 146, C, sc(102), 148, C + 5, mossBright);
  g.box(sc(102), 131, D - 5, B, 138, D, ashlarGrey);
  g.box(sc(102), 138, D - 5, B, 140, D, mossDark);
  g.box(B - 5, 131, C + 6, B, 134, D - 6, mossBright);

  // East Tower Hollow-Flue Guardroom Hearth Chimney with Stepped Corbelled Cap
  g.box(B - 2, 0, MID_Z - 10, B + 10, FLOOR2 + 6, MID_Z + 10, ashlarDamp);
  g.box(B, FLOOR2 + 7, MID_Z - 8, B + 8, PLATE + 13, MID_Z + 8, ashlarMid);
  g.box(B, PLATE + 14, MID_Z - 6, B + 6, 159, MID_Z + 6, ashlarGrey);
  g.box(B - 1, 157, MID_Z - 7, B + 7, 159, MID_Z + 7, ashlarMid);
  g.box(B - 2, 160, MID_Z - 8, B + 8, 163, MID_Z + 8, quoinPale);
  g.clearBox(B + 1, 10, MID_Z - 3, B + 5, 166, MID_Z + 3);

  // =========================================================================
  // 5. LEADED ARROW-SLIT & GUARDROOM WINDOWS (8 GLASS PANES, ZERO IN PASSAGE)
  // =========================================================================
  for (const wx of [sc(33), sc(103)]) {
    carveSlitWindowZ(g, wx, 22, D, 3, 19, quoinPale, castIron, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(32), toLocalZ(D - 2)]),
      size: Object.freeze([+(5.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
    carveSlitWindowZ(g, wx, FLOOR2 + 19, D, 5, 21, quoinPale, castIron, 1);
    archRing(frontStamp, { center: wx, spring: FLOOR2 + 37, radius: 5, thickness: 2, depth: 2, stone: quoinPale, joint: ashlarDark, key: quoinBright });
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 29.5), toLocalZ(D - 2)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
    carveSlitWindowZ(g, wx, FLOOR2 + 19, C, 5, 21, quoinPale, castIron, -1);
    archRing(rearStamp, { center: wx, spring: FLOOR2 + 37, radius: 5, thickness: 2, depth: 2, stone: quoinPale, joint: ashlarDark, key: quoinBright });
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 29.5), toLocalZ(C + 2)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
  }
  for (const wz of [sc(38), sc(74)]) {
    carveSlitWindowX(g, wz, FLOOR2 + 19, A, 5, 21, quoinPale, castIron, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 29.5), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
  }

  // =========================================================================
  // 6. TWO INDEPENDENT NAMED MOVABLE SUBMESHES (`WINCH_KEY` & `GATE_KEY`)
  // =========================================================================
  // Submesh 1: `rusted_gate_winch_drum` (massive rusted-iron gear winch drum in 2F hall)
  g.box(sc(55), FLOOR2 + 1, WINCH_Z - 5, sc(57), WINCH_Y + 3, WINCH_Z + 5, ashlarDark);
  g.box(sc(79), FLOOR2 + 1, WINCH_Z - 5, sc(81), WINCH_Y + 3, WINCH_Z + 5, ashlarDark);
  g.box(sc(57), WINCH_Y - 2, WINCH_Z - 2, sc(79), WINCH_Y + 2, WINCH_Z + 2, castIron, WINCH_KEY);
  g.box(sc(61), WINCH_Y - 5, WINCH_Z - 5, sc(75), WINCH_Y + 5, WINCH_Z + 5, oakOld, WINCH_KEY);
  for (const gx of [sc(59), sc(77)]) {
    g.box(gx, WINCH_Y - 8, WINCH_Z - 8, gx + 2, WINCH_Y + 8, WINCH_Z + 8, rustIron, WINCH_KEY);
    g.box(gx, WINCH_Y - 11, WINCH_Z - 2, gx + 2, WINCH_Y + 11, WINCH_Z + 2, castIron, WINCH_KEY);
    g.box(gx, WINCH_Y - 2, WINCH_Z - 11, gx + 2, WINCH_Y + 2, WINCH_Z + 11, castIron, WINCH_KEY);
  }

  // Submesh 2: `rusted_portcullis_gate` (raised jammed portcullis grille above 2.6875m clearance)
  g.box(sc(52), 45, GATE_Z, sc(84), 47, GATE_Z + 1, rustIron, GATE_KEY);
  g.box(sc(52), 53, GATE_Z, sc(84), 55, GATE_Z + 1, rustIron, GATE_KEY);
  for (let gx = sc(54); gx <= sc(82); gx += 6) {
    g.box(gx, 44, GATE_Z, gx + 1, 56, GATE_Z + 1, castIron, GATE_KEY);
  }
  g.box(sc(58), 56, GATE_Z, sc(59), FLOOR2, GATE_Z + 1, rustIron, GATE_KEY);
  g.box(sc(77), 56, GATE_Z, sc(78), FLOOR2, GATE_Z + 1, rustIron, GATE_KEY);

  // =========================================================================
  // 7. PHYSICALLY BRACKETED TATTERED GARRISON BANNERS (4 CLOTH PARTS)
  // =========================================================================
  for (const bx of [sc(33), sc(103)]) {
    g.box(bx - 6, PLATE - 6, D + 5, bx + 6, PLATE - 5, D + 5, castIron, 'metal');
    g.box(bx - 5, PLATE - 6, D, bx - 5, PLATE - 5, D + 5, castIron, 'metal');
    g.box(bx + 5, PLATE - 6, D, bx + 5, PLATE - 5, D + 5, castIron, 'metal');
  }
  g.box(A - 5, PLATE - 6, MID_Z - 6, A - 5, PLATE - 5, MID_Z + 6, castIron, 'metal');
  g.box(A - 5, PLATE - 6, MID_Z - 5, A, PLATE - 5, MID_Z - 5, castIron, 'metal');
  g.box(A - 5, PLATE - 6, MID_Z + 5, A, PLATE - 5, MID_Z + 5, castIron, 'metal');

  const eastBannerZ = sc(36);
  g.box(B + 5, PLATE - 6, eastBannerZ - 6, B + 5, PLATE - 5, eastBannerZ + 6, castIron, 'metal');
  g.box(B, PLATE - 6, eastBannerZ - 5, B + 5, PLATE - 5, eastBannerZ - 5, castIron, 'metal');
  g.box(B, PLATE - 6, eastBannerZ + 5, B + 5, PLATE - 5, eastBannerZ + 5, castIron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(33)), toLocalY(PLATE - 6), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(103)), toLocalY(PLATE - 6), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8a6d36,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 5), toLocalY(PLATE - 6), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 5), toLocalY(PLATE - 6), toLocalZ(eastBannerZ)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8a6d36,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.20,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === WINCH_KEY || buf.materialKey === GATE_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,4]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,10.25,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.4,"hz":3.5,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c10_run_rusted_winch_gatehouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_rusted_winch_gatehouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
