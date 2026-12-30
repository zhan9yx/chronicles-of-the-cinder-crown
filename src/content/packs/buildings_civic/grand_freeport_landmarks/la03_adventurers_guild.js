/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_adventurers_guild.js
 * Unified Single Gold Version — Grand Adventurers Guild (`c9_fpt_grand_adventurers_guild`).
 *
 * Deep-Polish Architectural Craft (`0.0625m` micro-voxel resolution, `groundOffsetY === 0`):
 * - Orthogonal face-tangent painted Freeport granite ashlar (`plane: 'xy'|'zy'|'xz'`), undulating
 *   coastal plinth moss weathering, quoined twin corner turrets with corbeled belfries and conical
 *   slate spires, jettied half-timbered Story 2 with carved corbels, framed gable king-post trusses,
 *   louvered attic lancets, dressed radial voussoir front portal, timber-hooded rear courtyard
 *   portal, recessed multi-pane mullioned windows with iron-strapped shutters, and warm interior
 *   candlelit chandeliers (`0` occluded glass, `0` floating cloth).
 * - Three separate compact `VoxelCraftGrid` kinetic submeshes using strictly canonical semantic
 *   materials (`0` `matte_voxel`, `0` node-name material keys):
 *   1. `adventurers_guild_call_bell` (`oscillate` in front gable arched bell niche)
 *   2. `adventurers_guild_compass_vane` (`rotate` continuously atop central ridge cupola, no `amplitude`)
 *   3. `adventurers_guild_front_door` (`actuator` ship-oak & wrought-iron door hinged open inside jamb)
 * - Preserves full socket union `[...PRIMARY_GUILD_SOCKETS, ...LEGACY_V1_SOCKETS]`, strict 3-key
 *   `atomicSpec`, `roomKit`, and pure-data 10-field `frontageSpec` across all 5 export sites.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_grand_adventurers_guild';
export const entryId = id;

const VS = 0.0625;
const DIM_X = 196;
const DIM_Y = 196;
const DIM_Z = 176;
const CX = 98;
const CZ = 84;

const GRADE = 8;
const FLOOR2 = 58;
const PLATE = 104;

const PLAN_A = 18;
const PLAN_B = 178;
const PLAN_C = 22;
const PLAN_D = 132;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 16;
const MAIN_DOOR_H = 38;
const REAR_DOOR_HW = 12;
const REAR_DOOR_H = 34;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
});

