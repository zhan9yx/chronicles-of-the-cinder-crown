/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_civic_well_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #47) - Town Square Bronze-Eave Well Pavilion:
 * `c7_town_civic_well_pavilion` (领地城镇公共石砌水井亭 / Town Square Bronze-Eave Well Pavilion).
 *
 * Architectural Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29), zero undeclared keys, zero `three` imports.
 * - STRICTLY ZERO STATIC WATER VOXELS: deep-cut dry closed-shell octagonal granite well shaft
 *   (`central_civic_well_shaft`), dry closed-shell east granite horse-watering trough
 *   (`east_horse_watering_trough`), and dry hollow hanging oak bucket, all carved with `g.clearBox()`
 *   (fixing legacy 6-arg `g.clear()` sealing bugs) and exported via pure-data `fluidContainers[]`
 *   + `fluidSources[]`.
 * - Slope-ready stepped granite civic plaza plinth (`GRADE = 16`, `minY = -1.0m`, `groundOffsetY = 0`)
 *   with 4 wide walkable cardinal stairs (`clearWidth = 2.125m`, `clearHeight = 3.0m`), carved open
 *   balustrade spindles, corner bronze-capped bollards, west granite-oak rest bench, and NW town
 *   fire-bucket rack (`storageProfile.slots === 4`).
 * - Four stone-shoed oak columns with `ArchitecturalRelief` (`steppedPier`, `archRing`), dougong
 *   brackets, double-tiered sweeping blue-slate pyramidal roof with bronze hip ridges & lotus finial,
 *   2 separable canonical-material kinetic subgrids (`well_windlass_drum`, `well_weathervane_spire`),
 *   20 zero-occlusion `glassPanes` (4 clerestory windows + 16 hanging corner lantern panes), 8 open-
 *   colonnade festival pennants (`kind: 'bunting'`, `0.00` pin gap, `0/0/0` sanitizer, RGB <= `0xf0`),
 *   reconciled 7-socket union, and frozen 10-field `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_civic_well_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.00m solid sub-grade granite footing -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const DIM_X = 148;
const DIM_Y = 162;
const DIM_Z = 148;

const PLAN_A = 20;
const PLAN_B = 128;
const PLAN_C = 20;
const PLAN_D = 128;
const MID_X = 74;
const MID_Z = 74;

const FLOOR_1_Y = 22; // +0.375m raised dressed granite plaza deck
const PLATE = 76; // +3.75m lower pavilion eaves plate

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const WINDLASS_NODE = 'well_windlass_drum';
const VANE_NODE = 'well_weathervane_spire';

// Symmetric occupied bounds: x = 10..138 -> cx = 74.5, z = 10..138 -> cz = 74.5
const NOM_CX = 74.5;
const NOM_CZ = 74.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toX = (gx, cx = NOM_CX) => r4((gx - cx) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz, cz = NOM_CZ) => r4((gz - cz) * VS);

const FLOOR1_M = toY(FLOOR_1_Y);
const STORY1_H = r4((PLATE - FLOOR_1_Y) * VS);

// Dry closed-shell basin geometries (strictly ZERO static water voxels)
const WELL_BASIN = Object.freeze({
  id: 'central_civic_well_shaft',
  shape: 'cylinder',
  center: Object.freeze({ x: toX(MID_X + 0.5), y: toY(20), z: toZ(MID_Z + 0.5) }),
  radius: r4(8.0 * VS),
  floorY: toY(6),
  rimY: toY(38),
  waterLevelY: toY(22),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(MID_X - 8), y: toY(6), z: toZ(MID_Z - 8) }),
    max: Object.freeze({ x: toX(MID_X + 9), y: toY(38), z: toZ(MID_Z + 9) }),
  }),
});

const TROUGH_BASIN = Object.freeze({
  id: 'east_horse_watering_trough',
  shape: 'box',
  center: Object.freeze({ x: toX(114.5), y: toY(29), z: toZ(MID_Z + 0.5) }),
  floorY: toY(26),
  rimY: toY(33),
  waterLevelY: toY(31),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(108), y: toY(26), z: toZ(61) }),
    max: Object.freeze({ x: toX(120), y: toY(33), z: toZ(88) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WELL_BASIN.id,
    kind: 'well_shaft',
    shape: WELL_BASIN.shape,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 2050,
    spillRimY: WELL_BASIN.rimY,
    center: WELL_BASIN.center,
    radius: WELL_BASIN.radius,
    floorY: WELL_BASIN.floorY,
    rimY: WELL_BASIN.rimY,
    waterLevelY: WELL_BASIN.waterLevelY,
    bounds: WELL_BASIN.bounds,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'central_civic_well_shaft_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: WELL_BASIN.center.x, y: WELL_BASIN.rimY, z: WELL_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: 'central_civic_well_shaft_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: WELL_BASIN.center.x, y: toY(8), z: WELL_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
  Object.freeze({
    id: TROUGH_BASIN.id,
    kind: 'watering_trough',
    shape: TROUGH_BASIN.shape,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: TROUGH_BASIN.rimY,
    center: TROUGH_BASIN.center,
    floorY: TROUGH_BASIN.floorY,
    rimY: TROUGH_BASIN.rimY,
    waterLevelY: TROUGH_BASIN.waterLevelY,
    bounds: TROUGH_BASIN.bounds,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_horse_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: TROUGH_BASIN.center.x, y: TROUGH_BASIN.rimY, z: TROUGH_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.36,
      }),
      Object.freeze({
        id: 'east_horse_watering_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(109.5), y: toY(34.5), z: toZ(MID_Z + 0.5) }),
        normal: Object.freeze({ x: 0.7, y: -0.7, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'central_civic_well_shaft_source',
    kind: 'groundwater_spring',
    containerId: WELL_BASIN.id,
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: WELL_BASIN.center.x, y: toY(8), z: WELL_BASIN.center.z }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    radiusM: 0.25,
  }),
  Object.freeze({
    id: 'east_horse_watering_trough_source',
    kind: 'spout_inlet',
    containerId: TROUGH_BASIN.id,
    flowRateLs: 1.2,
    localPos: Object.freeze({ x: toX(109.5), y: toY(34.5), z: toZ(MID_Z + 0.5) }),
    normal: Object.freeze({ x: 0.7, y: -0.7, z: 0 }),
    radiusM: 0.14,
  }),
]);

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
  frontageWidthM: 8.0625,
  depthM: 8.0625,
  storeyHeightsM: Object.freeze([STORY1_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'open_civic_stair_and_timber_arch_colonnade', planeCoordM: 4.0313, normal: Object.freeze([0, 0, 1]), spanM: 8.0625, flushFace: false, cornerType: 'granite_bollard_and_balustrade' }),
    Object.freeze({ side: 'rear', kind: 'open_civic_stair_and_timber_arch_colonnade', planeCoordM: -4.0313, normal: Object.freeze([0, 0, -1]), spanM: 8.0625, flushFace: false, cornerType: 'granite_bollard_and_balustrade' }),
    Object.freeze({ side: 'left', kind: 'west_bench_and_stair_colonnade', planeCoordM: -4.0313, normal: Object.freeze([-1, 0, 0]), spanM: 8.0625, flushFace: false, cornerType: 'granite_bollard_and_balustrade' }),
    Object.freeze({ side: 'right', kind: 'east_horse_trough_and_stair_colonnade', planeCoordM: 4.0313, normal: Object.freeze([1, 0, 0]), spanM: 8.0625, flushFace: false, cornerType: 'granite_bollard_and_balustrade' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_well_pavilion_south_stair',
      kind: 'cardinal_plaza_stair',
      side: 'front',
      clearWidthM: r4(34 * VS),
      clearHeightM: r4(48 * VS),
      localPos: Object.freeze([0, FLOOR1_M, toZ(PLAN_D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.0313, -4.0313]),
    Object.freeze([4.0313, -4.0313]),
    Object.freeze([4.0313, 4.0313]),
    Object.freeze([-4.0313, 4.0313]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'granite_civic_plaza_plinth' }),
    Object.freeze({ zone: 'curb_and_trough', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_granite_well_masonry' }),
    Object.freeze({ zone: 'colonnade', materialKey: MAT_TIMBER, surfaceKit: 'carved_oak_dougong_frame' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'blue_slate_pavilion_tile' }),
    Object.freeze({ zone: 'eaves_trim', materialKey: MAT_BRASS, surfaceKit: 'patinated_bronze_ridge_trim' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_well_shaft', kind: 'fluid_container', side: 'center', localPos: Object.freeze([WELL_BASIN.center.x, WELL_BASIN.rimY, WELL_BASIN.center.z]) }),
    Object.freeze({ id: 'fix_horse_trough', kind: 'fluid_container', side: 'right', localPos: Object.freeze([TROUGH_BASIN.center.x, TROUGH_BASIN.rimY, TROUGH_BASIN.center.z]) }),
    Object.freeze({ id: 'fix_windlass_drum', kind: 'kinetic_mechanism', side: 'center', localPos: Object.freeze([toX(MID_X + 0.5), toY(56), toZ(MID_Z + 0.5)]) }),
    Object.freeze({ id: 'fix_weathervane_spire', kind: 'rooftop_finial', side: 'top', localPos: Object.freeze([toX(MID_X + 0.5), toY(143), toZ(MID_Z + 0.5)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城镇公共石砌水井亭',
  nameEn: 'Town Square Bronze-Eave Well Pavilion',
  buildingRole: 'territory_civic_well_pavilion',
  tier: 1,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: r4(34 * VS),
  doorH: r4(48 * VS),
  waterBasin: WELL_BASIN,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  waterBasins: Object.freeze([WELL_BASIN, TROUGH_BASIN]),
  fluidContainers,
  entrances: Object.freeze([
    Object.freeze({ id: 'south_plaza_stair', side: 'front', x: toX(MID_X + 0.5), y: FLOOR1_M, z: toZ(PLAN_D), clearWidthM: r4(34 * VS), clearHeightM: r4(48 * VS) }),
    Object.freeze({ id: 'north_plaza_stair', side: 'rear', x: toX(MID_X + 0.5), y: FLOOR1_M, z: toZ(PLAN_C), clearWidthM: r4(34 * VS), clearHeightM: r4(48 * VS) }),
    Object.freeze({ id: 'west_plaza_stair', side: 'left', x: toX(PLAN_A), y: FLOOR1_M, z: toZ(MID_Z + 0.5), clearWidthM: r4(34 * VS), clearHeightM: r4(48 * VS) }),
    Object.freeze({ id: 'east_plaza_stair', side: 'right', x: toX(PLAN_B), y: FLOOR1_M, z: toZ(MID_Z + 0.5), clearWidthM: r4(34 * VS), clearHeightM: r4(48 * VS) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'well_pavilion_ambulatory',
      name: '中心水井亭环绕步道',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(122), y: toY(PLATE), z: toZ(122) }),
      }),
    }),
    Object.freeze({
      id: 'central_well_sanctum',
      name: '八角石砌汲水井台',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE + 24),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(54) }),
        max: Object.freeze({ x: toX(94), y: toY(PLATE + 24), z: toZ(94) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stone_rest_bench', role: 'seating', x: toX(31), y: FLOOR1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_horse_trough_zone', role: 'water_trough', x: toX(114), y: FLOOR1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'nw_fire_bucket_rack', role: 'storage', x: toX(32), y: FLOOR1_M, z: toZ(46) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: WINDLASS_NODE,
    node: WINDLASS_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X + 0.5), toY(56.5), toZ(MID_Z + 0.5)]),
    speed: 0.45,
    description: 'Oak windlass hoisting drum and forged-iron crank spanning the well standards',
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(MID_X + 0.5), toY(143), toZ(MID_Z + 0.5)]),
    speed: 0.35,
    description: 'Bronze civic weathervane turning gently atop the upper slate spire',
  }),
]);

function makeSock(sockId, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sockId,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4(ax), y: r4(ay), z: r4(az) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4(cx), y: r4(cy), z: r4(cz) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4(ex), y: r4(ey), z: r4(ez) }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

// Reconciled 7-socket union (la18 2 sockets + p4s2 5 sockets)
export const interactionSockets = Object.freeze([
  makeSock('sock_well_pavilion_south_stair', 'enter_civic_well_pavilion', 0, 0, 3.7, 0, FLOOR1_M, 3.0, 0, 0, 4.0),
  makeSock('sock_well_pavilion_windlass', 'draw_water_from_well', 0, FLOOR1_M, 1.5, 0, FLOOR1_M, 0.9, 0, FLOOR1_M, 1.7),
  makeSock('well_draw_socket', 'control', 0, FLOOR1_M, 1.6, 0, FLOOR1_M, 1.0, 0, FLOOR1_M, 1.9, WINDLASS_NODE),
  makeSock('horse_trough_socket', 'station', toX(123), FLOOR1_M, 0, toX(120), FLOOR1_M, 0, toX(125), FLOOR1_M, 0),
  makeSock('west_bench_socket', 'seat', toX(39), FLOOR1_M, 0, toX(33), toY(28), 0, toX(41), FLOOR1_M, 0),
  makeSock('fire_bucket_rack_socket', 'storage', toX(39), FLOOR1_M, toZ(46), toX(33), FLOOR1_M, toZ(46), toX(41), FLOOR1_M, toZ(46)),
  makeSock('pavilion_beacon_light_socket', 'light', 0, FLOOR1_M, 1.5, 0, toY(68), 0, 0, FLOOR1_M, 1.8),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.0625, 8.0625]),
  heightM: 9.5625,
  storageProfile: Object.freeze({
    kind: 'fire_bucket_rack',
    slots: 4,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'well_pavilion_entry', kind: 'door', socket: 'sock_well_pavilion_south_stair', at: Object.freeze([0, FLOOR1_M, 3.0]) }),
    Object.freeze({ id: 'well_pavilion_water', kind: 'water', socket: 'sock_well_pavilion_windlass', at: Object.freeze([0, FLOOR1_M, 0.9]) }),
    Object.freeze({ id: 'well_draw_station', kind: 'control', node: WINDLASS_NODE, socket: 'well_draw_socket', at: Object.freeze([0, FLOOR1_M, 1.0]) }),
    Object.freeze({ id: 'horse_trough_station', kind: 'station', domain: 'watering', socket: 'horse_trough_socket', at: Object.freeze([toX(120), FLOOR1_M, 0]) }),
    Object.freeze({ id: 'west_rest_bench', kind: 'seat', socket: 'west_bench_socket', at: Object.freeze([toX(33), toY(28), 0]) }),
    Object.freeze({ id: 'fire_bucket_rack', kind: 'storage', slots: 4, accepts: Object.freeze(['bucket', 'water_vessel']), socket: 'fire_bucket_rack_socket', at: Object.freeze([toX(33), FLOOR1_M, toZ(46)]) }),
    Object.freeze({ id: 'pavilion_beacon_light', kind: 'light', socket: 'pavilion_beacon_light_socket', at: Object.freeze([0, toY(68), 0]) }),
  ]),
});

const PAL = Object.freeze({
  graniteDeep: 0x41464e,
  graniteMid: 0x656b74,
  graniteLight: 0x899099,
  graniteCap: 0xaab0b8,
  paverLight: 0xb6bac0,
  wellLining: 0x4b515a,
  oakDark: 0x4e3521,
  oakMid: 0x6e4c2f,
  oakLight: 0x916742,
  cedarTrim: 0xa87a4e,
  ropeTan: 0xb09062,
  slateTileA: 0x475563,
  slateTileB: 0x384452,
  slateRidge: 0x2b3540,
  bronzeDark: 0x5c4b2d,
  bronzeMid: 0x9e7d3c,
  bronzeBright: 0xc9a350,
  ironDark: 0x2b3038,
  ironMid: 0x4c5460,
  // All cloth tint channels strictly <= 0xf0
  bannerAzure: 0x2d5a82,
  bannerGold: 0xc99634,
  bannerCrimson: 0x8f2d28,
  lampGlow: 0xeed99b,
});

function makePalette() {
  const mkOrtho = (style, hex, plane, extra = {}) => {
    const fn = paint(style, hex, { plane, ...extra });
    if (plane === 'xy') return (x, y, z) => fn(x, y, z & ~3);
    if (plane === 'zy') return (x, y, z) => fn(x & ~3, y, z);
    return (x, y, z) => fn(x, y & ~3, z);
  };
  return {
    graniteDeepXZ: mkOrtho('ashlar', PAL.graniteDeep, 'xz', { variance: 0.06 }),
    graniteMidXZ: mkOrtho('ashlar', PAL.graniteMid, 'xz', { variance: 0.07 }),
    graniteMidXY: mkOrtho('ashlar', PAL.graniteMid, 'xy', { variance: 0.07 }),
    graniteMidZY: mkOrtho('ashlar', PAL.graniteMid, 'zy', { variance: 0.07 }),
    graniteLight: paint('ashlar', PAL.graniteLight, { variance: 0.06 }),
    graniteCap: paint('ashlar', PAL.graniteCap, { variance: 0.05 }),
    paverXZ: mkOrtho('ashlar', PAL.paverLight, 'xz', { variance: 0.07 }),
    wellLining: paint('ashlar', PAL.wellLining, { variance: 0.06 }),
    oakDark: paint('timber', PAL.oakDark, { variance: 0.06 }),
    oakMid: paint('timber', PAL.oakMid, { variance: 0.06 }),
    oakLight: paint('timber', PAL.oakLight, { variance: 0.06 }),
    cedarTrim: paint('timber', PAL.cedarTrim, { variance: 0.05 }),
    ropeTan: paint('timber', PAL.ropeTan, { variance: 0.05 }),
    slateA: paint('tile', PAL.slateTileA, { variance: 0.07 }),
    slateB: paint('tile', PAL.slateTileB, { variance: 0.07 }),
    slateRidge: paint('tile', PAL.slateRidge, { variance: 0.05 }),
    bronzeDark: paint('metal', PAL.bronzeDark, { variance: 0.05 }),
    bronzeMid: paint('metal', PAL.bronzeMid, { variance: 0.05 }),
    bronzeBright: paint('metal', PAL.bronzeBright, { variance: 0.05 }),
    ironDark: paint('metal', PAL.ironDark, { variance: 0.04 }),
    ironMid: paint('metal', PAL.ironMid, { variance: 0.04 }),
    lampGlow: PAL.lampGlow,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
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

function buildPlazaPlinthAndSteps(g, P) {
  // Deep solid sub-grade granite footing down to gy = 0 (minY = -1.0m)
  clampBox(g, 10, 0, 10, DIM_X - 10, 12, DIM_Z - 10, P.graniteDeepXZ, MAT_STONE);
  clampBox(g, 10, 13, 10, DIM_X - 10, 16, DIM_Z - 10, P.graniteMidXZ, MAT_ASHLAR);

  // Two-stepped dressed granite civic plaza terrace
  clampBox(g, 14, 17, 14, DIM_X - 14, 19, DIM_Z - 14, P.graniteMidXZ, MAT_ASHLAR);
  clampBox(g, 14, 19, 14, DIM_X - 14, 19, DIM_Z - 14, P.graniteCap, MAT_ASHLAR);
  clampBox(g, PLAN_A, 20, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D, P.graniteMidXZ, MAT_ASHLAR);
  clampBox(g, PLAN_A + 1, FLOOR_1_Y, PLAN_C + 1, PLAN_B - 1, FLOOR_1_Y, PLAN_D - 1, P.paverXZ, MAT_ASHLAR);

  // Four wide cardinal staircases (width = 34 vox = 2.125m)
  const stepHalf = 17;
  clampBox(g, MID_X - stepHalf, 16, PLAN_D + 1, MID_X + stepHalf, 18, PLAN_D + 8, P.graniteCap, MAT_ASHLAR);
  clampBox(g, MID_X - stepHalf, 19, PLAN_D + 1, MID_X + stepHalf, 20, PLAN_D + 4, P.paverXZ, MAT_ASHLAR);
  clampBox(g, MID_X - stepHalf, 16, PLAN_C - 8, MID_X + stepHalf, 18, PLAN_C - 1, P.graniteCap, MAT_ASHLAR);
  clampBox(g, MID_X - stepHalf, 19, PLAN_C - 4, MID_X + stepHalf, 20, PLAN_C - 1, P.paverXZ, MAT_ASHLAR);
  clampBox(g, PLAN_A - 8, 16, MID_Z - stepHalf, PLAN_A - 1, 18, MID_Z + stepHalf, P.graniteCap, MAT_ASHLAR);
  clampBox(g, PLAN_A - 4, 19, MID_Z - stepHalf, PLAN_A - 1, 20, MID_Z + stepHalf, P.paverXZ, MAT_ASHLAR);
  clampBox(g, PLAN_B + 1, 16, MID_Z - stepHalf, PLAN_B + 8, 18, MID_Z + stepHalf, P.graniteCap, MAT_ASHLAR);
  clampBox(g, PLAN_B + 1, 19, MID_Z - stepHalf, PLAN_B + 4, 20, MID_Z + stepHalf, P.paverXZ, MAT_ASHLAR);

  // Carved open granite balustrades flanking all 4 entry stairs (FIXED: g.clearBox!)
  const segs = [
    [PLAN_A, MID_X - stepHalf - 2],
    [MID_X + stepHalf + 2, PLAN_B],
  ];
  for (const [s0, s1] of segs) {
    clampBox(g, s0, 23, PLAN_D - 3, s1, 32, PLAN_D, P.graniteMidXY, MAT_ASHLAR);
    clampBox(g, s0 - 1, 32, PLAN_D - 4, s1 + 1, 34, PLAN_D + 1, P.graniteCap, MAT_ASHLAR);
    clampBox(g, s0, 23, PLAN_C, s1, 32, PLAN_C + 3, P.graniteMidXY, MAT_ASHLAR);
    clampBox(g, s0 - 1, 32, PLAN_C - 1, s1 + 1, 34, PLAN_C + 4, P.graniteCap, MAT_ASHLAR);
    clampBox(g, PLAN_A, 23, s0, PLAN_A + 3, 32, s1, P.graniteMidZY, MAT_ASHLAR);
    clampBox(g, PLAN_A - 1, 32, s0 - 1, PLAN_A + 4, 34, s1 + 1, P.graniteCap, MAT_ASHLAR);
    clampBox(g, PLAN_B - 3, 23, s0, PLAN_B, 32, s1, P.graniteMidZY, MAT_ASHLAR);
    clampBox(g, PLAN_B - 4, 32, s0 - 1, PLAN_B + 1, 34, s1 + 1, P.graniteCap, MAT_ASHLAR);

    for (let k = s0 + 5; k <= s1 - 5; k += 6) {
      g.clearBox(k, 25, PLAN_D - 4, k + 2, 30, PLAN_D + 1);
      g.clearBox(k, 25, PLAN_C - 1, k + 2, 30, PLAN_C + 4);
      g.clearBox(PLAN_A - 1, 25, k, PLAN_A + 4, 30, k + 2);
      g.clearBox(PLAN_B - 4, 25, k, PLAN_B + 1, 30, k + 2);
    }
  }

  // Four corner stone plaza bollards with bronze cap finials
  for (const [bx, bz] of [[PLAN_A, PLAN_C], [PLAN_B - 4, PLAN_C], [PLAN_A, PLAN_D - 4], [PLAN_B - 4, PLAN_D - 4]]) {
    clampBox(g, bx - 1, 22, bz - 1, bx + 5, 37, bz + 5, P.graniteMidXY, MAT_ASHLAR);
    clampBox(g, bx - 2, 37, bz - 2, bx + 6, 39, bz + 6, P.graniteCap, MAT_ASHLAR);
    clampBox(g, bx + 1, 39, bz + 1, bx + 3, 42, bz + 3, P.bronzeMid, MAT_BRASS);
  }
}

function buildWellWindlassAndCivicFurnishings(g, P) {
  // 1. DRY CLOSED-SHELL OCTAGONAL GRANITE WELL SHAFT (ZERO STATIC WATER VOXELS!)
  for (let dx = -15; dx <= 15; dx += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const octOuter = Math.max(adx, adz) <= 14 && (adx + adz) <= 20;
      const octInner = Math.max(adx, adz) <= 8 && (adx + adz) <= 12;
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (octOuter && !octInner) {
        clampBox(g, gx, 4, gz, gx, 36, gz, P.graniteMidXY, MAT_ASHLAR);
        clampBox(g, gx, 36, gz, gx, 38, gz, P.graniteCap, MAT_ASHLAR);
      } else if (octInner) {
        // Watertight solid stone shaft bottom y = 0..5, strictly hollow empty dry shaft y = 6..42!
        clampBox(g, gx, 0, gz, gx, 5, gz, P.wellLining, MAT_STONE);
        g.clearBox(gx, 6, gz, gx, 42, gz);
      }
    }
  }
  // Stepped octagonal well base ring
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      if (Math.max(adx, adz) <= 16 && (adx + adz) <= 23 && !(Math.max(adx, adz) <= 8 && (adx + adz) <= 12)) {
        clampBox(g, MID_X + dx, 22, MID_Z + dz, MID_X + dx, 24, MID_Z + dz, P.graniteCap, MAT_ASHLAR);
      }
    }
  }

  // Carved oak windlass standards anchored solidly onto West & East well curb (holding separable kinetic drum!)
  for (const wx of [MID_X - 13, MID_X + 10]) {
    clampBox(g, wx, 37, MID_Z - 2, wx + 3, 59, MID_Z + 2, P.oakDark, MAT_TIMBER);
    clampBox(g, wx, 38, MID_Z - 3, wx + 3, 41, MID_Z + 3, P.ironDark, MAT_METAL);
    clampBox(g, wx - 1, 55, MID_Z - 2, wx + 4, 58, MID_Z + 2, P.bronzeMid, MAT_BRASS);
    clampBox(g, wx, 60, MID_Z - 2, wx + 3, 61, MID_Z + 2, P.oakLight, MAT_TIMBER);
  }
  // Suspended iron-hooped dry hollow oak bucket hanging below windlass (6-connected via chain to top cross-tie)
  clampBox(g, MID_X - 12, 60, MID_Z - 1, MID_X + 12, 61, MID_Z + 1, P.oakDark, MAT_TIMBER);
  clampBox(g, MID_X - 1, 44, MID_Z - 1, MID_X, 60, MID_Z, P.ironDark, MAT_METAL);
  clampBox(g, MID_X - 3, 43, MID_Z - 1, MID_X + 2, 44, MID_Z, P.ironDark, MAT_METAL);
  clampBox(g, MID_X - 3, 37, MID_Z - 3, MID_X + 2, 43, MID_Z + 2, P.oakMid, MAT_TIMBER);
  clampBox(g, MID_X - 3, 38, MID_Z - 3, MID_X + 2, 39, MID_Z + 2, P.ironDark, MAT_METAL);
  clampBox(g, MID_X - 3, 41, MID_Z - 3, MID_X + 2, 42, MID_Z + 2, P.ironDark, MAT_METAL);
  g.clearBox(MID_X - 2, 39, MID_Z - 2, MID_X + 1, 43, MID_Z + 1); // dry hollow bucket

  // 2. EAST DRY CLOSED-SHELL GRANITE HORSE-WATERING TROUGH (FIXED: g.clearBox!, ZERO static water!)
  clampBox(g, 105, 22, 58, 122, 33, 90, P.graniteMidZY, MAT_ASHLAR);
  clampBox(g, 104, 32, 57, 123, 33, 91, P.graniteCap, MAT_ASHLAR);
  // Watertight bottom y = 22..25, cleanly carved hollow dry basin y = 26..34
  g.clearBox(108, 26, 61, 119, 34, 87);
  clampBox(g, 108, 22, 61, 119, 25, 87, P.wellLining, MAT_STONE);
  // Carved granite spout pillar & bronze gargoyle spout feeding trough
  clampBox(g, 103, 22, MID_Z - 3, 107, 37, MID_Z + 3, P.graniteLight, MAT_ASHLAR);
  clampBox(g, 102, 37, MID_Z - 4, 108, 38, MID_Z + 4, P.graniteCap, MAT_ASHLAR);
  clampBox(g, 106, 33, MID_Z - 1, 110, 35, MID_Z + 1, P.bronzeBright, MAT_BRASS);

  // 3. West Carved Granite & Oak Resting Bench + NW Town Fire-Bucket Rack (4 slots)
  clampBox(g, 28, 23, 60, 34, 27, 64, P.graniteMidZY, MAT_ASHLAR);
  clampBox(g, 28, 23, 84, 34, 27, 88, P.graniteMidZY, MAT_ASHLAR);
  clampBox(g, 27, 28, 58, 35, 29, 90, P.oakMid, MAT_TIMBER);
  clampBox(g, 27, 30, 59, 29, 35, 89, P.oakDark, MAT_TIMBER);
  // NW Town Fire-Bucket Rack (x = 27..35, z = 38..54)
  clampBox(g, 28, 23, 38, 34, 38, 40, P.oakDark, MAT_TIMBER);
  clampBox(g, 28, 23, 52, 34, 38, 54, P.oakDark, MAT_TIMBER);
  clampBox(g, 29, 36, 38, 33, 38, 54, P.oakMid, MAT_TIMBER);
  for (const bz of [42, 47]) {
    clampBox(g, 29, 23, bz, 33, 28, bz + 3, P.oakLight, MAT_TIMBER);
    clampBox(g, 29, 25, bz, 33, 26, bz + 3, P.ironDark, MAT_METAL);
  }
}

function buildPavilionColumnsAndDoubleRoof(g, P, glassSpecs, clothSpecs) {
  const cols = [[34, 34], [110, 34], [34, 110], [110, 110]];
  for (const [cx, cz] of cols) {
    clampBox(g, cx - 3, 23, cz - 3, cx + 7, 33, cz + 7, P.graniteMidXY, MAT_ASHLAR);
    clampBox(g, cx - 2, 33, cz - 2, cx + 6, 35, cz + 6, P.graniteCap, MAT_ASHLAR);
    clampBox(g, cx, 35, cz, cx + 4, PLATE, cz + 4, P.oakDark, MAT_TIMBER);
    clampBox(g, cx + 1, 35, cz - 1, cx + 3, PLATE, cz + 5, P.oakMid, MAT_TIMBER);
    clampBox(g, cx - 1, 35, cz + 1, cx + 5, PLATE, cz + 3, P.oakMid, MAT_TIMBER);
    clampBox(g, cx - 1, 36, cz - 1, cx + 5, 38, cz + 5, P.bronzeDark, MAT_BRASS);
    clampBox(g, cx - 1, 60, cz - 1, cx + 5, 62, cz + 5, P.bronzeMid, MAT_BRASS);

    // 4-way stepped dougong knee corbels
    for (let k = 0; k < 10; k += 1) {
      const y = 64 + k;
      clampBox(g, cx - 1 - k, y, cz + 1, cx + 5 + k, y + 1, cz + 3, P.oakMid, MAT_TIMBER);
      clampBox(g, cx + 1, y, cz - 1 - k, cx + 3, y + 1, cz + 5 + k, P.oakMid, MAT_TIMBER);
    }
  }

  // ArchitecturalRelief stepped piers & four-sided carved portal spandrel arches
  for (const [face, plane] of [['front', PLAN_D], ['rear', PLAN_C], ['left', PLAN_A], ['right', PLAN_B]]) {
    const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
    steppedPier(wf, { center: 36, base: 20, spring: 36, half: 3, stone: P.graniteLight, trim: P.graniteCap });
    steppedPier(wf, { center: 112, base: 20, spring: 36, half: 3, stone: P.graniteLight, trim: P.graniteCap });
  }

  // Heavy perimeter tie-beams & bronze eaves frieze molding
  clampBox(g, 32, 71, 33, 116, PLATE, 39, P.oakDark, MAT_TIMBER);
  clampBox(g, 32, 71, 109, 116, PLATE, 115, P.oakDark, MAT_TIMBER);
  clampBox(g, 33, 71, 32, 39, PLATE, 116, P.oakDark, MAT_TIMBER);
  clampBox(g, 109, 71, 32, 115, PLATE, 116, P.oakDark, MAT_TIMBER);
  clampBox(g, 31, 74, 32, 117, 75, 116, P.bronzeMid, MAT_BRASS);
  g.clearBox(40, 70, 40, 108, 76, 108);

  // Central crossed pavilion beam & warm glowing central beacon lantern
  clampBox(g, 39, 73, MID_Z - 1, 109, 75, MID_Z + 1, P.oakMid, MAT_TIMBER);
  clampBox(g, MID_X - 1, 73, 39, MID_X + 1, 75, 109, P.oakMid, MAT_TIMBER);
  clampBox(g, MID_X, 68, MID_Z, MID_X, 74, MID_Z, P.ironDark, MAT_METAL);
  clampBox(g, MID_X - 2, 67, MID_Z - 2, MID_X + 2, 68, MID_Z + 2, P.bronzeBright, MAT_BRASS);
  clampBox(g, MID_X - 1, 64, MID_Z - 1, MID_X + 1, 66, MID_Z + 1, P.lampGlow, MAT_LAMP);
  clampBox(g, MID_X - 2, 63, MID_Z - 2, MID_X + 2, 63, MID_Z + 2, P.ironDark, MAT_METAL);

  for (const [face, plane] of [['front', 112], ['rear', 36], ['left', 36], ['right', 112]]) {
    const sf = semanticWallFrame(g, face, plane, MAT_TIMBER);
    archRing(sf, { center: MID_X, spring: 56, radius: 20, thickness: 3, depth: 3, stone: P.cedarTrim, joint: P.oakDark, key: P.bronzeBright });
  }

  // Lower Tier Sweeping Pyramidal Blue-Slate Roof (y = 75..102)
  const lowerSteps = 27;
  for (let s = 0; s <= lowerSteps; s += 1) {
    const t = s / lowerSteps;
    const inset = Math.round(t * t * 6 + t * 24);
    const y = 75 + s;
    const minC = 18 + inset;
    const maxC = 130 - inset;
    if (minC >= maxC - 4) break;
    const tileFn = (s % 2 === 0) ? P.slateA : P.slateB;
    clampBox(g, minC, y, minC, maxC, y + 1, minC + 3, tileFn, MAT_TILE);
    clampBox(g, minC, y, maxC - 3, maxC, y + 1, maxC, tileFn, MAT_TILE);
    clampBox(g, minC, y, minC, minC + 3, y + 1, maxC, tileFn, MAT_TILE);
    clampBox(g, maxC - 3, y, minC, maxC, y + 1, maxC, tileFn, MAT_TILE);

    for (const [hx, hz] of [[minC, minC], [maxC - 2, minC], [minC, maxC - 2], [maxC - 2, maxC - 2]]) {
      clampBox(g, hx, y + 1, hz, hx + 2, y + 2, hz + 2, P.bronzeMid, MAT_BRASS);
    }
  }

  // Upturned Bronze Eave Finial Corners & Exposed Rafter Tails
  for (const [ex, ez] of [[17, 17], [128, 17], [17, 128], [128, 128]]) {
    clampBox(g, ex, 76, ez, ex + 3, 79, ez + 3, P.bronzeBright, MAT_BRASS);
    clampBox(g, ex + 1, 79, ez + 1, ex + 2, 81, ez + 2, P.bronzeBright, MAT_BRASS);
  }
  for (let r = 26; r <= 122; r += 8) {
    clampBox(g, r, 73, 22, r + 1, 75, 34, P.oakDark, MAT_TIMBER);
    clampBox(g, r, 73, 114, r + 1, 75, 126, P.oakDark, MAT_TIMBER);
    clampBox(g, 22, 73, r, 34, 75, r + 1, P.oakDark, MAT_TIMBER);
    clampBox(g, 114, 73, r, 126, 75, r + 1, P.oakDark, MAT_TIMBER);
  }

  // Solid oak soffit tie-collar bridging lower roof crown to clerestory drum (y = 100..102)
  clampBox(g, 45, 100, 45, 103, 102, 103, P.oakDark, MAT_TIMBER);
  g.clearBox(50, 100, 50, 98, 102, 98);

  // Glazed Oak Clerestory Lantern Drum (y = 100..112, 4 recessed clear windows -> 0 occluded)
  clampBox(g, 46, 100, 46, 102, 113, 49, P.oakDark, MAT_TIMBER);
  clampBox(g, 46, 100, 99, 102, 113, 102, P.oakDark, MAT_TIMBER);
  clampBox(g, 46, 100, 46, 49, 113, 102, P.oakDark, MAT_TIMBER);
  clampBox(g, 99, 100, 46, 102, 113, 102, P.oakDark, MAT_TIMBER);
  // Solid upper eave soffit ring bridging clerestory drum (46..102) out to upper roof overhang (36..112) at y = 111..113
  clampBox(g, 36, 111, 36, 112, 113, 112, P.oakDark, MAT_TIMBER);
  g.clearBox(50, 101, 50, 98, 113, 98);
  // Clear drum interior thoroughly so glazing has zero backing occlusion
  g.clearBox(50, 101, 50, 98, 111, 98);
  for (const [face, plane, rotY] of [
    ['front', 102, 0],
    ['rear', 46, Math.PI],
    ['left', 46, -Math.PI * 0.5],
    ['right', 102, Math.PI * 0.5],
  ]) {
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    const p0 = side ? [plane + sign * -4, 103, MID_Z - 8] : [MID_X - 8, 103, plane + sign * -4];
    const p1 = side ? [plane + sign * 2, 109, MID_Z + 8] : [MID_X + 8, 109, plane + sign * 2];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );
    // Exterior mullion at d = 0
    const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
    wf(MID_X, 103, 0, MID_X, 109, 0, P.oakDark, MAT_TIMBER);
    // Glass pane at d = -2.0 inside cleared cavity (+0.5 center offset)
    const vx = side ? plane + 0.5 + sign * -2.0 : MID_X + 0.5;
    const vz = side ? MID_Z + 0.5 : plane + 0.5 + sign * -2.0;
    glassSpecs.push({
      pos: [vx, 106.5, vz],
      rot: [0, r4(rotY), 0],
      size: [r4(15 * VS), r4(6 * VS)],
      tint: 0xdcebf7,
      opacity: 0.36,
    });
  }

  // Upper Tier Sweeping Pyramidal Crown Roof (y = 112..137, 100% 6-connected to soffit ring & apex!)
  const upperSteps = 25;
  for (let s = 0; s <= upperSteps; s += 1) {
    const t = s / upperSteps;
    const inset = Math.round(t * 36);
    const y = 112 + s;
    const minC = 36 + inset;
    const maxC = 112 - inset;
    if (minC > maxC) break;
    const tileFn = (s % 2 === 0) ? P.slateA : P.slateB;
    if (maxC - minC <= 8) {
      clampBox(g, minC, y, minC, maxC, y + 1, maxC, P.slateRidge, MAT_TILE);
    } else {
      clampBox(g, minC, y, minC, maxC, y + 1, minC + 3, tileFn, MAT_TILE);
      clampBox(g, minC, y, maxC - 3, maxC, y + 1, maxC, tileFn, MAT_TILE);
      clampBox(g, minC, y, minC, minC + 3, y + 1, maxC, tileFn, MAT_TILE);
      clampBox(g, maxC - 3, y, minC, maxC, y + 1, maxC, tileFn, MAT_TILE);
      for (const [hx, hz] of [[minC, minC], [maxC - 1, minC], [minC, maxC - 1], [maxC - 1, maxC - 1]]) {
        clampBox(g, hx, y + 1, hz, hx + 1, y + 2, hz + 1, P.bronzeBright, MAT_BRASS);
      }
    }
  }

  // Sculpted Bronze Lotus Finial Pedestal (y = 136..143; separable kinetic weathervane mounts above!)
  clampBox(g, 70, 135, 70, 78, 139, 78, P.bronzeDark, MAT_BRASS);
  clampBox(g, 72, 139, 72, 76, 142, 76, P.bronzeBright, MAT_BRASS);
  clampBox(g, 73, 142, 73, 75, 143, 75, P.bronzeMid, MAT_BRASS);

  // Four Warm-Glow Hanging Corner Lanterns with 4-Vox Clear Chambers (16 zero-occlusion glassPanes!)
  for (const [lx, lz] of [[28, 28], [120, 28], [28, 120], [120, 120]]) {
    clampBox(g, lx, 69, lz, lx, 75, lz, P.ironDark, MAT_METAL); // suspension rod
    clampBox(g, lx - 2, 68, lz - 2, lx + 2, 69, lz + 2, P.bronzeMid, MAT_BRASS); // top cap
    clampBox(g, lx - 2, 62, lz - 2, lx + 2, 63, lz + 2, P.bronzeMid, MAT_BRASS); // base cap
    // 4-vox clear chamber y = 64..67 with 1x1 central emissive_lamp core -> 0.00 occlusion
    clampBox(g, lx, 64, lz, lx, 67, lz, P.lampGlow, MAT_LAMP);
    const cy = 66.0;
    const pw = r4(2.4 * VS);
    const ph = r4(2.6 * VS);
    glassSpecs.push({ pos: [lx + 0.5, cy, lz + 0.5 + 1.6], rot: [0, 0, 0], size: [pw, ph], tint: 0xffe6ad, opacity: 0.4 });
    glassSpecs.push({ pos: [lx + 0.5, cy, lz + 0.5 - 1.6], rot: [0, Math.PI, 0], size: [pw, ph], tint: 0xffe6ad, opacity: 0.4 });
    glassSpecs.push({ pos: [lx + 0.5 + 1.6, cy, lz + 0.5], rot: [0, r4(Math.PI * 0.5), 0], size: [pw, ph], tint: 0xffe6ad, opacity: 0.4 });
    glassSpecs.push({ pos: [lx + 0.5 - 1.6, cy, lz + 0.5], rot: [0, r4(-Math.PI * 0.5), 0], size: [pw, ph], tint: 0xffe6ad, opacity: 0.4 });
  }

  // 8 Open-Colonnade Civic Festival Pennants (`kind: 'bunting'`, 1x1x1 brass pin rings, 0.00 pin gap, 0/0/0 sanitizer!)
  const penW = r4(8 * VS); // 0.50m
  const penH = r4(18 * VS); // 1.125m
  const penHalfH = (penH * 0.5) / VS;
  const rodY = 72; // mounted on perimeter tie-beam face (y = 71..76), bottom at y = 54 (2.375m above plaza!)
  const mounts = [
    { face: 'front', plane: 115, u: 48, outD: 2, rotY: 0, tint: PAL.bannerAzure, phase: 0.2 },
    { face: 'front', plane: 115, u: 100, outD: 2, rotY: 0, tint: PAL.bannerGold, phase: 0.9 },
    { face: 'rear', plane: 33, u: 48, outD: 2, rotY: Math.PI, tint: PAL.bannerGold, phase: 1.5 },
    { face: 'rear', plane: 33, u: 100, outD: 2, rotY: Math.PI, tint: PAL.bannerAzure, phase: 2.1 },
    { face: 'left', plane: 33, u: 48, outD: 2, rotY: -Math.PI * 0.5, tint: PAL.bannerCrimson, phase: 0.5 },
    { face: 'left', plane: 33, u: 100, outD: 2, rotY: -Math.PI * 0.5, tint: PAL.bannerGold, phase: 1.3 },
    { face: 'right', plane: 115, u: 48, outD: 2, rotY: Math.PI * 0.5, tint: PAL.bannerGold, phase: 1.9 },
    { face: 'right', plane: 115, u: 100, outD: 2, rotY: Math.PI * 0.5, tint: PAL.bannerCrimson, phase: 2.6 },
  ];
  for (const m of mounts) {
    const wf = semanticWallFrame(g, m.face, m.plane, MAT_IRON);
    wf(m.u - 3, rodY, 0, m.u - 3, rodY + 1, m.outD, P.ironDark, MAT_IRON);
    wf(m.u + 3, rodY, 0, m.u + 3, rodY + 1, m.outD, P.ironDark, MAT_IRON);
    wf(m.u - 4, rodY, m.outD, m.u + 4, rodY + 1, m.outD, P.ironDark, MAT_IRON);
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(m.u + frac * 8);
      wf(cu, rodY, m.outD, cu, rodY, m.outD, P.bronzeBright, MAT_BRASS);
    }
    const side = m.face === 'left' || m.face === 'right';
    const sign = m.face === 'left' || m.face === 'rear' ? -1 : 1;
    const outerVox = m.plane + sign * m.outD;
    const pinOff = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
    clothSpecs.push({
      kind: 'bunting',
      pos: side ? [pinOff, rodY + 0.5 - penHalfH, m.u + 0.5] : [m.u + 0.5, rodY + 0.5 - penHalfH, pinOff],
      rotation: [0, r4(m.rotY), 0],
      size: [penW, penH],
      tint: m.tint,
      pin: 'top',
      amplitude: 0.05,
      phase: m.phase,
    });
  }
}

// Separable canonical-material kinetic subgrids
function buildWindlassDrumGrid(P) {
  // Spanning X across West & East well standards (x = 61..87 -> 27 vox)
  const sg = new VoxelCraftGrid(32, 10, 8, { voxelSizeMeters: VS });
  sg.box(0, 3, 3, 27, 4, 4, P.ironDark, MAT_METAL); // axle
  sg.box(3, 1, 2, 23, 6, 5, P.oakLight, MAT_TIMBER); // oak drum
  sg.box(9, 1, 1, 17, 6, 6, P.ropeTan, MAT_TIMBER); // coiled rope
  sg.box(3, 1, 1, 4, 6, 6, P.bronzeDark, MAT_BRASS); // flanges
  sg.box(22, 1, 1, 23, 6, 6, P.bronzeDark, MAT_BRASS);
  // Forged-iron crank & oak handle on East end
  sg.box(26, 3, 3, 27, 8, 4, P.ironDark, MAT_METAL);
  sg.box(27, 7, 3, 31, 8, 4, P.oakDark, MAT_TIMBER);
  return sg;
}

function buildWeathervaneSpireGrid(P) {
  const sg = new VoxelCraftGrid(17, 13, 13, { voxelSizeMeters: VS });
  sg.box(8, 0, 6, 8, 11, 6, P.bronzeMid, MAT_BRASS);
  sg.box(2, 6, 6, 14, 7, 6, P.bronzeBright, MAT_BRASS);
  sg.box(13, 5, 6, 16, 8, 6, P.bronzeBright, MAT_BRASS); // arrow tip
  sg.box(0, 5, 6, 3, 8, 6, P.bronzeDark, MAT_BRASS); // swallowtail
  sg.box(8, 6, 1, 8, 7, 11, P.bronzeDark, MAT_BRASS); // N-S cross bar
  sg.box(8, 11, 6, 8, 12, 6, P.bronzeBright, MAT_BRASS);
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
    topWorldY: r4((offset[1] + subOcc.maxY + 1 - GRADE) * VS),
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlazaPlinthAndSteps(g, P);
  buildWellWindlassAndCivicFurnishings(g, P);
  buildPavilionColumnsAndDoubleRoof(g, P, glassSpecs, clothSpecs);

  g.pruneFloatingVoxels({ policy: 'ground' });
  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([lx(gs.pos[0]), ly(gs.pos[1]), lz(gs.pos[2])]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
        opacity: gs.opacity,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        kind: cs.kind,
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze([...cs.rotation]),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: r4(GRADE * VS),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Single-shift root buffers & bounds by ORIGIN_Y
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) pos[i] += ORIGIN_Y;
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }

  // Attach 2 separable canonical-material kinetic child groups
  const kWindlass = buildKineticSubmesh(WINDLASS_NODE, buildWindlassDrumGrid(P), [MID_X - 13, 53, MID_Z - 3], [MID_X + 0.5, 56.5, MID_Z + 0.5], occ, lodLevel, effectiveCtx);
  const kVane = buildKineticSubmesh(VANE_NODE, buildWeathervaneSpireGrid(P), [MID_X - 8, 143, MID_Z - 6], [MID_X + 0.5, 143, MID_Z + 0.5], occ, lodLevel, effectiveCtx);

  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(Math.max(h.bounds.max.y + ORIGIN_Y, kVane.topWorldY)), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  h.object3D.children.push(kWindlass.node, kVane.node);
  h.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of this.children || []) {
      if (ch?.name === name) return ch;
    }
    return null;
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: kWindlass.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: kVane.pivotWorld }),
  ]);

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = resolvedKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.0625, 9.5625, 8.0625], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0.375, 3], yaw: 0, sizeM: [2.125, 3, 0.5], options: ['pavilion_stair_entry'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.375, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'well_pavilion_ambulatory', floorId: 0, kind: 'pavilion', x: 0, z: 0, hx: 3, hz: 3, floorY: 0.375, ceiling: 3.375 }],
      connectors: [],
      targets: [{ id: 'pavilion_target', kind: 'room', at: [0, 0.375, 1.5] }],
      parts: [{ id: 'entry_door', roomId: 'well_pavilion_ambulatory' }, { id: 'finish_trim', roomId: 'well_pavilion_ambulatory' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'well_pavilion_ambulatory', floorId: 0, kind: 'pavilion', x: 0, z: 0, hx: 2.875, hz: 3, floorY: 0.375, ceiling: 3.375 }],
      connectors: [],
      targets: [{ id: 'pavilion_target', kind: 'room', at: [0.25, 0.375, 0] }],
      parts: [{ id: 'entry_door', roomId: 'well_pavilion_ambulatory' }, { id: 'finish_trim', roomId: 'well_pavilion_ambulatory' }],
    },
    { id: 'pavilion_stair_entry', kind: 'door', frame: 'timber_arch', sizeM: [2.125, 3, 0.5] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});
