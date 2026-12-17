/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_lakeside_angler_net_boathouse.js
 * Phase 3B (Wave P3B14 Seat 1) Reworked Rural Building Module:
 * `c5_rur_lakeside_angler_net_boathouse` - 临水吊脚晒网渔屋
 * (Lakeside Stilted Net-Drying Angler Boathouse).
 *
 * Phase 3B Repairs & Lakeside Angler Boathouse Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Shoreline apron (0.0m) connects directly to the stilted pier catwalk &
 *         tackle workshop floor (0.80m) via an 8-step solid timber pier staircase.
 *       - 1F tackle workshop & boat-slip catwalk (0.80m) connects directly to the
 *         2F jettied net-mending loft & drying gallery (4.20m) via a continuous
 *         1.60m-wide 34-step solid-riser oak staircase with generous stairwell
 *         cutout, >= 3.0m clear headroom, and solidly seated balustrades on uncut
 *         2F slab (`levels: [0, 0.8, 4.2]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - Primary South angler pier portal (2.00m wide x 2.60m high) flanked by
 *         warm brass storm lanterns.
 *       - Open West waterfront boat-slip arch portal (2.80m wide x 3.00m high)
 *         and 2F cantilevered net-drying balcony doorway.
 *  3. Authentic lakeside timber craft, 3D `waterLayout` v2 & nocturnal angler glow:
 *       - Tarred-oak damp-proof pilings, weathered grey-cedar plank siding, steep
 *         sea-slate shingle pitched roof, cantilevered 2F net-drying gallery, East
 *         stone fish-smoking hearth with true continuous hollow vertical chimney flue,
 *         moored oak fishing skiff, and dry-carved cobblestone boat slip registered
 *         strictly via 3D `waterLayout` v2 (strictly zero baked water voxels).
 *       - Warm amber night illumination from brass storm lanterns, fish-smoker embers,
 *         tackle bench lamp, and 2F net-mending loft lamp.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `boathouse_hoist_pulley`: forged-iron gable hoist pulley & rope block.
 *       - `boathouse_pier_lantern`: swaying brass storm lantern above the boat-slip arch.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`) so
 *     `readAtomicSpec(entry)` passes without calling `build()`, plus flush ground
 *     seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_rur_lakeside_angler_net_boathouse';

const VS = 0.10; // 100mm lakeside timber & fieldstone craft
const GRID_W = 136; // 13.60m width
const GRID_H = 112; // 11.20m height
const GRID_D = 122; // 12.20m depth

const GRADE = 0; // 0.00m lakebed slipway & shoreline apron
const DECK = 8; // 0.80m stilted pier catwalk & tackle workshop deck
const FLOOR2 = 42; // 4.20m jettied 2F angler loft & net-drying gallery
const EAVES = 74; // 7.40m steep sea-slate shingle eave plate
const RIDGE = 100; // 10.00m boathouse ridge
const CHIM_TOP = 106; // 10.60m East stone fish-smoker chimney crown

const MID = 68; // X centerline (6.80m)
const MID_Z = 61; // Z centerline (6.10m)

// Main Boathouse Footprint (X: 20..116, Z: 24..96)
const BH_X0 = 20;
const BH_X1 = 116;
const BH_Z0 = 24;
const BH_Z1 = 96;

// West Covered Boat Slip (X: 22..56, Z: 30..96)
const SLIP_X0 = 22;
const SLIP_X1 = 56;
const SLIP_Z0 = 30;
const SLIP_Z1 = 96;

// Primary South Pier Entry Portal (East half of South facade, center = 87)
const DOOR_CX = 87;
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 26; // 2.60m clear height

// East Interior Oak Staircase (1F DECK=8 -> 2F FLOOR2=42)
const STAIR_X0 = 96;
const STAIR_X1 = 111; // 1.60m clear width
const STAIR_Z_START = 85; // 34 steps: z=85 (y=9) -> z=52 (y=42)

// East Fish-Smoking Stone Hearth & Hollow-Flue Chimney Stack
const CHIM_X0 = 113;
const CHIM_X1 = 123;
const CHIM_Z0 = 54;
const CHIM_Z1 = 66;
const FLUE_X0 = 116;
const FLUE_X1 = 120;
const FLUE_Z0 = 58;
const FLUE_Z1 = 62;

// Movable child submesh keys
const HOIST_KEY = 'boathouse_hoist_pulley';
const PIER_LANTERN_KEY = 'boathouse_pier_lantern';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

