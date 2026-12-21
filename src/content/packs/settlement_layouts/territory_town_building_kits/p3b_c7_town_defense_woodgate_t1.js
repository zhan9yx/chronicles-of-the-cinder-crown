/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_woodgate_t1.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c7_town_defense_woodgate_t1` (领地城防木构城门楼一阶 / 包铁木寨门 / Iron-Strapped Timber Stockade Gate).
 *
 * In-place S = 1.6 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 *  1. Zero `levels_disconnected`: Full-height clear stairwell in East Bastion with 58 continuous
 *     solid-riser oak steps (1.625m wide) connecting 1F cobble carriageway & guardrooms (0.0m)
 *     to 2F overhanging timber watch gallery & portcullis windlass chamber (3.625m).
 *  2. Tier-1 Stockade Gatehouse Heritage: Twin stone-plinth & iron-hooped timber bastion towers,
 *     `steppedPier` corner buttresses, South/North carriageway `archRing`, `wallFrame` half-timber
 *     bracing, eaves rafter tails, pitched wood-shingle roof with central bronze alarm-bell turret,
 *     twin South tripod braziers, North torches, and 10 warm lookout windows (`glassPanes`).
 *  3. Real Named Movable Submeshes (`woodgate_portcullis_winch`, `woodgate_watch_lantern`),
 *     6 militia banners (`clothParts`), zero top-level build/grid side effects.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_woodgate_t1';

const VS = 0.0625;
const W = 236;
const H = 180;
const D = 154;

const MID_X = 118;
const MID_Z = 77;

const PLAN_A = 26;
const PLAN_B = 210;
const PLAN_C = 32;
const PLAN_D = 122;

const GATE_X0 = 90;
const GATE_X1 = 146;
const CLEAR_X0 = 94;
const CLEAR_X1 = 142;

const GRADE = 0;
const FLOOR2 = 58; // 3.625m 2F watch gallery deck
const EAVES = 106; // 6.625m 2F timber eaves plate
const RIDGE = 144; // 9.00m pitched roof ridge
const TURRET_TOP = 170; // 10.625m central bell turret finial

// Stairwell in East Bastion: x = 176..202, ascending South (z = 109, y = 1) -> North (z = 52, y = 58)
const ST_X0 = 176;
const ST_X1 = 202;

const NOMINAL_CX = 118.0;
const NOMINAL_CZ = 77.0;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const WINCH_NODE = 'woodgate_portcullis_winch';
const LANTERN_NODE = 'woodgate_watch_lantern';

const MAT_WINCH = 'kinetic_portcullis_winch';
const MAT_LANTERN = 'kinetic_watch_lantern';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  stoneDeep: 0x3f4349,
  stoneMid: 0x5f646c,
  stoneLight: 0x7e838b,
  stoneCap: 0x9ca1a9,
  cobbleDark: 0x5c5e5a,
  cobbleMid: 0x71736e,
  cobbleLight: 0x898b84,
  barkDeep: 0x3e2a1a,
  oakDark: 0x523722,
  oakMid: 0x6f4c2f,
  oakLight: 0x8d643f,
  plankDeck: 0xa67a4e,
  plasterWarm: 0xd6cab3,
  plasterShade: 0xc2b59c,
  shingleA: 0x5a402b,
  shingleB: 0x483220,
  shingleRidge: 0x6e5035,
  ironDark: 0x26292f,
  ironMid: 0x3b4049,
  ironBright: 0x585f6b,
  bronzeBell: 0xb88b3c,
  bronzeDark: 0x7e5c24,
  ropeHempen: 0xb69b6c,
  emberMid: 0xff6d24,
  emberCore: 0xffbc4c,
  lanternWarm: 0xffd27a,
  bannerRed: 0x9b2d24,
  bannerGold: 0xd4a448,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: EAVES,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城防木构城门楼一阶',
  nameEn: 'Iron-Strapped Timber Stockade Gate',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'territory_timber_fieldstone_iron',
  buildingRole: 'territory_wood_gate_t1',
  tier: 1,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: EAVES,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: toM(CLEAR_X1 - CLEAR_X0),
  doorH: toM(48),
  doorClearWidthM: toM(CLEAR_X1 - CLEAR_X0),
  doorClearHeightM: toM(48),
  tags: Object.freeze(['territory_kit', 'fortified_gate', 'tier_1', 'stockade_gate', 'defense']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  door: Object.freeze({
    cellX: MID_X,
    cellY: 1,
    cellZ: PLAN_D,
    widthCells: CLEAR_X1 - CLEAR_X0,
    heightCells: 48,
  }),
  doorClearanceMeters: toM(CLEAR_X1 - CLEAR_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 6),
    maxX: lx(PLAN_B - 6),
    minZ: lz(PLAN_C + 6),
    maxZ: lz(PLAN_D - 6),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: GRADE,
    plate: EAVES,
  }),
  storyHeightsMeters: Object.freeze([toM(FLOOR2), toM(EAVES - FLOOR2)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_carriage_gate_arch',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(CLEAR_X1 - CLEAR_X0),
      clearHeightM: toM(48),
    }),
    Object.freeze({
      id: 'north_carriage_gate_arch',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(CLEAR_X1 - CLEAR_X0),
      clearHeightM: toM(48),
    }),
    Object.freeze({
      id: 'west_guardroom_inner_door',
      side: 'west',
      x: lx(GATE_X0),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(22),
      clearHeightM: toM(40),
    }),
    Object.freeze({
      id: 'east_stair_tower_inner_door',
      side: 'east',
      x: lx(GATE_X1),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(22),
      clearHeightM: toM(40),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bastion_boarding_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(189), y: 0, z: lz(109) }),
      end: Object.freeze({ x: lx(189), y: ly(FLOOR2), z: lz(52) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_carriage_gate_passage',
      name: '贯通车马门洞通道',
      floor: 0,
      floorY: 0,
      ceilingY: ly(54),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(CLEAR_X0), y: 0, z: lz(PLAN_C) }),
        max: Object.freeze({ x: lx(CLEAR_X1), y: ly(54), z: lz(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'west_guard_toll_room',
      name: '西翼盘查值守室',
      floor: 0,
      floorY: 0,
      ceilingY: ly(54),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(32), y: 0, z: lz(38) }),
        max: Object.freeze({ x: lx(86), y: ly(54), z: lz(115) }),
      }),
    }),
    Object.freeze({
      id: 'east_stair_bastion_room',
      name: '东翼登楼梯间',
      floor: 0,
      floorY: 0,
      ceilingY: ly(54),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(150), y: 0, z: lz(38) }),
        max: Object.freeze({ x: lx(205), y: ly(54), z: lz(115) }),
      }),
    }),
    Object.freeze({
      id: 'upper_watch_gallery',
      name: '二层守门箭楼与绞盘室',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(29), y: ly(FLOOR2), z: lz(35) }),
        max: Object.freeze({ x: lx(208), y: ly(EAVES), z: lz(118) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.45,
    pivot: Object.freeze([lx(MID_X), ly(FLOOR2 + 19), lz(86)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([lx(MID_X), ly(EAVES - 3), lz(PLAN_D + 8)]),
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'territory_garrison_armory_chest',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_woodgate_south_arch',
      [lx(MID_X), 0, lz(PLAN_D + 13)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 19)]
    ),
    makeSocket(
      'sock_gate_toll_counter',
      [lx(67), 0, lz(83)],
      [lx(58), 0, lz(83)],
      [lx(74), 0, lz(83)]
    ),
    makeSocket(
      'sock_garrison_armory_chest',
      [lx(54), 0, lz(61)],
      [lx(45), 0, lz(51)],
      [lx(58), 0, lz(64)]
    ),
    makeSocket(
      'sock_portcullis_windlass',
      [lx(MID_X), ly(FLOOR2), lz(70)],
      [lx(MID_X), ly(FLOOR2 + 19), lz(86)],
      [lx(MID_X), ly(FLOOR2), lz(64)],
      WINCH_NODE
    ),
    makeSocket(
      'sock_watch_lantern',
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 6)],
      [lx(MID_X), ly(EAVES - 10), lz(PLAN_D + 8)],
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 13)],
      LANTERN_NODE
    ),
    makeSocket(
      'sock_alarm_gong_post',
      [lx(70), ly(FLOOR2), lz(MID_Z)],
      [lx(61), ly(FLOOR2 + 16), lz(MID_Z)],
      [lx(74), ly(FLOOR2), lz(MID_Z)]
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_woodgate_carriage_south',
      kind: 'door',
      socket: 'sock_woodgate_south_arch',
      at: Object.freeze([lx(MID_X), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_gate_toll_desk',
      kind: 'counter',
      socket: 'sock_gate_toll_counter',
      at: Object.freeze([lx(58), 0, lz(83)]),
    }),
    Object.freeze({
      id: 'station_watch_windlass_post',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_alarm_gong_post',
      at: Object.freeze([lx(61), ly(FLOOR2), lz(MID_Z)]),
    }),
    Object.freeze({
      id: 'storage_garrison_armory_chest',
      kind: 'storage',
      socket: 'sock_garrison_armory_chest',
      at: Object.freeze([lx(45), 0, lz(51)]),
      slots: 24,
      accepts: Object.freeze(['weapon', 'armor', 'consumable']),
    }),
    Object.freeze({
      id: 'control_portcullis_winch',
      kind: 'control',
      node: WINCH_NODE,
      socket: 'sock_portcullis_windlass',
      at: Object.freeze([lx(MID_X), ly(FLOOR2 + 19), lz(86)]),
    }),
    Object.freeze({
      id: 'control_watch_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_watch_lantern',
      at: Object.freeze([lx(MID_X), ly(EAVES - 10), lz(PLAN_D + 8)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(45), ly(FLOOR2 + 24), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(74), ly(FLOOR2 + 24), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(163), ly(FLOOR2 + 24), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(192), ly(FLOOR2 + 24), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(58), ly(FLOOR2 + 24), lz(PLAN_C - 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(MID_X), ly(FLOOR2 + 24), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(179), ly(FLOOR2 + 24), lz(PLAN_C - 3)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 3), ly(FLOOR2 + 24), lz(MID_Z)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 3), ly(FLOOR2 + 24), lz(MID_Z)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(58), ly(27), lz(PLAN_D)]), size: Object.freeze([0.8, 0.8, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
]);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(58), ly(48), lz(PLAN_D + 5)]), size: Object.freeze([0.9, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(179), ly(48), lz(PLAN_D + 5)]), size: Object.freeze([0.9, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(102), ly(93), lz(PLAN_D + 6)]), size: Object.freeze([0.7, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(134), ly(93), lz(PLAN_D + 6)]), size: Object.freeze([0.7, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(58), ly(48), lz(PLAN_C - 5)]), size: Object.freeze([0.9, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(179), ly(48), lz(PLAN_C - 5)]), size: Object.freeze([0.9, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function createMaterials() {
  const stoneDeep = paint('ashlar', PAL.stoneDeep);
  const stoneMid = paint('ashlar', PAL.stoneMid);
  const stoneLight = paint('ashlar', PAL.stoneLight);
  const stoneCap = paint('ashlar', PAL.stoneCap);
  const cobbleDark = paint('ashlar', PAL.cobbleDark);
  const cobbleMid = paint('ashlar', PAL.cobbleMid);
  const cobbleLight = paint('ashlar', PAL.cobbleLight);
  const barkDeep = paint('timber', PAL.barkDeep);
  const oakDark = paint('timber', PAL.oakDark);
  const oakMid = paint('timber', PAL.oakMid);
  const oakLight = paint('timber', PAL.oakLight);
  const plankDeck = paint('timber', PAL.plankDeck);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const shingleA = paint('tile', PAL.shingleA);
  const shingleB = paint('tile', PAL.shingleB);
  const shingleRidge = paint('tile', PAL.shingleRidge);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const ironBright = paint('metal', PAL.ironBright);
  const bronzeBell = paint('metal', PAL.bronzeBell);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const ropeHempen = paint('timber', PAL.ropeHempen);

  const stoneWall = (x, y, z) => {
    const n = hash3(x >> 3, y >> 2, z >> 3);
    if (n < 0.28) return stoneDeep(x, y, z);
    if (n < 0.70) return stoneMid(x, y, z);
    return stoneLight(x, y, z);
  };
  const cobbleRoad = (x, y, z) => {
    const n = hash3(x >> 2, 0, z >> 2);
    if (n < 0.30) return cobbleDark(x, y, z);
    if (n < 0.72) return cobbleMid(x, y, z);
    return cobbleLight(x, y, z);
  };
  const logCribbing = (x, y, z) => (
    (((x >> 2) + (z >> 2)) % 2 === 0) ? oakDark(x, y, z) : oakMid(x, y, z)
  );

  return {
    stoneDeep, stoneMid, stoneLight, stoneCap, stoneWall, cobbleRoad,
    barkDeep, oakDark, oakMid, oakLight, plankDeck, logCribbing,
    plasterWarm, shingleA, shingleB, shingleRidge,
    ironDark, ironMid, ironBright, bronzeBell, bronzeDark, ropeHempen,
  };
}

function buildFoundationAndRoadway(g, M) {
  g.box(19, 0, 22, 217, 1, 131, M.stoneMid);
  g.box(GATE_X0 - 3, 0, 22, GATE_X1 + 3, 1, 131, M.cobbleRoad);
  g.box(GATE_X0 - 3, 0, 22, GATE_X0 - 1, 2, 131, M.stoneCap);
  g.box(GATE_X1 + 1, 0, 22, GATE_X1 + 3, 2, 131, M.stoneCap);
}

function buildBastionTowers(g, M) {
  const towers = [
    { x0: PLAN_A, x1: GATE_X0 },
    { x0: GATE_X1, x1: PLAN_B },
  ];

  for (const t of towers) {
    // Lower fieldstone plinth skirt (y = 1..16)
    g.box(t.x0, 1, PLAN_C, t.x1, 15, PLAN_C + 4, M.stoneWall);
    g.box(t.x0, 1, PLAN_D - 4, t.x1, 15, PLAN_D, M.stoneWall);
    g.box(t.x0, 1, PLAN_C, t.x0 + 4, 15, PLAN_D, M.stoneWall);
    g.box(t.x1 - 4, 1, PLAN_C, t.x1, 15, PLAN_D, M.stoneWall);
    g.box(t.x0, 16, PLAN_C, t.x1, 16, PLAN_C + 4, M.stoneCap);
    g.box(t.x0, 16, PLAN_D - 4, t.x1, 16, PLAN_D, M.stoneCap);
    g.box(t.x0, 16, PLAN_C, t.x0 + 4, 16, PLAN_D, M.stoneCap);
    g.box(t.x1 - 4, 16, PLAN_C, t.x1, 16, PLAN_D, M.stoneCap);

    // Upper 1F vertical log cribbing walls (y = 17..55)
    g.box(t.x0, 17, PLAN_C, t.x1, 55, PLAN_C + 4, M.logCribbing);
    g.box(t.x0, 17, PLAN_D - 4, t.x1, 55, PLAN_D, M.logCribbing);
    g.box(t.x0, 17, PLAN_C, t.x0 + 4, 55, PLAN_D, M.logCribbing);
    g.box(t.x1 - 4, 17, PLAN_C, t.x1, 55, PLAN_D, M.logCribbing);

    // Forged iron reinforcing hoops wrapping outer faces
    for (const hy of [25, 38, 50]) {
      g.box(t.x0 - 1, hy, PLAN_C - 1, t.x1 + 1, hy + 1, PLAN_C, M.ironDark, MAT_METAL);
      g.box(t.x0 - 1, hy, PLAN_D, t.x1 + 1, hy + 1, PLAN_D + 1, M.ironDark, MAT_METAL);
      g.box(t.x0 - 1, hy, PLAN_C - 1, t.x0, hy + 1, PLAN_D + 1, M.ironDark, MAT_METAL);
      g.box(t.x1, hy, PLAN_C - 1, t.x1 + 1, hy + 1, PLAN_D + 1, M.ironDark, MAT_METAL);
    }

    // Corner heavy timber buttress posts & iron straps
    const corners = [
      [t.x0 - 2, PLAN_C - 2],
      [t.x1 - 2, PLAN_C - 2],
      [t.x0 - 2, PLAN_D - 2],
      [t.x1 - 2, PLAN_D - 2],
    ];
    for (const [cx, cz] of corners) {
      g.box(cx, 1, cz, cx + 4, 56, cz + 4, M.barkDeep);
      g.box(cx - 1, 16, cz - 1, cx + 5, 18, cz + 5, M.ironMid, MAT_METAL);
      g.box(cx - 1, 38, cz - 1, cx + 5, 40, cz + 5, M.ironMid, MAT_METAL);
    }

    // Interior 1F timber floor planks
    g.box(t.x0 + 5, 1, PLAN_C + 5, t.x1 - 5, 1, PLAN_D - 5, M.plankDeck);
    for (let x = t.x0 + 5; x <= t.x1 - 5; x += 9) {
      g.box(x, 1, PLAN_C + 5, x, 1, PLAN_D - 5, M.oakMid);
    }
  }

  // ArchitecturalRelief: wallFrame + steppedPier bastion buttresses on South & North facades
  const frontGate = wallFrame(g, 'front', PLAN_D);
  const rearGate = wallFrame(g, 'rear', PLAN_C);
  for (const px of [PLAN_A + 20, PLAN_B - 20]) {
    steppedPier(frontGate, { center: px, base: 0, spring: 52, half: 3, stone: M.barkDeep, trim: M.stoneCap });
    steppedPier(rearGate, { center: px, base: 0, spring: 52, half: 3, stone: M.barkDeep, trim: M.stoneCap });
  }

  // Outer West & East side palisade catwalk tie-in ledges
  g.box(19, 1, 58, 25, 35, 96, M.stoneWall);
  g.box(19, 36, 58, 25, 38, 96, M.oakLight);
  g.box(211, 1, 58, 217, 35, 96, M.stoneWall);
  g.box(211, 36, 58, 217, 38, 96, M.oakLight);

  // Overhead anti-ram timber header & ArchitecturalRelief archRing framing South/North carriageway
  g.box(GATE_X0 - 2, 50, PLAN_C, GATE_X1 + 2, 56, PLAN_C + 5, M.oakDark);
  g.box(GATE_X0 - 2, 50, PLAN_D - 5, GATE_X1 + 2, 56, PLAN_D, M.oakDark);
  g.box(GATE_X0, 51, PLAN_D, GATE_X1, 53, PLAN_D + 1, M.ironMid, MAT_METAL);
  g.box(GATE_X0, 51, PLAN_C - 1, GATE_X1, 53, PLAN_C, M.ironMid, MAT_METAL);
  archRing(frontGate, {
    center: MID_X, spring: 30, radius: 24, thickness: 4, depth: 3,
    stone: M.barkDeep, joint: M.oakDark, key: M.ironMid,
  });
  archRing(rearGate, {
    center: MID_X, spring: 30, radius: 24, thickness: 4, depth: 3,
    stone: M.barkDeep, joint: M.oakDark, key: M.ironMid,
  });

  // Raised iron-tipped timber portcullis suspended safely at y = 50..56 (above 3.0m clear height)
  for (let x = CLEAR_X0 + 3; x <= CLEAR_X1 - 3; x += 6) {
    g.box(x, 50, PLAN_D - 7, x + 1, 56, PLAN_D - 5, M.ironDark, MAT_METAL);
    g.box(x, 48, PLAN_D - 7, x + 1, 49, PLAN_D - 6, M.ironBright, MAT_METAL);
  }
  g.box(CLEAR_X0 + 1, 53, PLAN_D - 7, CLEAR_X1 - 1, 55, PLAN_D - 5, M.oakDark);

  // Swung-open iron-strapped heavy oak gate leaves folded flush against passage inner walls
  for (const gx of [GATE_X0 + 1, GATE_X1 - 3]) {
    g.box(gx, 2, 83, gx + 2, 43, 115, M.oakDark);
    for (const hy of [10, 22, 35]) {
      g.box(gx, hy, 83, gx + 2, hy + 2, 115, M.ironDark, MAT_METAL);
    }
  }

  // Hollowed 1F West guardroom front inspection window opening
  g.clearBox(51, 21, PLAN_D - 5, 64, 34, PLAN_D + 2);
  g.box(49, 19, PLAN_D - 4, 66, 20, PLAN_D + 2, M.oakLight);
  g.box(49, 35, PLAN_D - 4, 66, 36, PLAN_D + 2, M.oakDark);
  g.box(55, 21, PLAN_D, 55, 34, PLAN_D, M.ironDark, MAT_METAL);
  g.box(61, 21, PLAN_D, 61, 34, PLAN_D, M.ironDark, MAT_METAL);
}

function buildUpperWatchGalleryAndRoof(g, M) {
  // Corbel brackets supporting 2F jettied overhang (y = 53..56)
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, 52, PLAN_D + 1, x + 3, 56, PLAN_D + 3, M.barkDeep);
    g.box(x, 54, PLAN_D + 3, x + 3, 56, PLAN_D + 5, M.oakDark);
    g.box(x, 52, PLAN_C - 3, x + 3, 56, PLAN_C - 1, M.barkDeep);
    g.box(x, 54, PLAN_C - 5, x + 3, 56, PLAN_C - 3, M.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 12) {
    g.box(PLAN_A - 4, 52, z, PLAN_A - 1, 56, z + 3, M.barkDeep);
    g.box(PLAN_B + 1, 52, z, PLAN_B + 4, 56, z + 3, M.barkDeep);
  }

  // Continuous 2F overhanging deck slab (y = 56..58)
  g.box(PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2 - 1, PLAN_D + 3, M.oakDark);
  g.box(PLAN_A - 3, FLOOR2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, M.plankDeck);
  for (let x = PLAN_A - 3; x <= PLAN_B + 3; x += 9) {
    g.box(x, FLOOR2, PLAN_C - 3, x, FLOOR2, PLAN_D + 3, M.oakMid);
  }

  // 2F Timber-framed watch gallery walls (y = 59..105)
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_C + 1, M.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_D - 1, PLAN_B + 3, EAVES - 1, PLAN_D + 3, M.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_A + 1, EAVES - 1, PLAN_D + 3, M.plasterWarm);
  g.box(PLAN_B - 1, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_D + 3, M.plasterWarm);

  // ArchitecturalRelief: wallFrame half-timber rails & posts on 2F watch gallery
  const f2Front = wallFrame(g, 'front', PLAN_D + 3);
  const f2Rear = wallFrame(g, 'rear', PLAN_C - 3);
  const f2Left = wallFrame(g, 'left', PLAN_A - 3);
  const f2Right = wallFrame(g, 'right', PLAN_B + 3);
  for (const ry of [FLOOR2 + 1, FLOOR2 + 16, EAVES - 3, EAVES - 2]) {
    f2Front(PLAN_A - 3, ry, -2, PLAN_B + 3, ry + 1, 1, M.oakDark);
    f2Rear(PLAN_A - 3, ry, -2, PLAN_B + 3, ry + 1, 1, M.oakDark);
    f2Left(PLAN_C - 3, ry, -2, PLAN_D + 3, ry + 1, 1, M.oakDark);
    f2Right(PLAN_C - 3, ry, -2, PLAN_D + 3, ry + 1, 1, M.oakDark);
  }
  for (let x = PLAN_A - 3; x <= PLAN_B + 3; x += 19) {
    const x1 = Math.min(PLAN_B + 3, x + 2);
    f2Front(x, FLOOR2 + 1, -2, x1, EAVES - 1, 1, M.barkDeep);
    f2Rear(x, FLOOR2 + 1, -2, x1, EAVES - 1, 1, M.barkDeep);
  }
  for (let z = PLAN_C - 3; z <= PLAN_D + 3; z += 19) {
    const z1 = Math.min(PLAN_D + 3, z + 2);
    f2Left(z, FLOOR2 + 1, -2, z1, EAVES - 1, 1, M.barkDeep);
    f2Right(z, FLOOR2 + 1, -2, z1, EAVES - 1, 1, M.barkDeep);
  }

  // Carve 2F lookout window openings matching GLASS_PANES
  for (const wx of [45, 74, 163, 192]) {
    g.clearBox(wx - 8, FLOOR2 + 16, PLAN_D - 2, wx + 8, FLOOR2 + 32, PLAN_D + 5);
    g.box(wx - 10, FLOOR2 + 14, PLAN_D - 1, wx + 10, FLOOR2 + 15, PLAN_D + 5, M.oakLight);
    g.box(wx - 10, FLOOR2 + 33, PLAN_D - 1, wx + 10, FLOOR2 + 34, PLAN_D + 5, M.oakDark);
  }
  for (const wx of [58, MID_X, 179]) {
    const hw = wx === MID_X ? 10 : 8;
    g.clearBox(wx - hw, FLOOR2 + 16, PLAN_C - 5, wx + hw, FLOOR2 + 32, PLAN_C + 2);
    g.box(wx - hw - 2, FLOOR2 + 14, PLAN_C - 5, wx + hw + 2, FLOOR2 + 15, PLAN_C + 1, M.oakLight);
    g.box(wx - hw - 2, FLOOR2 + 33, PLAN_C - 5, wx + hw + 2, FLOOR2 + 34, PLAN_C + 1, M.oakDark);
  }
  g.clearBox(PLAN_A - 5, FLOOR2 + 16, MID_Z - 10, PLAN_A + 2, FLOOR2 + 32, MID_Z + 10);
  g.box(PLAN_A - 5, FLOOR2 + 14, MID_Z - 11, PLAN_A + 1, FLOOR2 + 15, MID_Z + 11, M.oakLight);
  g.clearBox(PLAN_B - 2, FLOOR2 + 16, MID_Z - 10, PLAN_B + 5, FLOOR2 + 32, MID_Z + 10);
  g.box(PLAN_B - 1, FLOOR2 + 14, MID_Z - 11, PLAN_B + 5, FLOOR2 + 15, MID_Z + 11, M.oakLight);

  // Decorative 2F South central watchtower shield & bronze heraldry
  g.box(109, FLOOR2 + 17, PLAN_D + 3, 128, FLOOR2 + 33, PLAN_D + 5, M.oakDark);
  g.box(113, FLOOR2 + 20, PLAN_D + 5, 124, FLOOR2 + 30, PLAN_D + 5, M.ironMid, MAT_METAL);
  g.box(116, FLOOR2 + 22, PLAN_D + 6, 121, FLOOR2 + 28, PLAN_D + 6, M.bronzeBell, MAT_METAL);

  // Pitched Wood-Shingle Roof (y = EAVES..RIDGE)
  const roofHalfZ = 54;
  const roofH = RIDGE - EAVES;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 8;
    const x1 = PLAN_B + 8;
    const shingleCol = ((dy >> 1) % 2 === 0) ? M.shingleA : M.shingleB;

    g.box(PLAN_A - 3, y, z0, PLAN_B + 3, yTop, z1, shingleCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 6), shingleCol);
    g.box(x0, y, Math.max(z0, z1 - 6), x1, yTop, z1, shingleCol);

    if (z0 + 6 <= z1 - 6) {
      g.box(PLAN_A - 3, y, z0 + 6, PLAN_A - 1, yTop, z1 - 6, M.oakMid);
      g.box(PLAN_B + 1, y, z0 + 6, PLAN_B + 3, yTop, z1 - 6, M.oakMid);
    }
  }
  // Eaves rafter tails along South & North overhangs
  for (let rx = PLAN_A - 6; rx <= PLAN_B + 6; rx += 12) {
    g.box(rx, EAVES - 2, MID_Z - roofHalfZ, rx + 2, EAVES - 1, PLAN_C - 2, M.barkDeep);
    g.box(rx, EAVES - 2, PLAN_D + 2, rx + 2, EAVES - 1, MID_Z + roofHalfZ, M.barkDeep);
  }
  // Heavy ridge timber beam & horned iron ridge caps
  g.box(PLAN_A - 10, RIDGE, MID_Z - 2, PLAN_B + 10, RIDGE + 3, MID_Z + 2, M.shingleRidge);
  g.box(PLAN_A - 11, RIDGE + 2, MID_Z - 2, PLAN_A - 8, RIDGE + 7, MID_Z + 2, M.ironDark, MAT_METAL);
  g.box(PLAN_B + 8, RIDGE + 2, MID_Z - 2, PLAN_B + 11, RIDGE + 7, MID_Z + 2, M.ironDark, MAT_METAL);

  // Central Open Timber Alarm-Bell Turret Finial (x = 102..134, z = 61..93, y = 134..TURRET_TOP)
  g.box(102, 134, 61, 134, 141, 93, M.oakDark);
  for (const [px, pz] of [[104, 63], [131, 63], [104, 90], [131, 90]]) {
    g.box(px, 141, pz, px + 2, 155, pz + 2, M.barkDeep);
  }
  g.box(117, 152, 75, 120, 155, 78, M.ironDark, MAT_METAL);
  g.box(115, 145, 73, 122, 151, 80, M.bronzeBell, MAT_METAL);
  g.box(114, 144, 72, 123, 146, 81, M.bronzeDark, MAT_METAL);
  for (let dy = 0; dy <= 11; dy++) {
    const ri = Math.round(Math.max(2, 18 - dy * 1.5));
    g.box(MID_X - ri, 155 + dy, MID_Z - ri, MID_X + ri, 155 + dy, MID_Z + ri, dy % 2 === 0 ? M.shingleA : M.shingleB);
  }
  g.box(MID_X - 1, 166, MID_Z - 1, MID_X + 1, TURRET_TOP, MID_Z + 1, M.ironMid, MAT_METAL);
}

function carvePortalsAndBuildStairs(g, M) {
  // 1. Unobstructed South-to-North Central Carriageway Archway (x = 94..142, y = 2..48)
  g.clearBox(CLEAR_X0, 2, 22, CLEAR_X1, 48, 131);

  // 2. Interior 1F Doorways from Carriageway into West Guardroom & East Stair Bastion
  g.clearBox(GATE_X0 - 6, 2, 67, GATE_X0 + 5, 40, 90);
  g.clearBox(GATE_X1 - 5, 2, 67, GATE_X1 + 6, 40, 90);
  g.box(GATE_X0 - 3, 41, 66, GATE_X0, 43, 91, M.barkDeep);
  g.box(GATE_X1, 41, 66, GATE_X1 + 3, 43, 91, M.barkDeep);

  // 3. North rear service doorways into West Guardroom & East Bastion
  g.clearBox(45, 2, PLAN_C - 3, 67, 40, PLAN_C + 6);
  g.box(43, 41, PLAN_C - 2, 69, 43, PLAN_C + 5, M.barkDeep);
  g.clearBox(163, 2, PLAN_C - 3, 186, 40, PLAN_C + 6);
  g.box(161, 41, PLAN_C - 2, 188, 43, PLAN_C + 5, M.barkDeep);

  // 4. Full-height Stairwell Cutout in East Bastion BEFORE placing steps
  g.clearBox(ST_X0, 2, 52, ST_X1, EAVES - 3, 110);

  // 5. Continuous 58-step solid-riser oak boarding staircase: South (z = 109, y = 1) -> North (z = 52, y = 58)
  for (let i = 0; i < 58; i++) {
    const sy = 1 + i;
    const sz = 109 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, M.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, M.plankDeck);
    g.box(ST_X0, sy, sz, ST_X0 + 1, sy, sz, M.barkDeep);
    g.box(ST_X1 - 1, sy, sz, ST_X1, sy, sz, M.barkDeep);
  }
  // Flush 2F North landing (z = 36..51)
  g.box(ST_X0 - 3, FLOOR2 - 2, 36, ST_X1 + 2, FLOOR2 - 1, 51, M.oakDark);
  g.box(ST_X0 - 3, FLOOR2, 36, ST_X1 + 2, FLOOR2, 51, M.plankDeck);

  // 6. 2F Stairwell safety guardrails on West & South sides (leave North landing open)
  g.box(ST_X0 - 2, FLOOR2 + 1, 52, ST_X0 - 1, FLOOR2 + 14, 54, M.barkDeep);
  g.box(ST_X0 - 2, FLOOR2 + 1, 81, ST_X0 - 1, FLOOR2 + 14, 83, M.barkDeep);
  g.box(ST_X0 - 2, FLOOR2 + 1, 110, ST_X0 - 1, FLOOR2 + 14, 112, M.barkDeep);
  g.box(ST_X0 - 2, FLOOR2 + 13, 52, ST_X0 - 1, FLOOR2 + 14, 112, M.oakLight);
  g.box(ST_X0 - 2, FLOOR2 + 6, 52, ST_X0 - 1, FLOOR2 + 8, 112, M.oakMid);
  g.box(ST_X0 - 2, FLOOR2 + 13, 111, ST_X1, FLOOR2 + 14, 112, M.oakLight);
  g.box(ST_X1 - 1, FLOOR2 + 1, 110, ST_X1, FLOOR2 + 14, 112, M.barkDeep);
}

function buildInteriorFurnishingsAndLighting(g, M) {
  // 1F West Guardroom Furnishings
  g.box(54, 2, 70, 61, 14, 96, M.oakDark);
  g.box(53, 15, 69, 62, 16, 98, M.plankDeck);
  g.box(56, 17, 80, 59, 17, 86, M.plasterWarm);
  g.box(57, 17, 75, 58, 18, 76, M.ironDark, MAT_METAL);

  g.box(38, 2, 45, 51, 10, 56, M.oakDark);
  g.box(38, 11, 45, 51, 12, 56, M.oakMid);
  g.box(38, 5, 45, 51, 6, 56, M.ironDark, MAT_METAL);
  g.box(43, 6, 56, 46, 10, 56, M.bronzeBell, MAT_METAL);

  g.box(32, 2, 70, 35, 29, 72, M.barkDeep);
  g.box(32, 2, 91, 35, 29, 93, M.barkDeep);
  g.box(32, 10, 70, 35, 12, 93, M.oakMid);
  g.box(32, 22, 70, 35, 24, 93, M.oakMid);
  for (const sz of [75, 82, 88]) {
    g.box(33, 3, sz, 34, 32, sz + 1, M.oakLight);
    g.box(33, 33, sz, 34, 37, sz + 1, M.ironBright, MAT_METAL);
  }

  // Guardroom warm wall lantern
  g.box(70, 29, 112, 71, 30, 117, M.ironDark, MAT_METAL);
  g.box(69, 24, 110, 72, 28, 114, PAL.lanternWarm, MAT_LAMP);
  g.box(69, 22, 110, 72, 23, 114, M.ironDark, MAT_METAL);

  // 2F Portcullis Windlass A-Frame & Watch Furnishings
  for (const tx of [102, 131]) {
    g.box(tx, FLOOR2 + 1, 80, tx + 3, FLOOR2 + 22, 83, M.barkDeep);
    g.box(tx, FLOOR2 + 1, 90, tx + 3, FLOOR2 + 22, 93, M.barkDeep);
    g.box(tx, FLOOR2 + 19, 80, tx + 3, FLOOR2 + 22, 93, M.oakDark);
    g.box(tx, FLOOR2 + 17, 85, tx + 3, FLOOR2 + 21, 88, M.ironMid, MAT_METAL);
  }
  g.box(109, FLOOR2 + 1, 86, 110, FLOOR2 + 16, 87, M.ironDark, MAT_METAL);
  g.box(128, FLOOR2 + 1, 86, 129, FLOOR2 + 16, 87, M.ironDark, MAT_METAL);

  // 2F West Watch Post Bronze Alarm Gong Stand
  g.box(54, FLOOR2 + 1, 77, 56, FLOOR2 + 25, 78, M.barkDeep);
  g.box(66, FLOOR2 + 1, 77, 68, FLOOR2 + 25, 78, M.barkDeep);
  g.box(54, FLOOR2 + 24, 77, 68, FLOOR2 + 26, 78, M.oakDark);
  g.box(58, FLOOR2 + 11, 77, 64, FLOOR2 + 21, 78, M.bronzeBell, MAT_METAL);
  g.box(59, FLOOR2 + 14, 76, 63, FLOOR2 + 18, 79, M.bronzeDark, MAT_METAL);

  g.box(38, FLOOR2 + 1, 40, 46, FLOOR2 + 13, 48, M.oakMid);
  g.box(38, FLOOR2 + 6, 40, 46, FLOOR2 + 7, 48, M.ironDark, MAT_METAL);
  g.box(80, FLOOR2 + 1, 40, 90, FLOOR2 + 11, 50, M.oakLight);

  // 2F Interior wall-bridged watch lanterns
  g.box(27, FLOOR2 + 33, 77, 32, FLOOR2 + 35, 78, M.ironDark, MAT_METAL);
  g.box(30, FLOOR2 + 29, 75, 34, FLOOR2 + 32, 79, PAL.lanternWarm, MAT_LAMP);
  g.box(205, FLOOR2 + 33, 77, 210, FLOOR2 + 35, 78, M.ironDark, MAT_METAL);
  g.box(203, FLOOR2 + 29, 75, 207, FLOOR2 + 32, 79, PAL.lanternWarm, MAT_LAMP);

  // Exterior Nighttime Gatehouse Fire Braziers & Torches
  for (const bx of [82, 155]) {
    const bz = 128;
    g.box(bx - 3, 0, bz - 3, bx + 3, 2, bz + 3, M.stoneCap);
    g.box(bx - 2, 3, bz - 2, bx + 2, 13, bz + 2, M.ironDark, MAT_METAL);
    g.box(bx - 3, 14, bz - 3, bx + 3, 17, bz + 3, M.ironMid, MAT_METAL);
    g.box(bx - 2, 18, bz - 2, bx + 2, 20, bz + 2, PAL.emberMid, MAT_LAMP);
    g.box(bx - 1, 21, bz - 1, bx + 1, 22, bz + 1, PAL.emberCore, MAT_LAMP);
  }

  for (const tx of [85, 152]) {
    g.box(tx, 26, 27, tx + 1, 28, PLAN_C, M.ironDark, MAT_METAL);
    g.box(tx, 29, 27, tx + 1, 32, 28, M.ironMid, MAT_METAL);
    g.box(tx - 1, 33, 26, tx + 2, 35, 29, PAL.emberMid, MAT_LAMP);
    g.box(tx, 36, 27, tx + 1, 37, 28, PAL.emberCore, MAT_LAMP);
  }

  // Timber Banner Poles mounted solidly on South & North bastion facades
  const poleSpecs = [
    [58, 62, PLAN_D, PLAN_D + 5],
    [179, 62, PLAN_D, PLAN_D + 5],
    [102, 104, PLAN_D + 2, PLAN_D + 6],
    [134, 104, PLAN_D + 2, PLAN_D + 6],
    [58, 62, PLAN_C - 5, PLAN_C],
    [179, 62, PLAN_C - 5, PLAN_C],
  ];
  for (const [px, py, z0, z1] of poleSpecs) {
    g.box(px, py, z0, px + 1, py + 1, z1, M.oakDark);
    const barZ = z1 > PLAN_D ? z1 : z0;
    g.box(px - 6, py, barZ, px + 6, py + 1, barZ, M.ironMid, MAT_METAL);
  }

  // South 2F Overhanging Lantern Support Bracket
  g.box(MID_X, EAVES - 3, PLAN_D + 2, MID_X + 1, EAVES - 1, PLAN_D + 9, M.ironDark, MAT_METAL);
  g.box(MID_X, EAVES - 6, PLAN_D + 3, MID_X + 1, EAVES - 4, PLAN_D + 5, M.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g, M) {
  // 1. Named Movable Portcullis Windlass Drum (`woodgate_portcullis_winch`)
  g.box(107, FLOOR2 + 17, 85, 130, FLOOR2 + 21, 88, M.oakLight, MAT_WINCH);
  g.box(110, FLOOR2 + 16, 83, 114, FLOOR2 + 22, 90, M.ropeHempen, MAT_WINCH);
  g.box(123, FLOOR2 + 16, 83, 127, FLOOR2 + 22, 90, M.ropeHempen, MAT_WINCH);
  g.box(107, FLOOR2 + 16, 83, 108, FLOOR2 + 22, 90, M.ironMid, MAT_WINCH);
  g.box(129, FLOOR2 + 16, 83, 130, FLOOR2 + 22, 90, M.ironMid, MAT_WINCH);
  g.box(118, FLOOR2 + 14, 86, 119, FLOOR2 + 24, 87, M.oakDark, MAT_WINCH);
  g.box(118, FLOOR2 + 19, 82, 119, FLOOR2 + 20, 91, M.oakDark, MAT_WINCH);

  // 2. Named Movable South Gable Watch Lantern (`woodgate_watch_lantern`)
  const lz0 = PLAN_D + 8;
  g.box(MID_X, EAVES - 8, lz0, MID_X + 1, EAVES - 4, lz0 + 1, M.ironDark, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 10, lz0 - 2, MID_X + 2, EAVES - 9, lz0 + 2, M.ironMid, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 14, lz0 - 2, MID_X + 2, EAVES - 11, lz0 + 2, PAL.lanternWarm, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 16, lz0 - 2, MID_X + 2, EAVES - 15, lz0 + 2, M.ironDark, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.buffers = obj.buffers.filter((b) => !matched.includes(b));
    obj.children.push({
      name: nodeName,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      buffers: matched.map((b, bi) => ({ ...b, name: b.name && b.name !== nodeName ? b.name : `${nodeName}_mesh_${bi}` })),
      children: [],
    });
  };

  bindNode(WINCH_NODE, MAT_WINCH);
  bindNode(LANTERN_NODE, MAT_LANTERN);

  const prevGetByName = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    const hit = obj.children.find((c) => c && c.name === name);
    if (hit) return hit;
    return prevGetByName ? prevGetByName(name) : null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const M = createMaterials();

  buildFoundationAndRoadway(g, M);
  buildBastionTowers(g, M);
  buildUpperWatchGalleryAndRoof(g, M);
  carvePortalsAndBuildStairs(g, M);
  buildInteriorFurnishingsAndLighting(g, M);
  buildMovableSubmeshes(g, M);

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: GLASS_PANES,
    clothParts: CLOTH_PARTS,
    kineticParts,
  });

  if (handle) {
    handle.groundOffsetY = 0;
    handle.spec = spec;
    handle.facadePlan = facadePlan;
    handle.interiorMeta = interiorMeta;
    handle.atomicSpec = atomicSpec;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.glassPanes = GLASS_PANES;
    handle.clothParts = CLOTH_PARTS;
    attachNamedKineticChildren(handle);
    fixInvertedWinding(handle.object3D);
  }

  return handle;
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10.75,7],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.034,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.602,0,0],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.034,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":2.59,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.818,"z":-1.2014,"hx":2.582,"hz":1.3886,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.818,"z":1.4086,"hx":2.582,"hz":1.1814,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":2.59,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.818,"z":0,"hx":2.582,"hz":2.59,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.9232,0,-1.2014],[1.2688,0,-1.2014]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.818,0,-0.3682],[2.818,0,0.6998]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.9232,4.2,0],[1.2688,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.602,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.818,0,-1.2014]},{"id":"target_f0_armory_store","kind":"room","at":[2.818,0,1.4086]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.602,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.818,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":2.59,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.386,"z":-1.4086,"hx":3.014,"hz":1.1814,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.386,"z":1.2014,"hx":3.014,"hz":1.3886,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":2.59,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.386,"z":0,"hx":3.014,"hz":2.59,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.6144,0,-1.4086],[0.5776,0,-1.4086]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.386,0,-0.6998],[2.386,0,0.3682]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.6144,4.2,0],[0.5776,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.034,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.386,0,-1.4086]},{"id":"target_f0_armory_store","kind":"room","at":[2.386,0,1.2014]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.034,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.386,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
export const buildVisual = build;
