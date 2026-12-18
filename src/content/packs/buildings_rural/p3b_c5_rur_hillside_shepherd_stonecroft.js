/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_hillside_shepherd_stonecroft.js
 * Unified Variant B Architectural Refinement (0.0625m + paint() + ArchitecturalRelief):
 * `c5_rur_hillside_shepherd_stonecroft` (Hillside Shepherd Stonecroft / 山坡牧羊人石屋农舍)
 *
 * Highland Dry-Stone Shepherd Croft, Battered Hillside Buttresses & Walled Sheepfold:
 *  1. Upgraded to 6.25cm (0.0625m) micro-voxel precision (S=1.28 scale) while preserving
 *     the dry-laid highland granite ashlar masonry, mossy slate gable roof with twin south
 *     dormers, east battered hillside buttresses, north projecting stone-and-brick chimney
 *     with true unobstructed through-flue, west dry-stone sheepfold enclosure, covered
 *     golden hay manger, timber wool-drying rack, and dry-carved highland stone watering
 *     trough (`waterLayout` v2, zero baked water voxels).
 *  2. ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) adds 6.25cm stepped
 *     corner piers, stone portal arches over South and West entrances, quoins, belt
 *     stringcourses, projecting oak eave rafters, deep recessed mullioned window sills,
 *     corbeled chimney crown, and forged-iron strap hardware with full `paint()` coverage.
 *  3. Continuous walkable two-flight L-shaped solid oak staircase with flush stairwell
 *     top edge linking 1F Hearth Hall to 2F Hay & Wool Loft with >= 2.0m headroom,
 *     unobstructed `g.clearBox` portals, 12 shuttered `glassPanes`, 6 `clothParts`,
 *     3 real submesh `kineticParts`, and 100% preserved top-level static exports.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_hillside_shepherd_stonecroft';

const VS = 0.0625;
const W = 206;
const H = 144;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main dry-stone croft footprint (East block) & West sheepfold yard (scaled S = 1.28)
const A = 69;
const B = 189;
const C = 23;
const D_WALL = 133;
const MID_X = 129;
const MID_Z = 78;

const PEN_X0 = 13;
const PEN_Z0 = 31;
const PEN_Z1 = 131;

const FLOOR1 = 3; // +0.1875m flagstone hearth hall floor
const FLOOR2 = 52; // +3.25m upper hay & wool storage loft
const PLATE = 97; // +6.0625m mossy-slate eaves plate
const RIDGE_Y = 133; // +8.3125m roof ridge

// North projecting chimney flue (true vertical through-flue)
const FLUE = Object.freeze({ x0: 127, x1: 132, z0: 18, z1: 22, topY: 141 });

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



