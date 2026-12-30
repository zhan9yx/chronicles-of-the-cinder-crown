/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/la31_ca_bld_geothermal_malt_brewhouse.js
 * Unified Single Gold Version (Batch L2-Arch #40) — Copperanvil Geothermal Landmark:
 * `c3_ca_bld_geothermal_malt_brewhouse`
 * (地热麦芽酿酒坊 / Copperanvil Geothermal Copper-Kettle Malt Brewhouse).
 *
 * Craft & Engineering Guarantees (`0.0625m` Single-Gold Standard):
 *  1. Zero `matte_voxel` (100% canonical semantic materials: `stone`, `ashlar`, `timber`,
 *     `endgrain`, `tile`, `thatch`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Deep slope-ready basalt foundation (`GRADE = 16`, `ORIGIN_Y = -1.0m`), orthogonal
 *     `xy`/`zy`/`xz` basalt & granite masonry, stepped dwarven stone gables with warm stone
 *     coping, verdigris slate pitched roof with copper steam-vent ridge monitor, colossal East
 *     riveted red-copper mash kettle with brass hoops & overhead steam headers, rear geothermal
 *     steam-condenser manifold, and West oak cask loading bay & arched service portal.
 *  3. Walkable 2-story interior with dry-carved copper-rimmed basalt malt-wort cooling trough
 *     (`fluidContainers` + `fluidSources`, strictly ZERO static water voxels, `solid floor >= 3 vox`,
 *     `rim walls >= 3 vox`), oak barrel cellar, continuous 1F->2F oak stair clearing all windows,
 *     2F barley malt drying bins, and NE geothermal kiln hearth with TRUE UNOBSTRUCTED hollow
 *     vertical chimney flue (`y = 23..154`).
 *  4. Zero occluded glass across all 16 recessed leaded amber windows (`plane + 0.5 + sign * -3.0`),
 *     zero floating / declipped / shifted cloth (4 Copperanvil crimson & charcoal banners on solid
 *     stepped piers with `d = +5` crossbars, `1x1x1` brass pin rings at `t = -0.4, 0, +0.4`,
 *     all `tint` RGB `<= 0xf0`), 3 separable canonical-material kinetic submeshes strictly within
 *     `_LA28_KINETIC_MODES` (`brewhouse_cooling_fan_wheel`, `brewhouse_steam_gauge_needle`,
 *     `brewhouse_vent_cowl_spinner`), reconciled socket union, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c3_ca_bld_geothermal_malt_brewhouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid basalt foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const FAN_NODE = 'brewhouse_cooling_fan_wheel';
const GAUGE_NODE = 'brewhouse_steam_gauge_needle';
const COWL_NODE = 'brewhouse_vent_cowl_spinner';

const DIM_X = 168;
const DIM_Y = 164;
const DIM_Z = 148;

const PLAN_A = 18;
const PLAN_B = 138;
const PLAN_C = 20;
const PLAN_D = 124;
const MID_X = 78;
const MID_Z = 72;

const FLOOR_1_Y = 18; // +0.125m brewhouse flagstone floor
const FLOOR_2_Y = 66; // +3.125m 2F malt-kilning loft deck
const PLATE = 108; // +5.750m stone eaves cornice plate

// Unobstructed northeast geothermal malt-kiln hearth & vertical chimney flue
const KILN_FLUE = Object.freeze({ x0: 115, x1: 119, z0: 27, z1: 31, topY: 150 });

// Dry-carved copper-rimmed basalt malt-wort cooling trough (x=26..44, z=82..112, floor y=19..21, rim y=28)
const TROUGH = Object.freeze({
  x0: 26,
  x1: 44,
  z0: 82,
  z1: 112,
  floorY: 21, // solid floor y = 19..21 (3 vox)
  rimY: 28,
});

// Occupied envelope reference: X = 6..162 (157 vox, cx = 84.5), Z = 8..140 (133 vox, cz = 74.5)
const REF_CX = 84.5;
const REF_CZ = 74.5;
const r4 = (n) => +n.toFixed(4);
const toX = (gx) => r4((gx - REF_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - REF_CZ) * VS);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = r4((FLOOR_2_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - FLOOR_2_Y) * VS);

const PAL = Object.freeze({
  slateDark: 0x353a45,
  basaltDeep: 0x3f4450,
  basaltMid: 0x4b505c,
  basaltAshlar: 0x5c626f,
  graniteMid: 0x7c756c,
  warmStone: 0x968979,
  oakDark: 0x563624,
  oakPlank: 0x8d5b38,
  walnut: 0x42281b,
  copperBurnished: 0xb86236,
  copperRed: 0xa8552e,
  copperDark: 0x7d3d22,
  verdigrisSlate: 0x3c786a,
  verdigrisDark: 0x2c5a4f,
  brass: 0xd8a13e,
  ironForged: 0x2f333d,
  barleyMalt: 0xc8923b,
  kilnEmber: 0xff8c2b,
  lanternWarm: 0xffb84d,
  bannerCrimson: 0x8c2d29,
  bannerCharcoal: 0x3a3f4b,
  glassAmberTint: 0xebd096,
});

// Dry-carved copper-rimmed basalt malt-wort cooling trough (ZERO static water voxels)
const WORT_COOLING_BASIN = Object.freeze({
  id: 'brewhouse_malt_wort_cooling_trough',
  kind: 'copper_malt_cooling_trough',
  dryCarved: true,
  floorY: toY(TROUGH.floorY),
  rimY: toY(TROUGH.rimY),
  waterLevelY: toY(TROUGH.rimY - 2),
  inlet: Object.freeze({ x: toX(35), y: toY(TROUGH.rimY + 2), z: toZ(TROUGH.z0 + 2) }),
  outlet: Object.freeze({ x: toX(35), y: toY(TROUGH.floorY + 1), z: toZ(TROUGH.z1 - 2) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(TROUGH.x0 + 3), y: toY(TROUGH.floorY), z: toZ(TROUGH.z0 + 3) }),
    max: Object.freeze({ x: toX(TROUGH.x1 - 3), y: toY(TROUGH.rimY), z: toZ(TROUGH.z1 - 3) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brewhouse_malt_wort_cooling_trough',
    kind: 'copper_malt_cooling_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 974,
    spillRimY: toY(TROUGH.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'brewhouse_malt_wort_cooling_trough_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toX((TROUGH.x0 + TROUGH.x1 + 1) * 0.5),
          y: toY(TROUGH.rimY),
          z: toZ((TROUGH.z0 + TROUGH.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'brewhouse_malt_wort_cooling_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toX(35),
          y: toY(TROUGH.rimY + 3),
          z: toZ(TROUGH.z0 + 2),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'brewhouse_wort_spout_inlet',
    kind: 'spout_inlet',
    containerId: 'brewhouse_malt_wort_cooling_trough',
    flowRateLs: 1.2,
    localPos: Object.freeze({
      x: toX(35),
      y: toY(TROUGH.rimY + 3),
      z: toZ(TROUGH.z0 + 2),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.125,
  }),
]);

// Kinetic pivots (strictly using _LA28_KINETIC_MODES whitelist: rotate / oscillate!)
const FAN_PIVOT_GX = MID_X + 0.5;
const FAN_PIVOT_GY = 123;
const FAN_PIVOT_GZ = PLAN_D + 3;

const GAUGE_PIVOT_GX = 106;
const GAUGE_PIVOT_GY = 46;
const GAUGE_PIVOT_GZ = PLAN_D + 6;

const COWL_PIVOT_GX = 148.5;
const COWL_PIVOT_GY = 106;
const COWL_PIVOT_GZ = 69.5;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: FAN_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(FAN_PIVOT_GX), toY(FAN_PIVOT_GY), toZ(FAN_PIVOT_GZ)]),
    speed: 1.4,
  }),
  Object.freeze({
    node: GAUGE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(GAUGE_PIVOT_GX), toY(GAUGE_PIVOT_GY), toZ(GAUGE_PIVOT_GZ)]),
    amplitude: 0.45,
    speed: 0.9,
  }),
  Object.freeze({
    node: COWL_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(COWL_PIVOT_GX), toY(COWL_PIVOT_GY), toZ(COWL_PIVOT_GZ)]),
    speed: 0.65,
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (opts.kind) rec.kind = opts.kind;
  if (opts.part) rec.part = opts.part;
  if (opts.facingDeg !== undefined) rec.facingDeg = opts.facingDeg;
  return Object.freeze(rec);
}