const SHELL_SPEC = Object.freeze({
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  groundOffsetY: 0,
  plinthHeightM: r4(GRADE * VS),
  plateHeightM: r4(PLATE * VS),
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  mainPortal: Object.freeze({
    id: 'guild_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'guild_rear_courtyard_portal',
    face: 'rear',
    clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
    clearHeightM: r4(REAR_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, STORY1_M]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    face: 'front',
    x: CX,
    y: GRADE,
    z: PLAN_D,
    widthMeters: r4(MAIN_DOOR_HW * 2 * VS),
    heightMeters: r4(MAIN_DOOR_H * VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'guild_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'guild_rear_courtyard_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_C - CZ) * VS),
      clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
      clearHeightM: r4(REAR_DOOR_H * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'adventurers_guild_grand_hall',
      name: '一层自由港冒险者总公会大厅空壳',
      story: 1,
      floorY: r4(GRADE * VS),
      ceilingY: r4((FLOOR2 - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
    Object.freeze({
      id: 'adventurers_guild_map_gallery',
      name: '二层远征舆图回廊挑空层空壳',
      story: 2,
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((PLATE - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.3125,
  depthM: 9.875,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'plaza_guild_primary',
      planeCoordM: 4.9375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'flanking_octagonal_turrets',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'courtyard_service',
      planeCoordM: -4.9375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'square_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -5.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'chimney_buttress_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 5.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'buttressed_gable_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'guild_main_portal_socket',
      portId: 'guild_main_portal_door',
      role: 'primary_guild_portal',
      at: Object.freeze([0, 0.5, 4.7]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
      thresholdY: r4(GRADE * VS),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: null,
      role: 'legacy_front_threshold',
      at: Object.freeze([0, 0, 4.9375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_adventurers_guild_granite',
      minX: -5.6563,
      maxX: 5.6563,
      minZ: -4.9375,
      maxZ: 4.9375,
      baseY: 0.0,
      topY: r4(GRADE * VS),
      profile: 'stepped_citadel_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'granite_ground_hall',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 3.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_upper_gallery',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_warm_ivory_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.625, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plinth_granite_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_guild_portico_lantern_w', kind: 'lantern', at: Object.freeze([-1.4375, 2.25, 4.3125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_guild_portico_lantern_e', kind: 'lantern', at: Object.freeze([1.4375, 2.25, 4.3125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.75 }),
    Object.freeze({ id: 'fix_guild_banner_w', kind: 'banner_bracket', at: Object.freeze([-1.625, 6.125, 4.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_guild_banner_e', kind: 'banner_bracket', at: Object.freeze([1.625, 6.125, 4.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_guild_charter_plaque', kind: 'sign_bracket', at: Object.freeze([1.5625, 1.625, 4.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.1 }),
    Object.freeze({ id: 'fix_guild_rear_hood_lantern', kind: 'lantern', at: Object.freeze([0, 2.625, -4.375]), normal: Object.freeze([0, 0, -1]), clearanceM: 2.1 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '自由港大冒险者公会',
  nameEn: 'Grand Adventurers Guild',
  lore: '自由港花岗岩阶梯基座上矗立的双层半木构双翼大冒险者公会空壳，双侧圆锥顶角塔护卫左右，主山花镌刻鎏金剑盾罗盘浮雕并悬青铜远征召集钟，屋脊高耸航海罗盘风标与石砌烟囱。',
  shortName: 'grand_adventurers_guild',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  packId: 'pack_c9_grand_freeport_landmarks',
  districtId: 'freeport_grand_adventurers_guild',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'twin_gable_guildhall',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  groundOffsetY: 0,
  minY: 0,
  footprintW: r4((PLAN_B - PLAN_A) * VS),
  footprintD: r4((PLAN_D - PLAN_C) * VS),
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
  doorClearHeightM: r4(MAIN_DOOR_H * VS),
  shellSpec: SHELL_SPEC,
  frontageSpec,
  serviceSocketIds: Object.freeze(['fp_srv_guild_hunt_briefing']),
  connectionPortIds: Object.freeze(['fp_road_north_imperial']),
  exhibitDisplaySocketIds: Object.freeze(['fp_exh_guild_trophy_01']),
  tags: Object.freeze(['freeport', 'landmark', 'guildhall', 'adventurers', 'hunt', 'inlined_canonical']),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

function makeSocket(sid, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id: sid,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

const PRIMARY_GUILD_SOCKETS = Object.freeze([
  makeSocket('guild_bell_socket', 'ring_expedition_bell', [0, 0.5, 5.4], [0, 0.5, 4.6], [0, 0.5, 5.7], Math.PI),
  makeSocket('guild_compass_vane_socket', 'check_compass_vane', [0, 0, 6.2], [0, 0.5, 5.4], [0, 0, 6.5], Math.PI),
  makeSocket('guild_main_portal_socket', 'open_guild_door', [0, 0, 6.0], [0, 0.5, 4.7], [0, 0, 6.4], Math.PI),
  makeSocket('guild_charter_plaque_socket', 'read_text', [1.75, 0.5, 5.3], [1.75, 0.5, 4.5], [1.75, 0.5, 5.6], Math.PI),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6222, y: 0, z: -0.285 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6222, y: 0, z: -1.035 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6222, y: 0, z: -0.285 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.6222, y: 0, z: 1.371 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.6222, y: 0, z: 0.621 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6222, y: 0, z: 1.371 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1588, y: 0.85, z: -0.335 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1588, y: 0.85, z: -1.035 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1588, y: 0.85, z: -0.335 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_GUILD_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'freeport_grand_guildhall',
  stories: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_expedition_call_bell',
      kind: 'control',
      node: 'adventurers_guild_call_bell',
      socket: 'guild_bell_socket',
      at: Object.freeze([0, r4((PLATE + 18) * VS), r4((PLAN_D + 10 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_compass_vane_control',
      kind: 'control',
      node: 'adventurers_guild_compass_vane',
      socket: 'guild_compass_vane_socket',
      at: Object.freeze([0, r4((PLATE + 62) * VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_main_portal_door',
      kind: 'door',
      node: 'adventurers_guild_front_door',
      socket: 'guild_main_portal_socket',
      at: Object.freeze([r4((-MAIN_DOOR_HW - 1) * VS), r4((GRADE + 19) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_main_portal_door_control',
      kind: 'control',
      node: 'adventurers_guild_front_door',
      socket: 'guild_main_portal_socket',
      at: Object.freeze([r4((-MAIN_DOOR_HW - 1) * VS), r4((GRADE + 19) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_charter_plaque',
      kind: 'text',
      socket: 'guild_charter_plaque_socket',
      at: Object.freeze([r4((MAIN_DOOR_HW + 9) * VS), r4((GRADE + 18) * VS), r4((PLAN_D + 16 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const PAL = FREEPORT_DISTRICT_PALETTES.citadel_granite_blackiron;

const C = Object.freeze({
  plinthA: PAL.foundationA,
  plinthB: PAL.foundationB,
  plinthTrim: PAL.foundationTrim,
  mossA: PAL.tideMossA,
  mossB: PAL.tideMossB || 0x4b5c42,
  stoneMain: PAL.wallPrimary,
  stoneSec: PAL.wallSecondary,
  quoinDark: PAL.quoinDark,
  quoinLight: PAL.quoinLight,
  pilaster: PAL.pilasterStone,
  cornice: PAL.corniceTrim,
  plasterMain: 0xe3dac8,
  plasterWarm: 0xd4c9b2,
  timberDark: PAL.timberFrame,
  timberPlank: PAL.timberPlank,
  timberLight: PAL.timberLight,
  shutter: PAL.shutterHex || 0x3b4d5a,
  roofMain: 0x35495c,
  roofLight: 0x48627a,
  roofDark: 0x243342,
  ironDark: PAL.metalDark,
  ironMid: 0x464e57,
  bronzeMid: PAL.bronzeMid,
  gilt: PAL.bronzeBright,
  verdigris: PAL.verdigrisHex || 0x4f7f73,
  crimson: 0x992b2e,
  cream: 0xede4d1,
  floorStone: 0x626770,
  floorBorder: 0x4c5159,
  lanternGlow: PAL.lanternCore,
  warmGlow: PAL.windowGlow || 0xf5c876,
});

// Orthogonal face-tangent surface painters (zero diagonal striping, rich micro-voxel grain)
function buildPainters() {
  return Object.freeze({
    plinthXY: paint('ashlar', C.plinthB, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.07 }),
    plinthZY: paint('ashlar', C.plinthB, { plane: 'zy', courseH: 5, blockW: 12, variance: 0.07 }),
    plinthXZ: paint('ashlar', C.plinthTrim, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    graniteXY: paint('ashlar', C.stoneMain, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.075 }),
    graniteZY: paint('ashlar', C.stoneSec, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.075 }),
    turretXY: paint('ashlar', C.quoinDark, { plane: 'xy', courseH: 6, blockW: 10, variance: 0.08 }),
    turretZY: paint('ashlar', C.quoinDark, { plane: 'zy', courseH: 6, blockW: 10, variance: 0.08 }),
    chimneyXY: paint('ashlar', C.quoinDark, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.085 }),
    pilaster: paint('ashlar', C.pilaster, { courseH: 6, blockW: 10, variance: 0.055 }),
    quoinL: paint('ashlar', C.quoinLight, { courseH: 5, blockW: 8, variance: 0.05 }),
    quoinD: paint('ashlar', C.quoinDark, { courseH: 5, blockW: 8, variance: 0.06 }),
    cornice: paint('ashlar', C.cornice, { courseH: 4, blockW: 12, variance: 0.045 }),
    plasterXY: paint('plaster', C.plasterMain, { plane: 'xy', variance: 0.06 }),
    plasterZY: paint('plaster', C.plasterWarm, { plane: 'zy', variance: 0.065 }),
    timberDark: paint('timber', C.timberDark, { variance: 0.06 }),
    timberPlank: paint('timber', C.timberPlank, { variance: 0.065 }),
    timberLight: paint('timber', C.timberLight, { variance: 0.055 }),
    shutter: paint('timber', C.shutter, { variance: 0.06 }),
    slateMain: paint('tile', C.roofMain, { courseH: 4, blockW: 6, variance: 0.07 }),
    slateDark: paint('tile', C.roofDark, { courseH: 4, blockW: 6, variance: 0.06 }),
    slateLight: paint('tile', C.roofLight, { courseH: 4, blockW: 6, variance: 0.065 }),
    floorXZ: paint('ashlar', C.floorStone, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.065 }),
    iron: paint('metal', C.ironDark, { variance: 0.05 }),
    bronze: paint('metal', C.bronzeMid, { variance: 0.055 }),
    gilt: paint('metal', C.gilt, { variance: 0.05 }),
    plaque: paint('endgrain', C.gilt, { variance: 0.06 }),
    moss: paint('plaster', C.mossA, { variance: 0.09 }),
  });
}

function box(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_ASHLAR) {
  const a0 = Math.round(Math.min(x0, x1));
  const a1 = Math.round(Math.max(x0, x1));
  const b0 = Math.round(Math.min(y0, y1));
  const b1 = Math.round(Math.max(y0, y1));
  const c0 = Math.round(Math.min(z0, z1));
  const c1 = Math.round(Math.max(z0, z1));
  if (col === 0 || col == null) {
    g.clearBox(a0, b0, c0, a1, b1, c1);
    return;
  }
  g.box(a0, b0, c0, a1, b1, c1, col, mat || MAT_ASHLAR);
}

function clear(g, x0, y0, z0, x1, y1, z1) {
  const a0 = Math.round(Math.min(x0, x1));
  const a1 = Math.round(Math.max(x0, x1));
  const b0 = Math.round(Math.min(y0, y1));
  const b1 = Math.round(Math.max(y0, y1));
  const c0 = Math.round(Math.min(z0, z1));
  const c1 = Math.round(Math.max(z0, z1));
  g.clearBox(a0, b0, c0, a1, b1, c1);
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0 || col == null) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clear(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function buildGranitePlinthAndTwinWingShell(g, P) {
  // Stepped granite foundation plinth flush at Y = 0
  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 2, PLAN_D + 4, C.plinthA, MAT_STONE);
  box(g, PLAN_A - 3, 3, PLAN_C - 3, PLAN_B + 3, GRADE - 2, PLAN_D + 2, P.plinthXY, MAT_STONE);
  box(g, PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 3, P.plinthXZ, MAT_ASHLAR);

  // Undulating coastal damp/moss weathering band along plinth perimeter
  for (let x = PLAN_A - 5; x <= PLAN_B + 5; x += 2) {
    const hN = 1 + Math.max(0, Math.round(Math.sin(x * 0.14) + 0.5));
    const hS = 1 + Math.max(0, Math.round(Math.cos(x * 0.12 + 0.8) + 0.4));
    box(g, x, 0, PLAN_C - 5, Math.min(PLAN_B + 5, x + 1), hN, PLAN_C - 5, P.moss, MAT_FOLIAGE);
    if (x < CX - MAIN_DOOR_HW - 12 || x > CX + MAIN_DOOR_HW + 12) {
      box(g, x, 0, PLAN_D + 4, Math.min(PLAN_B + 5, x + 1), hS, PLAN_D + 4, P.moss, MAT_FOLIAGE);
    }
  }
  for (let z = PLAN_C - 5; z <= PLAN_D + 4; z += 2) {
    const hW = 1 + Math.max(0, Math.round(Math.sin(z * 0.13 + 0.5) + 0.4));
    const hE = 1 + Math.max(0, Math.round(Math.cos(z * 0.15) + 0.4));
    box(g, PLAN_A - 5, 0, z, PLAN_A - 5, hW, Math.min(PLAN_D + 4, z + 1), P.moss, MAT_FOLIAGE);
    box(g, PLAN_B + 5, 0, z, PLAN_B + 5, hE, Math.min(PLAN_D + 4, z + 1), P.moss, MAT_FOLIAGE);
  }

  // Story 1 dressed Freeport granite masonry walls (thickness 5 voxels, orthogonal painters)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, P.graniteXY, MAT_ASHLAR);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, P.graniteXY, MAT_ASHLAR);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, P.graniteZY, MAT_ASHLAR);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, P.graniteZY, MAT_ASHLAR);

  // Story 1 horizontal water-table molding & dressed stone belt course
  box(g, PLAN_A - 1, GRADE, PLAN_C - 1, PLAN_B + 1, GRADE + 2, PLAN_D + 1, P.cornice, MAT_ASHLAR);
  clear(g, PLAN_A + 5, GRADE, PLAN_C + 5, PLAN_B - 5, FLOOR2 - 2, PLAN_D - 5);

  // Alternating long-short granite quoins at rear corners (NW & NE)
  let qt = 0;
  for (let y = GRADE + 4; y < FLOOR2 - 5; y += 6) {
    const hi = Math.min(FLOOR2 - 5, y + 4);
    const w = qt % 2 === 0 ? 5 : 3;
    const col = qt % 2 === 0 ? P.quoinL : P.quoinD;
    box(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + w, hi, PLAN_C + 2, col, MAT_ASHLAR);
    box(g, PLAN_A - 1, y, PLAN_C - 1, PLAN_A + 2, hi, PLAN_C + w, col, MAT_ASHLAR);
    box(g, PLAN_B - w, y, PLAN_C - 1, PLAN_B + 1, hi, PLAN_C + 2, col, MAT_ASHLAR);
    box(g, PLAN_B - 2, y, PLAN_C - 1, PLAN_B + 1, hi, PLAN_C + w, col, MAT_ASHLAR);
    qt += 1;
  }

  // Story 2 jettied/corbeled half-timbered upper guildhall walls (overhangs 2 voxels)
  const J_A = PLAN_A - 2;
  const J_B = PLAN_B + 2;
  const J_C = PLAN_C - 2;
  const J_D = PLAN_D + 2;
  box(g, J_A - 1, FLOOR2 - 3, J_C - 1, J_B + 1, FLOOR2, J_D + 1, P.timberDark, MAT_TIMBER);
  // Carved stepped oak corbel brackets supporting the 2nd story jetty bressummer
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 14) {
    box(g, bx - 1, FLOOR2 - 7, PLAN_D, bx + 1, FLOOR2 - 4, J_D, P.timberPlank, MAT_TIMBER);
    box(g, bx - 1, FLOOR2 - 9, PLAN_D, bx + 1, FLOOR2 - 8, PLAN_D + 1, P.timberDark, MAT_TIMBER);
    box(g, bx - 1, FLOOR2 - 7, J_C, bx + 1, FLOOR2 - 4, PLAN_C, P.timberPlank, MAT_TIMBER);
    box(g, bx - 1, FLOOR2 - 9, PLAN_C - 1, bx + 1, FLOOR2 - 8, PLAN_C, P.timberDark, MAT_TIMBER);
  }
  for (let bz = PLAN_C + 14; bz <= PLAN_D - 14; bz += 14) {
    box(g, J_A, FLOOR2 - 7, bz - 1, PLAN_A, FLOOR2 - 4, bz + 1, P.timberPlank, MAT_TIMBER);
    box(g, PLAN_A - 1, FLOOR2 - 9, bz - 1, PLAN_A, FLOOR2 - 8, bz + 1, P.timberDark, MAT_TIMBER);
    box(g, PLAN_B, FLOOR2 - 7, bz - 1, J_B, FLOOR2 - 4, bz + 1, P.timberPlank, MAT_TIMBER);
    box(g, PLAN_B, FLOOR2 - 9, bz - 1, PLAN_B + 1, FLOOR2 - 8, bz + 1, P.timberDark, MAT_TIMBER);
  }

  // Story 2 warm lime-plaster infill walls
  box(g, J_A, FLOOR2, J_C, J_B, PLATE, J_C + 3, P.plasterXY, MAT_PLASTER);
  box(g, J_A, FLOOR2, J_D - 3, J_B, PLATE, J_D, P.plasterXY, MAT_PLASTER);
  box(g, J_A, FLOOR2, J_C, J_A + 3, PLATE, J_D, P.plasterZY, MAT_PLASTER);
  box(g, J_B - 3, FLOOR2, J_C, J_B, PLATE, J_D, P.plasterZY, MAT_PLASTER);

  // Proud dark ship-oak half-timber framing on Story 2 (rails, studs & diagonal braces)
  for (const hy of [FLOOR2, FLOOR2 + 22, PLATE - 2]) {
    box(g, J_A - 1, hy, J_D, J_B + 1, hy + 2, J_D + 1, P.timberDark, MAT_TIMBER);
    box(g, J_A - 1, hy, J_C - 1, J_B + 1, hy + 2, J_C, P.timberDark, MAT_TIMBER);
    box(g, J_A - 1, hy, J_C - 1, J_A, hy + 2, J_D + 1, P.timberDark, MAT_TIMBER);
    box(g, J_B, hy, J_C - 1, J_B + 1, hy + 2, J_D + 1, P.timberDark, MAT_TIMBER);
  }
  for (let px = J_A + 20; px <= J_B - 20; px += 20) {
    box(g, px - 1, FLOOR2, J_D, px + 1, PLATE, J_D + 1, P.timberDark, MAT_TIMBER);
    box(g, px - 1, FLOOR2, J_C - 1, px + 1, PLATE, J_C, P.timberDark, MAT_TIMBER);
  }
  for (let pz = J_C + 20; pz <= J_D - 20; pz += 20) {
    box(g, J_A - 1, FLOOR2, pz - 1, J_A, PLATE, pz + 1, P.timberDark, MAT_TIMBER);
    box(g, J_B, FLOOR2, pz - 1, J_B + 1, PLATE, pz + 1, P.timberDark, MAT_TIMBER);
  }
  // Diagonal ship-oak wind braces on all 4 facades
  for (let i = 0; i < 16; i += 1) {
    const dy = FLOOR2 + 3 + i;
    box(g, J_A + 22 + i, dy, J_D, J_A + 23 + i, dy + 1, J_D + 1, P.timberPlank, MAT_TIMBER);
    box(g, J_B - 23 - i, dy, J_D, J_B - 22 - i, dy + 1, J_D + 1, P.timberPlank, MAT_TIMBER);
    box(g, J_A + 22 + i, dy, J_C - 1, J_A + 23 + i, dy + 1, J_C, P.timberPlank, MAT_TIMBER);
    box(g, J_B - 23 - i, dy, J_C - 1, J_B - 22 - i, dy + 1, J_C, P.timberPlank, MAT_TIMBER);
    box(g, J_A - 1, dy, J_C + 22 + i, J_A, dy + 1, J_C + 23 + i, P.timberPlank, MAT_TIMBER);
    box(g, J_B, dy, J_D - 23 - i, J_B + 1, dy + 1, J_D - 22 - i, P.timberPlank, MAT_TIMBER);
  }

  // Interior Story 1 flagged stone guildhall floor (pure enterable shell)
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, P.floorXZ, MAT_ASHLAR);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_C + 14, PLAN_B - 14, GRADE - 1, PLAN_C + 17, C.floorBorder, MAT_STONE);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_D - 17, PLAN_B - 14, GRADE - 1, PLAN_D - 14, C.floorBorder, MAT_STONE);

  // Interior Story 2 perimeter ship-oak overlook gallery around central double-height guild atrium
  clear(g, J_A + 4, FLOOR2, J_C + 4, J_B - 4, FLOOR2, J_D - 4);
  box(g, J_A + 4, FLOOR2 - 2, J_C + 4, J_B - 4, FLOOR2 - 1, J_D - 4, P.timberPlank, MAT_TIMBER);
  clear(g, CX - 36, FLOOR2 - 3, CZ - 20, CX + 36, FLOOR2, CZ + 20);
  box(g, CX - 37, FLOOR2, CZ - 21, CX + 37, FLOOR2 + 1, CZ - 20, P.timberDark, MAT_TIMBER);
  box(g, CX - 37, FLOOR2, CZ + 20, CX + 37, FLOOR2 + 1, CZ + 21, P.timberDark, MAT_TIMBER);
  box(g, CX - 37, FLOOR2, CZ - 21, CX - 36, FLOOR2 + 1, CZ + 21, P.timberDark, MAT_TIMBER);
  box(g, CX + 36, FLOOR2, CZ - 21, CX + 37, FLOOR2 + 1, CZ + 21, P.timberDark, MAT_TIMBER);
  box(g, CX - 37, FLOOR2 + 7, CZ - 21, CX + 37, FLOOR2 + 8, CZ - 20, P.timberDark, MAT_TIMBER);
  box(g, CX - 37, FLOOR2 + 7, CZ + 20, CX + 37, FLOOR2 + 8, CZ + 21, P.timberDark, MAT_TIMBER);
  box(g, CX - 37, FLOOR2 + 7, CZ - 21, CX - 36, FLOOR2 + 8, CZ + 21, P.timberDark, MAT_TIMBER);
  box(g, CX + 36, FLOOR2 + 7, CZ - 21, CX + 37, FLOOR2 + 8, CZ + 21, P.timberDark, MAT_TIMBER);
  for (let bx = CX - 37; bx <= CX + 36; bx += 18) {
    box(g, bx, FLOOR2 + 2, CZ - 21, bx + 1, FLOOR2 + 6, CZ - 20, P.timberDark, MAT_TIMBER);
    box(g, bx, FLOOR2 + 2, CZ + 20, bx + 1, FLOOR2 + 6, CZ + 21, P.timberDark, MAT_TIMBER);
  }
  for (const bx of [CX - 37, CX + 36]) {
    for (const bz of [CZ - 21, CZ - 1, CZ + 20]) {
      box(g, bx, FLOOR2 + 2, bz, bx + 1, FLOOR2 + 6, bz + 1, P.timberDark, MAT_TIMBER);
    }
  }

  // Heavy interior timber ceiling trusses + suspended wrought-iron & candlelit guild chandeliers
  for (let x = PLAN_A + 18; x <= PLAN_B - 18; x += 22) {
    box(g, x - 1, PLATE - 3, J_C + 2, x + 1, PLATE - 1, J_D - 2, P.timberDark, MAT_TIMBER);
  }
  for (const [lx, lz] of [
    [PLAN_A + 34, PLAN_D - 14], [PLAN_B - 34, PLAN_D - 14],
    [PLAN_A + 28, PLAN_C + 14], [PLAN_B - 28, PLAN_C + 14],
    [CX, CZ],
  ]) {
    // 1F hanging warm sconce lantern
    box(g, lx, FLOOR2 - 6, lz, lx, FLOOR2 - 3, lz, P.iron, MAT_IRON);
    box(g, lx - 1, FLOOR2 - 9, lz - 1, lx + 1, FLOOR2 - 7, lz + 1, C.warmGlow, MAT_LAMP);
    // 2F chandelier ring
    box(g, lx, PLATE - 8, lz, lx, PLATE - 4, lz, P.iron, MAT_IRON);
    box(g, lx - 2, PLATE - 11, lz - 2, lx + 2, PLATE - 9, lz + 2, C.warmGlow, MAT_LAMP);
  }
}

function buildTwinFlankingCornerTurrets(g, P, glassSpecs) {
  const turretCenters = [
    [PLAN_A + 2, PLAN_D - 2, -1],
    [PLAN_B - 2, PLAN_D - 2, 1],
  ];

  for (const [tx, tz, sideSign] of turretCenters) {
    const r = 10;
    // Grounded battered granite turret base flush at Y = 0
    box(g, tx - r - 2, 0, tz - r - 2, tx + r + 2, GRADE + 4, tz + r + 2, C.plinthA, MAT_STONE);
    box(g, tx - r - 1, GRADE + 5, tz - r - 1, tx + r + 1, GRADE + 9, tz + r + 1, P.cornice, MAT_ASHLAR);
    // Coursed granite turret shaft (`y = GRADE + 10 .. PLATE`)
    box(g, tx - r, GRADE + 10, tz - r, tx + r, PLATE, tz + r, P.turretXY, MAT_ASHLAR);
    // Alternating corner quoins on the 4 turret arrises
    let q = 0;
    for (let y = GRADE + 12; y <= PLATE - 6; y += 6) {
      const col = q % 2 === 0 ? P.quoinL : P.quoinD;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          box(g, tx + sx * (r - 1), y, tz + sz * (r - 1), tx + sx * (r + 1), y + 4, tz + sz * (r + 1), col, MAT_ASHLAR);
        }
      }
      q += 1;
    }
    // Quoined granite stringcourse rings & forged-iron hoop bands
    for (const sy of [GRADE + 24, FLOOR2, FLOOR2 + 24]) {
      box(g, tx - r - 1, sy, tz - r - 1, tx + r + 1, sy + 2, tz + r + 1, P.quoinL, MAT_ASHLAR);
    }
    box(g, tx - r - 1, FLOOR2 - 4, tz - r - 1, tx + r + 1, FLOOR2 - 3, tz + r + 1, P.iron, MAT_IRON);

    // Recessed lancet arrow-slit windows on lower & mid turret faces (front + outer flank)
    for (const sy of [GRADE + 15, FLOOR2 + 8]) {
      clear(g, tx - 1, sy, tz + r - 3, tx + 1, sy + 9, tz + r + 2);
      box(g, tx - 2, sy - 1, tz + r, tx + 2, sy - 1, tz + r + 1, P.cornice, MAT_ASHLAR);
      box(g, tx - 1, sy + 1, tz + r - 3, tx + 1, sy + 8, tz + r - 3, C.warmGlow, MAT_LAMP);
      const ox = tx + sideSign * r;
      clear(g, ox - sideSign * 3, sy, tz - 1, ox + sideSign * 2, sy + 9, tz + 1);
      box(g, ox, sy - 1, tz - 2, ox + sideSign, sy - 1, tz + 2, P.cornice, MAT_ASHLAR);
      box(g, ox - sideSign * 3, sy + 1, tz - 1, ox - sideSign * 3, sy + 8, tz + 1, C.warmGlow, MAT_LAMP);
    }

    // Corbeled stone machicolation brackets supporting watch-belfry drum
    for (let u = -r + 2; u <= r - 2; u += 4) {
      box(g, tx + u, PLATE - 3, tz + r, tx + u + 1, PLATE, tz + r + 2, P.cornice, MAT_ASHLAR);
      box(g, tx + sideSign * r, PLATE - 3, tz + u, tx + sideSign * (r + 2), PLATE, tz + u + 1, P.cornice, MAT_ASHLAR);
    }

    // Corbeled overhanging watch-belfry drum (`y = PLATE + 1 .. PLATE + 18`)
    box(g, tx - r - 2, PLATE + 1, tz - r - 2, tx + r + 2, PLATE + 3, tz + r + 2, P.timberDark, MAT_TIMBER);
    box(g, tx - r - 1, PLATE + 4, tz - r - 1, tx + r + 1, PLATE + 16, tz + r + 1, P.plasterXY, MAT_PLASTER);
    box(g, tx - r - 2, PLATE + 16, tz - r - 2, tx + r + 2, PLATE + 18, tz + r + 2, P.timberDark, MAT_TIMBER);
    // Belfry corner timber posts
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        box(g, tx + sx * r, PLATE + 4, tz + sz * r, tx + sx * (r + 1), PLATE + 16, tz + sz * (r + 1), P.timberDark, MAT_TIMBER);
      }
    }
    // Hollow interior of turret watch-top & glazed windows (front + outer side)
    clear(g, tx - r + 3, PLATE + 4, tz - r + 3, tx + r - 3, PLATE + 15, tz + r - 3);
    clear(g, tx - 3, PLATE + 6, tz + r - 4, tx + 3, PLATE + 14, tz + r + 3);
    box(g, tx, PLATE + 6, tz + r + 1, tx, PLATE + 14, tz + r + 1, P.timberDark, MAT_TIMBER);
    glassSpecs.push({
      vx: tx,
      vy: PLATE + 10,
      vz: tz + r - 1.5,
      wVox: 6,
      hVox: 8,
      rotY: 0,
      tint: 0xffe08c,
    });
    // Outer side watch window
    const ox = tx + sideSign * r;
    clear(g, ox - sideSign * 4, PLATE + 6, tz - 3, ox + sideSign * 3, PLATE + 14, tz + 3);
    box(g, ox + sideSign, PLATE + 6, tz, ox + sideSign, PLATE + 14, tz, P.timberDark, MAT_TIMBER);
    glassSpecs.push({
      vx: ox - sideSign * 1.5,
      vy: PLATE + 10,
      vz: tz,
      wVox: 6,
      hVox: 8,
      rotY: Math.PI * 0.5,
      tint: 0xffe08c,
    });
    // Warm turret belfry beacon lamp inside watch room
    box(g, tx - 1, PLATE + 12, tz - 1, tx + 1, PLATE + 14, tz + 1, C.warmGlow, MAT_LAMP);

    // Steep conical/pyramidal slate-blue turret spire (`y = PLATE + 19 .. PLATE + 48`)
    for (let s = 0; s <= 28; s += 1) {
      const y = PLATE + 19 + s;
      const rad = Math.max(1, Math.round((r + 2) * (1 - s / 29)));
      const col = s % 4 === 0 ? P.slateDark : (s % 4 === 2 ? P.slateLight : P.slateMain);
      box(g, tx - rad, y, tz - rad, tx + rad, y, tz + rad, col, MAT_TILE);
    }
    // Verdigris collar & gilded spear finial atop each corner turret
    box(g, tx - 2, PLATE + 46, tz - 2, tx + 2, PLATE + 47, tz + 2, C.verdigris, MAT_TILE);
    box(g, tx - 1, PLATE + 48, tz - 1, tx + 1, PLATE + 54, tz + 1, P.gilt, MAT_BRASS);
  }
}

function buildGrandPorticoGableCrestAndNorthPortal(g, P, clothSpecs) {
  // === GRAND FRONT SOUTH PORTICO (`z = PLAN_D .. PLAN_D + 18`) ===
  const pX0 = CX - MAIN_DOOR_HW - 14;
  const pX1 = CX + MAIN_DOOR_HW + 14;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 18;

  // Stepped granite portico plinth & ceremonial steps flush at Y = 0
  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, P.plinthXY, MAT_STONE);
  box(g, pX0 - 3, GRADE - 1, pZ0, pX1 + 3, GRADE - 1, pZ1 + 3, P.plinthXZ, MAT_ASHLAR);
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sz1 = pZ1 + 4 + st * 3;
    box(g, CX - MAIN_DOOR_HW - 8 - st * 2, 0, pZ1 + 2, CX + MAIN_DOOR_HW + 8 + st * 2, Math.max(0, sy1), sz1, st % 2 === 0 ? P.cornice : P.plinthXZ, MAT_ASHLAR);
  }
  // Low stone cheek bollards flanking ceremonial steps
  for (const s of [-1, 1]) {
    const bx = CX + s * (MAIN_DOOR_HW + 10);
    box(g, bx - 2, 0, pZ1 + 3, bx + 2, GRADE + 5, pZ1 + 8, P.quoinL, MAT_ASHLAR);
    box(g, bx - 2, GRADE + 6, pZ1 + 3, bx + 2, GRADE + 7, pZ1 + 8, P.cornice, MAT_ASHLAR);
    box(g, bx - 1, GRADE + 8, pZ1 + 5, bx + 1, GRADE + 10, pZ1 + 7, P.bronze, MAT_FORGED);
  }

  // Massive granite portico piers & wrought-iron strapwork
  box(g, pX0, GRADE, pZ0, CX - MAIN_DOOR_HW - 1, FLOOR2 + 6, pZ1, P.pilaster, MAT_ASHLAR);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, pZ0, pX1, FLOOR2 + 6, pZ1, P.pilaster, MAT_ASHLAR);
  for (const sy of [GRADE + 14, GRADE + 30, FLOOR2 - 2]) {
    box(g, pX0 - 1, sy, pZ0, CX - MAIN_DOOR_HW - 1, sy + 1, pZ1 + 1, P.iron, MAT_IRON);
    box(g, CX + MAIN_DOOR_HW + 1, sy, pZ0, pX1 + 1, sy + 1, pZ1 + 1, P.iron, MAT_IRON);
  }

  // Arched portico spandrel & projecting Story 2 guild gallery bay above portico
  box(g, pX0 - 1, GRADE + MAIN_DOOR_H - 6, pZ0, pX1 + 1, PLATE, pZ1 + 1, P.plasterXY, MAT_PLASTER);
  // Half-timber framing + carved timber brackets on projecting front central bay
  box(g, pX0 - 2, FLOOR2 - 2, pZ0, pX1 + 2, FLOOR2 + 1, pZ1 + 2, P.timberDark, MAT_TIMBER);
  box(g, pX0 - 2, PLATE - 2, pZ0, pX1 + 2, PLATE + 1, pZ1 + 2, P.timberDark, MAT_TIMBER);
  box(g, pX0 - 1, FLOOR2, pZ1, pX0 + 2, PLATE, pZ1 + 2, P.timberDark, MAT_TIMBER);
  box(g, pX1 - 2, FLOOR2, pZ1, pX1 + 1, PLATE, pZ1 + 2, P.timberDark, MAT_TIMBER);
  // Decorative half-timber corner struts framing the heraldic crest panel
  for (let i = 0; i < 10; i += 1) {
    box(g, pX0 + 2 + i, FLOOR2 + 2 + i, pZ1 + 1, pX0 + 3 + i, FLOOR2 + 3 + i, pZ1 + 2, P.timberPlank, MAT_TIMBER);
    box(g, pX1 - 3 - i, FLOOR2 + 2 + i, pZ1 + 1, pX1 - 2 - i, FLOOR2 + 3 + i, pZ1 + 2, P.timberPlank, MAT_TIMBER);
  }

  // Carved radial-coursed granite voussoir arch ring & gilded keystone (eliminates dot-checkerboard)
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 4; dx <= MAIN_DOOR_HW + 4; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 4; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.6) {
        const angle = Math.atan2(dx, dy);
        const isKeystone = Math.abs(angle) < 0.13;
        const isMortar = Math.abs(Math.cos(angle * 7.5)) < 0.14;
        const depth = isKeystone ? 3 : (isMortar ? 1 : 2);
        const col = isKeystone ? P.gilt : (isMortar ? P.quoinD : P.cornice);
        const mat = isKeystone ? MAT_BRASS : MAT_ASHLAR;
        box(g, CX + dx, archCy + dy, pZ1 + 1, CX + dx, archCy + dy, pZ1 + depth, col, mat);
      }
    }
  }

  // Bronze Guild Charter & Expedition Registry Plaque (`guild_charter_plaque` text port)
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 14, pZ1 + 1, CX + MAIN_DOOR_HW + 11, GRADE + 23, pZ1 + 2, P.plaque, MAT_BRASS);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 13, pZ1 + 1, CX + MAIN_DOOR_HW + 12, GRADE + 13, pZ1 + 2, P.iron, MAT_IRON);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 24, pZ1 + 1, CX + MAIN_DOOR_HW + 12, GRADE + 24, pZ1 + 2, P.iron, MAT_IRON);

  // Flanking bronze expedition lanterns (emissive_lamp cores)
  for (const sx of [CX - MAIN_DOOR_HW - 7, CX + MAIN_DOOR_HW + 7]) {
    box(g, sx - 1, GRADE + 29, pZ1 + 1, sx + 1, GRADE + 30, pZ1 + 4, P.iron, MAT_IRON);
    box(g, sx - 1, GRADE + 24, pZ1 + 2, sx + 1, GRADE + 28, pZ1 + 4, P.bronze, MAT_FORGED);
    box(g, sx, GRADE + 25, pZ1 + 3, sx, GRADE + 27, pZ1 + 4, C.lanternGlow, MAT_LAMP);
  }

  // Truly hollowed unobstructed main double-arch guild portal
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, archCy, pZ1 + 5);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, pZ1 + 5);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 3, pZ1 + 5);

  // === GRAND FRONT CROSS-GABLE PEDIMENT (`y = PLATE + 2 .. PLATE + 42`) ===
  const gHalfW = pX1 - CX + 3;
  const gH = 40;
  for (let s = 0; s <= gH; s += 1) {
    const y = PLATE + 2 + s;
    const hw = Math.round(gHalfW * (1 - s / gH));
    if (hw < 2) break;
    const rCol = s % 3 === 0 ? P.slateDark : P.slateMain;
    box(g, CX - hw - 3, y, PLAN_D - 20, CX - hw + 1, y, pZ1 + 4, rCol, MAT_TILE);
    box(g, CX + hw - 1, y, PLAN_D - 20, CX + hw + 3, y, pZ1 + 4, rCol, MAT_TILE);
    // Scalloped dark-oak bargeboard trim on gable front edge
    box(g, CX - hw - 2, y, pZ1 + 3, CX - hw, y, pZ1 + 4, P.timberDark, MAT_TIMBER);
    box(g, CX + hw, y, pZ1 + 3, CX + hw + 2, y, pZ1 + 4, P.timberDark, MAT_TIMBER);
    if (hw >= 4) {
      box(g, CX - hw + 1, y, pZ1 - 2, CX + hw - 1, y, pZ1 + 1, P.plasterXY, MAT_PLASTER);
    }
  }
  box(g, CX - 1, PLATE + gH, PLAN_D - 20, CX + 1, PLATE + gH + 4, pZ1 + 4, P.bronze, MAT_FORGED);
  box(g, CX, PLATE + gH + 5, pZ1 + 3, CX, PLATE + gH + 8, pZ1 + 3, P.gilt, MAT_BRASS);

  // Open Arched Bell Niche carved cleanly in the front gable (`y = PLATE + 8 .. PLATE + 25`)
  clear(g, CX - 8, PLATE + 8, pZ1 - 10, CX + 8, PLATE + 24, pZ1 + 4);
  box(g, CX - 10, PLATE + 7, pZ1 - 2, CX - 8, PLATE + 25, pZ1 + 2, P.timberDark, MAT_TIMBER);
  box(g, CX + 8, PLATE + 7, pZ1 - 2, CX + 10, PLATE + 25, pZ1 + 2, P.timberDark, MAT_TIMBER);
  box(g, CX - 10, PLATE + 24, pZ1 - 10, CX + 10, PLATE + 26, pZ1 + 3, P.timberDark, MAT_TIMBER);
  box(g, CX - 10, PLATE + 6, pZ1 - 2, CX + 10, PLATE + 7, pZ1 + 3, P.cornice, MAT_ASHLAR);
  box(g, CX - 8, PLATE + 23, pZ1 - 7, CX + 8, PLATE + 24, pZ1 - 5, P.iron, MAT_IRON);

  // Sculpted Gilded Sword, Shield & Compass Rose Relief on Story 2 front panel (`y = FLOOR2 + 12 .. PLATE - 6`)
  const crY = FLOOR2 + 24;
  for (let i = -10; i <= 10; i += 1) {
    box(g, CX + i, crY + i, pZ1 + 1, CX + i + 1, crY + i + 1, pZ1 + 2, P.gilt, MAT_BRASS);
    box(g, CX + i, crY - i, pZ1 + 1, CX + i + 1, crY - i + 1, pZ1 + 2, P.gilt, MAT_BRASS);
  }
  box(g, CX - 6, crY - 6, pZ1 + 2, CX + 6, crY + 6, pZ1 + 3, P.gilt, MAT_BRASS);
  box(g, CX - 4, crY - 4, pZ1 + 3, CX + 4, crY + 4, pZ1 + 3, C.crimson, MAT_FABRIC);
  box(g, CX - 2, crY - 1, pZ1 + 3, CX + 2, crY + 1, pZ1 + 4, P.gilt, MAT_BRASS);
  box(g, CX - 1, crY - 2, pZ1 + 3, CX + 1, crY + 2, pZ1 + 4, P.gilt, MAT_BRASS);

  // Wrought-iron & brass banner mounting brackets + properly centered hanging banners (pin: 'top' at bracket bar!)
  for (const side of [-1, 1]) {
    const bx = CX + side * 26;
    const barY = PLATE - 5;
    box(g, bx - 1, barY - 1, pZ1 + 1, bx + 1, barY + 1, pZ1 + 5, P.iron, MAT_IRON);
    box(g, bx - 6, barY, pZ1 + 4, bx + 6, barY + 1, pZ1 + 5, P.gilt, MAT_BRASS);
    const hVox = 32;
    clothSpecs.push({
      vx: bx,
      vy: barY - hVox * 0.5,
      vz: pZ1 + 5,
      wM: r4(10 * VS),
      hM: r4(hVox * VS),
      rot: [0, 0, 0],
      tint: side < 0 ? C.crimson : 0x264b6e,
      pin: 'top',
      amp: 0.09,
    });
  }

  // === REAR (NORTH, -Z) SUPPLY COURTYARD PORTAL (elevated with arch, timber rain hood & lanterns) ===
  const rX0 = CX - REAR_DOOR_HW - 8;
  const rX1 = CX + REAR_DOOR_HW + 8;
  const rZ0 = PLAN_C - 8;
  box(g, rX0 - 2, 0, rZ0 - 2, rX1 + 2, GRADE - 1, PLAN_C, P.plinthXY, MAT_STONE);
  box(g, CX - REAR_DOOR_HW - 4, 0, rZ0 - 8, CX + REAR_DOOR_HW + 4, 2, rZ0 - 2, P.plinthXZ, MAT_ASHLAR);
  box(g, CX - REAR_DOOR_HW - 3, 3, rZ0 - 5, CX + REAR_DOOR_HW + 3, 5, rZ0 - 2, P.cornice, MAT_ASHLAR);
  box(g, rX0, GRADE, rZ0, CX - REAR_DOOR_HW - 1, FLOOR2 + 2, PLAN_C, P.pilaster, MAT_ASHLAR);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, rZ0, rX1, FLOOR2 + 2, PLAN_C, P.pilaster, MAT_ASHLAR);
  box(g, rX0 - 1, GRADE + REAR_DOOR_H, rZ0 - 1, rX1 + 1, FLOOR2 + 2, PLAN_C, P.quoinL, MAT_ASHLAR);
  // Sloped slate-and-timber rain hood canopy over rear portal
  for (let s = 0; s < 6; s += 1) {
    box(g, rX0 - 3, FLOOR2 + 1 - s, rZ0 - 4 - s, rX1 + 3, FLOOR2 + 2 - s, rZ0 - s + 1, s % 2 === 0 ? P.slateDark : P.slateMain, MAT_TILE);
  }
  for (const bx of [rX0, rX1]) {
    box(g, bx - 1, FLOOR2 - 9, rZ0 - 4, bx + 1, FLOOR2 - 3, rZ0 - 1, P.timberDark, MAT_TIMBER);
    // Flanking rear courtyard lanterns
    box(g, bx, GRADE + 25, rZ0 - 3, bx, GRADE + 26, rZ0 - 1, P.iron, MAT_IRON);
    box(g, bx - 1, GRADE + 22, rZ0 - 4, bx + 1, GRADE + 24, rZ0 - 2, C.lanternGlow, MAT_LAMP);
  }
  clear(g, CX - REAR_DOOR_HW, GRADE, rZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, PLAN_C + 6);

  // Rear banner mounted cleanly on wrought-iron crossbar below PLATE
  const rearBarY = PLATE - 5;
  box(g, CX - 1, rearBarY - 1, PLAN_C - 5, CX + 1, rearBarY + 1, PLAN_C - 2, P.iron, MAT_IRON);
  box(g, CX - 6, rearBarY, PLAN_C - 5, CX + 6, rearBarY + 1, PLAN_C - 4, P.gilt, MAT_BRASS);
  const rearBannerH = 24;
  clothSpecs.push({
    vx: CX,
    vy: rearBarY - rearBannerH * 0.5,
    vz: PLAN_C - 5,
    wM: r4(10 * VS),
    hM: r4(rearBannerH * VS),
    rot: [0, Math.PI, 0],
    tint: C.crimson,
    pin: 'top',
    amp: 0.09,
  });
}

function buildFourFacadeWindowsAndWestChimney(g, P, glassSpecs) {
  const addArchWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ, withShutters = true) => {
    const zIn = dirZ > 0 ? wz - 5 : wz + 5;
    const zMin = Math.min(zIn, wz + dirZ);
    const zMax = Math.max(zIn, wz + dirZ);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    // Projecting stone sill + corbels
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -3), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 3 : 1), P.cornice, MAT_ASHLAR);
    for (const s of [-1, 1]) {
      box(g, wx + s * (wHalf + 1), wy - 4, wz + (dirZ > 0 ? 0 : -2), wx + s * (wHalf + 1), wy - 3, wz + (dirZ > 0 ? 2 : 0), P.quoinD, MAT_ASHLAR);
      // Dressed stone/timber jambs
      box(g, wx + s * (wHalf + 1), wy, wz + (dirZ > 0 ? -1 : -2), wx + s * (wHalf + 2), wy + hTotal, wz + (dirZ > 0 ? 2 : 1), P.pilaster, MAT_ASHLAR);
    }
    // Moulded lintel + timber hood
    box(g, wx - wHalf - 3, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -3), wx + wHalf + 3, wy + hTotal + 3, wz + (dirZ > 0 ? 3 : 1), P.timberDark, MAT_TIMBER);
    // Exterior timber mullions cleanly separated in front of recessed glass pane
    box(g, wx, wy, wz + dirZ, wx, wy + hTotal, wz, P.timberDark, MAT_TIMBER);
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.6), wz + dirZ, wx + wHalf, wy + Math.floor(hTotal * 0.6), wz, P.timberDark, MAT_TIMBER);
    if (withShutters) {
      for (const s of [-1, 1]) {
        const u0 = wx + s * (wHalf + 3);
        const u1 = wx + s * (wHalf + 5);
        box(g, Math.min(u0, u1), wy, wz + dirZ, Math.max(u0, u1), wy + hTotal, wz + dirZ * 2, P.shutter, MAT_TIMBER);
        box(g, Math.min(u0, u1), wy + 4, wz + dirZ * 2, Math.max(u0, u1), wy + 4, wz + dirZ * 2, P.iron, MAT_IRON);
        box(g, Math.min(u0, u1), wy + hTotal - 4, wz + dirZ * 2, Math.max(u0, u1), wy + hTotal - 4, wz + dirZ * 2, P.iron, MAT_IRON);
      }
    }
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2.5 : wz + 2.5,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xd4e8f2,
    });
  };

  const addArchWindowX = (wx, wy, wz, wHalf, hTotal, dirX, withShutters = true) => {
    const xIn = dirX > 0 ? wx - 5 : wx + 5;
    const xMin = Math.min(xIn, wx + dirX);
    const xMax = Math.max(xIn, wx + dirX);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -3), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 3 : 1), wy - 1, wz + wHalf + 2, P.cornice, MAT_ASHLAR);
    for (const s of [-1, 1]) {
      box(g, wx + (dirX > 0 ? 0 : -2), wy - 4, wz + s * (wHalf + 1), wx + (dirX > 0 ? 2 : 0), wy - 3, wz + s * (wHalf + 1), P.quoinD, MAT_ASHLAR);
      box(g, wx + (dirX > 0 ? -1 : -2), wy, wz + s * (wHalf + 1), wx + (dirX > 0 ? 2 : 1), wy + hTotal, wz + s * (wHalf + 2), P.pilaster, MAT_ASHLAR);
    }
    box(g, wx + (dirX > 0 ? -1 : -3), wy + hTotal + 1, wz - wHalf - 3, wx + (dirX > 0 ? 3 : 1), wy + hTotal + 3, wz + wHalf + 3, P.timberDark, MAT_TIMBER);
    box(g, wx + dirX, wy, wz, wx, wy + hTotal, wz, P.timberDark, MAT_TIMBER);
    box(g, wx + dirX, wy + Math.floor(hTotal * 0.6), wz - wHalf, wx, wy + Math.floor(hTotal * 0.6), wz + wHalf, P.timberDark, MAT_TIMBER);
    if (withShutters) {
      for (const s of [-1, 1]) {
        const u0 = wz + s * (wHalf + 3);
        const u1 = wz + s * (wHalf + 5);
        box(g, wx + dirX, wy, Math.min(u0, u1), wx + dirX * 2, wy + hTotal, Math.max(u0, u1), P.shutter, MAT_TIMBER);
        box(g, wx + dirX * 2, wy + 4, Math.min(u0, u1), wx + dirX * 2, wy + 4, Math.max(u0, u1), P.iron, MAT_IRON);
        box(g, wx + dirX * 2, wy + hTotal - 4, Math.min(u0, u1), wx + dirX * 2, wy + hTotal - 4, Math.max(u0, u1), P.iron, MAT_IRON);
      }
    }
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2.5 : wx + 2.5,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0xd4e8f2,
    });
  };

  // South (+Z) twin wing bays between corner turrets & front portico
  for (const wx of [PLAN_A + 34, PLAN_B - 34]) {
    addArchWindowZ(wx, GRADE + 12, PLAN_D, 6, 22, 1, true);
    addArchWindowZ(wx, FLOOR2 + 10, PLAN_D + 2, 6, 22, 1, true);
  }

  // North (-Z) twin wing bays & Story 2 central map-gallery window
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    addArchWindowZ(wx, GRADE + 12, PLAN_C, 6, 22, -1, true);
    addArchWindowZ(wx, FLOOR2 + 10, PLAN_C - 2, 6, 22, -1, true);
  }
  addArchWindowZ(CX, FLOOR2 + 10, PLAN_C - 2, 9, 24, -1, false);

  // East (+X) 3 bays of tall arched guild windows + stepped stone buttresses
  for (const pz of [PLAN_C + 36, PLAN_D - 44]) {
    box(g, PLAN_B, 0, pz - 3, PLAN_B + 4, FLOOR2, pz + 3, P.quoinD, MAT_ASHLAR);
    box(g, PLAN_B, FLOOR2 - 2, pz - 4, PLAN_B + 5, FLOOR2, pz + 4, P.cornice, MAT_ASHLAR);
  }
  for (const wz of [PLAN_C + 20, CZ - 6, PLAN_D - 28]) {
    addArchWindowX(PLAN_B, GRADE + 12, wz, 6, 22, 1, false);
    addArchWindowX(PLAN_B + 2, FLOOR2 + 10, wz, 6, 22, 1, false);
  }

  // West (-X) flanking arched windows + Towering Stone Hearth Chimney Stack
  for (const wz of [PLAN_C + 20, PLAN_D - 28]) {
    addArchWindowX(PLAN_A, GRADE + 12, wz, 6, 22, -1, true);
    addArchWindowX(PLAN_A - 2, FLOOR2 + 10, wz, 6, 22, -1, true);
  }
  // Towering West stone chimney flush at Y = 0 with dressed stone shoulders & clay pots
  box(g, PLAN_A - 10, 0, CZ - 10, PLAN_A + 1, FLOOR2, CZ + 8, P.plinthZY, MAT_STONE);
  box(g, PLAN_A - 11, FLOOR2 - 1, CZ - 11, PLAN_A + 1, FLOOR2 + 1, CZ + 9, P.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 9, FLOOR2 + 2, CZ - 8, PLAN_A, PLATE + 52, CZ + 6, P.chimneyXY, MAT_ASHLAR);
  box(g, PLAN_A - 10, PLATE + 51, CZ - 9, PLAN_A + 1, PLATE + 54, CZ + 7, P.cornice, MAT_ASHLAR);
  box(g, PLAN_A - 8, PLATE + 55, CZ - 6, PLAN_A - 4, PLATE + 59, CZ - 2, P.iron, MAT_IRON);
  box(g, PLAN_A - 8, PLATE + 55, CZ + 0, PLAN_A - 4, PLATE + 59, CZ + 4, P.iron, MAT_IRON);
  clear(g, PLAN_A - 3, GRADE, CZ - 5, PLAN_A + 5, GRADE + 18, CZ + 3);
}

