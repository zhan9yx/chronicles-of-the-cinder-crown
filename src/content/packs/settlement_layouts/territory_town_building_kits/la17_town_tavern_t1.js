/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_tavern_t1.js
 * Unified Single Gold Version (Batch L2-Arch #49) — Warm-Timber Country Tavern Tier 1:
 * `c7_town_tavern_t1` (城镇酒馆一阶 / Warm-Timber Country Tavern).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `fabric`, `silk`, `iron`,
 *   `forged_metal`, `brass`, `endgrain`, `emissive_lamp`).
 * - Orthogonal face-tangent masonry, cream lime plaster, aged oak half-timbering, brick-red clay
 *   shingle roof with pure vertical course parity (`Math.floor(y / 3) % 2`), and slope-ready
 *   1.00m solid fieldstone plinth (`GRADE = 16`, `ORIGIN_Y = -1.00m` with single-shift guard).
 * - Monumental West fieldstone hearth & chimney stack with TRUE continuous `6x7` hollow flue out
 *   chimney crown (+9.75m), vaulted south tavern portal (`1.75m x 2.50m`) + north service door
 *   framed by `ArchitecturalRelief` `steppedPier` & `archRing`, front rain-sheltered oak porch,
 *   rear woodpile lean-to & East barrel alcove, and 4 gabled skylight dormers grounded & carved
 *   strictly after roof assembly.
 * - Separable compact canonical `VoxelCraftGrid` kinetic submesh (`tavern_t1_ale_signboard`,
 *   `mode: 'oscillate'`, exact voxel offset forwarded to `ctx.inspectGrid`, single `root` capture).
 * - Zero occluded glass across all 20 recessed shuttered & dormer windows (`+0.5 + sign * d`,
 *   sills extended inward to `d = -5` for 6-connected `emissive_lamp` backings, interior stair
 *   inset >= 12 vox), zero floating/dropped/shifted/declipped cloth across 4 solid-pier banners +
 *   2 front porch valances (`<= 0xf0` RGB, `1x1x1` brass pin collars, awning clearance >= 2.50m).
 * - Reconciled 9-socket / 8-port union (`la17 + p3b`, `storageProfile` slots: 12, exact `part`
 *   symmetry), `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_tavern_t1';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 1.00m solid grounded fieldstone plinth -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_ENDGRAIN = 'endgrain';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'tavern_t1_ale_signboard';

const DIM_X = 200;
const DIM_Y = 182;
const DIM_Z = 176;

const PLAN_A = 28; // West wall (x = 12..27 reserved for stepped stone hearth & chimney breast)
const PLAN_B = 168; // East wall (140 vox = 8.75m wide)
const PLAN_C = 24; // North rear wall
const PLAN_D = 138; // South front wall (114 vox = 7.125m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 81

const PORCH_X0 = PLAN_MID - 34; // 64
const PORCH_X1 = PLAN_MID + 34; // 132
const PORCH_Z1 = PLAN_D + 22; // 160
const PORCH_BEAM_Y = GRADE + 45; // 61 (+2.8125m underside clearance)

const SIGN_X = PORCH_X1 + 2; // 134
const SIGN_Y = PORCH_BEAM_Y - 1; // 60
const SIGN_Z = PORCH_Z1; // 160

const TREADS = 17;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 14;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 66 (+3.125m)
const PLATE = 114; // +6.125m
const ROOF_RISE = 38;
const CHIMNEY_TOP_Y = 172; // +9.75m

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.1875m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0m

const DOOR_HALF = 14; // 28 vox = 1.75m clear width
const DOOR_H = 40; // 40 vox = 2.50m clear height

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; X=12..180 -> 96.5, Z=14..170 -> 92.5)
const NOM_CX = 96.5;
const NOM_CZ = 92.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = 0;
const F2_M = nomY(FLOOR2_Y); // +3.125m

const PAL = Object.freeze({
  plinthDark: 0x57524b,
  plinthMid: 0x6f685f,
  stoneMain: 0x867e72,
  stoneLight: 0x9e9587,
  stoneTrim: 0xb1a898,
  chimneySoot: 0x3b3733,
  plasterBase: 0xe3d6bd,
  plasterWarm: 0xd5c6a8,
  timberDark: 0x452d1d,
  timberMid: 0x66442a,
  timberLight: 0x875d3b,
  plankA: 0x7c5737,
  plankB: 0x6c4a2e,
  endgrain: 0xc8a06a,
  shingleBase: 0x7d3b2b,
  shingleDark: 0x5c281b,
  shingleLight: 0x944936,
  shutterGreen: 0x3b5941,
  flowerBox: 0x8f4c32,
  foliage: 0x4b7438,
  blossom: 0xd47d3e,
  ironDark: 0x2c2f34,
  ironMid: 0x454a52,
  brassGold: 0xc29346,
  amberGlow: 0xffc668,
  hearthEmber: 0xe86b2c,
  clothCrimson: 0x98302a, // RGB <= 0xf0
  clothCream: 0xe0d2b0, // RGB <= 0xf0
  clothGold: 0xc89a42, // RGB <= 0xf0
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.625,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'rain_sheltered_timber_porch_with_ale_signboard',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'fieldstone_and_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_hood_kitchen_door_and_woodpile_shelter',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'stepped_fieldstone_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'monumental_west_fieldstone_hearth_chimney_breast',
      planeCoordM: -5.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'hearth_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_ale_barrel_lean_to_alcove_and_gable_hoist',
      planeCoordM: 5.3125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'stepped_fieldstone_buttresses',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'tavern_south_main_door_socket',
      portId: 'tavern_south_main_door',
      role: 'south_tavern_main_portal',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'tavern_north_kitchen_door_socket',
      portId: 'tavern_north_kitchen_door',
      role: 'north_tavern_kitchen_door',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.375,
      clearHeightM: 2.25,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_tavern_t1',
      minX: -5.3125,
      maxX: 5.3125,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'grounded_fieldstone_country_tavern_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tavern_fieldstone_ground_story_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_jettied_cream_plaster_half_timber_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tavern_t1_ale_signboard',
      kind: 'cantilevered_ale_tankard_signboard',
      at: Object.freeze([nomX(SIGN_X + 8), nomY(SIGN_Y), nomZ(SIGN_Z)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(SIGN_Y - 15),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'town_tavern_t1',
  name: '城镇酒馆一阶',
  nameEn: 'Warm-Timber Country Tavern',
  category: 'building',
  buildingRole: 'territory_tavern_t1',
  upgradeLineId: 'town_tavern',
  tier: 1,
  stories: 2,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([176, 174, 152]),
  voxelSize: VS,
  voxelSizeMeters: VS,
  minY: ORIGIN_Y,
  doorW: r4(DOOR_HALF * 2 * VS),
  doorH: r4(DOOR_H * VS),
  chimneyFlue: Object.freeze({
    continuousHollowFlue: true,
    hearthOpeningFloorY: 0.125,
    chimneyCrownY: 9.75,
  }),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'tavern_hearth_taproom_1f',
    'front_rain_porch_entry_1f',
    'traveller_guest_corridor_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(SIGN_X + 8.5), nomY(SIGN_Y), nomZ(SIGN_Z + 0.5)]),
    amplitude: 0.16,
    speed: 1.55,
    phase: 0.0,
    description: '前廊东角悬臂锻铁鎏金啤酒杯酒馆招牌',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket('sock_tavern_t1_entry', [nomX(PLAN_MID), F1_M, nomZ(PORCH_Z1 + 14)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 2)], [nomX(PLAN_MID), F1_M, nomZ(PORCH_Z1 + 18)], { role: 'entry' }),
  makeSocket('sock_tavern_t1_station', [nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 28)], [nomX(PLAN_A + 36), nomY(GRADE + 14), nomZ(PLAN_C + 20)], [nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 32)], { role: 'station' }),
  makeSocket('tavern_south_main_door_socket', [nomX(PLAN_MID), F1_M, nomZ(PORCH_Z1 + 8)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 10)], { kind: 'portal' }),
  makeSocket('tavern_north_kitchen_door_socket', [nomX(PLAN_MID), F1_M, nomZ(PLAN_C - 10)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_C)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_C + 10)], { kind: 'portal' }),
  makeSocket('tavern_ale_signboard_socket', [nomX(SIGN_X + 8), F1_M, nomZ(SIGN_Z + 8)], [nomX(SIGN_X + 8), nomY(SIGN_Y - 8), nomZ(SIGN_Z)], [nomX(SIGN_X + 8), F1_M, nomZ(SIGN_Z + 12)], { kind: 'control', part: SIGN_NODE }),
  makeSocket('tavern_taproom_counter_socket', [nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 30)], [nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 22)], [nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 34)], { kind: 'counter' }),
  makeSocket('tavern_ale_larder_socket', [nomX(PLAN_A + 28), F1_M, nomZ(PLAN_C + 24)], [nomX(PLAN_A + 22), F1_M, nomZ(PLAN_C + 14)], [nomX(PLAN_A + 32), F1_M, nomZ(PLAN_C + 26)], { kind: 'storage' }),
  makeSocket('tavern_guest_bed_socket', [nomX(PLAN_A + 44), F2_M, nomZ(Z_MID)], [nomX(PLAN_A + 32), F2_M, nomZ(Z_MID)], [nomX(PLAN_A + 48), F2_M, nomZ(Z_MID)], { kind: 'rest' }),
  makeSocket('tavern_porch_lanterns_socket', [nomX(PLAN_MID - 17), F1_M, nomZ(PORCH_Z1 + 6)], [nomX(PLAN_MID - 17), nomY(GRADE + 35), nomZ(PORCH_Z1 + 2)], [nomX(PLAN_MID - 17), F1_M, nomZ(PORCH_Z1 + 10)], { kind: 'light' }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_tavern_t1_station',
      kind: 'station',
      domain: 'tavern_hearth',
      socket: 'sock_tavern_t1_station',
      at: Object.freeze([nomX(PLAN_A + 36), nomY(GRADE + 14), nomZ(PLAN_C + 20)]),
    }),
    Object.freeze({
      id: 'tavern_south_main_door',
      kind: 'door',
      socket: 'tavern_south_main_door_socket',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'tavern_north_kitchen_door',
      kind: 'door',
      socket: 'tavern_north_kitchen_door_socket',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'tavern_ale_signboard',
      kind: 'control',
      socket: 'tavern_ale_signboard_socket',
      node: SIGN_NODE,
      at: Object.freeze([nomX(SIGN_X + 8), nomY(SIGN_Y - 8), nomZ(SIGN_Z)]),
    }),
    Object.freeze({
      id: 'tavern_taproom_counter',
      kind: 'counter',
      socket: 'tavern_taproom_counter_socket',
      at: Object.freeze([nomX(PLAN_A + 36), F1_M, nomZ(PLAN_C + 22)]),
    }),
    Object.freeze({
      id: 'tavern_ale_larder',
      kind: 'storage',
      socket: 'tavern_ale_larder_socket',
      accepts: Object.freeze(['food', 'drink', 'ingredient', 'supply']),
      slots: 12,
      at: Object.freeze([nomX(PLAN_A + 22), F1_M, nomZ(PLAN_C + 14)]),
    }),
    Object.freeze({
      id: 'tavern_guest_bed',
      kind: 'rest',
      socket: 'tavern_guest_bed_socket',
      at: Object.freeze([nomX(PLAN_A + 32), F2_M, nomZ(Z_MID)]),
    }),
    Object.freeze({
      id: 'tavern_porch_lanterns',
      kind: 'light',
      socket: 'tavern_porch_lanterns_socket',
      at: Object.freeze([nomX(PLAN_MID - 17), nomY(GRADE + 35), nomZ(PORCH_Z1 + 2)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Fieldstone, Cream Plaster, Aged Oak, Clay)
// =========================================================================

function makeTavernPainters() {
  const plinthDkXY = paint('ashlar', PAL.plinthDark, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const plinthMidXY = paint('ashlar', PAL.plinthMid, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.08 });
  const stoneMainXY = paint('ashlar', PAL.stoneMain, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.08 });
  const stoneMainZY = paint('ashlar', PAL.stoneMain, { plane: 'zy', courseH: 7, blockW: 14, variance: 0.08 });
  const stoneLightXY = paint('ashlar', PAL.stoneLight, { plane: 'xy', courseH: 7, blockW: 14, variance: 0.07 });
  const stoneTrim = paint('ashlar', PAL.stoneTrim, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const plasterXY = paint('plaster', PAL.plasterBase, { plane: 'xy', variance: 0.07 });
  const plasterZY = paint('plaster', PAL.plasterBase, { plane: 'zy', variance: 0.07 });
  const plasterWarm = paint('plaster', PAL.plasterWarm, { plane: 'xy', variance: 0.07 });
  const timberDk = paint('timber', PAL.timberDark, { plankW: 4, plankLen: 20, variance: 0.08 });
  const timberMid = paint('timber', PAL.timberMid, { plankW: 4, plankLen: 20, variance: 0.08 });
  const timberLt = paint('timber', PAL.timberLight, { plankW: 4, plankLen: 20, variance: 0.08 });
  const plankA = paint('timber', PAL.plankA, { plankW: 4, plankLen: 18, variance: 0.07 });
  const plankB = paint('timber', PAL.plankB, { plankW: 4, plankLen: 18, variance: 0.07 });
  const endgrainBrush = paint('endgrain', PAL.endgrain);
  const shingleBase = paint('tile', PAL.shingleBase, { courseH: 4, blockW: 8, variance: 0.09 });
  const shingleDark = paint('tile', PAL.shingleDark, { courseH: 4, blockW: 8, variance: 0.08 });
  const shingleLight = paint('tile', PAL.shingleLight, { courseH: 4, blockW: 8, variance: 0.08 });
  const shutterBrush = paint('timber', PAL.shutterGreen, { plankW: 3, plankLen: 14, variance: 0.07 });
  const flowerBox = paint('ashlar', PAL.flowerBox, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const foliage = paint('plaster', PAL.foliage, { plane: 'xy', variance: 0.10 });
  const blossom = paint('plaster', PAL.blossom, { plane: 'xy', variance: 0.09 });
  const ironDk = paint('metal', PAL.ironDark, { variance: 0.06 });
  const ironMid = paint('metal', PAL.ironMid, { variance: 0.06 });
  const brass = paint('metal', PAL.brassGold, { variance: 0.07 });
  const clothCream = paint('silk', PAL.clothCream, { variance: 0.05 });
  const clothCrimson = paint('silk', PAL.clothCrimson, { variance: 0.06 });

  const liftByY = (hex, y, dampEnd = GRADE + 10) => {
    const damp = y <= dampEnd ? 0.90 + 0.10 * Math.max(0, (y - (GRADE - 4)) / (dampEnd - (GRADE - 4))) : 1.0;
    const lift = 0.96 + Math.min(1, Math.max(0, y / DIM_Y)) * 0.08;
    return shadeColorHex(hex, damp * lift);
  };

  return {
    plinthDark: (x, y, z) => liftByY(plinthDkXY(x & ~1, y, z & ~1), y),
    plinthMid: (x, y, z) => liftByY(plinthMidXY(x & ~1, y, z & ~1), y),
    stoneXY: (x, y, z) => {
      const qz = z & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((x + (c & 1) * 7) / 14);
      const h = (c * 17 + b * 11) % 3;
      const col = h === 0 ? plinthMidXY(x, y, qz) : h === 1 ? stoneMainXY(x, y, qz) : stoneLightXY(x, y, qz);
      return liftByY(col, y, GRADE + 16);
    },
    stoneZY: (x, y, z) => {
      const qx = x & ~3;
      const c = Math.floor(y / 7);
      const b = Math.floor((z + (c & 1) * 7) / 14);
      const h = (c * 17 + b * 11) % 3;
      const col = h === 0 ? plinthMidXY(qx, y, z) : h === 1 ? stoneMainZY(qx, y, z) : stoneLightXY(qx, y, z);
      return liftByY(col, y, GRADE + 16);
    },
    stoneLight: (x, y, z) => liftByY(stoneLightXY(x & ~1, y, z & ~1), y, GRADE + 12),
    stoneTrim: (x, y, z) => shadeColorHex(stoneTrim(x & ~1, y & ~1, z & ~1), 0.98),
    chimneySoot: (x, y, z) => shadeColorHex(PAL.chimneySoot, 0.95 + (((x + y + z) & 3) * 0.03)),
    plasterXY: (x, y, z) => {
      const qz = z & ~3;
      const band = (((x >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterWarm(x, y, qz) : plasterXY(x, y, qz), y, FLOOR2_Y + 6);
    },
    plasterZY: (x, y, z) => {
      const qx = x & ~3;
      const band = (((z >> 4) + (y >> 4)) % 3) === 0;
      return liftByY(band ? plasterWarm(qx, y, z) : plasterZY(qx, y, z), y, FLOOR2_Y + 6);
    },
    timberDark: (x, y, z) => timberDk(x & ~1, y & ~1, z & ~1),
    timberMid: (x, y, z) => timberMid(x & ~1, y & ~1, z & ~1),
    timberLight: (x, y, z) => timberLt(x & ~1, y & ~1, z & ~1),
    plankXZ: (x, y, z) => {
      const qy = y & ~3;
      return ((((x >> 3) + (z >> 2)) & 1) === 0) ? plankA(x, qy, z) : plankB(x, qy, z);
    },
    endgrain: (x, y, z) => endgrainBrush(x & ~1, y & ~1, z & ~1),
    // Pure vertical shingle course parity eliminates checkerboard gables
    shingle: (x, y, z) => {
      const course = Math.floor(y / 3);
      const col = (Math.floor(x / 8) + Math.floor(z / 8)) % 5;
      if ((course & 1) === 0) return shingleDark(x & ~1, y, z & ~1);
      if (col === 0) return shingleLight(x & ~1, y, z & ~1);
      return shingleBase(x & ~1, y, z & ~1);
    },
    shingleDark: (x, y, z) => shingleDark(x & ~1, y, z & ~1),
    shutterGreen: (x, y, z) => shutterBrush(x & ~1, y & ~1, z & ~1),
    flowerBox: (x, y, z) => flowerBox(x & ~1, y & ~1, z & ~1),
    foliage: (x, y, z) => foliage(x, y, z),
    blossom: (x, y, z) => blossom(x, y, z),
    ironDark: (x, y, z) => ironDk(x & ~1, y & ~1, z & ~1),
    ironMid: (x, y, z) => ironMid(x & ~1, y & ~1, z & ~1),
    brassGold: (x, y, z) => brass(x & ~1, y & ~1, z & ~1),
    clothCream: (x, y, z) => clothCream(x & ~1, y & ~1, z & ~1),
    clothCrimson: (x, y, z) => clothCrimson(x & ~1, y & ~1, z & ~1),
    amberGlow: PAL.amberGlow,
    hearthEmber: PAL.hearthEmber,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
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

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_FORGED);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.ironDark, MAT_FORGED);
}

function addOakBarrel(g, cx, y0, cz, P) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 10, cz + 3, P.timberMid, MAT_TIMBER);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 8, cz + 3, P.timberLight, MAT_TIMBER);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 8, cz + 4, P.timberLight, MAT_TIMBER);
  g.box(cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, P.ironDark, MAT_FORGED);
  g.box(cx - 4, y0 + 8, cz - 4, cx + 4, y0 + 8, cz + 4, P.ironDark, MAT_FORGED);
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, color) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, color, MAT_TIMBER);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, color) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, color, MAT_TIMBER);
  }
}

function carveTavernWindow(g, face, wallPos, centerU, yBot, halfW, height, P, glassSpecs, opts = {}) {
  const { shutters = true, flowerBox = false, stoneSill = true } = opts;
  const yTop = yBot + height;
  const stampStone = semanticWallFrame(g, face, wallPos, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, wallPos, MAT_TIMBER);
  const stampTile = semanticWallFrame(g, face, wallPos, MAT_TILE);
  const stampFoliage = semanticWallFrame(g, face, wallPos, MAT_FOLIAGE);

  // Projecting sill extended inward to d = -5 (keeps emissive_lamp backing 6-connected to ground!)
  stampStone(centerU - halfW - 2, yBot - 2, -5, centerU + halfW + 2, yBot - 1, 3, stoneSill ? P.stoneTrim : P.timberMid, stoneSill ? MAT_ASHLAR : MAT_TIMBER);
  stampStone(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 3, 2, P.plinthMid, MAT_ASHLAR);
  stampStone(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 3, 2, P.plinthMid, MAT_ASHLAR);
  stampTimber(centerU - halfW - 2, yTop + 1, -1, centerU + halfW + 2, yTop + 2, 3, P.timberDark, MAT_TIMBER);
  stampTile(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.shingleDark, MAT_TILE);

  // Outer timber jambs
  stampTimber(centerU - halfW - 1, yBot, -1, centerU - halfW, yTop, 2, P.timberDark, MAT_TIMBER);
  stampTimber(centerU + halfW, yBot, -1, centerU + halfW + 1, yTop, 2, P.timberDark, MAT_TIMBER);

  // Projecting hinged forest-green tavern shutters with iron strap hinges
  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.6));
    stampTimber(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterGreen, MAT_TIMBER);
    stampTimber(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterGreen, MAT_TIMBER);
    stampTimber(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_FORGED);
    stampTimber(centerU - halfW - shW - 1, yTop - 4, 2, centerU - halfW - 2, yTop - 3, 3, P.ironDark, MAT_FORGED);
    stampTimber(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_FORGED);
    stampTimber(centerU + halfW + 2, yTop - 4, 2, centerU + halfW + shW + 1, yTop - 3, 3, P.ironDark, MAT_FORGED);
  }

  // Terracotta flower box strictly below window aperture (foliage <= yBot - 1 -> 0 glazing occlusion!)
  if (flowerBox) {
    stampTile(centerU - halfW + 1, yBot - 5, 1, centerU + halfW - 1, yBot - 3, 4, P.flowerBox, MAT_TILE);
    stampFoliage(centerU - halfW + 2, yBot - 2, 2, centerU + halfW - 2, yBot - 1, 4, P.foliage, MAT_FOLIAGE);
    stampFoliage(centerU - halfW + 3, yBot - 1, 3, centerU - halfW + 5, yBot - 1, 4, P.blossom, MAT_FOLIAGE);
    stampFoliage(centerU + halfW - 5, yBot - 1, 3, centerU + halfW - 3, yBot - 1, 4, P.clothCream, MAT_FOLIAGE);
  }

  // Carve recessed window opening strictly AFTER outer frame (d = -4..+2)
  clearWall(g, face, wallPos, centerU - halfW + 1, yBot, -4, centerU + halfW - 1, yTop, 2);

  // Grounded warm tavern interior glow backing at d = -5 (seated directly on yBot - 1)
  stampStone(centerU - halfW + 2, yBot, -5, centerU + halfW - 2, yTop - 1, -5, P.amberGlow, MAT_LAMP);

  // Flush exterior cruciform oak mullion at d = 0 (strictly proud of glass at d = -2.8)
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stampTimber(centerU, yBot, 0, centerU, yTop, 0, P.timberDark, MAT_TIMBER);
  stampTimber(centerU - halfW + 1, yMid, 0, centerU + halfW - 1, yMid, 0, P.timberDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallPos,
    u: centerU + 0.5,
    v: yBot + height * 0.5,
    d: -2.8,
    size: [r4((halfW * 2 - 2) * VS), r4(height * VS)],
    tint: 0xf0c97a,
  });
}

function addDormerZ(g, glassSpecs, cx, zWall, zOut, yBase, wHalf, h, P) {
  const zFace = zWall + zOut * 6;
  const zBack = zWall - zOut * 16;
  const zMin = Math.min(zFace, zBack);
  const zMax = Math.max(zFace, zBack);
  const face = zOut > 0 ? 'front' : 'rear';

  // Side cheeks & grounded floor base bridging into main roof slope
  g.box(cx - wHalf, yBase - 4, zMin, cx - wHalf + 2, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx + wHalf - 2, yBase - 4, zMin, cx + wHalf, yBase + h, zMax, P.plasterZY, MAT_PLASTER);
  g.box(cx - wHalf, yBase - 3, zMin, cx + wHalf, yBase + 2, zMax, P.timberDark, MAT_TIMBER);
  g.box(cx - wHalf, yBase, Math.min(zFace - zOut, zFace), cx + wHalf, yBase + h, Math.max(zFace - zOut, zFace), P.plasterXY, MAT_PLASTER);
  g.box(cx - wHalf - 1, yBase, Math.min(zFace - zOut, zFace + zOut), cx - wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.timberDark, MAT_TIMBER);
  g.box(cx + wHalf - 1, yBase, Math.min(zFace - zOut, zFace + zOut), cx + wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.timberDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + h - 1, Math.min(zFace - zOut, zFace + zOut), cx + wHalf + 1, yBase + h + 1, Math.max(zFace - zOut, zFace + zOut), P.timberDark, MAT_TIMBER);
  g.box(cx - wHalf - 1, yBase + 1, Math.min(zFace, zFace + zOut * 2), cx + wHalf + 1, yBase + 2, Math.max(zFace, zFace + zOut * 2), P.timberMid, MAT_TIMBER);

  // Pitched dormer gable roof with explicitly filled front & rear gable pediments (ground-connected!)
  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.shingle, MAT_TILE);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.shingle, MAT_TILE);
    if (span > 1) {
      g.box(cx - span + 2, y, Math.min(zFace - zOut, zFace), cx + span - 2, y, Math.max(zFace - zOut, zFace), P.plasterXY, MAT_PLASTER);
      g.box(cx - span + 2, y, zBack, cx + span - 2, y, zBack, P.timberDark, MAT_TIMBER);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.ironDark, MAT_FORGED);

  // Carve dormer interior cleanly AFTER roof & pediment assembly (`zMin - 2 .. zFace + zOut`)
  g.clearBox(cx - wHalf + 3, yBase + 3, Math.min(zFace + zOut, zFace - zOut * 4), cx + wHalf - 3, yBase + h - 2, Math.max(zFace + zOut, zFace - zOut * 4));
  // Grounded warm emissive backing seated on dormer floor (`yBase + 2`) at `d = -5`
  const backZ = zFace - zOut * 5;
  g.box(cx - wHalf + 3, yBase + 3, backZ, cx + wHalf - 3, yBase + h - 2, backZ, P.amberGlow, MAT_LAMP);
  // Flush exterior cruciform mullion at `zFace`
  g.box(cx, yBase + 3, zFace, cx, yBase + h - 2, zFace, P.timberDark, MAT_TIMBER);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace, P.timberDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: zFace,
    u: cx + 0.5,
    v: yBase + 3 + (h - 5) * 0.5,
    d: -2.8,
    size: [r4((wHalf * 2 - 6) * VS), r4((h - 5) * VS)],
    tint: 0xf0c97a,
  });
}

function mountBanner(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, P, clothSpecs, kind = 'banner', outerD = 5) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerVox = plane + sign * outerD;

  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.ironDark, MAT_FORGED);
  stamp(centerU - 1, rodY, 0, centerU + 1, rodY + 1, outerD - 1, P.ironDark, MAT_FORGED);

  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * banWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.brassGold(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.brassGold(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - banHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(banWCells * VS), r4(banHCells * VS)],
    tint,
    pin: 'top',
    kind,
    amplitude: kind === 'awning' ? 0.045 : 0.065,
    phase,
  });
}

function buildSignboardSubGrid(P) {
  // Swinging hanging ale-tankard signboard beneath fixed iron cantilever bracket
  // World offset: [SIGN_X + 3, SIGN_Y - 15, SIGN_Z - 1], size: [11, 15, 3]
  const sg = new VoxelCraftGrid(11, 15, 3, { voxelSizeMeters: VS });
  // Twin iron suspension chains up to pivot top (y = 14)
  sg.box(2, 11, 1, 2, 14, 1, P.ironMid, MAT_FORGED);
  sg.box(8, 11, 1, 8, 14, 1, P.ironMid, MAT_FORGED);
  // Iron frame bands & oak signboard panel
  sg.box(0, 0, 1, 10, 1, 1, P.ironDark, MAT_FORGED);
  sg.box(0, 11, 1, 10, 12, 1, P.ironDark, MAT_FORGED);
  sg.box(1, 1, 0, 9, 11, 2, P.timberDark, MAT_TIMBER);
  // Sculpted gilded brass ale tankard emblem + creamy foam crest on both sides
  sg.box(3, 3, 0, 6, 8, 2, P.brassGold, MAT_BRASS);
  sg.box(3, 9, 0, 6, 10, 2, P.clothCream, MAT_FABRIC);
  sg.box(7, 4, 1, 8, 7, 1, P.brassGold, MAT_BRASS);
  return sg;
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,10.75,9.8125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.6,0,0],"yaw":0,"sizeM":[0.9,3.2,5.25],"options":["stair_plan_primary_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.875,"points":[[0,0,2.1],[0,3.1875,-2.1]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_hall_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":3.1875},{"roomId":"traveller_guest_corridor_2f","floorId":1,"kind":"bedroom","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":3.1875,"ceiling":3.0}],"connectors":[{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"tavern_common_hall_1f","to":"traveller_guest_corridor_2f"}],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]},{"id":"guest_corridor_focus","kind":"room","at":[0,3.1875,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_hall_1f","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":3.1875},{"roomId":"tavern_common_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.1875,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8},{"roomId":"traveller_guest_corridor_2f","floorId":1,"kind":"bedroom","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":3.1875,"ceiling":3.0}],"connectors":[{"id":"door_alt_tavern_common_hall_1f_alcove","kind":"doorway","from":"tavern_common_hall_1f","to":"tavern_common_hall_1f_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"tavern_common_hall_1f","to":"traveller_guest_corridor_2f"}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"tavern_common_hall_1f_alcove_target","kind":"room","at":[2.0785,0,0]},{"id":"guest_corridor_focus","kind":"room","at":[0,3.1875,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeTavernPainters();
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const glassSpecs = [];
  const clothSpecs = [];

  const stampFront1 = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const stampRear1 = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const stampLeft1 = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const stampRight1 = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  // 1. DEEP GROUNDED FIELDSTONE PLINTH (y = 0..GRADE+11) -> minY = -1.0m
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark, MAT_STONE);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid, MAT_STONE);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim, MAT_ASHLAR);

  g.clearBox(a + 4, GRADE + 1, c + 4, b - 4, FLOOR2_Y - 1, d - 4);
  g.box(a + 4, GRADE - 1, c + 4, b - 4, GRADE, d - 4, P.plankXZ, MAT_TIMBER);

  // 2. GROUND FLOOR FIELDSTONE WALLS & STEPPED BUTTRESSES
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneXY, MAT_ASHLAR);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneZY, MAT_ASHLAR);

  stampFront1(a - 1, GRADE + 14, 1, b + 1, GRADE + 15, 2, P.stoneTrim, MAT_ASHLAR);
  stampRear1(a - 1, GRADE + 14, 1, b + 1, GRADE + 15, 2, P.stoneTrim, MAT_ASHLAR);
  stampRight1(c - 1, GRADE + 14, 1, d + 1, GRADE + 15, 2, P.stoneTrim, MAT_ASHLAR);
  stampLeft1(c - 1, GRADE + 14, 1, d + 1, GRADE + 15, 2, P.stoneTrim, MAT_ASHLAR);

  const pierCfg = (center, isSide = false) => ({
    center,
    base: 0,
    spring: FLOOR2_Y - 4,
    half: 3,
    stone: isSide ? P.stoneZY : P.stoneXY,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront1, pierCfg(a + 2, false));
  steppedPier(stampFront1, pierCfg(b - 2, false));
  steppedPier(stampRear1, pierCfg(a + 2, false));
  steppedPier(stampRear1, pierCfg(mid - 38, false));
  steppedPier(stampRear1, pierCfg(mid + 38, false));
  steppedPier(stampRear1, pierCfg(b - 2, false));
  steppedPier(stampRight1, pierCfg(c + 2, true));
  steppedPier(stampRight1, pierCfg(zMid - 28, true));
  steppedPier(stampRight1, pierCfg(zMid + 28, true));
  steppedPier(stampRight1, pierCfg(d - 2, true));
  steppedPier(stampLeft1, pierCfg(c + 4, true));
  steppedPier(stampLeft1, pierCfg(d - 4, true));

  // 3. JETTY BRESSUMMER BEAMS & CARVED OAK CORBELS
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 2, jC - 1, jB + 1, FLOOR2_Y + 1, jD + 1, P.timberDark, MAT_TIMBER);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.plankXZ, MAT_TIMBER);

  for (let x = a + 12; x <= b - 12; x += 16) {
    g.box(x - 1, FLOOR2_Y - 3, c + 4, x + 1, FLOOR2_Y - 1, d - 4, P.timberDark, MAT_TIMBER);
  }
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.timberMid, MAT_TIMBER);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.timberDark, MAT_TIMBER);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.timberMid, MAT_TIMBER);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.timberDark, MAT_TIMBER);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.timberMid, MAT_TIMBER);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.timberDark, MAT_TIMBER);
  }
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.timberDark, MAT_TIMBER);
  }

  // 4. SECOND FLOOR JETTIED HALF-TIMBERED WALLS
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterXY, MAT_PLASTER);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterZY, MAT_PLASTER);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterZY, MAT_PLASTER);

  const stampFront2 = semanticWallFrame(g, 'front', jD, MAT_TIMBER);
  const stampRear2 = semanticWallFrame(g, 'rear', jC, MAT_TIMBER);
  const stampRight2 = semanticWallFrame(g, 'right', jB, MAT_TIMBER);
  const stampLeft2 = semanticWallFrame(g, 'left', jA, MAT_TIMBER);

  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark, MAT_TIMBER);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark, MAT_TIMBER);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.timberDark, MAT_TIMBER);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.timberDark, MAT_TIMBER);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark, MAT_TIMBER);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark, MAT_TIMBER);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.timberDark, MAT_TIMBER);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.timberDark, MAT_TIMBER);

  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.timberDark, MAT_TIMBER);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.timberDark, MAT_TIMBER);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.timberDark, MAT_TIMBER);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.timberDark, MAT_TIMBER);
  }

  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.timberDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.timberDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.timberDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.timberDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.timberDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.timberDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.timberDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.timberDark);

  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.timberDark, MAT_TIMBER);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);

  // 5. STEEP CLAY-SHINGLE GABLE ROOF & FOUR SKYLIGHT DORMERS
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= ROOF_RISE; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / ROOF_RISE)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, P.shingle, MAT_TILE);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, P.shingle, MAT_TILE);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.timberDark, MAT_TIMBER);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.timberDark, MAT_TIMBER);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.timberDark, MAT_TIMBER);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.timberDark, MAT_TIMBER);
    }
  }
  g.box(jA - 8, PLATE + ROOF_RISE, zMid - 2, jB + 8, PLATE + ROOF_RISE + 3, zMid + 2, P.timberDark, MAT_TIMBER);
  g.box(jA - 7, PLATE + ROOF_RISE + 2, zMid - 1, jB + 7, PLATE + ROOF_RISE + 4, zMid + 1, P.shingleDark, MAT_TILE);
  g.box(jB + 6, PLATE + ROOF_RISE + 4, zMid, jB + 6, PLATE + ROOF_RISE + 10, zMid, P.ironDark, MAT_FORGED);
  g.box(jB + 5, PLATE + ROOF_RISE + 7, zMid - 1, jB + 7, PLATE + ROOF_RISE + 8, zMid + 1, P.brassGold, MAT_BRASS);

  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + ROOF_RISE - 1, zMid + 2, P.timberDark, MAT_TIMBER);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.timberDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.timberDark);
  }
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.timberDark, MAT_TIMBER);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.timberDark, MAT_TIMBER);
  }
  // East gable keg hoist beam & shuttered loft hatch
  g.box(jB, PLATE + 26, zMid - 1, jB + 12, PLATE + 28, zMid + 1, P.timberDark, MAT_TIMBER);
  g.box(jB + 10, PLATE + 20, zMid, jB + 10, PLATE + 26, zMid, P.ironDark, MAT_FORGED);
  g.box(jB - 1, PLATE + 6, zMid - 7, jB + 2, PLATE + 20, zMid + 7, P.shutterGreen, MAT_TIMBER);
  g.box(jB - 1, PLATE + 5, zMid - 8, jB + 2, PLATE + 21, zMid - 7, P.timberDark, MAT_TIMBER);
  g.box(jB - 1, PLATE + 5, zMid + 7, jB + 2, PLATE + 21, zMid + 8, P.timberDark, MAT_TIMBER);

  // Four gabled skylight dormers carved strictly after roof assembly
  addDormerZ(g, glassSpecs, mid - 30, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid + 30, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid - 30, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, glassSpecs, mid + 30, jC + 6, -1, PLATE + 8, 10, 14, P);

  // 6. MONUMENTAL WEST-WALL FIELDSTONE HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  const chZ0 = zMid - 14;
  const chZ1 = zMid + 14;
  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark, MAT_STONE);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneZY, MAT_ASHLAR);
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim, MAT_ASHLAR);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim, MAT_ASHLAR);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneZY, MAT_ASHLAR);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim, MAT_ASHLAR);
  g.box(20, PLATE + 15, chZ0 + 7, a + 1, CHIMNEY_TOP_Y - 4, chZ1 - 7, P.stoneLight, MAT_ASHLAR);
  g.box(18, CHIMNEY_TOP_Y - 4, chZ0 + 5, a + 3, CHIMNEY_TOP_Y - 1, chZ1 - 5, P.stoneTrim, MAT_ASHLAR);
  g.box(19, CHIMNEY_TOP_Y, chZ0 + 6, a + 2, CHIMNEY_TOP_Y + 1, chZ1 - 6, P.plinthMid, MAT_STONE);

  const flueX0 = 22;
  const flueX1 = 27;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, CHIMNEY_TOP_Y + 2, flueZ1);
  g.box(20, GRADE + 2, zMid - 8, 21, GRADE + 18, zMid + 8, P.chimneySoot, MAT_STONE);
  g.clearBox(22, GRADE + 2, zMid - 8, a + 5, GRADE + 20, zMid + 8);
  g.box(a + 3, GRADE, zMid - 11, a + 10, GRADE + 1, zMid + 11, P.stoneTrim, MAT_ASHLAR);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.timberDark, MAT_TIMBER);
  g.box(24, GRADE + 12, zMid - 7, 24, GRADE + 12, zMid + 7, P.ironDark, MAT_FORGED);
  g.box(24, GRADE + 7, zMid - 2, 26, GRADE + 10, zMid + 2, P.ironDark, MAT_FORGED);
  g.box(23, GRADE + 2, zMid - 4, 26, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);

  // 7. FRONT ENTRANCE PORTAL, COVERED RAIN-PORCH & FIXED IRON SIGN BRACKET
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  archRing(stampFront1, {
    center: mid,
    spring: GRADE + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.stoneLight,
  });
  g.box(mid - DOOR_HALF - 2, GRADE + 1, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.timberDark, MAT_TIMBER);
  g.box(mid + DOOR_HALF, GRADE + 1, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.timberDark, MAT_TIMBER);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.timberDark, MAT_TIMBER);

  // North kitchen/cellar doorway (walkable, zero glass)
  g.clearBox(mid - 11, GRADE + 1, c - 4, mid + 11, GRADE + 36, c + 6);
  archRing(stampRear1, {
    center: mid,
    spring: GRADE + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.stoneLight,
  });
  g.box(mid - 13, GRADE + 1, c - 2, mid - 12, GRADE + 36, c + 2, P.timberDark, MAT_TIMBER);
  g.box(mid + 12, GRADE + 1, c - 2, mid + 13, GRADE + 36, c + 2, P.timberDark, MAT_TIMBER);

  g.box(PORCH_X0 - 2, 0, d + 1, PORCH_X1 + 2, GRADE, PORCH_Z1 + 2, P.plinthMid, MAT_STONE);
  g.box(mid - 18, 0, PORCH_Z1 + 3, mid + 18, GRADE - 2, PORCH_Z1 + 6, P.stoneLight, MAT_ASHLAR);
  g.box(mid - 20, 0, PORCH_Z1 + 7, mid + 20, GRADE - 5, PORCH_Z1 + 10, P.stoneXY, MAT_ASHLAR);

  for (const px of [PORCH_X0 + 2, mid - 17, mid + 17, PORCH_X1 - 2]) {
    g.box(px - 2, GRADE + 1, PORCH_Z1 - 2, px + 2, GRADE + 8, PORCH_Z1 + 2, P.stoneTrim, MAT_ASHLAR);
    g.box(px - 1, GRADE + 9, PORCH_Z1 - 1, px + 1, PORCH_BEAM_Y, PORCH_Z1 + 1, P.timberDark, MAT_TIMBER);
    addDiagonalBraceZ(g, px, PORCH_BEAM_Y - 8, px + (px < mid ? 6 : -6), PORCH_BEAM_Y - 1, PORCH_Z1 - 1, PORCH_Z1 + 1, P.timberMid);
  }
  g.box(PORCH_X0, PORCH_BEAM_Y, PORCH_Z1 - 2, PORCH_X1, PORCH_BEAM_Y + 3, PORCH_Z1 + 2, P.timberDark, MAT_TIMBER);
  g.box(PORCH_X0, GRADE + 15, PORCH_Z1 - 1, mid - 17, GRADE + 17, PORCH_Z1 + 1, P.timberMid, MAT_TIMBER);
  g.box(mid + 17, GRADE + 15, PORCH_Z1 - 1, PORCH_X1, GRADE + 17, PORCH_Z1 + 1, P.timberMid, MAT_TIMBER);
  for (let bx = PORCH_X0 + 6; bx <= mid - 22; bx += 5) {
    g.box(bx, GRADE + 1, PORCH_Z1, bx + 1, GRADE + 15, PORCH_Z1, P.timberLight, MAT_TIMBER);
  }
  for (let bx = mid + 22; bx <= PORCH_X1 - 6; bx += 5) {
    g.box(bx, GRADE + 1, PORCH_Z1, bx + 1, GRADE + 15, PORCH_Z1, P.timberLight, MAT_TIMBER);
  }

  for (let dz = 0; dz <= 25; dz += 1) {
    const ry = PORCH_BEAM_Y + 2 + Math.round((25 - dz) * 0.36);
    g.box(PORCH_X0 - 3, ry, d + dz, PORCH_X1 + 3, ry + 1, d + dz, P.shingle, MAT_TILE);
  }
  addOakBarrel(g, PORCH_X0 + 8, GRADE + 1, d + 8, P);
  addOakBarrel(g, PORCH_X1 - 8, GRADE + 1, d + 8, P);
  g.box(PORCH_X1 - 14, GRADE + 4, d + 14, PORCH_X1 - 5, GRADE + 6, d + 18, P.timberLight, MAT_TIMBER);
  g.box(PORCH_X1 - 13, GRADE + 1, d + 15, PORCH_X1 - 12, GRADE + 4, d + 17, P.timberDark, MAT_TIMBER);
  g.box(PORCH_X1 - 7, GRADE + 1, d + 15, PORCH_X1 - 6, GRADE + 4, d + 17, P.timberDark, MAT_TIMBER);

  // Fixed forged-iron signboard bracket on front-right porch post (hanging board is separable kinetic submesh!)
  g.box(SIGN_X - 2, SIGN_Y, SIGN_Z, SIGN_X + 14, SIGN_Y + 1, SIGN_Z, P.ironDark, MAT_FORGED);
  g.box(SIGN_X, SIGN_Y - 6, SIGN_Z, SIGN_X + 1, SIGN_Y, SIGN_Z, P.ironDark, MAT_FORGED);
  for (let i = 0; i <= 6; i += 1) {
    g.set(SIGN_X + i, SIGN_Y - 6 + i, SIGN_Z, P.ironMid(SIGN_X + i, SIGN_Y - 6 + i, SIGN_Z), MAT_FORGED);
  }

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid - 17, GRADE + 35, PORCH_Z1 + 2, 0, 1, P);
  addWallLantern(g, mid + 17, GRADE + 35, PORCH_Z1 + 2, 0, 1, P);

  // 8. REAR COURTYARD SERVICE HOOD, WOODPILE SHELTER & EAST BARREL ALCOVE
  g.box(mid - 16, 0, c - 10, mid + 16, GRADE, c - 1, P.plinthMid, MAT_STONE);
  g.box(mid - 14, GRADE + 1, c - 9, mid - 12, GRADE + 34, c - 7, P.timberDark, MAT_TIMBER);
  g.box(mid + 12, GRADE + 1, c - 9, mid + 14, GRADE + 34, c - 7, P.timberDark, MAT_TIMBER);
  for (let dz = 0; dz <= 12; dz += 1) {
    const ry = GRADE + 33 + Math.round((12 - dz) * 0.45);
    g.box(mid - 16, ry, c - dz, mid + 16, ry + 1, c - dz, P.shingle, MAT_TILE);
  }
  for (let ly = 0; ly < 4; ly += 1) {
    for (let lx = a + 10; lx <= a + 28; lx += 3) {
      g.box(lx, GRADE + 1 + ly * 3, c - 6, lx + 2, GRADE + 3 + ly * 3, c - 2, P.timberLight, MAT_TIMBER);
      g.box(lx, GRADE + 1 + ly * 3, c - 7, lx + 2, GRADE + 3 + ly * 3, c - 7, P.endgrain, MAT_ENDGRAIN);
    }
  }
  addWallLantern(g, mid + 15, GRADE + 26, c - 1, 0, -1, P);

  g.box(b + 1, 0, zMid - 18, b + 10, GRADE, zMid + 18, P.plinthMid, MAT_STONE);
  g.box(b + 8, GRADE + 1, zMid - 16, b + 9, GRADE + 34, zMid - 15, P.timberDark, MAT_TIMBER);
  g.box(b + 8, GRADE + 1, zMid + 15, b + 9, GRADE + 34, zMid + 16, P.timberDark, MAT_TIMBER);
  for (let dx = 0; dx <= 11; dx += 1) {
    const ry = GRADE + 33 + Math.round((11 - dx) * 0.45);
    g.box(b + dx, ry, zMid - 19, b + dx, ry + 1, zMid + 19, P.shingle, MAT_TILE);
  }
  addOakBarrel(g, b + 5, GRADE + 1, zMid - 9, P);
  addOakBarrel(g, b + 5, GRADE + 1, zMid + 9, P);

  // 9. RECESSED WARM-AMBER MULLIONED WINDOWS ON ALL FOUR FACADES
  carveTavernWindow(g, 'front', d, a + 22, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'front', d, b - 22, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'front', jD, a + 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });
  carveTavernWindow(g, 'front', jD, mid, FLOOR2_Y + 14, 8, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });
  carveTavernWindow(g, 'front', jD, b - 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });

  carveTavernWindow(g, 'rear', c, a + 24, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'rear', c, b - 24, GRADE + 18, 7, 18, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'rear', jC, a + 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });
  carveTavernWindow(g, 'rear', jC, b - 30, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });

  carveTavernWindow(g, 'right', b, zMid, GRADE + 18, 7, 16, P, glassSpecs, { shutters: false, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'right', jB, zMid - 26, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });
  carveTavernWindow(g, 'right', jB, zMid + 26, FLOOR2_Y + 14, 7, 18, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });

  carveTavernWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, glassSpecs, { shutters: true, flowerBox: false, stoneSill: true });
  carveTavernWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });
  carveTavernWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, glassSpecs, { shutters: true, flowerBox: true, stoneSill: false });

  // 10. WALKABLE 1F TAPROOM, OAK ALE BAR, TABLES & INSET 17-TREAD OAK STAIRCASE
  g.box(a + 16, GRADE + 1, c + 16, a + 54, GRADE + 16, c + 20, P.timberMid, MAT_TIMBER);
  g.box(a + 15, GRADE + 16, c + 15, a + 55, GRADE + 17, c + 21, P.timberLight, MAT_TIMBER);
  g.box(a + 26, GRADE + 18, c + 17, a + 28, GRADE + 21, c + 19, P.brassGold, MAT_BRASS);
  g.box(a + 42, GRADE + 18, c + 17, a + 44, GRADE + 20, c + 19, P.amberGlow, MAT_LAMP);
  addOakBarrel(g, a + 22, GRADE + 1, c + 9, P);
  addOakBarrel(g, a + 36, GRADE + 1, c + 9, P);

  // Communal oak dining table & benches in taproom center
  g.box(mid - 10, GRADE + 1, zMid - 6, mid - 8, GRADE + 10, zMid + 6, P.timberDark, MAT_TIMBER);
  g.box(mid + 8, GRADE + 1, zMid - 6, mid + 10, GRADE + 10, zMid + 6, P.timberDark, MAT_TIMBER);
  g.box(mid - 12, GRADE + 11, zMid - 8, mid + 12, GRADE + 12, zMid + 8, P.plankXZ, MAT_TIMBER);
  g.box(mid - 1, GRADE + 13, zMid - 1, mid + 1, GRADE + 15, zMid + 1, P.amberGlow, MAT_LAMP);
  g.box(mid - 10, GRADE + 1, zMid - 14, mid + 10, GRADE + 6, zMid - 11, P.timberMid, MAT_TIMBER);
  g.box(mid - 10, GRADE + 1, zMid + 11, mid + 10, GRADE + 6, zMid + 14, P.timberMid, MAT_TIMBER);

  // Solid 17-tread oak staircase inset >= 12 vox from East wall (zero East window occlusion!)
  const stairX0 = b - 27; // 141
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 154 (14 vox from PLAN_B = 168!)
  const stairStartZ = d - 26;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN;

  g.clearBox(stairX0 - 1, FLOOR2_Y - 1, Math.max(c + 8, stairEndZ - 8), stairX1 + 1, FLOOR2_Y + 18, stairStartZ - 10);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 1 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.timberMid, MAT_TIMBER);
    g.box(stairX0, ty + STAIR_RISE - 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.timberLight, MAT_TIMBER);
    if (i % 4 === 0) {
      g.box(stairX0, ty + STAIR_RISE, tz0, stairX0 + 1, ty + STAIR_RISE + 12, tz0 + 1, P.timberDark, MAT_TIMBER);
    }
  }
  g.box(stairX0 - 1, FLOOR2_Y + 12, Math.max(c + 8, stairEndZ - 8), stairX0, FLOOR2_Y + 14, stairStartZ - 10, P.timberDark, MAT_TIMBER);
  for (let bz = Math.max(c + 10, stairEndZ - 6); bz <= stairStartZ - 12; bz += 6) {
    g.box(stairX0 - 1, FLOOR2_Y + 1, bz, stairX0, FLOOR2_Y + 12, bz, P.timberMid, MAT_TIMBER);
  }

  // 2F Guestroom Corridor Partition Archway & Traveler Bed
  g.box(mid - 20, FLOOR2_Y + 1, c + 6, mid - 18, PLATE - 2, zMid - 14, P.timberMid, MAT_TIMBER);
  g.box(mid - 20, FLOOR2_Y + 1, zMid + 14, mid - 18, PLATE - 2, d - 6, P.timberMid, MAT_TIMBER);
  g.box(mid - 20, FLOOR2_Y + 34, zMid - 14, mid - 18, PLATE - 2, zMid + 14, P.timberDark, MAT_TIMBER);
  // Traveler guest bed in West 2F room (clear of West windows)
  g.box(a + 24, FLOOR2_Y + 1, zMid - 8, a + 44, FLOOR2_Y + 6, zMid + 8, P.timberDark, MAT_TIMBER);
  g.box(a + 25, FLOOR2_Y + 7, zMid - 7, a + 43, FLOOR2_Y + 8, zMid + 7, P.clothCream, MAT_FABRIC);
  g.box(a + 31, FLOOR2_Y + 7, zMid - 7, a + 43, FLOOR2_Y + 9, zMid + 7, P.clothCrimson, MAT_SILK);

  // 11. TAVERN BANNERS & STRIPED PORCH AWNING VALANCES (RGB <= 0xf0, 1x1x1 brass collars, 0/0/0 sanitizer)
  // Two porch valances (`kind: 'awning'`, width = 15 vox = 0.9375m, height = 6 vox = 0.375m, clearance = 2.50m)
  mountBanner(g, 'front', PORCH_Z1 + 2, mid - 25, PORCH_BEAM_Y + 1, 15, 6, PAL.clothCrimson, 0.2, P, clothSpecs, 'awning', 1);
  mountBanner(g, 'front', PORCH_Z1 + 2, mid + 25, PORCH_BEAM_Y + 1, 15, 6, PAL.clothGold, 0.9, P, clothSpecs, 'awning', 1);
  // Four solid-pier heraldic banners clear of all windows & shutters
  mountBanner(g, 'front', jD, a + 9, FLOOR2_Y + 38, 8, 22, PAL.clothGold, 0.45, P, clothSpecs, 'banner', 5);
  mountBanner(g, 'front', jD, b - 9, FLOOR2_Y + 38, 8, 22, PAL.clothCrimson, 1.35, P, clothSpecs, 'banner', 5);
  mountBanner(g, 'right', jB, zMid, FLOOR2_Y + 38, 8, 22, PAL.clothGold, 2.0, P, clothSpecs, 'banner', 5);
  mountBanner(g, 'rear', jC, mid, FLOOR2_Y + 38, 8, 22, PAL.clothCrimson, 2.7, P, clothSpecs, 'banner', 5);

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

  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    buildSignboardSubGrid(P),
    [SIGN_X + 3, SIGN_Y - 15, SIGN_Z - 1],
    [SIGN_X + 8.5, SIGN_Y, SIGN_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signBuilt.pivotWorld }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    chimneyFlue: Object.freeze({
      continuousHollowFlue: true,
      flueCenterX: lx((flueX0 + flueX1) * 0.5),
      flueCenterZ: lz(zMid),
      hearthFloorY: ly(GRADE + 2),
      chimneyCrownY: ly(CHIMNEY_TOP_Y),
    }),
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(signBuilt.node);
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
  h.interiorMeta = builtInteriorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.shingleBase, 1.0);
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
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
