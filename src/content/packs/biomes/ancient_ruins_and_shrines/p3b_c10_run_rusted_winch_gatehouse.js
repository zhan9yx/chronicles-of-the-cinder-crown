/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_rusted_winch_gatehouse.js
 * Phase 3B (Wave P3B08 Seat 1) Reworked Ruin Landmark Module:
 * `c10_run_rusted_winch_gatehouse` - 锈铁绞盘残破门楼遗迹 / 锈绞吊桥台
 * (Rusted-Winch Broken Drawbridge Gatehouse).
 *
 * Phase 3B Architecture & Mechanism Upgrades:
 *  1. Independent named movable winch & portcullis child submeshes bound in
 *     `handle.object3D` (`getObjectByName(node)` returns real buffered child),
 *     `kineticParts`, and `atomicSpec` `control` ports:
 *       - `rusted_gate_winch_drum`: massive rusted-iron toothed gear winch drum
 *         mounted on grounded stone-and-iron axle frames inside the 2F winch hall.
 *       - `rusted_portcullis_gate`: raised rusted-iron portcullis grille nested in
 *         the South gatehouse arch head (`gy = 28..35`), leaving a 3.20m x 2.70m
 *         unobstructed vehicle/pedestrian passage beneath (`portal_obstructed = 0`).
 *  2. Continuous walkable 40-step stone staircase inside the West tower connecting
 *     Floor 0 (0.0m) to the 2F Winch Chamber & East Tower (4.00m) with generous
 *     headroom (`>= 2.60m`), solidly seated stairwell parapet, and zero
 *     `levels_disconnected` or `detached_cells`.
 *  3. Twin fortified ashlar towers (intact crenellated West tower, fractured
 *     moss-capped East tower with hollow vertical guardroom hearth chimney),
 *     central vaulted North-South thoroughfare, South mossy oak drawbridge apron,
 *     and 4 tattered garrison banners anchored on cantilevered iron crossbars.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)`
 *     passes without calling `build()`, plus flush ground seating (`bufMinY === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_rusted_winch_gatehouse';

const VS = 0.10; // 100mm ancient fortified ashlar & rusted iron craft
const GRID_W = 136; // 13.60m width (West tower + central gate + East tower + chimney)
const GRID_H = 114; // 11.40m height (2 stories + crenellated tower crown + chimney)
const GRID_D = 116; // 11.60m depth (North portal + gatehouse + South drawbridge apron)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 40; // Story 2 winch chamber & battlement gallery at 4.00m
const PLATE = 78; // Gatehouse parapet wall plate at 7.80m

// Main fortified gatehouse footprint (10.00m x 6.80m)
const A = 18;
const B = 118;
const C = 22;
const D = 90;
const MID = 68;
const MID_Z = 56;

// Central vaulted gatehouse thoroughfare (3.20m wide x 2.70m clear below raised portcullis)
const DOOR_W = 32; // 3.20m clear width (gx = 52..84)
const DOOR_H = 27; // 2.70m unobstructed passage beneath raised portcullis (arch reaches 3.40m)

// Continuous walkable 40-step stone staircase in West Tower (ascending South->North)
const STAIR_X = A + 4; // 22
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 74; // South bottom step
const STAIR_TREADS = 40; // 40 risers of 0.10m = 4.00m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const WINCH_KEY = 'rusted_gate_winch_drum';
const GATE_KEY = 'rusted_portcullis_gate';
const WINCH_X = MID; // 68
const WINCH_Y = FLOOR2 + 12; // 52 (5.20m inside 2F winch chamber)
const WINCH_Z = 67;
const GATE_X = MID; // 68
const GATE_Y = 31; // 3.10m (raised portcullis grille at gy = 28..35)
const GATE_Z = D - 2; // 88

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
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.80m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_winch_drum_control',
      role: 'gatehouse_winch_operator',
      part: WINCH_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - 10) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - 4) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WINCH_X), y: STORY1_M, z: toLocalZ(WINCH_Z - 14) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_portcullis_gate',
      role: 'gatehouse_portcullis_control',
      part: GATE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(GATE_X), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_guardroom_hearth',
      role: 'east_tower_guard_hearth',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(102), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(110), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(98), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_KEY,
    mode: 'rotate',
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
      at: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D)]),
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
      at: Object.freeze([toLocalX(110), 0.7, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_gatehouse_crest',
      kind: 'text',
      socket: 'sock_gatehouse_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(42), toLocalZ(D + 2)]),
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

function carveSlitWindowZ(g, cx, y0, wallZ, halfW, totalH, quoinCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, y0 + totalH, zMax);
  const sZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sZ0, cx + halfW + 1, y0, sZ1, quoinCol);
  g.box(cx - halfW - 1, y0 + totalH + 1, sZ0, cx + halfW + 1, y0 + totalH + 2, sZ1, quoinCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + totalH, wallZ + 1, quoinCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + totalH, wallZ + 1, quoinCol);
}