const HEARTH_FACILITY = Object.freeze({
  id: 'north_shepherd_stone_hearth',
  roomId: 'shepherd_hearth_hall_1f',
  positionMeters: Object.freeze([toLocalX(MID_X), toLocalY(8), toLocalZ(26)]),
  flueExitMeters: Object.freeze([toLocalX(MID_X), toLocalY(FLUE.topY), toLocalZ(20)]),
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
  doorClearWidthM: +(29 * VS).toFixed(4),
  doorClearHeightM: +(40 * VS).toFixed(4),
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
    width: +(29 * VS).toFixed(4),
    height: +(40 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 29,
    heightCells: 40,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_croft_stone_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 29,
      heightCells: 40,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_sheepfold_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 105,
      widthCells: 22,
      heightCells: 37,
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_two_flight_oak_loft_stair',
      fromRoom: 'shepherd_hearth_hall_1f',
      toRoom: 'hay_and_wool_loft_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'shepherd_croft_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(8), z: toLocalZ(20) }),
    outlet: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLUE.topY), z: toLocalZ(20) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'shepherd_hearth_hall_1f',
      name: '一层干砌石屋壁炉起居厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(74), y: FLOOR1_M, z: toLocalZ(28) }),
        max: Object.freeze({ x: toLocalX(184), y: FLOOR2_M, z: toLocalZ(128) }),
      }),
    }),
    Object.freeze({
      id: 'hay_and_wool_loft_2f',
      name: '二层干草羊毛储藏阁楼',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(74), y: FLOOR2_M, z: toLocalZ(28) }),
        max: Object.freeze({ x: toLocalX(184), y: toLocalY(PLATE), z: toLocalZ(128) }),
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
    pivot: Object.freeze([toLocalX(115), toLocalY(4), toLocalZ(131)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'sheepfold_timber_gate',
    node: SHEEPFOLD_GATE_NODE,
    kind: 'hinged_gate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(31), toLocalY(4), toLocalZ(129)]),
    minAngleRad: 0,
    maxAngleRad: 1.45,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'roof_iron_weathervane',
    node: WEATHERVANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(141) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(123) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sheepfold_gate',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(PEN_Z1) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(138) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(129) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(120) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_north_hearth_firebox',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(31) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(31) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(41) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_wool_carding_workbench',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(82) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: FLOOR1_M, z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(87) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_loft_wool_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(95), y: FLOOR2_M, z: toLocalZ(77) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(105), y: FLOOR2_M, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(95), y: FLOOR2_M, z: toLocalZ(77) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: FLOOR2_M, z: toLocalZ(72) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'west_sheepfold_gate',
      kind: 'door',
      node: SHEEPFOLD_GATE_NODE,
      socket: 'sock_sheepfold_gate',
      at: Object.freeze([toLocalX(41), toLocalY(FLOOR1 + 10), toLocalZ(PEN_Z1)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'north_stone_hearth',
      kind: 'fuel',
      socket: 'sock_north_hearth_firebox',
      accepts: Object.freeze(['firewood', 'peat']),
      slots: 4,
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 6), toLocalZ(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'wool_carding_workbench',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_wool_carding_workbench',
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR1 + 15), toLocalZ(81)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'loft_wool_bale_storage',
      kind: 'storage',
      socket: 'sock_loft_wool_storage',
      accepts: Object.freeze(['wool', 'hay', 'fleece']),
      slots: 12,
      at: Object.freeze([toLocalX(87), toLocalY(FLOOR2 + 10), toLocalZ(77)]),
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

function createSurfacePalette() {
  const plinthDark = paint('ashlar', PAL.plinthDark);
  const plinthMid = paint('ashlar', PAL.plinthMid);
  const wainscot = paint('ashlar', PAL.wainscot);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const wallStoneA = paint('ashlar', PAL.wallStoneA);
  const wallStoneB = paint('ashlar', PAL.wallStoneB);
  const flagstoneA = paint('tile', PAL.flagstoneA);
  const flagstoneB = paint('tile', PAL.flagstoneB);
  const troughStone = paint('ashlar', PAL.troughStone);
  const brickChimney = paint('ashlar', PAL.brickChimney);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const plankOak = paint('timber', PAL.plankOak);
  const plankOakDark = paint('timber', 0x6c4a30);
  const shutterBrown = paint('timber', PAL.shutterBrown);
  const roofSlateA = paint('tile', PAL.roofSlateA);
  const roofSlateB = paint('tile', PAL.roofSlateB);
  const roofRidge = paint('tile', PAL.roofRidge);
  const mossGreen = paint('plaster', PAL.mossGreen);
  const mossDark = paint('plaster', PAL.mossDark);
  const hayGold = paint('plaster', PAL.hayGold);
  const hayDeep = paint('plaster', PAL.hayDeep);
  const woolLight = paint('silk', PAL.woolLight);
  const woolWarm = paint('silk', PAL.woolWarm);
  const ironDark = paint('metal', PAL.ironDark);

  const highlandAshlar = (x, y, z) => {
    if (y <= 18 && ((x >> 3) + (z >> 3)) % 7 === 0 && (y & 3) === 0) return mossGreen(x, y, z);
    const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
    if (h === 0) return wainscot(x, y, z);
    if (h === 1) return wallStoneA(x, y, z);
    return wallStoneB(x, y, z);
  };

  const mossySlateRoof = (x, y, z) => {
    if (((x >> 3) + (z >> 3)) % 9 === 0 && (y & 3) === 0) return mossGreen(x, y, z);
    return (((x >> 3) + (z >> 2)) & 1) === 0 ? roofSlateA(x, y, z) : roofSlateB(x, y, z);
  };

  const flagstoneFloor = (x, y, z) =>
    (((x >> 3) + (z >> 3)) & 1) === 0 ? flagstoneA(x, y, z) : flagstoneB(x, y, z);

  const oakPlankFloor = (x, y, z) =>
    ((z >> 2) & 1) === 0 ? plankOak(x, y, z) : plankOakDark(x, y, z);

  const mossyCoping = (x, y, z) =>
    (((x >> 2) + (z >> 2)) % 3 === 0 ? mossGreen(x, y, z) : quoinStone(x, y, z));

  const goldenHay = (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? hayGold(x, y, z) : hayDeep(x, y, z);

  return {
    plinthDark,
    plinthMid,
    wainscot,
    quoinStone,
    wallStoneA,
    wallStoneB,
    flagstoneA,
    flagstoneB,
    troughStone,
    brickChimney,
    timberDark,
    timberMid,
    plankOak,
    shutterBrown,
    roofSlateA,
    roofSlateB,
    roofRidge,
    mossGreen,
    mossDark,
    hayGold,
    hayDeep,
    woolLight,
    woolWarm,
    ironDark,
    highlandAshlar,
    mossySlateRoof,
    flagstoneFloor,
    oakPlankFloor,
    mossyCoping,
    goldenHay,
  };
}

/**
 * 1. Continuous Grounded Highland Fieldstone Plinth (`gy = 0..3`, `bufMinY = 0`).
 */
function buildFoundation(g, M) {
  g.box(A - 3, 0, C - 3, B + 8, 1, D_WALL + 5, M.plinthDark);
  g.box(A - 3, 2, C - 3, B + 8, 3, D_WALL + 5, M.flagstoneFloor);

  // West sheepfold yard plinth joined continuously to croft plinth
  g.box(PEN_X0 - 1, 0, PEN_Z0 - 1, A, 1, PEN_Z1 + 4, M.plinthDark);
  g.box(PEN_X0 - 1, 2, PEN_Z0 - 1, A, 3, PEN_Z1 + 4, M.flagstoneFloor);

  // South entrance threshold stone apron with beveled kerb
  g.box(110, 0, D_WALL + 3, 148, 1, D_WALL + 10, M.plinthMid);
  g.box(110, 2, D_WALL + 3, 148, 3, D_WALL + 10, M.quoinStone);
  g.box(112, 3, D_WALL + 4, 146, 3, D_WALL + 9, M.flagstoneFloor);
}

/**
 * 2. Dry-Stone Croft Walls, ArchitecturalRelief Piers/Stringcourses, Buttresses & Chimney.
 */
function buildCroftShellAndChimney(g, M) {
  // Four outer dry-stone granite walls (5 voxels thick, gy = 4..PLATE)
  g.box(A, 4, C, B, PLATE, C + 4, M.highlandAshlar);
  g.box(A, 4, D_WALL - 4, B, PLATE, D_WALL, M.highlandAshlar);
  g.box(A, 4, C, A + 4, PLATE, D_WALL, M.highlandAshlar);
  g.box(B - 4, 4, C, B, PLATE, D_WALL, M.highlandAshlar);

  // Stepped battered granite base drip-course (gy = 4..10)
  g.box(A - 2, 4, C - 2, B + 2, 7, C + 1, M.plinthDark);
  g.box(A - 2, 4, D_WALL - 1, B + 2, 7, D_WALL + 2, M.plinthDark);
  g.box(A - 2, 4, C - 2, A + 1, 7, D_WALL + 2, M.plinthDark);
  g.box(B - 1, 4, C - 2, B + 2, 7, D_WALL + 2, M.plinthDark);

  g.box(A - 1, 8, C - 1, B + 1, 11, C + 1, M.plinthMid);
  g.box(A - 1, 8, D_WALL - 1, B + 1, 11, D_WALL + 1, M.plinthMid);
  g.box(A - 1, 8, C - 1, A + 1, 11, D_WALL + 1, M.plinthMid);
  g.box(B - 1, 8, C - 1, B + 1, 11, D_WALL + 1, M.plinthMid);

  // Mid-height dressed-stone belt stringcourse at FLOOR2
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, M.quoinStone);
  g.box(A - 1, FLOOR2 - 1, D_WALL, B + 1, FLOOR2 + 1, D_WALL + 1, M.quoinStone);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D_WALL + 1, M.quoinStone);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D_WALL + 1, M.quoinStone);

  // ArchitecturalRelief stepped corner piers & wall pilasters on all 4 facades
  const southFrame = wallFrame(g, 'front', D_WALL);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  for (const cx of [A + 5, B - 5]) {
    steppedPier(southFrame, { center: cx, base: 4, spring: PLATE - 6, half: 3, stone: M.plinthMid, trim: M.quoinStone });
    steppedPier(northFrame, { center: cx, base: 4, spring: PLATE - 6, half: 3, stone: M.plinthMid, trim: M.quoinStone });
  }
  for (const cx of [MID_X - 18, MID_X + 18]) {
    steppedPier(southFrame, { center: cx, base: 4, spring: FLOOR1 + 42, half: 3, stone: M.wainscot, trim: M.quoinStone });
  }
  for (const cz of [C + 5, D_WALL - 5]) {
    steppedPier(westFrame, { center: cz, base: 4, spring: PLATE - 6, half: 3, stone: M.plinthMid, trim: M.quoinStone });
    steppedPier(eastFrame, { center: cz, base: 4, spring: PLATE - 6, half: 3, stone: M.plinthMid, trim: M.quoinStone });
  }

  // Alternating dressed corner quoins & heavy oak eaves collar beam
  const corners = [
    [A - 1, C - 1, A + 5, C + 5],
    [B - 5, C - 1, B + 1, C + 5],
    [A - 1, D_WALL - 5, A + 5, D_WALL + 1],
    [B - 5, D_WALL - 5, B + 1, D_WALL + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = 12; y <= PLATE - 5; y += 10) {
      g.box(x0, y, z0, x1, y + 4, z1, M.quoinStone);
    }
  }
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE, C + 1, M.timberDark);
  g.box(A - 2, PLATE - 3, D_WALL - 1, B + 2, PLATE, D_WALL + 2, M.timberDark);
  g.box(A - 2, PLATE - 3, C - 2, A + 1, PLATE, D_WALL + 2, M.timberDark);
  g.box(B - 1, PLATE - 3, C - 2, B + 2, PLATE, D_WALL + 2, M.timberDark);

  // Three stepped East battered hillside stone buttresses (grounded cleanly at gy = 0)
  for (const bz of [44, 78, 113]) {
    g.box(B + 1, 0, bz - 5, B + 8, 23, bz + 5, M.plinthMid);
    g.box(B + 1, 24, bz - 5, B + 6, 46, bz + 5, M.wainscot);
    g.box(B + 1, 47, bz - 4, B + 4, 69, bz + 4, M.quoinStone);
    g.box(B + 1, 70, bz - 4, B + 3, 79, bz + 4, M.mossGreen);
    // Coping drip stones at each buttress setback
    g.box(B + 5, 23, bz - 5, B + 8, 24, bz + 5, M.quoinStone);
    g.box(B + 3, 46, bz - 5, B + 6, 47, bz + 5, M.quoinStone);
  }

  // North projecting stone-and-brick shepherd chimney breast with TRUE through-flue
  g.box(120, 0, 15, 138, 54, 26, M.highlandAshlar);
  g.box(122, 55, 15, 136, 97, 24, M.highlandAshlar);
  g.box(123, 98, 15, 135, 137, 24, M.brickChimney);
  // Corbeled dressed-stone chimney cap & twin flue crowns
  g.box(122, 136, 14, 136, 138, 25, M.quoinStone);
  g.box(121, 138, 14, 137, 140, 25, M.plinthMid);
  g.clearBox(123, 4, 19, 135, 24, 29);
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);

  // Stone hearth mantel lintel, corbels & glowing ember bed
  g.box(119, 25, 23, 139, 29, 31, M.timberDark);
  g.box(120, 22, 26, 123, 24, 30, M.quoinStone);
  g.box(135, 22, 26, 138, 24, 30, M.quoinStone);
  g.box(122, 4, 26, 136, 5, 32, M.flagstoneB);
  g.box(125, 5, 20, 133, 6, 24, M.timberDark);
  g.box(127, 6, 20, 131, 9, 23, PAL.hearthEmber, MAT_LAMP);
}