function buildSteepSlateRoofAndCompassCupola(g, P) {
  const zMin = PLAN_C - 6;
  const zMax = PLAN_D + 6;
  const halfSpan = Math.floor((zMax - zMin) * 0.5);
  const roofH = 42;

  for (let s = 0; s <= roofH; s += 1) {
    const y = PLATE + s;
    const inset = Math.floor((s / roofH) * halfSpan);
    const z0 = zMin + inset;
    const z1 = zMax - inset;
    if (z1 < z0) break;

    const col = s % 4 === 0 ? P.slateDark : (s % 4 === 2 ? P.slateLight : P.slateMain);
    box(g, PLAN_A - 6, y, z0, PLAN_B + 6, y, Math.min(z0 + 3, z1), col, MAT_TILE);
    box(g, PLAN_A - 6, y, Math.max(z1 - 3, z0), PLAN_B + 6, y, z1, col, MAT_TILE);

    // West & East half-timbered gable ends
    if (z1 - z0 >= 6) {
      box(g, PLAN_A - 2, y, z0 + 3, PLAN_A + 1, y, z1 - 3, P.plasterZY, MAT_PLASTER);
      box(g, PLAN_B - 1, y, z0 + 3, PLAN_B + 2, y, z1 - 3, P.plasterZY, MAT_PLASTER);
      box(g, PLAN_A - 6, y, z0, PLAN_A - 4, y, z0 + 2, P.timberDark, MAT_TIMBER);
      box(g, PLAN_A - 6, y, z1 - 2, PLAN_A - 4, y, z1, P.timberDark, MAT_TIMBER);
      box(g, PLAN_B + 4, y, z0, PLAN_B + 6, y, z0 + 2, P.timberDark, MAT_TIMBER);
      box(g, PLAN_B + 4, y, z1 - 2, PLAN_B + 6, y, z1, P.timberDark, MAT_TIMBER);
    }
  }

  // Articulated half-timber gable framing (king-post, collar-beams, queen-posts & attic louvered lancets) on West & East gables
  const gMidZ = Math.round((zMin + zMax) * 0.5);
  for (const [gx, dirX] of [[PLAN_A - 2, -1], [PLAN_B + 2, 1]]) {
    const outX = gx + dirX;
    // Vertical king-post & flanking queen-posts
    box(g, gx, PLATE + 1, gMidZ - 1, outX, PLATE + roofH - 3, gMidZ + 1, P.timberDark, MAT_TIMBER);
    for (const dz of [-20, 20]) {
      box(g, gx, PLATE + 1, gMidZ + dz - 1, outX, PLATE + 24, gMidZ + dz + 1, P.timberDark, MAT_TIMBER);
    }
    // Horizontal collar-beam at mid-gable
    box(g, gx, PLATE + 18, gMidZ - 28, outX, PLATE + 20, gMidZ + 28, P.timberDark, MAT_TIMBER);
    // Diagonal herringbone gable struts
    for (let i = 0; i < 14; i += 1) {
      box(g, gx, PLATE + 3 + i, gMidZ - 20 + i, outX, PLATE + 4 + i, gMidZ - 19 + i, P.timberPlank, MAT_TIMBER);
      box(g, gx, PLATE + 3 + i, gMidZ + 19 - i, outX, PLATE + 4 + i, gMidZ + 20 - i, P.timberPlank, MAT_TIMBER);
    }
    // Twin attic louvered ventilation lancets flanking king-post
    for (const dz of [-10, 10]) {
      box(g, gx - dirX, PLATE + 6, gMidZ + dz - 3, outX, PLATE + 16, gMidZ + dz + 3, P.timberDark, MAT_TIMBER);
      box(g, gx, PLATE + 7, gMidZ + dz - 2, outX, PLATE + 15, gMidZ + dz + 2, P.iron, MAT_IRON);
      for (let ly = PLATE + 8; ly <= PLATE + 14; ly += 2) {
        box(g, outX, ly, gMidZ + dz - 2, outX, ly, gMidZ + dz + 2, P.timberPlank, MAT_TIMBER);
      }
    }
  }

  // Burnished-bronze ridge beam & end finials along main roof crest
  box(g, PLAN_A - 6, PLATE + roofH, CZ - 2, PLAN_B + 6, PLATE + roofH + 2, CZ + 2, P.bronze, MAT_FORGED);
  box(g, PLAN_A - 5, PLATE + roofH + 3, CZ, PLAN_A - 5, PLATE + roofH + 7, CZ, P.gilt, MAT_BRASS);
  box(g, PLAN_B + 5, PLATE + roofH + 3, CZ, PLAN_B + 5, PLATE + roofH + 7, CZ, P.gilt, MAT_BRASS);

  // Central Ridge Compass Cupola (`y = PLATE + 42 .. PLATE + 56`) supporting `adventurers_guild_compass_vane`
  const cR = 10;
  const cY0 = PLATE + 42;
  box(g, CX - cR, cY0, CZ - cR, CX + cR, cY0 + 3, CZ + cR, P.quoinL, MAT_ASHLAR);
  for (const [px, pz] of [
    [CX - cR + 1, CZ - cR + 1],
    [CX + cR - 1, CZ - cR + 1],
    [CX - cR + 1, CZ + cR - 1],
    [CX + cR - 1, CZ + cR - 1],
  ]) {
    box(g, px - 1, cY0 + 4, pz - 1, px + 1, cY0 + 10, pz + 1, P.timberDark, MAT_TIMBER);
  }
  box(g, CX - 2, cY0 + 5, CZ - 2, CX + 2, cY0 + 9, CZ + 2, C.warmGlow, MAT_LAMP);
  for (let s = 0; s < 5; s += 1) {
    const rad = Math.max(2, cR - s * 2);
    box(g, CX - rad, cY0 + 10 + s, CZ - rad, CX + rad, cY0 + 10 + s, CZ + rad, s % 2 === 0 ? P.slateMain : P.bronze, s % 2 === 0 ? MAT_TILE : MAT_FORGED);
  }
}

