/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_hillside_shepherd_stonecroft.js
 * Phase 3 Wave P3B13 Seat 4 Dedicated Architecture Module:
 * `c5_rur_hillside_shepherd_stonecroft` (Hillside Shepherd Stonecroft / 山坡牧羊人石屋农舍)
 *
 * Highland Dry-Stone Shepherd Croft, Battered Hillside Buttresses & Walled Sheepfold:
 *  1. Preserves the dry-laid highland granite ashlar masonry, mossy slate gable roof with
 *     twin south dormers, east battered hillside buttresses, north projecting stone-and-brick
 *     chimney with true unobstructed through-flue, west dry-stone sheepfold enclosure,
 *     covered golden hay manger, timber wool-drying rack, and dry-carved highland stone
 *     watering trough (`waterLayout` v2, zero baked water voxels).
 *  2. Fixes `levels_disconnected`: carves unobstructed South croft portal and West
 *     sheepfold side door via `g.clearBox` (zero glass in passage), and builds a continuous
 *     walkable two-flight L-shaped solid oak staircase with flush stairwell top edge linking
 *     1F Hearth Hall (`+0.16m`) to 2F Hay & Wool Loft (`+3.28m`) with >= 2.0m headroom.
 *  3. Nocturnal hearth ember and warm lantern glow (`emissive_lamp`), 12 shuttered croft
 *     `glassPanes`, 6 highland wool-tartan awnings and drying fleeces (`clothParts`, strict
 *     `pin: 'top'`), 3 real submesh `kineticParts`, and complete top-level static exports
 *     (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`, `furnishingMeta`,
 *     `kineticParts`) so `readAtomicSpec(entry)` validates without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_rur_hillside_shepherd_stonecroft';

const VS = 0.08;
const W = 160;
const H = 112;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main dry-stone croft footprint (East block) & West sheepfold yard
const A = 54;
const B = 148;
const C = 18;
const D_WALL = 104;
const MID_X = 101;
const MID_Z = 61;

const PEN_X0 = 10;
const PEN_Z0 = 24;
const PEN_Z1 = 102;

const FLOOR1 = 2; // +0.16m flagstone hearth hall floor
const FLOOR2 = 41; // +3.28m upper hay & wool storage loft
const PLATE = 76; // +6.08m mossy-slate eaves plate
const RIDGE_Y = 104; // +8.32m roof ridge

// North projecting chimney flue (true vertical through-flue)
const FLUE = Object.freeze({ x0: 99, x1: 103, z0: 14, z1: 17, topY: 110 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);
const STORY1_H = +((FLOOR2 - FLOOR1) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2) * VS).toFixed(4);

const FRONT_DOOR_NODE = 'croft_oak_front_door';
const SHEEPFOLD_GATE_NODE = 'sheepfold_timber_gate';
const WEATHERVANE_NODE = 'roof_iron_weathervane';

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

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'west_sheepfold_watering_trough',
      kind: 'stone_watering_trough',
      dryCarved: true,
      floorY: toLocalY(5),
      rimY: toLocalY(9),
      waterLevelY: toLocalY(8),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(16), y: toLocalY(5), z: toLocalZ(74) }),
        max: Object.freeze({ x: toLocalX(26), y: toLocalY(9), z: toLocalZ(92) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'north_shepherd_stone_hearth',
  roomId: 'shepherd_hearth_hall_1f',
  positionMeters: Object.freeze([toLocalX(MID_X), toLocalY(6), toLocalZ(20)]),
  flueExitMeters: Object.freeze([toLocalX(MID_X), toLocalY(FLUE.topY), toLocalZ(16)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '山坡牧羊人石屋农舍',
  nameEn: 'Hillside Shepherd Stonecroft',
  lore: '依山而筑的高地干砌花岗岩牧羊人石屋，厚实苔藓石板坡顶与东侧斜撑石扶壁抵御山风，西侧干石羊圈配避雨干草槽、羊毛晾晒架与雕石饮羊槽，室内双跑橡木阶连通壁炉起居厅与二层羊毛干草阁楼。',
  category: 'building',
  domain: 'buildings_rural',
  baseClass: 'RuralVernacularArchitectureBase',
  buildingRole: 'hillside_shepherd_stonecroft',
  massingTopology: 'dry_stone_croft_with_sheepfold',
  defaultConditionGrade: 'lived_in_rural',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(23 * VS).toFixed(4),
  doorClearHeightM: +(31 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  tags: Object.freeze([
    'buildings_rural',
    'shepherd_stonecroft',
    'dry_stone',
    'sheepfold',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorClearanceMeters: Object.freeze({
    width: +(23 * VS).toFixed(4),
    height: +(31 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 23,
    heightCells: 31,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_croft_stone_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 23,
      heightCells: 31,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_sheepfold_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 82,
      widthCells: 17,
      heightCells: 29,
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_two_flight_oak_loft_stair',
      fromRoom: 'shepherd_hearth_hall_1f',
      toRoom: 'hay_and_wool_loft_2f',
      clearWidthM: +(13 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'shepherd_croft_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(6), z: toLocalZ(16) }),
    outlet: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLUE.topY), z: toLocalZ(16) }),
  }),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'shepherd_hearth_hall_1f',
      name: '一层干砌石屋壁炉起居厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(58), y: FLOOR1_M, z: toLocalZ(22) }),
        max: Object.freeze({ x: toLocalX(144), y: FLOOR2_M, z: toLocalZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'hay_and_wool_loft_2f',
      name: '二层干草羊毛储藏阁楼',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(58), y: FLOOR2_M, z: toLocalZ(22) }),
        max: Object.freeze({ x: toLocalX(144), y: toLocalY(PLATE), z: toLocalZ(100) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'croft_oak_front_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(90), toLocalY(3), toLocalZ(102)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'sheepfold_timber_gate',
    node: SHEEPFOLD_GATE_NODE,
    kind: 'hinged_gate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(24), toLocalY(3), toLocalZ(101)]),
    minAngleRad: 0,
    maxAngleRad: 1.45,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'roof_iron_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 2), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'shepherd_stonecroft',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_croft_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(96) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sheepfold_gate',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(PEN_Z1) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(108) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(101) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(94) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_north_hearth_firebox',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(24) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(30) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(24) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(32) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_wool_carding_workbench',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: FLOOR1_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: FLOOR1_M, z: toLocalZ(68) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_loft_wool_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(74), y: FLOOR2_M, z: toLocalZ(60) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: FLOOR2_M, z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: FLOOR2_M, z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR2_M, z: toLocalZ(56) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_croft_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_croft_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'west_sheepfold_gate',
      kind: 'door',
      node: SHEEPFOLD_GATE_NODE,
      socket: 'sock_sheepfold_gate',
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR1 + 8), toLocalZ(PEN_Z1)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'north_stone_hearth',
      kind: 'fuel',
      socket: 'sock_north_hearth_firebox',
      accepts: Object.freeze(['firewood', 'peat']),
      slots: 4,
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 5), toLocalZ(22)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'wool_carding_workbench',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_wool_carding_workbench',
      at: Object.freeze([toLocalX(80), toLocalY(FLOOR1 + 12), toLocalZ(63)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'loft_wool_bale_storage',
      kind: 'storage',
      socket: 'sock_loft_wool_storage',
      accepts: Object.freeze(['wool', 'hay', 'fleece']),
      slots: 12,
      at: Object.freeze([toLocalX(68), toLocalY(FLOOR2 + 8), toLocalZ(60)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Highland Dry-Stone Granite, Mossy Slate, Oak Timber, Golden Hay & Sheared Wool Palette
const PAL = Object.freeze({
  plinthDark: 0x45413c,
  plinthMid: 0x55504a,
  wainscot: 0x736d65,
  quoinStone: 0x878077,
  wallStoneA: 0x8f887e,
  wallStoneB: 0x999287,
  flagstoneA: 0x6e6860,
  flagstoneB: 0x5c5750,
  troughStone: 0x69645d,
  brickChimney: 0x7a4b3a,
  timberDark: 0x3d291b,
  timberMid: 0x593d28,
  plankOak: 0x785336,
  shutterBrown: 0x4a382b,
  roofSlateA: 0x4b5945,
  roofSlateB: 0x3b4537,
  roofRidge: 0x2f382c,
  mossGreen: 0x4d6b2a,
  mossDark: 0x354d1c,
  hayGold: 0xdab248,
  hayDeep: 0xc29834,
  woolLight: 0xf2ede2,
  woolWarm: 0xe3ddd0,
  plaidRust: 0x7a382a,
  plaidMoss: 0x455c3c,
  windowWarm: 0xe8c47a,
  lanternWarm: 0xffc857,
  hearthEmber: 0xff7b24,
  ironDark: 0x2d3033,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function highlandAshlar(x, y, z) {
  if (y <= 14 && ((x >> 3) + (z >> 3)) % 7 === 0 && (y & 3) === 0) return PAL.mossGreen;
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.wainscot;
  if (h === 1) return PAL.wallStoneA;
  return PAL.wallStoneB;
}

function mossySlateRoof(x, y, z) {
  if (((x >> 3) + (z >> 3)) % 9 === 0 && (y & 3) === 0) return PAL.mossGreen;
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
}

function flagstoneFloor(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
}

function oakPlankFloor(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Continuous Grounded Highland Fieldstone Plinth (`gy = 0..2`, `bufMinY = 0`).
 */
function buildFoundation(g) {
  g.box(A - 2, 0, C - 2, B + 6, 1, D_WALL + 4, PAL.plinthDark);
  g.box(A - 2, 2, C - 2, B + 6, 2, D_WALL + 4, flagstoneFloor);

  // West sheepfold yard plinth joined continuously to croft plinth
  g.box(PEN_X0 - 1, 0, PEN_Z0 - 1, A, 1, PEN_Z1 + 3, PAL.plinthDark);
  g.box(PEN_X0 - 1, 2, PEN_Z0 - 1, A, 2, PEN_Z1 + 3, flagstoneFloor);

  // South entrance threshold stone apron
  g.box(86, 0, D_WALL + 2, 116, 1, D_WALL + 8, PAL.plinthMid);
  g.box(86, 2, D_WALL + 2, 116, 2, D_WALL + 8, PAL.quoinStone);
}

/**
 * 2. Dry-Stone Croft Walls, East Battered Hillside Buttresses, North Chimney & Flue.
 */
function buildCroftShellAndChimney(g) {
  // Four outer dry-stone granite walls (4 voxels thick, gy = 3..PLATE)
  g.box(A, 3, C, B, PLATE, C + 3, highlandAshlar);
  g.box(A, 3, D_WALL - 3, B, PLATE, D_WALL, highlandAshlar);
  g.box(A, 3, C, A + 3, PLATE, D_WALL, highlandAshlar);
  g.box(B - 3, 3, C, B, PLATE, D_WALL, highlandAshlar);

  // Battered granite base drip-course (gy = 3..8)
  g.box(A - 1, 3, C - 1, B + 1, 8, C + 1, PAL.plinthMid);
  g.box(A - 1, 3, D_WALL - 1, B + 1, 8, D_WALL + 1, PAL.plinthMid);
  g.box(A - 1, 3, C - 1, A + 1, 8, D_WALL + 1, PAL.plinthMid);
  g.box(B - 1, 3, C - 1, B + 1, 8, D_WALL + 1, PAL.plinthMid);

  // Corner quoins & timber eaves collar
  const corners = [
    [A - 1, C - 1, A + 4, C + 4],
    [B - 4, C - 1, B + 1, C + 4],
    [A - 1, D_WALL - 4, A + 4, D_WALL + 1],
    [B - 4, D_WALL - 4, B + 1, D_WALL + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = 10; y <= PLATE - 4; y += 8) {
      g.box(x0, y, z0, x1, y + 3, z1, PAL.quoinStone);
    }
  }
  g.box(A - 1, PLATE - 2, C - 1, B + 1, PLATE, C + 1, PAL.timberDark);
  g.box(A - 1, PLATE - 2, D_WALL - 1, B + 1, PLATE, D_WALL + 1, PAL.timberDark);
  g.box(A - 1, PLATE - 2, C - 1, A + 1, PLATE, D_WALL + 1, PAL.timberDark);
  g.box(B - 1, PLATE - 2, C - 1, B + 1, PLATE, D_WALL + 1, PAL.timberDark);

  // Three stepped East battered hillside stone buttresses (grounded cleanly at gy = 0)
  for (const bz of [34, 61, 88]) {
    g.box(B + 1, 0, bz - 4, B + 6, 18, bz + 4, PAL.plinthMid);
    g.box(B + 1, 19, bz - 4, B + 5, 36, bz + 4, PAL.wainscot);
    g.box(B + 1, 37, bz - 3, B + 3, 54, bz + 3, PAL.quoinStone);
    g.box(B + 1, 55, bz - 3, B + 2, 62, bz + 3, PAL.mossGreen);
  }

  // North projecting stone-and-brick shepherd chimney breast with TRUE through-flue
  g.box(94, 0, 12, 108, 42, 20, highlandAshlar);
  g.box(95, 43, 12, 107, 76, 19, highlandAshlar);
  g.box(96, 77, 12, 106, 108, 19, PAL.brickChimney);
  g.box(95, 107, 11, 107, 109, 20, PAL.quoinStone);
  g.clearBox(96, 3, 15, 106, 19, 23);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Stone hearth mantel lintel & glowing ember bed
  g.box(93, 20, 18, 109, 23, 24, PAL.timberDark);
  g.box(95, 3, 20, 107, 4, 25, PAL.flagstoneB);
  g.box(98, 4, 16, 104, 5, 19, PAL.timberDark);
  g.box(99, 5, 16, 103, 7, 18, PAL.hearthEmber, MAT_LAMP);
}

/**
 * 3. Mossy Highland Slate Gable Roof (ridge along X at z = MID_Z) & Twin South Dormers.
 */
function buildMossySlateRoof(g) {
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, highlandAshlar);
      g.box(B - 3, y, z0, B, y, z1, highlandAshlar);
    }
  }

  const overhangX = 3;
  const overhangZ = 4;
  const maxHalfSpan = MID_Z - C + overhangZ;
  for (let dz = 0; dz <= maxHalfSpan; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBottom = Math.max(PLATE - 4, yRoof);
    const zNorth = MID_Z - dz;
    const zSouth = MID_Z + dz;
    if (zNorth >= C - overhangZ) {
      g.box(A - overhangX, yBottom, zNorth, B + overhangX, yBottom + 2, zNorth, mossySlateRoof);
    }
    if (zSouth <= D_WALL + overhangZ) {
      g.box(A - overhangX, yBottom, zSouth, B + overhangX, yBottom + 2, zSouth, mossySlateRoof);
    }
  }

  g.box(A - overhangX, RIDGE_Y + 1, MID_Z - 1, B + overhangX, RIDGE_Y + 3, MID_Z + 1, PAL.roofRidge);
  for (let rx = A; rx <= B; rx += 12) {
    g.box(rx, PLATE - 3, C - 3, rx + 1, PLATE - 1, C, PAL.timberDark);
    g.box(rx, PLATE - 3, D_WALL, rx + 1, PLATE - 1, D_WALL + 3, PAL.timberDark);
  }

  for (const dx of [76, 124]) {
    g.box(dx - 8, 52, D_WALL - 2, dx - 6, 70, D_WALL + 2, PAL.timberMid);
    g.box(dx + 6, 52, D_WALL - 2, dx + 8, 70, D_WALL + 2, PAL.timberMid);
    g.box(dx - 8, 68, D_WALL - 3, dx + 8, 71, D_WALL + 3, PAL.roofSlateB);
    g.box(dx - 6, 72, D_WALL - 2, dx + 6, 74, D_WALL + 3, PAL.roofSlateA);
    g.box(dx - 3, 75, D_WALL - 1, dx + 3, 76, D_WALL + 3, PAL.roofRidge);
  }

  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 4. West Dry-Stone Sheepfold Enclosure, Covered Hay Manger, Wool Drying Rack & Trough.
 */
function buildWestSheepfold(g, clothRaw) {
  g.box(PEN_X0, 3, PEN_Z0, PEN_X0 + 3, 17, PEN_Z1, highlandAshlar);
  g.box(PEN_X0, 3, PEN_Z0, A, 17, PEN_Z0 + 3, highlandAshlar);
  g.box(PEN_X0, 3, PEN_Z1 - 2, A, 17, PEN_Z1, highlandAshlar);

  g.box(PEN_X0, 18, PEN_Z0, PEN_X0 + 3, 19, PEN_Z1, (x, _y, z) => (((x >> 2) + (z >> 2)) % 3 === 0 ? PAL.mossGreen : PAL.quoinStone));
  g.box(PEN_X0, 18, PEN_Z0, A, 19, PEN_Z0 + 3, (x, _y, z) => (((x >> 2) + (z >> 2)) % 3 === 0 ? PAL.mossGreen : PAL.quoinStone));
  g.box(PEN_X0, 18, PEN_Z1 - 2, A, 19, PEN_Z1, (x, _y, z) => (((x >> 2) + (z >> 2)) % 3 === 0 ? PAL.mossGreen : PAL.quoinStone));

  // Clear South sheepfold paddock gate opening (x = 24..40) with heavy oak gate posts
  g.clearBox(24, 3, PEN_Z1 - 3, 40, 22, PEN_Z1 + 2);
  g.box(22, 3, PEN_Z1 - 2, 23, 23, PEN_Z1 + 1, PAL.timberDark);
  g.box(41, 3, PEN_Z1 - 2, 42, 23, PEN_Z1 + 1, PAL.timberDark);

  // Covered golden hay manger lean-to against North sheepfold wall
  for (const px of [15, 31, 47]) {
    g.box(px, 3, 40, px + 2, 24, 42, PAL.timberDark);
    g.box(px, 18, PEN_Z0 + 1, px + 2, 32, PEN_Z0 + 3, PAL.timberDark);
  }
  g.box(15, 23, 40, 49, 25, 42, PAL.timberMid);
  for (let z = PEN_Z0; z <= 43; z++) {
    const t = (z - PEN_Z0) / (43 - PEN_Z0);
    const yRoof = Math.round(32 - t * 8);
    g.box(14, yRoof, z, 50, yRoof + 1, z, mossySlateRoof);
  }
  g.box(17, 3, 29, 46, 8, 37, PAL.timberMid);
  g.box(18, 8, 30, 45, 13, 36, (x, _y, z) => (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.hayGold : PAL.hayDeep);

  // Grounded timber wool-drying rack (x = 17..35, z = 56..58)
  g.box(17, 3, 56, 18, 22, 58, PAL.timberDark);
  g.box(34, 3, 56, 35, 22, 58, PAL.timberDark);
  g.box(16, 20, 56, 36, 21, 58, PAL.timberMid);
  g.box(17, 13, 56, 35, 14, 58, PAL.timberMid);

  clothRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(22), toLocalY(20), toLocalZ(58.6)]),
      size: Object.freeze([0.52, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.woolLight,
      amplitude: 0.08,
      frequency: 1.9,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(30), toLocalY(20), toLocalZ(58.6)]),
      size: Object.freeze([0.52, 0.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.woolWarm,
      amplitude: 0.08,
      frequency: 2.0,
      phase: 1.6,
    })
  );

  // Stacked sheared wool bales near West croft wall
  g.box(44, 3, 52, 52, 9, 60, PAL.woolLight);
  g.box(45, 10, 53, 51, 15, 59, PAL.woolWarm);

  // Dry-carved highland stone sheep watering trough (ZERO static water voxels)
  g.box(15, 3, 73, 27, 9, 93, PAL.troughStone);
  g.clearBox(17, 5, 75, 25, 10, 91);
  g.box(15, 3, 73, 16, 4, 78, PAL.mossGreen);
  g.box(26, 3, 86, 27, 4, 93, PAL.mossDark);
}

/**
 * 5. True Portals (`g.clearBox`), 2F Loft Floor & Continuous Two-Flight L-Shaped Oak Stair.
 */
function buildInteriorFloorsPortalsAndStair(g) {
  // Carve South main croft portal (1.84m x 2.48m, zero glass)
  g.clearBox(90, 3, 99, 112, 33, 107);
  g.box(88, 34, D_WALL - 3, 114, 37, D_WALL + 1, PAL.timberDark);
  g.box(88, 3, D_WALL - 3, 89, 33, D_WALL + 1, PAL.quoinStone);
  g.box(113, 3, D_WALL - 3, 114, 33, D_WALL + 1, PAL.quoinStone);

  // Carve West sheepfold side door (1.36m x 2.32m, zero glass)
  g.clearBox(51, 3, 74, 60, 31, 90);
  g.box(A - 1, 32, 72, A + 3, 35, 92, PAL.timberDark);
  g.box(A - 1, 3, 72, A + 3, 31, 73, PAL.quoinStone);
  g.box(A - 1, 3, 91, A + 3, 31, 92, PAL.quoinStone);

  // 2F Hay & Wool Loft timber joist floor slab (gy = 40..41, floor2Top = 41)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlankFloor);
  for (let jz = C + 12; jz <= D_WALL - 12; jz += 14) {
    g.box(A + 4, FLOOR2 - 3, jz, B - 4, FLOOR2 - 2, jz + 1, PAL.timberDark);
  }

  // Carve generous stairwell opening flush with Flight 2 top step (x = 90..91)
  g.clearBox(128, FLOOR2 - 3, 41, 144, 68, 95);
  g.clearBox(92, FLOOR2 - 3, 41, 128, 68, 54);

  // Flight 1: climbing North along East interior wall (x = 131..143, 13 voxels = 1.04m wide)
  for (let i = 0; i < 20; i++) {
    const topY = 3 + i;
    const z1 = 94 - i * 2;
    const z0 = z1 - 1;
    g.box(131, Math.max(3, topY - 2), z0, 143, topY, z1, PAL.plankOak);
  }
  g.box(131, 3, 55, 132, 21, 94, PAL.timberDark);
  g.box(142, 3, 55, 143, 21, 94, PAL.timberDark);

  // Mid-landing at NE corner (x = 128..143, z = 41..54, topY = 22)
  g.box(128, 20, 41, 143, 22, 54, oakPlankFloor);
  g.box(128, 3, 41, 130, 21, 43, PAL.timberDark);
  g.box(128, 3, 52, 130, 21, 54, PAL.timberDark);
  g.box(141, 3, 41, 143, 21, 43, PAL.timberDark);

  // Flight 2: turning West along z = 41..53 (top step x = 90..91 flush with 2F slab x <= 89)
  for (let j = 0; j < 19; j++) {
    const topY = 23 + j;
    const x1 = 127 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, topY - 2, 41, x1, topY, 53, PAL.plankOak);
  }
  g.box(108, 3, 41, 110, 31, 43, PAL.timberDark);
  g.box(108, 3, 51, 110, 31, 53, PAL.timberDark);
  g.box(90, 3, 41, 92, 40, 43, PAL.timberDark);
  g.box(90, 3, 51, 92, 40, 53, PAL.timberDark);

  // 2F stairwell oak guardrails (leaving top exit x = 89, z = 41..53 completely unobstructed)
  g.box(127, FLOOR2 + 1, 54, 128, FLOOR2 + 10, 95, PAL.timberMid);
  g.box(91, FLOOR2 + 1, 54, 127, FLOOR2 + 10, 55, PAL.timberMid);
  g.box(91, FLOOR2 + 1, 39, 144, FLOOR2 + 10, 40, PAL.timberMid);
  g.clearBox(127, FLOOR2 + 3, 58, 128, FLOOR2 + 8, 92);
  g.clearBox(94, FLOOR2 + 3, 54, 124, FLOOR2 + 8, 55);
  g.clearBox(94, FLOOR2 + 3, 39, 140, FLOOR2 + 8, 40);
  for (let bz = 62; bz <= 90; bz += 8) {
    g.box(127, FLOOR2 + 1, bz, 128, FLOOR2 + 10, bz, PAL.timberDark);
  }
  for (let bx = 98; bx <= 122; bx += 8) {
    g.box(bx, FLOOR2 + 1, 54, bx, FLOOR2 + 10, 55, PAL.timberDark);
  }
  for (let bx = 98; bx <= 138; bx += 10) {
    g.box(bx, FLOOR2 + 1, 39, bx, FLOOR2 + 10, 40, PAL.timberDark);
  }
}

/**
 * 6. Interior Furnishings, Nocturnal Warm Lamps, Shuttered Windows & Wool-Tartan Awnings.
 */
function buildFurnishingsWindowsAndGlow(g, panesRaw, clothRaw) {
  // 1F Wool-carding workbench (x = 70..84, z = 54..72)
  g.box(71, 3, 55, 73, 12, 57, PAL.timberDark);
  g.box(81, 3, 55, 83, 12, 57, PAL.timberDark);
  g.box(71, 3, 69, 73, 12, 71, PAL.timberDark);
  g.box(81, 3, 69, 83, 12, 71, PAL.timberDark);
  g.box(70, 13, 54, 84, 14, 72, PAL.plankOak);
  g.box(73, 15, 58, 80, 18, 66, PAL.woolLight);

  // 1F Shepherd timber bench facing hearth
  g.box(92, 3, 36, 110, 8, 41, PAL.timberMid);

  // 2F Hay bales & sheared wool sacks in West loft bay (clear of stair exit x = 89)
  g.box(61, FLOOR2 + 1, 26, 73, FLOOR2 + 10, 38, PAL.hayGold);
  g.box(62, FLOOR2 + 11, 27, 72, FLOOR2 + 17, 36, PAL.hayDeep);
  g.box(61, FLOOR2 + 1, 54, 72, FLOOR2 + 9, 66, PAL.woolLight);
  g.box(62, FLOOR2 + 10, 56, 70, FLOOR2 + 15, 64, PAL.woolWarm);
  g.box(61, FLOOR2 + 1, 78, 76, FLOOR2 + 8, 92, PAL.hayGold);

  // Nocturnal warm forged-iron wall sconces (anchored into solid walls)
  const sconces = [
    [86, 22, D_WALL + 1],
    [116, 22, D_WALL + 1],
    [88, 22, C + 4],
    [114, 22, C + 4],
    [88, FLOOR2 + 18, C + 4],
    [101, FLOOR2 + 18, D_WALL - 4],
  ];
  for (const [lx, ly, lz] of sconces) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named kinetic submeshes baked directly as named material buffers (grounded cleanly)
  // 1. Open South Oak Front Door leaf parked along west jamb inside threshold
  g.box(88, 3, D_WALL - 14, 90, 32, D_WALL - 3, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Open Sheepfold Timber Gate leaf parked along west paddock post
  g.box(23, 3, PEN_Z1 - 14, 25, 17, PEN_Z1 - 2, PAL.timberMid, SHEEPFOLD_GATE_NODE);
  // 3. Forged-iron Roof Ridge Weathervane seated on roof ridge cap
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, RIDGE_Y + 11, MID_Z + 1, PAL.ironDark, WEATHERVANE_NODE);
  g.box(MID_X - 5, RIDGE_Y + 8, MID_Z, MID_X + 6, RIDGE_Y + 9, MID_Z + 1, PAL.ironDark, WEATHERVANE_NODE);

  const addSouthNorthWindow = (cx, y0, y1, zWall, facingSign, addAwning) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinStone);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    const sz = facingSign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.shutterBrown);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.shutterBrown);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
    if (addAwning) {
      g.box(cx - 7, y1 + 2, zWall, cx + 7, y1 + 3, zWall + 3, PAL.timberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 2.5), toLocalZ(zWall + 2.8)]),
          size: Object.freeze([+(14 * VS).toFixed(4), 0.54]),
          rotation: Object.freeze([-0.42, 0, 0]),
          pin: 'top',
          tint: PAL.plaidRust,
          amplitude: 0.06,
          frequency: 1.8,
          phase: 0.9,
        })
      );
    }
  };

  const addEastWestWindow = (xWall, y0, y1, cz, facingSign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinStone);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    const sx = facingSign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.shutterBrown);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.shutterBrown);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.42,
      })
    );
  };

  // South 1F windows (flanking main portal, with wool-tartan awnings)
  addSouthNorthWindow(72, 16, 28, D_WALL - 1, 1, true);
  addSouthNorthWindow(128, 16, 28, D_WALL - 1, 1, true);

  // South 2F dormer windows
  addSouthNorthWindow(76, 54, 65, D_WALL - 1, 1, false);
  addSouthNorthWindow(124, 54, 65, D_WALL - 1, 1, false);

  // North 1F & 2F windows (flanking projecting chimney breast)
  addSouthNorthWindow(74, 16, 28, C + 1, -1, false);
  addSouthNorthWindow(126, 16, 28, C + 1, -1, false);
  addSouthNorthWindow(74, 52, 64, C + 1, -1, false);
  addSouthNorthWindow(126, 52, 64, C + 1, -1, false);

  // East 1F & 2F windows (between hillside buttresses)
  addEastWestWindow(B - 1, 16, 28, 48, 1);
  addEastWestWindow(B - 1, 52, 64, 74, 1);

  // West 2F loft windows overlooking sheepfold yard
  addEastWestWindow(A + 1, 52, 64, 44, -1);
  addEastWestWindow(A + 1, 52, 64, 78, -1);

  // Two highland shepherd pennants on grounded timber poles flanking South sheepfold gate
  for (const [px, tint, phase] of [[22, PAL.plaidMoss, 1.2], [42, PAL.plaidRust, 2.4]]) {
    g.box(px, 24, PEN_Z1 - 1, px + 1, 34, PEN_Z1, PAL.timberDark);
    g.box(px, 32, PEN_Z1, px + 1, 33, PEN_Z1 + 3, PAL.timberMid);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(px + 0.5), toLocalY(32), toLocalZ(PEN_Z1 + 2.5)]),
        size: Object.freeze([0.36, 0.72]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 2.1,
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
  const targets = new Set([FRONT_DOOR_NODE, SHEEPFOLD_GATE_NODE, WEATHERVANE_NODE]);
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

  buildFoundation(g);
  buildCroftShellAndChimney(g);
  buildMossySlateRoof(g);
  buildWestSheepfold(g, clothRaw);
  buildInteriorFloorsPortalsAndStair(g);
  buildFurnishingsWindowsAndGlow(g, panesRaw, clothRaw);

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
  handle.waterLayout = WATER_LAYOUT_V2;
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