// Canonical 3D waterLayout v2 for the dry-carved West covered boat slip (zero baked water voxels)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'boathouse_west_boat_slip',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(SLIP_X0 + 2), toLocalZ(SLIP_Z0 + 2)]),
        Object.freeze([toLocalX(SLIP_X1 - 2), toLocalZ(SLIP_Z0 + 2)]),
        Object.freeze([toLocalX(SLIP_X1 - 2), toLocalZ(SLIP_Z1 + 6)]),
        Object.freeze([toLocalX(SLIP_X0 + 2), toLocalZ(SLIP_Z1 + 6)]),
      ]),
      bottomY: 0.1,
      levelY: 0.5,
      rimY: toLocalY(DECK),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([]),
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'boathouse_west_boat_slip',
  kind: 'covered_lakeside_boat_slip',
  dryCarved: true,
  floorY: 0.1,
  waterLevelY: 0.5,
  rimY: toLocalY(DECK),
  bounds: Object.freeze({
    minX: toLocalX(SLIP_X0 + 2),
    maxX: toLocalX(SLIP_X1 - 2),
    minY: 0.1,
    maxY: toLocalY(DECK),
    minZ: toLocalZ(SLIP_Z0 + 2),
    maxZ: toLocalZ(SLIP_Z1 + 6),
  }),
  inlet: Object.freeze({
    x: toLocalX(39),
    y: 0.5,
    z: toLocalZ(SLIP_Z1 + 4),
    source: 'lakeside_cove_channel',
  }),
  outlet: Object.freeze({
    x: toLocalX(39),
    y: 0.1,
    z: toLocalZ(SLIP_Z0 + 4),
    target: 'slipway_grate_drain',
  }),
});