// Reconciled p3b + la31 interaction sockets with strict AtomicSpec part <-> control symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_south_brewhouse_portal', [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 14)], [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 2)], [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 12)], { kind: 'portal', facingDeg: 180 }),
  makeSocket('sock_cooling_fan_switch', [toX(MID_X), FLOOR2_M, toZ(PLAN_D - 18)], [toX(MID_X), FLOOR2_M, toZ(PLAN_D - 10)], [toX(MID_X), FLOOR2_M, toZ(PLAN_D - 18)], { kind: 'control', part: FAN_NODE, facingDeg: 0 }),
  makeSocket('sock_steam_gauge_valve', [toX(GAUGE_PIVOT_GX), FLOOR1_M, toZ(PLAN_D + 16)], [toX(GAUGE_PIVOT_GX), FLOOR1_M, toZ(PLAN_D + 7)], [toX(GAUGE_PIVOT_GX), FLOOR1_M, toZ(PLAN_D + 16)], { kind: 'control', part: GAUGE_NODE, facingDeg: 180 }),
  makeSocket('sock_kettle_vent_lever', [toX(PLAN_B - 18), FLOOR2_M, toZ(MID_Z)], [toX(PLAN_B - 10), FLOOR2_M, toZ(MID_Z)], [toX(PLAN_B - 18), FLOOR2_M, toZ(MID_Z)], { kind: 'control', part: COWL_NODE, facingDeg: 90 }),
  makeSocket('sock_mash_brewing_station', [toX(MID_X + 16), FLOOR1_M, toZ(MID_Z)], [toX(MID_X + 24), FLOOR1_M, toZ(MID_Z)], [toX(MID_X + 16), FLOOR1_M, toZ(MID_Z)], { kind: 'station', facingDeg: 90 }),
  makeSocket('sock_wort_cooling_trough', [toX(TROUGH.x1 + 8), FLOOR1_M, toZ(97)], [toX(TROUGH.x1), toY(TROUGH.rimY), toZ(97)], [toX(TROUGH.x1 + 10), FLOOR1_M, toZ(97)], { kind: 'water', facingDeg: 270 }),
]);

