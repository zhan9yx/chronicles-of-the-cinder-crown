/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_mercenary_drill_hall.js
 * Phase 3 Wave P3B25 Seat 3 Dedicated Architecture Module:
 * `c6_guild_mercenary_drill_hall` (Frontier Mercenary Drill Hall / 佣兵操练武馆大厅)
 *
 * Frontier Mercenary Drill Hall Architecture:
 *  1. Preserves the signature heavy grey-limestone fortress plinth and twin front corner
 *     bastions, tall timber-framed drill hall with sculpted greatsword-and-shield gable emblem,
 *     sparring sandpit floor, weapon racks and straw-stuffed training dummies, 2F instructor
 *     review gallery and armory loft, steep dark-slate gable roof, north hollow-flue stone
 *     hearth chimney, and crimson/steel-blue mercenary company banners.
 *  2. Fixes `levels_disconnected`: carves unobstructed South grand arched drill hall portal and
 *     West drill-yard side door via `g.clearBox` (zero glass in passage), and builds a continuous
 *     1:2 walkable two-flight L-shaped solid oak staircase with flush stairwell top edge linking
 *     1F Sparring & Drill Floor (`+0.16m`) to 2F Instructor Gallery & Armory (`+3.28m`) with
 *     >= 2.0m headroom throughout.
 *  3. Nocturnal grounded iron drill-yard fire braziers, wall lanterns, hearth embers
 *     (`emissive_lamp`), 14 warm-lit high `glassPanes`, 6 mercenary war banners (`clothParts`,
 *     strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile` (`kind` + exact
 *     `slots` sum = 24), and full top-level static exports passing `readAtomicSpec(entry)`
 *     without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_mercenary_drill_hall';

const VS = 0.08;
const W = 154;
const H = 126;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Drill Hall Footprint (x = 18..136, z = 18..104)
const A = 18;
const B = 136;
const C = 18;
const D_WALL = 104;
const MID_X = 77;
const MID_Z = 61;

const FLOOR1 = 2; // +0.16m 1F sparring & drill hall floor
const FLOOR2 = 41; // +3.28m 2F instructor review gallery & armory loft
const PLATE = 80; // +6.40m steep slate roof eaves plate
const RIDGE_Y = 108; // +8.64m slate gable ridge
const CHIMNEY_TOP = 120; // +9.60m north barracks hearth chimney crown

// North barracks hearth hollow vertical smoke flue (clear of East-North staircase x = 79..132)
const FLUE = Object.freeze({ x0: 46, x1: 50, z0: 14, z1: 17, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'drill_hall_iron_door';
const SPARRING_DUMMY_NODE = 'drill_sparring_dummy';
const RIDGE_VANE_NODE = 'drill_ridge_banner_vane';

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
  positionMeters: Object.freeze([toLocalX(48), toLocalY(6), toLocalZ(20)]),
  flueExitMeters: Object.freeze([toLocalX(48), toLocalY(FLUE.topY), toLocalZ(15.5)]),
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
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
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
    width: +(25 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_drill_hall_grand_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_drill_yard_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 63,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_drill_stair_1f_to_2f',
      fromRoom: 'ground_sparring_drill_hall_1f',
      toRoom: 'upper_instructor_gallery_armory_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_barracks_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(48), y: toLocalY(6), z: toLocalZ(15.5) }),
    outlet: Object.freeze({ x: toLocalX(48), y: toLocalY(FLUE.topY), z: toLocalZ(15.5) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_sparring_drill_hall_1f',
      name: '一层佣兵演武操练沙盘大厅与兵器架',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_instructor_gallery_armory_2f',
      name: '二层教官观操回廊与军械库阁楼',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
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
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'drill_sparring_dummy',
    node: SPARRING_DUMMY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(50), toLocalY(14), toLocalZ(56)]),
    amplitudeRad: 0.45,
    speedRadPerSec: 2.4,
  }),
  Object.freeze({
    id: 'drill_ridge_banner_vane',
    node: RIDGE_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sparring_target',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(56) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: FLOOR1_M, z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: FLOOR1_M, z: toLocalZ(60) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_instructor_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(66), y: FLOOR2_M, z: toLocalZ(68) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: FLOOR2_M, z: toLocalZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: FLOOR2_M, z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: FLOOR2_M, z: toLocalZ(80) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_ground_weapon_racks',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(84) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(84) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_armory_chests',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(34), y: FLOOR2_M, z: toLocalZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR2_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: FLOOR2_M, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(68) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sparring_target_post',
      kind: 'control',
      node: SPARRING_DUMMY_NODE,
      socket: 'sock_sparring_target',
      at: Object.freeze([toLocalX(50), toLocalY(16), toLocalZ(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drill_instructor_station',
      kind: 'station',
      domain: 'combat_drill',
      socket: 'sock_instructor_station',
      at: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 10), toLocalZ(64)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_weapon_racks',
      kind: 'storage',
      socket: 'sock_ground_weapon_racks',
      accepts: Object.freeze(['practice_sword', 'buckler_shield', 'halberd_pole', 'training_bow']),
      slots: 12,
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 10), toLocalZ(84)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_armory_chests',
      kind: 'storage',
      socket: 'sock_upper_armory_chests',
      accepts: Object.freeze(['mail_hauberk', 'steel_helm', 'bounty_contract', 'whetstone_kit']),
      slots: 12,
      at: Object.freeze([toLocalX(28), toLocalY(FLOOR2 + 8), toLocalZ(64)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Fortress Limestone, Dark Oak Timber, Slate Roof, Sparring Sand, Straw Target & Martial Crimson Palette
const PAL = Object.freeze({
  plinthDark: 0x454a50,
  stoneA: 0x676e75,
  stoneB: 0x7a818a,
  quoinLight: 0x99a0a8,
  flagstoneA: 0x6d737a,
  flagstoneB: 0x595f66,
  sparringSand: 0xc9b385,
  strawGold: 0xd4b668,
  plasterWarm: 0xe3dac7,
  plasterShade: 0xcfc5b0,
  timberDark: 0x3f2a1c,
  timberMid: 0x63432b,
  plankOak: 0x855e3c,
  slateDark: 0x333c47,
  slateAlt: 0x29313b,
  slateRidge: 0x46515e,
  steelBright: 0x9fa8b3,
  ironDark: 0x2a2f36,
  brassWarm: 0xc99c3e,
  bannerCrimson: 0x8f2424,
  bannerSteel: 0x2a4569,
  windowWarm: 0xffd47e,
  lanternWarm: 0xffe296,
  brazierEmber: 0xff6b22,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function fortressStone(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneA;
  if (h === 1) return PAL.stoneB;
  return PAL.quoinLight;
}

function flagstoneFloor(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
}

function slateTile(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateDark : PAL.slateAlt;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Grounded Fortress Limestone Plinth, Parade Yard Braziers, Bastions, Timber Hall & Slate Roof.
 */
function buildDrillHallShellAndRoof(g) {
  // Continuous grounded grey-limestone parade yard & hall plinth (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 6, 0, C - 6, B + 4, 1, D_WALL + 14, PAL.plinthDark);
  g.box(A - 6, 2, C - 6, B + 4, 2, D_WALL + 14, flagstoneFloor);
  // 1F Central Sparring Sandpit Floor (`x = 58..98`, `z = 44..82`, flat at `y = 2` for full walkability)
  g.box(58, 2, 44, 98, 2, 82, PAL.sparringSand);

  // Twin Grounded Iron Drill-Yard Fire Braziers flanking South entrance (`x = 52` & `x = 102`, `z = D_WALL + 8`)
  for (const bx of [52, 102]) {
    g.box(bx - 2, 3, D_WALL + 6, bx + 2, 6, D_WALL + 10, PAL.stoneA);
    g.box(bx - 3, 7, D_WALL + 5, bx + 3, 9, D_WALL + 11, PAL.ironDark, MAT_METAL);
    g.box(bx - 2, 10, D_WALL + 6, bx + 2, 11, D_WALL + 10, PAL.brazierEmber, MAT_LAMP);
  }
  // Exterior Drill-Yard Straw Dummy & Weapon Rack on SE apron (clear of portal x = 65..89)
  g.box(114, 3, D_WALL + 4, 116, 17, D_WALL + 6, PAL.timberDark);
  g.box(112, 11, D_WALL + 3, 118, 16, D_WALL + 7, PAL.strawGold);
  g.box(122, 3, D_WALL + 3, 132, 14, D_WALL + 7, PAL.timberMid);

  // 1F Heavy Fortress Stone Outer Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, fortressStone);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, fortressStone);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, fortressStone);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, fortressStone);

  // Twin Front Square Corner Bastions (`x = 16..28` & `x = 126..138`, `z = D_WALL - 4..D_WALL + 4`)
  g.box(16, 3, D_WALL - 4, 28, FLOOR2 + 6, D_WALL + 4, fortressStone);
  g.box(126, 3, D_WALL - 4, 138, FLOOR2 + 6, D_WALL + 4, fortressStone);
  g.box(15, FLOOR2 + 5, D_WALL - 5, 29, FLOOR2 + 7, D_WALL + 5, PAL.quoinLight);
  g.box(125, FLOOR2 + 5, D_WALL - 5, 139, FLOOR2 + 7, D_WALL + 5, PAL.quoinLight);

  // 2F Jettied Heavy-Timber & Warm-Plaster Instructor Review Gallery (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.plasterWarm);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.plasterWarm);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.plasterWarm);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.plasterWarm);

  // Heavy dark-oak timber belt courses & structural posts
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
  }
  for (let tx = A + 16; tx <= B - 16; tx += 18) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.timberDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 18) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // Sculpted Greatsword-and-Shield Martial Emblem above South Portal (`y = 38..48`, `z = D_WALL..D_WALL + 2`)
  g.box(MID_X - 5, 40, D_WALL, MID_X + 5, 46, D_WALL + 1, PAL.bannerCrimson);
  g.box(MID_X - 1, 38, D_WALL + 1, MID_X + 1, 49, D_WALL + 2, PAL.steelBright, MAT_METAL);
  g.box(MID_X - 4, 46, D_WALL + 1, MID_X + 4, 47, D_WALL + 2, PAL.brassWarm, MAT_METAL);

  // North Barracks Stone Hearth & Hollow Vertical Chimney (`x = 42..54`, `z = 12..21`)
  g.box(42, 0, 12, 54, 44, 21, fortressStone);
  g.box(43, 45, 12, 53, CHIMNEY_TOP, 20, fortressStone);
  g.box(42, CHIMNEY_TOP - 2, 11, 54, CHIMNEY_TOP, 21, PAL.quoinLight);
  g.clearBox(44, 3, 15, 52, 18, 22);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(45, 3, 16, 51, 6, 20, PAL.ironDark, MAT_METAL);
  g.box(46, 6, 16, 50, 8, 19, PAL.brazierEmber, MAT_LAMP);

  // Steep Dark-Slate Gable Roof (ridge along X at z = MID_Z = 61)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.plasterShade);
      g.box(B - 3, y, z0, B, y, z1, PAL.plasterShade);
    }
  }
  const ov = 3;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, slateTile);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, slateTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.slateRidge);

  // Re-clear North chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Instructor Gallery Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Grand Drill Hall Portal (`x = 65..89`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(65, 3, D_WALL - 4, 89, 35, D_WALL + 4);
  g.box(63, 3, D_WALL - 3, 64, 35, D_WALL + 2, PAL.quoinLight);
  g.box(90, 3, D_WALL - 3, 91, 35, D_WALL + 2, PAL.quoinLight);
  g.box(63, 36, D_WALL - 3, 91, 38, D_WALL + 2, PAL.quoinLight);

  // Carve West Drill-Yard Side Door (`z = 54..72`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(A - 4, 3, 54, A + 4, 31, 72);
  g.box(A - 1, 3, 52, A + 3, 31, 53, PAL.quoinLight);
  g.box(A - 1, 3, 73, A + 3, 31, 74, PAL.quoinLight);
  g.box(A - 1, 32, 52, A + 3, 34, 74, PAL.timberDark);

  // 2F Instructor Gallery & Armory Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 132`, `z = 22`) & top step (`x = 79..80`)
  g.clearBox(118, FLOOR2 - 3, 22, 132, FLOOR2 + 34, 75);
  g.clearBox(81, FLOOR2 - 3, 22, 119, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along East interior wall (`x = 119..132`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(119, Math.max(3, topY - 2), z0, 132, topY, z1, PAL.plankOak);
  }
  g.box(119, 3, 37, 120, 20, 74, PAL.timberDark);
  g.box(131, 3, 37, 132, 20, 74, PAL.timberDark);

  // Mid-landing at NE corner (`x = 119..132`, `z = 22..36`, `topY = 21`)
  g.box(119, 19, 22, 132, 21, 36, oakPlank);
  g.box(119, 3, 22, 121, 20, 24, PAL.timberDark);
  g.box(119, 3, 34, 121, 20, 36, PAL.timberDark);
  g.box(130, 3, 22, 132, 20, 24, PAL.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 22..36`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 118 down to x = 79 (flush with 2F slab `x = 22..80`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 118 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 36, PAL.plankOak);
  }
  g.box(98, 3, 22, 100, 30, 24, PAL.timberDark);
  g.box(98, 3, 34, 100, 30, 36, PAL.timberDark);
  g.box(79, 3, 22, 81, 40, 24, PAL.timberDark);
  g.box(79, 3, 34, 81, 40, 36, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 22..80, z = 22..36` unobstructed)
  g.box(117, FLOOR2 + 1, 37, 118, FLOOR2 + 10, 75, PAL.timberMid);
  g.box(81, FLOOR2 + 1, 37, 117, FLOOR2 + 10, 38, PAL.timberMid);
}

