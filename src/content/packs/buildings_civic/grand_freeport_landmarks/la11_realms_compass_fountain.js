/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_realms_compass_fountain.js
 * Unified Single Gold Version (Batch L2-Arch #16) — Greyharbor Freeport Landmark:
 * `c9_fpt_realms_compass_fountain` (Four-Realms Compass Fountain Pergola / 罗盘喷泉花廊)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - STRICTLY ZERO STATIC WATER VOXELS, ZERO `waterLayout`, ZERO `waterFeatures`: fixes all
 *   legacy 6-arg `g.clear(...)` bugs to true `g.clearBox(...)` so the three-tier octagonal
 *   stone compass fountain (main basin with inlaid bronze compass star, middle octagonal
 *   catch bowl, crown cup) is a genuinely carved 100% DRY closed-shell stone vessel backed
 *   by pure-data `fluidContainers` (`closedShell: true, initialMass: 0`) + `fluidSources`.
 * - Fixes the legacy `shadeColorHex(..., 0..0.14)` pitch-black corner cypress shrub bug to
 *   lush emerald Mediterranean `foliage`, plus undulating coastal tide-moss plinth patina.
 * - Zero occluded `glassPanes` (`0/16`) and zero floating `clothParts` (`0/8`, all 8 kept by
 *   `clothPlacementSanitizer`, iron rods stamped first + contrasting brass collars last at
 *   `t = -0.4, 0, +0.4`, aligned via post-carve `measureOccupied(g)`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`compass_rose_needle`
 *   continuous `rotate` without `amplitude`, `armillary_ring_outer` continuous `rotate`
 *   without `amplitude`, and `fountain_valve_wheel` continuous `rotate` without `amplitude`).
 * - Full union of `p4s2` + `la11` `interactionSockets` (10) and `atomicSpec.ports` (10),
 *   reconciled `storageProfile` (`slots: 24`), and pure-data 10-field `frontageSpec` across
 *   all 5 descriptor & handle sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_realms_compass_fountain';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid coastal foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys (zero matte_voxel, zero water)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const COMPASS_NEEDLE_NODE = 'compass_rose_needle';
const ARMILLARY_RING_NODE = 'armillary_ring_outer';
const VALVE_WHEEL_NODE = 'fountain_valve_wheel';

const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 176;

const MID_X = 88;
const MID_Z = 88;

const PLAN_A = 16;
const PLAN_B = 160;
const PLAN_C = 16;
const PLAN_D = 160;

const DECK_Y = 20; // +0.25m walkable marble promenade deck
const GALLERY_Y = 74; // +3.625m upper pergola entablature & vine-trellis arcade base
const PLATE = 104; // +5.50m pergola cornice crown

const r4 = (n) => Math.round(n * 10000) / 10000;
const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const DECK_M = toY(DECK_Y);
const GALLERY_M = toY(GALLERY_Y);
const STORY1_H = r4((GALLERY_Y - DECK_Y) * VS);
const STORY2_H = r4((PLATE - GALLERY_Y) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0625,
  depthM: 10.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'triumphal_garden_archway', planeCoordM: 5.0313, normal: Object.freeze([0, 0, 1]), spanM: 10.0625, flushFace: false, cornerType: 'verdigris_corner_pavilion' }),
    Object.freeze({ side: 'rear', kind: 'triumphal_garden_archway', planeCoordM: -5.0313, normal: Object.freeze([0, 0, -1]), spanM: 10.0625, flushFace: false, cornerType: 'verdigris_corner_pavilion' }),
    Object.freeze({ side: 'left', kind: 'triumphal_garden_archway', planeCoordM: -5.0313, normal: Object.freeze([-1, 0, 0]), spanM: 10.0625, flushFace: false, cornerType: 'verdigris_corner_pavilion' }),
    Object.freeze({ side: 'right', kind: 'triumphal_garden_archway', planeCoordM: 5.0313, normal: Object.freeze([1, 0, 0]), spanM: 10.0625, flushFace: false, cornerType: 'verdigris_corner_pavilion' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'south_compass_archway', at: Object.freeze([0, 0.25, 4.8813]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(36 * VS), clearHeightM: r4(46 * VS), thresholdY: DECK_M }),
    Object.freeze({ socketId: 'compass_fountain_rally_socket', portId: 'compass_fountain_rally_station', role: 'central_fountain_court_rally', at: Object.freeze([0, 0.875, 2.0625]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(36 * VS), clearHeightM: r4(46 * VS), thresholdY: DECK_M }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_realms_compass_fountain', minX: -5.0313, maxX: 5.0313, minZ: -5.0313, maxZ: 5.0313, baseY: ORIGIN_Y, topY: 0, profile: 'coastal_marble_promenade_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'coastal_slate_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, DECK_M]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'garden_marble_colonnade', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([DECK_M, r4((PLATE - GRADE) * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_compass_armillary_spire', kind: 'armillary_finial', at: Object.freeze([0, 5.625, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 5.625 }),
    Object.freeze({ id: 'fix_compass_rose_needle', kind: 'compass_needle', at: Object.freeze([0, 6.4375, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 6.4375 }),
    Object.freeze({ id: 'fix_fountain_valve_wheel', kind: 'hydraulic_valve', at: Object.freeze([0, 0.625, 2.0625]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.625 }),
    Object.freeze({ id: 'fix_dry_octagonal_basin', kind: 'dry_basin', at: Object.freeze([0, 0.875, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.875 }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '罗盘喷泉花廊',
  nameEn: 'Four-Realms Compass Fountain Pergola',
  category: 'building',
  districtId: 'freeport_harbor_garden_walk',
  paletteKey: 'garden_marble_cypress',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 46 / 16,
  frontageSpec,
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

// Pure-data dry closed-shell fluid containers (100% DRY stonework, ZERO baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_octagonal_compass_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 8818,
    spillRimY: toY(30),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'main_octagonal_compass_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: toY(30), z: 0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 1.65 }),
      Object.freeze({ id: 'main_octagonal_compass_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: 0, y: toY(40), z: toZ(MID_Z + 11) }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.15 }),
    ]),
  }),
  Object.freeze({
    id: 'upper_compass_catch_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 941,
    spillRimY: toY(62),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'upper_compass_catch_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: toY(62), z: 0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.72 }),
      Object.freeze({ id: 'upper_compass_catch_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: 0, y: toY(64), z: 0 }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.15 }),
    ]),
  }),
  Object.freeze({
    id: 'crown_astrolabe_cup',
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
    spillRimY: toY(90),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'crown_astrolabe_cup_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: toY(90), z: 0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.25 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'main_octagonal_compass_basin_source',
    kind: 'fountain_jet',
    flowRateLs: 4.5,
    localPos: Object.freeze({ x: 0, y: toY(40), z: toZ(MID_Z + 11) }),
    normal: Object.freeze({ x: 0, y: -0.35, z: 1 }),
    radiusM: 0.15,
  }),
  Object.freeze({
    id: 'upper_compass_catch_basin_source',
    kind: 'fountain_jet',
    flowRateLs: 2.2,
    localPos: Object.freeze({ x: 0, y: toY(60), z: toZ(MID_Z + 16) }),
    normal: Object.freeze({ x: 0, y: -0.5, z: 1 }),
    radiusM: 0.12,
  }),
  Object.freeze({
    id: 'apex_compass_fountain_jet',
    kind: 'fountain_jet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: 0, y: toY(90), z: 0 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    radiusM: 0.1,
  }),
]);

const WATER_BASINS = Object.freeze([
  Object.freeze({
    id: 'main_octagonal_compass_basin',
    kind: 'octagonal_fountain_basin',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(27 * VS).toFixed(4),
    floorY: toY(17),
    rimY: toY(30),
    waterLevelY: toY(27.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 27), y: toY(17), z: toZ(MID_Z - 27) }),
      max: Object.freeze({ x: toX(MID_X + 27), y: toY(30), z: toZ(MID_Z + 27) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'pedestal_spout_north', x: toX(MID_X), y: toY(40), z: toZ(MID_Z - 11), dir: Object.freeze([0, -0.35, -1]) }),
      Object.freeze({ id: 'pedestal_spout_south', x: toX(MID_X), y: toY(40), z: toZ(MID_Z + 11), dir: Object.freeze([0, -0.35, 1]) }),
      Object.freeze({ id: 'pedestal_spout_west', x: toX(MID_X - 11), y: toY(40), z: toZ(MID_Z), dir: Object.freeze([-1, -0.35, 0]) }),
      Object.freeze({ id: 'pedestal_spout_east', x: toX(MID_X + 11), y: toY(40), z: toZ(MID_Z), dir: Object.freeze([1, -0.35, 0]) }),
    ]),
    nozzles: Object.freeze([
      Object.freeze({ id: 'basin_ring_jet_nw', x: toX(MID_X - 16), y: toY(19), z: toZ(MID_Z - 16), dir: Object.freeze([0.55, 1, 0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_ne', x: toX(MID_X + 16), y: toY(19), z: toZ(MID_Z - 16), dir: Object.freeze([-0.55, 1, 0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_sw', x: toX(MID_X - 16), y: toY(19), z: toZ(MID_Z + 16), dir: Object.freeze([0.55, 1, -0.55]) }),
      Object.freeze({ id: 'basin_ring_jet_se', x: toX(MID_X + 16), y: toY(19), z: toZ(MID_Z + 16), dir: Object.freeze([-0.55, 1, -0.55]) }),
    ]),
  }),
  Object.freeze({
    id: 'upper_compass_catch_basin',
    kind: 'octagonal_catch_bowl',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(12 * VS).toFixed(4),
    floorY: toY(53),
    rimY: toY(62),
    waterLevelY: toY(59.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 12), y: toY(53), z: toZ(MID_Z - 12) }),
      max: Object.freeze({ x: toX(MID_X + 12), y: toY(62), z: toZ(MID_Z + 12) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'upper_lip_n', x: toX(MID_X), y: toY(60), z: toZ(MID_Z - 16), dir: Object.freeze([0, -0.5, -1]) }),
      Object.freeze({ id: 'upper_lip_s', x: toX(MID_X), y: toY(60), z: toZ(MID_Z + 16), dir: Object.freeze([0, -0.5, 1]) }),
      Object.freeze({ id: 'upper_lip_w', x: toX(MID_X - 16), y: toY(60), z: toZ(MID_Z), dir: Object.freeze([-1, -0.5, 0]) }),
      Object.freeze({ id: 'upper_lip_e', x: toX(MID_X + 16), y: toY(60), z: toZ(MID_Z), dir: Object.freeze([1, -0.5, 0]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
  Object.freeze({
    id: 'crown_astrolabe_cup',
    kind: 'crown_fountain_cup',
    shape: 'octagon',
    center: Object.freeze({ x: toX(MID_X), z: toZ(MID_Z) }),
    innerRadiusM: +(4 * VS).toFixed(4),
    floorY: toY(84),
    rimY: toY(90),
    waterLevelY: toY(88.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(MID_X - 4), y: toY(84), z: toZ(MID_Z - 4) }),
      max: Object.freeze({ x: toX(MID_X + 4), y: toY(90), z: toZ(MID_Z + 4) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'crown_lip_n', x: toX(MID_X), y: toY(89), z: toZ(MID_Z - 7), dir: Object.freeze([0, -0.6, -1]) }),
      Object.freeze({ id: 'crown_lip_s', x: toX(MID_X), y: toY(89), z: toZ(MID_Z + 7), dir: Object.freeze([0, -0.6, 1]) }),
      Object.freeze({ id: 'crown_lip_w', x: toX(MID_X - 7), y: toY(89), z: toZ(MID_Z), dir: Object.freeze([-1, -0.6, 0]) }),
      Object.freeze({ id: 'crown_lip_e', x: toX(MID_X + 7), y: toY(89), z: toZ(MID_Z), dir: Object.freeze([1, -0.6, 0]) }),
    ]),
    nozzles: Object.freeze([
      Object.freeze({ id: 'apex_compass_jet', x: toX(MID_X), y: toY(126), z: toZ(MID_Z), dir: Object.freeze([0, 1, 0]) }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_compass_arch', side: 'front', x: toX(MID_X), y: DECK_M, z: toZ(PLAN_D), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_compass_arch', side: 'rear', x: toX(MID_X), y: DECK_M, z: toZ(PLAN_C), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'west_compass_arch', side: 'left', x: toX(PLAN_A), y: DECK_M, z: toZ(MID_Z), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'east_compass_arch', side: 'right', x: toX(PLAN_B), y: DECK_M, z: toZ(MID_Z), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'compass_fountain_court',
      name: '罗盘喷泉中庭',
      floor: 0,
      floorY: DECK_M,
      ceilingY: toY(126),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(44), y: DECK_M, z: toZ(44) }),
        max: Object.freeze({ x: toX(132), y: toY(126), z: toZ(132) }),
      }),
    }),
    Object.freeze({
      id: 'south_vine_pergola_walk',
      name: '南向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(126) }),
        max: Object.freeze({ x: toX(152), y: GALLERY_M, z: toZ(154) }),
      }),
    }),
    Object.freeze({
      id: 'north_vine_pergola_walk',
      name: '北向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(22) }),
        max: Object.freeze({ x: toX(152), y: GALLERY_M, z: toZ(50) }),
      }),
    }),
    Object.freeze({
      id: 'west_vine_pergola_walk',
      name: '西向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(50), y: GALLERY_M, z: toZ(152) }),
      }),
    }),
    Object.freeze({
      id: 'east_vine_pergola_walk',
      name: '东向藤蔓游廊',
      floor: 0,
      floorY: DECK_M,
      ceilingY: GALLERY_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(126), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(154), y: GALLERY_M, z: toZ(152) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'nw_garden_bench', role: 'bench', x: toX(38), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'ne_garden_bench', role: 'bench', x: toX(138), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'sw_garden_bench', role: 'bench', x: toX(38), y: DECK_M, z: toZ(138) }),
    Object.freeze({ id: 'se_garden_bench', role: 'bench', x: toX(138), y: DECK_M, z: toZ(138) }),
  ]),
  waterBasins: WATER_BASINS,
  fluidContainers,
});