const SMOKER_HEARTH_SPEC = Object.freeze({
  id: 'boathouse_east_fish_smoker_hearth',
  roomId: 'tackle_workshop_and_smoker_1f',
  kind: 'stone_fish_smoker_hearth',
  firebox: Object.freeze({
    x: toLocalX(113),
    y: toLocalY(DECK + 4),
    z: toLocalZ(60),
    minX: toLocalX(110),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(DECK + 1),
    maxY: toLocalY(DECK + 14),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 - 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + 7),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '临水吊脚晒网渔屋',
  nameEn: 'Lakeside Stilted Net-Drying Angler Boathouse',
  buildingRole: 'lakeside_angler_boathouse',
  polityId: 'kingdom_greyharbor_south',
  lore: '伸向湖湾浅滩的双层吊脚挑楼渔家船屋，下层防潮黑橡木桩与干砌船坞滑道旁系靠木舢板，东翼设渔具工坊与熏鱼石灶，上层风化灰杉挑廊垂挂晾晒渔网与暖光防风马灯。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 9.6, depth: 7.2 }),
  waterBasin: WATER_BASIN_SPEC,
  waterLayout,
  palette: Object.freeze({
    stoneDeep: 0x4c5259,
    plinthMid: 0x616870,
    cobbleSlip: 0x5c5b56,
    timberTar: 0x3b2f26,
    timberWeathered: 0x6b5a4b,
    timberCedarGrey: 0x7a736a,
    timberPlank: 0x8c735b,
    wallPlaster: 0xd9d2c3,
    shingleMain: 0x4b5c66,
    shingleAlt: 0x3b4a52,
    shutterTeal: 0x3c5f69,
    netHemp: 0xb8a482,
    sailBlue: 0x446b7d,
    skiffWood: 0x996d45,
    iron: 0x343a42,
    brass: 0xc49543,
    lanternGlow: 0xffcf70,
    hearthGlow: 0xff6e29,
  }),
});

export const facadePlan = Object.freeze({
  style: 'greyharbor_stilted_weathered_cedar_lakeside_boathouse',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'west_waterfront_boat_slip_arch_with_swaying_storm_lantern',
        'east_stilted_pier_stairs_and_hollowed_angler_portal',
        'cantilevered_2f_net_drying_balcony_with_hemp_nets_and_hoist_pulley',
        'steep_sea_slate_shingle_gable_roof',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tarred_oak_pilings_and_fieldstone_embankment',
        'weathered_grey_cedar_plank_siding_and_shuttered_windows',
        'draped_hemp_fishing_net_rack',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'covered_boat_slip_timber_colonade_and_oar_rack',
        'jettied_2f_cedar_loft_with_teal_shuttered_window',
        'sailcloth_drying_awning_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'tall_fieldstone_fish_smoker_chimney_with_hollow_flue',
        'covered_firewood_and_creel_rack',
        '2f_loft_window_and_hemp_net_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'lakeside_angler_net_boathouse',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 0.8, 4.2]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  waterBasin: WATER_BASIN_SPEC,
  waterLayout,
  facilities: Object.freeze({
    hearths: Object.freeze([SMOKER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(DECK),
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: DECK,
    cellZ: BH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: BH_X0,
    b: BH_X1,
    c: BH_Z0,
    d: BH_Z1,
    mid: DOOR_CX,
    grade: DECK,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 0.8,
        rooms: Object.freeze(['shoreline_slipway_apron']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 0.8,
        clearHeightM: 3.3,
        rooms: Object.freeze(['boat_slip_catwalk', 'tackle_workshop_and_smoker_1f']),
      }),
      Object.freeze({
        level: 2,
        elevationM: 4.2,
        clearHeightM: 3.1,
        rooms: Object.freeze(['upper_net_mending_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(DOOR_CX),
      floorY: toLocalY(DECK),
      clearWidthM: 2.0,
      clearHeightM: 2.6,
    }),
    pierStaircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(76),
      maxX: toLocalX(98),
      minZ: toLocalZ(103),
      maxZ: toLocalZ(110),
      riseMeters: 0.8,
      clearWidthM: 2.2,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(52),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.4,
      clearWidthM: 1.6,
      headroomM: 3.0,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'shoreline_slipway_apron',
      name: '湖岸砾石船台与登栈踏步',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(DECK),
      bounds: Object.freeze({
        minX: toLocalX(BH_X0),
        maxX: toLocalX(BH_X1),
        minY: 0,
        maxY: toLocalY(DECK),
        minZ: toLocalZ(96),
        maxZ: toLocalZ(114),
      }),
      features: Object.freeze([
        'dry_carved_cobblestone_boat_slip',
        'moored_oak_fishing_skiff',
        'timber_pier_entry_stairs',
      ]),
    }),
    Object.freeze({
      id: 'tackle_workshop_and_smoker_1f',
      name: '一楼渔具栈桥工坊与熏鱼石灶',
      floor: 1,
      floorY: toLocalY(DECK),
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(56),
        maxX: toLocalX(BH_X1 - 3),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(BH_Z0 + 3),
        maxZ: toLocalZ(BH_Z1 - 3),
      }),
      features: Object.freeze([
        'east_stone_fish_smoker_hearth_with_hollow_flue',
        'angler_tackle_workbench_and_creels',
        'east_oak_staircase_to_2f_loft',
      ]),
    }),
    Object.freeze({
      id: 'upper_net_mending_loft',
      name: '二楼补网储藏阁楼与晒网挑廊',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(BH_X0 + 3),
        maxX: toLocalX(BH_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(BH_Z0 + 3),
        maxZ: toLocalZ(BH_Z1 + 8),
      }),
      features: Object.freeze([
        'net_mending_table_and_cork_floats',
        'angler_bunk_and_sea_chest',
        'cantilevered_south_net_drying_balcony',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(68), toLocalY(79), toLocalZ(BH_Z1 + 6)]),
    speed: 0.75,
    amplitude: 0.16,
    phase: 0.2,
    description: '南山墙悬挑吊网滑轮组',
  }),
  Object.freeze({
    node: PIER_LANTERN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(39), toLocalY(38), toLocalZ(BH_Z1 + 4)]),
    speed: 1.15,
    amplitude: 0.14,
    phase: 1.1,
    description: '西侧船坞水门防风黄铜渔灯',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'rural_lakeside_boathouse',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_boathouse_pier_portal',
      label: '南面栈桥渔屋主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK + 12), z: toLocalZ(BH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK), z: toLocalZ(BH_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_fish_smoker_hearth',
      label: '东墙熏鱼石灶与烤鱼架',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(DECK), z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(DECK + 9), z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(DECK), z: toLocalZ(60) }) }),
    }),
    Object.freeze({
      id: 'sock_net_mending_bench_2f',
      label: '二楼补网与渔具修整工作台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR2), z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR2 + 9), z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR2), z: toLocalZ(66) }) }),
    }),
    Object.freeze({
      id: 'sock_hoist_pulley_control',
      label: '山墙吊网滑轮拉绳机构',
      part: HOIST_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: toLocalY(FLOOR2), z: toLocalZ(BH_Z1 + 4) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: toLocalY(72), z: toLocalZ(BH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(68), y: toLocalY(FLOOR2), z: toLocalZ(BH_Z1 + 1) }) }),
    }),
    Object.freeze({
      id: 'sock_pier_lantern_control',
      label: '船坞水门防风渔灯悬臂',
      part: PIER_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(60), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 2) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(39), y: toLocalY(32), z: toLocalZ(BH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 4) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_boathouse_pier_portal',
      kind: 'door',
      socket: 'sock_boathouse_pier_portal',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(DECK + 12), toLocalZ(BH_Z1)]),
    }),
    Object.freeze({
      id: 'station_fish_smoker_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_fish_smoker_hearth',
      at: Object.freeze([toLocalX(111), toLocalY(DECK + 9), toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'station_net_mending_bench',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_net_mending_bench_2f',
      at: Object.freeze([toLocalX(52), toLocalY(FLOOR2 + 9), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'control_hoist_pulley',
      kind: 'control',
      node: HOIST_KEY,
      socket: 'sock_hoist_pulley_control',
      at: Object.freeze([toLocalX(68), toLocalY(72), toLocalZ(BH_Z1 + 6)]),
    }),
    Object.freeze({
      id: 'control_pier_lantern',
      kind: 'control',
      node: PIER_LANTERN_KEY,
      socket: 'sock_pier_lantern_control',
      at: Object.freeze([toLocalX(39), toLocalY(32), toLocalZ(BH_Z1 + 4)]),
    }),
  ]),
});

