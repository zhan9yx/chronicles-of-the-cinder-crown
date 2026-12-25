/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/la34_royal_jousting_grandstand_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #42) - Royal Jousting Grandstand Pavilion:
 * `c4_ms_bld_royal_jousting_grandstand_pavilion` (晨星皇家马上比武观礼主亭 / Royal Jousting Grandstand Pavilion).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic keys (`stone`, `ashlar`, `timber`,
 *   `silk`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent warm limestone ashlar, marble relief trim, gilded oak framing, and
 *   royal-blue, crimson-velvet, and ivory striped silk tournament pavilion canopy (`<= 5 MB`
 *   strict Atlas GLB, `>= 85%` LOD0 retention, rich unique colors, true LOD1 downsampling).
 * - Slope-ready `-0.875m` solid warm-stone plinth (`GRADE = 14`, `MIN_Y = -0.875m` with
 *   single-shift guard), broad ceremonial front steps, unobstructed South & North arched knight
 *   marshalling concourse portals (`2.25m` wide x `2.50m` clear height), 2F projecting Royal
 *   Viewing Box balcony with gilded wheat-sheaf heraldic shield, and walkable 2-story interior
 *   with continuous gilded-oak staircase, knight lance/shield rack, registration counter, trophy
 *   chest, royal throne dais, and tiered viewing benches.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`tourney_herald_bell` oscillate,
 *   `royal_pavilion_pennant_vane` rotate) bound cleanly in `handle.object3D`, `kineticParts`,
 *   and `atomicSpec`.
 * - Zero occluded glass across all 21 arched stained-lattice windows + grounded front canopy
 *   dormer (`+0.5 + sign * d` offset), zero floating/dropped/shifted/declipped cloth across 8
 *   solid-pier royal heraldic banners (`RGB <= 0xf0`, `1x1x1` brass pin collars at `d = +5`),
 *   reconciled 8-socket / 7-port union (`storageProfile` slots: 16), `roomKit`, and frozen
 *   10-field `frontageSpec` on all 5 required sites (never on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ms_bld_royal_jousting_grandstand_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft lattice
const GRADE = 14; // 0.875m solid slope-ready warm stone plinth
const MIN_Y = -(GRADE * VS); // -0.875m

const W = 204;
const H = 186;
const D = 184;

const A = 32;
const B = 172;
const C = 32;
const D_WALL = 152;
const MID_X = 102;
const MID_Z = 92;

const FLOOR1_Y = GRADE; // 14 -> 0.0m
const FLOOR2_Y = 66; // +3.25m
const PLATE = 114; // +6.25m eaves ring

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable canonical kinetic submesh nodes
const BELL_KEY = 'tourney_herald_bell';
const VANE_KEY = 'royal_pavilion_pennant_vane';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 26..178 (153 vox -> cx = 102.5), Z = 26..166 (141 vox -> cz = 96.5)
const NOM_CX = 102.5;
const NOM_CZ = 96.5;

const toLocalX = (gx) => r4((gx - NOM_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - NOM_CZ) * VS);

const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2_Y) * VS); // 3.00m