const PAL = Object.freeze({
  foundA: 0x586361,
  foundB: 0x6e7a78,
  foundTrim: 0x889491,
  tideMossA: 0x2f5938,
  tideMossB: 0x41754b,
  marbleA: 0xe3e0d8,
  marbleB: 0xcfcbc0,
  marbleC: 0xbab5a8,
  marbleShadow: 0xa19c8f,
  quoinDark: 0x74807d,
  quoinLight: 0x8f9c99,
  pilaster: 0xedeae2,
  cornice: 0xf7f5ef,
  basinSlateA: 0x435252,
  basinSlateB: 0x516261,
  timberDark: 0x4a3625,
  timberMid: 0x73563d,
  timberLight: 0x916f51,
  verdigrisA: 0x3f6963,
  verdigrisB: 0x30524d,
  verdigrisLight: 0x54857e,
  verdigrisDark: 0x223b37,
  ridgeGold: 0xad873e,
  metalDark: 0x303838,
  bronzeMid: 0x9e7b38,
  bronzeBright: 0xc9a04d,
  needleCrimson: 0xb23b32,
  vineDark: 0x2a563a,
  vineMid: 0x3b734e,
  vineBright: 0x538f5f,
  blossomCoral: 0xc75c54,
  blossomGold: 0xdfb152,
  lampGlow: 0xfff0c2,
});

const MARBLE_A_PAINT = paint('ashlar', PAL.marbleA);
const MARBLE_B_PAINT = paint('ashlar', PAL.marbleB);
const MARBLE_C_PAINT = paint('ashlar', PAL.marbleC);
const VERDIGRIS_A_PAINT = paint('tile', PAL.verdigrisA);
const VERDIGRIS_B_PAINT = paint('tile', PAL.verdigrisB);
const FOUND_A_PAINT = paint('ashlar', PAL.foundA);
const FOUND_B_PAINT = paint('ashlar', PAL.foundB);
const MOSS_A_PAINT = paint('thatch', PAL.tideMossA);
const MOSS_B_PAINT = paint('thatch', PAL.tideMossB);
const TIMBER_DARK_PAINT = paint('timber', PAL.timberDark);
const TIMBER_MID_PAINT = paint('timber', PAL.timberMid);
const TIMBER_LIGHT_PAINT = paint('timber', PAL.timberLight);

function ashlarMarble(x, y, z) {
  const rel = Math.max(0, y - DECK_Y);
  const band = Math.floor(rel / 8) % 3;
  if (band === 0) return MARBLE_A_PAINT(x, y, z);
  if (band === 1) return MARBLE_B_PAINT(x, y, z);
  return MARBLE_C_PAINT(x, y, z);
}

function verdigrisRoof(x, y, z) {
  const band = (y >> 1) & 1;
  return band === 0 ? VERDIGRIS_A_PAINT(x, y, z) : VERDIGRIS_B_PAINT(x, y, z);
}

function octMetric(dx, dz, cut) {
  return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - cut);
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

/**
 * 1. Deep coastal foundation skirt (`minY = -1.0m`), promenade deck, cardinal steps,
 *    and inlaid Four-Realms bronze compass rays on the court floor.
 */