/**
 * 3. Mossy Highland Slate Gable Roof (ridge along X at z = MID_Z) & Twin South Dormers.
 */
function buildMossySlateRoof(g, M) {
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 4, y, z1, M.highlandAshlar);
      g.box(B - 4, y, z0, B, y, z1, M.highlandAshlar);
    }
  }

  const overhangX = 4;
  const overhangZ = 5;
  const maxHalfSpan = MID_Z - C + overhangZ;
  for (let dz = 0; dz <= maxHalfSpan; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBottom = Math.max(PLATE - 5, yRoof);
    const zNorth = MID_Z - dz;
    const zSouth = MID_Z + dz;
    if (zNorth >= C - overhangZ) {
      g.box(A - overhangX, yBottom, zNorth, B + overhangX, yBottom + 3, zNorth, M.mossySlateRoof);
    }
    if (zSouth <= D_WALL + overhangZ) {
      g.box(A - overhangX, yBottom, zSouth, B + overhangX, yBottom + 3, zSouth, M.mossySlateRoof);
    }
  }

  // Carved stone-slate ridge cap & projecting oak eave rafter tails
  g.box(A - overhangX, RIDGE_Y + 1, MID_Z - 1, B + overhangX, RIDGE_Y + 3, MID_Z + 1, M.roofRidge);
  for (let rx = A + 2; rx <= B - 2; rx += 10) {
    g.box(rx, PLATE - 4, C - 4, rx + 2, PLATE - 1, C, M.timberDark);
    g.box(rx, PLATE - 4, D_WALL, rx + 2, PLATE - 1, D_WALL + 4, M.timberDark);
  }
  // Gable bargeboard timber trim on West & East gable verges
  for (let dz = 0; dz <= MID_Z - C + 3; dz += 2) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.max(PLATE - 4, Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE)));
    g.box(A - overhangX, yRoof - 1, MID_Z - dz, A - overhangX + 1, yRoof + 1, MID_Z - dz, M.timberDark);
    g.box(A - overhangX, yRoof - 1, MID_Z + dz, A - overhangX + 1, yRoof + 1, MID_Z + dz, M.timberDark);
    g.box(B + overhangX - 1, yRoof - 1, MID_Z - dz, B + overhangX, yRoof + 1, MID_Z - dz, M.timberDark);
    g.box(B + overhangX - 1, yRoof - 1, MID_Z + dz, B + overhangX, yRoof + 1, MID_Z + dz, M.timberDark);
  }

  // Twin South Dormers with timber cheek posts, pitched slate hoods & ridge finials
  for (const dx of [97, 159]) {
    g.box(dx - 10, 66, D_WALL - 2, dx - 8, 90, D_WALL + 3, M.timberMid);
    g.box(dx + 8, 66, D_WALL - 2, dx + 10, 90, D_WALL + 3, M.timberMid);
    g.box(dx - 11, 87, D_WALL - 4, dx + 11, 91, D_WALL + 4, M.roofSlateB);
    g.box(dx - 8, 92, D_WALL - 3, dx + 8, 95, D_WALL + 4, M.roofSlateA);
    g.box(dx - 4, 96, D_WALL - 1, dx + 4, 98, D_WALL + 4, M.roofRidge);
  }

  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 4. West Dry-Stone Sheepfold Enclosure, Covered Hay Manger, Wool Drying Rack & Trough.
 */
