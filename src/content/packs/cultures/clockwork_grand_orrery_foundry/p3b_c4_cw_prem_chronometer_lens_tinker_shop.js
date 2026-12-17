/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3b_c4_cw_prem_chronometer_lens_tinker_shop.js
 * Phase 3B (Wave P3B13 Seat 1) Reworked Cultural Premises Module:
 * `c4_cw_prem_chronometer_lens_tinker_shop` - 精密钟表透镜修配铺
 * (Chronometer and Crystal Lens Tinker Shop).
 *
 * Phase 3B Repairs & Clockwork Foundry Horology Shop Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.60m-wide 36-step walnut-and-brass staircase along the West shop
 *         bay ascending from Floor 1 horology showroom (0.0m) directly to Floor 2
 *         precision lens-grinding studio (3.60m) with generous stairwell cutout,
 *         >= 3.0m clear headroom, solid step risers, and solidly seated balustrades
 *         on uncut 2F slab (`levels: [0, 3.6]`).
 *  2. True hollowed shop portal (`g.clearBox`, zero blocking glass):
 *       - South arched red-brick & brass shop entrance (2.20m wide x 2.80m high)
 *         flanked by copper streetlamps and a protruding copper-framed bay showcase
 *         window displaying warm-lit brass chronometers.
 *  3. Authentic Clockwork Foundry architecture & night glow:
 *       - Red-brick 1F with riveted brass framing, warm-plaster half-timbered 2F,
 *         curved verdigris-copper & slate barrel-mansard roof with copper ribs,
 *         East optical lens-grinding conservatory wing with dry-carved stone/brass
 *         cooling trough (zero baked water voxels), and West cast-iron soldering
 *         stove with true continuous hollow vertical chimney flue.
 *       - Warm amber night illumination across bay showcase, portal streetlamps,
 *         1F repair counter, soldering stove embers, and 2F lens-grinding workbench.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `tinker_signboard_gear`: cantilevered South facade brass chronometer gear
 *         shop signboard (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *       - `tinker_grinding_turntable`: East conservatory brass optical lens-grinding
 *         turntable (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_prem_chronometer_lens_tinker_shop';

const VS = 0.10; // 100mm horology brick & brasswork craft
const GRID_W = 136; // 13.60m width
const GRID_H = 114; // 11.40m height
const GRID_D = 122; // 12.20m depth

const GRADE = 0; // 0.00m charcoal stone plinth slab
const FLOOR2 = 36; // 3.60m 2F lens-grinding loft deck
const EAVES = 72; // 7.20m eaves / barrel-mansard springline
const RIDGE = 98; // 9.80m curved verdigris-copper roof ridge
const CHIM_TOP = 108; // 10.80m West soldering stove chimney cap

const MID = 68; // X centerline (6.80m)
const MID_Z = 61; // Z centerline (6.10m)

// Main 2-Story Horology Shop (X: 20..96, Z: 24..100)
const SH_X0 = 20;
const SH_X1 = 96;
const SH_Z0 = 24;
const SH_Z1 = 100;
const SHCX = 58; // Main shop X center

// East Optical Lens-Grinding Conservatory (X: 94..122, Z: 36..92)
const EC_X0 = 94;
const EC_X1 = 122;
const EC_Z0 = 36;
const EC_Z1 = 92;

// Primary South Shop Portal (East-of-center on South facade, x = 62..84, center = 73)
const DOOR_CX = 73;
const DOOR_W = 22; // 2.20m clear width
const DOOR_H = 28; // 2.80m clear height

// West Interior Walnut-and-Brass Staircase (1F -> 2F)
const STAIR_X0 = 24;
const STAIR_X1 = 39; // 1.60m clear width
const STAIR_Z_START = 88; // 36 steps: z=88 (y=1) -> z=53 (y=36)

// West Soldering Stove & Continuous Hollow-Flue Chimney
const CHIM_X0 = 10;
const CHIM_X1 = 21;
const CHIM_Z0 = 56;
const CHIM_Z1 = 68;
const FLUE_X0 = 13;
const FLUE_X1 = 17;
const FLUE_Z0 = 60;
const FLUE_Z1 = 64;

// Dry-Carved Stone & Brass Lens-Grinding Cooling Trough (East Conservatory South)
const TROUGH_X0 = 104;
const TROUGH_X1 = 116;
const TROUGH_Z0 = 70;
const TROUGH_Z1 = 86;
const TROUGH_FLOOR_Y = 2;
const TROUGH_RIM_Y = 7;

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

const WATER_BASIN_SPEC = Object.freeze({
  id: 'lens_grinding_cooling_trough',
  kind: 'optical_grinding_cooling_basin',
  dryCarved: true,
  floorY: toLocalY(TROUGH_FLOOR_Y),
  rimY: toLocalY(TROUGH_RIM_Y),
  waterLevelY: toLocalY(TROUGH_RIM_Y - 1),
  bounds: Object.freeze({
    minX: toLocalX(TROUGH_X0 + 1),
    maxX: toLocalX(TROUGH_X1 - 1),
    minY: toLocalY(TROUGH_FLOOR_Y),
    maxY: toLocalY(TROUGH_RIM_Y),
    minZ: toLocalZ(TROUGH_Z0 + 1),
    maxZ: toLocalZ(TROUGH_Z1 - 1),
  }),
  inlet: Object.freeze({
    x: toLocalX(TROUGH_X0 + 1),
    y: toLocalY(TROUGH_RIM_Y + 2),
    z: toLocalZ(78),
    source: 'copper_drip_coolant_cock',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 1),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(78),
    target: 'conservatory_slurry_drain',
  }),
});

const SOLDER_HEARTH_SPEC = Object.freeze({
  id: 'tinker_soldering_hearth',
  roomId: 'horology_ground_shop',
  kind: 'cast_iron_soldering_stove',
  firebox: Object.freeze({
    x: toLocalX(21),
    y: toLocalY(4),
    z: toLocalZ(62),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(25),
    minY: toLocalY(1),
    maxY: toLocalY(14),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 - 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(8),
    topY: toLocalY(CHIM_TOP + 1),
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
  storyHeightsMeters: Object.freeze([3.6, 3.6]),
  doorClearWidthM: 2.2,
  doorClearHeightM: 2.8,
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
  floors: Object.freeze([0, 3.6]),
  storyHeightsMeters: Object.freeze([3.6, 3.6]),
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
        elevationM: 3.6,
        clearHeightM: 3.5,
        rooms: Object.freeze(['upper_lens_grinding_atelier']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(DOOR_CX),
      floorY: 0,
      clearWidthM: 2.2,
      clearHeightM: 2.8,
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(53),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.6,
      clearWidthM: 1.6,
      headroomM: 3.1,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'horology_ground_shop',
      name: '一楼钟表陈列与修配柜台厅',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(SH_X0 + 3),
        maxX: toLocalX(SH_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(SH_Z0 + 3),
        maxZ: toLocalZ(SH_Z1 - 3),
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
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(EC_X0 + 2),
        maxX: toLocalX(EC_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(EC_Z0 + 3),
        maxZ: toLocalZ(EC_Z1 - 3),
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
        minX: toLocalX(SH_X0 + 3),
        maxX: toLocalX(SH_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(SH_Z0 + 3),
        maxZ: toLocalZ(SH_Z1 - 3),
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
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(DOOR_CX), toLocalY(43), toLocalZ(SH_Z1 + 5)]),
    speed: 0.65,
    amplitude: 3.1416,
    phase: 0.0,
    description: '南立面悬挑黄铜齿轮与时钟招牌转盘',
  }),
  Object.freeze({
    node: TURNTABLE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(108), toLocalY(12), toLocalZ(54)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(SH_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 1.2, z: toLocalZ(SH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(SH_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_horology_repair_counter',
      label: '一楼精密钟表修配柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(68) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 1.0, z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(70) }) }),
    }),
    Object.freeze({
      id: 'sock_lens_workbench_2f',
      label: '二楼镜片研磨与校时工作台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(FLOOR2), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(FLOOR2 + 10), z: toLocalZ(50) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(FLOOR2), z: toLocalZ(60) }) }),
    }),
    Object.freeze({
      id: 'sock_signboard_gear_control',
      label: '招牌黄铜齿轮发条开关',
      part: SIGN_GEAR_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(FLOOR2), z: toLocalZ(SH_Z1 - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(43), z: toLocalZ(SH_Z1 + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(FLOOR2), z: toLocalZ(SH_Z1 - 9) }) }),
    }),
    Object.freeze({
      id: 'sock_grinding_turntable_control',
      label: '东翼光学磨镜转盘操控杆',
      part: TURNTABLE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(101), y: 0, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(12), z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(99), y: 0, z: toLocalZ(54) }) }),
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
      at: Object.freeze([toLocalX(66), 1.0, toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'station_lens_grinding_bench',
      kind: 'station',
      domain: 'clockwork',
      socket: 'sock_lens_workbench_2f',
      at: Object.freeze([toLocalX(72), toLocalY(FLOOR2 + 10), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'control_signboard_gear',
      kind: 'control',
      node: SIGN_GEAR_KEY,
      socket: 'sock_signboard_gear_control',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(43), toLocalZ(SH_Z1 + 5)]),
    }),
    Object.freeze({
      id: 'control_grinding_turntable',
      kind: 'control',
      node: TURNTABLE_KEY,
      socket: 'sock_grinding_turntable_control',
      at: Object.freeze([toLocalX(108), toLocalY(12), toLocalZ(54)]),
    }),
  ]),
});