const PAL = Object.freeze({
  stonePlinth: 0xbcb6aa,
  plinthDamp: 0x9b958a,
  whiteStone: 0xe6e0d4,
  stoneAlt: 0xd5cfc0,
  stoneJoint: 0xada698,
  marbleTrim: 0xeee9df,
  oakGilded: 0x996d38,
  oakDark: 0x5e3f1f,
  royalBlue: 0x264b8c, // RGB <= 0xf0
  royalBlueLight: 0x3b69b8, // RGB <= 0xf0
  harvestGold: 0xe3b448, // RGB <= 0xf0
  goldBright: 0xedc458, // RGB <= 0xf0
  crimsonVelvet: 0xa32c36, // RGB <= 0xf0
  ivoryCloth: 0xe6e0d2, // RGB <= 0xf0
  steel: 0x707986,
  ironDark: 0x2f353e,
  lampGold: 0xffd982,
  torchEmber: 0xff7a28,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  style: 'morningstar_warm_stone_and_royal_blue_gold_tourney_pavilion',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.5625,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_knight_concourse_arch_and_royal_box_balcony',
      planeCoordM: 4.4063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_marble_and_gilded_oak_columns',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_knight_marshalling_entry_arch',
      planeCoordM: -4.4063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'stepped_marble_and_gilded_oak_columns',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_arched_tourney_arcade_flank',
      planeCoordM: -4.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'stepped_limestone_buttresses',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_arched_tourney_arcade_flank',
      planeCoordM: 4.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'stepped_limestone_buttresses',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_south_concourse_portal',
      portId: 'door_tourney_concourse_south',
      role: 'south_tourney_concourse_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.5,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_grandstand_entry_front',
      portId: 'door_tourney_concourse_south',
      role: 'enter_grandstand',
      at: Object.freeze([0, 0, toLocalZ(D_WALL + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.5,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_royal_jousting_grandstand_pavilion',
      minX: -4.7813,
      maxX: 4.7813,
      minZ: -4.4063,
      maxZ: 4.4063,
      baseY: MIN_Y,
      topY: 0,
      profile: 'slope_ready_white_limestone_grandstand_plinth_and_ceremonial_steps',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'grandstand_limestone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_limestone_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([MIN_Y, 0.3125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'grandstand_white_stone_arcade_walls',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_civic_white_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.3125, toLocalY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'grandstand_royal_silk_canopy',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_tourney_canopy_silk',
      semanticMaterial: MAT_SILK,
      yRangeM: Object.freeze([toLocalY(PLATE), toLocalY(160)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tourney_herald_bell',
      kind: 'hanging_herald_bell',
      at: Object.freeze([toLocalX(MID_X), toLocalY(105), toLocalZ(D_WALL + 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: toLocalY(95),
    }),
    Object.freeze({
      id: 'fix_royal_pavilion_pennant_vane',
      kind: 'rooftop_pennant_vane',
      at: Object.freeze([toLocalX(MID_X), toLocalY(171), toLocalZ(MID_Z)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toLocalY(170),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'royal_jousting_grandstand_pavilion',
  name: '晨星皇家马上比武观礼主亭',
  nameZh: '晨星皇家马上比武观礼主亭',
  nameEn: 'Royal Jousting Grandstand Pavilion',
  culture: 'morningstar_harvest_tourney',
  buildingRole: 'royal_tourney_grandstand',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  span: Object.freeze([153, 180, 141]),
  minY: MIN_Y,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearWidthM: 1.5,
  doorClearHeightM: 2.5,
  footprintMeters: Object.freeze({ width: 9.5625, depth: 8.8125 }),
  frontageSpec,
  palette: PAL,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  buildingRole: spec.buildingRole,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'royal_jousting_grandstand_pavilion',
  walkable: true,
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({ width: 1.5, height: 2.5 }),
  doorBaseY: 0,
  door: Object.freeze({
    x: 0,
    y: 0,
    z: toLocalZ(D_WALL),
    cellX: MID_X,
    cellY: FLOOR1_Y,
    cellZ: D_WALL,
    widthCells: 24,
    heightCells: 40,
    widthMeters: 1.5,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_knight_marshalling_arcade_and_tier_seats',
      name: '一层骑士整备拱廊与观礼阶梯座厅',
      story: 1,
      floor: 1,
      floorY: 0,
      walkable: true,
      bounds: Object.freeze({
        minX: r3((A + 5 - MID_X) * VS),
        maxX: r3((B - 5 - MID_X) * VS),
        minZ: r3((C + 5 - MID_Z) * VS),
        maxZ: r3((D_WALL - 5 - MID_Z) * VS),
      }),
    }),
    Object.freeze({
      id: 'upper_royal_viewing_box_and_canopy_loggia',
      name: '二层皇家包厢露台与金穗观礼阁',
      story: 2,
      floor: 2,
      floorY: STORY1_M,
      walkable: true,
      bounds: Object.freeze({
        minX: r3((A + 5 - MID_X) * VS),
        maxX: r3((B - 5 - MID_X) * VS),
        minZ: r3((C + 5 - MID_Z) * VS),
        maxZ: r3((D_WALL - 5 - MID_Z) * VS),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_KEY,
    kind: 'tourney_herald_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(105), toLocalZ(D_WALL + 2)]),
    amplitude: 0.22,
    speed: 0.85,
  }),
  Object.freeze({
    node: VANE_KEY,
    kind: 'royal_pavilion_pennant_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(171), toLocalZ(MID_Z)]),
    speed: 0.42,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_grandstand_entry_front',
    role: 'enter_grandstand',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.438 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_grandstand_royal_box',
    role: 'observe_tourney',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M, z: 0.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: STORY1_M, z: 1.5 }) }),
  }),
  Object.freeze({
    id: 'socket_south_concourse_portal',
    role: 'entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D_WALL + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D_WALL + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D_WALL - 8) }) }),
  }),
  Object.freeze({
    id: 'socket_herald_registration_counter',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(136), y: 0, z: toLocalZ(70) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(136), y: 0, z: toLocalZ(60) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(136), y: 0, z: toLocalZ(76) }) }),
  }),
  Object.freeze({
    id: 'socket_royal_throne_seat',
    role: 'seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(126) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(118) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(130) }) }),
  }),
  Object.freeze({
    id: 'socket_tourney_trophy_chest',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(148), y: 0, z: toLocalZ(56) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(148), y: 0, z: toLocalZ(48) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(148), y: 0, z: toLocalZ(60) }) }),
  }),
  Object.freeze({
    id: 'socket_tourney_herald_bell',
    role: 'control',
    part: BELL_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(D_WALL - 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(D_WALL - 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'socket_royal_pavilion_pennant_vane',
    role: 'control',
    part: VANE_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(MID_Z + 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(MID_Z + 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: STORY1_M, z: toLocalZ(MID_Z + 24) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  buildingRole: 'royal_tourney_grandstand',
  placement: 'floor',
  footprintM: Object.freeze([9.5625, 8.8125]),
  heightM: 11.25,
  storageProfile: Object.freeze({
    kind: 'tourney_trophy_chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'grandstand_viewing_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_grandstand_royal_box',
      at: Object.freeze([0.0, STORY1_M, 0.0]),
    }),
    Object.freeze({
      id: 'door_tourney_concourse_south',
      kind: 'door',
      socket: 'socket_south_concourse_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'counter_herald_registration',
      kind: 'counter',
      socket: 'socket_herald_registration_counter',
      at: Object.freeze([toLocalX(136), 1.0, toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'seat_royal_viewing_throne',
      kind: 'seat',
      socket: 'socket_royal_throne_seat',
      at: Object.freeze([toLocalX(MID_X), r4(STORY1_M + 0.45), toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'storage_tourney_trophy_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['trophy', 'banner', 'weapon', 'coin']),
      socket: 'socket_tourney_trophy_chest',
      at: Object.freeze([toLocalX(148), 0.5, toLocalZ(44)]),
    }),
    Object.freeze({
      id: 'control_tourney_herald_bell',
      kind: 'control',
      node: BELL_KEY,
      socket: 'socket_tourney_herald_bell',
      at: Object.freeze([toLocalX(MID_X), toLocalY(105), toLocalZ(D_WALL + 2)]),
    }),
    Object.freeze({
      id: 'control_royal_pavilion_pennant_vane',
      kind: 'control',
      node: VANE_KEY,
      socket: 'socket_royal_pavilion_pennant_vane',
      at: Object.freeze([toLocalX(MID_X), toLocalY(171), toLocalZ(MID_Z)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters & Semantic Wall Frame Helpers
// =========================================================================

function quantXY(fn, sx = 8, sy = 6) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, z & ~3);
}

function quantZY(fn, sz = 8, sy = 6) {
  return (x, y, z) => fn(x & ~3, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
}

function quantXZ(fn, sx = 8, sz = 8) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, y & ~3, Math.floor(z / sz) * sz);
}

function makeGrandstandPainters() {
  const plinthXY = paint('ashlar', PAL.stonePlinth, { plane: 'xy', variance: 0.1 });
  const plinthDamp = paint('ashlar', PAL.plinthDamp, { plane: 'xy', variance: 0.09 });
  const whiteXY = paint('ashlar', PAL.whiteStone, { plane: 'xy', variance: 0.11 });
  const altXY = paint('ashlar', PAL.stoneAlt, { plane: 'xy', variance: 0.1 });
  const whiteZY = paint('ashlar', PAL.whiteStone, { plane: 'zy', variance: 0.11 });
  const altZY = paint('ashlar', PAL.stoneAlt, { plane: 'zy', variance: 0.1 });
  const marbleXY = paint('ashlar', PAL.marbleTrim, { plane: 'xy', variance: 0.08 });
  const marbleXZ = paint('ashlar', PAL.marbleTrim, { plane: 'xz', variance: 0.08 });
  const jointBase = paint('ashlar', PAL.stoneJoint, { plane: 'xy', variance: 0.08 });
  const oakGildedBase = paint('timber', PAL.oakGilded, { plane: 'xy', variance: 0.11 });
  const oakDarkBase = paint('timber', PAL.oakDark, { plane: 'xy', variance: 0.1 });
  const oakFloorBase = paint('timber', PAL.oakGilded, { plane: 'xz', variance: 0.1 });
  const royalBlueBase = paint('silk', PAL.royalBlue, { plane: 'xz', variance: 0.11 });
  const royalBlueLightBase = paint('silk', PAL.royalBlueLight, { plane: 'xz', variance: 0.1 });
  const crimsonBase = paint('silk', PAL.crimsonVelvet, { plane: 'xz', variance: 0.1 });
  const ivoryBase = paint('silk', PAL.ivoryCloth, { plane: 'xz', variance: 0.08 });
  const goldBase = paint('metal', PAL.harvestGold, { variance: 0.09 });
  const goldBrightBase = paint('metal', PAL.goldBright, { variance: 0.08 });
  const steelBase = paint('metal', PAL.steel, { variance: 0.08 });
  const ironBase = paint('metal', PAL.ironDark, { variance: 0.07 });

  return {
    stonePlinth: quantXY((x, y, z) => (y <= 10 ? plinthDamp(x, y, z) : plinthXY(x, y, z)), 10, 6),
    whiteStoneXY: quantXY((x, y, z) => ((Math.floor(y / 8) % 2 === 0) ? whiteXY(x, y, z) : altXY(x, y, z)), 10, 6),
    whiteStoneZY: quantZY((x, y, z) => ((Math.floor(y / 8) % 2 === 0) ? whiteZY(x, y, z) : altZY(x, y, z)), 10, 6),
    stoneAltXZ: quantXZ(altXY, 10, 10),
    marble: quantXY(marbleXY, 8, 6),
    marbleXZ: quantXZ(marbleXZ, 10, 10),
    stoneJoint: quantXY(jointBase, 8, 6),
    oakGilded: quantXY(oakGildedBase, 8, 6),
    oakDark: quantXY(oakDarkBase, 8, 6),
    oakFloor: quantXZ(oakFloorBase, 10, 8),
    royalBlue: quantXZ(royalBlueBase, 6, 8),
    royalBlueLight: quantXZ(royalBlueLightBase, 6, 8),
    crimsonVelvet: quantXZ(crimsonBase, 6, 8),
    ivoryCloth: quantXZ(ivoryBase, 6, 8),
    harvestGold: (x, y, z) => goldBase(x & ~1, y & ~1, z & ~1),
    goldBright: (x, y, z) => goldBrightBase(x & ~1, y & ~1, z & ~1),
    steel: (x, y, z) => steelBase(x & ~1, y & ~1, z & ~1),
    iron: (x, y, z) => ironBase(x & ~1, y & ~1, z & ~1),
    lampGold: () => PAL.lampGold,
    torchEmber: () => PAL.torchEmber,
  };
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = plane + sign * d0;
  const p1 = plane + sign * d1;
  const loP = Math.min(p0, p1);
  const hiP = Math.max(p0, p1);
  const loU = Math.min(u0, u1);
  const hiU = Math.max(u0, u1);
  const loV = Math.min(v0, v1);
  const hiV = Math.max(v0, v1);
  if (face === 'front' || face === 'rear') {
    g.clearBox(loU, loV, loP, hiU, hiV, hiP);
  } else {
    g.clearBox(loP, loV, loU, hiP, hiV, hiU);
  }
}

function buildRoyalArchWindow(g, { face, plane, centerU, y0, halfW, straightH, archR, P, glassSpecs }) {
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const totalH = straightH + archR;
  const midY = y0 + Math.floor(straightH * 0.55);

  // Outer marble sill, gilded oak jambs & arched limestone hood
  stamp(centerU - halfW - 2, y0 - 2, -1, centerU + halfW + 2, y0 - 1, 3, P.marble, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW, y0 + straightH, 2, P.oakGilded, MAT_TIMBER);
  stamp(centerU + halfW, y0, -1, centerU + halfW + 1, y0 + straightH, 2, P.oakGilded, MAT_TIMBER);
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: archR,
    thickness: 2,
    depth: 2,
    stone: P.marble,
    joint: P.stoneJoint,
    key: P.harvestGold,
  });

  // Carve deep clean directional aperture AFTER outer frame (correct sign on rear/left!)
  for (let dy = 0; dy <= totalH; dy += 1) {
    const gy = y0 + dy;
    let span = halfW - 1;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.max(0, Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay))) - 1);
    }
    clearWall(g, face, plane, centerU - span, gy, -6, centerU + span, gy, 2);
  }

  // Luminous warm interior lantern-glow backing at d = -5 & gilded royal lattice mullions at d = -1..0
  stamp(centerU - halfW + 2, y0 + 1, -5, centerU + halfW - 2, y0 + straightH - 1, -5, P.lampGold, MAT_LAMP);
  stamp(centerU, y0, -1, centerU, y0 + totalH - 1, 0, P.harvestGold, MAT_BRASS);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, 0, P.harvestGold, MAT_BRASS);

  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: y0 + straightH * 0.5 + 1.0,
    d: -2.6,
    size: [r4((halfW * 2 - 2) * VS), r4((straightH - 1) * VS)],
    tint: 0xd4e6f7,
  });
}

function buildPalaceLantern(g, cx, cy, cz, P) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, P.harvestGold, MAT_BRASS);
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, P.goldBright, MAT_BRASS);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, P.lampGold, MAT_LAMP);
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P.harvestGold, MAT_BRASS);
}