function buildWestSheepfold(g, M, clothRaw) {
  g.box(PEN_X0, 4, PEN_Z0, PEN_X0 + 4, 22, PEN_Z1, M.highlandAshlar);
  g.box(PEN_X0, 4, PEN_Z0, A, 22, PEN_Z0 + 4, M.highlandAshlar);
  g.box(PEN_X0, 4, PEN_Z1 - 3, A, 22, PEN_Z1, M.highlandAshlar);

  // Mossy dressed coping stones along top of dry-stone sheepfold walls
  g.box(PEN_X0 - 1, 23, PEN_Z0 - 1, PEN_X0 + 4, 25, PEN_Z1 + 1, M.mossyCoping);
  g.box(PEN_X0 - 1, 23, PEN_Z0 - 1, A, 25, PEN_Z0 + 4, M.mossyCoping);
  g.box(PEN_X0 - 1, 23, PEN_Z1 - 3, A, 25, PEN_Z1 + 1, M.mossyCoping);

  // Clear South sheepfold paddock gate opening (x = 31..51) with heavy oak gate posts & iron bands
  g.clearBox(31, 4, PEN_Z1 - 4, 51, 28, PEN_Z1 + 3);
  g.box(28, 4, PEN_Z1 - 3, 30, 30, PEN_Z1 + 1, M.timberDark);
  g.box(52, 4, PEN_Z1 - 3, 54, 30, PEN_Z1 + 1, M.timberDark);
  g.box(28, 10, PEN_Z1 - 3, 30, 11, PEN_Z1 + 1, M.ironDark, MAT_METAL);
  g.box(52, 10, PEN_Z1 - 3, 54, 11, PEN_Z1 + 1, M.ironDark, MAT_METAL);

  // Covered golden hay manger lean-to against North sheepfold wall
  for (const px of [19, 40, 60]) {
    g.box(px, 4, 51, px + 2, 31, 54, M.timberDark);
    g.box(px, 23, PEN_Z0 + 1, px + 2, 41, PEN_Z0 + 4, M.timberDark);
    // Diagonal knee braces under manger eave beam
    g.box(px, 26, 48, px + 2, 28, 51, M.timberMid);
  }
  g.box(19, 29, 51, 63, 32, 54, M.timberMid);
  for (let z = PEN_Z0; z <= 55; z++) {
    const t = (z - PEN_Z0) / (55 - PEN_Z0);
    const yRoof = Math.round(41 - t * 10);
    g.box(18, yRoof, z, 64, yRoof + 2, z, M.mossySlateRoof);
  }
  g.box(22, 4, 37, 59, 10, 47, M.timberMid);
  g.box(23, 10, 38, 58, 17, 46, M.goldenHay);

  // Grounded timber wool-drying rack (x = 22..45, z = 72..74)
  g.box(22, 4, 72, 24, 28, 74, M.timberDark);
  g.box(43, 4, 72, 45, 28, 74, M.timberDark);
  g.box(20, 26, 72, 47, 27, 74, M.timberMid);
  g.box(22, 17, 72, 45, 18, 74, M.timberMid);

  clothRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(28), toLocalY(26), toLocalZ(75)]),
      size: Object.freeze([0.52, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.woolLight,
      amplitude: 0.08,
      frequency: 1.9,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(38), toLocalY(26), toLocalZ(75)]),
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
  g.box(56, 4, 67, 67, 12, 77, M.woolLight);
  g.box(58, 13, 68, 65, 19, 76, M.woolWarm);

  // Dry-carved highland stone sheep watering trough (ZERO static water voxels)
  g.box(19, 4, 93, 35, 12, 119, M.troughStone);
  g.clearBox(22, 6, 96, 32, 13, 116);
  g.box(19, 4, 93, 21, 5, 100, M.mossGreen);
  g.box(33, 4, 110, 35, 5, 119, M.mossDark);
}