function carveSlitWindowX(g, cz, y0, wallX, halfW, totalH, quoinCol, outDir) {
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.clearBox(xMin, y0, cz - halfW, xMax, y0 + totalH, cz + halfW);
  const sX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sX0, y0 - 1, cz - halfW - 1, sX1, y0, cz + halfW + 1, quoinCol);
  g.box(sX0, y0 + totalH + 1, cz - halfW - 1, sX1, y0 + totalH + 2, cz + halfW + 1, quoinCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + totalH, cz - halfW - 1, quoinCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + totalH, cz + halfW + 1, quoinCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Ancient ruined fortified gatehouse palette
  const ashlarGrey = paint('ashlar', 0x938d82);
  const ashlarMid = paint('ashlar', 0x7c766c);
  const ashlarDark = paint('ashlar', 0x635f58);
  const quoinPale = paint('ashlar', 0xbcb4a5);
  const ditchStone = paint('ashlar', 0x46524e);
  const mossDark = paint('thatch', 0x49733c);
  const mossBright = paint('thatch', 0x628a46);
  const rustIron = paint('metal', 0x6c3f2f);
  const castIron = paint('metal', 0x3b3d46);
  const oakOld = paint('timber', 0x5d3e2a);
  const plankMoss = paint('timber', 0x6e5b3b);

  // =========================================================================
  // 1. GROUND SLAB (gy = 0), FORTIFIED TWIN-TOWER SHELL & DRAWBRIDGE APRON
  // =========================================================================
  // Flush cobble & stone ground slab strictly at gy = 0 (including South drawbridge apron)
  g.box(A - 2, 0, C - 2, B + 2, 0, D + 2, ditchStone);
  g.box(MID - 18, 0, D, MID + 18, 0, D + 16, plankMoss);

  // Main 2-story fortified perimeter stone walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, ashlarGrey);
  g.box(A, 1, D - 3, B, PLATE, D, ashlarGrey);
  g.box(A, 1, C, A + 3, PLATE, D, ashlarGrey);
  g.box(B - 3, 1, C, B, PLATE, D, ashlarGrey);

  // Heavy battered plinth skirt & stepped corner buttresses (grounded to gy = 0)
  g.box(A - 1, 1, C - 1, B + 1, 10, C, ashlarDark);
  g.box(A - 1, 1, D, B + 1, 10, D + 1, ashlarDark);
  g.box(A - 1, 1, C - 1, A, 10, D + 1, ashlarDark);
  g.box(B, 1, C - 1, B + 1, 10, D + 1, ashlarDark);

  for (const bx of [A, 48, 88, B]) {
    g.box(bx - 2, 1, D, bx + 2, FLOOR2 - 2, D + 2, ashlarMid);
    g.box(bx - 1, FLOOR2 - 1, D, bx + 1, PLATE - 2, D + 1, quoinPale);
    g.box(bx - 2, 1, C - 2, bx + 2, FLOOR2 - 2, C, ashlarMid);
    g.box(bx - 1, FLOOR2 - 1, C - 1, bx + 1, PLATE - 2, C, quoinPale);
  }

  // Interior partition walls flanking the central vaulted gate passage on Story 1 (gx = 48..51, 85..88)
  g.box(48, 1, C + 3, 51, FLOOR2 - 2, D - 3, ashlarMid);
  g.box(85, 1, C + 3, 88, FLOOR2 - 2, D - 3, ashlarMid);

  // Clear Story 1 tower rooms, central gate passage, and Story 2 open winch hall cleanly
  g.clearBox(A + 4, 1, C + 4, 47, FLOOR2 - 2, D - 4);
  g.clearBox(52, 1, C + 4, 84, FLOOR2 - 2, D - 4);
  g.clearBox(89, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Interior arched doors connecting central passage into West Tower (stairs) & East Tower (guardroom)
  g.clearBox(47, 1, MID_Z - 9, 52, 25, MID_Z + 9);
  g.clearBox(84, 1, MID_Z - 9, 89, 25, MID_Z + 9);

  // Story 2 stone-and-timber floor slab at gy = FLOOR2 - 1..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, oakOld);

  // Exterior belt course at FLOOR2 & corbelled machicolation cornice at PLATE
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C, quoinPale);
  g.box(A - 2, FLOOR2 - 1, D, B + 2, FLOOR2 + 1, D + 2, quoinPale);
  g.box(A - 2, FLOOR2 - 1, C - 2, A, FLOOR2 + 1, D + 2, quoinPale);
  g.box(B, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, quoinPale);

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 40-STEP STONE STAIRCASE IN WEST TOWER (FLOOR 0->1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 33, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..40 (top tread flush with FLOOR2 = 40)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 74 down to 35
    const treadCol = s % 2 === 0 ? ashlarMid : shadeColorHex(0x7c766c, 0.90);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 27), sz);
  }
  // Story 2 stairwell stone parapet seated solidly on uncut Story 2 slab (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 35, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, ashlarMid);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 5, STAIR_X + STAIR_W + 2, FLOOR2 + 8, STAIR_Z_START + 5, ashlarMid);

  // =========================================================================
  // 3. CENTRAL VAULTED GATEHOUSE THOROUGHFARE & SOUTH DRAWBRIDGE APRON
  // =========================================================================
  // Carve wide North-South vaulted gatehouse portals (3.20m wide x 3.40m arch height)
  const gateHalf = Math.floor(DOOR_W / 2); // 16 (gx = 52..84)
  const gateStraight = 22;
  const gateArchR = 12;
  for (let dx = -gateHalf; dx <= gateHalf; dx += 1) {
    const t = Math.min(1, Math.abs(dx) / gateHalf);
    const ah = gateStraight + Math.round(gateArchR * Math.sqrt(Math.max(0, 1 - t * t)));
    g.clearBox(MID + dx, 1, D - 4, MID + dx, ah, D + 3);
    g.clearBox(MID + dx, 1, C - 3, MID + dx, ah, C + 4);
  }
  // Moulded sandstone voussoir arch rings on South & North portals
  for (let dx = -gateHalf - 2; dx <= gateHalf + 2; dx += 1) {
    const t = Math.min(1, Math.abs(dx) / (gateHalf + 2));
    const ay = gateStraight + Math.round((gateArchR + 2) * Math.sqrt(Math.max(0, 1 - t * t)));
    const vCol = Math.abs(dx) % 3 === 0 ? quoinPale : ashlarMid;
    g.box(MID + dx, ay, D, MID + dx, ay + 2, D + 2, vCol);
    g.box(MID + dx, ay, C - 2, MID + dx, ay + 2, C, vCol);
  }

  // Grounded South drawbridge stone parapet curbs & diagonal rusted-iron lifting chains
  for (const side of [-1, 1]) {
    const px = MID + side * (gateHalf + 2);
    g.box(px - 1, 1, D + 1, px + 1, 8, D + 16, ashlarDark);
    g.box(px - 1, 8, D + 1, px + 1, 9, D + 16, mossDark);
    // Continuous diagonal iron lifting chain connecting drawbridge curb to Story 2 winch slot
    for (let step = 0; step <= 14; step += 1) {
      const cy = 9 + step * 2;
      const cz = D + 14 - step;
      g.box(px, cy, cz, px, cy + 2, cz + 1, rustIron, 'metal');
    }
  }

  // =========================================================================
  // 4. TWIN TOWER CROWNS (INTACT WEST TOWER, RUINED MOSS-CAPPED EAST TOWER)
  // =========================================================================
  // Central gatehouse bridge roof deck & crenellations (gy = PLATE..PLATE + 8)
  g.box(48, PLATE, C, 88, PLATE + 1, D, ashlarDark);
  for (let gx = 50; gx <= 86; gx += 6) {
    g.box(gx, PLATE + 2, D - 1, gx + 3, PLATE + 7, D + 1, ashlarGrey);
    g.box(gx, PLATE + 2, C - 1, gx + 3, PLATE + 7, C + 1, ashlarGrey);
  }

  // Intact West Tower upper turret (gx = A..48, gy = PLATE..96) with crenellated crown
  g.box(A, PLATE, C, 48, 92, C + 3, ashlarGrey);
  g.box(A, PLATE, D - 3, 48, 92, D, ashlarGrey);
  g.box(A, PLATE, C, A + 3, 92, D, ashlarGrey);
  g.box(45, PLATE, C, 48, 92, D, ashlarGrey);
  g.box(A, 91, C, 48, 92, D, ashlarDark);
  for (let gx = A; gx <= 46; gx += 6) {
    g.box(gx, 93, D - 1, gx + 3, 98, D + 1, quoinPale);
    g.box(gx, 93, C - 1, gx + 3, 98, C + 1, quoinPale);
  }
  for (let gz = C; gz <= D - 2; gz += 6) {
    g.box(A - 1, 93, gz, A + 1, 98, gz + 3, quoinPale);
  }

  // Fractured East Tower upper ruin (gx = 88..B, jagged moss-capped walls gy = PLATE..90)
  g.box(88, PLATE, C, B, 88, C + 3, ashlarMid);
  g.box(88, PLATE, D - 3, B, 84, D, ashlarMid);
  g.box(88, PLATE, C, 91, 86, D, ashlarMid);
  g.box(B - 3, PLATE, C, B, 82, D, ashlarMid);
  // Jagged ruined crest & vibrant moss cap on East tower
  g.box(88, 86, C, 102, 91, C + 3, ashlarGrey);
  g.box(88, 91, C, 102, 92, C + 3, mossBright);
  g.box(102, 82, D - 3, B, 86, D, ashlarGrey);
  g.box(102, 86, D - 3, B, 87, D, mossDark);
  g.box(B - 3, 82, C + 4, B, 84, D - 4, mossBright);

  // East Tower Hollow-Flue Guardroom Hearth Chimney (gx = B..B + 6, gz = 50..62, gy = 0..102)
  g.box(B - 1, 0, MID_Z - 6, B + 6, FLOOR2 + 4, MID_Z + 6, ashlarDark);
  g.box(B, FLOOR2 + 5, MID_Z - 5, B + 5, PLATE + 8, MID_Z + 5, ashlarMid);
  g.box(B, PLATE + 9, MID_Z - 4, B + 4, 100, MID_Z + 4, ashlarGrey);
  g.box(B - 1, 100, MID_Z - 5, B + 5, 102, MID_Z + 5, quoinPale);
  g.clearBox(B + 1, 6, MID_Z - 2, B + 3, 104, MID_Z + 2);

  // =========================================================================
  // 5. LEADED ARROW-SLIT & GUARDROOM WINDOWS (8 GLASS PANES, ZERO IN PASSAGE)
  // =========================================================================
  // South & North tower windows on Story 1 & Story 2 (4 South + 2 North + 2 West = 8 panes)
  for (const wx of [33, 103]) {
    carveSlitWindowZ(g, wx, 14, D, 2, 12, quoinPale, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(20), toLocalZ(D - 1)]),
      size: Object.freeze([+(3.5 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
    carveSlitWindowZ(g, wx, FLOOR2 + 12, D, 3, 13, quoinPale, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 18.5), toLocalZ(D - 1)]),
      size: Object.freeze([+(5.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
    carveSlitWindowZ(g, wx, FLOOR2 + 12, C, 3, 13, quoinPale, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 18.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(5.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
  }
  for (const wz of [38, 74]) {
    carveSlitWindowX(g, wz, FLOOR2 + 12, A, 3, 13, quoinPale, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 18.5), toLocalZ(wz)]),
      size: Object.freeze([+(5.5 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8ea3ad,
      opacity: 0.40,
    }));
  }

  // =========================================================================
  // 6. TWO INDEPENDENT NAMED MOVABLE SUBMESHES (`WINCH_KEY` & `GATE_KEY`)
  // =========================================================================
  // Submesh 1: `rusted_gate_winch_drum` (massive rusted-iron gear winch drum in 2F hall)
  // Static grounded stone-and-iron axle A-frame pedestals seated solidly on FLOOR2 = 40
  g.box(55, FLOOR2 + 1, WINCH_Z - 3, 57, WINCH_Y + 2, WINCH_Z + 3, ashlarDark);
  g.box(79, FLOOR2 + 1, WINCH_Z - 3, 81, WINCH_Y + 2, WINCH_Z + 3, ashlarDark);
  // Movable winch drum axle, oak winding barrel & twin rusted-iron toothed gear wheels (`WINCH_KEY`)
  g.box(57, WINCH_Y - 1, WINCH_Z - 1, 79, WINCH_Y + 1, WINCH_Z + 1, castIron, WINCH_KEY);
  g.box(61, WINCH_Y - 3, WINCH_Z - 3, 75, WINCH_Y + 3, WINCH_Z + 3, oakOld, WINCH_KEY);
  for (const gx of [59, 77]) {
    g.box(gx, WINCH_Y - 5, WINCH_Z - 5, gx + 1, WINCH_Y + 5, WINCH_Z + 5, rustIron, WINCH_KEY);
    g.box(gx, WINCH_Y - 7, WINCH_Z - 1, gx + 1, WINCH_Y + 7, WINCH_Z + 1, castIron, WINCH_KEY);
    g.box(gx, WINCH_Y - 1, WINCH_Z - 7, gx + 1, WINCH_Y + 1, WINCH_Z + 7, castIron, WINCH_KEY);
  }

  // Submesh 2: `rusted_portcullis_gate` (raised jammed portcullis grille at gy = 28..35)
  // Leaves gy = 1..27 (2.70m clear height x 3.20m clear width) 100% open beneath!
  // Connected at left/right stone guide grooves (gx = 52..84) and iron chains to FLOOR2 = 40
  g.box(52, 28, GATE_Z, 84, 29, GATE_Z, rustIron, GATE_KEY);
  g.box(52, 33, GATE_Z, 84, 34, GATE_Z, rustIron, GATE_KEY);
  for (let gx = 54; gx <= 82; gx += 4) {
    g.box(gx, 27, GATE_Z, gx + 1, 35, GATE_Z, castIron, GATE_KEY);
  }
  // Vertical iron lifting chains from raised portcullis up into 2F winch floor slab
  g.box(58, 35, GATE_Z, 59, FLOOR2, GATE_Z, rustIron, GATE_KEY);
  g.box(77, 35, GATE_Z, 78, FLOOR2, GATE_Z, rustIron, GATE_KEY);

  // =========================================================================
  // 7. PHYSICALLY BRACKETED TATTERED GARRISON BANNERS (4 CLOTH PARTS)
  // =========================================================================
  // South (+Z = D + 3) iron crossbars bolted to upper tower masonry (clear of windows)
  for (const bx of [33, 103]) {
    g.box(bx - 4, PLATE - 4, D + 3, bx + 4, PLATE - 3, D + 3, castIron, 'metal');
    g.box(bx - 3, PLATE - 4, D, bx - 3, PLATE - 3, D + 3, castIron, 'metal');
    g.box(bx + 3, PLATE - 4, D, bx + 3, PLATE - 3, D + 3, castIron, 'metal');
  }
  // West (-X = A - 3) & East (+X = B + 3) iron crossbars at solid central pier gz = MID_Z(56)
  g.box(A - 3, PLATE - 4, MID_Z - 4, A - 3, PLATE - 3, MID_Z + 4, castIron, 'metal');
  g.box(A - 3, PLATE - 4, MID_Z - 3, A, PLATE - 3, MID_Z - 3, castIron, 'metal');
  g.box(A - 3, PLATE - 4, MID_Z + 3, A, PLATE - 3, MID_Z + 3, castIron, 'metal');

  g.box(B + 3, PLATE - 4, 36 - 4, B + 3, PLATE - 3, 36 + 4, castIron, 'metal');
  g.box(B, PLATE - 4, 36 - 3, B + 3, PLATE - 3, 36 - 3, castIron, 'metal');
  g.box(B, PLATE - 4, 36 + 3, B + 3, PLATE - 3, 36 + 3, castIron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(33), toLocalY(PLATE - 4), toLocalZ(D + 3)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(103), toLocalY(PLATE - 4), toLocalZ(D + 3)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8a6d36,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 3), toLocalY(PLATE - 4), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 3), toLocalY(PLATE - 4), toLocalZ(36)]),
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
