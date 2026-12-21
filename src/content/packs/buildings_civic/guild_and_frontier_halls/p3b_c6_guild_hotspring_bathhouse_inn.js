/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_hotspring_bathhouse_inn.js
 * Phase 3 Wave P3B24 Seat 4 Dedicated Architecture Module (Unified Variant B 0.0625m Upgrade):
 * `c6_guild_hotspring_bathhouse_inn` (Hotspring Bathhouse Inn / 温泉浴场旅馆)
 *
 * Hinoki Cedar & Limestone Hotspring Bathhouse Inn Architecture:
 *  1. Unified 0.0625m (1/16m) thermal limestone & hinoki cedar lattice (`S = 1.28`) with `paint()`
 *     surface craft and `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) across the
 *     two-story bathhouse inn, arched South entrance & East bath courtyard archway, stepped piers,
 *     corbeled north boiler chimney cap, overhanging rafter tails, ribbed dark-slate gable roof,
 *     louvered steam-vent cupola, and rock-rimmed east open-air thermal bath courtyard.
 *  2. Continuous 1:2 walkable two-flight L-shaped solid cedar staircase linking 1F Reception & Bath
 *     Access Hall (`+0.1875m`) to 2F Tatami Guest Gallery (`+3.25m`) with >= 2.0m headroom.
 *  3. Preserves official 3D `waterLayout` v2 (`pools` + `flows`, zero baked water voxels), nocturnal
 *     lanterns & embers (`emissive_lamp`), 14 warm shoji `glassPanes`, 6 noren `clothParts`, 3 named
 *     `kineticParts`, `storageProfile` (16 slots), and all top-level static exports.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_hotspring_bathhouse_inn';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 216;
const H = 162;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main 2-Story Inn Block + East Open-Air Bath Courtyard
const A = sc(16); // 20
const B = sc(118); // 151
const C = sc(16); // 20
const D_WALL = sc(106); // 136
const COURT_B = sc(156); // 200
const COURT_C = sc(22); // 28
const COURT_D = sc(102); // 131
const MID_X = sc(67); // 86
const MID_Z = sc(61); // 78

const FLOOR1 = 3; // +0.1875m 1F reception, changing hall & courtyard deck
const FLOOR2 = sc(41); // 52 -> +3.25m 2F tatami guest gallery
const PLATE = sc(80); // 102 -> +6.375m slate roof eaves plate
const RIDGE_Y = sc(106); // 136 -> +8.50m gable roof ridge
const LOUVER_TOP = sc(116); // 148 -> +9.25m steam-vent cupola top
const CHIMNEY_TOP = sc(120); // 154 -> +9.625m north thermal boiler chimney

// North thermal boiler hollow vertical flue
const FLUE = Object.freeze({ x0: sc(91), x1: sc(95), z0: sc(12), z1: sc(15), topY: CHIMNEY_TOP + 3 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'bathhouse_cedar_door';
const SPOUT_SHISHI_NODE = 'bathhouse_spout_shishi';
const RIDGE_VANE_NODE = 'bathhouse_ridge_vane';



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
  positionMeters: Object.freeze([toLocalX(sc(93)), toLocalY(sc(6)), toLocalZ(sc(18))]),
  flueExitMeters: Object.freeze([toLocalX(sc(93)), toLocalY(FLUE.topY), toLocalZ(sc(13.5))]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

const DOOR_W_CELLS = sc(25); // 32
const DOOR_H_CELLS = sc(33); // 42
const EAST_ARCH_W = sc(23); // 29
const EAST_ARCH_H = sc(29); // 37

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
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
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
      id: 'south_inn_main_portal',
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
      id: 'east_bath_courtyard_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: EAST_ARCH_W,
      heightCells: EAST_ARCH_H,
      clearWidthM: +(EAST_ARCH_W * VS).toFixed(4),
      clearHeightM: +(EAST_ARCH_H * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'west_l_hinoki_inn_stair_1f_to_2f',
      fromRoom: 'ground_bathhouse_reception_1f',
      toRoom: 'upper_tatami_guest_gallery_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_thermal_boiler_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(sc(93)), y: toLocalY(sc(6)), z: toLocalZ(sc(13.5)) }),
    outlet: Object.freeze({ x: toLocalX(sc(93)), y: toLocalY(FLUE.topY), z: toLocalZ(sc(13.5)) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bathhouse_reception_1f',
      name: '一层温泉迎客大堂与更衣通廊',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'east_open_air_thermal_courtyard',
      name: '东侧石砌露天温泉汤池院',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(B + 3), y: FLOOR1_M, z: toLocalZ(COURT_C + 3) }),
        max: Object.freeze({ x: toLocalX(COURT_B - 3), y: FLOOR2_M, z: toLocalZ(COURT_D - 3) }),
      }),
    }),
    Object.freeze({
      id: 'upper_tatami_guest_gallery_2f',
      name: '二层桧木榻榻米休憩客房回廊',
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
    id: 'bathhouse_cedar_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(55)), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'bathhouse_spout_shishi',
    node: SPOUT_SHISHI_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sc(137)), toLocalY(sc(14)), toLocalZ(sc(36))]),
    amplitudeRad: 0.24,
    speedRadPerSec: 1.2,
  }),
  Object.freeze({
    id: 'bathhouse_ridge_vane',
    node: RIDGE_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP + 2), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_thermal_pool_spout',
      kind: 'water',
      position: Object.freeze({ x: toLocalX(sc(123)), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(112)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(123)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(110)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_inn_reception_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(sc(62)), y: FLOOR1_M, z: toLocalZ(sc(72)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: FLOOR1_M, z: toLocalZ(sc(82)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: FLOOR1_M, z: toLocalZ(sc(72)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_changing_robe_cubbies',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(94)), y: FLOOR1_M, z: toLocalZ(sc(88)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR1_M, z: toLocalZ(sc(88)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(94)), y: FLOOR1_M, z: toLocalZ(sc(88)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(82)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_guest_loft_linen_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(sc(96)), y: FLOOR2_M, z: toLocalZ(sc(62)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(86)), y: FLOOR2_M, z: toLocalZ(sc(62)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(96)), y: FLOOR2_M, z: toLocalZ(sc(62)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(84)), y: FLOOR2_M, z: toLocalZ(sc(66)) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'thermal_pool_spout',
      kind: 'water',
      node: SPOUT_SHISHI_NODE,
      socket: 'sock_thermal_pool_spout',
      at: Object.freeze([toLocalX(sc(137)), toLocalY(sc(14)), toLocalZ(sc(38))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_reception_counter',
      kind: 'counter',
      socket: 'sock_inn_reception_counter',
      at: Object.freeze([toLocalX(sc(62)), toLocalY(FLOOR1 + 15), toLocalZ(sc(68))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'changing_robe_cubbies',
      kind: 'storage',
      socket: 'sock_changing_robe_cubbies',
      accepts: Object.freeze(['bath_robe', 'linen_towel', 'mineral_salt', 'soap_bar']),
      slots: 8,
      at: Object.freeze([toLocalX(sc(102)), toLocalY(FLOOR1 + 13), toLocalZ(sc(88))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guest_loft_linen_chest',
      kind: 'storage',
      socket: 'sock_guest_loft_linen_chest',
      accepts: Object.freeze(['tea_set', 'silk_pillow', 'herb_sachet', 'guest_ledger']),
      slots: 8,
      at: Object.freeze([toLocalX(sc(104)), toLocalY(FLOOR2 + 10), toLocalZ(sc(62))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function makePalette() {
  return {
    basaltDark: paint('ashlar', 0x454a4f),
    limestoneA: paint('ashlar', 0x73797f),
    limestoneB: paint('ashlar', 0x878d94),
    mossStone: paint('ashlar', 0x5c6e58),
    plasterShoji: paint('plaster', 0xefe8d8),
    plasterShade: paint('plaster', 0xdcd3bf),
    hinokiDark: paint('timber', 0x593923),
    hinokiMid: paint('timber', 0x8a5e3b),
    hinokiLight: paint('timber', 0xb08256),
    tatamiStraw: paint('thatch', 0xc9be8d),
    tatamiTrim: 0x3b4d3f,
    bambooGreen: paint('timber', 0x628046),
    slateRoof: paint('tile', 0x333c45),
    slateRib: paint('tile', 0x262d35),
    ridgeCopper: paint('metal', 0x4c7870),
    norenIndigo: 0x263f6b,
    norenOchre: 0xc48b3b,
    ironDark: paint('metal', 0x2c3036),
    bronzeWarm: paint('metal', 0xc99c42),
    shojiWarm: 0xffd88c,
    lanternWarm: 0xffe49e,
    boilerEmber: 0xff6e24,
    // Greedy-meshable interior cores
    intPlaster: 0xeae2d0,
    intSlate: 0x2a3139,
    intHinoki: 0x835837,
  };
}

function buildFoundationAndThermalCourtyard(g, P) {
  // Grounded basalt & limestone slab covering inn + east bath courtyard (y = 0..2, bufMinY = 0)
  g.box(A - 5, 0, C - 5, COURT_B + 5, 1, D_WALL + 13, P.basaltDark);
  g.box(A - 5, 2, C - 5, COURT_B + 5, FLOOR1 - 1, D_WALL + 13, P.limestoneA);
  // Warm hinoki timber floor inside 1F inn block
  g.box(A + 3, FLOOR1 - 1, C + 3, B - 3, FLOOR1 - 1, D_WALL - 3, P.hinokiLight);

  // East Open-Air Thermal Bath Courtyard Perimeter Dwarf Walls
  const wallTop = sc(22);
  g.box(B, FLOOR1, COURT_C, COURT_B, wallTop, COURT_C + 3, P.limestoneA);
  g.box(B, FLOOR1, COURT_D - 3, COURT_B, wallTop, COURT_D, P.limestoneA);
  g.box(COURT_B - 3, FLOOR1, COURT_C, COURT_B, wallTop, COURT_D, P.limestoneA);
  // Courtyard corner stepped stone pilasters
  const courtEast = wallFrame(g, 'right', COURT_B);
  steppedPier(courtEast, { center: COURT_C + 4, base: 0, spring: wallTop, half: 2, stone: P.limestoneB, trim: P.basaltDark });
  steppedPier(courtEast, { center: COURT_D - 4, base: 0, spring: wallTop, half: 2, stone: P.limestoneB, trim: P.basaltDark });
  // Slate coping cap along courtyard privacy walls
  g.box(B, wallTop + 1, COURT_C - 2, COURT_B + 2, wallTop + 3, COURT_C + 4, P.slateRoof);
  g.box(B, wallTop + 1, COURT_D - 4, COURT_B + 2, wallTop + 3, COURT_D + 2, P.slateRoof);
  g.box(COURT_B - 4, wallTop + 1, COURT_C - 2, COURT_B + 2, wallTop + 3, COURT_D + 2, P.slateRoof);

  // Dry-Carved Stone Thermal Pool Curb (ZERO baked water voxels)
  const px0 = sc(125), px1 = sc(149), pz0 = sc(35), pz1 = sc(89), rimY = sc(10);
  g.box(px0, FLOOR1, pz0, px1, rimY, pz1, P.limestoneA);
  g.box(px0 - 1, rimY, pz0 - 1, px1 + 1, rimY, pz1 + 1, P.limestoneB);
  g.clearBox(sc(128), FLOOR1, sc(38), sc(146), rimY + 2, sc(86));
  // North stone-and-bamboo thermal spring spout pier
  g.box(sc(135), FLOOR1, sc(30), sc(139), sc(13), sc(37), P.mossStone);

  // Twin Grounded Stone Garden Lanterns (toro) beside thermal pool
  for (const [lx, lz] of [[sc(123), sc(34)], [sc(151), sc(90)]]) {
    g.box(lx - 2, FLOOR1, lz - 2, lx + 2, sc(10), lz + 2, P.limestoneA);
    g.box(lx - 3, sc(11), lz - 3, lx + 3, sc(11), lz + 3, P.limestoneB);
    g.box(lx - 1, sc(12), lz - 1, lx + 1, sc(14), lz + 1, P.lanternWarm, MAT_LAMP);
    g.box(lx - 3, sc(15), lz - 3, lx + 3, sc(16), lz + 3, P.slateRoof);
  }
}

function buildInnShellAndRoof(g, P) {
  const dadoY = sc(14);
  const WT = 5;

  // 1F Limestone Dado + Warm Plaster & Hinoki Walls (outer 2 painted, inner 3 solid lining)
  g.box(A, FLOOR1, C, B, dadoY, C + WT - 1, P.limestoneA);
  g.box(A, FLOOR1, D_WALL - WT + 1, B, dadoY, D_WALL, P.limestoneA);
  g.box(A, FLOOR1, C, A + WT - 1, dadoY, D_WALL, P.limestoneA);
  g.box(B - WT + 1, FLOOR1, C, B, dadoY, D_WALL, P.limestoneA);

  g.box(A, dadoY + 1, C, B, PLATE, C + 1, P.plasterShoji);
  g.box(A, dadoY + 1, C + 2, B, PLATE, C + WT - 1, P.intPlaster);
  g.box(A, dadoY + 1, D_WALL - 1, B, PLATE, D_WALL, P.plasterShoji);
  g.box(A, dadoY + 1, D_WALL - WT + 1, B, PLATE, D_WALL - 2, P.intPlaster);
  g.box(A, dadoY + 1, C, A + 1, PLATE, D_WALL, P.plasterShoji);
  g.box(A + 2, dadoY + 1, C, A + WT - 1, PLATE, D_WALL, P.intPlaster);
  g.box(B - 1, dadoY + 1, C, B, PLATE, D_WALL, P.plasterShoji);
  g.box(B - WT + 1, dadoY + 1, C, B - 2, PLATE, D_WALL, P.intPlaster);

  // ArchitecturalRelief: WallFrames & Stepped Limestone/Timber Corner & Bay Piers
  const southFrame = wallFrame(g, 'front', D_WALL);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  for (const bx of [A + 4, sc(46), sc(88), B - 4]) {
    steppedPier(southFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.limestoneB, trim: P.basaltDark });
    steppedPier(northFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.limestoneB, trim: P.basaltDark });
  }
  for (const bz of [C + 4, MID_Z - 26, MID_Z + 26, D_WALL - 4]) {
    steppedPier(westFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.limestoneB, trim: P.basaltDark });
    steppedPier(eastFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.limestoneB, trim: P.basaltDark });
  }

  // Hinoki cedar half-timber belt courses & vertical posts
  for (const by of [dadoY, FLOOR2 - 2, PLATE - 3]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, P.hinokiDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, P.hinokiDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, P.hinokiDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, P.hinokiDark);
  }
  for (let tx = A; tx <= B; tx += 22) {
    const x1 = Math.min(B, tx + 2);
    g.box(tx, dadoY + 1, C - 1, x1, PLATE, C + 1, P.hinokiDark);
    g.box(tx, dadoY + 1, D_WALL - 1, x1, PLATE, D_WALL + 1, P.hinokiDark);
  }
  for (let tz = C; tz <= D_WALL; tz += 23) {
    const z1 = Math.min(D_WALL, tz + 2);
    g.box(A - 1, dadoY + 1, tz, A + 1, PLATE, z1, P.hinokiDark);
    g.box(B - 1, dadoY + 1, tz, B + 1, PLATE, z1, P.hinokiDark);
  }

  // South Hinoki Cedar Entrance Portico with Noren Beam
  const pX0 = sc(50), pX1 = sc(84), pTop = sc(36);
  g.box(pX0, FLOOR1, D_WALL + 6, pX0 + 4, pTop, D_WALL + 10, P.hinokiDark);
  g.box(pX1 - 4, FLOOR1, D_WALL + 6, pX1, pTop, D_WALL + 10, P.hinokiDark);
  g.box(pX0 - 2, pTop, D_WALL, pX1 + 2, pTop + 3, D_WALL + 11, P.hinokiMid);
  for (let dz = 0; dz <= 10; dz += 1) {
    const py = sc(42) - Math.floor(dz * 0.5);
    g.box(pX0 - 3, py, D_WALL + dz, pX1 + 3, py + 1, D_WALL + dz, P.slateRoof);
  }

  // North Thermal Boiler Hearth & Corbeled Hollow Vertical Chimney
  const chX0 = sc(87), chX1 = sc(99), chZ0 = sc(10), chZ1 = sc(19);
  g.box(chX0, 0, chZ0, chX1, sc(44), chZ1, P.limestoneA);
  g.box(chX0 + 1, sc(44) + 1, chZ0, chX1 - 1, CHIMNEY_TOP - 4, chZ1 - 1, P.limestoneA);
  // Multi-tier corbeled stone chimney cap
  g.box(chX0, CHIMNEY_TOP - 4, chZ0 - 1, chX1, CHIMNEY_TOP - 2, chZ1, P.limestoneB);
  g.box(chX0 - 1, CHIMNEY_TOP - 2, chZ0 - 2, chX1 + 1, CHIMNEY_TOP, chZ1 + 1, P.limestoneB);
  g.clearBox(sc(89), FLOOR1, sc(13), sc(97), sc(18), sc(21));
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(sc(90), FLOOR1, sc(14), sc(96), sc(6), sc(18), P.ironDark, MAT_METAL);
  g.box(sc(91), sc(6), sc(14), sc(95), sc(8), sc(17), P.boilerEmber, MAT_LAMP);

  // Steep Dark-Slate Gable Roof with Overhanging Cedar Rafter Tails & Slate Ribs
  for (let rx = A - 2; rx <= B + 2; rx += 10) {
    g.box(rx, PLATE - 2, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 5, P.hinokiDark);
    g.box(rx, PLATE - 2, C - 5, rx + 1, PLATE - 1, C - 1, P.hinokiDark);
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
  const ov = 5;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz += 1) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) {
      g.box(A - ov, yBot, zN, B + ov, yBot + 1, zN, P.intSlate);
      g.box(A - ov, yBot + 2, zN, B + ov, yBot + 2, zN, P.slateRoof);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          g.box(tx, yBot + 3, zN, tx, yBot + 3, zN, P.slateRib);
        }
      }
    }
    if (zS <= D_WALL + ov) {
      g.box(A - ov, yBot, zS, B + ov, yBot + 1, zS, P.intSlate);
      g.box(A - ov, yBot + 2, zS, B + ov, yBot + 2, zS, P.slateRoof);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          g.box(tx, yBot + 3, zS, tx, yBot + 3, zS, P.slateRib);
        }
      }
    }
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 2, B + ov, RIDGE_Y + 4, MID_Z + 2, P.ridgeCopper);

  // Louvered Steam-Vent Clerestory Ridge Cupola
  g.box(MID_X - 14, RIDGE_Y - 2, MID_Z - 10, MID_X + 14, RIDGE_Y + 5, MID_Z + 10, P.hinokiDark);
  g.box(MID_X - 9, RIDGE_Y + 6, MID_Z - 6, MID_X + 9, LOUVER_TOP - 3, MID_Z + 6, P.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - 11, MID_Z - 8], [MID_X + 11, MID_Z - 8],
    [MID_X - 11, MID_Z + 8], [MID_X + 11, MID_Z + 8],
  ]) {
    g.box(cx - 1, RIDGE_Y + 6, cz - 1, cx + 1, LOUVER_TOP - 3, cz + 1, P.hinokiMid);
  }
  g.box(MID_X - 15, LOUVER_TOP - 2, MID_Z - 11, MID_X + 15, LOUVER_TOP, MID_Z + 11, P.slateRoof);
  g.box(MID_X - 8, LOUVER_TOP + 1, MID_Z - 5, MID_X + 8, LOUVER_TOP + 2, MID_Z + 5, P.ridgeCopper);

  // Re-clear North boiler flue cleanly through roof slope
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

function buildPortalsFloorAndStair(g, P) {
  const southFrame = wallFrame(g, 'front', D_WALL);
  const eastFrame = wallFrame(g, 'right', B);

  // Carve South Main Inn Entrance Portal with `archRing`
  const sRad = Math.floor(DOOR_W_CELLS / 2); // 16
  const sSpring = FLOOR1 + DOOR_H_CELLS - sRad; // 29
  g.box(MID_X - sRad - 3, FLOOR1, D_WALL - 3, MID_X - sRad - 1, sSpring + 2, D_WALL + 2, P.hinokiDark);
  g.box(MID_X + sRad + 1, FLOOR1, D_WALL - 3, MID_X + sRad + 3, sSpring + 2, D_WALL + 2, P.hinokiDark);
  archRing(southFrame, {
    center: MID_X,
    spring: sSpring,
    radius: sRad,
    thickness: 3,
    depth: 4,
    stone: P.hinokiMid,
    joint: P.hinokiDark,
    key: P.bronzeWarm,
  });
  g.clearBox(MID_X - sRad, FLOOR1, D_WALL - 6, MID_X + sRad, sSpring, D_WALL + 6);
  for (let u = -sRad + 1; u <= sRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(sRad * sRad - u * u));
    if (ah > 0) g.clearBox(MID_X + u, sSpring, D_WALL - 6, MID_X + u, sSpring + ah, D_WALL + 6);
  }

  // Carve East Bath Courtyard Archway with `archRing`
  const eRad = Math.floor(EAST_ARCH_W / 2); // 14
  const eSpring = FLOOR1 + EAST_ARCH_H - eRad; // 26
  g.box(B - 4, FLOOR1, MID_Z - eRad - 3, B + 2, eSpring + 2, MID_Z - eRad - 1, P.hinokiDark);
  g.box(B - 4, FLOOR1, MID_Z + eRad + 1, B + 2, eSpring + 2, MID_Z + eRad + 3, P.hinokiDark);
  archRing(eastFrame, {
    center: MID_Z,
    spring: eSpring,
    radius: eRad,
    thickness: 3,
    depth: 4,
    stone: P.limestoneB,
    joint: P.basaltDark,
    key: P.hinokiMid,
  });
  g.clearBox(B - 6, FLOOR1, MID_Z - eRad, B + 6, eSpring, MID_Z + eRad);
  for (let u = -eRad + 1; u <= eRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(eRad * eRad - u * u));
    if (ah > 0) g.clearBox(B - 6, eSpring, MID_Z + u, B + 6, eSpring + ah, MID_Z + u);
  }

  // 2F Tatami Guest Gallery Floor Slab
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, P.intHinoki);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2, D_WALL - 5, P.hinokiLight);
  g.box(sc(74), FLOOR2, sc(38), sc(110), FLOOR2, sc(94), P.tatamiStraw);
  g.box(sc(74), FLOOR2, sc(38), sc(110), FLOOR2, sc(39), P.tatamiTrim);
  g.box(sc(74), FLOOR2, sc(93), sc(110), FLOOR2, sc(94), P.tatamiTrim);

  // Continuous 1:2 Walkable L-Shaped Hinoki Staircase (FLOOR1 = 3 -> FLOOR2 = 52, 49 steps)
  const ST_X0 = A + 5; // 25
  const ST_X1 = ST_X0 + 17; // 42 (18 voxels = 1.125m wide)
  const ST_Z0 = C + 5; // 25
  const ST_Z1 = ST_Z0 + 17; // 42
  const F1A_STEPS = 24; // topY = 4..27, z = 91 down to 44
  const F1B_STEPS = 25; // topY = 28..52, x = 43 up to 92 (flush with 2F slab)
  const F1A_START_Z = ST_Z1 + 1 + F1A_STEPS * 2; // 91
  const F1B_END_X = ST_X1 + F1B_STEPS * 2; // 92

  g.clearBox(ST_X0, FLOOR2 - 4, ST_Z0, ST_X1 + 1, FLOOR2 + 44, F1A_START_Z + 1);
  g.clearBox(ST_X1, FLOOR2 - 4, ST_Z0, F1B_END_X - 2, FLOOR2 + 44, ST_Z1 + 1);

  for (let i = 0; i < F1A_STEPS; i += 1) {
    const topY = FLOOR1 + 1 + i;
    const z1 = F1A_START_Z - i * 2;
    const z0 = z1 - 1;
    g.box(ST_X0, Math.max(FLOOR1, topY - 3), z0, ST_X1, topY - 1, z1, P.intHinoki);
    g.box(ST_X0, topY, z0, ST_X1, topY, z1, P.hinokiLight);
  }
  g.box(ST_X0, FLOOR1, ST_Z1 + 2, ST_X0 + 1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.hinokiDark);
  g.box(ST_X1 - 1, FLOOR1, ST_Z1 + 2, ST_X1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.hinokiDark);

  // NW Mid-landing at topY = FLOOR1 + F1A_STEPS (27)
  const MID_Y = FLOOR1 + F1A_STEPS;
  g.box(ST_X0, MID_Y - 2, ST_Z0, ST_X1, MID_Y, ST_Z1, P.hinokiLight);
  g.box(ST_X0, FLOOR1, ST_Z0, ST_X0 + 2, MID_Y - 1, ST_Z0 + 2, P.hinokiDark);
  g.box(ST_X1 - 2, FLOOR1, ST_Z0, ST_X1, MID_Y - 1, ST_Z0 + 2, P.hinokiDark);
  g.box(ST_X1 - 2, FLOOR1, ST_Z1 - 2, ST_X1, MID_Y - 1, ST_Z1, P.hinokiDark);

  for (let j = 0; j < F1B_STEPS; j += 1) {
    const topY = MID_Y + 1 + j;
    const x0 = ST_X1 + 1 + j * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(FLOOR1, topY - 3), ST_Z0, x1, topY - 1, ST_Z1, P.intHinoki);
    g.box(x0, topY, ST_Z0, x1, topY, ST_Z1, P.hinokiLight);
  }
  g.box(ST_X1 + 24, FLOOR1, ST_Z0, ST_X1 + 26, MID_Y + 12, ST_Z0 + 2, P.hinokiDark);
  g.box(ST_X1 + 24, FLOOR1, ST_Z1 - 2, ST_X1 + 26, MID_Y + 12, ST_Z1, P.hinokiDark);
  g.box(F1B_END_X - 2, FLOOR1, ST_Z0, F1B_END_X, FLOOR2 - 1, ST_Z0 + 2, P.hinokiDark);
  g.box(F1B_END_X - 2, FLOOR1, ST_Z1 - 2, F1B_END_X, FLOOR2 - 1, ST_Z1, P.hinokiDark);

  // 2F stairwell hinoki guardrail
  g.box(ST_X1 + 2, FLOOR2 + 1, ST_Z1 + 2, ST_X1 + 3, FLOOR2 + 13, F1A_START_Z + 1, P.hinokiMid);
  g.box(ST_X1 + 3, FLOOR2 + 1, ST_Z1 + 2, F1B_END_X - 2, FLOOR2 + 13, ST_Z1 + 3, P.hinokiMid);
}

function buildInnPropsLightingAndKinetics(g, P, panesRaw, clothRaw) {
  // 1F Hinoki Reception Ledger Counter & Warm Desk Lantern
  g.box(sc(50), FLOOR1, sc(62), sc(74), sc(12), sc(70), P.hinokiDark);
  g.box(sc(49), sc(12), sc(61), sc(75), sc(13), sc(71), P.hinokiLight);
  g.box(sc(61), sc(14), sc(65), sc(62), sc(16), sc(66), P.lanternWarm, MAT_LAMP);

  // 1F Changing Robe Cubbies
  g.box(sc(98), FLOOR1, sc(82), sc(112), sc(18), sc(94), P.hinokiMid);
  g.box(sc(99), sc(10), sc(84), sc(111), sc(11), sc(92), P.hinokiLight);

  // 2F Low Cedar Tea Table & Linen Chest
  g.box(sc(78), FLOOR2 + 1, sc(66), sc(92), FLOOR2 + 8, sc(78), P.hinokiDark);
  g.box(sc(84), FLOOR2 + 9, sc(71), sc(85), FLOOR2 + 11, sc(72), P.lanternWarm, MAT_LAMP);
  g.box(sc(100), FLOOR2 + 1, sc(54), sc(110), FLOOR2 + 11, sc(70), P.hinokiMid);

  // Nocturnal Portico Lanterns & 2F Interior Wall Sconces
  for (const [lx, ly, lz] of [
    [sc(51), sc(22), D_WALL + 11],
    [sc(83), sc(22), D_WALL + 11],
    [sc(52), FLOOR2 + 23, D_WALL - 5],
    [sc(82), FLOOR2 + 23, D_WALL - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, P.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, P.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  g.box(sc(53), FLOOR1, D_WALL - 20, sc(55), sc(34), D_WALL - 5, P.hinokiLight, FRONT_DOOR_NODE);
  g.box(sc(136), sc(14), sc(34), sc(138), sc(16), sc(40), P.bambooGreen, SPOUT_SHISHI_NODE);
  g.box(MID_X, LOUVER_TOP + 2, MID_Z, MID_X + 1, LOUVER_TOP + 10, MID_Z + 1, P.bronzeWarm, RIDGE_VANE_NODE);
  g.box(MID_X - 5, LOUVER_TOP + 6, MID_Z, MID_X + 6, LOUVER_TOP + 7, MID_Z + 1, P.bronzeWarm, RIDGE_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    const hw = 6;
    g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1, zWall + 4);
    g.box(cx - hw - 2, y0 - 2, zWall - 2, cx + hw + 2, y0 - 1, zWall + 3, P.hinokiDark);
    g.box(cx - hw - 2, y1 + 1, zWall - 2, cx + hw + 2, y1 + 3, zWall + 3, P.hinokiDark);
    g.box(cx - hw - 2, y0, zWall - 2, cx - hw - 1, y1, zWall + 2, P.hinokiDark);
    g.box(cx + hw + 1, y0, zWall - 2, cx + hw + 2, y1, zWall + 2, P.hinokiDark);
    g.box(cx, y0, zWall, cx, y1, zWall, P.hinokiMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: P.shojiWarm,
        emissive: 0.56,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    const hw = 6;
    g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1, cz + hw);
    g.box(xWall - 2, y0 - 2, cz - hw - 2, xWall + 3, y0 - 1, cz + hw + 2, P.hinokiDark);
    g.box(xWall - 2, y1 + 1, cz - hw - 2, xWall + 3, y1 + 3, cz + hw + 2, P.hinokiDark);
    g.box(xWall - 2, y0, cz - hw - 2, xWall + 2, y1, cz - hw - 1, P.hinokiDark);
    g.box(xWall - 2, y0, cz + hw + 1, xWall + 2, y1, cz + hw + 2, P.hinokiDark);
    g.box(xWall, y0, cz, xWall, y1, cz, P.hinokiMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: P.shojiWarm,
        emissive: 0.52,
      })
    );
  };

  // 12 Warm Shoji/Lattice Windows
  addNSWin(sc(34), sc(16), sc(28), D_WALL - 1, 1);
  addNSWin(sc(100), sc(16), sc(28), D_WALL - 1, 1);
  addNSWin(sc(34), sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(MID_X, sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(sc(100), sc(54), sc(66), D_WALL - 1, 1);
  addNSWin(sc(44), sc(16), sc(28), C + 1, -1);
  addNSWin(sc(44), sc(54), sc(66), C + 1, -1);
  addNSWin(sc(72), sc(54), sc(66), C + 1, -1);
  addEWWin(A + 1, sc(16), sc(28), MID_Z, -1);
  addEWWin(A + 1, sc(54), sc(66), MID_Z, -1);
  addEWWin(B - 1, sc(54), sc(66), sc(44), 1);
  addEWWin(B - 1, sc(54), sc(66), sc(80), 1);

  // 2 Steam-Vent Cupola Warm Clerestory Panes (14 total)
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 5), toLocalZ(MID_Z + 8)]),
      size: Object.freeze([0.88, 0.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.lanternWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 5), toLocalZ(MID_Z - 8)]),
      size: Object.freeze([0.88, 0.52]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: P.lanternWarm,
      emissive: 0.62,
    })
  );

  // 6 Indigo & Warm-Ochre Noren Entrance Curtains & Courtyard Banners
  for (const [bx, by, bz, ry, tint, phase] of [
    [sc(60), sc(35), D_WALL + 10, 0, P.norenIndigo, 0.3],
    [MID_X, sc(35), D_WALL + 10, 0, P.norenIndigo, 0.9],
    [sc(74), sc(35), D_WALL + 10, 0, P.norenIndigo, 1.5],
    [sc(51), sc(35), D_WALL + 11, 0, P.norenOchre, 2.2],
    [sc(83), sc(35), D_WALL + 11, 0, P.norenOchre, 2.9],
    [B + 3, sc(31), MID_Z, Math.PI * 0.5, P.norenIndigo, 3.6],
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "east_open_air_thermal_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 3425,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_open_air_thermal_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.2188,
          y: 0.8125,
          z: -0.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.575,
      }),
      Object.freeze({
        id: "east_open_air_thermal_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.2188,
          y: 0.9625,
          z: -1.9125,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "east_open_air_thermal_pool_source",
    kind: "spring_inlet",
    flowRateLs: 4.5,
    localPos: Object.freeze({
      x: 4.2188,
      y: 1.0625,
      z: -0.1563,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndThermalCourtyard(g, P);
  buildInnShellAndRoof(g, P);
  buildPortalsFloorAndStair(g, P);
  buildInnPropsLightingAndKinetics(g, P, panesRaw, clothRaw);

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
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.9376,9.9375,8.6876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.7366,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.347,0,0],"yaw":0,"sizeM":[0.99,4.175,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.7366,0,0],"yaw":0,"sizeM":[0.99,4.175,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.975,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.347,"z":0,"hx":2.5218,"hz":3.2438,"floorY":0,"ceiling":3.795},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.5418,"z":-1.5021,"hx":2.327,"hz":1.7417,"floorY":0,"ceiling":3.795},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.5418,"z":1.7616,"hx":2.327,"hz":1.4822,"floorY":0,"ceiling":3.795},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.347,"z":0,"hx":2.5218,"hz":3.2438,"floorY":3.975,"ceiling":3.795},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.5418,"z":0,"hx":2.327,"hz":3.2438,"floorY":3.975,"ceiling":3.795}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.8339,0,-1.5021],[1.1456,0,-1.5021]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.5418,0,-0.4571],[2.5418,0,0.8723]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.8339,3.975,0],[1.1456,3.975,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.347,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.5418,0,-1.5021]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.5418,0,1.7616]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.347,3.975,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.5418,3.975,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.975,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.7366,"z":0,"hx":2.1323,"hz":3.2438,"floorY":0,"ceiling":3.795},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.1523,"z":-1.7616,"hx":2.7165,"hz":1.4822,"floorY":0,"ceiling":3.795},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.1523,"z":1.5021,"hx":2.7165,"hz":1.7417,"floorY":0,"ceiling":3.795},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.7366,"z":0,"hx":2.1323,"hz":3.2438,"floorY":3.975,"ceiling":3.795},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.1523,"z":0,"hx":2.7165,"hz":3.2438,"floorY":3.975,"ceiling":3.795}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.4572,0,-1.7616],[0.5224,0,-1.7616]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.1523,0,-0.8723],[2.1523,0,0.4571]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.4572,3.975,0],[0.5224,3.975,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.7366,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.1523,0,-1.7616]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.1523,0,1.5021]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.7366,3.975,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.1523,3.975,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