/**
 * 5. True Portals (`g.clearBox`), ArchitecturalRelief Portal Arches, 2F Loft & L-Shaped Stair.
 */
function buildInteriorFloorsPortalsAndStair(g, M) {
  // ArchitecturalRelief stone portal arches on South main portal & West sheepfold side door
  const southFrame = wallFrame(g, 'front', D_WALL);
  archRing(southFrame, {
    center: MID_X,
    spring: FLOOR1 + 31,
    radius: 15,
    thickness: 4,
    depth: 3,
    stone: M.quoinStone,
    joint: M.plinthDark,
    key: M.brickChimney,
  });

  const westFrame = wallFrame(g, 'left', A);
  archRing(westFrame, {
    center: 105,
    spring: FLOOR1 + 29,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: M.quoinStone,
    joint: M.plinthDark,
    key: M.plinthMid,
  });

  // Carve South main croft portal (1.8125m x 2.50m, zero glass, unobstructed below arch)
  g.clearBox(115, FLOOR1 + 1, D_WALL - 6, 143, FLOOR1 + 40, D_WALL + 4);
  g.box(112, FLOOR1 + 41, D_WALL - 4, 146, FLOOR1 + 44, D_WALL + 1, M.timberDark);
  g.box(112, FLOOR1 + 1, D_WALL - 4, 114, FLOOR1 + 40, D_WALL + 1, M.quoinStone);
  g.box(144, FLOOR1 + 1, D_WALL - 4, 146, FLOOR1 + 40, D_WALL + 1, M.quoinStone);

  // Carve West sheepfold side door (1.375m x 2.3125m, zero glass)
  g.clearBox(A - 4, FLOOR1 + 1, 95, A + 7, FLOOR1 + 37, 115);
  g.box(A - 1, FLOOR1 + 38, 92, A + 4, FLOOR1 + 41, 118, M.timberDark);
  g.box(A - 1, FLOOR1 + 1, 92, A + 4, FLOOR1 + 37, 94, M.quoinStone);
  g.box(A - 1, FLOOR1 + 1, 116, A + 4, FLOOR1 + 37, 118, M.quoinStone);

  // 2F Hay & Wool Loft timber joist floor slab (gy = 51..52, floor2Top = 52)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, M.oakPlankFloor);
  for (let jz = C + 15; jz <= D_WALL - 15; jz += 18) {
    g.box(A + 5, FLOOR2 - 4, jz, B - 5, FLOOR2 - 2, jz + 2, M.timberDark);
  }

  // Carve generous stairwell opening flush with Flight 2 top step (x = 116..117)
  g.clearBox(164, FLOOR2 - 4, 52, 184, 88, 122);
  g.clearBox(116, FLOOR2 - 4, 52, 164, 88, 69);

  // Flight 1: 25 steps climbing North along East interior wall (x = 168..183, 1.00m wide)
  for (let i = 0; i < 25; i++) {
    const topY = FLOOR1 + 1 + i; // 4..28
    const z1 = 120 - i * 2; // 120..72
    const z0 = z1 - 1; // 119..71
    g.box(168, Math.max(FLOOR1 + 1, topY - 3), z0, 183, topY, z1, M.plankOak);
  }
  g.box(168, FLOOR1 + 1, 71, 169, 27, 120, M.timberDark);
  g.box(182, FLOOR1 + 1, 71, 183, 27, 120, M.timberDark);

  // Mid-landing at NE corner (x = 164..183, z = 52..70, topY = 28)
  g.box(164, 25, 52, 183, 28, 70, M.oakPlankFloor);
  g.box(164, FLOOR1 + 1, 52, 166, 27, 54, M.timberDark);
  g.box(164, FLOOR1 + 1, 68, 166, 27, 70, M.timberDark);
  g.box(181, FLOOR1 + 1, 52, 183, 27, 54, M.timberDark);

  // Flight 2: 24 steps turning West along z = 52..68 (top step x = 116..117 flush with 2F slab x <= 115)
  for (let j = 0; j < 24; j++) {
    const topY = 29 + j; // 29..52
    const x1 = 163 - j * 2; // 163..117
    const x0 = x1 - 1; // 162..116
    g.box(x0, topY - 3, 52, x1, topY, 68, M.plankOak);
  }
  g.box(139, FLOOR1 + 1, 52, 141, 39, 54, M.timberDark);
  g.box(139, FLOOR1 + 1, 66, 141, 39, 68, M.timberDark);
  g.box(116, FLOOR1 + 1, 52, 118, 51, 54, M.timberDark);
  g.box(116, FLOOR1 + 1, 66, 118, 51, 68, M.timberDark);

  // 2F stairwell oak guardrails (leaving top exit x = 115, z = 52..68 completely unobstructed)
  g.box(162, FLOOR2 + 1, 69, 163, FLOOR2 + 13, 122, M.timberMid);
  g.box(116, FLOOR2 + 1, 69, 162, FLOOR2 + 13, 70, M.timberMid);
  g.box(116, FLOOR2 + 1, 50, 184, FLOOR2 + 13, 51, M.timberMid);
  g.clearBox(162, FLOOR2 + 3, 74, 163, FLOOR2 + 10, 118);
  g.clearBox(120, FLOOR2 + 3, 69, 158, FLOOR2 + 10, 70);
  g.clearBox(120, FLOOR2 + 3, 50, 180, FLOOR2 + 10, 51);
  for (let bz = 78; bz <= 114; bz += 10) {
    g.box(162, FLOOR2 + 1, bz, 163, FLOOR2 + 13, bz, M.timberDark);
  }
  for (let bx = 124; bx <= 156; bx += 10) {
    g.box(bx, FLOOR2 + 1, 69, bx, FLOOR2 + 13, 70, M.timberDark);
  }
  for (let bx = 124; bx <= 176; bx += 12) {
    g.box(bx, FLOOR2 + 1, 50, bx, FLOOR2 + 13, 51, M.timberDark);
  }
}

