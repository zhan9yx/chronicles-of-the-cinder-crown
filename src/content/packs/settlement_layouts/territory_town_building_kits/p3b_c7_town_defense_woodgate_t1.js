/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_woodgate_t1.js
 * Phase 3 (S2_PHASE3) Wave P3B30 Seat 3 (`neon01`) Dedicated Rework Module:
 * `c7_town_defense_woodgate_t1` (领地城防木构城门楼一阶 / 包铁木寨门 / Iron-Strapped Timber Stockade Gate)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the East Bastion
 *     with 36 continuous solid-riser oak steps (1.60m wide, >= 2.80m headroom) connecting the 1F
 *     cobble carriageway & guardrooms (`0.0m`) to the 2F overhanging timber watch gallery and
 *     portcullis windlass chamber (`3.60m`); South & North through-carriageway arches (3.00m wide x
 *     3.00m clear below raised iron-tipped portcullis) and interior guardroom doorways hollowed via
 *     `g.clearBox` with zero glass in passage.
 *  2. Tier-1 Stockade Gatehouse Heritage & Nighttime Glow: Preserves rough-hewn twin timber-and-stone
 *     bastion towers, iron-hooped log cribbing, swung-open iron-strapped heavy oak gate leaves,
 *     overhanging corbelled 2F watch gallery, pitched wood-shingle roof with central alarm-bell
 *     turret, twin South cast-iron tripod fire braziers, North wall-bracketed gate torches, and 10
 *     warm-lit lookout windows (`glassPanes`).
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Heavy oak-and-iron portcullis
 *     windlass drum (`woodgate_portcullis_winch`) and South overhanging sentry lantern
 *     (`woodgate_watch_lantern`) resolvable via `handle.object3D.getObjectByName(node)` with real
 *     geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), 6 territory militia banners
 *     (`clothParts`, `pin: 'top'`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_woodgate_t1';

const VS = 0.10;
const W = 148;
const H = 112;
const D = 96;

const MID_X = 74;
const MID_Z = 48;

const PLAN_A = 16;
const PLAN_B = 132;
const PLAN_C = 20;
const PLAN_D = 76;

const GATE_X0 = 56;
const GATE_X1 = 92;
const CLEAR_X0 = 59;
const CLEAR_X1 = 89;

const GRADE = 0;
const FLOOR2 = 36; // 3.60m 2F watch gallery deck
const EAVES = 66;  // 6.60m 2F timber eaves plate
const RIDGE = 90;  // 9.00m pitched roof ridge
const TURRET_TOP = 106; // 10.60m central bell turret finial

// Stairwell in East Bastion: x = 110..126, ascending South (z = 68, y = 1) -> North (z = 33, y = 36)
const ST_X0 = 110;
const ST_X1 = 126;

const NOMINAL_CX = 74.0;
const NOMINAL_CZ = 48.0;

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
  doorH: toM(30),
  doorClearWidthM: toM(CLEAR_X1 - CLEAR_X0),
  doorClearHeightM: toM(30),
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
    heightCells: 30,
  }),
  doorClearanceMeters: toM(CLEAR_X1 - CLEAR_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 4),
    maxX: lx(PLAN_B - 4),
    minZ: lz(PLAN_C + 4),
    maxZ: lz(PLAN_D - 4),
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
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'north_carriage_gate_arch',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(CLEAR_X1 - CLEAR_X0),
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'west_guardroom_inner_door',
      side: 'west',
      x: lx(GATE_X0),
      y: 0,
      z: lz(48),
      clearWidthM: toM(14),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'east_stair_tower_inner_door',
      side: 'east',
      x: lx(GATE_X1),
      y: 0,
      z: lz(48),
      clearWidthM: toM(14),
      clearHeightM: toM(25),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bastion_boarding_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(118), y: 0, z: lz(68) }),
      end: Object.freeze({ x: lx(118), y: ly(FLOOR2), z: lz(33) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_carriage_gate_passage',
      name: '贯通车马门洞通道',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(CLEAR_X0), y: 0, z: lz(PLAN_C) }),
        max: Object.freeze({ x: lx(CLEAR_X1), y: ly(34), z: lz(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'west_guard_toll_room',
      name: '西翼盘查值守室',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(20), y: 0, z: lz(24) }),
        max: Object.freeze({ x: lx(54), y: ly(34), z: lz(72) }),
      }),
    }),
    Object.freeze({
      id: 'east_stair_bastion_room',
      name: '东翼登楼梯间',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(94), y: 0, z: lz(24) }),
        max: Object.freeze({ x: lx(128), y: ly(34), z: lz(72) }),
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
        min: Object.freeze({ x: lx(18), y: ly(FLOOR2), z: lz(22) }),
        max: Object.freeze({ x: lx(130), y: ly(EAVES), z: lz(74) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.45,
    pivot: Object.freeze([lx(MID_X), ly(FLOOR2 + 12), lz(54)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'swing',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([lx(MID_X), ly(EAVES - 2), lz(PLAN_D + 5)]),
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
      [lx(MID_X), 0, lz(PLAN_D + 8)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 12)]
    ),
    makeSocket(
      'sock_gate_toll_counter',
      [lx(42), 0, lz(52)],
      [lx(36), 0, lz(52)],
      [lx(46), 0, lz(52)]
    ),
    makeSocket(
      'sock_garrison_armory_chest',
      [lx(34), 0, lz(38)],
      [lx(28), 0, lz(32)],
      [lx(36), 0, lz(40)]
    ),
    makeSocket(
      'sock_portcullis_windlass',
      [lx(MID_X), ly(FLOOR2), lz(44)],
      [lx(MID_X), ly(FLOOR2 + 12), lz(54)],
      [lx(MID_X), ly(FLOOR2), lz(40)],
      WINCH_NODE
    ),
    makeSocket(
      'sock_watch_lantern',
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 4)],
      [lx(MID_X), ly(EAVES - 6), lz(PLAN_D + 5)],
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 8)],
      LANTERN_NODE
    ),
    makeSocket(
      'sock_alarm_gong_post',
      [lx(44), ly(FLOOR2), lz(48)],
      [lx(38), ly(FLOOR2 + 10), lz(48)],
      [lx(46), ly(FLOOR2), lz(48)]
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
      at: Object.freeze([lx(36), 0, lz(52)]),
    }),
    Object.freeze({
      id: 'station_watch_windlass_post',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_alarm_gong_post',
      at: Object.freeze([lx(38), ly(FLOOR2), lz(48)]),
    }),
    Object.freeze({
      id: 'storage_garrison_armory_chest',
      kind: 'storage',
      socket: 'sock_garrison_armory_chest',
      at: Object.freeze([lx(28), 0, lz(32)]),
      slots: 24,
      accepts: Object.freeze(['weapon', 'armor', 'consumable']),
    }),
    Object.freeze({
      id: 'control_portcullis_winch',
      kind: 'control',
      node: WINCH_NODE,
      socket: 'sock_portcullis_windlass',
      at: Object.freeze([lx(MID_X), ly(FLOOR2 + 12), lz(54)]),
    }),
    Object.freeze({
      id: 'control_watch_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_watch_lantern',
      at: Object.freeze([lx(MID_X), ly(EAVES - 6), lz(PLAN_D + 5)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 2F South watch gallery lookout windows (left and right of central gable)
  Object.freeze({ position: Object.freeze([lx(28), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(46), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(102), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(120), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  // 2F North watch gallery lookout windows
  Object.freeze({ position: Object.freeze([lx(36), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(74), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(112), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  // 2F West & East side watch windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 2), ly(FLOOR2 + 15), lz(MID_Z)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 2), ly(FLOOR2 + 15), lz(MID_Z)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  // 1F West guardroom front inspection slit window
  Object.freeze({ position: Object.freeze([lx(36), ly(17), lz(PLAN_D)]), size: Object.freeze([0.8, 0.8, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
]);

const CLOTH_PARTS = Object.freeze([
  // South bastion militia banners
  Object.freeze({ position: Object.freeze([lx(36), ly(30), lz(PLAN_D + 3)]), size: Object.freeze([0.9, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(112), ly(30), lz(PLAN_D + 3)]), size: Object.freeze([0.9, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  // South 2F central windlass gable banners
  Object.freeze({ position: Object.freeze([lx(64), ly(58), lz(PLAN_D + 4)]), size: Object.freeze([0.7, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(84), ly(58), lz(PLAN_D + 4)]), size: Object.freeze([0.7, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  // North bastion banners
  Object.freeze({ position: Object.freeze([lx(36), ly(30), lz(PLAN_C - 3)]), size: Object.freeze([0.9, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(112), ly(30), lz(PLAN_C - 3)]), size: Object.freeze([0.9, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function stoneColor(x, y, z) {
  const n = hash3(x >> 2, y >> 2, z >> 2);
  if (n < 0.25) return PAL.stoneDeep;
  if (n < 0.70) return PAL.stoneMid;
  return PAL.stoneLight;
}

function buildFoundationAndRoadway(g) {
  // Continuous ground-level fieldstone foundation and cobble carriageway (y = 0)
  g.box(12, 0, 14, 136, 0, 82, PAL.stoneMid);
  for (let x = GATE_X0 - 2; x <= GATE_X1 + 2; x += 4) {
    for (let z = 14; z <= 82; z += 4) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.30 ? PAL.cobbleDark : n < 0.72 ? PAL.cobbleMid : PAL.cobbleLight;
      g.box(x, 0, z, Math.min(GATE_X1 + 2, x + 3), 0, Math.min(82, z + 3), col);
    }
  }
  // Raised cobble wheel-rut trim curbs flanking carriageway entrance
  g.box(GATE_X0 - 2, 0, 14, GATE_X0 - 1, 1, 82, PAL.stoneCap);
  g.box(GATE_X1 + 1, 0, 14, GATE_X1 + 2, 1, 82, PAL.stoneCap);
}

function buildBastionTowers(g) {
  // West Bastion (x = 16..56, z = 20..76) and East Bastion (x = 92..132, z = 20..76)
  const towers = [
    { x0: PLAN_A, x1: GATE_X0 },
    { x0: GATE_X1, x1: PLAN_B },
  ];

  for (const t of towers) {
    // Lower fieldstone plinth skirt (y = 1..10)
    for (let y = 1; y <= 10; y++) {
      for (let x = t.x0; x <= t.x1; x++) {
        for (let z = PLAN_C; z <= PLAN_D; z++) {
          const isWall = x <= t.x0 + 2 || x >= t.x1 - 2 || z <= PLAN_C + 2 || z >= PLAN_D - 2;
          if (!isWall) continue;
          g.set(x, y, z, y === 10 ? PAL.stoneCap : stoneColor(x, y, z));
        }
      }
    }

    // Upper 1F vertical log cribbing walls (y = 11..34)
    for (let y = 11; y <= 34; y++) {
      const isIronHoop = y === 16 || y === 24 || y === 31;
      for (let x = t.x0; x <= t.x1; x++) {
        for (let z = PLAN_C; z <= PLAN_D; z++) {
          const isOuter = x === t.x0 || x === t.x1 || z === PLAN_C || z === PLAN_D;
          const isInner = x <= t.x0 + 2 || x >= t.x1 - 2 || z <= PLAN_C + 2 || z >= PLAN_D - 2;
          if (!isInner) continue;
          if (isOuter && isIronHoop) {
            g.set(x, y, z, PAL.ironDark, MAT_METAL);
          } else {
            const logTone = (((x >> 1) + (z >> 1)) % 2 === 0) ? PAL.oakDark : PAL.oakMid;
            g.set(x, y, z, logTone);
          }
        }
      }
    }

    // Corner heavy timber buttress posts & iron straps
    const corners = [
      [t.x0 - 1, PLAN_C - 1],
      [t.x1 - 1, PLAN_C - 1],
      [t.x0 - 1, PLAN_D - 1],
      [t.x1 - 1, PLAN_D - 1],
    ];
    for (const [cx, cz] of corners) {
      g.box(cx, 1, cz, cx + 2, 35, cz + 2, PAL.barkDeep);
      g.box(cx, 10, cz, cx + 2, 11, cz + 2, PAL.ironMid, MAT_METAL);
      g.box(cx, 24, cz, cx + 2, 25, cz + 2, PAL.ironMid, MAT_METAL);
    }

    // Interior 1F timber floor planks (y = 0)
    g.box(t.x0 + 3, 0, PLAN_C + 3, t.x1 - 3, 0, PLAN_D - 3, PAL.plankDeck);
    for (let x = t.x0 + 3; x <= t.x1 - 3; x += 6) {
      g.box(x, 0, PLAN_C + 3, x, 0, PLAN_D - 3, PAL.oakMid);
    }
  }

  // Outer West & East side palisade catwalk tie-in ledges (grounded on stone piers)
  g.box(12, 1, 36, 15, 22, 60, PAL.stoneMid);
  g.box(12, 23, 36, 15, 24, 60, PAL.oakLight);
  g.box(133, 1, 36, 136, 22, 60, PAL.stoneMid);
  g.box(133, 23, 36, 136, 24, 60, PAL.oakLight);

  // Overhead anti-ram timber header & stone-framed carriageway arch (y = 31..35)
  g.box(GATE_X0 - 1, 31, PLAN_C, GATE_X1 + 1, 35, PLAN_C + 3, PAL.oakDark);
  g.box(GATE_X0 - 1, 31, PLAN_D - 3, GATE_X1 + 1, 35, PLAN_D, PAL.oakDark);
  g.box(GATE_X0, 32, PLAN_D, GATE_X1, 33, PLAN_D, PAL.ironMid, MAT_METAL);
  g.box(GATE_X0, 32, PLAN_C, GATE_X1, 33, PLAN_C, PAL.ironMid, MAT_METAL);

  // Raised iron-tipped timber portcullis suspended safely at y = 31..35 (above 3.0m clear height)
  for (let x = CLEAR_X0 + 2; x <= CLEAR_X1 - 2; x += 4) {
    g.box(x, 31, PLAN_D - 4, x + 1, 35, PLAN_D - 3, PAL.ironDark, MAT_METAL);
    g.set(x, 30, PLAN_D - 4, PAL.ironBright, MAT_METAL);
  }
  g.box(CLEAR_X0 + 1, 33, PLAN_D - 4, CLEAR_X1 - 1, 34, PLAN_D - 3, PAL.oakDark);

  // Swung-open iron-strapped heavy oak gate leaves folded flush against passage inner walls
  for (const gx of [GATE_X0 + 1, GATE_X1 - 1]) {
    const x1 = gx === GATE_X0 + 1 ? gx + 1 : gx;
    g.box(gx, 1, 52, x1, 27, 72, PAL.oakDark);
    for (const hy of [6, 14, 22]) {
      g.box(gx, hy, 52, x1, hy + 1, 72, PAL.ironDark, MAT_METAL);
    }
  }

  // Hollowed 1F West guardroom front inspection window opening (x = 32..40, y = 13..21, z = 74..76)
  g.clearBox(32, 13, PLAN_D - 2, 40, 21, PLAN_D);
  g.box(31, 12, PLAN_D - 2, 41, 12, PLAN_D + 1, PAL.oakLight);
  g.box(31, 22, PLAN_D - 2, 41, 22, PLAN_D + 1, PAL.oakDark);
  g.box(34, 13, PLAN_D, 34, 21, PLAN_D, PAL.ironDark, MAT_METAL);
  g.box(38, 13, PLAN_D, 38, 21, PLAN_D, PAL.ironDark, MAT_METAL);
}

function buildUpperWatchGalleryAndRoof(g) {
  // Corbel brackets supporting 2F jettied overhang (y = 33..35)
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, 33, PLAN_D + 1, x + 2, 35, PLAN_D + 2, PAL.barkDeep);
    g.box(x, 34, PLAN_D + 2, x + 2, 35, PLAN_D + 3, PAL.oakDark);
    g.box(x, 33, PLAN_C - 2, x + 2, 35, PLAN_C - 1, PAL.barkDeep);
    g.box(x, 34, PLAN_C - 3, x + 2, 35, PLAN_C - 2, PAL.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 8) {
    g.box(PLAN_A - 2, 33, z, PLAN_A - 1, 35, z + 2, PAL.barkDeep);
    g.box(PLAN_B + 1, 33, z, PLAN_B + 2, 35, z + 2, PAL.barkDeep);
  }

  // Continuous 2F overhanging deck slab (y = 35..36, x = 14..134, z = 18..78)
  g.box(PLAN_A - 2, FLOOR2 - 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 - 1, PLAN_D + 2, PAL.oakDark);
  g.box(PLAN_A - 2, FLOOR2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_D + 2, PAL.plankDeck);
  for (let x = PLAN_A - 2; x <= PLAN_B + 2; x += 6) {
    g.box(x, FLOOR2, PLAN_C - 2, x, FLOOR2, PLAN_D + 2, PAL.oakMid);
  }

  // 2F Timber-framed watch gallery walls (y = 37..65, x = 14..134, z = 18..78)
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_C, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_D, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_A, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_B, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);

  // Horizontal timber wall rails
  for (const ry of [FLOOR2 + 1, FLOOR2 + 10, EAVES - 2, EAVES - 1]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_C, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
  }
  // Vertical half-timber posts along South & North walls
  for (let x = PLAN_A - 2; x <= PLAN_B + 2; x += 12) {
    g.box(x, FLOOR2 + 1, PLAN_C - 2, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_C, PAL.oakDark);
    g.box(x, FLOOR2 + 1, PLAN_D, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_D + 2, PAL.oakDark);
  }
  for (let z = PLAN_C - 2; z <= PLAN_D + 2; z += 12) {
    g.box(PLAN_A - 2, FLOOR2 + 1, z, PLAN_A, EAVES - 1, Math.min(PLAN_D + 2, z + 1), PAL.oakDark);
    g.box(PLAN_B, FLOOR2 + 1, z, PLAN_B + 2, EAVES - 1, Math.min(PLAN_D + 2, z + 1), PAL.oakDark);
  }

  // Carve 2F lookout window openings matching GLASS_PANES
  for (const wx of [28, 46, 102, 120]) {
    g.clearBox(wx - 5, FLOOR2 + 10, PLAN_D, wx + 5, FLOOR2 + 20, PLAN_D + 2);
    g.box(wx - 6, FLOOR2 + 9, PLAN_D, wx + 6, FLOOR2 + 9, PLAN_D + 3, PAL.oakLight);
    g.box(wx - 6, FLOOR2 + 21, PLAN_D, wx + 6, FLOOR2 + 21, PLAN_D + 3, PAL.oakDark);
  }
  for (const wx of [36, 74, 112]) {
    const hw = wx === 74 ? 6 : 5;
    g.clearBox(wx - hw, FLOOR2 + 10, PLAN_C - 2, wx + hw, FLOOR2 + 20, PLAN_C);
    g.box(wx - hw - 1, FLOOR2 + 9, PLAN_C - 3, wx + hw + 1, FLOOR2 + 9, PLAN_C, PAL.oakLight);
    g.box(wx - hw - 1, FLOOR2 + 21, PLAN_C - 3, wx + hw + 1, FLOOR2 + 21, PLAN_C, PAL.oakDark);
  }
  g.clearBox(PLAN_A - 2, FLOOR2 + 10, MID_Z - 6, PLAN_A, FLOOR2 + 20, MID_Z + 6);
  g.box(PLAN_A - 3, FLOOR2 + 9, MID_Z - 7, PLAN_A, FLOOR2 + 9, MID_Z + 7, PAL.oakLight);
  g.clearBox(PLAN_B, FLOOR2 + 10, MID_Z - 6, PLAN_B + 2, FLOOR2 + 20, MID_Z + 6);
  g.box(PLAN_B, FLOOR2 + 9, MID_Z - 7, PLAN_B + 3, FLOOR2 + 9, MID_Z + 7, PAL.oakLight);

  // Decorative 2F South central watchtower shield & iron arrow slits (x = 68..80)
  g.box(68, FLOOR2 + 11, PLAN_D + 2, 80, FLOOR2 + 21, PLAN_D + 3, PAL.oakDark);
  g.box(71, FLOOR2 + 13, PLAN_D + 3, 77, FLOOR2 + 19, PLAN_D + 3, PAL.ironMid, MAT_METAL);
  g.box(73, FLOOR2 + 14, PLAN_D + 4, 75, FLOOR2 + 18, PLAN_D + 4, PAL.bronzeBell, MAT_METAL);

  // Pitched Wood-Shingle Roof (y = EAVES..RIDGE)
  const roofHalfZ = 34;
  const roofH = RIDGE - EAVES;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 5;
    const x1 = PLAN_B + 5;
    const shingleCol = ((dy >> 1) % 2 === 0) ? PAL.shingleA : PAL.shingleB;

    g.box(PLAN_A - 2, y, z0, PLAN_B + 2, yTop, z1, shingleCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 4), shingleCol);
    g.box(x0, y, Math.max(z0, z1 - 4), x1, yTop, z1, shingleCol);

    if (z0 + 4 <= z1 - 4) {
      g.box(PLAN_A - 2, y, z0 + 4, PLAN_A - 1, yTop, z1 - 4, PAL.oakMid);
      g.box(PLAN_B + 1, y, z0 + 4, PLAN_B + 2, yTop, z1 - 4, PAL.oakMid);
    }
  }
  // Heavy ridge timber beam & horned ridge caps
  g.box(PLAN_A - 6, RIDGE, MID_Z - 1, PLAN_B + 6, RIDGE + 2, MID_Z + 1, PAL.shingleRidge);
  g.box(PLAN_A - 7, RIDGE + 1, MID_Z - 1, PLAN_A - 5, RIDGE + 4, MID_Z + 1, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B + 5, RIDGE + 1, MID_Z - 1, PLAN_B + 7, RIDGE + 4, MID_Z + 1, PAL.ironDark, MAT_METAL);

  // Central Open Timber Alarm-Bell Turret Finial (x = 64..84, z = 38..58, y = 84..TURRET_TOP)
  g.box(64, 84, 38, 84, 88, 58, PAL.oakDark);
  for (const [px, pz] of [[65, 39], [82, 39], [65, 56], [82, 56]]) {
    g.box(px, 88, pz, px + 1, 97, pz + 1, PAL.barkDeep);
  }
  g.box(73, 95, 47, 75, 97, 49, PAL.ironDark, MAT_METAL);
  g.box(72, 91, 46, 76, 94, 50, PAL.bronzeBell, MAT_METAL);
  g.box(71, 90, 45, 77, 91, 51, PAL.bronzeDark, MAT_METAL);
  for (let dy = 0; dy <= 7; dy++) {
    const ri = Math.round(Math.max(1, 11 - dy * 1.4));
    g.box(MID_X - ri, 97 + dy, MID_Z - ri, MID_X + ri, 97 + dy, MID_Z + ri, dy % 2 === 0 ? PAL.shingleA : PAL.shingleB);
  }
  g.box(MID_X, 104, MID_Z, MID_X, TURRET_TOP, MID_Z, PAL.ironMid, MAT_METAL);
}

function carvePortalsAndBuildStairs(g) {
  // 1. Unobstructed South-to-North Central Carriageway Archway (x = 59..89, y = 1..30)
  g.clearBox(CLEAR_X0, 1, 14, CLEAR_X1, 30, 82);

  // 2. Interior 1F Doorways from Carriageway into West Guardroom & East Stair Bastion
  g.clearBox(GATE_X0 - 4, 1, 42, GATE_X0 + 3, 25, 56);
  g.clearBox(GATE_X1 - 3, 1, 42, GATE_X1 + 4, 25, 56);
  g.box(GATE_X0 - 2, 26, 41, GATE_X0, 27, 57, PAL.barkDeep);
  g.box(GATE_X1, 26, 41, GATE_X1 + 2, 27, 57, PAL.barkDeep);

  // 3. North rear service doorways into West Guardroom & East Bastion
  g.clearBox(28, 1, PLAN_C - 2, 42, 25, PLAN_C + 4);
  g.box(27, 26, PLAN_C - 1, 43, 27, PLAN_C + 3, PAL.barkDeep);
  g.clearBox(102, 1, PLAN_C - 2, 116, 25, PLAN_C + 4);
  g.box(101, 26, PLAN_C - 1, 117, 27, PLAN_C + 3, PAL.barkDeep);

  // 4. Full-height Stairwell Cutout in East Bastion BEFORE placing steps
  g.clearBox(ST_X0, 1, 33, ST_X1, EAVES - 2, 69);

  // 5. Continuous 36-step solid-riser oak boarding staircase: South (z = 68, y = 1) -> North (z = 33, y = 36)
  for (let i = 0; i < 36; i++) {
    const sy = 1 + i;
    const sz = 68 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.plankDeck);
    g.set(ST_X0, sy, sz, PAL.barkDeep);
    g.set(ST_X1, sy, sz, PAL.barkDeep);
  }
  // Ensure 2F north landing (z = 22..32) is flush & solid at y = 35..36
  g.box(ST_X0 - 2, FLOOR2 - 1, 22, ST_X1 + 1, FLOOR2 - 1, 32, PAL.oakDark);
  g.box(ST_X0 - 2, FLOOR2, 22, ST_X1 + 1, FLOOR2, 32, PAL.plankDeck);

  // 6. 2F Stairwell safety guardrails on West & South sides (leave North landing z = 22..32 open!)
  g.box(ST_X0 - 1, FLOOR2 + 1, 33, ST_X0 - 1, FLOOR2 + 9, 34, PAL.barkDeep);
  g.box(ST_X0 - 1, FLOOR2 + 1, 51, ST_X0 - 1, FLOOR2 + 9, 52, PAL.barkDeep);
  g.box(ST_X0 - 1, FLOOR2 + 1, 69, ST_X0 - 1, FLOOR2 + 9, 70, PAL.barkDeep);
  g.box(ST_X0 - 1, FLOOR2 + 8, 33, ST_X0 - 1, FLOOR2 + 9, 70, PAL.oakLight);
  g.box(ST_X0 - 1, FLOOR2 + 4, 33, ST_X0 - 1, FLOOR2 + 5, 70, PAL.oakMid);
  g.box(ST_X0 - 1, FLOOR2 + 8, 70, ST_X1, FLOOR2 + 9, 70, PAL.oakLight);
  g.box(ST_X1, FLOOR2 + 1, 69, ST_X1, FLOOR2 + 9, 70, PAL.barkDeep);
}

function buildInteriorFurnishingsAndLighting(g) {
  // --- 1F West Guardroom Furnishings ---
  g.box(34, 1, 44, 38, 9, 60, PAL.oakDark);
  g.box(33, 10, 43, 39, 10, 61, PAL.plankDeck);
  g.box(35, 11, 50, 37, 11, 54, PAL.plasterWarm);
  g.set(36, 11, 47, PAL.ironDark, MAT_METAL);

  g.box(24, 1, 28, 32, 6, 35, PAL.oakDark);
  g.box(24, 7, 28, 32, 7, 35, PAL.oakMid);
  g.box(24, 3, 28, 32, 3, 35, PAL.ironDark, MAT_METAL);
  g.box(27, 4, 35, 29, 6, 35, PAL.bronzeBell, MAT_METAL);

  g.box(20, 1, 44, 22, 18, 45, PAL.barkDeep);
  g.box(20, 1, 57, 22, 18, 58, PAL.barkDeep);
  g.box(20, 6, 44, 22, 7, 58, PAL.oakMid);
  g.box(20, 14, 44, 22, 15, 58, PAL.oakMid);
  for (const sz of [47, 51, 55]) {
    g.box(21, 2, sz, 21, 20, sz, PAL.oakLight);
    g.box(21, 21, sz, 21, 23, sz, PAL.ironBright, MAT_METAL);
  }

  // Guardroom warm wall lantern (bridged solidly to South inner wall z = 73)
  g.box(44, 18, 70, 44, 19, 73, PAL.ironDark, MAT_METAL);
  g.box(43, 15, 69, 45, 17, 71, PAL.lanternWarm, MAT_LAMP);
  g.box(43, 14, 69, 45, 14, 71, PAL.ironDark, MAT_METAL);

  // --- 2F Portcullis Windlass A-Frame & Watch Furnishings ---
  for (const tx of [64, 82]) {
    g.box(tx, FLOOR2 + 1, 50, tx + 2, FLOOR2 + 14, 52, PAL.barkDeep);
    g.box(tx, FLOOR2 + 1, 56, tx + 2, FLOOR2 + 14, 58, PAL.barkDeep);
    g.box(tx, FLOOR2 + 12, 50, tx + 2, FLOOR2 + 14, 58, PAL.oakDark);
    g.box(tx, FLOOR2 + 11, 53, tx + 2, FLOOR2 + 13, 55, PAL.ironMid, MAT_METAL);
  }
  g.box(68, FLOOR2 + 1, 54, 68, FLOOR2 + 10, 54, PAL.ironDark, MAT_METAL);
  g.box(80, FLOOR2 + 1, 54, 80, FLOOR2 + 10, 54, PAL.ironDark, MAT_METAL);

  // 2F West Watch Post Bronze Alarm Gong Stand
  g.box(34, FLOOR2 + 1, 48, 35, FLOOR2 + 16, 49, PAL.barkDeep);
  g.box(41, FLOOR2 + 1, 48, 42, FLOOR2 + 16, 49, PAL.barkDeep);
  g.box(34, FLOOR2 + 15, 48, 42, FLOOR2 + 16, 49, PAL.oakDark);
  g.box(36, FLOOR2 + 7, 48, 40, FLOOR2 + 13, 49, PAL.bronzeBell, MAT_METAL);
  g.box(37, FLOOR2 + 9, 47, 39, FLOOR2 + 11, 50, PAL.bronzeDark, MAT_METAL);

  g.box(24, FLOOR2 + 1, 25, 29, FLOOR2 + 8, 30, PAL.oakMid);
  g.box(24, FLOOR2 + 4, 25, 29, FLOOR2 + 4, 30, PAL.ironDark, MAT_METAL);
  g.box(50, FLOOR2 + 1, 25, 56, FLOOR2 + 7, 31, PAL.oakLight);

  // 2F Interior wall-bridged watch lanterns
  g.box(17, FLOOR2 + 21, 48, 20, FLOOR2 + 22, 48, PAL.ironDark, MAT_METAL);
  g.box(19, FLOOR2 + 18, 47, 21, FLOOR2 + 20, 49, PAL.lanternWarm, MAT_LAMP);
  g.box(128, FLOOR2 + 21, 48, 131, FLOOR2 + 22, 48, PAL.ironDark, MAT_METAL);
  g.box(127, FLOOR2 + 18, 47, 129, FLOOR2 + 20, 49, PAL.lanternWarm, MAT_LAMP);

  // --- Exterior Nighttime Gatehouse Fire Braziers & Torches ---
  for (const bx of [51, 97]) {
    const bz = 80;
    g.box(bx - 2, 0, bz - 2, bx + 2, 1, bz + 2, PAL.stoneCap);
    g.box(bx - 1, 2, bz - 1, bx + 1, 8, bz + 1, PAL.ironDark, MAT_METAL);
    g.box(bx - 2, 9, bz - 2, bx + 2, 11, bz + 2, PAL.ironMid, MAT_METAL);
    g.box(bx - 1, 11, bz - 1, bx + 1, 12, bz + 1, PAL.emberMid, MAT_LAMP);
    g.set(bx, 13, bz, PAL.emberCore, MAT_LAMP);
  }

  for (const tx of [53, 95]) {
    g.box(tx, 16, 17, tx, 17, PLAN_C, PAL.ironDark, MAT_METAL);
    g.box(tx, 18, 17, tx, 20, 17, PAL.ironMid, MAT_METAL);
    g.box(tx - 1, 21, 16, tx + 1, 22, 18, PAL.emberMid, MAT_LAMP);
    g.set(tx, 23, 17, PAL.emberCore, MAT_LAMP);
  }

  // Timber Banner Poles mounted solidly on South & North bastion facades
  const poleSpecs = [
    [36, 39, PLAN_D, PLAN_D + 3],
    [112, 39, PLAN_D, PLAN_D + 3],
    [64, 65, PLAN_D + 1, PLAN_D + 4],
    [84, 65, PLAN_D + 1, PLAN_D + 4],
    [36, 39, PLAN_C - 3, PLAN_C],
    [112, 39, PLAN_C - 3, PLAN_C],
  ];
  for (const [px, py, z0, z1] of poleSpecs) {
    g.box(px, py, z0, px, py, z1, PAL.oakDark);
    const barZ = z1 > PLAN_D ? z1 : z0;
    g.box(px - 4, py, barZ, px + 4, py, barZ, PAL.ironMid, MAT_METAL);
  }

  // South 2F Overhanging Lantern Support Bracket (bridged solidly to South 2F wall)
  g.box(MID_X, EAVES - 2, PLAN_D + 1, MID_X, EAVES - 1, PLAN_D + 6, PAL.ironDark, MAT_METAL);
  g.box(MID_X, EAVES - 4, PLAN_D + 2, MID_X, EAVES - 3, PLAN_D + 3, PAL.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Portcullis Windlass Drum (`woodgate_portcullis_winch`)
  g.box(67, FLOOR2 + 11, 53, 81, FLOOR2 + 13, 55, PAL.oakLight, MAT_WINCH);
  g.box(69, FLOOR2 + 10, 52, 71, FLOOR2 + 14, 56, PAL.ropeHempen, MAT_WINCH);
  g.box(77, FLOOR2 + 10, 52, 79, FLOOR2 + 14, 56, PAL.ropeHempen, MAT_WINCH);
  g.box(67, FLOOR2 + 10, 52, 67, FLOOR2 + 14, 56, PAL.ironMid, MAT_WINCH);
  g.box(81, FLOOR2 + 10, 52, 81, FLOOR2 + 14, 56, PAL.ironMid, MAT_WINCH);
  g.box(74, FLOOR2 + 9, 54, 74, FLOOR2 + 15, 54, PAL.oakDark, MAT_WINCH);
  g.box(74, FLOOR2 + 12, 51, 74, FLOOR2 + 12, 57, PAL.oakDark, MAT_WINCH);

  // 2. Named Movable South Gable Watch Lantern (`woodgate_watch_lantern`)
  const lz0 = PLAN_D + 5;
  g.box(MID_X, EAVES - 5, lz0, MID_X, EAVES - 3, lz0, PAL.ironDark, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 6, lz0 - 1, MID_X + 1, EAVES - 6, lz0 + 1, PAL.ironMid, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 9, lz0 - 1, MID_X + 1, EAVES - 7, lz0 + 1, PAL.lanternWarm, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 10, lz0 - 1, MID_X + 1, EAVES - 10, lz0 + 1, PAL.ironDark, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.children.push({
      name: nodeName,
      buffers: matched,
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

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndRoadway(g);
  buildBastionTowers(g);
  buildUpperWatchGalleryAndRoof(g);
  carvePortalsAndBuildStairs(g);
  buildInteriorFurnishingsAndLighting(g);
  buildMovableSubmeshes(g);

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
