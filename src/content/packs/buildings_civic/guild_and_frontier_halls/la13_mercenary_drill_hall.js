/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_mercenary_drill_hall.js
 * Phase 3 Wave P3B25 Seat 3 Dedicated Architecture Module (Unified Variant B 0.0625m Upgrade):
 * `c6_guild_mercenary_drill_hall` (Frontier Mercenary Drill Hall / 佣兵操练武馆大厅)
 *
 * Frontier Mercenary Drill Hall Architecture:
 *  1. Unified 0.0625m (1/16m) fortress limestone & heavy oak lattice (`S = 1.28`) with `paint()`
 *     surface craft and `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) across the
 *     fortress plinth, twin front corner bastions, South grand arched drill hall portal, West side
 *     arch door, stepped stone pilasters, sculpted greatsword-and-shield emblem, corbeled hearth
 *     chimney cap, overhanging rafter tails, and ribbed dark-slate gable roof.
 *  2. Continuous 1:2 walkable two-flight L-shaped solid oak staircase linking 1F Sparring & Drill
 *     Floor (`+0.1875m`) to 2F Instructor Gallery & Armory (`+3.25m`) with >= 2.0m headroom.
 *  3. Preserves nocturnal iron fire braziers, wall lanterns, hearth embers (`emissive_lamp`),
 *     14 warm-lit high `glassPanes`, 6 mercenary war banners (`clothParts`), 3 named `kineticParts`,
 *     `storageProfile` (24 slots), and all top-level static exports.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_mercenary_drill_hall';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 198;
const H = 164;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Drill Hall Footprint
const A = sc(18); // 23
const B = sc(136); // 174
const C = sc(18); // 23
const D_WALL = sc(104); // 133
const MID_X = sc(77); // 99
const MID_Z = sc(61); // 78

const FLOOR1 = 3; // +0.1875m 1F sparring & drill hall floor
const FLOOR2 = sc(41); // 52 -> +3.25m 2F instructor review gallery & armory loft
const PLATE = sc(80); // 102 -> +6.375m steep slate roof eaves plate
const RIDGE_Y = sc(108); // 138 -> +8.625m slate gable ridge
const CHIMNEY_TOP = sc(120); // 154 -> +9.625m north barracks hearth chimney crown

// North barracks hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: sc(46), x1: sc(50), z0: sc(14), z1: sc(17), topY: CHIMNEY_TOP + 3 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'drill_hall_iron_door';
const SPARRING_DUMMY_NODE = 'drill_sparring_dummy';
const RIDGE_VANE_NODE = 'drill_ridge_banner_vane';

const DOOR_W_CELLS = sc(25); // 32
const DOOR_H_CELLS = sc(33); // 42
const WEST_DOOR_W = sc(19); // 24
const WEST_DOOR_H = sc(29); // 37

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'north_barracks_hearth',
  roomId: 'ground_sparring_drill_hall_1f',
  positionMeters: Object.freeze([toLocalX(sc(48)), toLocalY(sc(6)), toLocalZ(sc(20))]),
  flueExitMeters: Object.freeze([toLocalX(sc(48)), toLocalY(FLUE.topY), toLocalZ(sc(15.5))]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '佣兵操练武馆大厅',
  nameEn: 'Frontier Mercenary Drill Hall',
  lore: '矗立于边疆公会演武区的厚重灰岩木构佣兵武馆，门前双座角堡与火盆拱卫巨剑盾徽高门，一层设切磋沙盘、兵器架与稻草木桩靶，二层为教官观操回廊与军械库阁楼，顶覆陡坡深灰石板屋顶。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_mercenary_drill_hall',
  polityId: 'kingdom_morningstar',
  massingTopology: 'bastion_hall',
  defaultConditionGrade: 'frontier_garrison',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'buildings_civic',
    'adventurer_guild',
    'mercenary_drill_hall',
    'armory',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_drill_hall_grand_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_drill_yard_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: sc(63),
      widthCells: WEST_DOOR_W,
      heightCells: WEST_DOOR_H,
      clearWidthM: +(WEST_DOOR_W * VS).toFixed(4),
      clearHeightM: +(WEST_DOOR_H * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_drill_stair_1f_to_2f',
      fromRoom: 'ground_sparring_drill_hall_1f',
      toRoom: 'upper_instructor_gallery_armory_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_barracks_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(sc(6)), z: toLocalZ(sc(15.5)) }),
    outlet: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(FLUE.topY), z: toLocalZ(sc(15.5)) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_sparring_drill_hall_1f',
      name: '一层佣兵演武操练沙盘大厅与兵器架',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_instructor_gallery_armory_2f',
      name: '二层教官观操回廊与军械库阁楼',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'drill_hall_iron_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(65)), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'drill_sparring_dummy',
    node: SPARRING_DUMMY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(50)), toLocalY(sc(14)), toLocalZ(sc(56))]),
    amplitudeRad: 0.45,
    speedRadPerSec: 2.4,
  }),
  Object.freeze({
    id: 'drill_ridge_banner_vane',
    node: RIDGE_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 4), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.42,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'guild_mercenary_drill_hall',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'mercenary_armory_racks',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_drill_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sparring_target',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(sc(56)), y: FLOOR1_M, z: toLocalZ(sc(56)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR1_M, z: toLocalZ(sc(56)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(56)), y: FLOOR1_M, z: toLocalZ(sc(56)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(68)), y: FLOOR1_M, z: toLocalZ(sc(60)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_instructor_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(68)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(78)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(80)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_ground_weapon_racks',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(84)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_armory_chests',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR2_M, z: toLocalZ(sc(64)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR2_M, z: toLocalZ(sc(68)) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_drill_hall_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_drill_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sparring_target_post',
      kind: 'control',
      node: SPARRING_DUMMY_NODE,
      socket: 'sock_sparring_target',
      at: Object.freeze([toLocalX(sc(50)), toLocalY(sc(16)), toLocalZ(sc(56))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drill_instructor_station',
      kind: 'station',
      domain: 'combat_drill',
      socket: 'sock_instructor_station',
      at: Object.freeze([toLocalX(sc(66)), toLocalY(FLOOR2 + 13), toLocalZ(sc(64))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_weapon_racks',
      kind: 'storage',
      socket: 'sock_ground_weapon_racks',
      accepts: Object.freeze(['practice_sword', 'buckler_shield', 'halberd_pole', 'training_bow']),
      slots: 12,
      at: Object.freeze([toLocalX(sc(26)), toLocalY(FLOOR1 + 13), toLocalZ(sc(84))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_armory_chests',
      kind: 'storage',
      socket: 'sock_upper_armory_chests',
      accepts: Object.freeze(['mail_hauberk', 'steel_helm', 'bounty_contract', 'whetstone_kit']),
      slots: 12,
      at: Object.freeze([toLocalX(sc(28)), toLocalY(FLOOR2 + 10), toLocalZ(sc(64))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function makePalette() {
  return {
    plinthDark: paint('ashlar', 0x454a50),
    stoneA: paint('ashlar', 0x6c737b),
    quoinLight: paint('ashlar', 0x99a0a8),
    flagstone: paint('ashlar', 0x656b72),
    sparringSand: paint('thatch', 0xc9b385),
    strawGold: paint('thatch', 0xd4b668),
    plasterWarm: paint('plaster', 0xe3dac7),
    plasterShade: paint('plaster', 0xcfc5b0),
    timberDark: paint('timber', 0x3f2a1c),
    timberMid: paint('timber', 0x63432b),
    plankOak: paint('timber', 0x855e3c),
    slateDark: paint('tile', 0x333c47),
    slateRib: paint('tile', 0x262d36),
    slateRidge: paint('tile', 0x46515e),
    steelBright: paint('metal', 0x9fa8b3),
    ironDark: paint('metal', 0x2a2f36),
    brassWarm: paint('metal', 0xc99c3e),
    bannerCrimson: 0x8f2424,
    bannerSteel: 0x2a4569,
    windowWarm: 0xffd47e,
    lanternWarm: 0xffe296,
    brazierEmber: 0xff6b22,
    // Greedy-meshable interior cores
    intStone: 0x666d74,
    intPlaster: 0xded5c2,
    intSlate: 0x28303a,
    intOak: 0x7d5837,
  };
}

function buildDrillHallShellAndRoof(g, P) {
  const WT = 5;

  // Continuous grounded grey-limestone parade yard & hall plinth
  g.box(A - 8, 0, C - 8, B + 5, 1, D_WALL + 18, P.plinthDark);
  g.box(A - 8, 2, C - 8, B + 5, FLOOR1 - 1, D_WALL + 18, P.flagstone);
  // 1F Central Sparring Sandpit Floor
  g.box(sc(58), FLOOR1 - 1, sc(44), sc(98), FLOOR1 - 1, sc(82), P.sparringSand);

  // Twin Grounded Iron Drill-Yard Fire Braziers flanking South entrance
  for (const bx of [sc(52), sc(102)]) {
    g.box(bx - 3, FLOOR1, D_WALL + 8, bx + 3, sc(6), D_WALL + 13, P.stoneA);
    g.box(bx - 4, sc(7), D_WALL + 7, bx + 4, sc(9), D_WALL + 14, P.ironDark, MAT_METAL);
    g.box(bx - 3, sc(10), D_WALL + 8, bx + 3, sc(11), D_WALL + 13, P.brazierEmber, MAT_LAMP);
  }
  // Exterior Drill-Yard Straw Dummy & Weapon Rack on SE apron
  g.box(sc(114), FLOOR1, D_WALL + 5, sc(116), sc(17), D_WALL + 8, P.timberDark);
  g.box(sc(112), sc(11), D_WALL + 4, sc(118), sc(16), D_WALL + 9, P.strawGold);
  g.box(sc(122), FLOOR1, D_WALL + 4, sc(132), sc(14), D_WALL + 9, P.timberMid);

  // 1F Heavy Fortress Stone Outer Walls (outer 2 painted, inner 3 solid core)
  g.box(A, FLOOR1, C, B, FLOOR2, C + 1, P.stoneA);
  g.box(A, FLOOR1, C + 2, B, FLOOR2, C + WT - 1, P.intStone);
  g.box(A, FLOOR1, D_WALL - 1, B, FLOOR2, D_WALL, P.stoneA);
  g.box(A, FLOOR1, D_WALL - WT + 1, B, FLOOR2, D_WALL - 2, P.intStone);
  g.box(A, FLOOR1, C, A + 1, FLOOR2, D_WALL, P.stoneA);
  g.box(A + 2, FLOOR1, C, A + WT - 1, FLOOR2, D_WALL, P.intStone);
  g.box(B - 1, FLOOR1, C, B, FLOOR2, D_WALL, P.stoneA);
  g.box(B - WT + 1, FLOOR1, C, B - 2, FLOOR2, D_WALL, P.intStone);

  // Twin Front Square Corner Bastions with corbeled parapet caps
  for (const [bx0, bx1] of [[sc(16), sc(28)], [sc(126), sc(138)]]) {
    g.box(bx0, FLOOR1, D_WALL - 5, bx1, FLOOR2 + 8, D_WALL + 5, P.stoneA);
    g.box(bx0 - 2, FLOOR2 + 6, D_WALL - 6, bx1 + 2, FLOOR2 + 9, D_WALL + 6, P.quoinLight);
    // Battlement merlons on bastion corners
    g.box(bx0 - 2, FLOOR2 + 10, D_WALL + 3, bx0 + 2, FLOOR2 + 12, D_WALL + 6, P.quoinLight);
    g.box(bx1 - 2, FLOOR2 + 10, D_WALL + 3, bx1 + 2, FLOOR2 + 12, D_WALL + 6, P.quoinLight);
  }

  // 2F Jettied Heavy-Timber & Warm-Plaster Instructor Review Gallery
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 1, P.plasterWarm);
  g.box(A, FLOOR2 + 1, C + 2, B, PLATE, C + WT - 1, P.intPlaster);
  g.box(A, FLOOR2 + 1, D_WALL - 1, B, PLATE, D_WALL, P.plasterWarm);
  g.box(A, FLOOR2 + 1, D_WALL - WT + 1, B, PLATE, D_WALL - 2, P.intPlaster);
  g.box(A, FLOOR2 + 1, C, A + 1, PLATE, D_WALL, P.plasterWarm);
  g.box(A + 2, FLOOR2 + 1, C, A + WT - 1, PLATE, D_WALL, P.intPlaster);
  g.box(B - 1, FLOOR2 + 1, C, B, PLATE, D_WALL, P.plasterWarm);
  g.box(B - WT + 1, FLOOR2 + 1, C, B - 2, PLATE, D_WALL, P.intPlaster);

  // ArchitecturalRelief: WallFrames & Stepped Fortress Limestone Piers
  const southFrame = wallFrame(g, 'front', D_WALL);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  for (const bx of [sc(58), sc(96)]) {
    steppedPier(southFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDark });
  }
  for (const bx of [A + 4, sc(68), sc(118), B - 4]) {
    steppedPier(northFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDark });
  }
  for (const bz of [C + 4, sc(46), sc(84), D_WALL - 4]) {
    steppedPier(westFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDark });
    steppedPier(eastFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDark });
  }

  // Heavy dark-oak timber belt courses & structural posts
  for (const by of [FLOOR2 - 2, PLATE - 3]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, P.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, P.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, P.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, P.timberDark);
  }
  for (let tx = A + 20; tx <= B - 20; tx += 23) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, P.timberDark);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, P.timberDark);
  }
  for (let tz = C + 20; tz <= D_WALL - 20; tz += 23) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, P.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, P.timberDark);
  }

  // Sculpted Greatsword-and-Shield Martial Emblem above South Portal
  g.box(MID_X - 6, sc(40), D_WALL, MID_X + 6, sc(46), D_WALL + 2, P.bannerCrimson);
  g.box(MID_X - 1, sc(38), D_WALL + 2, MID_X + 1, sc(49), D_WALL + 3, P.steelBright, MAT_METAL);
  g.box(MID_X - 5, sc(46), D_WALL + 2, MID_X + 5, sc(47), D_WALL + 3, P.brassWarm, MAT_METAL);

  // North Barracks Stone Hearth & Corbeled Hollow Vertical Chimney
  const chX0 = sc(42), chX1 = sc(54), chZ0 = sc(12), chZ1 = sc(21);
  g.box(chX0, 0, chZ0, chX1, sc(44), chZ1, P.stoneA);
  g.box(chX0 + 1, sc(44) + 1, chZ0, chX1 - 1, CHIMNEY_TOP - 4, chZ1 - 1, P.stoneA);
  g.box(chX0, CHIMNEY_TOP - 4, chZ0 - 1, chX1, CHIMNEY_TOP - 2, chZ1, P.quoinLight);
  g.box(chX0 - 1, CHIMNEY_TOP - 2, chZ0 - 2, chX1 + 1, CHIMNEY_TOP, chZ1 + 1, P.quoinLight);
  g.clearBox(sc(44), FLOOR1, sc(15), sc(52), sc(18), sc(22));
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(sc(45), FLOOR1, sc(16), sc(51), sc(6), sc(20), P.ironDark, MAT_METAL);
  g.box(sc(46), sc(6), sc(16), sc(50), sc(8), sc(19), P.brazierEmber, MAT_LAMP);

  // Steep Dark-Slate Gable Roof with Rafter Tails & Raised Slate Ribs
  for (let rx = A - 2; rx <= B + 2; rx += 10) {
    g.box(rx, PLATE - 2, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 4, P.timberDark);
    g.box(rx, PLATE - 2, C - 4, rx + 1, PLATE - 1, C - 1, P.timberDark);
  }
  for (let y = PLATE + 1; y <= RIDGE_Y; y += 1) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 4, y, z1, P.plasterShade);
      g.box(B - 4, y, z0, B, y, z1, P.plasterShade);
    }
  }
  const ov = 4;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz += 1) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) {
      g.box(A - ov, yBot, zN, B + ov, yBot + 1, zN, P.intSlate);
      g.box(A - ov, yBot + 2, zN, B + ov, yBot + 2, zN, P.slateDark);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          g.box(tx, yBot + 3, zN, tx, yBot + 3, zN, P.slateRib);
        }
      }
    }
    if (zS <= D_WALL + ov) {
      g.box(A - ov, yBot, zS, B + ov, yBot + 1, zS, P.intSlate);
      g.box(A - ov, yBot + 2, zS, B + ov, yBot + 2, zS, P.slateDark);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          g.box(tx, yBot + 3, zS, tx, yBot + 3, zS, P.slateRib);
        }
      }
    }
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 2, B + ov, RIDGE_Y + 4, MID_Z + 2, P.slateRidge);

  // Re-clear North chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

function buildPortalsFloorAndStair(g, P) {
  const southFrame = wallFrame(g, 'front', D_WALL);
  const westFrame = wallFrame(g, 'left', A);

  // Carve South Grand Drill Hall Portal with `archRing`
  const sRad = Math.floor(DOOR_W_CELLS / 2); // 16
  const sSpring = FLOOR1 + DOOR_H_CELLS - sRad; // 29
  g.box(MID_X - sRad - 3, FLOOR1, D_WALL - 3, MID_X - sRad - 1, sSpring + 2, D_WALL + 2, P.quoinLight);
  g.box(MID_X + sRad + 1, FLOOR1, D_WALL - 3, MID_X + sRad + 3, sSpring + 2, D_WALL + 2, P.quoinLight);
  archRing(southFrame, {
    center: MID_X,
    spring: sSpring,
    radius: sRad,
    thickness: 4,
    depth: 4,
    stone: P.quoinLight,
    joint: P.plinthDark,
    key: P.brassWarm,
  });
  g.clearBox(MID_X - sRad, FLOOR1, D_WALL - 6, MID_X + sRad, sSpring, D_WALL + 6);
  for (let u = -sRad + 1; u <= sRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(sRad * sRad - u * u));
    if (ah > 0) g.clearBox(MID_X + u, sSpring, D_WALL - 6, MID_X + u, sSpring + ah, D_WALL + 6);
  }

  // Carve West Drill-Yard Side Door with `archRing`
  const wCenter = sc(63);
  const wRad = Math.floor(WEST_DOOR_W / 2); // 12
  const wSpring = FLOOR1 + WEST_DOOR_H - wRad; // 28
  g.box(A - 2, FLOOR1, wCenter - wRad - 3, A + 4, wSpring + 2, wCenter - wRad - 1, P.quoinLight);
  g.box(A - 2, FLOOR1, wCenter + wRad + 1, A + 4, wSpring + 2, wCenter + wRad + 3, P.quoinLight);
  archRing(westFrame, {
    center: wCenter,
    spring: wSpring,
    radius: wRad,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.plinthDark,
    key: P.timberDark,
  });
  g.clearBox(A - 6, FLOOR1, wCenter - wRad, A + 6, wSpring, wCenter + wRad);
  for (let u = -wRad + 1; u <= wRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(wRad * wRad - u * u));
    if (ah > 0) g.clearBox(A - 6, wSpring, wCenter + u, A + 6, wSpring + ah, wCenter + u);
  }

  // 2F Instructor Gallery & Armory Floor Slab
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, P.intOak);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2, D_WALL - 5, P.plankOak);

  // Continuous 1:2 Walkable L-Shaped Oak Staircase (FLOOR1 = 3 -> FLOOR2 = 52, 49 steps)
  const ST_X1 = B - 5; // 169
  const ST_X0 = ST_X1 - 17; // 152 (18 voxels = 1.125m wide)
  const ST_Z0 = C + 5; // 28
  const ST_Z1 = ST_Z0 + 17; // 45
  const F1A_STEPS = 24; // topY = 4..27
  const F1B_STEPS = 25; // topY = 28..52
  const F1A_START_Z = ST_Z1 + 1 + F1A_STEPS * 2; // 94
  const F1B_END_X = ST_X0 - F1B_STEPS * 2; // 102

  g.clearBox(ST_X0 - 1, FLOOR2 - 4, ST_Z0, ST_X1, FLOOR2 + 44, F1A_START_Z + 1);
  g.clearBox(F1B_END_X + 2, FLOOR2 - 4, ST_Z0, ST_X0, FLOOR2 + 44, ST_Z1 + 1);

  for (let i = 0; i < F1A_STEPS; i += 1) {
    const topY = FLOOR1 + 1 + i;
    const z1 = F1A_START_Z - i * 2;
    const z0 = z1 - 1;
    g.box(ST_X0, Math.max(FLOOR1, topY - 3), z0, ST_X1, topY - 1, z1, P.intOak);
    g.box(ST_X0, topY, z0, ST_X1, topY, z1, P.plankOak);
  }
  g.box(ST_X0, FLOOR1, ST_Z1 + 2, ST_X0 + 1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.timberDark);
  g.box(ST_X1 - 1, FLOOR1, ST_Z1 + 2, ST_X1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.timberDark);

  const MID_Y = FLOOR1 + F1A_STEPS;
  g.box(ST_X0, MID_Y - 2, ST_Z0, ST_X1, MID_Y, ST_Z1, P.plankOak);
  g.box(ST_X0, FLOOR1, ST_Z0, ST_X0 + 2, MID_Y - 1, ST_Z0 + 2, P.timberDark);
  g.box(ST_X0, FLOOR1, ST_Z1 - 2, ST_X0 + 2, MID_Y - 1, ST_Z1, P.timberDark);
  g.box(ST_X1 - 2, FLOOR1, ST_Z0, ST_X1, MID_Y - 1, ST_Z0 + 2, P.timberDark);

  for (let j = 0; j < F1B_STEPS; j += 1) {
    const topY = MID_Y + 1 + j;
    const x1 = ST_X0 - 1 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(FLOOR1, topY - 3), ST_Z0, x1, topY - 1, ST_Z1, P.intOak);
    g.box(x0, topY, ST_Z0, x1, topY, ST_Z1, P.plankOak);
  }
  g.box(ST_X0 - 26, FLOOR1, ST_Z0, ST_X0 - 24, MID_Y + 12, ST_Z0 + 2, P.timberDark);
  g.box(ST_X0 - 26, FLOOR1, ST_Z1 - 2, ST_X0 - 24, MID_Y + 12, ST_Z1, P.timberDark);
  g.box(F1B_END_X, FLOOR1, ST_Z0, F1B_END_X + 2, FLOOR2 - 1, ST_Z0 + 2, P.timberDark);
  g.box(F1B_END_X, FLOOR1, ST_Z1 - 2, F1B_END_X + 2, FLOOR2 - 1, ST_Z1, P.timberDark);

  // 2F stairwell oak guardrail
  g.box(ST_X0 - 3, FLOOR2 + 1, ST_Z1 + 2, ST_X0 - 2, FLOOR2 + 13, F1A_START_Z + 1, P.timberMid);
  g.box(F1B_END_X + 2, FLOOR2 + 1, ST_Z1 + 2, ST_X0 - 3, FLOOR2 + 13, ST_Z1 + 3, P.timberMid);
}

function buildDrillPropsLightingAndKinetics(g, P, panesRaw, clothRaw) {
  // 1F Grounded Sparring Dummy Post supporting kinetic dummy arm
  g.box(sc(48), FLOOR1, sc(54), sc(52), sc(5), sc(58), P.timberDark);
  g.box(sc(49), sc(6), sc(55), sc(51), sc(13), sc(57), P.timberMid);

  // 1F West Weapon & Shield Racks
  g.box(sc(22), FLOOR1, sc(76), sc(30), sc(18), sc(94), P.timberDark);
  g.box(sc(24), sc(6), sc(78), sc(28), sc(16), sc(80), P.steelBright, MAT_METAL);
  g.box(sc(24), sc(6), sc(84), sc(28), sc(16), sc(86), P.steelBright, MAT_METAL);
  g.box(sc(24), sc(6), sc(90), sc(28), sc(16), sc(92), P.brassWarm, MAT_METAL);

  // 2F Instructor War-Council Tactics Table & Armory Chests
  g.box(sc(56), FLOOR2 + 1, sc(58), sc(78), FLOOR2 + 12, sc(70), P.timberDark);
  g.box(sc(55), FLOOR2 + 12, sc(57), sc(79), FLOOR2 + 14, sc(71), P.plankOak);
  g.box(sc(66), FLOOR2 + 15, sc(63), sc(67), FLOOR2 + 17, sc(64), P.lanternWarm, MAT_LAMP);
  g.box(sc(22), FLOOR2 + 1, sc(54), sc(32), FLOOR2 + 12, sc(74), P.ironDark, MAT_METAL);
  g.box(sc(22), FLOOR2 + 12, sc(54), sc(32), FLOOR2 + 14, sc(74), P.brassWarm, MAT_METAL);

  // Nocturnal Wall Lanterns
  for (const [lx, ly, lz] of [
    [sc(60), sc(22), D_WALL + 2],
    [sc(94), sc(22), D_WALL + 2],
    [sc(60), FLOOR2 + 23, D_WALL - 5],
    [sc(94), FLOOR2 + 23, D_WALL - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, P.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, P.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  g.box(sc(63), FLOOR1, D_WALL - 20, sc(65), sc(34), D_WALL - 5, P.plankOak, FRONT_DOOR_NODE);
  g.box(sc(48), sc(14), sc(54), sc(52), sc(19), sc(58), P.strawGold, SPARRING_DUMMY_NODE);
  g.box(sc(45), sc(16), sc(55), sc(55), sc(17), sc(57), P.timberDark, SPARRING_DUMMY_NODE);
  g.box(MID_X, RIDGE_Y + 4, MID_Z, MID_X + 1, RIDGE_Y + 14, MID_Z + 1, P.steelBright, RIDGE_VANE_NODE);
  g.box(MID_X - 5, RIDGE_Y + 10, MID_Z, MID_X + 6, RIDGE_Y + 11, MID_Z + 1, P.brassWarm, RIDGE_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    const hw = 6;
    g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1, zWall + 4);
    g.box(cx - hw - 2, y0 - 2, zWall - 2, cx + hw + 2, y0 - 1, zWall + 3, P.quoinLight);
    g.box(cx - hw - 2, y1 + 1, zWall - 2, cx + hw + 2, y1 + 3, zWall + 3, P.timberDark);
    g.box(cx - hw - 2, y0, zWall - 2, cx - hw - 1, y1, zWall + 2, P.timberDark);
    g.box(cx + hw + 1, y0, zWall - 2, cx + hw + 2, y1, zWall + 2, P.timberDark);
    g.box(cx, y0, zWall, cx, y1, zWall, P.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: P.windowWarm,
        emissive: 0.52,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    const hw = 6;
    g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1, cz + hw);
    g.box(xWall - 2, y0 - 2, cz - hw - 2, xWall + 3, y0 - 1, cz + hw + 2, P.quoinLight);
    g.box(xWall - 2, y1 + 1, cz - hw - 2, xWall + 3, y1 + 3, cz + hw + 2, P.timberDark);
    g.box(xWall - 2, y0, cz - hw - 2, xWall + 2, y1, cz - hw - 1, P.timberDark);
    g.box(xWall - 2, y0, cz + hw + 1, xWall + 2, y1, cz + hw + 2, P.timberDark);
    g.box(xWall, y0, cz, xWall, y1, cz, P.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: P.windowWarm,
        emissive: 0.48,
      })
    );
  };

  // 14 High Clerestory & Gallery Windows
  addNSWin(sc(44), sc(16), sc(28), D_WALL - 1, 1);
  addNSWin(sc(110), sc(16), sc(28), D_WALL - 1, 1);
  addNSWin(sc(44), sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(MID_X, sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(sc(110), sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(sc(98), sc(16), sc(28), C + 1, -1);
  addNSWin(MID_X, sc(54), sc(66), C + 1, -1);
  addNSWin(sc(112), sc(54), sc(66), C + 1, -1);
  addEWWin(B - 1, sc(16), sc(28), sc(46), 1);
  addEWWin(B - 1, sc(16), sc(28), sc(76), 1);
  addEWWin(B - 1, sc(54), sc(66), sc(46), 1);
  addEWWin(B - 1, sc(54), sc(66), sc(76), 1);
  addEWWin(A + 1, sc(54), sc(66), sc(42), -1);
  addEWWin(A + 1, sc(54), sc(66), sc(82), -1);

  // 6 Crimson & Steel-Blue Mercenary Company War Banners
  for (const [bx, by, bz, ry, tint, phase] of [
    [sc(22), sc(44), D_WALL + 6, 0, P.bannerCrimson, 0.4],
    [sc(132), sc(44), D_WALL + 6, 0, P.bannerSteel, 1.2],
    [sc(58), sc(66), D_WALL + 3, 0, P.bannerSteel, 2.0],
    [sc(96), sc(66), D_WALL + 3, 0, P.bannerCrimson, 2.8],
    [A - 3, sc(66), MID_Z, -Math.PI * 0.5, P.bannerCrimson, 3.5],
    [B + 3, sc(66), MID_Z, Math.PI * 0.5, P.bannerSteel, 4.2],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.48, 1.44]),
        rotation: Object.freeze([0, ry, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.9,
        phase,
      })
    );
  }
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
  const targets = new Set([FRONT_DOOR_NODE, SPARRING_DUMMY_NODE, RIDGE_VANE_NODE]);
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
  const P = makePalette();
  const panesRaw = [];
  const clothRaw = [];

  buildDrillHallShellAndRoof(g, P);
  buildPortalsFloorAndStair(g, P);
  buildDrillPropsLightingAndKinetics(g, P, panesRaw, clothRaw);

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
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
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

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,9.75,8.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.299,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.972,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.299,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.972,"z":0,"hx":2.1155,"hz":3.275,"floorY":0,"ceiling":3.72},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.1355,"z":-1.5165,"hx":1.952,"hz":1.7585,"floorY":0,"ceiling":3.72},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.1355,"z":1.7785,"hx":1.952,"hz":1.4965,"floorY":0,"ceiling":3.72},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.972,"z":0,"hx":2.1155,"hz":3.275,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.1355,"z":0,"hx":1.952,"hz":3.275,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7027,0,-1.5165],[0.9643,0,-1.5165]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.1355,0,-0.4614],[2.1355,0,0.8806]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7027,3.9,0],[0.9643,3.9,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.972,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.1355,0,-1.5165]},{"id":"target_f0_goods_vault","kind":"room","at":[2.1355,0,1.7785]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.972,3.9,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.1355,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.299,"z":0,"hx":1.7885,"hz":3.275,"floorY":0,"ceiling":3.72},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.8085,"z":-1.7785,"hx":2.279,"hz":1.4965,"floorY":0,"ceiling":3.72},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.8085,"z":1.5165,"hx":2.279,"hz":1.7585,"floorY":0,"ceiling":3.72},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.299,"z":0,"hx":1.7885,"hz":3.275,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.8085,"z":0,"hx":2.279,"hz":3.275,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.2259,0,-1.7785],[0.4411,0,-1.7785]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.8085,0,-0.8806],[1.8085,0,0.4614]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.2259,3.9,0],[0.4411,3.9,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.299,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.8085,0,-1.7785]},{"id":"target_f0_goods_vault","kind":"room","at":[1.8085,0,1.5165]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.299,3.9,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.8085,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.0234},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1234},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.0234},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1566,"y":0,"z":-0.041},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1566,"y":0,"z":-0.791},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1566,"y":0,"z":-0.041},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1566,"y":0,"z":1.2246},"yaw":3.1416},"contactLocal":{"position":{"x":1.1566,"y":0,"z":0.4746},"yaw":3.1416},"exitLocal":{"position":{"x":1.1566,"y":0,"z":1.2246},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1566,"y":0,"z":-0.2492},"yaw":3.1416},"contactLocal":{"position":{"x":1.1566,"y":0,"z":-0.9492},"yaw":3.1416},"exitLocal":{"position":{"x":1.1566,"y":0,"z":-0.2492},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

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