function buildFoundationAndPromenade(g) {
  g.box(10, 0, 10, 166, 9, 166, FOUND_A_PAINT, MAT_STONE);
  g.box(10, 10, 10, 166, 14, 166, FOUND_B_PAINT, MAT_STONE);
  // Undulating tidal moss patina along foundation perimeter (`foliage`)
  for (let u = 10; u <= 166; u += 1) {
    const hA = 12 + Math.max(0, Math.round(Math.sin(u * 0.14) * 2.5));
    const hB = 12 + Math.max(0, Math.round(Math.cos(u * 0.13) * 2.5));
    g.box(u, 11, 10, u, hA, 10, u % 3 === 0 ? MOSS_B_PAINT : MOSS_A_PAINT, MAT_FOLIAGE);
    g.box(u, 11, 166, u, hB, 166, u % 3 === 0 ? MOSS_A_PAINT : MOSS_B_PAINT, MAT_FOLIAGE);
    g.box(10, 11, u, 10, hB, u, u % 4 === 0 ? MOSS_B_PAINT : MOSS_A_PAINT, MAT_FOLIAGE);
    g.box(166, 11, u, 166, hA, u, u % 4 === 0 ? MOSS_A_PAINT : MOSS_B_PAINT, MAT_FOLIAGE);
  }
  g.box(10, 15, 10, 166, 16, 166, paint('ashlar', PAL.foundTrim), MAT_STONE);

  g.box(12, 17, 12, 164, 18, 164, paint('ashlar', PAL.quoinLight), MAT_ASHLAR);
  g.box(14, 19, 14, 162, 19, 162, MARBLE_B_PAINT, MAT_ASHLAR);
  g.box(15, 20, 15, 161, 20, 161, MARBLE_A_PAINT, MAT_PLASTER);

  g.box(28, 20, 28, 148, 20, 148, MARBLE_B_PAINT, MAT_PLASTER);
  g.box(32, 20, 32, 144, 20, 144, MARBLE_A_PAINT, MAT_PLASTER);
  g.box(46, 20, 46, 130, 20, 130, paint('ashlar', PAL.pilaster), MAT_PLASTER);

  g.box(MID_X - 2, 20, 16, MID_X + 2, 20, 160, PAL.bronzeMid, MAT_BRASS);
  g.box(16, 20, MID_Z - 2, 160, 20, MID_Z + 2, PAL.bronzeMid, MAT_BRASS);
  g.box(MID_X, 20, 16, MID_X, 20, 160, PAL.bronzeBright, MAT_BRASS);
  g.box(16, 20, MID_Z, 160, 20, MID_Z, PAL.bronzeBright, MAT_BRASS);

  for (let d = 34; d <= 56; d += 1) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const rx = MID_X + sx * d;
      const rz = MID_Z + sz * d;
      g.box(rx - 1, 20, rz - 1, rx + 1, 20, rz + 1, PAL.bronzeMid, MAT_BRASS);
    }
  }

  for (let s = 0; s < 4; s += 1) {
    const sy = 17 + s;
    const span = 22 - s;
    g.box(MID_X - span, sy, 164 - s, MID_X + span, sy, 168 - s, PAL.pilaster, MAT_ASHLAR);
    g.box(MID_X - span, sy, 8 + s, MID_X + span, sy, 12 + s, PAL.pilaster, MAT_ASHLAR);
    g.box(8 + s, sy, MID_Z - span, 12 + s, sy, MID_Z + span, PAL.pilaster, MAT_ASHLAR);
    g.box(164 - s, sy, MID_Z - span, 168 - s, sy, MID_Z + span, PAL.pilaster, MAT_ASHLAR);
  }

  for (const side of [-23, 21]) {
    g.box(MID_X + side, 16, 162, MID_X + side + 2, 24, 168, PAL.quoinDark, MAT_ASHLAR);
    g.box(MID_X + side, 25, 162, MID_X + side + 2, 25, 168, PAL.cornice, MAT_ASHLAR);
    g.box(MID_X + side, 16, 8, MID_X + side + 2, 24, 14, PAL.quoinDark, MAT_ASHLAR);
    g.box(MID_X + side, 25, 8, MID_X + side + 2, 25, 14, PAL.cornice, MAT_ASHLAR);
    g.box(8, 16, MID_Z + side, 14, 24, MID_Z + side + 2, PAL.quoinDark, MAT_ASHLAR);
    g.box(8, 25, MID_Z + side, 14, 25, MID_Z + side + 2, PAL.cornice, MAT_ASHLAR);
    g.box(162, 16, MID_Z + side, 168, 24, MID_Z + side + 2, PAL.quoinDark, MAT_ASHLAR);
    g.box(162, 25, MID_Z + side, 168, 25, MID_Z + side + 2, PAL.cornice, MAT_ASHLAR);
  }
}

/**
 * 2. Three-tier sculpted DRY closed-shell octagonal compass fountain
 *    (ZERO baked water voxels; g.clearBox genuinely excavates all 3 octagonal stone basins!).
 */
