/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3b_c4_cw_prem_chronometer_lens_tinker_shop.js
 * Phase 3B / U1A08 Variant B Sculpted Cultural Premises Module:
 * `c4_cw_prem_chronometer_lens_tinker_shop` - 精密钟表透镜修配铺
 * (Chronometer and Crystal Lens Tinker Shop).
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  1. Preserves continuous walnut-and-brass 1F -> 2F staircase (`levels_disconnected = 0`),
 *     unobstructed arched South shop portal, protruding copper-framed bay chronometer
 *     showcase, curved verdigris-copper barrel-mansard roof, East optical lens-grinding
 *     conservatory with dry-carved cooling trough, and West soldering stove hollow flue.
 *  2. Adds `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) portal voussoir
 *     arch, four-sided stepped brick/quoin/copper pilasters, corbelled brick chimney crown,
 *     window sills & copper mullions, and eave brackets at 6.25cm resolution.
 *  3. Preserves both movable child submeshes (`tinker_signboard_gear`,
 *     `tinker_grinding_turntable`) and all top-level lazy static exports.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_cw_prem_chronometer_lens_tinker_shop';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm (1/16m) horology brick & brasswork craft
const GRID_W = 218; // 13.625m width (136 * 1.6)
const GRID_H = 183; // 11.4375m height (114 * 1.6)
const GRID_D = 196; // 12.25m depth (122 * 1.6)

const GRADE = 0; // 0.00m charcoal stone plinth slab
const FLOOR2 = sc(36); // 58 -> 3.625m 2F lens-grinding loft deck
const EAVES = sc(72); // 115 -> 7.1875m eaves / barrel-mansard springline
const RIDGE = sc(98); // 157 -> 9.8125m curved verdigris-copper roof ridge
const CHIM_TOP = sc(108); // 173 -> 10.8125m West soldering stove chimney cap

const MID = sc(68); // 109
const MID_Z = sc(61); // 98

// Main 2-Story Horology Shop
const SH_X0 = sc(20); // 32
const SH_X1 = sc(96); // 154
const SH_Z0 = sc(24); // 38
const SH_Z1 = sc(100); // 160
const SHCX = sc(58); // 93

// East Optical Lens-Grinding Conservatory
const EC_X0 = sc(94); // 150
const EC_X1 = sc(122); // 195
const EC_Z0 = sc(36); // 58
const EC_Z1 = sc(92); // 147

// Primary South Shop Portal
const DOOR_CX = sc(73); // 117
const DOOR_W = 36; // 2.25m clear width
const DOOR_H = sc(28); // 45 -> 2.8125m clear height

// West Interior Walnut-and-Brass Staircase (1F -> 2F)
const STAIR_X0 = sc(24); // 38
const STAIR_X1 = sc(39); // 62
const STAIR_Z_START = sc(88); // 141 -> 58 steps: z=141 (y=1) -> z=84 (y=58)

// West Soldering Stove & Continuous Hollow-Flue Chimney
const CHIM_X0 = sc(10); // 16
const CHIM_X1 = sc(21); // 34
const CHIM_Z0 = sc(56); // 90
const CHIM_Z1 = sc(68); // 109
const FLUE_X0 = sc(13); // 21
const FLUE_X1 = sc(17); // 27
const FLUE_Z0 = sc(60); // 96
const FLUE_Z1 = sc(64); // 102

// Dry-Carved Stone & Brass Lens-Grinding Cooling Trough
const TROUGH_X0 = sc(104); // 166
const TROUGH_X1 = sc(116); // 186
const TROUGH_Z0 = sc(70); // 112
const TROUGH_Z1 = sc(86); // 138
const TROUGH_FLOOR_Y = 3;
const TROUGH_RIM_Y = 11;

// Movable child submesh keys
const SIGN_GEAR_KEY = 'tinker_signboard_gear';
const TURNTABLE_KEY = 'tinker_grinding_turntable';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

function qPaint(fn) {
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'lens_grinding_cooling_trough',
  kind: 'optical_grinding_cooling_basin',
  dryCarved: true,
  floorY: toLocalY(TROUGH_FLOOR_Y),
  rimY: toLocalY(TROUGH_RIM_Y),
  waterLevelY: toLocalY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toLocalX(TROUGH_X0 + 2),
    maxX: toLocalX(TROUGH_X1 - 2),
    minY: toLocalY(TROUGH_FLOOR_Y),
    maxY: toLocalY(TROUGH_RIM_Y),
    minZ: toLocalZ(TROUGH_Z0 + 2),
    maxZ: toLocalZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toLocalX(TROUGH_X0 + 2),
    y: toLocalY(TROUGH_RIM_Y + 3),
    z: toLocalZ(sc(78)),
    source: 'copper_drip_coolant_cock',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 2),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(sc(78)),
    target: 'conservatory_slurry_drain',
  }),
});

const SOLDER_HEARTH_SPEC = Object.freeze({
  id: 'tinker_soldering_hearth',
  roomId: 'horology_ground_shop',
  kind: 'cast_iron_soldering_stove',
  firebox: Object.freeze({
    x: toLocalX(sc(21)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(62)),
    minX: toLocalX(CHIM_X0 + 3),
    maxX: toLocalX(sc(25)),
    minY: toLocalY(2),
    maxY: toLocalY(sc(14)),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 - 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(sc(8)),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '精密钟表透镜修配铺',
  nameEn: 'Chronometer and Crystal Lens Tinker Shop',
  buildingRole: 'clockwork_tinker_shop',
  factionId: 'clockwork_grand_orrery_foundry',
  lore: '发条大太阳仪铸造厂街区核心的精密修表与水晶磨镜工坊，红砖黄铜边框立面配凸窗陈列黄铜时计，铜绿弯顶下设二层镜片研磨工坊，悬挑黄铜齿轮招牌随风运转，东翼玻璃花房专设磨镜转盘与冷却石槽。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 3.5625]),
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  footprintMeters: Object.freeze({ width: 10.2, depth: 7.6 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    deepStone: 0x484850,
    quoinStone: 0x686070,
    brickRed: 0x884838,
    brickLight: 0x9c5544,
    plasterWarm: 0xd8c8b8,
    plasterLight: 0xe2d4c6,
    walnut: 0x684830,
    darkTimber: 0x483020,
    verdigrisCopper: 0x45736a,
    verdigrisDark: 0x345952,
    slateDark: 0x485058,
    redCopper: 0xb86838,
    agedBrass: 0xd0a048,
    goldBrass: 0xebbf54,
    darkIron: 0x383840,
    bannerTeal: 0x2e4e64,
    bannerBurgundy: 0x7d2c36,
    emberGlow: 0xff7a2b,
    lampGlow: 0xffd87a,
  }),
});

export const facadePlan = Object.freeze({
  style: 'orrery_foundry_brick_brass_verdigris_horology_shop',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'protruding_copper_framed_bay_chronometer_showcase_window',
        'arched_brick_and_brass_shop_portal_with_warm_streetlamps',
        'movable_cantilevered_brass_chronometer_gear_signboard',
        'curved_verdigris_copper_mansard_roof_with_copper_ribs',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'red_brick_1f_and_warm_plaster_2f_with_brass_belt_courses',
        'recessed_leaded_horology_workshop_windows',
        'curved_verdigris_copper_roof_and_skylight_framing',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'external_brick_and_iron_soldering_chimney_with_hollow_flue',
        'stone_quoins_and_half_timbered_2f_gable',
        'bracketed_burgundy_guild_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'sloped_glass_optical_lens_grinding_conservatory',
        'copper_mullioned_conservatory_windows_and_brick_knee_wall',
        'bracketed_teal_horology_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'chronometer_lens_tinker_shop',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([3.625, 3.5625]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([SOLDER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: SH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: SH_X0,
    b: SH_X1,
    c: SH_Z0,
    d: SH_Z1,
    mid: DOOR_CX,
    grade: GRADE,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 3.4,
        rooms: Object.freeze(['horology_ground_shop', 'east_optical_conservatory']),
      }),
      Object.freeze({
        level: 1,
        elevationM: toLocalY(FLOOR2),
        clearHeightM: 3.5,
        rooms: Object.freeze(['upper_lens_grinding_atelier']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(DOOR_CX),
      floorY: 0,
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(STAIR_Z_START - FLOOR2 + 1),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: toLocalY(FLOOR2),
      clearWidthM: +((STAIR_X1 - STAIR_X0 + 1) * VS).toFixed(4),
      headroomM: 3.1,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'horology_ground_shop',
      name: '一楼钟表陈列与修配柜台厅',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(SH_X0 + 4),
        maxX: toLocalX(SH_X1 - 4),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(SH_Z0 + 4),
        maxZ: toLocalZ(SH_Z1 - 4),
      }),
      features: Object.freeze([
        'walnut_and_brass_chronometer_counter',
        'south_bay_showcase_window_display',
        'west_cast_iron_soldering_stove',
        'west_walnut_brass_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'east_optical_conservatory',
      name: '东翼水晶透镜研磨玻璃花房',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(EC_X0 + 3),
        maxX: toLocalX(EC_X1 - 4),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(EC_Z0 + 4),
        maxZ: toLocalZ(EC_Z1 - 4),
      }),
      features: Object.freeze([
        'movable_brass_optical_grinding_turntable',
        'dry_carved_lens_grinding_cooling_trough',
      ]),
    }),
    Object.freeze({
      id: 'upper_lens_grinding_atelier',
      name: '二楼精密镜片研磨与校时工坊',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(SH_X0 + 4),
        maxX: toLocalX(SH_X1 - 4),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(SH_Z0 + 4),
        maxZ: toLocalZ(SH_Z1 - 4),
      }),
      features: Object.freeze([
        'precision_lens_polishing_workbench',
        'horology_calibration_wall_clock',
        'warm_brass_tinker_task_lamp',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_GEAR_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(DOOR_CX), toLocalY(sc(43)), toLocalZ(SH_Z1 + sc(5))]),
    speed: 0.65,
    amplitude: 3.1416,
    phase: 0.0,
    description: '南立面悬挑黄铜齿轮与时钟招牌转盘',
  }),
  Object.freeze({
    node: TURNTABLE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(108)), toLocalY(sc(12)), toLocalZ(sc(54))]),
    speed: 1.35,
    amplitude: 3.1416,
    phase: 0.4,
    description: '东翼光学玻璃房黄铜磨镜转盘',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'leasable_horology_tinker_shop',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_shop_portal',
      label: '南立面拱形钟表铺主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(SH_Z1 + sc(8)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 1.2, z: toLocalZ(SH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(SH_Z1 - sc(8)) }) }),
    }),
    Object.freeze({
      id: 'sock_horology_repair_counter',
      label: '一楼精密钟表修配柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: 0, z: toLocalZ(sc(68)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: 1.0, z: toLocalZ(sc(60)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: 0, z: toLocalZ(sc(70)) }) }),
    }),
    Object.freeze({
      id: 'sock_lens_workbench_2f',
      label: '二楼镜片研磨与校时工作台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: toLocalY(FLOOR2), z: toLocalZ(sc(58)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: toLocalY(FLOOR2 + sc(10)), z: toLocalZ(sc(50)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(72)), y: toLocalY(FLOOR2), z: toLocalZ(sc(60)) }) }),
    }),
    Object.freeze({
      id: 'sock_signboard_gear_control',
      label: '招牌黄铜齿轮发条开关',
      part: SIGN_GEAR_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(FLOOR2), z: toLocalZ(SH_Z1 - sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(sc(43)), z: toLocalZ(SH_Z1 + sc(5)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(FLOOR2), z: toLocalZ(SH_Z1 - sc(9)) }) }),
    }),
    Object.freeze({
      id: 'sock_grinding_turntable_control',
      label: '东翼光学磨镜转盘操控杆',
      part: TURNTABLE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(101)), y: 0, z: toLocalZ(sc(54)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(108)), y: toLocalY(sc(12)), z: toLocalZ(sc(54)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(99)), y: 0, z: toLocalZ(sc(54)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tinker_shop_portal',
      kind: 'door',
      socket: 'sock_south_shop_portal',
      at: Object.freeze([toLocalX(DOOR_CX), 1.2, toLocalZ(SH_Z1)]),
    }),
    Object.freeze({
      id: 'counter_chronometer_trade',
      kind: 'counter',
      socket: 'sock_horology_repair_counter',
      at: Object.freeze([toLocalX(sc(66)), 1.0, toLocalZ(sc(60))]),
    }),
    Object.freeze({
      id: 'station_lens_grinding_bench',
      kind: 'station',
      domain: 'clockwork',
      socket: 'sock_lens_workbench_2f',
      at: Object.freeze([toLocalX(sc(72)), toLocalY(FLOOR2 + sc(10)), toLocalZ(sc(50))]),
    }),
    Object.freeze({
      id: 'control_signboard_gear',
      kind: 'control',
      node: SIGN_GEAR_KEY,
      socket: 'sock_signboard_gear_control',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(sc(43)), toLocalZ(SH_Z1 + sc(5))]),
    }),
    Object.freeze({
      id: 'control_grinding_turntable',
      kind: 'control',
      node: TURNTABLE_KEY,
      socket: 'sock_grinding_turntable_control',
      at: Object.freeze([toLocalX(sc(108)), toLocalY(sc(12)), toLocalZ(sc(54))]),
    }),
  ]),
});

function addLamp(g, lx, ly, lz, ironFn, brassFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 3, lz - 1, lx + 1, ly + 6, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 7, lz - 1, lx + 1, ly + 8, lz + 1, brassFn, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (quantized for large slabs/roofs, full-res for sculpted masonry & trim)
  const rawDeepStone = paint('ashlar', P.deepStone, { grain: 0.08, mortar: 0.06 });
  const rawQuoinStone = paint('ashlar', P.quoinStone, { grain: 0.06, mortar: 0.05 });
  const rawBrick = paint('ashlar', P.brickRed, { grain: 0.07, mortar: 0.06 });
  const rawBrickLt = paint('ashlar', P.brickLight, { grain: 0.06, mortar: 0.05 });
  const rawPlaster = paint('plaster', P.plasterWarm, { grain: 0.04 });
  const rawWalnut = paint('timber', P.walnut, { grain: 0.08 });
  const rawDarkTimber = paint('timber', P.darkTimber, { grain: 0.07 });
  const rawVerdCopper = paint('tile', P.verdigrisCopper, { grain: 0.06, mortar: 0.04 });
  const rawVerdDark = paint('tile', P.verdigrisDark, { grain: 0.05, mortar: 0.04 });
  const redCopper = paint('metal', P.redCopper, { grain: 0.05 });
  const agedBrass = paint('metal', P.agedBrass, { grain: 0.05 });
  const goldBrass = paint('metal', P.goldBrass, { grain: 0.03 });
  const iron = paint('metal', P.darkIron, { grain: 0.04 });

  const deepStone = qPaint(rawDeepStone);
  const quoinStone = qPaint(rawQuoinStone);
  const brick = qPaint(rawBrick);
  const brickLt = qPaint(rawBrickLt);
  const plaster = qPaint(rawPlaster);
  const walnut = qPaint(rawWalnut);
  const darkTimber = qPaint(rawDarkTimber);
  const verdCopper = qPaint(rawVerdCopper);
  const verdDark = qPaint(rawVerdDark);

  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lampGlow = (x, y, z) => shadeColorHex(P.lampGlow, (((x + y + z) % 3) - 1) * 0.03);

  // =========================================================================
  // 1. CHARCOAL STONE FOUNDATION SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(SH_X0 - 3, GRADE, SH_Z0 - 3, SH_X1 + 3, GRADE, SH_Z1 + 12, deepStone, 'ashlar');
  g.box(EC_X0, GRADE, EC_Z0 - 3, EC_X1 + 3, GRADE, EC_Z1 + 3, deepStone, 'ashlar');
  g.box(CHIM_X0 - 2, GRADE, CHIM_Z0 - 2, CHIM_X1 + 2, GRADE, CHIM_Z1 + 2, deepStone, 'ashlar');

  // =========================================================================
  // 2. MAIN 2-STORY HOROLOGY SHOP SHELL (Red Brick 1F + Warm Plaster 2F)
  // =========================================================================
  g.box(SH_X0, 1, SH_Z0, SH_X1, 10, SH_Z1, deepStone, 'ashlar');
  g.box(SH_X0, 11, SH_Z0, SH_X1, FLOOR2, SH_Z1, brick, 'ashlar');
  g.box(SH_X0, FLOOR2 + 1, SH_Z0, SH_X1, EAVES, SH_Z1, plaster, 'plaster');
  g.clearBox(SH_X0 + 4, 1, SH_Z0 + 4, SH_X1 - 4, EAVES - 1, SH_Z1 - 4);

  // ArchitecturalRelief stepped corner piers & pilasters across all 4 facades
  const southWall = wallFrame(g, 'front', SH_Z1);
  const northWall = wallFrame(g, 'rear', SH_Z0);
  const westWall = wallFrame(g, 'left', SH_X0);

  for (const px of [SH_X0 + 3, SH_X1 - 3]) {
    steppedPier(southWall, { center: px, base: 1, spring: EAVES - 2, half: 3, stone: rawQuoinStone, trim: agedBrass });
    steppedPier(northWall, { center: px, base: 1, spring: EAVES - 2, half: 3, stone: rawQuoinStone, trim: agedBrass });
  }
  steppedPier(northWall, { center: SHCX, base: 1, spring: EAVES - 2, half: 3, stone: rawQuoinStone, trim: agedBrass });
  for (const pz of [SH_Z0 + 4, SH_Z1 - 4]) {
    steppedPier(westWall, { center: pz, base: 1, spring: EAVES - 2, half: 3, stone: rawQuoinStone, trim: agedBrass });
  }

  // Riveted brass & red-copper belt courses around shop perimeter
  for (const by of [FLOOR2 - 2, EAVES - 3]) {
    g.box(SH_X0 - 2, by, SH_Z0 - 2, SH_X1 + 2, by + 2, SH_Z1 + 2, agedBrass, 'metal');
    g.clearBox(SH_X0 + 3, by, SH_Z0 + 3, SH_X1 - 3, by + 2, SH_Z1 - 3);
  }
  // 2F half-timbered dark-timber vertical mullions
  for (const tx of [sc(38), sc(56), sc(78)]) {
    g.box(tx, FLOOR2 + 1, SH_Z1 - 2, tx + 2, EAVES, SH_Z1 + 1, rawDarkTimber, 'timber');
    g.box(tx, FLOOR2 + 1, SH_Z0 - 1, tx + 2, EAVES, SH_Z0 + 2, rawDarkTimber, 'timber');
  }

  // East Optical Lens-Grinding Conservatory (Brick knee wall + Copper frame + steppedPier)
  g.box(EC_X0, 1, EC_Z0, EC_X1, sc(12), EC_Z1, brickLt, 'ashlar');
  g.box(EC_X0, sc(12) + 1, EC_Z0, EC_X1, FLOOR2 - 3, EC_Z1, redCopper, 'metal');
  g.clearBox(EC_X0 + 3, 1, EC_Z0 + 4, EC_X1 - 4, FLOOR2 - 4, EC_Z1 - 4);
  const eastConsWall = wallFrame(g, 'right', EC_X1);
  for (const pz of [EC_Z0 + 4, sc(64), EC_Z1 - 4]) {
    steppedPier(eastConsWall, { center: pz, base: 1, spring: FLOOR2 - 4, half: 2, stone: rawBrickLt, trim: redCopper });
  }
  // Sloped verdigris-copper & glass conservatory roof
  const ecSpanX = EC_X1 - EC_X0;
  for (let dx = 0; dx <= ecSpanX; dx += 1) {
    const ry = FLOOR2 - 3 + Math.floor(((ecSpanX - dx) * sc(12)) / ecSpanX);
    const rFn = (dx % 6 === 0) ? redCopper : verdCopper;
    g.box(EC_X0 + dx, ry, EC_Z0 - 2, EC_X0 + dx, ry + 2, EC_Z1 + 2, rFn, 'tile');
  }

  // =========================================================================
  // 3. SECOND FLOOR SLAB + CONSERVATORY ARCHWAY
  // =========================================================================
  g.box(SH_X0 + 3, FLOOR2 - 2, SH_Z0 + 3, SH_X1 - 3, FLOOR2, SH_Z1 - 3, walnut, 'timber');
  g.clearBox(SH_X1 - 5, 1, sc(46), EC_X0 + 5, sc(30), sc(82));
  g.box(SH_X1 - 3, sc(31), sc(45), SH_X1, sc(32) + 1, sc(83), agedBrass, 'metal');

  // =========================================================================
  // 4. CONTINUOUS WALKABLE 1F -> 2F WALNUT & BRASS STAIRCASE
  // =========================================================================
  g.clearBox(STAIR_X0, FLOOR2 - 2, STAIR_Z_START - FLOOR2 + 1, STAIR_X1, FLOOR2 + 48, STAIR_Z_START + 3);
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > 1) {
      g.box(STAIR_X0, 1, sz, STAIR_X1, sy - 1, sz, darkTimber, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, walnut, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, agedBrass, 'metal');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, agedBrass, 'metal');
  }
  const railZEnd = STAIR_Z_START + 5;
  g.box(STAIR_X1 + 2, FLOOR2 + 1, STAIR_Z_START - FLOOR2 + 1, STAIR_X1 + 3, FLOOR2 + 14, railZEnd, walnut, 'timber');
  g.box(STAIR_X1 + 2, FLOOR2 + 15, STAIR_Z_START - FLOOR2 + 1, STAIR_X1 + 3, FLOOR2 + 16, railZEnd, agedBrass, 'metal');
  g.box(STAIR_X0, FLOOR2 + 1, railZEnd - 1, STAIR_X1 + 3, FLOOR2 + 14, railZEnd, walnut, 'timber');
  g.box(STAIR_X0, FLOOR2 + 15, railZEnd - 1, STAIR_X1 + 3, FLOOR2 + 16, railZEnd, agedBrass, 'metal');

  // =========================================================================
  // 5. CURVED VERDIGRIS-COPPER BARREL-MANSARD ROOF (y = EAVES .. RIDGE)
  // =========================================================================
  const roofMidZ = Math.floor((SH_Z0 + SH_Z1) / 2); // 99
  const roofHalfZ = Math.floor((SH_Z1 - SH_Z0) / 2) + 3; // 64
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const u = dz / roofHalfZ;
    const uNext = Math.min(1, (dz + 1) / roofHalfZ);
    const ry = EAVES + Math.floor(Math.sqrt(Math.max(0, 1 - u * u)) * (RIDGE - EAVES));
    const ryNext = EAVES + Math.floor(Math.sqrt(Math.max(0, 1 - uNext * uNext)) * (RIDGE - EAVES));
    const yLo = Math.max(EAVES - 1, Math.min(ry, ryNext));
    const rFn = (dz % 8 === 0) ? redCopper : ((dz % 2 === 0) ? verdCopper : verdDark);
    g.box(SH_X0 - 3, yLo, roofMidZ - dz, SH_X1 + 3, ry + 3, roofMidZ - dz, rFn, 'tile');
    g.box(SH_X0 - 3, yLo, roofMidZ + dz, SH_X1 + 3, ry + 3, roofMidZ + dz, rFn, 'tile');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(SH_X0, EAVES + 1, roofMidZ - dz, SH_X0 + 3, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(SH_X0, EAVES + 1, roofMidZ + dz, SH_X0 + 3, ry, roofMidZ + dz, plaster, 'plaster');
      g.box(SH_X1 - 3, EAVES + 1, roofMidZ - dz, SH_X1, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(SH_X1 - 3, EAVES + 1, roofMidZ + dz, SH_X1, ry, roofMidZ + dz, plaster, 'plaster');
    }
  }
  // Exposed forged-iron & timber eave corbels under roof overhang
  for (let rx = SH_X0 + 2; rx <= SH_X1 - 2; rx += 12) {
    g.box(rx, EAVES - 3, SH_Z0 - 4, rx + 2, EAVES, SH_Z0, iron, 'metal');
    g.box(rx, EAVES - 3, SH_Z1, rx + 2, EAVES, SH_Z1 + 4, iron, 'metal');
  }
  // Red-copper roof ridge crest & central brass astrolabe spire
  g.box(SH_X0 - 4, RIDGE + 1, roofMidZ - 2, SH_X1 + 4, RIDGE + 4, roofMidZ + 2, redCopper, 'metal');
  g.box(SHCX - 2, RIDGE + 4, roofMidZ - 2, SHCX + 2, RIDGE + 16, roofMidZ + 2, goldBrass, 'metal');
  g.box(SHCX - 6, RIDGE + 11, roofMidZ, SHCX + 6, RIDGE + 13, roofMidZ + 1, agedBrass, 'metal');

  // =========================================================================
  // 6. PRIMARY SOUTH PORTAL & PROTRUDING BAY CHRONOMETER SHOWCASE WINDOW
  // =========================================================================
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2); // 99
  const doorX1 = DOOR_CX + Math.floor(DOOR_W / 2); // 135
  g.box(doorX0 - 4, 1, SH_Z1, doorX0 - 1, DOOR_H + 4, SH_Z1 + 4, rawQuoinStone, 'ashlar');
  g.box(doorX1 + 1, 1, SH_Z1, doorX1 + 4, DOOR_H + 4, SH_Z1 + 4, rawQuoinStone, 'ashlar');
  archRing(southWall, {
    center: DOOR_CX,
    spring: DOOR_H - 12,
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: rawQuoinStone,
    joint: rawBrick,
    key: agedBrass,
  });
  g.box(doorX0 - 6, DOOR_H + 2, SH_Z1, doorX1 + 6, DOOR_H + 6, SH_Z1 + 7, redCopper, 'metal');
  g.box(doorX0 - 4, DOOR_H + 6, SH_Z1, doorX1 + 4, DOOR_H + 8, SH_Z1 + 6, agedBrass, 'metal');
  g.clearBox(doorX0, 1, SH_Z1 - 5, doorX1, DOOR_H, SH_Z1 + 8);
  addLamp(g, doorX0 - 3, sc(18), SH_Z1 + 6, iron, agedBrass, lampGlow);
  addLamp(g, doorX1 + 3, sc(18), SH_Z1 + 6, iron, agedBrass, lampGlow);

  // Protruding South Copper-Framed Bay Showcase Window
  g.box(sc(26), 1, SH_Z1, sc(54), sc(8), SH_Z1 + 8, rawBrick, 'ashlar');
  g.box(sc(26), sc(8) + 1, SH_Z1, sc(54), sc(27), SH_Z1 + 8, redCopper, 'metal');
  g.box(sc(25), sc(28), SH_Z1, sc(55), sc(30), SH_Z1 + 9, verdCopper, 'tile');
  g.clearBox(sc(28), sc(9), SH_Z1 - 3, sc(52), sc(26), SH_Z1 + 6);
  g.box(sc(28), sc(8), SH_Z1, sc(52), sc(9), SH_Z1 + 6, walnut, 'timber');
  g.box(sc(32), sc(10), SH_Z1 + 2, sc(36), sc(16), SH_Z1 + 5, goldBrass, 'metal');
  g.box(sc(44), sc(10), SH_Z1 + 2, sc(48), sc(17), SH_Z1 + 5, goldBrass, 'metal');
  g.box(sc(39), sc(10), SH_Z1 + 2, sc(41), sc(13), SH_Z1 + 5, lampGlow, 'emissive');

  // =========================================================================
  // 7. WEST SOLDERING STOVE, HOLLOW CHIMNEY FLUE & EAST COOLING TROUGH
  // =========================================================================
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, brick, 'ashlar');
  g.box(CHIM_X0 - 2, EAVES, CHIM_Z0 - 2, CHIM_X1 + 2, EAVES + 3, CHIM_Z1 + 2, agedBrass, 'metal');
  // Corbelled brick & iron chimney crown
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, rawQuoinStone, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, iron, 'metal');
  g.box(sc(18), 1, sc(58), sc(25), sc(14), sc(66), iron, 'metal');
  g.clearBox(sc(19), 4, sc(60), sc(26), sc(11), sc(64));
  g.box(sc(19), 3, sc(60), sc(24), 6, sc(64), emberGlow, 'emissive');
  g.clearBox(FLUE_X0, sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // Dry-carved stone & brass lens-grinding cooling trough
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, deepStone, 'ashlar');
  g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, agedBrass, 'metal');
  g.clearBox(TROUGH_X0 + 2, TROUGH_FLOOR_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 1, TROUGH_Z1 - 2);
  g.box(TROUGH_X0 - 2, 1, sc(77), TROUGH_X0, TROUGH_RIM_Y + 4, sc(79), redCopper, 'metal');
  g.box(TROUGH_X0, TROUGH_RIM_Y + 3, sc(77), TROUGH_X0 + 3, TROUGH_RIM_Y + 4, sc(79), agedBrass, 'metal');

  // =========================================================================
  // 8. 1F & 2F HOROLOGY INTERIOR FURNISHINGS
  // =========================================================================
  g.box(sc(48), 1, sc(52), sc(84), sc(10), sc(60), walnut, 'timber');
  g.box(sc(47), sc(11), sc(51), sc(85), sc(11) + 1, sc(61), agedBrass, 'metal');
  g.box(sc(52), sc(12), sc(54), sc(58), sc(15), sc(58), goldBrass, 'metal');
  addLamp(g, sc(66), sc(12), sc(56), iron, agedBrass, lampGlow);
  g.box(sc(54), 1, SH_Z0 + 4, sc(66), sc(30), SH_Z0 + 12, darkTimber, 'timber');
  g.box(sc(56), sc(20), SH_Z0 + 12, sc(64), sc(28), SH_Z0 + 14, goldBrass, 'metal');

  g.box(sc(54), FLOOR2 + 1, sc(44), sc(88), FLOOR2 + sc(9), sc(52), walnut, 'timber');
  g.box(sc(54), FLOOR2 + sc(10), sc(44), sc(88), FLOOR2 + sc(10) + 1, sc(52), agedBrass, 'metal');
  g.box(sc(58), FLOOR2 + sc(11), sc(46), sc(64), FLOOR2 + sc(15), sc(50), goldBrass, 'metal');
  addLamp(g, sc(72), FLOOR2 + sc(11), sc(48), iron, agedBrass, lampGlow);
  g.box(sc(50), FLOOR2 + 1, SH_Z0 + 4, sc(86), FLOOR2 + sc(24), SH_Z0 + 12, darkTimber, 'timber');
  g.box(sc(52), FLOOR2 + sc(12), SH_Z0 + 12, sc(84), FLOOR2 + sc(14), SH_Z0 + 14, agedBrass, 'metal');

  // =========================================================================
  // 9. TWO NAMED MOVABLE CHILD SUBMESHES
  // =========================================================================
  g.box(DOOR_CX - 2, sc(42), SH_Z1, DOOR_CX + 2, sc(44), SH_Z1 + sc(5), iron, 'metal');
  g.box(DOOR_CX - 2, sc(39), SH_Z1, DOOR_CX + 2, sc(42), SH_Z1 + 3, iron, 'metal');
  g.box(DOOR_CX - 9, sc(42), SH_Z1 + sc(4), DOOR_CX + 9, sc(44), SH_Z1 + sc(5), agedBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 2, sc(37), SH_Z1 + sc(4), DOOR_CX + 2, sc(49), SH_Z1 + sc(5), agedBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 6, sc(39), SH_Z1 + sc(4), DOOR_CX + 6, sc(47), SH_Z1 + sc(5), goldBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 3, sc(41), SH_Z1 + sc(5), DOOR_CX + 3, sc(45), SH_Z1 + sc(6), lampGlow, SIGN_GEAR_KEY);

  g.box(sc(104), 1, sc(50), sc(112), sc(9), sc(58), iron, 'metal');
  g.box(sc(107), sc(10), sc(53), sc(109), sc(12), sc(55), iron, 'metal');
  g.box(sc(103), sc(11), sc(49), sc(113), sc(12), sc(59), agedBrass, TURNTABLE_KEY);
  g.box(sc(105), sc(13), sc(51), sc(111), sc(14), sc(57), goldBrass, TURNTABLE_KEY);
  g.box(sc(107), sc(15), sc(53), sc(109), sc(16), sc(55), lampGlow, TURNTABLE_KEY);

  // =========================================================================
  // 10. RECESSED COPPER-MULLIONED WINDOWS (`glassPanes`)
  // =========================================================================
  const glassPanes = [];
  const warmGlassTint = 0xd8d2b0;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    const outZ = faceSign > 0 ? wzWall + 2 : wzWall - 2;
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, redCopper, 'metal');
    g.box(wx0 - 3, wy0 - 3, Math.min(wzWall, outZ), wx1 + 3, wy0 - 1, Math.max(wzWall, outZ), rawQuoinStone, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(mx, wy0, wzWall, mx, wy1, wzWall, agedBrass, 'metal');
    g.box(wx0, my, wzWall, wx1, my, wzWall, agedBrass, 'metal');
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGlassTint,
      opacity: 0.38,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    const outX = faceSign > 0 ? wxWall + 2 : wxWall - 2;
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, redCopper, 'metal');
    g.box(Math.min(wxWall, outX), wy0 - 3, wz0 - 3, Math.max(wxWall, outX), wy0 - 1, wz1 + 3, rawQuoinStone, 'ashlar');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    const mz = Math.floor((wz0 + wz1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, mz, wxWall, wy1, mz, agedBrass, 'metal');
    g.box(wxWall, my, wz0, wxWall, my, wz1, agedBrass, 'metal');
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmGlassTint,
      opacity: 0.38,
    }));
  }

  // South 1F Bay Showcase Front Glazing
  g.clearBox(sc(28), sc(10), SH_Z1 + 6, sc(52), sc(26), SH_Z1 + 9);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(sc(40)), toLocalY(sc(18)), toLocalZ(SH_Z1 + 8)]),
    size: Object.freeze([2.5, 1.7]),
    rotation: Object.freeze([0, 0, 0]),
    tint: warmGlassTint,
    opacity: 0.36,
  }));

  // South 2F Horology Studio Windows
  carveWindowZ(sc(28), sc(42), FLOOR2 + sc(10), FLOOR2 + sc(24), SH_Z1 - 2, 1);
  carveWindowZ(sc(48), sc(60), FLOOR2 + sc(10), FLOOR2 + sc(24), SH_Z1 - 2, 1);
  carveWindowZ(sc(82), sc(92), FLOOR2 + sc(10), FLOOR2 + sc(24), SH_Z1 - 2, 1);

  // North 1F & 2F Workshop Windows
  carveWindowZ(sc(30), sc(44), sc(10), sc(24), SH_Z0 + 2, -1);
  carveWindowZ(sc(72), sc(86), sc(10), sc(24), SH_Z0 + 2, -1);
  carveWindowZ(sc(30), sc(44), FLOOR2 + sc(10), FLOOR2 + sc(24), SH_Z0 + 2, -1);
  carveWindowZ(sc(72), sc(86), FLOOR2 + sc(10), FLOOR2 + sc(24), SH_Z0 + 2, -1);

  // East Conservatory Glazed Side Windows
  carveWindowX(EC_X1 - 2, sc(42), sc(60), sc(14), sc(30), 1);
  carveWindowX(EC_X1 - 2, sc(68), sc(86), sc(14), sc(30), 1);

  // =========================================================================
  // 11. BRACKETED TEAL & BURGUNDY SHOP BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  const byBan = sc(64);
  g.box(sc(20), byBan, SH_Z1 + 5, sc(26), byBan + 2, SH_Z1 + 6, iron, 'metal');
  g.box(sc(21), byBan, SH_Z1, sc(21) + 1, byBan + 2, SH_Z1 + 5, iron, 'metal');
  g.box(sc(25), byBan, SH_Z1, sc(25) + 1, byBan + 2, SH_Z1 + 5, iron, 'metal');

  g.box(sc(55), byBan, SH_Z0 - 6, sc(61), byBan + 2, SH_Z0 - 5, iron, 'metal');
  g.box(sc(56), byBan, SH_Z0 - 5, sc(56) + 1, byBan + 2, SH_Z0, iron, 'metal');
  g.box(sc(60), byBan, SH_Z0 - 5, sc(60) + 1, byBan + 2, SH_Z0, iron, 'metal');

  g.box(SH_X0 - 6, byBan, sc(36), SH_X0 - 5, byBan + 2, sc(44), iron, 'metal');
  g.box(SH_X0 - 5, byBan, sc(37), SH_X0, byBan + 2, sc(37) + 1, iron, 'metal');
  g.box(SH_X0 - 5, byBan, sc(43), SH_X0, byBan + 2, sc(43) + 1, iron, 'metal');

  g.box(SH_X1 + 5, byBan, sc(58), SH_X1 + 6, byBan + 2, sc(66), iron, 'metal');
  g.box(SH_X1, byBan, sc(59), SH_X1 + 5, byBan + 2, sc(59) + 1, iron, 'metal');
  g.box(SH_X1, byBan, sc(65), SH_X1 + 5, byBan + 2, sc(65) + 1, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(23)), toLocalY(byBan), toLocalZ(SH_Z1 + 5)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(58)), toLocalY(byBan), toLocalZ(SH_Z0 - 5)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerBurgundy,
      pin: 'top',
      amplitude: 0.10,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SH_X0 - 5), toLocalY(byBan), toLocalZ(sc(40))]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerBurgundy,
      pin: 'top',
      amplitude: 0.10,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SH_X1 + 5), toLocalY(byBan), toLocalZ(sc(62))]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.10,
      phase: 3.0,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.26,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGN_GEAR_KEY || buf.materialKey === TURNTABLE_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.625]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,10.875,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.65,"hz":3.55,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c4_cw_prem_chronometer_lens_tinker_shop_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_cw_prem_chronometer_lens_tinker_shop_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