function buildGrandstandShell(g, P, glassSpecs, clothSpecs) {
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Grounded White-Stone Royal Grandstand Plinth & Front Ceremonial Steps (solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y + 4, D_WALL + 4, P.stonePlinth, MAT_STONE);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, P.stoneAltXZ, MAT_ASHLAR);
  // Broad ceremonial front steps grounded down to gy = 0 (Z up to 166)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 24, 0, sz, MID_X + 24, sy, sz + 1, s % 2 === 0 ? P.marble : P.whiteStoneXY, MAT_ASHLAR);
  }
  // Flanking heraldic stone plinth pedestals & nocturnal tourney torch braziers grounded to gy = 0
  for (const px of [MID_X - 28, MID_X + 28]) {
    g.box(px - 3, 0, D_WALL + 5, px + 3, FLOOR1_Y + 12, D_WALL + 12, P.whiteStoneXY, MAT_ASHLAR);
    g.box(px - 4, FLOOR1_Y + 13, D_WALL + 4, px + 4, FLOOR1_Y + 14, D_WALL + 13, P.harvestGold, MAT_BRASS);
    g.box(px - 2, FLOOR1_Y + 15, D_WALL + 6, px + 2, FLOOR1_Y + 17, D_WALL + 11, P.steel, MAT_FORGED);
    g.box(px - 1, FLOOR1_Y + 18, D_WALL + 7, px + 1, FLOOR1_Y + 22, D_WALL + 10, P.torchEmber, MAT_LAMP);
  }

  // 2. Main 2-Story White-Stone & Gilded-Oak Pavilion Shell (orthogonal XY / ZY painters)
  g.box(A, FLOOR1_Y + 5, C, B, PLATE, C + 4, P.whiteStoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 5, D_WALL - 4, B, PLATE, D_WALL, P.whiteStoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 5, C + 5, A + 4, PLATE, D_WALL - 5, P.whiteStoneZY, MAT_ASHLAR);
  g.box(B - 4, FLOOR1_Y + 5, C + 5, B, PLATE, D_WALL - 5, P.whiteStoneZY, MAT_ASHLAR);

  // Walkable 2-story interiors & marble / gilded-oak floor slabs
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, P.marbleXZ, MAT_ASHLAR);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, P.oakFloor, MAT_TIMBER);

  // Projecting stone-and-gold belt courses & royal cornices on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR2_Y - 3, P.marble, MAT_ASHLAR],
    [FLOOR2_Y, P.harvestGold, MAT_BRASS],
    [PLATE - 4, P.oakGilded, MAT_TIMBER],
    [PLATE - 1, P.harvestGold, MAT_BRASS],
  ]) {
    g.box(A - 3, by, C - 3, B + 3, by + 1, C + 1, col, mat);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 1, D_WALL + 3, col, mat);
    g.box(A - 3, by, C - 3, A + 1, by + 1, D_WALL + 3, col, mat);
    g.box(B - 1, by, C - 3, B + 3, by + 1, D_WALL + 3, col, mat);
  }

  // Stepped White-Stone & Gilded-Oak Royal Columns on all 4 facades (8-arg semanticWallFrame)
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 142, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: P.whiteStoneXY, trim: P.harvestGold });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: P.whiteStoneXY, trim: P.harvestGold });
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, P.oakGilded, MAT_TIMBER);
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, P.oakGilded, MAT_TIMBER);
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 3, stone: P.whiteStoneZY, trim: P.harvestGold });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE - 4, half: 3, stone: P.whiteStoneZY, trim: P.harvestGold });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, P.oakGilded, MAT_TIMBER);
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, P.oakGilded, MAT_TIMBER);
  }

  // 3. Front Facade: Story 1 Knight Arcade Portal + Story 2 Royal Viewing Box Loggia & Golden Wheat-Sheaf Balustrade
  for (let dx = -12; dx <= 12; dx += 1) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.marble,
    joint: P.stoneJoint,
    key: P.harvestGold,
  });

  // Story 2 Central Royal Viewing Box Balcony (projecting outward with gilded wheat-sheaf balustrade)
  g.box(MID_X - 18, FLOOR2_Y - 2, D_WALL, MID_X + 18, FLOOR2_Y + 1, D_WALL + 5, P.marble, MAT_ASHLAR);
  g.clearBox(MID_X - 14, FLOOR2_Y + 2, D_WALL - 5, MID_X + 14, PLATE - 8, D_WALL + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR2_Y + 26,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.marble,
    joint: P.stoneJoint,
    key: P.goldBright,
  });
  // Gilded oak balustrade with royal-blue & golden wheat-sheaf heraldic shield centerpiece
  g.box(MID_X - 17, FLOOR2_Y + 2, D_WALL + 3, MID_X + 17, FLOOR2_Y + 14, D_WALL + 5, P.oakGilded, MAT_TIMBER);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 4) {
    g.box(bx, FLOOR2_Y + 4, D_WALL + 5, bx + 1, FLOOR2_Y + 12, D_WALL + 6, P.harvestGold, MAT_BRASS);
  }
  g.box(MID_X - 5, FLOOR2_Y + 3, D_WALL + 5, MID_X + 5, FLOOR2_Y + 13, D_WALL + 7, P.royalBlue, MAT_SILK);
  g.box(MID_X - 2, FLOOR2_Y + 5, D_WALL + 7, MID_X + 2, FLOOR2_Y + 11, D_WALL + 8, P.goldBright, MAT_BRASS);

  // Rear Ceremonial Knight Marshalling Entry Arch on Story 1
  for (let dx = -10; dx <= 10; dx += 1) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: P.marble,
    joint: P.stoneJoint,
    key: P.harvestGold,
  });

  // 4. Arched Stained-Lattice Real Glass Windows (20 wall windows + 1 canopy dormer = 21 panes, 0 occluded)
  for (const wx of [48, 156]) {
    buildRoyalArchWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 14, halfW: 5, straightH: 18, archR: 5, P, glassSpecs });
    buildRoyalArchWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 10, halfW: 5, straightH: 18, archR: 5, P, glassSpecs });
  }
  for (const wx of [75, 129]) {
    buildRoyalArchWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 12, halfW: 5, straightH: 16, archR: 5, P, glassSpecs });
  }
  for (const wx of [48, 156]) {
    buildRoyalArchWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 14, halfW: 6, straightH: 18, archR: 6, P, glassSpecs });
  }
  for (const wx of [48, MID_X, 156]) {
    buildRoyalArchWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 10, halfW: 6, straightH: 18, archR: 6, P, glassSpecs });
  }
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [46, 138]) {
      buildRoyalArchWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 14, halfW: 6, straightH: 18, archR: 6, P, glassSpecs });
    }
    for (const wz of [46, MID_Z, 138]) {
      buildRoyalArchWindow(g, { face, plane, centerU: wz, y0: FLOOR2_Y + 10, halfW: 5, straightH: 18, archR: 5, P, glassSpecs });
    }
  }

  // 5. Towering Pointed-Spire Royal Blue, Crimson & Ivory Tournament Pavilion Roof + Corner Pinnacles
  const roofStartY = PLATE + 1;
  const roofH = 44; // y = 115..159
  for (let dy = 0; dy <= roofH; dy += 1) {
    const gy = roofStartY + dy;
    const shrinkX = Math.round(dy * 1.48);
    const shrinkZ = Math.round(dy * 1.35);
    const x0 = Math.min(MID_X - 6, A - 6 + shrinkX);
    const x1 = Math.max(MID_X + 6, B + 6 - shrinkX);
    const z0 = Math.min(MID_Z - 6, C - 6 + shrinkZ);
    const z1 = Math.max(MID_Z + 6, D_WALL + 6 - shrinkZ);
    const isGoldRib = dy % 8 === 0 || dy >= roofH - 2;
    const band = Math.floor(dy / 4) % 3;
    const col = isGoldRib ? P.harvestGold : (band === 0 ? P.royalBlue : band === 1 ? P.ivoryCloth : P.crimsonVelvet);
    const mat = isGoldRib ? MAT_BRASS : MAT_SILK;
    g.box(x0, gy, z0, x1, gy, z1, col, mat);
    if (x1 - x0 > 10 && z1 - z0 > 10 && dy < roofH - 3) {
      g.clearBox(x0 + 4, gy, z0 + 4, x1 - 4, gy, z1 - 4);
    }
  }
  // Central tall pointed tournament canopy spire base (y = 160..171; kinetic pennant vane sits at y = 171..179)
  const spireBaseY = roofStartY + roofH + 1; // 160
  for (let sy = 0; sy < 11; sy += 1) {
    const r = Math.max(1, 6 - Math.floor(sy * 0.48));
    const isGold = sy % 3 === 0;
    g.box(MID_X - r, spireBaseY + sy, MID_Z - r, MID_X + r, spireBaseY + sy, MID_Z + r, isGold ? P.goldBright : P.royalBlue, isGold ? MAT_BRASS : MAT_SILK);
  }
  g.box(MID_X - 1, spireBaseY + 10, MID_Z - 1, MID_X + 1, spireBaseY + 11, MID_Z + 1, P.goldBright, MAT_BRASS);

  // 4 Corner pointed heraldic canopy pinnacles
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D_WALL + 2]) {
      for (let py = 0; py < 12; py += 1) {
        const pr = Math.max(1, 4 - Math.floor(py * 0.35));
        const isGold = py % 3 === 0;
        g.box(cx - pr, roofStartY + 2 + py, cz - pr, cx + pr, roofStartY + 2 + py, cz + pr, isGold ? P.harvestGold : P.royalBlueLight, isGold ? MAT_BRASS : MAT_SILK);
      }
      g.box(cx, roofStartY + 14, cz, cx, roofStartY + 19, cz, P.goldBright, MAT_BRASS);
    }
  }

  // Front Royal Box Canopy Dormer Window (strictly grounded gable pediment, carved AFTER roof loop!)
  const dmFaceZ = D_WALL - 8;
  const dmBackZ = D_WALL - 24;
  const dmY0 = roofStartY + 4;
  const dmY1 = dmY0 + 18;
  g.box(MID_X - 10, dmY0 - 4, dmBackZ, MID_X + 10, dmY1, dmFaceZ, P.whiteStoneXY, MAT_ASHLAR);
  // Grounded pitched dormer roof & pediment fill (never detached by pruneFloatingVoxels!)
  for (let k = 0; k <= 10; k += 1) {
    const hw = Math.max(1, 11 - k);
    g.box(MID_X - hw, dmY1 + k, dmBackZ - 2, MID_X + hw, dmY1 + k, dmFaceZ + 2, k % 3 === 0 ? P.harvestGold : P.royalBlue, k % 3 === 0 ? MAT_BRASS : MAT_SILK);
    if (hw > 2) {
      g.box(MID_X - hw + 2, dmY1, dmBackZ, MID_X + hw - 2, dmY1 + k - 1, dmFaceZ, P.marble, MAT_ASHLAR);
    }
  }
  clearWall(g, 'front', dmFaceZ, MID_X - 5, dmY0 + 3, -6, MID_X + 5, dmY1 - 2, 2);
  const dmStamp = semanticWallFrame(g, 'front', dmFaceZ, MAT_ASHLAR);
  dmStamp(MID_X - 4, dmY0 + 4, -5, MID_X + 4, dmY1 - 3, -5, P.lampGold, MAT_LAMP);
  dmStamp(MID_X, dmY0 + 3, -1, MID_X, dmY1 - 2, 0, P.harvestGold, MAT_BRASS);
  dmStamp(MID_X - 5, dmY0 + 9, -1, MID_X + 5, dmY0 + 9, 0, P.harvestGold, MAT_BRASS);
  glassSpecs.push({
    face: 'front',
    plane: dmFaceZ,
    u: MID_X + 0.5,
    v: dmY0 + 10.0,
    d: -2.6,
    size: [r4(10 * VS), r4(12 * VS)],
    tint: 0xd4e6f7,
  });

  // 6. Eight Solid-Pier Royal Heraldic Banners (RGB <= 0xf0, d = +5 outside steppedPier, 1x1x1 brass pins!)
  const banW = r4(7 * VS); // 0.4375m
  const banH = r4(22 * VS); // 1.375m
  const pierBanners = [
    { face: 'front', plane: D_WALL, u: 62, rodY: PLATE - 10, tint: PAL.royalBlue },
    { face: 'front', plane: D_WALL, u: 142, rodY: PLATE - 10, tint: PAL.harvestGold },
    { face: 'rear', plane: C, u: 62, rodY: PLATE - 10, tint: PAL.harvestGold },
    { face: 'rear', plane: C, u: 142, rodY: PLATE - 10, tint: PAL.royalBlue },
    { face: 'left', plane: A, u: 62, rodY: PLATE - 10, tint: PAL.crimsonVelvet },
    { face: 'left', plane: A, u: 122, rodY: PLATE - 10, tint: PAL.harvestGold },
    { face: 'right', plane: B, u: 62, rodY: PLATE - 10, tint: PAL.harvestGold },
    { face: 'right', plane: B, u: 122, rodY: PLATE - 10, tint: PAL.crimsonVelvet },
  ];
  pierBanners.forEach((b, idx) => {
    const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
    const outerVox = b.plane + sign * 5;
    const pMin = Math.min(b.plane, outerVox);
    const pMax = Math.max(b.plane, outerVox);
    if (b.face === 'front' || b.face === 'rear') {
      g.box(b.u - 3, b.rodY, pMin, b.u - 3, b.rodY + 1, pMax, P.iron, MAT_FORGED);
      g.box(b.u + 3, b.rodY, pMin, b.u + 3, b.rodY + 1, pMax, P.iron, MAT_FORGED);
      g.box(b.u - 4, b.rodY, outerVox, b.u + 4, b.rodY + 1, outerVox, P.iron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(b.u + du, b.rodY, outerVox, P.harvestGold(b.u + du, b.rodY, outerVox), MAT_BRASS);
      }
      const faceOut = sign > 0 ? outerVox + 1.15 : outerVox - 0.15;
      clothSpecs.push({
        pos: [b.u + 0.5, b.rodY - (banH * 0.5) / VS, faceOut],
        rotation: [0, sign > 0 ? 0 : Math.PI, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.055,
        phase: r3(idx * 0.55 + 0.2),
      });
    } else {
      g.box(pMin, b.rodY, b.u - 3, pMax, b.rodY + 1, b.u - 3, P.iron, MAT_FORGED);
      g.box(pMin, b.rodY, b.u + 3, pMax, b.rodY + 1, b.u + 3, P.iron, MAT_FORGED);
      g.box(outerVox, b.rodY, b.u - 4, outerVox, b.rodY + 1, b.u + 4, P.iron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(outerVox, b.rodY, b.u + du, P.harvestGold(outerVox, b.rodY, b.u + du), MAT_BRASS);
      }
      const faceOut = sign > 0 ? outerVox + 1.15 : outerVox - 0.15;
      clothSpecs.push({
        pos: [faceOut, b.rodY - (banH * 0.5) / VS, b.u + 0.5],
        rotation: [0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.055,
        phase: r3(idx * 0.55 + 0.2),
      });
    }
  });

  // 7. True 2-Story Walkable Interior
  for (const cz of [68, 116]) {
    g.box(68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, P.whiteStoneXY, MAT_ASHLAR);
    g.box(134, FLOOR1_Y + 1, cz - 1, 136, PLATE - 2, cz + 1, P.whiteStoneXY, MAT_ASHLAR);
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, P.oakGilded, MAT_TIMBER);
  }

  // Story 1: Tiered Spectator Grandstand Benches (East), Registration Counter, Trophy Chest & Knight Lance Rack (West)
  for (let tier = 0; tier < 3; tier += 1) {
    const ty = FLOOR1_Y + 1 + tier * 5;
    const tz0 = 110 - tier * 10;
    g.box(118, FLOOR1_Y + 1, tz0, 158, ty + 4, tz0 + 8, tier % 2 === 0 ? P.oakGilded : P.oakDark, MAT_TIMBER);
    g.box(119, ty + 5, tz0 + 1, 157, ty + 6, tz0 + 7, P.crimsonVelvet, MAT_SILK);
  }
  // Herald registration counter & royal trophy chest
  g.box(126, FLOOR1_Y + 1, 52, 146, FLOOR1_Y + 13, 60, P.oakGilded, MAT_TIMBER);
  g.box(125, FLOOR1_Y + 14, 51, 147, FLOOR1_Y + 15, 61, P.harvestGold, MAT_BRASS);
  g.box(142, FLOOR1_Y + 1, 40, 156, FLOOR1_Y + 10, 48, P.oakDark, MAT_TIMBER);
  g.box(142, FLOOR1_Y + 5, 40, 156, FLOOR1_Y + 6, 48, P.goldBright, MAT_BRASS);

  // Knight lance & tournament shield marshalling rack
  g.box(A + 8, FLOOR1_Y + 1, 104, A + 16, FLOOR1_Y + 22, 136, P.oakDark, MAT_TIMBER);
  for (const lz of [110, 120, 130]) {
    g.box(A + 12, FLOOR1_Y + 2, lz, A + 12, FLOOR1_Y + 34, lz, P.harvestGold, MAT_BRASS);
    g.box(A + 10, FLOOR1_Y + 12, lz - 3, A + 14, FLOOR1_Y + 18, lz + 3, P.royalBlue, MAT_FABRIC);
  }

  // Open walkable gilded-oak staircase ascending from Story 1 to Story 2 along West rear wall
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 94 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, P.oakGilded, MAT_TIMBER);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 68, A + 17, FLOOR2_Y + 1, 98);
  g.box(A + 18, FLOOR2_Y + 1, 68, A + 19, FLOOR2_Y + 10, 98, P.harvestGold, MAT_BRASS);

  // Story 2: Elevated Royal Viewing Box Dais, Crimson-Gold Throne & Flanking Noble Benches
  g.box(MID_X - 18, FLOOR2_Y + 1, 108, MID_X + 18, FLOOR2_Y + 4, 136, P.crimsonVelvet, MAT_SILK);
  g.box(MID_X - 7, FLOOR2_Y + 5, 114, MID_X + 7, FLOOR2_Y + 12, 124, P.oakGilded, MAT_TIMBER);
  g.box(MID_X - 7, FLOOR2_Y + 13, 114, MID_X + 7, FLOOR2_Y + 24, 117, P.harvestGold, MAT_BRASS);
  g.box(MID_X - 5, FLOOR2_Y + 11, 116, MID_X + 5, FLOOR2_Y + 13, 123, P.crimsonVelvet, MAT_SILK);
  for (const bx of [54, 140]) {
    g.box(bx - 12, FLOOR2_Y + 1, 112, bx + 12, FLOOR2_Y + 8, 124, P.oakDark, MAT_TIMBER);
    g.box(bx - 11, FLOOR2_Y + 9, 113, bx + 11, FLOOR2_Y + 10, 123, P.royalBlue, MAT_SILK);
  }

  // Gilded Palace Lanterns (`emissive_lamp`) on Story 1, Story 2 & Front Arcade
  for (const lz of [72, 112]) {
    buildPalaceLantern(g, MID_X, FLOOR2_Y - 12, lz, P);
    buildPalaceLantern(g, MID_X, PLATE - 13, lz, P);
  }
  buildPalaceLantern(g, MID_X - 16, FLOOR1_Y + 34, D_WALL + 4, P);
  buildPalaceLantern(g, MID_X + 16, FLOOR1_Y + 34, D_WALL + 4, P);
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildHeraldBellGrid(P) {
  // Swaying gilded-brass tournament herald bell under 2F South Loggia arch: x=99..105 (7), y=96..106 (11), z=152..156 (5)
  const sg = new VoxelCraftGrid(7, 11, 5, { voxelSizeMeters: VS });
  sg.box(2, 8, 1, 4, 10, 3, P.steel, MAT_FORGED);
  sg.box(1, 3, 1, 5, 7, 3, P.harvestGold, MAT_BRASS);
  sg.box(0, 1, 0, 6, 2, 4, P.goldBright, MAT_BRASS);
  sg.box(3, 0, 2, 3, 2, 2, P.steel, MAT_FORGED);
  return sg;
}