function buildKineticSubmeshes(P, finishOpts, pivotDoor, pivotBell, pivotVane) {
  const opts = { ...finishOpts, inspectGrid: undefined, pivotOrigin: 'center' };

  // 1. `adventurers_guild_front_door` (ship-oak & wrought-iron hinged door leaf)
  const dg = grid(8, 38, 22, VS);
  dg.box(2, 1, 1, 4, 36, 20, P.timberDark, MAT_TIMBER);
  for (const by of [6, 18, 30]) {
    dg.box(2, by, 1, 5, by + 2, 20, P.iron, MAT_IRON);
  }
  dg.box(5, 16, 4, 5, 20, 6, P.gilt, MAT_BRASS);
  const doorHandle = finish(`${entryId}_front_door`, dg, opts);

  // 2. `adventurers_guild_call_bell` (cast-bronze expedition summoning bell)
  const bg = grid(14, 16, 14, VS);
  const bc = 7;
  bg.box(bc - 2, 13, bc - 2, bc + 2, 14, bc + 2, P.iron, MAT_IRON);
  bg.box(bc - 3, 10, bc - 3, bc + 3, 12, bc + 3, P.bronze, MAT_FORGED);
  bg.box(bc - 4, 7, bc - 4, bc + 4, 9, bc + 4, P.gilt, MAT_BRASS);
  bg.box(bc - 5, 4, bc - 5, bc + 5, 6, bc + 5, P.bronze, MAT_FORGED);
  bg.box(bc - 1, 2, bc - 1, bc + 1, 4, bc + 1, P.iron, MAT_IRON);
  const bellHandle = finish(`${entryId}_call_bell`, bg, opts);

  // 3. `adventurers_guild_compass_vane` (rotating bronze & gilt nautical compass weathervane)
  const vg = grid(24, 22, 16, VS);
  const vcx = 12;
  const vcz = 8;
  vg.box(vcx - 1, 0, vcz - 1, vcx + 1, 3, vcz + 1, P.iron, MAT_IRON);
  vg.box(vcx, 2, vcz, vcx, 18, vcz, P.bronze, MAT_FORGED);
  vg.box(vcx - 6, 8, vcz, vcx + 6, 9, vcz, P.gilt, MAT_BRASS);
  vg.box(vcx, 8, vcz - 6, vcx, 9, vcz + 6, P.gilt, MAT_BRASS);
  vg.box(vcx - 9, 13, vcz, vcx + 9, 14, vcz, P.gilt, MAT_BRASS);
  vg.box(vcx - 10, 12, vcz, vcx - 6, 15, vcz, C.crimson, MAT_FABRIC);
  vg.box(vcx + 7, 12, vcz, vcx + 9, 15, vcz, P.gilt, MAT_BRASS);
  vg.box(vcx - 1, 17, vcz - 1, vcx + 1, 19, vcz + 1, P.gilt, MAT_BRASS);
  const vaneHandle = finish(`${entryId}_compass_vane`, vg, opts);

  return [
    { name: 'adventurers_guild_front_door', pivot: pivotDoor, buffers: doorHandle?.object3D?.buffers || [] },
    { name: 'adventurers_guild_call_bell', pivot: pivotBell, buffers: bellHandle?.object3D?.buffers || [] },
    { name: 'adventurers_guild_compass_vane', pivot: pivotVane, buffers: vaneHandle?.object3D?.buffers || [] },
  ];
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    offX: -((minX + maxX + 1) * 0.5) * VS,
    offY: -(minY * VS),
    offZ: -((minZ + maxZ + 1) * 0.5) * VS,
  };
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos?.length) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
      if (pos[i] > maxY) maxY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos?.length) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= minY;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = r4(maxY - minY);
    }
    if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
      handle.object3D.bounds.min.y = 0;
      handle.object3D.bounds.max.y = r4(maxY - minY);
    }
  } else {
    if (handle.bounds?.min) handle.bounds.min.y = 0;
    if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function mountNamedKineticChildren(handle, submeshes) {
  const obj = handle?.object3D;
  if (!obj) return;
  if (!Array.isArray(obj.children)) obj.children = [];
  const namedMap = new Map();

  for (const sm of submeshes) {
    const ch = {
      name: sm.name,
      type: 'Group',
      position: _makeVec3(sm.pivot[0], sm.pivot[1], sm.pivot[2]),
      quaternion: _makeQuat(0, 0, 0, 1),
      updateMatrix() {},
      buffers: sm.buffers,
      children: [],
    };
    obj.children.push(ch);
    namedMap.set(sm.name, ch);
  }

  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    if (obj.name === name) return obj;
    if (namedMap.has(name)) return namedMap.get(name);
    if (Array.isArray(obj.children)) {
      for (const c of obj.children) {
        if (c?.name === name) return c;
      }
    }
    return origGet ? origGet(name) : null;
  };
}