export const furnishingMeta = Object.freeze({
  category: 'geothermal_malt_brewhouse',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'brewhouse_cooling_fan_control',
      kind: 'control',
      node: FAN_NODE,
      socket: 'sock_cooling_fan_switch',
      at: Object.freeze([toX(FAN_PIVOT_GX), toY(FAN_PIVOT_GY), toZ(FAN_PIVOT_GZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_steam_gauge_control',
      kind: 'control',
      node: GAUGE_NODE,
      socket: 'sock_steam_gauge_valve',
      at: Object.freeze([toX(GAUGE_PIVOT_GX), toY(GAUGE_PIVOT_GY), toZ(GAUGE_PIVOT_GZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_vent_cowl_control',
      kind: 'control',
      node: COWL_NODE,
      socket: 'sock_kettle_vent_lever',
      at: Object.freeze([toX(COWL_PIVOT_GX), toY(COWL_PIVOT_GY), toZ(COWL_PIVOT_GZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_south_portal_door',
      kind: 'door',
      socket: 'sock_south_brewhouse_portal',
      at: Object.freeze([toX(MID_X), toY(FLOOR_1_Y + 18), toZ(PLAN_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_malt_brewing_station',
      kind: 'station',
      domain: 'brewing',
      socket: 'sock_mash_brewing_station',
      at: Object.freeze([toX(MID_X + 24), toY(FLOOR_1_Y + 10), toZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_wort_trough_water',
      kind: 'water',
      socket: 'sock_wort_cooling_trough',
      at: Object.freeze([toX((TROUGH.x0 + TROUGH.x1) * 0.5), toY(TROUGH.rimY - 2), toZ(97)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.8125,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'copperanvil_stepped_gable_porch', planeCoordM: 4.1563, normal: Object.freeze([0, 0, 1]), spanM: 9.8125, flushFace: false, cornerType: 'granite_stepped_buttress' }),
    Object.freeze({ side: 'rear', kind: 'geothermal_condenser_chimney_rear', planeCoordM: -4.1563, normal: Object.freeze([0, 0, -1]), spanM: 9.8125, flushFace: false, cornerType: 'granite_stepped_buttress' }),
    Object.freeze({ side: 'left', kind: 'west_cask_loading_bay', planeCoordM: -4.9063, normal: Object.freeze([-1, 0, 0]), spanM: 8.3125, flushFace: false, cornerType: 'granite_stepped_buttress' }),
    Object.freeze({ side: 'right', kind: 'east_copper_mash_kettle_wing', planeCoordM: 4.9063, normal: Object.freeze([1, 0, 0]), spanM: 8.3125, flushFace: false, cornerType: 'granite_stepped_buttress' }),
  ]),
  entranceSockets: Object.freeze(['sock_south_brewhouse_portal']),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.9063, -4.1563]),
    Object.freeze([4.9063, -4.1563]),
    Object.freeze([4.9063, 4.1563]),
    Object.freeze([-4.9063, 4.1563]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, paletteHex: PAL.slateDark }),
    Object.freeze({ zone: 'walls', materialKey: MAT_STONE, paletteHex: PAL.basaltMid }),
    Object.freeze({ zone: 'kettle', materialKey: MAT_FORGED, paletteHex: PAL.copperRed }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, paletteHex: PAL.verdigrisSlate }),
  ]),
  fixtureSockets: Object.freeze([
    'sock_cooling_fan_switch',
    'sock_steam_gauge_valve',
    'sock_kettle_vent_lever',
    'sock_mash_brewing_station',
    'sock_wort_cooling_trough',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  name: '地热麦芽酿酒坊',
  nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
  polityId: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  frontageSpec,
});

const HEARTH_RECORD = Object.freeze({
  id: 'geothermal_malt_kiln_hearth',
  roomId: 'brewhouse_mash_hall',
  hearthCenter: Object.freeze({ x: toX(117), y: toY(24), z: toZ(29) }),
  flueUnobstructed: true,
  throughFlue: true,
  chimneyOutletY: toY(KILN_FLUE.topY),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地热麦芽酿酒坊',
  nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
  buildingRole: 'geothermal_malt_brewhouse',
  polityId: 'commonwealth_copperanvil',
  tier: 3,
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([157, 161, 133]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 38 / 16,
  waterBasin: WORT_COOLING_BASIN,
  fluidContainers,
  fluidSources,
  facilities: Object.freeze({ hearths: Object.freeze([HEARTH_RECORD]) }),
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  stories: 2,
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([WORT_COOLING_BASIN]),
  fluidContainers,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
    }),
    Object.freeze({
      id: 'west_cask_loading_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: r4(20 * VS),
      clearHeightM: r4(32 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_oak_kiln_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(33), y: FLOOR1_M, z: toZ(76) }),
      end: Object.freeze({ x: toX(33), y: FLOOR2_M, z: toZ(48) }),
      widthM: r4(12 * VS),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'geothermal_kiln_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(117), y: toY(24), z: toZ(29) }),
    outlet: Object.freeze({ x: toX(117), y: toY(KILN_FLUE.topY), z: toZ(29) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(KILN_FLUE.x0), y: toY(22), z: toZ(KILN_FLUE.z0) }),
      max: Object.freeze({ x: toX(KILN_FLUE.x1), y: toY(KILN_FLUE.topY), z: toZ(KILN_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'brewhouse_mash_hall',
      name: '一层地热糖化酿酒大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(132), y: FLOOR2_M, z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'malt_kilning_loft',
      name: '二层黑麦烘麦阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(132), y: toY(PLATE), z: toZ(118) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'oak_barrel_cellar_rack', role: 'barrel_rack', x: toX(68), y: FLOOR1_M, z: toZ(40) }),
    Object.freeze({ id: 'geothermal_kiln_hearth', role: 'hearth', x: toX(117), y: FLOOR1_M, z: toZ(35) }),
    Object.freeze({ id: 'malt_drying_grain_bins', role: 'malt_kiln', x: toX(88), y: FLOOR2_M, z: toZ(66) }),
  ]),
});

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const basaltXYA = orthoPaint('ashlar', PAL.basaltMid, 'xy', 2, 2);
  const basaltXYB = orthoPaint('ashlar', shadeColorHex(PAL.basaltMid, 0.90), 'xy', 2, 2);
  const basaltZYA = orthoPaint('ashlar', PAL.basaltMid, 'zy', 2, 2);
  const basaltZYB = orthoPaint('ashlar', shadeColorHex(PAL.basaltMid, 0.90), 'zy', 2, 2);
  const slateRoofA = orthoPaint('tile', PAL.verdigrisSlate, 'xz', 2, 2);
  const slateRoofB = orthoPaint('tile', PAL.verdigrisDark, 'xz', 2, 2);
  return {
    slateDarkXY: orthoPaint('ashlar', PAL.slateDark, 'xy', 2, 2),
    basaltXY: (x, y, z) => (Math.floor(y / 8) % 3 === 0 ? basaltXYB(x, y, z) : basaltXYA(x, y, z)),
    basaltZY: (x, y, z) => (Math.floor(y / 8) % 3 === 0 ? basaltZYB(x, y, z) : basaltZYA(x, y, z)),
    basaltXZ: orthoPaint('ashlar', PAL.basaltMid, 'xz', 2, 2),
    graniteXY: orthoPaint('ashlar', PAL.graniteMid, 'xy', 2, 2),
    graniteZY: orthoPaint('ashlar', PAL.graniteMid, 'zy', 2, 2),
    warmStoneXY: orthoPaint('ashlar', PAL.warmStone, 'xy', 2, 2),
    oakDark: orthoPaint('timber', PAL.oakDark, 'xy', 2, 2),
    oakPlank: orthoPaint('timber', PAL.oakPlank, 'xz', 2, 2),
    oakPlankXY: orthoPaint('timber', PAL.oakPlank, 'xy', 2, 2),
    walnut: orthoPaint('timber', PAL.walnut, 'xy', 2, 2),
    endgrain: paint('endgrain', PAL.oakDark),
    copperRed: orthoPaint('metal', PAL.copperRed, 'zy', 2, 2),
    copperBurn: orthoPaint('metal', PAL.copperBurnished, 'xy', 2, 2),
    copperDark: orthoPaint('metal', PAL.copperDark, 'xy', 2, 2),
    brass: orthoPaint('metal', PAL.brass, 'xy', 2, 2),
    iron: orthoPaint('metal', PAL.ironForged, 'xy', 2, 2),
    verdigrisRoof: (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? slateRoofA(x, y, z) : slateRoofB(x, y, z)),
    barleyMalt: orthoPaint('thatch', PAL.barleyMalt, 'xz', 2, 2),
  };
}

function setBox(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_STONE) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, col, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_STONE) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Recessed zero-occlusion dwarven leaded window: surround first, full cavity clear, mullion at d=-1..0, glass at d=-3.0, warm glow at d=-5
function addBrewWindow(g, face, plane, u0, u1, y0, y1, P, glassSpecs) {
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // 1. Stone jambs, projecting stone hood & brass sill FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y1 + 2, 1, P.warmStoneXY, MAT_ASHLAR);
  stamp(u0 - 3, y1 + 1, 1, u1 + 3, y1 + 3, 4, P.warmStoneXY, MAT_ASHLAR);
  stamp(u0 - 3, y0 - 3, 1, u1 + 3, y0 - 1, 4, P.brass, MAT_BRASS);

  // 2. Carve deep unobstructed aperture AFTER surround
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior walnut/iron cross-mullion at d = -1..0 & subtle warm lamp backing at d = -5
  const um = (u0 + u1) >> 1;
  const ym = (y0 + y1) >> 1;
  stamp(um, y0, -1, um, y1, 0, P.iron, MAT_IRON);
  stamp(u0, ym, -1, u1, ym, 0, P.iron, MAT_IRON);
  stamp(u0 + 1, y0 + 1, -5, u1 - 1, y1 - 1, -5, PAL.lanternWarm, MAT_LAMP);

  // 4. Translucent glass pane cleanly in open air at plane + 0.5 + sign * -3.0
  const gx = side ? plane + 0.5 + sign * -3.0 : (u0 + u1 + 1) * 0.5;
  const gz = side ? (u0 + u1 + 1) * 0.5 : plane + 0.5 + sign * -3.0;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  glassSpecs.push({
    gx,
    gy: (y0 + y1 + 1) * 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r4((u1 - u0) * VS), r4((y1 - y0) * VS)],
    tint: PAL.glassAmberTint,
    opacity: 0.44,
  });
}

// Separable canonical-material kinetic submeshes
function buildCoolingFanSubGrid(P) {
  const sg = new VoxelCraftGrid(24, 24, 4, { voxelSizeMeters: VS });
  const c = 11.5;
  for (let y = 0; y < 24; y += 1) {
    for (let x = 0; x < 24; x += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      if (r <= 3.2) {
        setBox(sg, x, y, 0, x, y, 3, P.brass, MAT_BRASS);
      } else if (r <= 11.2 && (Math.abs(dx) <= 2.0 || Math.abs(dy) <= 2.0)) {
        setBox(sg, x, y, 1, x, y, 2, P.copperBurn, MAT_FORGED);
      } else if (r >= 9.5 && r <= 11.2) {
        setBox(sg, x, y, 1, x, y, 2, P.iron, MAT_IRON);
      }
    }
  }
  return sg;
}

function buildSteamGaugeNeedleSubGrid(P) {
  const sg = new VoxelCraftGrid(9, 9, 2, { voxelSizeMeters: VS });
  setBox(sg, 3, 3, 0, 5, 5, 1, P.brass, MAT_BRASS);
  for (let i = 0; i < 4; i += 1) {
    setBox(sg, 4 + i, 4 + i, 0, 5 + i, 4 + i, 1, P.iron, MAT_IRON);
  }
  return sg;
}

function buildVentCowlSubGrid(P) {
  const sg = new VoxelCraftGrid(11, 10, 11, { voxelSizeMeters: VS });
  setBox(sg, 2, 0, 2, 8, 2, 8, P.brass, MAT_BRASS);
  setBox(sg, 0, 3, 0, 10, 6, 10, P.copperBurn, MAT_FORGED);
  clearBox(sg, 2, 3, 2, 8, 5, 8);
  setBox(sg, 4, 0, 4, 6, 8, 6, P.iron, MAT_IRON);
  setBox(sg, 3, 7, 3, 7, 9, 7, P.brass, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, ox, oy, oz, pivotGX, pivotGY, pivotGZ, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, [ox, oy, oz]);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VS),
    r4((pivotGY - GRADE) * VS),
    r4((pivotGZ - rootOcc.cz) * VS),
  ];
  const shiftX = (ox + subOcc.cx - pivotGX) * VS;
  const shiftY = (oy + subOcc.minY - pivotGY) * VS;
  const shiftZ = (oz + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + shiftX;
      pos[i + 1] = b.positions[i + 1] + shiftY;
      pos[i + 2] = b.positions[i + 2] + shiftZ;
    }
    return { ...b, positions: pos };
  });
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(targetName) {
    if (!targetName) return null;
    if (this.name === targetName) return this;
    for (const ch of this.children || []) {
      if (ch?.name === targetName) return ch;
    }
    return null;
  };
  return pivotWorld;
}

function shiftRootBuffersY(handle, deltaY) {
  for (let bi = 0; bi < (handle.object3D?.buffers?.length || 0); bi += 1) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf?.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf?.bounds?.min && buf?.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + deltaY);
      buf.bounds.max.y = r4(buf.bounds.max.y + deltaY);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y + deltaY);
    handle.bounds.max.y = r4(handle.bounds.max.y + deltaY);
  }
  if (handle.object3D?.bounds && handle.object3D.bounds !== handle.bounds) {
    handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y + deltaY);
    handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y + deltaY);
  }
  if (handle.object3D) handle.object3D.bounds = handle.bounds;
  handle.groundOffsetY = 0;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.8125, 10.0625, 8.3125], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, FLOOR1_M, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [1.75, FLOOR1_M, 0], yaw: 0, sizeM: [1.0, STORY1_H, 3.5], options: ['brewhouse_loft_stair'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'brewhouse_mash_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.375, hz: 2.875, floorY: FLOOR1_M, ceiling: STORY1_H },
        { roomId: 'malt_kilning_loft', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 3.375, hz: 2.875, floorY: FLOOR2_M, ceiling: STORY2_H },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'brewhouse_mash_hall', to: 'malt_kilning_loft' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [0, FLOOR1_M, 0] },
        { id: 'loft_focus', kind: 'room', at: [0, FLOOR2_M, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'brewhouse_mash_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'brewhouse_loft_stair', kind: 'stair', widthM: 0.875, points: [[0, 0, 1.125], [0, STORY1_H, -1.125]] },
  ],
};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();

  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // 1. Deep Solid Basalt & Granite Bedrock Foundation (`y = 0..18`, `minY = -1.0m`)
  setBox(g, 6, 0, 8, DIM_X - 6, 11, DIM_Z - 8, P.slateDarkXY, MAT_STONE);
  setBox(g, 6, 12, 8, DIM_X - 6, 15, DIM_Z - 8, P.basaltXY, MAT_STONE);
  setBox(g, 8, 16, 10, DIM_X - 8, 17, DIM_Z - 10, P.graniteXY, MAT_ASHLAR);
  setBox(g, 10, 18, 12, DIM_X - 10, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 3) + (z >> 3)) & 1) === 0 ? P.basaltXZ(x, y, z) : P.slateDarkXY(x, y, z), MAT_ASHLAR);

  // 2. Two-Story Heavy Basalt Masonry Perimeter Walls (`y = 18..PLATE`)
  setBox(g, PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, P.basaltXY, MAT_STONE);
  setBox(g, PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, P.basaltXY, MAT_STONE);
  setBox(g, PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, P.basaltZY, MAT_STONE);
  setBox(g, PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, P.basaltZY, MAT_STONE);

  // Granite plinth dado, riveted copper geothermal belt band & warm stone cornice
  setBox(g, PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, P.graniteXY, MAT_ASHLAR);
  setBox(g, PLAN_A - 2, 63, PLAN_C - 2, PLAN_B + 2, 66, PLAN_D + 2, P.copperBurn, MAT_FORGED);
  setBox(g, PLAN_A - 3, 102, PLAN_C - 3, PLAN_B + 3, 108, PLAN_D + 3, P.warmStoneXY, MAT_ASHLAR);

  // Hollow out 1F mash hall & 2F malt-kilning loft
  clearBox(g, PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` dwarven granite buttresses
  for (const cx of [23, 50, 106, 133]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 102, half: 4, stone: P.graniteXY, trim: P.iron });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 102, half: 4, stone: P.graniteXY, trim: P.iron });
  }
  for (const cz of [26, 72, 118]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 102, half: 4, stone: P.graniteZY, trim: P.iron });
    steppedPier(frames.right, { center: cz, base: 18, spring: 102, half: 4, stone: P.graniteZY, trim: P.iron });
  }

  // Front Porch Piers, Arched Portal, Copper Canopy & Brewhouse Crest (`MID_X = 78`)
  for (const [px0, px1] of [[58, 63], [93, 98]]) {
    setBox(g, px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 8, P.graniteXY, MAT_ASHLAR);
    setBox(g, px0, 31, PLAN_D, px1, 96, PLAN_D + 6, P.basaltXY, MAT_STONE);
    setBox(g, px0 - 1, 62, PLAN_D, px1 + 1, 66, PLAN_D + 7, P.copperBurn, MAT_FORGED);
    setBox(g, px0 - 1, 96, PLAN_D, px1 + 1, 102, PLAN_D + 7, P.warmStoneXY, MAT_ASHLAR);
  }
  // Porch canopy kept strictly inside x = 56..100 so piers at x = 50 and x = 106 stay 100% clear for banners
  setBox(g, 56, 58, PLAN_D + 1, 100, 62, PLAN_D + 8, P.oakDark, MAT_TIMBER);
  setBox(g, 56, 63, PLAN_D + 1, 100, 66, PLAN_D + 9, P.verdigrisRoof, MAT_TILE);
  setBox(g, 71, 70, PLAN_D + 1, 85, 92, PLAN_D + 4, P.warmStoneXY, MAT_ASHLAR);
  setBox(g, 74, 74, PLAN_D + 4, 82, 88, PLAN_D + 5, P.copperBurn, MAT_FORGED);
  setBox(g, 76, 77, PLAN_D + 5, 80, 84, PLAN_D + 6, P.brass, MAT_BRASS);
  clearBox(g, MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 56, PLAN_D + 8);
  setBox(g, MID_X - 16, 18, PLAN_D + 1, MID_X + 16, 18, PLAN_D + 6, P.warmStoneXY, MAT_ASHLAR);
  setBox(g, MID_X - 15, 19, PLAN_D - 2, MID_X - 14, 48, PLAN_D + 1, P.oakDark, MAT_TIMBER);
  setBox(g, MID_X + 14, 19, PLAN_D - 2, MID_X + 15, 48, PLAN_D + 1, P.oakDark, MAT_TIMBER);
  archRing(frames.front, {
    center: MID_X,
    spring: 42,
    radius: 13,
    thickness: 4,
    depth: 6,
    stone: P.warmStoneXY,
    joint: P.slateDarkXY,
    key: P.brass,
  });

  // Glowing South Porch Steam Pressure Gauge Housing on pier x = 106 (needle is separable kinetic child!)
  setBox(g, GAUGE_PIVOT_GX - 4, GAUGE_PIVOT_GY - 4, PLAN_D + 3, GAUGE_PIVOT_GX + 4, GAUGE_PIVOT_GY + 4, PLAN_D + 5, P.iron, MAT_IRON);
  setBox(g, GAUGE_PIVOT_GX - 3, GAUGE_PIVOT_GY - 3, PLAN_D + 5, GAUGE_PIVOT_GX + 3, GAUGE_PIVOT_GY + 3, PLAN_D + 5, PAL.lanternWarm, MAT_LAMP);

  // East Wing Colossal Riveted Red-Copper Mash Kettle & Geothermal Steam Pipes (`x = 138..158`)
  setBox(g, 138, 18, 46, 158, 36, 92, P.basaltZY, MAT_STONE);
  clearBox(g, 151, 20, 62, 159, 31, 76);
  setBox(g, 152, 20, 64, 156, 25, 74, PAL.kilnEmber, MAT_LAMP);
  setBox(g, 138, 36, 45, 159, 39, 93, P.graniteZY, MAT_ASHLAR);
  setBox(g, 140, 40, 48, 156, 78, 90, P.copperRed, MAT_FORGED);
  for (const hy of [46, 60, 74]) {
    setBox(g, 139, hy, 47, 157, hy + 2, 91, P.brass, MAT_BRASS);
  }
  setBox(g, 142, 79, 52, 154, 86, 86, P.copperBurn, MAT_FORGED);
  setBox(g, 144, 87, 58, 152, 93, 80, P.copperDark, MAT_FORGED);
  setBox(g, 136, 88, 66, 150, 94, 72, P.copperBurn, MAT_FORGED);
  setBox(g, 146, 94, 66, 150, 105, 72, P.brass, MAT_BRASS);

  // Rear Geothermal Steam-Condenser Manifold & Stepped Kiln Chimney Breast (`z = PLAN_C`)
  setBox(g, 108, 18, PLAN_C - 7, 126, 30, PLAN_C + 1, P.graniteXY, MAT_ASHLAR);
  setBox(g, 110, 31, PLAN_C - 5, 124, 108, PLAN_C + 1, P.basaltXY, MAT_STONE);
  setBox(g, 109, 62, PLAN_C - 6, 125, 66, PLAN_C + 1, P.copperBurn, MAT_FORGED);
  setBox(g, 63, 18, PLAN_C - 6, 93, 30, PLAN_C, P.graniteXY, MAT_ASHLAR);
  setBox(g, 65, 31, PLAN_C - 4, 91, 98, PLAN_C, P.basaltXY, MAT_STONE);
  for (const px of [70, 78, 86]) {
    setBox(g, px - 1, 28, PLAN_C - 6, px + 1, 96, PLAN_C - 4, P.copperBurn, MAT_FORGED);
  }
  setBox(g, 64, 61, PLAN_C - 7, 92, 66, PLAN_C - 3, P.brass, MAT_BRASS);
  setBox(g, 64, 92, PLAN_C - 7, 92, 98, PLAN_C - 3, P.warmStoneXY, MAT_ASHLAR);

  // West Oak Cask Loading Bay, Stacked Ale Barrels & Arched Service Portal (`x = 8..18, z = 54..90`)
  setBox(g, 8, 18, 54, 18, 21, 90, P.graniteZY, MAT_ASHLAR);
  for (const bz of [59, 85]) {
    setBox(g, 10, 22, bz - 4, 16, 31, bz + 4, P.oakPlankXY, MAT_TIMBER);
    setBox(g, 10, 24, bz - 4, 16, 25, bz + 4, P.iron, MAT_IRON);
    setBox(g, 10, 29, bz - 4, 16, 30, bz + 4, P.iron, MAT_IRON);
  }
  setBox(g, 8, 56, 54, 18, 58, 90, P.oakDark, MAT_TIMBER);
  setBox(g, 8, 59, 53, 18, 62, 91, P.verdigrisRoof, MAT_TILE);
  setBox(g, 9, 18, 55, 11, 56, 57, P.oakDark, MAT_TIMBER);
  setBox(g, 9, 18, 87, 11, 56, 89, P.oakDark, MAT_TIMBER);
  // West cask loading portal (clear z = 63..81, y = 19..49)
  clearBox(g, PLAN_A - 2, 19, MID_Z - 9, PLAN_A + 6, 49, MID_Z + 9);
  archRing(frames.left, {
    center: MID_Z,
    spring: 40,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: P.warmStoneXY,
    joint: P.slateDarkXY,
    key: P.copperBurn,
  });

  // Stone Eaves Corbels along all 4 facades (`y = 94..102`)
  for (let cx = 26; cx <= 130; cx += 10) {
    setBox(g, cx - 2, 94, PLAN_D + 1, cx + 2, 102, PLAN_D + 5, P.warmStoneXY, MAT_ASHLAR);
    setBox(g, cx - 2, 94, PLAN_C - 5, cx + 2, 102, PLAN_C - 1, P.warmStoneXY, MAT_ASHLAR);
  }
  for (let cz = 34; cz <= 110; cz += 12) {
    setBox(g, PLAN_A - 5, 94, cz - 2, PLAN_A - 1, 102, cz + 2, P.warmStoneXY, MAT_ASHLAR);
    setBox(g, PLAN_B + 1, 94, cz - 2, PLAN_B + 5, 102, cz + 2, P.warmStoneXY, MAT_ASHLAR);
  }

  // 3. Walkable 1F Mash Hall, Dry-Carved Wort Cooling Trough, Oak Stair & 2F Kilning Loft
  // Dry-carved copper-rimmed basalt malt-wort cooling trough (ZERO static water voxels!)
  setBox(g, TROUGH.x0, 19, TROUGH.z0, TROUGH.x1, TROUGH.rimY - 1, TROUGH.z1, P.basaltZY, MAT_STONE);
  setBox(g, TROUGH.x0, TROUGH.rimY - 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, P.copperBurn, MAT_FORGED);
  clearBox(g, TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 2, TROUGH.z1 - 3);
  setBox(g, TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, P.slateDarkXY, MAT_STONE);
  // Copper wort-feed spout above trough inlet
  setBox(g, 34, TROUGH.rimY + 1, TROUGH.z0 - 1, 36, TROUGH.rimY + 4, TROUGH.z0 + 3, P.brass, MAT_BRASS);

  // 1F Mash Brewing Station & Interior Oak Aging Barrel Row
  setBox(g, MID_X + 18, 19, MID_Z - 9, MID_X + 30, 29, MID_Z + 9, P.oakDark, MAT_TIMBER);
  setBox(g, MID_X + 19, 30, MID_Z - 8, MID_X + 29, 32, MID_Z + 8, P.copperBurn, MAT_FORGED);
  for (const bx of [58, 70, 82]) {
    setBox(g, bx - 4, 19, 32, bx + 4, 29, 44, P.oakPlankXY, MAT_TIMBER);
    setBox(g, bx - 4, 22, 32, bx + 4, 23, 44, P.iron, MAT_IRON);
  }

  // 2F Malt-Kilning Oak Loft Floor (`FLOOR_2_Y = 66`) & Barley Malt Drying Bins
  setBox(g, 24, FLOOR_2_Y - 1, 26, 132, FLOOR_2_Y + 1, 118, P.oakPlank, MAT_TIMBER);
  setBox(g, 74, FLOOR_2_Y + 2, 54, 102, FLOOR_2_Y + 10, 78, P.oakDark, MAT_TIMBER);
  setBox(g, 76, FLOOR_2_Y + 4, 56, 100, FLOOR_2_Y + 9, 76, P.barleyMalt, MAT_THATCH);
  // Solid oak staircase rising from 1F (`z = 76`) to 2F (`z = 48`) inset safely at x = 28..39 (clear of West windows!)
  for (let step = 0; step < 15; step += 1) {
    const sy = 19 + step * 3;
    const sz = 76 - step * 2;
    setBox(g, 28, 19, sz - 1, 39, sy + 2, sz + 1, P.oakDark, MAT_TIMBER);
    setBox(g, 28, sy + 2, sz - 1, 39, sy + 2, sz + 1, P.oakPlank, MAT_TIMBER);
  }
  clearBox(g, 28, FLOOR_2_Y - 1, 44, 40, FLOOR_2_Y + 24, 62);

  // Northeast Geothermal Malt-Kiln Hearth & True Unobstructed Chimney
  setBox(g, 111, 18, 23, 123, KILN_FLUE.topY, 35, P.basaltXY, MAT_STONE);
  setBox(g, 110, KILN_FLUE.topY - 2, 22, 124, KILN_FLUE.topY, 36, P.copperBurn, MAT_FORGED);
  clearBox(g, 114, 20, 29, 120, 32, 37);
  setBox(g, 115, 20, 27, 119, 22, 31, PAL.kilnEmber, MAT_LAMP);

  // 4. Sixteen Recessed Zero-Occlusion Amber Leaded Windows
  // Front (4)
  addBrewWindow(g, 'front', PLAN_D, 32, 42, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'front', PLAN_D, 114, 124, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'front', PLAN_D, 32, 42, 72, 90, P, glassSpecs);
  addBrewWindow(g, 'front', PLAN_D, 114, 124, 72, 90, P, glassSpecs);
  // Rear (4)
  addBrewWindow(g, 'rear', PLAN_C, 32, 42, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'rear', PLAN_C, 96, 104, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'rear', PLAN_C, 32, 42, 72, 90, P, glassSpecs);
  addBrewWindow(g, 'rear', PLAN_C, 96, 104, 72, 90, P, glassSpecs);
  // Left (4)
  addBrewWindow(g, 'left', PLAN_A, 34, 44, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'left', PLAN_A, 98, 108, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'left', PLAN_A, 34, 44, 72, 90, P, glassSpecs);
  addBrewWindow(g, 'left', PLAN_A, 98, 108, 72, 90, P, glassSpecs);
  // Right (4 — flanking East Mash Kettle Wing)
  addBrewWindow(g, 'right', PLAN_B, 32, 40, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'right', PLAN_B, 100, 110, 34, 52, P, glassSpecs);
  addBrewWindow(g, 'right', PLAN_B, 32, 40, 72, 90, P, glassSpecs);
  addBrewWindow(g, 'right', PLAN_B, 100, 110, 72, 90, P, glassSpecs);

  // Exterior copper lantern sconces flanking South portal
  if (!isLod1) {
    for (const lx of [60, 96]) {
      setBox(g, lx - 1, 46, PLAN_D + 6, lx + 1, 52, PLAN_D + 8, P.iron, MAT_IRON);
      setBox(g, lx, 48, PLAN_D + 7, lx, 50, PLAN_D + 8, PAL.lanternWarm, MAT_LAMP);
    }
  }

  // 5. Four Copperanvil Brewery Banners on Wide Solid Stepped Piers (`d = +5`, 1x1x1 brass pin rings, `0.00` gap, `declipped: 0`)
  const banW = 0.5; // 8 vox (<= pierWidth 9 vox)
  const banH = 1.25; // 20 vox (y = 70..90, strictly above 2F belt y=66 & west canopy y=62, below corbels y=94!)
  const rodY = 90;
  const mountBanner = (face, plane, uCenter, tint, phase) => {
    const side = face === 'left' || face === 'right';
    const dir = face === 'left' || face === 'rear' ? -1 : 1;
    const wf = semanticWallFrame(g, face, plane, MAT_IRON);
    // Iron bracket arms + crossbar at d = +5 (proud of steppedPier depth d = +4!)
    wf(uCenter - 1, rodY, 0, uCenter + 1, rodY + 1, 5, P.iron, MAT_IRON);
    wf(uCenter - 4, rodY, 5, uCenter + 4, rodY + 1, 5, P.iron, MAT_IRON);
    // 1x1x1 contrasting brass pin rings at t = -0.4, 0, +0.4 on outerVox = plane + dir * 5
    const outerVox = plane + dir * 5;
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(uCenter + frac * 8);
      if (side) g.set(outerVox, rodY, cu, PAL.brass, MAT_BRASS);
      else g.set(cu, rodY, outerVox, PAL.brass, MAT_BRASS);
    }
    const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
    const gx = side ? outerVox + 0.5 + dir * 0.22 : uCenter + 0.5;
    const gz = side ? uCenter + 0.5 : outerVox + 0.5 + dir * 0.22;
    clothSpecs.push({
      gx,
      gy: rodY - (banH * 0.5) / VS,
      gz,
      rot: [0, r4(rotY), 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.065,
      phase,
    });
  };
  mountBanner('front', PLAN_D, 50, PAL.bannerCrimson, 0.0);
  mountBanner('front', PLAN_D, 106, PAL.bannerCharcoal, 1.3);
  mountBanner('rear', PLAN_C, 50, PAL.bannerCrimson, 2.4);
  mountBanner('left', PLAN_A, 72, PAL.bannerCharcoal, 3.6);

  // 6. Stepped Dwarven Stone Gables, Verdigris Slate Roof, Copper Ridge Vent & Final Flue Carve
  const halfSpan = Math.floor((PLAN_B - PLAN_A) * 0.5); // 60
  const roofH = 38;
  for (let step = 0; step < roofH; step += 1) {
    const y = PLATE + step;
    const inset = Math.floor((step * (halfSpan - 8)) / roofH);
    const x0 = PLAN_A - 2 + inset;
    const x1 = PLAN_B + 2 - inset;
    if (x1 <= x0 + 2) break;
    setBox(g, x0, y, PLAN_C - 2, x1, y, PLAN_D + 2, P.verdigrisRoof, MAT_TILE);
    const qStep = Math.floor(step / 6) * 6;
    const gInset = Math.floor((qStep * (halfSpan - 8)) / roofH);
    const gx0 = PLAN_A + gInset;
    const gx1 = PLAN_B - gInset;
    setBox(g, gx0, y, PLAN_C, gx1, y, PLAN_C + 4, P.basaltXY, MAT_STONE);
    setBox(g, gx0, y, PLAN_D - 4, gx1, y, PLAN_D, P.basaltXY, MAT_STONE);
    if (step % 6 === 5) {
      setBox(g, gx0 - 1, y, PLAN_C - 1, gx1 + 1, y + 1, PLAN_C + 5, P.warmStoneXY, MAT_ASHLAR);
      setBox(g, gx0 - 1, y, PLAN_D - 5, gx1 + 1, y + 1, PLAN_D + 1, P.warmStoneXY, MAT_ASHLAR);
    }
  }
  // Copper arch ring on South stepped gable framing separable cooling exhaust fan
  archRing(frames.front, {
    center: MID_X,
    spring: FAN_PIVOT_GY,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P.copperBurn,
    joint: P.iron,
    key: P.brass,
  });
  setBox(g, MID_X - 2, FAN_PIVOT_GY - 2, PLAN_D - 1, MID_X + 2, FAN_PIVOT_GY + 2, PLAN_D + 2, P.iron, MAT_IRON);

  // Copper steam-vent ridge monitor (`y = 144..160`)
  setBox(g, MID_X - 6, 144, PLAN_C + 18, MID_X + 6, 150, PLAN_D - 18, P.copperBurn, MAT_FORGED);
  setBox(g, MID_X - 8, 151, PLAN_C + 16, MID_X + 8, 153, PLAN_D - 16, P.brass, MAT_BRASS);
  setBox(g, MID_X - 4, 154, PLAN_C + 20, MID_X + 4, 155, PLAN_D - 20, P.copperDark, MAT_FORGED);
  setBox(g, MID_X - 1, 156, PLAN_C + 22, MID_X + 1, 160, PLAN_C + 24, P.brass, MAT_BRASS);
  setBox(g, MID_X - 1, 156, PLAN_D - 24, MID_X + 1, 160, PLAN_D - 22, P.brass, MAT_BRASS);

  // Re-assert NE geothermal kiln chimney stack cleanly above roof
  setBox(g, 111, 102, 23, 123, KILN_FLUE.topY, 35, P.basaltXY, MAT_STONE);
  setBox(g, 110, KILN_FLUE.topY - 2, 22, 124, KILN_FLUE.topY, 36, P.copperBurn, MAT_FORGED);

  // FINAL PASS: Re-clear kiln flue, South & West portals, and dry trough interior
  clearBox(g, KILN_FLUE.x0, 23, KILN_FLUE.z0, KILN_FLUE.x1, KILN_FLUE.topY + 4, KILN_FLUE.z1);
  clearBox(g, MID_X - 13, 19, PLAN_D - 6, MID_X + 13, 55, PLAN_D + 8);
  clearBox(g, PLAN_A - 2, 19, MID_Z - 9, PLAN_A + 6, 49, MID_Z + 9);
  clearBox(g, TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 2, TROUGH.z1 - 3);

  // Post-sculpt occupied bounds for exact 0.0000m alignment
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
        opacity: p.opacity,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: cp.phase,
      }),
    ),
  );

  // Single root inspectGrid capture BEFORE finish(), then omit inspectGrid from finish()!
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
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
    fluidContainers,
    fluidSources,
  });

  shiftRootBuffersY(h, ORIGIN_Y);

  // Attach 3 separable canonical-material kinetic submeshes with exact integer voxel offsets
  const pFan = attachKineticChild(
    h,
    FAN_NODE,
    buildCoolingFanSubGrid(P),
    MID_X - 11,
    FAN_PIVOT_GY - 12,
    PLAN_D + 1,
    FAN_PIVOT_GX,
    FAN_PIVOT_GY,
    FAN_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const pGauge = attachKineticChild(
    h,
    GAUGE_NODE,
    buildSteamGaugeNeedleSubGrid(P),
    GAUGE_PIVOT_GX - 4,
    GAUGE_PIVOT_GY - 4,
    PLAN_D + 5,
    GAUGE_PIVOT_GX,
    GAUGE_PIVOT_GY,
    GAUGE_PIVOT_GZ,
    occ,
    effectiveCtx,
  );
  const pCowl = attachKineticChild(
    h,
    COWL_NODE,
    buildVentCowlSubGrid(P),
    143,
    105,
    64,
    COWL_PIVOT_GX,
    COWL_PIVOT_GY,
    COWL_PIVOT_GZ,
    occ,
    effectiveCtx,
  );

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(pFan) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(pGauge) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze(pCowl) }),
  ]);

  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = builtKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([FLOOR1_M, FLOOR2_M]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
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
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