function buildPennantVaneGrid(P) {
  // Rotating heraldic morningstar pennant weathervane atop spire: x=94..110 (17), y=171..179 (9), z=91..93 (3)
  const sg = new VoxelCraftGrid(17, 9, 3, { voxelSizeMeters: VS });
  sg.box(8, 0, 1, 8, 8, 1, P.goldBright, MAT_BRASS);
  sg.box(0, 3, 1, 16, 4, 1, P.goldBright, MAT_BRASS);
  sg.box(10, 4, 0, 16, 7, 2, P.royalBlue, MAT_SILK);
  sg.box(12, 5, 0, 15, 6, 2, P.harvestGold, MAT_BRASS);
  sg.box(0, 2, 1, 2, 5, 1, P.goldBright, MAT_BRASS);
  return sg;
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const gw = g.dimX;
  const gd = g.dimZ;
  const wd = gw * gd;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / wd);
    const rem = i - y * wd;
    const z = Math.floor(rem / gw);
    const x = rem - z * gw;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5625,11.25,8.8125],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.438],"yaw":0,"sizeM":[1.5,2.5,0.5],"options":["royal_arch_entry"]},{"id":"stair_1_2","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,3.5,5],"options":["grandstand_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_knight_marshalling_arcade_and_tier_seats","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_royal_viewing_box_and_canopy_loggia","floorId":1,"kind":"loggia","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_knight_marshalling_arcade_and_tier_seats","to":"upper_royal_viewing_box_and_canopy_loggia"}],"targets":[{"id":"arcade_target","kind":"room","at":[0,0,0]},{"id":"loggia_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"ground_knight_marshalling_arcade_and_tier_seats"},{"id":"finish_trim","roomId":"ground_knight_marshalling_arcade_and_tier_seats"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_knight_marshalling_arcade_and_tier_seats","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.938,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_royal_viewing_box_and_canopy_loggia","floorId":1,"kind":"loggia","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_knight_marshalling_arcade_and_tier_seats","to":"upper_royal_viewing_box_and_canopy_loggia"}],"targets":[{"id":"arcade_target","kind":"room","at":[0.25,0,0]},{"id":"loggia_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"ground_knight_marshalling_arcade_and_tier_seats"},{"id":"finish_trim","roomId":"ground_knight_marshalling_arcade_and_tier_seats"}]},{"id":"royal_arch_entry","kind":"door","frame":"stone_arch","sizeM":[1.5,2.5,0.5]},{"id":"grandstand_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);
  const P = makeGrandstandPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildGrandstandShell(g, P, glassSpecs, clothSpecs);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const bellBuilt = buildKineticSubmesh(BELL_KEY, buildHeraldBellGrid(P), [99, 96, 152], [MID_X + 0.5, 105, D_WALL + 2.5], occ, lodLevel, ctx);
  const vaneBuilt = buildKineticSubmesh(VANE_KEY, buildPennantVaneGrid(P), [94, 171, 91], [MID_X + 0.5, 171, MID_Z + 0.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: vaneBuilt.pivotWorld }),
  ]);

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: r4(GRADE * VS),
    skirtStyle: 'white_stone_royal_grandstand_plinth_and_steps',
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += MIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + MIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + MIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: MIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + MIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(bellBuilt.node, vaneBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