function addStormLantern(g, lx, ly, lz, ironFn, brassFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, brassFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 6, lz + 1, ironFn, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (kind first!)
  const stoneDeep = paint('ashlar', P.stoneDeep, { grain: 0.07, mortar: 0.05 });
  const plinthMid = paint('ashlar', P.plinthMid, { grain: 0.06, mortar: 0.05 });
  const cobble = paint('ashlar', P.cobbleSlip, { grain: 0.06, mortar: 0.05 });
  const timberTar = paint('timber', P.timberTar, { grain: 0.06 });
  const plank = paint('timber', P.timberPlank, { grain: 0.06 });
  const skiffWood = paint('timber', P.skiffWood, { grain: 0.06 });
  const shutterTeal = paint('timber', P.shutterTeal, { grain: 0.05 });
  const iron = paint('metal', P.iron, { grain: 0.04 });
  const brass = paint('metal', P.brass, { grain: 0.05 });
  const hempNet = paint('plaster', P.netHemp, { grain: 0.06 });
  const hearthGlow = (x, y, z) => shadeColorHex(P.hearthGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lanternGlow = (x, y, z) => shadeColorHex(P.lanternGlow, (((x + y + z) % 3) - 1) * 0.03);

  // Coarse horizontal weathered grey-cedar plank siding (greedy-mesh friendly)
  const cedarSiding = (x, y, z) => {
    const band = Math.floor(y / 3);
    const seg = Math.floor((x + z) / 20);
    return (((band + seg) & 1) === 0) ? P.timberCedarGrey : P.timberWeathered;
  };
  const slateShingle = (x, y, z) => (((Math.floor((x + z) / 8) + Math.floor(y / 2)) & 1) === 0 ? P.shingleMain : P.shingleAlt);

  // =========================================================================
  // 1. LAKEBED COBBLESTONE SLIPWAY & SHORELINE EMBANKMENT (y = 0, bufMinY === 0)
  // =========================================================================
  // Ground slab covering entire footprint + South waterfront pier landing
  g.box(BH_X0 - 2, GRADE, BH_Z0 - 2, BH_X1 + 8, GRADE, BH_Z1 + 18, stoneDeep, 'ashlar');
  // Dry-carved cobblestone boat slip floor (West bay, strictly zero baked water voxels)
  g.box(SLIP_X0, GRADE, SLIP_Z0, SLIP_X1, GRADE, SLIP_Z1 + 8, cobble, 'ashlar');
  // Timber slipway rollers & moored oak fishing skiff resting on rollers
  for (let rz = 40; rz <= 88; rz += 12) {
    g.box(28, 1, rz, 50, 1, rz + 1, timberTar, 'timber');
  }
  // Moored oak fishing skiff hull (x = 34..44, z = 48..76, y = 2..5)
  g.box(34, 2, 48, 44, 5, 76, skiffWood, 'timber');
  g.clearBox(36, 3, 51, 42, 6, 73);
  g.box(36, 4, 58, 42, 4, 60, plank, 'timber'); // rowing bench
  g.box(36, 4, 68, 42, 4, 70, plank, 'timber');

  // =========================================================================
  // 2. DAMP-PROOF TARRED-OAK PILINGS & STILTED PIER CATWALK (DECK = 8, 0.80m)
  // =========================================================================
  // Tarred-oak pilings supporting pier deck & boat-slip perimeter (y = 1..DECK)
  const pilingXs = [20, 56, 76, 96, 114];
  const pilingZs = [24, 48, 72, 96, 102];
  for (const px of pilingXs) {
    for (const pz of pilingZs) {
      if (px === 20 && pz === 102) continue;
      g.box(px, 1, pz, px + 2, DECK - 1, pz + 2, timberTar, 'timber');
    }
  }
  // North stone embankment wall behind boat slip (y = 1..DECK)
  g.box(BH_X0, 1, BH_Z0, BH_X1, DECK, SLIP_Z0, plinthMid, 'ashlar');
  // East tackle workshop & pier catwalk plank deck (X: 56..116, Z: 24..103, y = 7..8)
  g.box(56, DECK - 1, BH_Z0, BH_X1, DECK, BH_Z1 + 7, plank, 'timber');
  // West narrow boat-slip mooring catwalk (X: 20..24, Z: 24..96, y = 7..8)
  g.box(BH_X0, DECK - 1, BH_Z0, SLIP_X0 + 2, DECK, BH_Z1, plank, 'timber');
  // North boat-slip head catwalk connecting West & East catwalks (Z: 24..32, y = 7..8)
  g.box(BH_X0, DECK - 1, BH_Z0, BH_X1, DECK, SLIP_Z0 + 2, plank, 'timber');

  // Continuous 8-step timber shoreline pier stairs (0.0m -> 0.80m) centered on DOOR_CX = 87
  for (let step = 0; step < DECK; step += 1) {
    const sy = 1 + step;
    const sz = 110 - step; // step 0: z=110, y=1; step 7: z=103, y=8 (flush with pier deck)
    g.box(76, 1, sz, 98, sy, sz, plank, 'timber');
    g.box(74, 1, sz, 75, sy + 5, sz, timberTar, 'timber');
    g.box(99, 1, sz, 100, sy + 5, sz, timberTar, 'timber');
  }
  // Mooring bollards with warm angler lanterns flanking pier stairs
  g.box(74, 1, 111, 75, 13, 112, timberTar, 'timber');
  g.box(99, 1, 111, 100, 13, 112, timberTar, 'timber');
  addStormLantern(g, 74, 14, 112, iron, brass, lanternGlow);
  addStormLantern(g, 100, 14, 112, iron, brass, lanternGlow);

  // =========================================================================
  // 3. 1F & JETTIED 2F WEATHERED GREY-CEDAR BOATHOUSE SHELL
  // =========================================================================
  // 1F outer cedar walls (y = DECK + 1 .. FLOOR2)
  g.box(BH_X0, DECK + 1, BH_Z0, BH_X1, FLOOR2, BH_Z1, cedarSiding, 'timber');
  g.clearBox(BH_X0 + 3, DECK + 1, BH_Z0 + 3, BH_X1 - 3, FLOOR2 - 1, BH_Z1 - 3);
  // Open West boat slip below y = DECK + 1 cleanly down to cobblestone slipway
  g.clearBox(SLIP_X0 + 2, 1, SLIP_Z0 + 2, SLIP_X1 - 1, FLOOR2 - 1, BH_Z1 + 3);

  // Open South Waterfront Boat-Slip Arch Portal (2.80m wide x 3.00m high, zero glass)
  g.clearBox(26, 1, BH_Z1 - 4, 54, 30, BH_Z1 + 5);
  g.box(24, 1, BH_Z1 - 1, 25, 32, BH_Z1 + 1, timberTar, 'timber');
  g.box(55, 1, BH_Z1 - 1, 56, 32, BH_Z1 + 1, timberTar, 'timber');
  g.box(24, 31, BH_Z1 - 1, 56, 33, BH_Z1 + 2, timberTar, 'timber');

  // Jettied 2F Weathered-Cedar Loft Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(BH_X0, FLOOR2 + 1, BH_Z0, BH_X1, EAVES, BH_Z1, cedarSiding, 'timber');
  g.clearBox(BH_X0 + 3, FLOOR2 + 1, BH_Z0 + 3, BH_X1 - 3, EAVES - 1, BH_Z1 - 3);
  // Tarred-oak corner posts & belt-course timber trim
  for (const [cx, cz] of [[BH_X0, BH_Z0], [BH_X1 - 2, BH_Z0], [BH_X0, BH_Z1 - 2], [BH_X1 - 2, BH_Z1 - 2]]) {
    g.box(cx, DECK + 1, cz, cx + 2, EAVES, cz + 2, timberTar, 'timber');
  }
  g.box(BH_X0 - 1, FLOOR2 - 1, BH_Z0 - 1, BH_X1 + 1, FLOOR2, BH_Z1 + 1, timberTar, 'timber');
  g.clearBox(BH_X0 + 2, FLOOR2 - 1, BH_Z0 + 2, BH_X1 - 2, FLOOR2, BH_Z1 - 2);

  // =========================================================================
  // 4. SECOND FLOOR SLAB (y = 41..42), CANTILEVERED NET BALCONY & 1F->2F STAIRS
  // =========================================================================
  // 2F loft floor slab + cantilevered South net-drying balcony (z = 96..103)
  g.box(BH_X0 + 2, FLOOR2 - 1, BH_Z0 + 2, BH_X1 - 2, FLOOR2, BH_Z1 + 7, plank, 'timber');
  // Tarred-oak corbel brackets supporting cantilevered South balcony
  for (const bx of [24, 56, 76, 110]) {
    g.box(bx, FLOOR2 - 5, BH_Z1, bx + 2, FLOOR2 - 2, BH_Z1 + 5, timberTar, 'timber');
    g.box(bx, FLOOR2 - 2, BH_Z1, bx + 2, FLOOR2 - 1, BH_Z1 + 7, timberTar, 'timber');
  }
  // 2F cantilevered South balcony timber railing & drying rail posts
  g.box(BH_X0 + 2, FLOOR2 + 1, BH_Z1 + 6, BH_X1 - 2, FLOOR2 + 8, BH_Z1 + 7, timberTar, 'timber');
  g.box(BH_X0 + 2, FLOOR2 + 1, BH_Z1, BH_X0 + 3, FLOOR2 + 8, BH_Z1 + 7, timberTar, 'timber');
  g.box(BH_X1 - 3, FLOOR2 + 1, BH_Z1, BH_X1 - 2, FLOOR2 + 8, BH_Z1 + 7, timberTar, 'timber');
  // Open 2F doorway onto South net-drying balcony (zero glass)
  g.clearBox(60, FLOOR2 + 1, BH_Z1 - 4, 76, FLOOR2 + 24, BH_Z1 + 3);

  // Continuous 1F (DECK=8) -> 2F (FLOOR2=42) Solid-Riser Oak Staircase (East Bay)
  g.clearBox(STAIR_X0, FLOOR2 - 1, 52, STAIR_X1, FLOOR2 + 30, STAIR_Z_START + 2);
  const riseSteps = FLOOR2 - DECK; // 34
  for (let step = 0; step < riseSteps; step += 1) {
    const sy = DECK + 1 + step;
    const sz = STAIR_Z_START - step; // step 0: z=85, y=9; step 33: z=52, y=42 (flush with 2F slab)
    if (sy > DECK + 1) {
      g.box(STAIR_X0, DECK + 1, sz, STAIR_X1, sy - 1, sz, timberTar, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, plank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, timberTar, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, timberTar, 'timber');
  }
  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=94, z=88)
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 52, STAIR_X0 - 2, FLOOR2 + 9, 88, plank, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 52, STAIR_X0 - 2, FLOOR2 + 10, 88, timberTar, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 88, STAIR_X1, FLOOR2 + 9, 88, plank, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 88, STAIR_X1, FLOOR2 + 10, 88, timberTar, 'timber');

  // =========================================================================
  // 5. PRIMARY SOUTH PIER ENTRY PORTAL (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2); // 77
  const doorX1 = DOOR_CX + Math.floor(DOOR_W / 2); // 97
  g.box(doorX0 - 2, DECK + 1, BH_Z1, doorX0 - 1, DECK + DOOR_H + 2, BH_Z1 + 1, timberTar, 'timber');
  g.box(doorX1 + 1, DECK + 1, BH_Z1, doorX1 + 2, DECK + DOOR_H + 2, BH_Z1 + 1, timberTar, 'timber');
  g.box(doorX0 - 3, DECK + DOOR_H + 1, BH_Z1, doorX1 + 3, DECK + DOOR_H + 3, BH_Z1 + 2, timberTar, 'timber');
  g.clearBox(doorX0, DECK + 1, BH_Z1 - 4, doorX1, DECK + DOOR_H, BH_Z1 + 5);
  // Warm brass storm lanterns flanking South pier entrance
  addStormLantern(g, doorX0 - 3, DECK + 17, BH_Z1 + 2, iron, brass, lanternGlow);
  addStormLantern(g, doorX1 + 3, DECK + 17, BH_Z1 + 2, iron, brass, lanternGlow);

  // =========================================================================
  // 6. STEEP SEA-SLATE SHINGLE GABLE ROOF & OVERHANGING HOIST BEAM
  // =========================================================================
  const roofHalfX = Math.floor((BH_X1 - BH_X0) / 2) + 4; // 52
  for (let dx = 0; dx <= roofHalfX; dx += 1) {
    const ry = EAVES + Math.floor(((roofHalfX - dx) * (RIDGE - EAVES)) / roofHalfX);
    g.box(MID - dx, ry, BH_Z0 - 3, MID - dx, ry + 2, BH_Z1 + 6, slateShingle, 'tile');
    g.box(MID + dx, ry, BH_Z0 - 3, MID + dx, ry + 2, BH_Z1 + 6, slateShingle, 'tile');
    if (ry > EAVES + 1 && dx <= roofHalfX - 4) {
      g.box(MID - dx, EAVES + 1, BH_Z0, MID - dx, ry, BH_Z0 + 2, cedarSiding, 'timber');
      g.box(MID + dx, EAVES + 1, BH_Z0, MID + dx, ry, BH_Z0 + 2, cedarSiding, 'timber');
      g.box(MID - dx, EAVES + 1, BH_Z1 - 2, MID - dx, ry, BH_Z1, cedarSiding, 'timber');
      g.box(MID + dx, EAVES + 1, BH_Z1 - 2, MID + dx, ry, BH_Z1, cedarSiding, 'timber');
    }
  }
  // Heavy tarred-oak ridge beam
  g.box(MID - 1, RIDGE + 1, BH_Z0 - 4, MID + 1, RIDGE + 3, BH_Z1 + 7, timberTar, 'timber');

  // =========================================================================
  // 7. EAST STONE FISH-SMOKER HEARTH (HOLLOW FLUE) & 1F/2F FURNISHINGS
  // =========================================================================
  // External East fieldstone fish-smoker chimney stack (CHIM_X0..CHIM_X1, CHIM_Z0..CHIM_Z1)
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, plinthMid, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, stoneDeep, 'ashlar');
  // 1F interior smoker firebox & glowing alder embers
  g.box(109, DECK + 1, 56, 114, DECK + 14, 64, plinthMid, 'ashlar');
  g.clearBox(108, DECK + 3, 58, 115, DECK + 11, 62);
  g.box(110, DECK + 2, 58, 115, DECK + 4, 62, hearthGlow, 'emissive');
  // Continuous unobstructed hollow vertical smoke flue
  g.clearBox(FLUE_X0, DECK + 7, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Tackle workbench, rod racks & wicker fish creels
  g.box(64, DECK + 1, 44, 86, DECK + 9, 54, plank, 'timber');
  addStormLantern(g, 75, DECK + 10, 49, iron, brass, lanternGlow);
  g.box(62, DECK + 1, 30, 74, DECK + 8, 36, hempNet, 'plaster');

  // 2F Net-mending table, cork-float crates, angler bunk & warm loft lamp
  g.box(40, FLOOR2 + 1, 48, 66, FLOOR2 + 9, 58, plank, 'timber');
  g.box(44, FLOOR2 + 10, 50, 56, FLOOR2 + 11, 56, hempNet, 'plaster');
  addStormLantern(g, 60, FLOOR2 + 10, 53, iron, brass, lanternGlow);
  // 2F Angler bunk bed (Northwest loft corner)
  g.box(26, FLOOR2 + 1, 30, 40, FLOOR2 + 7, 46, timberTar, 'timber');
  g.box(28, FLOOR2 + 7, 32, 38, FLOOR2 + 8, 44, shutterTeal, 'timber');

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 8A. `boathouse_hoist_pulley`: South Gable Cantilevered Hoist Pulley Block
  // Stationary tarred-oak hoist beam projecting out from South gable at x = MID (68), y = 80
  g.box(MID - 1, 79, BH_Z1, MID + 1, 81, BH_Z1 + 8, timberTar, 'timber');
  // Movable forged-iron pulley wheel & hanging hemp rope hook (materialKey = HOIST_KEY)
  g.box(MID - 2, 75, BH_Z1 + 5, MID + 2, 79, BH_Z1 + 7, iron, HOIST_KEY);
  g.box(MID, 69, BH_Z1 + 6, MID, 75, BH_Z1 + 6, hempNet, HOIST_KEY);
  g.box(MID - 1, 67, BH_Z1 + 6, MID + 1, 69, BH_Z1 + 6, brass, HOIST_KEY);

  // 8B. `boathouse_pier_lantern`: Swaying Brass Storm Lantern over West Boat-Slip Arch
  // Stationary iron cantilever arm projecting above boat-slip portal (x = 39, y = 38)
  g.box(38, 37, BH_Z1, 40, 39, BH_Z1 + 5, iron, 'metal');
  // Movable brass storm lantern chain & glowing housing (materialKey = PIER_LANTERN_KEY)
  g.box(39, 34, BH_Z1 + 4, 39, 37, BH_Z1 + 4, iron, PIER_LANTERN_KEY);
  g.box(37, 30, BH_Z1 + 2, 41, 34, BH_Z1 + 6, lanternGlow, PIER_LANTERN_KEY);
  g.box(38, 29, BH_Z1 + 3, 40, 29, BH_Z1 + 5, brass, PIER_LANTERN_KEY);

  // =========================================================================
  // 9. RECESSED SHUTTERED LAKESIDE WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmAmberGlass = 0xdccaa2;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, shutterTeal, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmAmberGlass,
      opacity: 0.40,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, shutterTeal, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmAmberGlass,
      opacity: 0.40,
    }));
  }

  // South 1F Tackle Window (East of South Portal) & South 2F Loft Windows
  carveWindowZ(102, 111, DECK + 10, DECK + 22, BH_Z1 - 1, 1);
  carveWindowZ(32, 46, FLOOR2 + 10, FLOOR2 + 22, BH_Z1 - 1, 1);
  carveWindowZ(84, 98, FLOOR2 + 10, FLOOR2 + 22, BH_Z1 - 1, 1);
  // North 1F & 2F Shuttered Windows
  carveWindowZ(34, 48, FLOOR2 + 10, FLOOR2 + 22, BH_Z0 + 1, -1);
  carveWindowZ(82, 96, DECK + 10, DECK + 22, BH_Z0 + 1, -1);
  carveWindowZ(82, 96, FLOOR2 + 10, FLOOR2 + 22, BH_Z0 + 1, -1);
  // West & East 2F Loft Windows
  carveWindowX(BH_X0 + 1, 44, 58, FLOOR2 + 10, FLOOR2 + 22, -1);
  carveWindowX(BH_X1 - 1, 72, 84, FLOOR2 + 10, FLOOR2 + 22, 1);

  // =========================================================================
  // 10. DRAPED HEMP FISHING NETS & SAILCLOTH AWNINGS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F balcony rail net-drying crossbars at x = 32 & x = 104 (z = BH_Z1 + 8, below balcony rail)
  for (const nx of [32, 104]) {
    g.box(nx - 5, FLOOR2 + 7, BH_Z1 + 8, nx + 5, FLOOR2 + 8, BH_Z1 + 8, timberTar, 'timber');
    g.box(nx - 4, FLOOR2 + 7, BH_Z1 + 6, nx - 4, FLOOR2 + 8, BH_Z1 + 8, timberTar, 'timber');
    g.box(nx + 4, FLOOR2 + 7, BH_Z1 + 6, nx + 4, FLOOR2 + 8, BH_Z1 + 8, timberTar, 'timber');
  }
  // West 2F solid flank net-drying crossbar (x = BH_X0 - 3, z = 74, South of West window 44..58)
  g.box(BH_X0 - 3, 66, 68, BH_X0 - 3, 67, 80, timberTar, 'timber');
  g.box(BH_X0 - 3, 66, 69, BH_X0, 67, 69, timberTar, 'timber');
  g.box(BH_X0 - 3, 66, 79, BH_X0, 67, 79, timberTar, 'timber');
  // North solid center pier net-drying crossbar (x = 65, z = BH_Z0 - 3, between North windows 34..48 & 82..96)
  g.box(60, 66, BH_Z0 - 3, 70, 67, BH_Z0 - 3, timberTar, 'timber');
  g.box(61, 66, BH_Z0 - 3, 61, 67, BH_Z0, timberTar, 'timber');
  g.box(69, 66, BH_Z0 - 3, 69, 67, BH_Z0, timberTar, 'timber');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(FLOOR2 + 7), toLocalZ(BH_Z1 + 8)]),
      size: Object.freeze([1.0, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.netHemp,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(104), toLocalY(FLOOR2 + 7), toLocalZ(BH_Z1 + 8)]),
      size: Object.freeze([1.0, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(BH_X0 - 3), toLocalY(66), toLocalZ(74)]),
      size: Object.freeze([1.1, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(65), toLocalY(66), toLocalZ(BH_Z0 - 3)]),
      size: Object.freeze([1.0, 1.85]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.netHemp,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.0,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.15,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    waterLayout,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === HOIST_KEY || buf.materialKey === PIER_LANTERN_KEY)) {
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  build,
});