function addLamp(g, lx, ly, lz, ironFn, brassFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 6, lz + 1, brassFn, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (kind first!)
  const deepStone = paint('ashlar', P.deepStone, { grain: 0.08, mortar: 0.06 });
  const quoinStone = paint('ashlar', P.quoinStone, { grain: 0.06, mortar: 0.05 });
  const brick = paint('ashlar', P.brickRed, { grain: 0.07, mortar: 0.06 });
  const brickLt = paint('ashlar', P.brickLight, { grain: 0.06, mortar: 0.05 });
  const plaster = paint('plaster', P.plasterWarm, { grain: 0.04 });
  const walnut = paint('timber', P.walnut, { grain: 0.08 });
  const darkTimber = paint('timber', P.darkTimber, { grain: 0.07 });
  const verdCopper = paint('tile', P.verdigrisCopper, { grain: 0.06, mortar: 0.04 });
  const verdDark = paint('tile', P.verdigrisDark, { grain: 0.05, mortar: 0.04 });
  const redCopper = paint('metal', P.redCopper, { grain: 0.05 });
  const agedBrass = paint('metal', P.agedBrass, { grain: 0.05 });
  const goldBrass = paint('metal', P.goldBrass, { grain: 0.03 });
  const iron = paint('metal', P.darkIron, { grain: 0.04 });
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lampGlow = (x, y, z) => shadeColorHex(P.lampGlow, (((x + y + z) % 3) - 1) * 0.03);

  // =========================================================================
  // 1. CHARCOAL STONE FOUNDATION SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(SH_X0 - 2, GRADE, SH_Z0 - 2, SH_X1 + 2, GRADE, SH_Z1 + 8, deepStone, 'ashlar');
  g.box(EC_X0, GRADE, EC_Z0 - 2, EC_X1 + 2, GRADE, EC_Z1 + 2, deepStone, 'ashlar');
  g.box(CHIM_X0 - 1, GRADE, CHIM_Z0 - 1, CHIM_X1 + 1, GRADE, CHIM_Z1 + 1, deepStone, 'ashlar');

  // =========================================================================
  // 2. MAIN 2-STORY HOROLOGY SHOP SHELL (Red Brick 1F + Warm Plaster 2F)
  // =========================================================================
  // 1F Stone plinth (y = 1..6) + Red Brick walls (y = 7..FLOOR2)
  g.box(SH_X0, 1, SH_Z0, SH_X1, 6, SH_Z1, deepStone, 'ashlar');
  g.box(SH_X0, 7, SH_Z0, SH_X1, FLOOR2, SH_Z1, brick, 'ashlar');
  // 2F Warm Plaster walls (y = FLOOR2 + 1..EAVES)
  g.box(SH_X0, FLOOR2 + 1, SH_Z0, SH_X1, EAVES, SH_Z1, plaster, 'plaster');
  // Clear main shop interior (1F + 2F before inserting Floor 2 slab)
  g.clearBox(SH_X0 + 3, 1, SH_Z0 + 3, SH_X1 - 3, EAVES - 1, SH_Z1 - 3);

  // Corner stone quoins (1F) & half-timbered walnut pilasters (2F)
  for (const [qx, qz] of [[SH_X0, SH_Z0], [SH_X1 - 2, SH_Z0], [SH_X0, SH_Z1 - 2], [SH_X1 - 2, SH_Z1 - 2]]) {
    g.box(qx, 1, qz, qx + 2, FLOOR2, qz + 2, quoinStone, 'ashlar');
    g.box(qx, FLOOR2 + 1, qz, qx + 2, EAVES, qz + 2, darkTimber, 'timber');
  }
  // Riveted brass & red-copper belt courses around shop perimeter
  for (const by of [FLOOR2 - 1, EAVES - 2]) {
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z1 + 1, agedBrass, 'metal');
    g.clearBox(SH_X0 + 2, by, SH_Z0 + 2, SH_X1 - 2, by + 1, SH_Z1 - 2);
  }
  // 2F half-timbered dark-timber vertical mullions
  for (const tx of [38, 56, 78]) {
    g.box(tx, FLOOR2 + 1, SH_Z1 - 1, tx + 1, EAVES, SH_Z1, darkTimber, 'timber');
    g.box(tx, FLOOR2 + 1, SH_Z0, tx + 1, EAVES, SH_Z0 + 1, darkTimber, 'timber');
  }

  // East Optical Lens-Grinding Conservatory (Brick knee wall + Copper frame)
  g.box(EC_X0, 1, EC_Z0, EC_X1, 12, EC_Z1, brickLt, 'ashlar');
  g.box(EC_X0, 13, EC_Z0, EC_X1, FLOOR2 - 2, EC_Z1, redCopper, 'metal');
  g.clearBox(EC_X0 + 2, 1, EC_Z0 + 3, EC_X1 - 3, FLOOR2 - 3, EC_Z1 - 3);
  // Sloped verdigris-copper & glass conservatory roof (y = FLOOR2 - 2 .. FLOOR2 + 10)
  for (let dx = 0; dx <= (EC_X1 - EC_X0); dx += 1) {
    const ry = FLOOR2 - 2 + Math.floor(((EC_X1 - EC_X0 - dx) * 12) / (EC_X1 - EC_X0));
    const rFn = (dx % 4 === 0) ? redCopper : verdCopper;
    g.box(EC_X0 + dx, ry, EC_Z0 - 1, EC_X0 + dx, ry + 1, EC_Z1 + 1, rFn, 'tile');
  }

  // =========================================================================
  // 3. SECOND FLOOR SLAB (y = 35..36) + CONSERVATORY ARCHWAY
  // =========================================================================
  g.box(SH_X0 + 2, FLOOR2 - 1, SH_Z0 + 2, SH_X1 - 2, FLOOR2, SH_Z1 - 2, walnut, 'timber');
  // Wide interior archway connecting 1F Main Shop -> East Optical Conservatory
  g.clearBox(SH_X1 - 4, 1, 46, EC_X0 + 4, 30, 82);
  g.box(SH_X1 - 2, 31, 45, SH_X1, 32, 83, agedBrass, 'metal');

  // =========================================================================
  // 4. CONTINUOUS WALKABLE 1F (0.0m) -> 2F (3.6m) WALNUT & BRASS STAIRCASE
  // =========================================================================
  // Generous stairwell cutout in 2F slab with >= 3.1m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 1, 53, STAIR_X1, FLOOR2 + 31, STAIR_Z_START + 2);

  // 36 continuous solid-riser steps ascending South (z=88, y=1) -> North (z=53, y=36)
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

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=41, z=91)
  g.box(STAIR_X1 + 2, FLOOR2 + 1, 53, STAIR_X1 + 2, FLOOR2 + 9, 91, walnut, 'timber');
  g.box(STAIR_X1 + 2, FLOOR2 + 10, 53, STAIR_X1 + 2, FLOOR2 + 10, 91, agedBrass, 'metal');
  g.box(STAIR_X0, FLOOR2 + 1, 91, STAIR_X1 + 2, FLOOR2 + 9, 91, walnut, 'timber');
  g.box(STAIR_X0, FLOOR2 + 10, 91, STAIR_X1 + 2, FLOOR2 + 10, 91, agedBrass, 'metal');

  // =========================================================================
  // 5. CURVED VERDIGRIS-COPPER BARREL-MANSARD ROOF (y = EAVES .. RIDGE)
  // =========================================================================
  const roofMidZ = Math.floor((SH_Z0 + SH_Z1) / 2); // 62
  const roofHalfZ = Math.floor((SH_Z1 - SH_Z0) / 2) + 2; // 40
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    // Graceful circular-arc barrel/mansard curve with continuous vertical overlap
    const u = dz / roofHalfZ;
    const uNext = Math.min(1, (dz + 1) / roofHalfZ);
    const ry = EAVES + Math.floor(Math.sqrt(Math.max(0, 1 - u * u)) * (RIDGE - EAVES));
    const ryNext = EAVES + Math.floor(Math.sqrt(Math.max(0, 1 - uNext * uNext)) * (RIDGE - EAVES));
    const yLo = Math.max(EAVES - 1, Math.min(ry, ryNext));
    const rFn = (dz % 5 === 0) ? redCopper : ((dz % 2 === 0) ? verdCopper : verdDark);
    g.box(SH_X0 - 2, yLo, roofMidZ - dz, SH_X1 + 2, ry + 2, roofMidZ - dz, rFn, 'tile');
    g.box(SH_X0 - 2, yLo, roofMidZ + dz, SH_X1 + 2, ry + 2, roofMidZ + dz, rFn, 'tile');
    // Fill West & East curved gable walls under roof
    if (ry > EAVES + 1 && dz <= roofHalfZ - 3) {
      g.box(SH_X0, EAVES + 1, roofMidZ - dz, SH_X0 + 2, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(SH_X0, EAVES + 1, roofMidZ + dz, SH_X0 + 2, ry, roofMidZ + dz, plaster, 'plaster');
      g.box(SH_X1 - 2, EAVES + 1, roofMidZ - dz, SH_X1, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(SH_X1 - 2, EAVES + 1, roofMidZ + dz, SH_X1, ry, roofMidZ + dz, plaster, 'plaster');
    }
  }
  // Red-copper roof ridge crest & central brass astrolabe spire
  g.box(SH_X0 - 3, RIDGE + 1, roofMidZ - 1, SH_X1 + 3, RIDGE + 3, roofMidZ + 1, redCopper, 'metal');
  g.box(SHCX - 1, RIDGE + 3, roofMidZ - 1, SHCX + 1, RIDGE + 10, roofMidZ + 1, goldBrass, 'metal');
  g.box(SHCX - 4, RIDGE + 7, roofMidZ, SHCX + 4, RIDGE + 8, roofMidZ, agedBrass, 'metal');

  // =========================================================================
  // 6. PRIMARY SOUTH PORTAL & PROTRUDING BAY CHRONOMETER SHOWCASE WINDOW
  // =========================================================================
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2); // 62
  const doorX1 = DOOR_CX + Math.floor(DOOR_W / 2); // 84
  // Brass-and-copper portal surround & overhanging copper canopy
  g.box(doorX0 - 3, 1, SH_Z1, doorX0 - 1, DOOR_H + 3, SH_Z1 + 3, quoinStone, 'ashlar');
  g.box(doorX1 + 1, 1, SH_Z1, doorX1 + 3, DOOR_H + 3, SH_Z1 + 3, quoinStone, 'ashlar');
  g.box(doorX0 - 4, DOOR_H + 1, SH_Z1, doorX1 + 4, DOOR_H + 4, SH_Z1 + 5, redCopper, 'metal');
  g.box(doorX0 - 3, DOOR_H + 4, SH_Z1, doorX1 + 3, DOOR_H + 5, SH_Z1 + 4, agedBrass, 'metal');
  // Carve Primary South Portal cleanly (2.20m wide x 2.80m high, zero glass)
  g.clearBox(doorX0, 1, SH_Z1 - 4, doorX1, DOOR_H, SH_Z1 + 6);
  // Warm night-glow copper streetlamps flanking portal
  addLamp(g, doorX0 - 2, 18, SH_Z1 + 4, iron, agedBrass, lampGlow);
  addLamp(g, doorX1 + 2, 18, SH_Z1 + 4, iron, agedBrass, lampGlow);

  // Protruding South Copper-Framed Bay Showcase Window (x = 26..54, z = SH_Z1..SH_Z1 + 5)
  g.box(26, 1, SH_Z1, 54, 8, SH_Z1 + 5, brick, 'ashlar');
  g.box(26, 9, SH_Z1, 54, 27, SH_Z1 + 5, redCopper, 'metal');
  g.box(25, 28, SH_Z1, 55, 30, SH_Z1 + 6, verdCopper, 'tile');
  // Clear bay showcase interior & place brass chronometer display stands + warm bay glow
  g.clearBox(28, 9, SH_Z1 - 2, 52, 26, SH_Z1 + 4);
  g.box(28, 8, SH_Z1, 52, 9, SH_Z1 + 4, walnut, 'timber');
  g.box(32, 10, SH_Z1 + 1, 36, 16, SH_Z1 + 3, goldBrass, 'metal');
  g.box(44, 10, SH_Z1 + 1, 48, 17, SH_Z1 + 3, goldBrass, 'metal');
  g.box(39, 10, SH_Z1 + 1, 41, 13, SH_Z1 + 3, lampGlow, 'emissive');

  // =========================================================================
  // 7. WEST SOLDERING STOVE, HOLLOW CHIMNEY FLUE & EAST COOLING TROUGH
  // =========================================================================
  // External West brick & iron chimney stack (CHIM_X0..CHIM_X1, CHIM_Z0..CHIM_Z1)
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, brick, 'ashlar');
  g.box(CHIM_X0 - 1, 72, CHIM_Z0 - 1, CHIM_X1 + 1, 74, CHIM_Z1 + 1, agedBrass, 'metal');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, iron, 'metal');
  // Interior 1F cast-iron soldering & heating stove firebox
  g.box(18, 1, 58, 25, 14, 66, iron, 'metal');
  g.clearBox(19, 3, 60, 26, 11, 64);
  g.box(19, 2, 60, 24, 4, 64, emberGlow, 'emissive');
  // True continuous hollow vertical flue rising to chimney cap
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // Dry-carved stone & brass lens-grinding cooling trough (East Conservatory South, zero water voxels)
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, deepStone, 'ashlar');
  g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, agedBrass, 'metal');
  g.clearBox(TROUGH_X0 + 1, TROUGH_FLOOR_Y, TROUGH_Z0 + 1, TROUGH_X1 - 1, TROUGH_RIM_Y + 1, TROUGH_Z1 - 1);
  // Copper drip coolant cock above trough
  g.box(TROUGH_X0 - 1, 1, 77, TROUGH_X0, TROUGH_RIM_Y + 3, 79, redCopper, 'metal');
  g.box(TROUGH_X0, TROUGH_RIM_Y + 2, 77, TROUGH_X0 + 2, TROUGH_RIM_Y + 3, 79, agedBrass, 'metal');

  // =========================================================================
  // 8. 1F & 2F HOROLOGY INTERIOR FURNISHINGS (Counter, Wall Clock, Lens Bench)
  // =========================================================================
  // 1F Walnut & brass chronometer repair counter
  g.box(48, 1, 52, 84, 10, 60, walnut, 'timber');
  g.box(47, 11, 51, 85, 11, 61, agedBrass, 'metal');
  g.box(52, 12, 54, 58, 15, 58, goldBrass, 'metal');
  addLamp(g, 66, 12, 56, iron, agedBrass, lampGlow);
  // 1F North wall master pendulum clock cabinet
  g.box(54, 1, SH_Z0 + 3, 66, 30, SH_Z0 + 8, darkTimber, 'timber');
  g.box(56, 20, SH_Z0 + 8, 64, 28, SH_Z0 + 9, goldBrass, 'metal');

  // 2F Precision lens-grinding & chronometer calibration workbench
  g.box(54, FLOOR2 + 1, 44, 88, FLOOR2 + 9, 52, walnut, 'timber');
  g.box(54, FLOOR2 + 10, 44, 88, FLOOR2 + 10, 52, agedBrass, 'metal');
  // Brass loupe & optical bench jig + warm tinker task lamp
  g.box(58, FLOOR2 + 11, 46, 64, FLOOR2 + 15, 50, goldBrass, 'metal');
  addLamp(g, 72, FLOOR2 + 11, 48, iron, agedBrass, lampGlow);
  // 2F North horology parts cabinet
  g.box(50, FLOOR2 + 1, SH_Z0 + 3, 86, FLOOR2 + 24, SH_Z0 + 8, darkTimber, 'timber');
  g.box(52, FLOOR2 + 12, SH_Z0 + 8, 84, FLOOR2 + 14, SH_Z0 + 9, agedBrass, 'metal');

  // =========================================================================
  // 9. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 9A. `tinker_signboard_gear`: Cantilevered South Brass Chronometer Gear Signboard
  // Stationary forged-iron bracket projecting from South 2F wall at x = DOOR_CX (73), y = 43
  g.box(DOOR_CX - 1, 42, SH_Z1, DOOR_CX + 1, 44, SH_Z1 + 5, iron, 'metal');
  g.box(DOOR_CX - 1, 39, SH_Z1, DOOR_CX + 1, 42, SH_Z1 + 2, iron, 'metal');
  // Movable toothed brass gear & monocle clock dial (materialKey = SIGN_GEAR_KEY)
  g.box(DOOR_CX - 6, 42, SH_Z1 + 4, DOOR_CX + 6, 44, SH_Z1 + 5, agedBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 1, 37, SH_Z1 + 4, DOOR_CX + 1, 49, SH_Z1 + 5, agedBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 4, 39, SH_Z1 + 4, DOOR_CX + 4, 47, SH_Z1 + 5, goldBrass, SIGN_GEAR_KEY);
  g.box(DOOR_CX - 2, 41, SH_Z1 + 5, DOOR_CX + 2, 45, SH_Z1 + 6, lampGlow, SIGN_GEAR_KEY);

  // 9B. `tinker_grinding_turntable`: East Conservatory Brass Optical Grinding Turntable
  // Stationary cast-iron pedestal base anchored to floor at x = 104..112, z = 50..58
  g.box(104, 1, 50, 112, 9, 58, iron, 'metal');
  g.box(107, 10, 53, 109, 12, 55, iron, 'metal');
  // Movable brass grinding platter & crystal lens chuck (materialKey = TURNTABLE_KEY)
  g.box(103, 11, 49, 113, 12, 59, agedBrass, TURNTABLE_KEY);
  g.box(105, 13, 51, 111, 14, 57, goldBrass, TURNTABLE_KEY);
  g.box(107, 15, 53, 109, 16, 55, lampGlow, TURNTABLE_KEY);

  // =========================================================================
  // 10. RECESSED COPPER-MULLIONED WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmGlassTint = 0xd8d2b0;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, redCopper, 'metal');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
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
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, redCopper, 'metal');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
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

  // South 1F Bay Showcase Front Glazing (x = 28..52, y = 10..26, z = SH_Z1 + 5)
  g.clearBox(28, 10, SH_Z1 + 4, 52, 26, SH_Z1 + 6);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(40), toLocalY(18), toLocalZ(SH_Z1 + 5)]),
    size: Object.freeze([2.5, 1.7]),
    rotation: Object.freeze([0, 0, 0]),
    tint: warmGlassTint,
    opacity: 0.36,
  }));

  // South 2F Horology Studio Windows (flanking signboard gear at x = 73)
  carveWindowZ(28, 42, FLOOR2 + 10, FLOOR2 + 24, SH_Z1 - 1, 1);
  carveWindowZ(48, 60, FLOOR2 + 10, FLOOR2 + 24, SH_Z1 - 1, 1);
  carveWindowZ(82, 92, FLOOR2 + 10, FLOOR2 + 24, SH_Z1 - 1, 1);

  // North 1F & 2F Workshop Windows
  carveWindowZ(30, 44, 10, 24, SH_Z0 + 1, -1);
  carveWindowZ(72, 86, 10, 24, SH_Z0 + 1, -1);
  carveWindowZ(30, 44, FLOOR2 + 10, FLOOR2 + 24, SH_Z0 + 1, -1);
  carveWindowZ(72, 86, FLOOR2 + 10, FLOOR2 + 24, SH_Z0 + 1, -1);

  // East Conservatory Glazed Side Windows (East wall x = EC_X1 - 1)
  carveWindowX(EC_X1 - 1, 42, 60, 14, 30, 1);
  carveWindowX(EC_X1 - 1, 68, 86, 14, 30, 1);

  // =========================================================================
  // 11. BRACKETED TEAL & BURGUNDY SHOP BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South solid pier at x = 23 (West corner) & North solid pier at x = 58 (between North windows 30..44 and 72..86)
  g.box(20, 64, SH_Z1 + 3, 26, 65, SH_Z1 + 3, iron, 'metal');
  g.box(21, 64, SH_Z1, 21, 65, SH_Z1 + 3, iron, 'metal');
  g.box(25, 64, SH_Z1, 25, 65, SH_Z1 + 3, iron, 'metal');

  g.box(55, 64, SH_Z0 - 3, 61, 65, SH_Z0 - 3, iron, 'metal');
  g.box(56, 64, SH_Z0 - 3, 56, 65, SH_Z0, iron, 'metal');
  g.box(60, 64, SH_Z0 - 3, 60, 65, SH_Z0, iron, 'metal');

  // West 2F solid pier (x = SH_X0 - 3, z = 40, North of chimney 56..68) & East 2F solid pier (x = SH_X1 + 3, z = 62)
  g.box(SH_X0 - 3, 64, 36, SH_X0 - 3, 65, 44, iron, 'metal');
  g.box(SH_X0 - 3, 64, 37, SH_X0, 65, 37, iron, 'metal');
  g.box(SH_X0 - 3, 64, 43, SH_X0, 65, 43, iron, 'metal');

  g.box(SH_X1 + 3, 64, 58, SH_X1 + 3, 65, 66, iron, 'metal');
  g.box(SH_X1, 64, 59, SH_X1 + 3, 65, 59, iron, 'metal');
  g.box(SH_X1, 64, 65, SH_X1 + 3, 65, 65, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(23), toLocalY(64), toLocalZ(SH_Z1 + 3)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(64), toLocalZ(SH_Z0 - 3)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerBurgundy,
      pin: 'top',
      amplitude: 0.10,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SH_X0 - 3), toLocalY(64), toLocalZ(40)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerBurgundy,
      pin: 'top',
      amplitude: 0.10,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SH_X1 + 3), toLocalY(64), toLocalZ(62)]),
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

  // Bind named movable submesh buffers, children, and getObjectByName(node)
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