/**
 * 3. Weapon Racks, Straw Training Dummy, War Table, Nocturnal Lanterns, Windows & Kinetics.
 */
function buildDrillPropsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Grounded Sparring Dummy Post (`x = 49..51`, `z = 55..57`, `y = 3..13`) supporting kinetic dummy arm
  g.box(48, 3, 54, 52, 5, 58, PAL.timberDark);
  g.box(49, 6, 55, 51, 13, 57, PAL.timberMid);

  // 1F West Weapon & Shield Racks (`x = 22..30`, `z = 76..94`)
  g.box(22, 3, 76, 30, 18, 94, PAL.timberDark);
  g.box(24, 6, 78, 28, 16, 80, PAL.steelBright, MAT_METAL);
  g.box(24, 6, 84, 28, 16, 86, PAL.steelBright, MAT_METAL);
  g.box(24, 6, 90, 28, 16, 92, PAL.brassWarm, MAT_METAL);

  // 2F Instructor War-Council Tactics Table (`x = 56..78`, `z = 58..70`) & Armory Chests (`x = 22..32`, `z = 54..74`)
  g.box(56, FLOOR2 + 1, 58, 78, FLOOR2 + 10, 70, PAL.timberDark);
  g.box(55, FLOOR2 + 10, 57, 79, FLOOR2 + 11, 71, PAL.plankOak);
  g.box(66, FLOOR2 + 12, 63, 67, FLOOR2 + 14, 64, PAL.lanternWarm, MAT_LAMP);
  g.box(22, FLOOR2 + 1, 54, 32, FLOOR2 + 10, 74, PAL.ironDark, MAT_METAL);
  g.box(22, FLOOR2 + 10, 54, 32, FLOOR2 + 11, 74, PAL.brassWarm, MAT_METAL);

  // Nocturnal Wall Lanterns (anchored directly into solid masonry/plaster)
  for (const [lx, ly, lz] of [
    [60, 22, D_WALL + 1],
    [94, 22, D_WALL + 1],
    [60, FLOOR2 + 18, D_WALL - 4],
    [94, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Bound Oak Drill Hall Door leaf parked inside west jamb
  g.box(63, 3, D_WALL - 16, 65, 34, D_WALL - 4, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Swinging Straw-Stuffed Sparring Target Torso & Arm atop post (`y = 14..19`, touches post `y = 13`)
  g.box(48, 14, 54, 52, 19, 58, PAL.strawGold, SPARRING_DUMMY_NODE);
  g.box(45, 16, 55, 55, 17, 57, PAL.timberDark, SPARRING_DUMMY_NODE);
  // 3. Forged-Steel Spearhead Weathervane atop roof ridge (`y = RIDGE_Y + 3..RIDGE_Y + 11`)
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, RIDGE_Y + 11, MID_Z + 1, PAL.steelBright, RIDGE_VANE_NODE);
  g.box(MID_X - 4, RIDGE_Y + 8, MID_Z, MID_X + 5, RIDGE_Y + 9, MID_Z + 1, PAL.brassWarm, RIDGE_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinLight);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.52,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinLight);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
  };

  // 14 High Clerestory & Gallery Windows (clear of bastions, doors & North chimney)
  addNSWin(44, 16, 28, D_WALL - 1, 1);
  addNSWin(110, 16, 28, D_WALL - 1, 1);
  addNSWin(44, 54, 66, D_WALL - 1, 1);
  addNSWin(77, 54, 66, D_WALL - 1, 1);
  addNSWin(110, 54, 66, D_WALL - 1, 1);
  addNSWin(98, 16, 28, C + 1, -1);
  addNSWin(77, 54, 66, C + 1, -1);
  addNSWin(112, 54, 66, C + 1, -1);
  addEWWin(B - 1, 16, 28, 46, 1);
  addEWWin(B - 1, 16, 28, 76, 1);
  addEWWin(B - 1, 54, 66, 46, 1);
  addEWWin(B - 1, 54, 66, 76, 1);
  addEWWin(A + 1, 54, 66, 42, -1);
  addEWWin(A + 1, 54, 66, 82, -1);

  // 6 Crimson & Steel-Blue Mercenary Company War Banners (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, ry, tint, phase] of [
    [22, 44, D_WALL + 5, 0, PAL.bannerCrimson, 0.4],
    [132, 44, D_WALL + 5, 0, PAL.bannerSteel, 1.2],
    [58, 66, D_WALL + 2, 0, PAL.bannerSteel, 2.0],
    [96, 66, D_WALL + 2, 0, PAL.bannerCrimson, 2.8],
    [A - 2, 66, 61, -Math.PI * 0.5, PAL.bannerCrimson, 3.5],
    [B + 2, 66, 61, Math.PI * 0.5, PAL.bannerSteel, 4.2],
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildDrillHallShellAndRoof(g);
  buildPortalsFloorAndStair(g);
  buildDrillPropsLightingAndKinetics(g, panesRaw, clothRaw);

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