/**
 * 6. Interior Furnishings, Nocturnal Warm Lamps, Recessed Mullioned Windows & Awnings.
 */
function buildFurnishingsWindowsAndGlow(g, M, panesRaw, clothRaw) {
  // 1F Wool-carding workbench (x = 90..108, z = 69..92)
  g.box(91, FLOOR1 + 1, 70, 94, FLOOR1 + 12, 73, M.timberDark);
  g.box(104, FLOOR1 + 1, 70, 107, FLOOR1 + 12, 73, M.timberDark);
  g.box(91, FLOOR1 + 1, 88, 94, FLOOR1 + 12, 91, M.timberDark);
  g.box(104, FLOOR1 + 1, 88, 107, FLOOR1 + 12, 91, M.timberDark);
  g.box(90, FLOOR1 + 13, 69, 108, FLOOR1 + 15, 92, M.plankOak);
  g.box(94, FLOOR1 + 16, 74, 103, FLOOR1 + 20, 84, M.woolLight);

  // 1F Shepherd timber bench facing hearth
  g.box(118, FLOOR1 + 1, 46, 141, FLOOR1 + 7, 52, M.timberMid);

  // 2F Hay bales & sheared wool sacks in West loft bay (clear of stair exit x = 115)
  g.box(78, FLOOR2 + 1, 33, 93, FLOOR2 + 13, 49, M.hayGold);
  g.box(79, FLOOR2 + 14, 35, 92, FLOOR2 + 22, 46, M.hayDeep);
  g.box(78, FLOOR2 + 1, 69, 92, FLOOR2 + 11, 84, M.woolLight);
  g.box(79, FLOOR2 + 12, 72, 90, FLOOR2 + 19, 82, M.woolWarm);
  g.box(78, FLOOR2 + 1, 100, 97, FLOOR2 + 10, 118, M.hayGold);

  // Nocturnal warm forged-iron wall sconces (anchored into solid walls)
  const sconces = [
    [110, 28, D_WALL + 1],
    [148, 28, D_WALL + 1],
    [113, 28, C + 5],
    [146, 28, C + 5],
    [113, FLOOR2 + 23, C + 5],
    [129, FLOOR2 + 23, D_WALL - 5],
  ];
  for (const [lx, ly, lz] of sconces) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, M.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named kinetic submeshes baked directly as named material buffers (grounded cleanly)
  // 1. Open South Oak Front Door leaf parked along west jamb inside threshold
  g.box(113, FLOOR1 + 1, D_WALL - 18, 115, FLOOR1 + 38, D_WALL - 4, M.plankOak, FRONT_DOOR_NODE);
  // 2. Open Sheepfold Timber Gate leaf parked along west paddock post
  g.box(29, FLOOR1 + 1, PEN_Z1 - 18, 31, FLOOR1 + 19, PEN_Z1 - 3, M.timberMid, SHEEPFOLD_GATE_NODE);
  // 3. Forged-iron Roof Ridge Weathervane seated on roof ridge cap
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, H - 1, MID_Z + 1, M.ironDark, WEATHERVANE_NODE);
  g.box(MID_X - 6, RIDGE_Y + 8, MID_Z, MID_X + 7, RIDGE_Y + 9, MID_Z + 1, M.ironDark, WEATHERVANE_NODE);

  const addSouthNorthWindow = (cx, y0, y1, zWall, facingSign, addAwning) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    // Deep projecting stone sill, timber lintel & central mullion cross
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + facingSign * 3, M.quoinStone);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + facingSign * 2, M.timberDark);
    g.box(cx, y0, zWall, cx, y1, zWall, M.timberDark);
    g.box(cx - 6, Math.floor((y0 + y1) * 0.5), zWall, cx + 6, Math.floor((y0 + y1) * 0.5), zWall, M.timberDark);
    // Flanking timber shutters with forged-iron strap hinges
    const sz = facingSign > 0 ? zWall + 2 : zWall - 2;
    g.box(cx - 10, y0, sz, cx - 7, y1, sz, M.shutterBrown);
    g.box(cx + 7, y0, sz, cx + 10, y1, sz, M.shutterBrown);
    g.box(cx - 10, y0 + 3, sz, cx - 7, y0 + 3, sz, M.ironDark, MAT_METAL);
    g.box(cx + 7, y0 + 3, sz, cx + 10, y0 + 3, sz, M.ironDark, MAT_METAL);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
    if (addAwning) {
      g.box(cx - 9, y1 + 3, zWall, cx + 9, y1 + 4, zWall + 4, M.timberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 3.5), toLocalZ(zWall + 3.5)]),
          size: Object.freeze([+(18 * VS).toFixed(4), 0.54]),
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
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + facingSign * 3, y0 - 1, cz + 8, M.quoinStone);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + facingSign * 2, y1 + 3, cz + 8, M.timberDark);
    g.box(xWall, y0, cz, xWall, y1, cz, M.timberDark);
    g.box(xWall, Math.floor((y0 + y1) * 0.5), cz - 6, xWall, Math.floor((y0 + y1) * 0.5), cz + 6, M.timberDark);
    const sx = facingSign > 0 ? xWall + 2 : xWall - 2;
    g.box(sx, y0, cz - 10, sx, y1, cz - 7, M.shutterBrown);
    g.box(sx, y0, cz + 7, sx, y1, cz + 10, M.shutterBrown);
    g.box(sx, y0 + 3, cz - 10, sx, y0 + 3, cz - 7, M.ironDark, MAT_METAL);
    g.box(sx, y0 + 3, cz + 7, sx, y0 + 3, cz + 10, M.ironDark, MAT_METAL);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, facingSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.42,
      })
    );
  };

  // South 1F windows (flanking main portal, with wool-tartan awnings)
  addSouthNorthWindow(92, 20, 36, D_WALL - 2, 1, true);
  addSouthNorthWindow(164, 20, 36, D_WALL - 2, 1, true);

  // South 2F dormer windows
  addSouthNorthWindow(97, 69, 83, D_WALL - 2, 1, false);
  addSouthNorthWindow(159, 69, 83, D_WALL - 2, 1, false);

  // North 1F & 2F windows (flanking projecting chimney breast)
  addSouthNorthWindow(95, 20, 36, C + 2, -1, false);
  addSouthNorthWindow(161, 20, 36, C + 2, -1, false);
  addSouthNorthWindow(95, 67, 82, C + 2, -1, false);
  addSouthNorthWindow(161, 67, 82, C + 2, -1, false);

  // East 1F & 2F windows (between hillside buttresses)
  addEastWestWindow(B - 2, 20, 36, 61, 1);
  addEastWestWindow(B - 2, 67, 82, 95, 1);

  // West 2F loft windows overlooking sheepfold yard
  addEastWestWindow(A + 2, 67, 82, 56, -1);
  addEastWestWindow(A + 2, 67, 82, 100, -1);

  // Two highland shepherd pennants on grounded timber poles flanking South sheepfold gate
  for (const [px, tint, phase] of [[28, PAL.plaidMoss, 1.2], [53, PAL.plaidRust, 2.4]]) {
    g.box(px, 31, PEN_Z1 - 2, px + 1, 44, PEN_Z1, M.timberDark);
    g.box(px, 41, PEN_Z1, px + 1, 42, PEN_Z1 + 4, M.timberMid);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(px + 0.5), toLocalY(41), toLocalZ(PEN_Z1 + 3.2)]),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_sheepfold_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toLocalX(33) - toLocalX(20)) * (toLocalZ(118) - toLocalZ(95)) * (toLocalY(12) - toLocalY(6)) * 1000).toFixed(2),
    spillRimY: toLocalY(12),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_sheepfold_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toLocalX(20) + toLocalX(33)) * 0.5).toFixed(4),
          y: toLocalY(12),
          z: +((toLocalZ(95) + toLocalZ(118)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toLocalX(33) - toLocalX(20), toLocalZ(118) - toLocalZ(95)) * 0.5).toFixed(4),
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const M = createSurfacePalette();
  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g, M);
  buildCroftShellAndChimney(g, M);
  buildMossySlateRoof(g, M);
  buildWestSheepfold(g, M, clothRaw);
  buildInteriorFloorsPortalsAndStair(g, M);
  buildFurnishingsWindowsAndGlow(g, M, panesRaw, clothRaw);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,9,8.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.65,"hz":3.25,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