export const fluidContainers = Object.freeze([]);

function _buildDryRaw(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'string' ? (ctx || {}) : (idArg || {});
  const lod = effectiveCtx?.lod ?? effectiveCtx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildGranitePlinthAndTwinWingShell(g, P);
  buildGrandPorticoGableCrestAndNorthPortal(g, P, clothSpecs);

  const southPortalRelief = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  steppedPier(southPortalRelief, {
    center: CX - MAIN_DOOR_HW - 5,
    base: GRADE,
    spring: GRADE + MAIN_DOOR_H - 8,
    half: 3,
    stone: P.pilaster,
    trim: P.cornice,
  });
  steppedPier(southPortalRelief, {
    center: CX + MAIN_DOOR_HW + 5,
    base: GRADE,
    spring: GRADE + MAIN_DOOR_H - 8,
    half: 3,
    stone: P.pilaster,
    trim: P.cornice,
  });
  archRing(southPortalRelief, {
    center: CX,
    spring: GRADE + MAIN_DOOR_H - 4,
    radius: MAIN_DOOR_HW + 1,
    thickness: 2,
    depth: 2,
    stone: P.pilaster,
    joint: P.quoinD,
    key: P.cornice,
  });

  buildFourFacadeWindowsAndWestChimney(g, P, glassSpecs);

  // Continuous LOD0/LOD1-walkable L-staircase in NE quadrant (rise=2, run=4, width=12, 25 steps: 8 -> 58)
  clear(g, 150, FLOOR2 - 3, 36, 165, PLATE - 4, 111);
  for (let s = 0; s < 14; s += 1) {
    const zHi = 109 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 150, yTop, zLo, 165, PLATE - 4, zHi);
    box(g, 152, yBot, zLo, 163, yTop - 1, zHi, P.timberPlank, MAT_TIMBER);
  }
  clear(g, 150, 36, 36, 165, PLATE - 4, 53);
  box(g, 150, 33, 38, 163, 35, 53, P.timberPlank, MAT_TIMBER);
  box(g, 162, GRADE, 38, 163, 32, 39, P.timberDark, MAT_TIMBER);
  clear(g, 106, FLOOR2 - 3, 36, 149, PLATE - 4, 51);
  for (let s = 0; s < 11; s += 1) {
    const xHi = 149 - s * 4;
    const xLo = xHi - 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    clear(g, xLo, yTop, 36, xHi, PLATE - 4, 51);
    box(g, xLo, yBot, 38, xHi, yTop - 1, 49, P.timberPlank, MAT_TIMBER);
  }

  buildSteepSlateRoofAndCompassCupola(g, P);
  buildTwinFlankingCornerTurrets(g, P, glassSpecs);

  // Measure occupied bounds strictly AFTER all carvings & relief additions
  const occ = measureOffsets(g);
  const mX = (vx) => r4((vx + 0.5) * VS + occ.offX);
  const mY = (vy) => r4(vy * VS + occ.offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + occ.offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        tint: p.tint,
      };
      if (p.rotY) item.rotation = Object.freeze([0, r4(p.rotY), 0]);
      return Object.freeze(item);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.09,
      })
    )
  );

  const pivotBell = Object.freeze([mX(CX), mY(PLATE + 15.5), mZ(PLAN_D + 12)]);
  const pivotVane = Object.freeze([mX(CX), mY(PLATE + 60.5), mZ(CZ)]);
  const pivotDoor = Object.freeze([mX(CX - MAIN_DOOR_HW - 1.5), mY(GRADE + 19), mZ(PLAN_D - 12.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: 'adventurers_guild_call_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: pivotBell,
      amplitude: 0.34,
      speed: 1.6,
    }),
    Object.freeze({
      node: 'adventurers_guild_compass_vane',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: pivotVane,
      speed: 0.55,
    }),
    Object.freeze({
      node: 'adventurers_guild_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: pivotDoor,
      amplitude: 0.45,
      speed: 0.75,
    }),
  ]);

  effectiveCtx.inspectGrid?.(g, 'root');

  const finishOpts = { ...effectiveCtx, lodLevel: lod };
  const handle = finish(effectiveId, g, finishOpts, {
    facadePlan,
    interiorMeta,
    shellSpec: SHELL_SPEC,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);
  const kineticSubmeshes = buildKineticSubmeshes(P, finishOpts, pivotDoor, pivotBell, pivotVane);
  mountNamedKineticChildren(handle, kineticSubmeshes);

  // Update bounds maxY to include the mounted compass vane atop the ridge cupola
  const vaneTopY = r4(pivotVane[1] + 9 * VS);
  if (handle.bounds?.max && vaneTopY > handle.bounds.max.y) {
    handle.bounds.max.y = vaneTopY;
  }
  if (handle.object3D?.bounds?.max && vaneTopY > handle.object3D.bounds.max.y) {
    handle.object3D.bounds.max.y = vaneTopY;
  }

  handle.entryId = effectiveId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.shellSpec = SHELL_SPEC;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, STORY1_M]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [14.48, 14.24, 12.64], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.9572, 0, -2.9332], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.9572, 0, 0], yaw: 0, sizeM: [0.99, 3.9973, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_primary_f1_f2', kind: 'stair', at: [-2.9572, 3.7973, 0], yaw: 0, sizeM: [0.99, 3.9973, 3.27], options: ['stair_plan_primary_f1_f2_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [0, 0, -2.9332], yaw: 0, sizeM: [3.27, 3.9973, 0.99], options: ['stair_plan_alt_f0_f1_flight'] },
    { id: 'stair_plan_alt_f1_f2', kind: 'stair', at: [0, 3.7973, -2.9332], yaw: 0, sizeM: [3.27, 3.9973, 0.99], options: ['stair_plan_alt_f1_f2_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.7973, 1.14]] },
    { id: 'stair_plan_primary_f1_f2_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.7973, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_sales_hall', floorId: 0, kind: 'hall', x: -2.9572, z: 0, hx: 3.1828, hz: 5.22, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f0_ledger_counter', floorId: 0, kind: 'counter', x: 3.2028, z: -2.4112, hx: 2.9372, hz: 2.8088, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f0_goods_vault', floorId: 0, kind: 'storage', x: 3.2028, z: 2.8288, hx: 2.9372, hz: 2.3912, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f1_merchant_office', floorId: 1, kind: 'office', x: -2.9572, z: 0, hx: 3.1828, hz: 5.22, floorY: 3.7973, ceiling: 3.6173 },
        { roomId: 'f1_sample_gallery', floorId: 1, kind: 'hall', x: 3.2028, z: 0, hx: 2.9372, hz: 5.22, floorY: 3.7973, ceiling: 3.6173 },
        { roomId: 'f2_upper_store', floorId: 2, kind: 'storage', x: -2.9572, z: 0, hx: 3.1828, hz: 5.22, floorY: 7.5946, ceiling: 3.6173 },
        { roomId: 'f2_clerk_quarters', floorId: 2, kind: 'bedroom', x: 3.2028, z: 0, hx: 2.9372, hz: 5.22, floorY: 7.5946, ceiling: 3.6173 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0_0_1', kind: 'doorway', from: 'f0_sales_hall', to: 'f0_ledger_counter', points: [[-1.0475, 0, -2.4112], [1.4405, 0, -2.4112]] },
        { id: 'door_plan_primary_f0_1_2', kind: 'doorway', from: 'f0_ledger_counter', to: 'f0_goods_vault', points: [[3.2028, 0, -0.7259], [3.2028, 0, 1.3941]] },
        { id: 'door_plan_primary_f1_0_1', kind: 'doorway', from: 'f1_merchant_office', to: 'f1_sample_gallery', points: [[-1.0475, 3.7973, 0], [1.4405, 3.7973, 0]] },
        { id: 'door_plan_primary_f2_0_1', kind: 'doorway', from: 'f2_upper_store', to: 'f2_clerk_quarters', points: [[-1.0475, 7.5946, 0], [1.4405, 7.5946, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_sales_hall', to: 'f1_merchant_office' },
        { id: 'stair_plan_primary_f1_f2', kind: 'stair', from: 'f1_merchant_office', to: 'f2_upper_store' },
      ],
      targets: [
        { id: 'target_f0_sales_hall', kind: 'room', at: [-2.9572, 0, 0] },
        { id: 'target_f0_ledger_counter', kind: 'room', at: [3.2028, 0, -2.4112] },
        { id: 'target_f0_goods_vault', kind: 'room', at: [3.2028, 0, 2.8288] },
        { id: 'target_f1_merchant_office', kind: 'room', at: [-2.9572, 3.7973, 0] },
        { id: 'target_f1_sample_gallery', kind: 'room', at: [3.2028, 3.7973, 0] },
        { id: 'target_f2_upper_store', kind: 'room', at: [-2.9572, 7.5946, 0] },
        { id: 'target_f2_clerk_quarters', kind: 'room', at: [3.2028, 7.5946, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_sales_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[-1.14, 0, 0], [1.14, 3.7973, 0]] },
    { id: 'stair_plan_alt_f1_f2_flight', kind: 'stair', widthM: 0.95, points: [[-1.14, 0, 0], [1.14, 3.7973, 0]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_sales_hall', floorId: 0, kind: 'hall', x: 0, z: -2.9332, hx: 6.14, hz: 2.2868, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f0_ledger_counter', floorId: 0, kind: 'counter', x: -3.3256, z: 2.3068, hx: 2.8144, hz: 2.9132, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f0_goods_vault', floorId: 0, kind: 'storage', x: 2.8344, z: 2.3068, hx: 3.3056, hz: 2.9132, floorY: 0, ceiling: 3.6173 },
        { roomId: 'f1_merchant_office', floorId: 1, kind: 'office', x: 0, z: -2.9332, hx: 6.14, hz: 2.2868, floorY: 3.7973, ceiling: 3.6173 },
        { roomId: 'f1_sample_gallery', floorId: 1, kind: 'hall', x: 0, z: 2.3068, hx: 6.14, hz: 2.9132, floorY: 3.7973, ceiling: 3.6173 },
        { roomId: 'f2_upper_store', floorId: 2, kind: 'storage', x: 0, z: -2.9332, hx: 6.14, hz: 2.2868, floorY: 7.5946, ceiling: 3.6173 },
        { roomId: 'f2_clerk_quarters', floorId: 2, kind: 'bedroom', x: 0, z: 2.3068, hx: 6.14, hz: 2.9132, floorY: 7.5946, ceiling: 3.6173 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0_0_1', kind: 'doorway', from: 'f0_sales_hall', to: 'f0_ledger_counter', points: [[-3.3256, 0, -1.5611], [-3.3256, 0, 0.5589]] },
        { id: 'door_plan_alt_f0_1_2', kind: 'doorway', from: 'f0_ledger_counter', to: 'f0_goods_vault', points: [[-1.637, 0, 2.3068], [0.851, 0, 2.3068]] },
        { id: 'door_plan_alt_f1_0_1', kind: 'doorway', from: 'f1_merchant_office', to: 'f1_sample_gallery', points: [[0, 3.7973, -1.5611], [0, 3.7973, 0.5589]] },
        { id: 'door_plan_alt_f2_0_1', kind: 'doorway', from: 'f2_upper_store', to: 'f2_clerk_quarters', points: [[0, 7.5946, -1.5611], [0, 7.5946, 0.5589]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_sales_hall', to: 'f1_merchant_office' },
        { id: 'stair_plan_alt_f1_f2', kind: 'stair', from: 'f1_merchant_office', to: 'f2_upper_store' },
      ],
      targets: [
        { id: 'target_f0_sales_hall', kind: 'room', at: [0, 0, -2.9332] },
        { id: 'target_f0_ledger_counter', kind: 'room', at: [-3.3256, 0, 2.3068] },
        { id: 'target_f0_goods_vault', kind: 'room', at: [2.8344, 0, 2.3068] },
        { id: 'target_f1_merchant_office', kind: 'room', at: [0, 3.7973, -2.9332] },
        { id: 'target_f1_sample_gallery', kind: 'room', at: [0, 3.7973, 2.3068] },
        { id: 'target_f2_upper_store', kind: 'room', at: [0, 7.5946, -2.9332] },
        { id: 'target_f2_clerk_quarters', kind: 'room', at: [0, 7.5946, 2.3068] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_sales_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'adventurers_guild_call_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.0, 7.5625, 3.7188]),
    amplitude: 0.34,
    speed: 1.6,
  }),
  Object.freeze({
    node: 'adventurers_guild_compass_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 10.5, -0.0312]),
    speed: 0.55,
  }),
  Object.freeze({
    node: 'adventurers_guild_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.0938, 1.6875, 2.1875]),
    amplitude: 0.45,
    speed: 0.75,
  }),
]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildDryRaw(...args);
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
    if (!handle.roomKit) handle.roomKit = roomKit;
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
  fluidContainers,
  build,
  buildVisual,
});