function buildCompassFountain(g) {
  const cx = MID_X;
  const cz = MID_Z;

  // Main dry octagonal basin (floor y = 17, carved empty cavity y = 18..34, rim y = 30)
  for (let dx = -34; dx <= 34; dx += 1) {
    for (let dz = -34; dz <= 34; dz += 1) {
      const oct = octMetric(dx, dz, 19);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 27) {
        g.clearBox(gx, 18, gz, gx, 34, gz);
        const checker = ((dx >> 2) + (dz >> 2)) & 1;
        g.set(gx, 17, gz, checker === 0 ? PAL.basinSlateA : PAL.basinSlateB, MAT_STONE);
      } else if (oct <= 32) {
        g.box(gx, 17, gz, gx, 22, gz, PAL.quoinLight, MAT_ASHLAR);
        g.box(gx, 23, gz, gx, 28, gz, PAL.pilaster, MAT_ASHLAR);
        g.set(gx, 29, gz, PAL.marbleB, MAT_ASHLAR);
        g.set(gx, 30, gz, PAL.cornice, MAT_PLASTER);
      } else if (oct <= 34) {
        g.box(gx, 20, gz, gx, 22, gz, PAL.marbleC, MAT_ASHLAR);
        if (oct === 33) {
          g.set(gx, 30, gz, PAL.cornice, MAT_PLASTER);
        }
      }
    }
  }

  // Inlaid bronze 8-pointed compass star on dry basin floor (y = 18)
  for (let i = -24; i <= 24; i += 1) {
    const w = Math.max(0, Math.floor((25 - Math.abs(i)) / 7));
    g.box(cx + i, 18, cz - w, cx + i, 18, cz + w, PAL.bronzeBright, MAT_BRASS);
    g.box(cx - w, 18, cz + i, cx + w, 18, cz + i, PAL.bronzeBright, MAT_BRASS);
  }
  for (let d = -18; d <= 18; d += 1) {
    const w = Math.abs(d) < 12 ? 1 : 0;
    g.box(cx + d - w, 18, cz + d - w, cx + d + w, 18, cz + d + w, PAL.bronzeMid, MAT_BRASS);
    g.box(cx + d - w, 18, cz - d - w, cx + d + w, 18, cz - d + w, PAL.bronzeMid, MAT_BRASS);
  }

  // Dry brass ring jet nozzle housings on floor
  for (const [sx, sz] of [[-16, -16], [16, -16], [-16, 16], [16, 16]]) {
    g.box(cx + sx - 1, 18, cz + sz - 1, cx + sx + 1, 18, cz + sz + 1, PAL.quoinDark, MAT_STONE);
    g.set(cx + sx, 19, cz + sz, PAL.bronzeBright, MAT_BRASS);
  }

  // Bronze intake valve boss on south rim face supporting kinetic `fountain_valve_wheel`
  g.box(cx - 2, 24, cz + 31, cx + 2, 28, cz + 33, PAL.metalDark, MAT_FORGED);

  const rimVerts = [
    [-31, -13], [-31, 13], [31, -13], [31, 13],
    [-13, -31], [13, -31], [-13, 31], [13, 31],
  ];
  for (const [vx, vz] of rimVerts) {
    g.box(cx + vx - 1, 31, cz + vz - 1, cx + vx + 1, 33, cz + vz + 1, PAL.bronzeMid, MAT_BRASS);
    g.set(cx + vx, 34, cz + vz, PAL.bronzeBright, MAT_BRASS);
    g.set(cx + vx, 35, cz + vz, PAL.bronzeBright, MAT_BRASS);
  }

  // Central octagonal marble & bronze fountain pedestal
  for (let y = 18; y <= 52; y += 1) {
    let rad = 9;
    if (y <= 24) rad = 12;
    else if (y <= 32) rad = 10;
    else if (y <= 44) rad = 8;
    else if (y <= 48) rad = 10;
    else rad = 12;
    const cut = Math.floor(rad * 0.6);
    const isBronzeBand = y === 24 || y === 32 || y === 45 || y === 50;
    const col = isBronzeBand ? PAL.bronzeMid : (y % 4 === 0 ? PAL.pilaster : PAL.marbleA);
    const mat = isBronzeBand ? MAT_BRASS : MAT_ASHLAR;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (octMetric(dx, dz, cut) <= rad) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // 4 Cardinal bronze lion/dolphin overflow spouts
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const px = cx + dx * 9;
    const pz = cz + dz * 9;
    g.box(px - 1, 39, pz - 1, px + 1, 42, pz + 1, PAL.bronzeMid, MAT_BRASS);
    g.box(
      cx + dx * 11 - Math.abs(dz),
      40,
      cz + dz * 11 - Math.abs(dx),
      cx + dx * 11 + Math.abs(dz),
      41,
      cz + dz * 11 + Math.abs(dx),
      PAL.bronzeBright,
      MAT_BRASS,
    );
  }

  // Middle dry octagonal catch bowl (floor y = 53, carved empty y = 54..64)
  for (let dx = -17; dx <= 17; dx += 1) {
    for (let dz = -17; dz <= 17; dz += 1) {
      const oct = octMetric(dx, dz, 10);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 12) {
        g.box(gx, 51, gz, gx, 53, gz, PAL.basinSlateB, MAT_STONE);
        g.clearBox(gx, 54, gz, gx, 64, gz);
      } else if (oct <= 16) {
        g.box(gx, 52, gz, gx, 54, gz, PAL.marbleC, MAT_ASHLAR);
        g.box(gx, 55, gz, gx, 60, gz, PAL.pilaster, MAT_ASHLAR);
        g.box(gx, 61, gz, gx, 62, gz, PAL.cornice, MAT_PLASTER);
      } else if (oct === 17) {
        g.box(gx, 60, gz, gx, 62, gz, PAL.cornice, MAT_PLASTER);
      }
    }
  }

  const upperSpouts = [
    [0, -16], [0, 16], [-16, 0], [16, 0],
    [-11, -11], [11, -11], [-11, 11], [11, 11],
  ];
  for (const [sx, sz] of upperSpouts) {
    g.box(cx + sx - 1, 59, cz + sz - 1, cx + sx + 1, 61, cz + sz + 1, PAL.bronzeBright, MAT_BRASS);
  }

  // Upper pedestal column
  for (let y = 53; y <= 84; y += 1) {
    const rad = y < 60 ? 5 : (y < 78 ? 4 : 6);
    const isBronzeBand = y === 64 || y === 76;
    const col = isBronzeBand ? PAL.bronzeBright : PAL.pilaster;
    const mat = isBronzeBand ? MAT_BRASS : MAT_ASHLAR;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (octMetric(dx, dz, Math.floor(rad * 0.55)) <= rad) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // Crown dry astrolabe cup (floor y = 84, carved empty y = 85..92)
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      const oct = octMetric(dx, dz, 4);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 4) {
        g.box(gx, 82, gz, gx, 84, gz, PAL.basinSlateA, MAT_STONE);
        g.clearBox(gx, 85, gz, gx, 92, gz);
      } else if (oct <= 7) {
        g.box(gx, 84, gz, gx, 88, gz, PAL.bronzeMid, MAT_BRASS);
        g.box(gx, 89, gz, gx, 90, gz, PAL.bronzeBright, MAT_BRASS);
      }
    }
  }
  for (const [dx, dz] of [[0, -7], [0, 7], [-7, 0], [7, 0]]) {
    g.set(cx + dx, 89, cz + dz, PAL.bronzeBright, MAT_BRASS);
  }

  // Central bronze spire axle + warm glowing compass-core orb (kinetic armillary ring & rose rotate around this!)
  g.box(cx - 1, 85, cz - 1, cx + 1, 124, cz + 1, PAL.bronzeMid, MAT_BRASS);
  g.box(cx - 2, 104, cz - 2, cx + 2, 108, cz + 2, PAL.lampGlow, MAT_LAMP);
  g.set(cx, 125, cz, PAL.bronzeBright, MAT_BRASS);
}

/**
 * 3. Four Corner Marble & Verdigris Pavilions with carved arched lantern niches (`clearBox`),
 *    unobstructed `glassPanes`, and pyramidal verdigris roofs (`tile` + `brass` ridges).
 */
function buildCornerPavilions(g, frames, isLod1, panesRaw) {
  const corners = [
    { x0: PLAN_A, z0: PLAN_C, sx: -1, sz: -1, xFace: 'left', zFace: 'rear' },
    { x0: PLAN_B - 20, z0: PLAN_C, sx: 1, sz: -1, xFace: 'right', zFace: 'rear' },
    { x0: PLAN_A, z0: PLAN_D - 20, sx: -1, sz: 1, xFace: 'left', zFace: 'front' },
    { x0: PLAN_B - 20, z0: PLAN_D - 20, sx: 1, sz: 1, xFace: 'right', zFace: 'front' },
  ];

  for (const c of corners) {
    const x1 = c.x0 + 20;
    const z1 = c.z0 + 20;
    const cx = c.x0 + 10;
    const cz = c.z0 + 10;

    for (const [px, pz] of [[c.x0, c.z0], [x1 - 4, c.z0], [c.x0, z1 - 4], [x1 - 4, z1 - 4]]) {
      g.box(px, DECK_Y, pz, px + 4, GALLERY_Y - 1, pz + 4, ashlarMarble, MAT_ASHLAR);
      g.box(px - 1, DECK_Y, pz - 1, px + 5, DECK_Y + 3, pz + 5, PAL.cornice, MAT_ASHLAR);
      g.box(px - 1, GALLERY_Y - 3, pz - 1, px + 5, GALLERY_Y - 1, pz + 5, PAL.cornice, MAT_ASHLAR);
    }

    steppedPier(frames[c.xFace], { center: c.z0 + 2, base: DECK_Y, spring: GALLERY_Y - 1, half: 2, stone: PAL.pilaster, trim: PAL.cornice });
    steppedPier(frames[c.xFace], { center: z1 - 2, base: DECK_Y, spring: GALLERY_Y - 1, half: 2, stone: PAL.pilaster, trim: PAL.cornice });
    steppedPier(frames[c.zFace], { center: c.x0 + 2, base: DECK_Y, spring: GALLERY_Y - 1, half: 2, stone: PAL.pilaster, trim: PAL.cornice });
    steppedPier(frames[c.zFace], { center: x1 - 2, base: DECK_Y, spring: GALLERY_Y - 1, half: 2, stone: PAL.pilaster, trim: PAL.cornice });

    const outerX = c.sx < 0 ? c.x0 : x1 - 4;
    const outerZ = c.sz < 0 ? c.z0 : z1 - 4;

    // X-facing arched lantern niche (true clearBox in front of solid inner backplate so exterior glass is 100% clear)
    g.box(outerX, DECK_Y, c.z0 + 4, outerX + 4, GALLERY_Y - 1, z1 - 4, ashlarMarble, MAT_ASHLAR);
    g.clearBox(c.sx < 0 ? outerX : outerX + 1, DECK_Y + 14, cz - 4, c.sx < 0 ? outerX + 3 : outerX + 4, DECK_Y + 36, cz + 4);
    archRing(frames[c.xFace], { center: cz, spring: DECK_Y + 36, radius: 5, thickness: 2, depth: 3, stone: PAL.pilaster, joint: PAL.quoinLight, key: PAL.bronzeBright });
    g.box(outerX + (c.sx < 0 ? 0 : 3), DECK_Y + 12, cz - 5, outerX + (c.sx < 0 ? 1 : 4), DECK_Y + 14, cz + 5, PAL.cornice, MAT_ASHLAR);
    const xLamp = c.sx < 0 ? outerX + 4 : outerX;
    g.box(xLamp, DECK_Y + 20, cz - 2, xLamp, DECK_Y + 31, cz + 2, PAL.lampGlow, MAT_LAMP);
    panesRaw.push({
      gx: outerX + (c.sx < 0 ? 1.5 : 3.5),
      gy: DECK_Y + 25.5,
      gz: cz + 0.5,
      rot: [0, c.sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(7 * VS).toFixed(4), +(19 * VS).toFixed(4)],
      tint: 0xdff4e8,
    });

    // Z-facing arched lantern niche
    g.box(c.x0 + 4, DECK_Y, outerZ, x1 - 4, GALLERY_Y - 1, outerZ + 4, ashlarMarble, MAT_ASHLAR);
    g.clearBox(cx - 4, DECK_Y + 14, outerZ, cx + 4, DECK_Y + 36, outerZ + 4);
    archRing(frames[c.zFace], { center: cx, spring: DECK_Y + 36, radius: 5, thickness: 2, depth: 3, stone: PAL.pilaster, joint: PAL.quoinLight, key: PAL.bronzeBright });
    g.box(cx - 5, DECK_Y + 12, outerZ + (c.sz < 0 ? 0 : 3), cx + 5, DECK_Y + 14, outerZ + (c.sz < 0 ? 1 : 4), PAL.cornice, MAT_ASHLAR);
    const zLamp = c.sz < 0 ? outerZ + 4 : outerZ;
    g.box(cx - 2, DECK_Y + 20, zLamp, cx + 2, DECK_Y + 31, zLamp, PAL.lampGlow, MAT_LAMP);
    panesRaw.push({
      gx: cx + 0.5,
      gy: DECK_Y + 25.5,
      gz: outerZ + (c.sz < 0 ? 1.5 : 3.5),
      rot: [0, c.sz > 0 ? 0 : Math.PI, 0],
      size: [+(7 * VS).toFixed(4), +(19 * VS).toFixed(4)],
      tint: 0xdff4e8,
    });

    // Upper corner lantern pavilion & pyramidal verdigris roof
    g.box(c.x0 - 2, GALLERY_Y, c.z0 - 2, x1 + 2, GALLERY_Y + 3, z1 + 2, PAL.cornice, MAT_ASHLAR);
    g.box(c.x0, GALLERY_Y + 4, c.z0, x1, PLATE - 4, z1, ashlarMarble, MAT_ASHLAR);
    g.clearBox(c.x0 + 4, GALLERY_Y + 6, c.z0 + 4, x1 - 4, PLATE - 5, z1 - 4);
    g.clearBox(cx - 4, GALLERY_Y + 8, c.z0, cx + 4, PLATE - 7, z1);
    g.clearBox(c.x0, GALLERY_Y + 8, cz - 4, x1, PLATE - 7, cz + 4);
    g.box(c.x0 - 2, PLATE - 3, c.z0 - 2, x1 + 2, PLATE, z1 + 2, PAL.cornice, MAT_ASHLAR);

    for (let h = 0; h <= 18; h += 1) {
      const inset = Math.floor(h * 0.65);
      const rx0 = c.x0 - 2 + inset;
      const rx1 = x1 + 2 - inset;
      const rz0 = c.z0 - 2 + inset;
      const rz1 = z1 + 2 - inset;
      if (rx0 > rx1 || rz0 > rz1) break;
      g.box(rx0, PLATE + 1 + h, rz0, rx1, PLATE + 1 + h, rz1, verdigrisRoof, MAT_TILE);
      if (rx1 - rx0 >= 4 && rz1 - rz0 >= 4) {
        g.clearBox(rx0 + 2, PLATE + 1 + h, rz0 + 2, rx1 - 2, PLATE + 1 + h, rz1 - 2);
      }
      g.set(rx0, PLATE + 1 + h, rz0, PAL.ridgeGold, MAT_BRASS);
      g.set(rx1, PLATE + 1 + h, rz0, PAL.ridgeGold, MAT_BRASS);
      g.set(rx0, PLATE + 1 + h, rz1, PAL.ridgeGold, MAT_BRASS);
      g.set(rx1, PLATE + 1 + h, rz1, PAL.ridgeGold, MAT_BRASS);
    }
    g.box(cx - 1, PLATE + 19, cz - 1, cx + 1, PLATE + 24, cz + 1, PAL.bronzeMid, MAT_BRASS);
    g.box(cx, PLATE + 25, cz, cx, PLATE + 30, cz, PAL.bronzeBright, MAT_BRASS);

    if (!isLod1) {
      const bx = c.sx < 0 ? x1 + 1 : c.x0 - 5;
      const bz = c.sz < 0 ? z1 + 1 : c.z0 - 5;
      g.box(bx, DECK_Y + 1, bz, bx + 4, DECK_Y + 6, bz + 4, PAL.pilaster, MAT_ASHLAR);
      g.box(bx - 1, DECK_Y + 7, bz - 1, bx + 5, DECK_Y + 8, bz + 5, PAL.cornice, MAT_PLASTER);
    }
  }
}

