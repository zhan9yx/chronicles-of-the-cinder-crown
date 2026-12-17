/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_hotspring_bathhouse_inn.js
 * Phase 3 Wave P3B24 Seat 4 Dedicated Architecture Module:
 * `c6_guild_hotspring_bathhouse_inn` (Hotspring Bathhouse Inn / 温泉浴场旅馆)
 *
 * Hinoki Cedar & Limestone Hotspring Bathhouse Inn Architecture:
 *  1. Preserves the signature grey-limestone thermal foundation plinth, two-story hinoki cedar
 *     half-timber bathhouse inn, deep overhanging slate gable roof with louvered steam-vent
 *     cupola, welcome indigo noren curtains, north hollow-flue boiler chimney, and rock-rimmed
 *     east open-air thermal bath courtyard with dry-carved stone pool cavity.
 *  2. Fixes `levels_disconnected`: carves unobstructed South main inn entrance portal, East
 *     courtyard bath archway, and North service door via `g.clearBox` (zero glass in passage),
 *     and builds a continuous 1:2 walkable two-flight L-shaped solid cedar staircase with flush
 *     stairwell top edge linking 1F Reception & Bath Access Hall (`+0.16m`) to 2F Tatami Guest
 *     Gallery (`+3.28m`) with >= 2.0m headroom throughout.
 *  3. Uses official 3D `waterLayout` v2 (`version: 2`, `pools` + `flows`) for the open-air
 *     thermal pool and bamboo spout cascade (ZERO baked water voxels);
 *     adds nocturnal garden stone lanterns, portico lanterns, hearth embers, cupola glow
 *     (`emissive_lamp`), 14 warm shoji `glassPanes`, 6 noren `clothParts` (strict `pin: 'top'`),
 *     3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots` sum = 16), and
 *     full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_hotspring_bathhouse_inn';

const VS = 0.08;
const W = 168;
const H = 124;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main 2-Story Inn Block (x = 16..118, z = 16..106) + East Open-Air Bath Courtyard (x = 118..156, z = 22..102)
const A = 16;
const B = 118;
const C = 16;
const D_WALL = 106;
const COURT_B = 156;
const COURT_C = 22;
const COURT_D = 102;
const MID_X = 67;
const MID_Z = 61;

const FLOOR1 = 2; // +0.16m 1F reception, changing hall & courtyard deck
const FLOOR2 = 41; // +3.28m 2F tatami guest gallery
const PLATE = 80; // +6.40m slate roof eaves plate
const RIDGE_Y = 106; // +8.48m gable roof ridge
const LOUVER_TOP = 116; // +9.28m steam-vent cupola top
const CHIMNEY_TOP = 120; // +9.60m north thermal boiler chimney

// North thermal boiler hollow vertical flue (clear of West-North staircase x = 20..73)
const FLUE = Object.freeze({ x0: 91, x1: 95, z0: 12, z1: 15, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'bathhouse_cedar_door';
const SPOUT_SHISHI_NODE = 'bathhouse_spout_shishi';
const RIDGE_VANE_NODE = 'bathhouse_ridge_vane';

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'east_open_air_thermal_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(128), toLocalZ(38)]),
        Object.freeze([toLocalX(146), toLocalZ(38)]),
        Object.freeze([toLocalX(146), toLocalZ(86)]),
        Object.freeze([toLocalX(128), toLocalZ(86)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(8.5),
      rimY: toLocalY(10),
      waveM: 0.025,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'thermal_bamboo_spout_cascade',
      kind: 'cascade',
      source: Object.freeze([toLocalX(137), toLocalY(14), toLocalZ(38)]),
      receiver: 'east_open_air_thermal_pool',
      landingXZ: Object.freeze([toLocalX(137), toLocalZ(42)]),
      widthM: 0.32,
      spanXZ: 0.36,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: COURT_B,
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
  id: 'north_thermal_boiler_hearth',
  roomId: 'ground_bathhouse_reception_1f',
  positionMeters: Object.freeze([toLocalX(93), toLocalY(6), toLocalZ(18)]),
  flueExitMeters: Object.freeze([toLocalX(93), toLocalY(FLUE.topY), toLocalZ(13.5)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '温泉浴场旅馆',
  nameEn: 'Hotspring Bathhouse Inn',
  lore: '坐落于边疆公会温泉脉畔的灰岩桧木双层浴场旅馆，东院围砌露天火山岩温泉汤池与竹筒引泉，主屋高悬靛蓝门帘与透气天窗脊顶，一层迎客更衣通汤池，二层设桧木榻榻米休憩客廊。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_hotspring_bathhouse_inn',
  polityId: 'kingdom_morningstar',
  massingTopology: 'courtyard_wing',
  defaultConditionGrade: 'serene_sanctuary',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((COURT_B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'buildings_civic',
    'adventurer_guild',
    'hotspring',
    'bathhouse_inn',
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
      id: 'south_inn_main_portal',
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
      id: 'east_bath_courtyard_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: 61,
      widthCells: 23,
      heightCells: 29,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'west_l_hinoki_inn_stair_1f_to_2f',
      fromRoom: 'ground_bathhouse_reception_1f',
      toRoom: 'upper_tatami_guest_gallery_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout,
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_thermal_boiler_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(93), y: toLocalY(6), z: toLocalZ(13.5) }),
    outlet: Object.freeze({ x: toLocalX(93), y: toLocalY(FLUE.topY), z: toLocalZ(13.5) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bathhouse_reception_1f',
      name: '一层温泉迎客大堂与更衣通廊',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'east_open_air_thermal_courtyard',
      name: '东侧石砌露天温泉汤池院',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(B + 2), y: FLOOR1_M, z: toLocalZ(COURT_C + 2) }),
        max: Object.freeze({ x: toLocalX(COURT_B - 2), y: FLOOR2_M, z: toLocalZ(COURT_D - 2) }),
      }),
    }),
    Object.freeze({
      id: 'upper_tatami_guest_gallery_2f',
      name: '二层桧木榻榻米休憩客房回廊',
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
    id: 'bathhouse_cedar_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(55), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'bathhouse_spout_shishi',
    node: SPOUT_SHISHI_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(137), toLocalY(14), toLocalZ(36)]),
    amplitudeRad: 0.24,
    speedRadPerSec: 1.2,
  }),
  Object.freeze({
    id: 'bathhouse_ridge_vane',
    node: RIDGE_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP + 1), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.38,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'guild_hotspring_bathhouse_inn',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'bathhouse_linen_lockers',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_bathhouse_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_thermal_pool_spout',
      kind: 'water',
      position: Object.freeze({ x: toLocalX(123), y: FLOOR1_M, z: toLocalZ(61) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: FLOOR1_M, z: toLocalZ(61) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: FLOOR1_M, z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(61) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_inn_reception_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(72) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(84) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_changing_robe_cubbies',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(94), y: FLOOR1_M, z: toLocalZ(88) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: FLOOR1_M, z: toLocalZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: FLOOR1_M, z: toLocalZ(84) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_guest_loft_linen_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(62) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: FLOOR2_M, z: toLocalZ(62) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: FLOOR2_M, z: toLocalZ(62) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR2_M, z: toLocalZ(66) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_bathhouse_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_bathhouse_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'thermal_pool_spout',
      kind: 'water',
      node: SPOUT_SHISHI_NODE,
      socket: 'sock_thermal_pool_spout',
      at: Object.freeze([toLocalX(137), toLocalY(14), toLocalZ(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_reception_counter',
      kind: 'counter',
      socket: 'sock_inn_reception_counter',
      at: Object.freeze([toLocalX(62), toLocalY(FLOOR1 + 12), toLocalZ(68)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'changing_robe_cubbies',
      kind: 'storage',
      socket: 'sock_changing_robe_cubbies',
      accepts: Object.freeze(['bath_robe', 'linen_towel', 'mineral_salt', 'soap_bar']),
      slots: 8,
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR1 + 10), toLocalZ(88)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guest_loft_linen_chest',
      kind: 'storage',
      socket: 'sock_guest_loft_linen_chest',
      accepts: Object.freeze(['tea_set', 'silk_pillow', 'herb_sachet', 'guest_ledger']),
      slots: 8,
      at: Object.freeze([toLocalX(104), toLocalY(FLOOR2 + 8), toLocalZ(62)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Grey-Limestone Thermal Base, Hinoki Cedar, Warm Shoji Plaster, Tatami & Indigo Noren Palette
const PAL = Object.freeze({
  basaltDark: 0x454a4f,
  limestoneA: 0x73797f,
  limestoneB: 0x878d94,
  mossStone: 0x5c6e58,
  plasterShoji: 0xefe8d8,
  plasterShade: 0xdcd3bf,
  hinokiDark: 0x593923,
  hinokiMid: 0x8a5e3b,
  hinokiLight: 0xb08256,
  tatamiStraw: 0xc9be8d,
  tatamiTrim: 0x3b4d3f,
  bambooGreen: 0x628046,
  slateRoofA: 0x353e47,
  slateRoofB: 0x2b323a,
  ridgeCopper: 0x4c7870,
  norenIndigo: 0x263f6b,
  norenOchre: 0xc48b3b,
  ironDark: 0x2c3036,
  bronzeWarm: 0xc99c42,
  shojiWarm: 0xffd88c,
  lanternWarm: 0xffe49e,
  boilerEmber: 0xff6e24,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function limestoneAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.limestoneA;
  if (h === 1) return PAL.limestoneB;
  return PAL.mossStone;
}

function slateTile(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateRoofA : PAL.slateRoofB;
}

function hinokiPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.hinokiLight : shadeColorHex(PAL.hinokiLight, 0.92);
}

/**
 * 1. Grounded Thermal Foundation, East Open-Air Rock-Rimmed Pool Courtyard (Dry Basin) & Garden Lanterns.
 */
function buildFoundationAndThermalCourtyard(g) {
  // Continuous grounded basalt & limestone slab covering inn + east bath courtyard (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 4, 0, C - 4, COURT_B + 4, 1, D_WALL + 10, PAL.basaltDark);
  g.box(A - 4, 2, C - 4, COURT_B + 4, 2, D_WALL + 10, limestoneAshlar);
  // Warm hinoki timber floor inside 1F inn block
  g.box(A + 2, 2, C + 2, B - 2, 2, D_WALL - 2, hinokiPlank);

  // East Open-Air Thermal Bath Courtyard Perimeter Dwarf Walls (`x = B..COURT_B`, `z = COURT_C..COURT_D`)
  g.box(B, 3, COURT_C, COURT_B, 22, COURT_C + 2, limestoneAshlar);
  g.box(B, 3, COURT_D - 2, COURT_B, 22, COURT_D, limestoneAshlar);
  g.box(COURT_B - 2, 3, COURT_C, COURT_B, 22, COURT_D, limestoneAshlar);
  // Slate coping cap along courtyard privacy walls
  g.box(B, 23, COURT_C - 1, COURT_B + 1, 24, COURT_C + 3, slateTile);
  g.box(B, 23, COURT_D - 3, COURT_B + 1, 24, COURT_D + 1, slateTile);
  g.box(COURT_B - 3, 23, COURT_C - 1, COURT_B + 1, 24, COURT_D + 1, slateTile);

  // Dry-Carved Stone Thermal Pool Curb (`x = 125..149`, `z = 35..89`, rim `y = 3..10`, ZERO baked water voxels)
  g.box(125, 3, 35, 149, 10, 89, limestoneAshlar);
  g.clearBox(128, 3, 38, 146, 12, 86);
  // North stone-and-bamboo thermal spring spout pier (`x = 135..139`, `z = 30..37`, `y = 3..13`)
  g.box(135, 3, 30, 139, 13, 37, PAL.mossStone);

  // Twin Grounded Stone Garden Lanterns (`toro`) beside thermal pool (`y = 3..15`, grounded on `y = 2`)
  for (const [lx, lz] of [[123, 34], [151, 90]]) {
    g.box(lx - 1, 3, lz - 1, lx + 1, 10, lz + 1, PAL.limestoneA);
    g.box(lx - 2, 11, lz - 2, lx + 2, 11, lz + 2, PAL.limestoneB);
    g.box(lx - 1, 12, lz - 1, lx + 1, 14, lz + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx - 2, 15, lz - 2, lx + 2, 16, lz + 2, slateTile);
  }
}

/**
 * 2. Two-Story Hinoki Cedar & Plaster Bathhouse Inn Shell, Boiler Flue & Steam-Vent Gable Roof.
 */
function buildInnShellAndRoof(g) {
  // 1F Limestone Dado (`y = 3..14`) + Warm Plaster & Hinoki Walls (`y = 15..PLATE`)
  g.box(A, 3, C, B, 14, C + 3, limestoneAshlar);
  g.box(A, 3, D_WALL - 3, B, 14, D_WALL, limestoneAshlar);
  g.box(A, 3, C, A + 3, 14, D_WALL, limestoneAshlar);
  g.box(B - 3, 3, C, B, 14, D_WALL, limestoneAshlar);

  g.box(A, 15, C, B, PLATE, C + 3, PAL.plasterShoji);
  g.box(A, 15, D_WALL - 3, B, PLATE, D_WALL, PAL.plasterShoji);
  g.box(A, 15, C, A + 3, PLATE, D_WALL, PAL.plasterShoji);
  g.box(B - 3, 15, C, B, PLATE, D_WALL, PAL.plasterShoji);

  // Hinoki cedar half-timber belt courses & vertical posts
  for (const by of [14, FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.hinokiDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.hinokiDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.hinokiDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.hinokiDark);
  }
  for (let tx = A; tx <= B; tx += 17) {
    const x1 = Math.min(B, tx + 2);
    g.box(tx, 15, C - 1, x1, PLATE, C + 1, PAL.hinokiDark);
    g.box(tx, 15, D_WALL - 1, x1, PLATE, D_WALL + 1, PAL.hinokiDark);
  }
  for (let tz = C; tz <= D_WALL; tz += 18) {
    const z1 = Math.min(D_WALL, tz + 2);
    g.box(A - 1, 15, tz, A + 1, PLATE, z1, PAL.hinokiDark);
    g.box(B - 1, 15, tz, B + 1, PLATE, z1, PAL.hinokiDark);
  }

  // South Hinoki Cedar Entrance Portico with Noren Beam (`x = 50..84`, `z = D_WALL + 1..D_WALL + 8`)
  g.box(50, 3, D_WALL + 5, 53, 36, D_WALL + 8, PAL.hinokiDark);
  g.box(81, 3, D_WALL + 5, 84, 36, D_WALL + 8, PAL.hinokiDark);
  g.box(49, 36, D_WALL, 85, 38, D_WALL + 9, PAL.hinokiMid);
  for (let dz = 0; dz <= 8; dz++) {
    const py = 42 - Math.floor(dz * 0.5);
    g.box(48, py, D_WALL + dz, 86, py + 1, D_WALL + dz, slateTile);
  }

  // North Thermal Boiler Hearth & Hollow Vertical Chimney (`x = 87..99`, `z = 10..19`)
  g.box(87, 0, 10, 99, 44, 19, limestoneAshlar);
  g.box(88, 45, 10, 98, CHIMNEY_TOP, 18, limestoneAshlar);
  g.box(87, CHIMNEY_TOP - 2, 9, 99, CHIMNEY_TOP, 19, PAL.limestoneB);
  g.clearBox(89, 3, 13, 97, 18, 21);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(90, 3, 14, 96, 6, 18, PAL.ironDark, MAT_METAL);
  g.box(91, 6, 14, 95, 8, 17, PAL.boilerEmber, MAT_LAMP);

  // Steep Dark-Slate Gable Roof with Overhanging Cedar Eaves (ridge along X at z = MID_Z = 61)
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
  const ov = 4;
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
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.ridgeCopper);

  // Louvered Steam-Vent Clerestory Ridge Cupola (`y = RIDGE_Y - 2..LOUVER_TOP`)
  g.box(MID_X - 11, RIDGE_Y - 2, MID_Z - 8, MID_X + 11, RIDGE_Y + 4, MID_Z + 8, PAL.hinokiDark);
  g.box(MID_X - 7, RIDGE_Y + 5, MID_Z - 5, MID_X + 7, LOUVER_TOP - 2, MID_Z + 5, PAL.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - 9, MID_Z - 6], [MID_X + 9, MID_Z - 6],
    [MID_X - 9, MID_Z + 6], [MID_X + 9, MID_Z + 6],
  ]) {
    g.box(cx - 1, RIDGE_Y + 5, cz - 1, cx + 1, LOUVER_TOP - 2, cz + 1, PAL.hinokiMid);
  }
  g.box(MID_X - 12, LOUVER_TOP - 1, MID_Z - 9, MID_X + 12, LOUVER_TOP, MID_Z + 9, slateTile);
  g.box(MID_X - 6, LOUVER_TOP + 1, MID_Z - 4, MID_X + 6, LOUVER_TOP + 1, MID_Z + 4, PAL.ridgeCopper);

  // Re-clear North boiler flue cleanly through roof slope
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Tatami Floor & Continuous 1:2 Two-Flight Hinoki Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Main Inn Entrance Portal (`x = 55..79`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(55, 3, D_WALL - 4, 79, 35, D_WALL + 4);
  g.box(53, 3, D_WALL - 3, 54, 35, D_WALL + 2, PAL.hinokiDark);
  g.box(80, 3, D_WALL - 3, 81, 35, D_WALL + 2, PAL.hinokiDark);
  g.box(53, 36, D_WALL - 3, 81, 38, D_WALL + 2, PAL.hinokiMid);

  // Carve East Bath Courtyard Archway (`z = 50..72`, `y = 3..31`, 1.84m x 2.32m, zero glass)
  g.clearBox(B - 4, 3, 50, B + 4, 31, 72);
  g.box(B - 3, 3, 48, B + 1, 31, 49, PAL.hinokiDark);
  g.box(B - 3, 3, 73, B + 1, 31, 74, PAL.hinokiDark);
  g.box(B - 3, 32, 48, B + 1, 34, 74, PAL.hinokiMid);

  // 2F Tatami Guest Gallery Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, hinokiPlank);
  g.box(74, FLOOR2, 38, 110, FLOOR2, 94, PAL.tatamiStraw);
  g.box(74, FLOOR2, 38, 110, FLOOR2, 39, PAL.tatamiTrim);
  g.box(74, FLOOR2, 93, 110, FLOOR2, 94, PAL.tatamiTrim);

  // --- Continuous 1:2 Walkable L-Shaped Hinoki Staircase (`1F y = 2 -> 2F y = 41`) along West & North walls ---
  // Carve 2F stairwell opening flush with West/North walls (`x = 20`, `z = 20`) & top step (`x = 72..73`)
  g.clearBox(20, FLOOR2 - 3, 20, 34, FLOOR2 + 34, 73);
  g.clearBox(33, FLOOR2 - 3, 20, 71, FLOOR2 + 34, 34);

  // Flight 1A: climbing North along West interior wall (`x = 20..33`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 72 down to z = 35
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 72 - i * 2;
    const z0 = z1 - 1;
    g.box(20, Math.max(3, topY - 2), z0, 33, topY, z1, PAL.hinokiLight);
  }
  g.box(20, 3, 35, 21, 20, 72, PAL.hinokiDark);
  g.box(32, 3, 35, 33, 20, 72, PAL.hinokiDark);

  // Mid-landing at NW corner (`x = 20..33`, `z = 20..34`, `topY = 21`)
  g.box(20, 19, 20, 33, 21, 34, hinokiPlank);
  g.box(20, 3, 20, 22, 20, 22, PAL.hinokiDark);
  g.box(31, 3, 20, 33, 20, 22, PAL.hinokiDark);
  g.box(31, 3, 32, 33, 20, 34, PAL.hinokiDark);

  // Flight 1B: turning East along North interior wall (`z = 20..34`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 34 up to x = 73 (flush with 2F slab `x = 72..114`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x0 = 34 + j * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(3, topY - 2), 20, x1, topY, 34, PAL.hinokiLight);
  }
  g.box(52, 3, 20, 54, 30, 22, PAL.hinokiDark);
  g.box(52, 3, 32, 54, 30, 34, PAL.hinokiDark);
  g.box(71, 3, 20, 73, 40, 22, PAL.hinokiDark);
  g.box(71, 3, 32, 73, 40, 34, PAL.hinokiDark);

  // 2F stairwell hinoki guardrail (leaving top exit `x = 72..114, z = 20..34` unobstructed)
  g.box(34, FLOOR2 + 1, 35, 35, FLOOR2 + 10, 73, PAL.hinokiMid);
  g.box(35, FLOOR2 + 1, 35, 71, FLOOR2 + 10, 36, PAL.hinokiMid);
}

/**
 * 4. Reception Counter, Robe Cubbies, Tatami Tables, Nocturnal Lanterns, Shoji Windows & Kinetics.
 */
function buildInnPropsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Hinoki Reception Ledger Counter (`x = 50..74`, `z = 62..70`) & Warm Desk Lantern
  g.box(50, 3, 62, 74, 12, 70, PAL.hinokiDark);
  g.box(49, 12, 61, 75, 13, 71, PAL.hinokiLight);
  g.box(61, 14, 65, 62, 16, 66, PAL.lanternWarm, MAT_LAMP);

  // 1F Changing Robe Cubbies (`x = 98..112`, `z = 82..94`)
  g.box(98, 3, 82, 112, 18, 94, PAL.hinokiMid);
  g.box(99, 10, 84, 111, 11, 92, PAL.hinokiLight);

  // 2F Low Cedar Tea Table (`x = 78..92`, `z = 66..78`) & Linen Chest (`x = 100..110`, `z = 54..70`)
  g.box(78, FLOOR2 + 1, 66, 92, FLOOR2 + 6, 78, PAL.hinokiDark);
  g.box(84, FLOOR2 + 7, 71, 85, FLOOR2 + 9, 72, PAL.lanternWarm, MAT_LAMP);
  g.box(100, FLOOR2 + 1, 54, 110, FLOOR2 + 9, 70, PAL.hinokiMid);

  // Nocturnal Portico Lanterns & 2F Interior Wall Sconces (all anchored into solid timber/plaster)
  for (const [lx, ly, lz] of [
    [51, 22, D_WALL + 9],
    [83, 22, D_WALL + 9],
    [52, FLOOR2 + 18, D_WALL - 4],
    [82, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Hinoki Cedar Door leaf parked inside west jamb
  g.box(53, 3, D_WALL - 16, 55, 34, D_WALL - 4, PAL.hinokiLight, FRONT_DOOR_NODE);
  // 2. Bamboo Thermal Spout Clapper mounted directly atop North spout pier (`y = 14..16`, touches `y = 13`)
  g.box(136, 14, 34, 138, 16, 40, PAL.bambooGreen, SPOUT_SHISHI_NODE);
  // 3. Bronze Steam-Cupola Wind Finial atop roof louver (`y = LOUVER_TOP + 2..LOUVER_TOP + 8`)
  g.box(MID_X, LOUVER_TOP + 2, MID_Z, MID_X + 1, LOUVER_TOP + 8, MID_Z + 1, PAL.bronzeWarm, RIDGE_VANE_NODE);
  g.box(MID_X - 4, LOUVER_TOP + 5, MID_Z, MID_X + 5, LOUVER_TOP + 6, MID_Z + 1, PAL.bronzeWarm, RIDGE_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.hinokiDark);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.hinokiDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.shojiWarm,
        emissive: 0.56,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.hinokiDark);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.hinokiDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.shojiWarm,
        emissive: 0.52,
      })
    );
  };

  // 12 Warm Shoji/Lattice Windows (clear of South door, East bath arch & North boiler chimney)
  addNSWin(34, 16, 28, D_WALL - 1, 1);
  addNSWin(100, 16, 28, D_WALL - 1, 1);
  addNSWin(34, 54, 66, D_WALL - 1, 1);
  addNSWin(67, 54, 66, D_WALL - 1, 1);
  addNSWin(100, 54, 66, D_WALL - 1, 1);
  addNSWin(44, 16, 28, C + 1, -1);
  addNSWin(44, 54, 66, C + 1, -1);
  addNSWin(72, 54, 66, C + 1, -1);
  addEWWin(A + 1, 16, 28, 61, -1);
  addEWWin(A + 1, 54, 66, 61, -1);
  addEWWin(B - 1, 54, 66, 44, 1);
  addEWWin(B - 1, 54, 66, 80, 1);

  // 2 Steam-Vent Cupola Warm Clerestory Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 4), toLocalZ(MID_Z + 6)]),
      size: Object.freeze([0.88, 0.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 4), toLocalZ(MID_Z - 6)]),
      size: Object.freeze([0.88, 0.52]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.62,
    })
  );

  // 6 Indigo & Warm-Ochre Noren Entrance Curtains & Courtyard Banners (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, ry, tint, phase] of [
    [60, 35, D_WALL + 8, 0, PAL.norenIndigo, 0.3],
    [67, 35, D_WALL + 8, 0, PAL.norenIndigo, 0.9],
    [74, 35, D_WALL + 8, 0, PAL.norenIndigo, 1.5],
    [51, 35, D_WALL + 9, 0, PAL.norenOchre, 2.2],
    [83, 35, D_WALL + 9, 0, PAL.norenOchre, 2.9],
    [B + 2, 31, 61, Math.PI * 0.5, PAL.norenIndigo, 3.6],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.5, 0.72]),
        rotation: Object.freeze([0, ry, 0]),
        pin: 'top',
        tint,
        amplitude: 0.08,
        frequency: 1.7,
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
  const targets = new Set([FRONT_DOOR_NODE, SPOUT_SHISHI_NODE, RIDGE_VANE_NODE]);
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

  buildFoundationAndThermalCourtyard(g);
  buildInnShellAndRoof(g);
  buildPortalsFloorAndStair(g);
  buildInnPropsLightingAndKinetics(g, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    waterLayout,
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  kineticParts,
  build,
});