/**
 * 4. Four Cardinal Triumphal Walk-Through Arched Gateways (N, S, W, E)
 */
function buildCardinalGateways(g, frames, panesRaw, clothRaw) {
  const halfOpen = 18;
  const archSpringY = DECK_Y + 30;
  const gwBanW = 10;
  const gwBanH = 18;

  for (const [gz, face] of [[PLAN_C, 'rear'], [PLAN_D, 'front']]) {
    const isSouth = face === 'front';
    const zIn = isSouth ? gz - 6 : gz;
    const zOut = isSouth ? gz : gz + 6;
    const sDir = isSouth ? 1 : -1;

    for (const side of [-1, 1]) {
      const px0 = MID_X + side * (halfOpen + 1) - (side < 0 ? 7 : 0);
      const px1 = px0 + 7;
      g.box(px0, DECK_Y, zIn, px1, PLATE - 2, zOut, ashlarMarble, MAT_ASHLAR);
      steppedPier(frames[face], { center: side < 0 ? px0 + 4 : px0 + 3, base: DECK_Y, spring: GALLERY_Y - 1, half: 3, stone: PAL.pilaster, trim: PAL.cornice });

      const lx = MID_X + side * (halfOpen + 4);
      const lz = isSouth ? zOut + 3 : zIn - 3;
      g.box(lx - 1, DECK_Y + 30, lz - 1, lx + 1, DECK_Y + 31, lz + 1, PAL.metalDark, MAT_FORGED);
      g.box(lx - 1, DECK_Y + 22, lz - 1, lx + 1, DECK_Y + 29, lz + 1, PAL.lampGlow, MAT_LAMP);
      g.box(lx - 1, DECK_Y + 20, lz - 1, lx + 1, DECK_Y + 21, lz + 1, PAL.bronzeMid, MAT_BRASS);
      // Lantern pane strictly in open air ahead of lantern core (0 occluded!)
      panesRaw.push({
        gx: lx + 0.5,
        gy: DECK_Y + 25.5,
        gz: lz + 0.5 + sDir * 2.4,
        rot: [0, isSouth ? 0 : Math.PI, 0],
        size: [+(3 * VS).toFixed(4), +(7 * VS).toFixed(4)],
        tint: 0xfff2cc,
      });
    }

    g.box(MID_X - halfOpen, archSpringY, zIn, MID_X + halfOpen, PLATE - 2, zOut, ashlarMarble, MAT_ASHLAR);
    for (let dx = -halfOpen; dx <= halfOpen; dx += 1) {
      const topY = archSpringY + Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - dx * dx)));
      g.clearBox(MID_X + dx, DECK_Y + 1, zIn - 1, MID_X + dx, topY, zOut + 1);
    }
    archRing(frames[face], { center: MID_X, spring: archSpringY, radius: halfOpen, thickness: 3, depth: 6, stone: PAL.pilaster, joint: PAL.quoinLight, key: PAL.bronzeBright });

    g.box(MID_X - halfOpen - 9, PLATE - 2, zIn - 2, MID_X + halfOpen + 9, PLATE + 1, zOut + 2, PAL.cornice, MAT_ASHLAR);
    for (let h = 0; h <= 16; h += 1) {
      const span = halfOpen + 6 - Math.floor(h * 1.45);
      if (span < 1) break;
      g.box(MID_X - span, PLATE + 2 + h, zIn + 1, MID_X + span, PLATE + 2 + h, zOut - 1, PAL.marbleA, MAT_ASHLAR);
      g.box(MID_X - span - 1, PLATE + 2 + h, zIn - 1, MID_X - span, PLATE + 2 + h, zOut + 1, PAL.verdigrisA, MAT_TILE);
      g.box(MID_X + span, PLATE + 2 + h, zIn - 1, MID_X + span + 1, PLATE + 2 + h, zOut + 1, PAL.verdigrisA, MAT_TILE);
    }
    g.box(MID_X - 4, PLATE + 5, gz + (isSouth ? 0 : -1), MID_X + 4, PLATE + 11, gz + (isSouth ? 1 : 0), PAL.bronzeMid, MAT_BRASS);
    g.box(MID_X - 2, PLATE + 7, gz + (isSouth ? 1 : -1), MID_X + 2, PLATE + 9, gz + (isSouth ? 1 : -1), PAL.bronzeBright, MAT_BRASS);
    g.box(MID_X - 1, PLATE + 19, zIn + 3, MID_X + 1, PLATE + 24, zIn + 3, PAL.bronzeBright, MAT_BRASS);

    // Gateway banner: iron crossbar FIRST + brass collars LAST at t = -0.4, 0, +0.4
    const rodZ = isSouth ? zOut + 2 : zIn - 2;
    const rodY = PLATE - 1;
    g.box(MID_X - 6, rodY, Math.min(gz, rodZ), MID_X + 6, rodY, Math.max(gz, rodZ), PAL.metalDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(MID_X + t * gwBanW);
      g.box(ux, rodY - 1, rodZ, ux, rodY + 1, rodZ, PAL.bronzeBright, MAT_BRASS);
    }
    clothRaw.push({
      gx: MID_X + 0.5,
      gy: rodY - gwBanH * 0.5,
      gz: rodZ + sDir * 0.6 + 0.5,
      rot: [0, isSouth ? 0 : Math.PI, 0],
      size: [+(gwBanW * VS).toFixed(4), +(gwBanH * VS).toFixed(4)],
      tint: 0x2e665e,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  for (const [gx, face] of [[PLAN_A, 'left'], [PLAN_B, 'right']]) {
    const isEast = face === 'right';
    const xIn = isEast ? gx - 6 : gx;
    const xOut = isEast ? gx : gx + 6;
    const eDir = isEast ? 1 : -1;

    for (const side of [-1, 1]) {
      const pz0 = MID_Z + side * (halfOpen + 1) - (side < 0 ? 7 : 0);
      const pz1 = pz0 + 7;
      g.box(xIn, DECK_Y, pz0, xOut, PLATE - 2, pz1, ashlarMarble, MAT_ASHLAR);
      steppedPier(frames[face], { center: pz0 + 3, base: DECK_Y, spring: GALLERY_Y - 1, half: 3, stone: PAL.pilaster, trim: PAL.cornice });

      const lz = MID_Z + side * (halfOpen + 4);
      const lx = isEast ? xOut + 3 : xIn - 3;
      g.box(lx - 1, DECK_Y + 30, lz - 1, lx + 1, DECK_Y + 31, lz + 1, PAL.metalDark, MAT_FORGED);
      g.box(lx - 1, DECK_Y + 22, lz - 1, lx + 1, DECK_Y + 29, lz + 1, PAL.lampGlow, MAT_LAMP);
      g.box(lx - 1, DECK_Y + 20, lz - 1, lx + 1, DECK_Y + 21, lz + 1, PAL.bronzeMid, MAT_BRASS);
      panesRaw.push({
        gx: lx + 0.5 + eDir * 2.4,
        gy: DECK_Y + 25.5,
        gz: lz + 0.5,
        rot: [0, isEast ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+(3 * VS).toFixed(4), +(7 * VS).toFixed(4)],
        tint: 0xfff2cc,
      });
    }

    g.box(xIn, archSpringY, MID_Z - halfOpen, xOut, PLATE - 2, MID_Z + halfOpen, ashlarMarble, MAT_ASHLAR);
    for (let dz = -halfOpen; dz <= halfOpen; dz += 1) {
      const topY = archSpringY + Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - dz * dz)));
      g.clearBox(xIn - 1, DECK_Y + 1, MID_Z + dz, xOut + 1, topY, MID_Z + dz);
    }
    archRing(frames[face], { center: MID_Z, spring: archSpringY, radius: halfOpen, thickness: 3, depth: 6, stone: PAL.pilaster, joint: PAL.quoinLight, key: PAL.bronzeBright });

    g.box(xIn - 2, PLATE - 2, MID_Z - halfOpen - 9, xOut + 2, PLATE + 1, MID_Z + halfOpen + 9, PAL.cornice, MAT_ASHLAR);
    for (let h = 0; h <= 16; h += 1) {
      const span = halfOpen + 6 - Math.floor(h * 1.45);
      if (span < 1) break;
      g.box(xIn + 1, PLATE + 2 + h, MID_Z - span, xOut - 1, PLATE + 2 + h, MID_Z + span, PAL.marbleA, MAT_ASHLAR);
      g.box(xIn - 1, PLATE + 2 + h, MID_Z - span - 1, xOut + 1, PLATE + 2 + h, MID_Z - span, PAL.verdigrisA, MAT_TILE);
      g.box(xIn - 1, PLATE + 2 + h, MID_Z + span, xOut + 1, PLATE + 2 + h, MID_Z + span + 1, PAL.verdigrisA, MAT_TILE);
    }
    g.box(gx + (isEast ? 0 : -1), PLATE + 5, MID_Z - 4, gx + (isEast ? 1 : 0), PLATE + 11, MID_Z + 4, PAL.bronzeMid, MAT_BRASS);
    g.box(gx + (isEast ? 1 : -1), PLATE + 7, MID_Z - 2, gx + (isEast ? 1 : -1), PLATE + 9, MID_Z + 2, PAL.bronzeBright, MAT_BRASS);
    g.box(xIn + 3, PLATE + 19, MID_Z - 1, xIn + 3, PLATE + 24, MID_Z + 1, PAL.bronzeBright, MAT_BRASS);

    const rodX = isEast ? xOut + 2 : xIn - 2;
    const rodY = PLATE - 1;
    g.box(Math.min(gx, rodX), rodY, MID_Z - 6, Math.max(gx, rodX), rodY, MID_Z + 6, PAL.metalDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const uz = Math.round(MID_Z + t * gwBanW);
      g.box(rodX, rodY - 1, uz, rodX, rodY + 1, uz, PAL.bronzeBright, MAT_BRASS);
    }
    clothRaw.push({
      gx: rodX + eDir * 0.6 + 0.5,
      gy: rodY - gwBanH * 0.5,
      gz: MID_Z + 0.5,
      rot: [0, isEast ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(gwBanW * VS).toFixed(4), +(gwBanH * VS).toFixed(4)],
      tint: 0x2e665e,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/**
 * 5. Perimeter Colonnade, Pierced Stone Balustrades, Overhead Timber Vine Pergola,
 *    Blooming Mediterranean Foliage (`foliage`) & Properly Anchored Sun-Awning Valances.
 */
function buildColonnadeAndVinePergola(g, isLod1, clothRaw) {
  const spans = [[36, 62], [114, 140]];
  const valW = 20;
  const valH = 6;

  for (const gz of [PLAN_C, PLAN_D]) {
    const isSouth = gz === PLAN_D;
    const zOuter = gz;
    const zInner = isSouth ? gz - 18 : gz + 18;
    const zMin = Math.min(zOuter, zInner);
    const zMax = Math.max(zOuter, zInner);

    for (const [x0, x1] of spans) {
      g.box(x0, DECK_Y + 1, zOuter - (isSouth ? 3 : 0), x1, DECK_Y + 5, zOuter + (isSouth ? 0 : 3), PAL.quoinLight, MAT_ASHLAR);
      g.box(x0, DECK_Y + 14, zOuter - (isSouth ? 3 : 0), x1, DECK_Y + 16, zOuter + (isSouth ? 0 : 3), PAL.cornice, MAT_PLASTER);
      for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
        g.box(bx, DECK_Y + 6, zOuter - (isSouth ? 2 : 0), bx + 1, DECK_Y + 13, zOuter + (isSouth ? 0 : 2), PAL.pilaster, MAT_ASHLAR);
      }

      const mx = (x0 + x1) >> 1;
      for (const cz of [zOuter + (isSouth ? -2 : 2), zInner]) {
        g.box(mx - 2, DECK_Y + 1, cz - 2, mx + 2, DECK_Y + 4, cz + 2, PAL.cornice, MAT_ASHLAR);
        g.box(mx - 1, DECK_Y + 5, cz - 1, mx + 1, GALLERY_Y - 4, cz + 1, PAL.pilaster, MAT_ASHLAR);
        g.box(mx - 2, GALLERY_Y - 3, cz - 2, mx + 2, GALLERY_Y - 1, cz + 2, PAL.cornice, MAT_ASHLAR);
      }

      g.box(x0, GALLERY_Y, zOuter - (isSouth ? 4 : 0), x1, GALLERY_Y + 4, zOuter + (isSouth ? 0 : 4), PAL.cornice, MAT_ASHLAR);
      g.box(x0, GALLERY_Y, zInner - 2, x1, GALLERY_Y + 4, zInner + 2, PAL.marbleB, MAT_ASHLAR);

      g.box(x0, PLATE - 4, zOuter - (isSouth ? 4 : 0), x1, PLATE - 1, zOuter + (isSouth ? 0 : 4), TIMBER_DARK_PAINT, MAT_TIMBER);
      for (let rx = x0 + 2; rx <= x1 - 2; rx += 6) {
        g.box(rx, GALLERY_Y + 5, zMin - 2, rx + 1, GALLERY_Y + 8, zMax + 2, TIMBER_MID_PAINT, MAT_TIMBER);
        g.box(rx, GALLERY_Y + 5, zOuter - (isSouth ? 2 : 0), rx + 1, PLATE - 5, zOuter + (isSouth ? 0 : 2), PAL.pilaster, MAT_ASHLAR);
      }
      for (let pz = zMin + 3; pz <= zMax - 3; pz += 5) {
        g.box(x0, GALLERY_Y + 9, pz, x1, GALLERY_Y + 10, pz + 1, TIMBER_LIGHT_PAINT, MAT_TIMBER);
      }

      const vineStep = isLod1 ? 4 : 2;
      for (let vx = x0; vx <= x1; vx += vineStep) {
        const wave = ((vx * 7) % 5) - 2;
        const vCol = (vx % 6 === 0) ? PAL.vineBright : (vx % 4 === 0 ? PAL.vineDark : PAL.vineMid);
        g.box(vx, GALLERY_Y + 10, zMin - 1, vx + 1, GALLERY_Y + 13 + Math.abs(wave), zMax + 1, vCol, MAT_FOLIAGE);
        const drop = 4 + ((vx * 5) % 9);
        g.box(vx, GALLERY_Y - drop, zOuter + (isSouth ? 1 : -1), vx, GALLERY_Y + 6, zOuter + (isSouth ? 1 : -1), vCol, MAT_FOLIAGE);
        if (!isLod1 && vx % 6 === 0) {
          const bloom = (vx % 12 === 0) ? PAL.blossomCoral : PAL.blossomGold;
          g.set(vx, GALLERY_Y + 12, zOuter + (isSouth ? 1 : -1), bloom, MAT_FOLIAGE);
          g.set(vx, GALLERY_Y - Math.min(drop, 5), zOuter + (isSouth ? 1 : -1), bloom, MAT_FOLIAGE);
        }
      }
    }

    // Pergola valance rod FIRST, brass collars LAST at t = -0.4, 0, +0.4
    const rodZ = isSouth ? zOuter + 1 : zOuter - 1;
    const rodY = GALLERY_Y;
    g.box(39, rodY, rodZ, 59, rodY, rodZ, PAL.metalDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(49 + t * valW);
      g.box(ux, rodY - 1, rodZ, ux, rodY + 1, rodZ, PAL.bronzeBright, MAT_BRASS);
    }
    clothRaw.push({
      gx: 49.5,
      gy: rodY - valH * 0.5,
      gz: rodZ + (isSouth ? 0.6 : -0.6) + 0.5,
      rot: [0, isSouth ? 0 : Math.PI, 0],
      size: [+(valW * VS).toFixed(4), +(valH * VS).toFixed(4)],
      tint: 0xd9c7a3,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  for (const gx of [PLAN_A, PLAN_B]) {
    const isEast = gx === PLAN_B;
    const xOuter = gx;
    const xInner = isEast ? gx - 18 : gx + 18;
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);

    for (const [z0, z1] of spans) {
      g.box(xOuter - (isEast ? 3 : 0), DECK_Y + 1, z0, xOuter + (isEast ? 0 : 3), DECK_Y + 5, z1, PAL.quoinLight, MAT_ASHLAR);
      g.box(xOuter - (isEast ? 3 : 0), DECK_Y + 14, z0, xOuter + (isEast ? 0 : 3), DECK_Y + 16, z1, PAL.cornice, MAT_PLASTER);
      for (let bz = z0 + 2; bz <= z1 - 2; bz += 4) {
        g.box(xOuter - (isEast ? 2 : 0), DECK_Y + 6, bz, xOuter + (isEast ? 0 : 2), DECK_Y + 13, bz + 1, PAL.pilaster, MAT_ASHLAR);
      }

      const mz = (z0 + z1) >> 1;
      for (const cx of [xOuter + (isEast ? -2 : 2), xInner]) {
        g.box(cx - 2, DECK_Y + 1, mz - 2, cx + 2, DECK_Y + 4, mz + 2, PAL.cornice, MAT_ASHLAR);
        g.box(cx - 1, DECK_Y + 5, mz - 1, cx + 1, GALLERY_Y - 4, mz + 1, PAL.pilaster, MAT_ASHLAR);
        g.box(cx - 2, GALLERY_Y - 3, mz - 2, cx + 2, GALLERY_Y - 1, mz + 2, PAL.cornice, MAT_ASHLAR);
      }

      g.box(xOuter - (isEast ? 4 : 0), GALLERY_Y, z0, xOuter + (isEast ? 0 : 4), GALLERY_Y + 4, z1, PAL.cornice, MAT_ASHLAR);
      g.box(xInner - 2, GALLERY_Y, z0, xInner + 2, GALLERY_Y + 4, z1, PAL.marbleB, MAT_ASHLAR);

      g.box(xOuter - (isEast ? 4 : 0), PLATE - 4, z0, xOuter + (isEast ? 0 : 4), PLATE - 1, z1, TIMBER_DARK_PAINT, MAT_TIMBER);
      for (let rz = z0 + 2; rz <= z1 - 2; rz += 6) {
        g.box(xMin - 2, GALLERY_Y + 5, rz, xMax + 2, GALLERY_Y + 8, rz + 1, TIMBER_MID_PAINT, MAT_TIMBER);
        g.box(xOuter - (isEast ? 2 : 0), GALLERY_Y + 5, rz, xOuter + (isEast ? 0 : 2), PLATE - 5, rz + 1, PAL.pilaster, MAT_ASHLAR);
      }
      for (let px = xMin + 3; px <= xMax - 3; px += 5) {
        g.box(px, GALLERY_Y + 9, z0, px + 1, GALLERY_Y + 10, z1, TIMBER_LIGHT_PAINT, MAT_TIMBER);
      }

      const vineStep = isLod1 ? 4 : 2;
      for (let vz = z0; vz <= z1; vz += vineStep) {
        const wave = ((vz * 7) % 5) - 2;
        const vCol = (vz % 6 === 0) ? PAL.vineBright : (vz % 4 === 0 ? PAL.vineDark : PAL.vineMid);
        g.box(xMin - 1, GALLERY_Y + 10, vz, xMax + 1, GALLERY_Y + 13 + Math.abs(wave), vz + 1, vCol, MAT_FOLIAGE);
        const drop = 4 + ((vz * 5) % 9);
        g.box(xOuter + (isEast ? 1 : -1), GALLERY_Y - drop, vz, xOuter + (isEast ? 1 : -1), GALLERY_Y + 6, vz, vCol, MAT_FOLIAGE);
        if (!isLod1 && vz % 6 === 0) {
          const bloom = (vz % 12 === 0) ? PAL.blossomCoral : PAL.blossomGold;
          g.set(xOuter + (isEast ? 1 : -1), GALLERY_Y + 12, vz, bloom, MAT_FOLIAGE);
          g.set(xOuter + (isEast ? 1 : -1), GALLERY_Y - Math.min(drop, 5), vz, bloom, MAT_FOLIAGE);
        }
      }
    }

    const rodX = isEast ? xOuter + 1 : xOuter - 1;
    const rodY = GALLERY_Y;
    g.box(rodX, rodY, 117, rodX, rodY, 137, PAL.metalDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const uz = Math.round(127 + t * valW);
      g.box(rodX, rodY - 1, uz, rodX, rodY + 1, uz, PAL.bronzeBright, MAT_BRASS);
    }
    clothRaw.push({
      gx: rodX + (isEast ? 0.6 : -0.6) + 0.5,
      gy: rodY - valH * 0.5,
      gz: 127.5,
      rot: [0, isEast ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(valW * VS).toFixed(4), +(valH * VS).toFixed(4)],
      tint: 0xd9c7a3,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // Four corner carved marble urns with lush emerald Mediterranean cypress topiaries (fixed shadeColorHex factor!)
  const urns = [[48, 48], [128, 48], [48, 128], [128, 128]];
  for (const [ux, uz] of urns) {
    g.box(ux - 3, DECK_Y + 1, uz - 3, ux + 3, DECK_Y + 3, uz + 3, PAL.quoinLight, MAT_ASHLAR);
    g.box(ux - 2, DECK_Y + 4, uz - 2, ux + 2, DECK_Y + 9, uz + 2, PAL.pilaster, MAT_PLASTER);
    g.box(ux - 3, DECK_Y + 10, uz - 3, ux + 3, DECK_Y + 11, uz + 3, PAL.cornice, MAT_PLASTER);
    const shrubH = isLod1 ? 14 : 20;
    for (let h = 0; h < shrubH; h += 1) {
      const r = Math.max(0, Math.round(3 * (1 - h / (shrubH + 2))));
      const baseHex = h % 3 === 0 ? PAL.vineDark : (h > shrubH * 0.7 ? PAL.vineBright : PAL.vineMid);
      const col = shadeColorHex(baseHex, 0.90 + (h / shrubH) * 0.22);
      g.box(ux - r, DECK_Y + 12 + h, uz - r, ux + r, DECK_Y + 12 + h, uz + r, col, MAT_FOLIAGE);
    }
  }
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildFountainKineticSubmeshes(needlePos, ringPos, valvePos, lodLevel) {
  // 1. Rotating Four-Realms Gilded Bronze Compass Rose & Cardinal Crimson Needle
  const gNeedle = new VoxelCraftGrid(32, 6, 32, { voxelSizeMeters: VS });
  const c = 16;
  gNeedle.box(c - 2, 0, c - 2, c + 2, 4, c + 2, PAL.bronzeBright, MAT_BRASS);
  gNeedle.box(2, 1, c - 1, 29, 3, c + 1, PAL.bronzeBright, MAT_BRASS);
  gNeedle.box(c - 1, 1, 2, c + 1, 3, 29, PAL.bronzeBright, MAT_BRASS);
  // Crimson north-seeking pointer arrowhead
  gNeedle.box(c - 2, 1, 24, c + 2, 3, 28, PAL.needleCrimson, MAT_BRASS);
  gNeedle.box(c - 1, 1, 28, c + 1, 3, 30, PAL.needleCrimson, MAT_BRASS);
  gNeedle.box(c - 2, 1, 1, c + 2, 3, 4, PAL.bronzeMid, MAT_BRASS);
  const needleChild = buildKineticChild(COMPASS_NEEDLE_NODE, gNeedle, c + 0.5, 2, c + 0.5, needlePos, lodLevel);

  // 2. Counter-Rotating Bronze Armillary Sphere Outer Rings
  const gRing = new VoxelCraftGrid(26, 26, 26, { voxelSizeMeters: VS });
  const rc = 13;
  const r = 10;
  for (let deg = 0; deg < 360; deg += 8) {
    const a = (deg * Math.PI) / 180;
    const cc = Math.round(Math.cos(a) * r);
    const ss = Math.round(Math.sin(a) * r);
    gRing.set(rc + cc, rc + ss, rc, PAL.bronzeBright, MAT_BRASS);
    gRing.set(rc, rc + ss, rc + cc, PAL.bronzeBright, MAT_BRASS);
    gRing.set(rc + cc, rc, rc + ss, PAL.bronzeMid, MAT_BRASS);
  }
  const ringChild = buildKineticChild(ARMILLARY_RING_NODE, gRing, rc + 0.5, rc + 0.5, rc + 0.5, ringPos, lodLevel);

  // 3. Hydraulic Bronze Intake Valve Wheel on South Fountain Basin Pedestal
  const gValve = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  gValve.box(4, 4, 0, 5, 5, 3, PAL.metalDark, MAT_FORGED);
  gValve.box(1, 4, 2, 8, 5, 3, PAL.bronzeMid, MAT_BRASS);
  gValve.box(4, 1, 2, 5, 8, 3, PAL.bronzeMid, MAT_BRASS);
  for (let deg = 0; deg < 360; deg += 20) {
    const a = (deg * Math.PI) / 180;
    const vx = Math.round(4.5 + Math.cos(a) * 3.5);
    const vy = Math.round(4.5 + Math.sin(a) * 3.5);
    gValve.set(vx, vy, 2, PAL.bronzeBright, MAT_BRASS);
    gValve.set(vx, vy, 3, PAL.bronzeBright, MAT_BRASS);
  }
  const valveChild = buildKineticChild(VALVE_WHEEL_NODE, gValve, 5, 5, 1, valvePos, lodLevel);

  return [needleChild, ringChild, valveChild];
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: typedWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: typedWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  buildFoundationAndPromenade(g);
  buildCompassFountain(g);
  buildCornerPavilions(g, frames, isLod1, panesRaw);
  buildCardinalGateways(g, frames, panesRaw, clothRaw);
  buildColonnadeAndVinePergola(g, isLod1, clothRaw);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  // Strictly post-carve measureOccupied(g) alignment!
  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdff4e8,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.77).toFixed(2),
      }),
    ),
  );

  const needleWorldPos = Object.freeze([lx(MID_X + 0.5), ly(119), lz(MID_Z + 0.5)]);
  const ringWorldPos = Object.freeze([lx(MID_X + 0.5), ly(106), lz(MID_Z + 0.5)]);
  const valveWorldPos = Object.freeze([lx(MID_X + 0.5), ly(26), lz(MID_Z + 33.5)]);

  // Continuous 'rotate' modes strictly OMIT amplitude!
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: COMPASS_NEEDLE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: needleWorldPos, speed: 0.38 }),
    Object.freeze({ node: ARMILLARY_RING_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: ringWorldPos, speed: -0.45 }),
    Object.freeze({ node: VALVE_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: valveWorldPos, speed: 0.55 }),
  ]);

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    frontageSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  const kineticChildren = buildFountainKineticSubmeshes(needleWorldPos, ringWorldPos, valveWorldPos, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

// Unified union of p4s2 + la11 sockets & ports (reconciled storage slots: 12 + 12 = 24)
const PRIMARY_FOUNTAIN_SOCKETS = Object.freeze([
  Object.freeze({ id: 'compass_fountain_rally_socket', part: COMPASS_NEEDLE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 2.55 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 2.0625 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 2.85 }) }) }),
  Object.freeze({ id: 'sw_pergola_bench_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: DECK_M, z: 2.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: DECK_M + 0.35, z: 2.9 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: DECK_M, z: 2.2 }) }) }),
  Object.freeze({ id: 'fountain_offering_coffer_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.4, y: DECK_M, z: 2.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.9, y: DECK_M + 0.4, z: 2.9 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: DECK_M, z: 2.2 }) }) }),
  Object.freeze({ id: 'compass_crown_lantern_socket', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -2.55 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: -2.0625 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -2.85 }) }) }),
  Object.freeze({ id: 'sock_fountain_valve_control', kind: 'control', part: VALVE_WHEEL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 2.65 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.0625 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 2.95 }) }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 5.7813 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.8813 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 5.7813 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9056, y: 1.15, z: 0.0962 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9056, y: 1.15, z: -0.6038 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9056, y: 1.15, z: 0.0962 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.25, z: -0.2056 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.25, z: -0.9056 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.25, z: -0.2056 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 4.6813 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 3.8313 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 4.6813 }), yaw: 6.2832 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_FOUNTAIN_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'garden_offering_coffer', slots: 24 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'compass_fountain_rally_station', kind: 'station', domain: 'trade', node: COMPASS_NEEDLE_NODE, socket: 'compass_fountain_rally_socket', at: Object.freeze([0, 0.875, 2.0625]) }),
    Object.freeze({ id: 'sw_pergola_rest_seat', kind: 'seat', socket: 'sw_pergola_bench_socket', at: Object.freeze([-2.9, 0.6, 2.9]) }),
    Object.freeze({ id: 'fountain_offering_coffer_storage', kind: 'storage', slots: 12, accepts: Object.freeze(['coin', 'blossom', 'chart', 'spice']), socket: 'fountain_offering_coffer_socket', at: Object.freeze([2.9, 0.65, 2.9]) }),
    Object.freeze({ id: 'compass_crown_beacon_light', kind: 'light', socket: 'compass_crown_lantern_socket', at: Object.freeze([0, 5.625, 0]) }),
    Object.freeze({ id: 'fountain_valve_control', kind: 'control', node: VALVE_WHEEL_NODE, socket: 'sock_fountain_valve_control', at: Object.freeze([0, 0.625, 2.0625]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.25, 4.8813]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9056, 1.15, -0.6038]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0566, 0.25, -0.9056]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.65, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.85, 3.8313]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: COMPASS_NEEDLE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 6.4375, 0]), speed: 0.38 }),
  Object.freeze({ node: ARMILLARY_RING_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 5.625, 0]), speed: -0.45 }),
  Object.freeze({ node: VALVE_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, 0.625, 2.0938]), speed: 0.55 }),
]);

const _S2W6_FLOORS = Object.freeze([0]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_realms_compass_fountain_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_realms_compass_fountain",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.0313, y: -1, z: -5.0313 }),
      max: Object.freeze({ x: 5.0313, y: -0.0625, z: 5.0313 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_realms_compass_fountain_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_realms_compass_fountain",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.0313, y: 6.4375, z: -5.0313 }),
      max: Object.freeze({ x: 5.0313, y: 7.4375, z: 5.0313 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.3125 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, 0.125, 5]) }),
  ]),
  targets: Object.freeze([]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.25, 4.625]),
            Object.freeze([4.625, 0.25, 4.625]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.625, 0.25, -4.625]),
            Object.freeze([4.625, 0.25, -4.625]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        10.0626,
        8.4375,
        10.0626
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        0,
        0.3125,
        2.4375
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "compass_fountain_court",
          "floorId": 0,
          "kind": "hall",
          "x": 0,
          "z": 2.4375,
          "hx": 1.5,
          "hz": 1.5,
          "floorY": 0.3125,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_realms_compass_fountain_0",
          "kind": "room",
          "at": [
            0,
            0.3125,
            2.4375
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "compass_fountain_court"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
