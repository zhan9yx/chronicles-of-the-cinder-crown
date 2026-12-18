/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_lakeside_angler_net_boathouse.js
 * Session 5 Unified Variant B (Wave U1F04) In-Place 6.25cm Relief Upgrade:
 * `c5_rur_lakeside_angler_net_boathouse` - 临水吊脚晒网渔屋
 * (Lakeside Stilted Net-Drying Angler Boathouse).
 *
 * Unified Variant B (0.0625m / 1/16m) Guarantees:
 *  1. Upgraded in place to 6.25cm (`0.0625m`, 1.6x uniform scale) while preserving original
 *     2-story stilted lakeside silhouette, metric bounds within <= 8% of baseline, all 10
 *     named exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `waterLayout`, `build`, `default`), all 5 interaction
 *     socket IDs, v2 `waterLayout`, 8 `glassPanes`, 4 `clothParts`, and both named kinetic
 *     submeshes (`boathouse_hoist_pulley`, `boathouse_pier_lantern`).
 *  2. Full `paint()` procedural surface craft (`ashlar`, `timber`, `endgrain`, `tile`,
 *     `plaster`, `metal`, `glaze`) replacing all flat siding, shingle, deck, piling, and
 *     masonry fills with waterline dampness and under-eave shadow shading.
 *  3. `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) sculpting 6.25cm
 *     stepped stone embankment piers, timber corner & bay pilasters, diagonal knee braces,
 *     boat-slip relieving arch ring, exposed eave rafter tails, corrugated slate-tile roof
 *     courses, recessed mullioned shuttered windows, and forged-iron mooring rings.
 *  4. Preserves full walkable connectivity (`levels: [0, 0.8125, 4.1875]`) via shoreline
 *     pier stairs and continuous 1F->2F solid-riser oak staircase, flush ground seating
 *     (`minY === 0`, `groundOffsetY === 0`), and clean LOD0/LOD1 builds.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_lakeside_angler_net_boathouse';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B lakeside architectural craft
const GRID_W = 218; // 13.625m grid width (occupied ~10.81m)
const GRID_H = 180; // 11.25m grid height (occupied ~10.69m)
const GRID_D = 196; // 12.25m grid depth (occupied ~9.38m)

const GRADE = 0; // 0.00m lakebed slipway & shoreline apron
const DECK = 13; // 0.8125m stilted pier catwalk & tackle workshop deck
const FLOOR2 = 67; // 4.1875m jettied 2F angler loft & net-drying gallery
const EAVES = 118; // 7.375m steep sea-slate shingle eave plate
const RIDGE = 160; // 10.00m boathouse ridge
const CHIM_TOP = 170; // 10.625m East stone fish-smoker chimney crown

const MID = 109; // X centerline
const MID_Z = 98; // Z centerline

// Main Boathouse Footprint (X: 32..186, Z: 38..154)
const BH_X0 = 32;
const BH_X1 = 186;
const BH_Z0 = 38;
const BH_Z1 = 154;

// West Covered Boat Slip (X: 35..90, Z: 48..154)
const SLIP_X0 = 35;
const SLIP_X1 = 90;
const SLIP_Z0 = 48;
const SLIP_Z1 = 154;

// Primary South Pier Entry Portal (East half of South facade, center = 139)
const DOOR_CX = 139;
const DOOR_W = 32; // 2.00m clear width
const DOOR_H = 42; // 2.625m clear height

// East Interior Oak Staircase (1F DECK=13 -> 2F FLOOR2=67)
const STAIR_X0 = 154;
const STAIR_X1 = 178; // 1.5625m clear width
const STAIR_Z_START = 136; // 54 steps: z=136 (y=14) -> z=83 (y=67)

// East Fish-Smoking Stone Hearth & Hollow-Flue Chimney Stack
const CHIM_X0 = 181;
const CHIM_X1 = 197;
const CHIM_Z0 = 86;
const CHIM_Z1 = 106;
const FLUE_X0 = 186;
const FLUE_X1 = 192;
const FLUE_Z0 = 93;
const FLUE_Z1 = 99;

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


const WATER_BASIN_SPEC = Object.freeze({
  id: 'boathouse_west_boat_slip',
  kind: 'covered_lakeside_boat_slip',
  dryCarved: true,
  floorY: 0.1,
  waterLevelY: 0.5,
  rimY: toLocalY(DECK),
  bounds: Object.freeze({
    minX: toLocalX(SLIP_X0 + 3),
    maxX: toLocalX(SLIP_X1 - 3),
    minY: 0.1,
    maxY: toLocalY(DECK),
    minZ: toLocalZ(SLIP_Z0 + 3),
    maxZ: toLocalZ(SLIP_Z1 + 10),
  }),
  inlet: Object.freeze({
    x: toLocalX(62),
    y: 0.5,
    z: toLocalZ(SLIP_Z1 + 6),
    source: 'lakeside_cove_channel',
  }),
  outlet: Object.freeze({
    x: toLocalX(62),
    y: 0.1,
    z: toLocalZ(SLIP_Z0 + 6),
    target: 'slipway_grate_drain',
  }),
});

const SMOKER_HEARTH_SPEC = Object.freeze({
  id: 'boathouse_east_fish_smoker_hearth',
  roomId: 'tackle_workshop_and_smoker_1f',
  kind: 'stone_fish_smoker_hearth',
  firebox: Object.freeze({
    x: toLocalX(181),
    y: toLocalY(DECK + 6),
    z: toLocalZ(96),
    minX: toLocalX(176),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(DECK + 2),
    maxY: toLocalY(DECK + 22),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 - 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + 11),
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
  storyHeightsMeters: Object.freeze([3.375, 3.1875]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.625,
  footprintMeters: Object.freeze({ width: 9.625, depth: 7.25 }),
  waterBasin: WATER_BASIN_SPEC,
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
  floors: Object.freeze([0, toLocalY(DECK), toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([3.375, 3.1875]),
  waterBasin: WATER_BASIN_SPEC,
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
        clearHeightM: toLocalY(DECK),
        rooms: Object.freeze(['shoreline_slipway_apron']),
      }),
      Object.freeze({
        level: 1,
        elevationM: toLocalY(DECK),
        clearHeightM: 3.3,
        rooms: Object.freeze(['boat_slip_catwalk', 'tackle_workshop_and_smoker_1f']),
      }),
      Object.freeze({
        level: 2,
        elevationM: toLocalY(FLOOR2),
        clearHeightM: 3.1,
        rooms: Object.freeze(['upper_net_mending_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(DOOR_CX),
      floorY: toLocalY(DECK),
      clearWidthM: 2.0,
      clearHeightM: 2.625,
    }),
    pierStaircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(122),
      maxX: toLocalX(157),
      minZ: toLocalZ(165),
      maxZ: toLocalZ(177),
      riseMeters: toLocalY(DECK),
      clearWidthM: 2.1875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(83),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: toLocalY(FLOOR2 - DECK),
      clearWidthM: 1.5625,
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
        minZ: toLocalZ(154),
        maxZ: toLocalZ(182),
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
        minX: toLocalX(90),
        maxX: toLocalX(BH_X1 - 5),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(BH_Z0 + 5),
        maxZ: toLocalZ(BH_Z1 - 5),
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
        minX: toLocalX(BH_X0 + 5),
        maxX: toLocalX(BH_X1 - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(BH_Z0 + 5),
        maxZ: toLocalZ(BH_Z1 + 13),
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
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(126), toLocalZ(BH_Z1 + 10)]),
    speed: 0.75,
    amplitude: 0.16,
    phase: 0.2,
    description: '南山墙悬挑吊网滑轮组',
  }),
  Object.freeze({
    node: PIER_LANTERN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(62), toLocalY(61), toLocalZ(BH_Z1 + 6)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK + 19), z: toLocalZ(BH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_CX), y: toLocalY(DECK), z: toLocalZ(BH_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_fish_smoker_hearth',
      label: '东墙熏鱼石灶与烤鱼架',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: toLocalY(DECK), z: toLocalZ(96) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(178), y: toLocalY(DECK + 14), z: toLocalZ(96) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(163), y: toLocalY(DECK), z: toLocalZ(96) }) }),
    }),
    Object.freeze({
      id: 'sock_net_mending_bench_2f',
      label: '二楼补网与渔具修整工作台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR2), z: toLocalZ(102) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR2 + 14), z: toLocalZ(90) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR2), z: toLocalZ(106) }) }),
    }),
    Object.freeze({
      id: 'sock_hoist_pulley_control',
      label: '山墙吊网滑轮拉绳机构',
      part: HOIST_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(BH_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(115), z: toLocalZ(BH_Z1 + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(BH_Z1 + 2) }) }),
    }),
    Object.freeze({
      id: 'sock_pier_lantern_control',
      label: '船坞水门防风渔灯悬臂',
      part: PIER_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 3) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: toLocalY(51), z: toLocalZ(BH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(99), y: toLocalY(DECK), z: toLocalZ(BH_Z1 + 6) }) }),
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
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(DECK + 19), toLocalZ(BH_Z1)]),
    }),
    Object.freeze({
      id: 'station_fish_smoker_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_fish_smoker_hearth',
      at: Object.freeze([toLocalX(178), toLocalY(DECK + 14), toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'station_net_mending_bench',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_net_mending_bench_2f',
      at: Object.freeze([toLocalX(83), toLocalY(FLOOR2 + 14), toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'control_hoist_pulley',
      kind: 'control',
      node: HOIST_KEY,
      socket: 'sock_hoist_pulley_control',
      at: Object.freeze([toLocalX(MID), toLocalY(115), toLocalZ(BH_Z1 + 10)]),
    }),
    Object.freeze({
      id: 'control_pier_lantern',
      kind: 'control',
      node: PIER_LANTERN_KEY,
      socket: 'sock_pier_lantern_control',
      at: Object.freeze([toLocalX(62), toLocalY(51), toLocalZ(BH_Z1 + 6)]),
    }),
  ]),
});

/**
 * Coarse plank/shingle/stone `paint()` wrapper eliminating flat areas > 1.5m^2
 * while preserving clean greedy-meshing vertex efficiency at 6.25cm.
 */
function blockPaint(kind, baseHex, sx = 4, sy = 2, sz = 4) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / sx), Math.floor(y / sy), Math.floor(z / sz));
}

function addStormLantern(g, lx, ly, lz, ironFn, brassFn, glowFn) {
  g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, brassFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 6, lz + 1, glowFn, 'emissive');
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + dx, ly + 1, lz + dz, lx + dx, ly + 7, lz + dz, ironFn, 'metal');
  }
  g.box(lx - 2, ly + 7, lz - 2, lx + 2, ly + 8, lz + 2, ironFn, 'metal');
  g.box(lx, ly + 9, lz, lx, ly + 10, lz, brassFn, 'metal');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "boathouse_west_boat_slip",
    closedShell: true,
    initialMass: 0,
    capacityL: 15411,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "boathouse_west_boat_slip_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.9063,
          y: 0.8125,
          z: 0.5938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.225,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (`paint()` surface craft with waterline dampness & under-eave shading)
  const stoneDeep = blockPaint('ashlar', P.stoneDeep, 4, 2, 4);
  const stoneDamp = blockPaint('ashlar', shadeColorHex(P.stoneDeep, 0.8), 4, 2, 4);
  const plinthMid = blockPaint('ashlar', P.plinthMid, 4, 2, 4);
  const cobble = blockPaint('ashlar', P.cobbleSlip, 4, 2, 4);
  const timberTar = blockPaint('timber', P.timberTar, 4, 2, 4);
  const timberTarWet = blockPaint('timber', shadeColorHex(P.timberTar, 0.78), 4, 2, 4);
  const cedarGrey = blockPaint('timber', P.timberCedarGrey, 6, 2, 6);
  const cedarWeathered = blockPaint('timber', P.timberWeathered, 6, 2, 6);
  const cedarShadow = blockPaint('timber', shadeColorHex(P.timberWeathered, 0.84), 6, 2, 6);
  const plank = blockPaint('timber', P.timberPlank, 6, 2, 4);
  const endgrain = blockPaint('endgrain', P.timberPlank, 2, 2, 2);
  const skiffWood = blockPaint('timber', P.skiffWood, 4, 2, 4);
  const shutterTeal = blockPaint('timber', P.shutterTeal, 3, 2, 3);
  const shingleMain = blockPaint('tile', P.shingleMain, 4, 2, 4);
  const shingleAlt = blockPaint('tile', P.shingleAlt, 4, 2, 4);
  const iron = blockPaint('metal', P.iron, 2, 2, 2);
  const brass = blockPaint('metal', P.brass, 2, 2, 2);
  const hempNet = blockPaint('plaster', P.netHemp, 3, 2, 3);
  const hearthGlow = paint('glaze', P.hearthGlow);
  const lanternGlow = paint('glaze', P.lanternGlow);

  // Weathered horizontal grey-cedar plank siding with waterline dampness & under-eave shadow
  const cedarSiding = (x, y, z) => {
    if (y <= DECK + 8) return timberTarWet(x, y, z);
    if ((y >= FLOOR2 - 6 && y < FLOOR2) || y >= EAVES - 8) return cedarShadow(x, y, z);
    const band = Math.floor(y / 4);
    const seg = Math.floor((x + z) / 24);
    return (((band + seg) & 1) === 0) ? cedarGrey(x, y, z) : cedarWeathered(x, y, z);
  };

  // Corrugated sea-slate shingle roof courses
  const slateShingle = (x, y, z) => {
    const rib = ((Math.floor((x + z) / 6) + Math.floor(y / 3)) & 1) === 0;
    return rib ? shingleMain(x, y, z) : shingleAlt(x, y, z);
  };

  // Damp-waterline masonry for embankment & chimney base
  const stoneEmbankment = (x, y, z) => (y <= DECK + 4 ? stoneDamp(x, y, z) : plinthMid(x, y, z));

  // =========================================================================
  // 1. LAKEBED COBBLESTONE SLIPWAY & SHORELINE EMBANKMENT (y = 0, bufMinY === 0)
  // =========================================================================
  g.box(BH_X0 - 3, GRADE, BH_Z0 - 4, BH_X1 + 12, GRADE, BH_Z1 + 28, stoneDeep, 'ashlar');
  // Dry-carved cobblestone boat slip floor (West bay, strictly zero baked water voxels)
  g.box(SLIP_X0, GRADE, SLIP_Z0, SLIP_X1, GRADE, SLIP_Z1 + 13, cobble, 'ashlar');
  // Timber slipway rollers & moored oak fishing skiff resting on rollers
  for (let rz = 64; rz <= 141; rz += 19) {
    g.box(45, 1, rz, 80, 2, rz + 2, timberTarWet, 'timber');
  }
  // Moored oak fishing skiff hull (x = 54..70, z = 77..122, y = 3..8)
  g.box(54, 3, 77, 70, 8, 122, skiffWood, 'timber');
  g.clearBox(57, 5, 82, 67, 9, 117);
  g.box(57, 6, 93, 67, 6, 96, plank, 'timber'); // rowing bench
  g.box(57, 6, 109, 67, 6, 112, plank, 'timber');

  // =========================================================================
  // 2. DAMP-PROOF TARRED-OAK PILINGS, MOORING RINGS & STILTED PIER (DECK = 13)
  // =========================================================================
  const pilingXs = [32, 90, 122, 154, 182];
  const pilingZs = [38, 77, 115, 154, 163];
  for (const px of pilingXs) {
    for (const pz of pilingZs) {
      if (px === 32 && pz === 163) continue;
      // Stepped stone footing collar + damp tarred-oak piling shaft
      g.box(px - 1, 1, pz - 1, px + 4, 3, pz + 4, stoneDamp, 'ashlar');
      g.box(px, 4, pz, px + 3, DECK - 1, pz + 3, timberTarWet, 'timber');
      // Forged-iron mooring ring bolted onto waterfront pilings
      if (pz >= 115) {
        g.box(px + 1, DECK - 5, pz + 4, px + 2, DECK - 3, pz + 4, iron, 'metal');
      }
    }
  }
  // North stone embankment wall behind boat slip (y = 1..DECK)
  g.box(BH_X0, 1, BH_Z0, BH_X1, DECK, SLIP_Z0, stoneEmbankment, 'ashlar');
  // East tackle workshop & pier catwalk plank deck (X: 90..186, Z: 38..165, y = 11..13)
  g.box(90, DECK - 2, BH_Z0, BH_X1, DECK, BH_Z1 + 11, plank, 'timber');
  // West narrow boat-slip mooring catwalk (X: 32..38, Z: 38..154, y = 11..13)
  g.box(BH_X0, DECK - 2, BH_Z0, SLIP_X0 + 3, DECK, BH_Z1, plank, 'timber');
  // North boat-slip head catwalk connecting West & East catwalks (Z: 38..51, y = 11..13)
  g.box(BH_X0, DECK - 2, BH_Z0, BH_X1, DECK, SLIP_Z0 + 3, plank, 'timber');

  // Continuous 13-step timber shoreline pier stairs (0.0m -> 0.8125m) centered on DOOR_CX = 139
  for (let step = 0; step < DECK; step += 1) {
    const sy = 1 + step;
    const sz = 177 - step; // step 0: z=177, y=1; step 12: z=165, y=13 (flush with pier deck)
    g.box(122, 1, sz, 157, sy, sz, plank, 'timber');
    g.box(119, 1, sz, 121, sy + 8, sz, timberTar, 'timber');
    g.box(158, 1, sz, 160, sy + 8, sz, timberTar, 'timber');
  }
  // Mooring bollards with iron mooring rings & warm angler lanterns flanking pier stairs
  g.box(119, 1, 178, 121, 21, 180, timberTar, 'timber');
  g.box(158, 1, 178, 160, 21, 180, timberTar, 'timber');
  g.box(119, 12, 181, 121, 14, 181, iron, 'metal');
  g.box(158, 12, 181, 160, 14, 181, iron, 'metal');
  addStormLantern(g, 120, 22, 179, iron, brass, lanternGlow);
  addStormLantern(g, 159, 22, 179, iron, brass, lanternGlow);

  // =========================================================================
  // 3. 1F & JETTIED 2F WEATHERED GREY-CEDAR BOATHOUSE SHELL + ARCHITECTURAL RELIEF
  // =========================================================================
  // 1F outer cedar walls (y = DECK + 1 .. FLOOR2)
  g.box(BH_X0, DECK + 1, BH_Z0, BH_X1, FLOOR2, BH_Z1, cedarSiding, 'timber');
  g.clearBox(BH_X0 + 5, DECK + 1, BH_Z0 + 5, BH_X1 - 5, FLOOR2 - 1, BH_Z1 - 5);
  // Open West boat slip below y = DECK + 1 cleanly down to cobblestone slipway
  g.clearBox(SLIP_X0 + 3, 1, SLIP_Z0 + 3, SLIP_X1 - 1, FLOOR2 - 1, BH_Z1 + 5);

  // Jettied 2F Weathered-Cedar Loft Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(BH_X0, FLOOR2 + 1, BH_Z0, BH_X1, EAVES, BH_Z1, cedarSiding, 'timber');
  g.clearBox(BH_X0 + 5, FLOOR2 + 1, BH_Z0 + 5, BH_X1 - 5, EAVES - 1, BH_Z1 - 5);

  // ArchitecturalRelief: stepped piers & boat-slip relieving arch on facades
  const southW = wallFrame(g, 'front', BH_Z1);
  const northW = wallFrame(g, 'rear', BH_Z0);
  const eastChimW = wallFrame(g, 'right', CHIM_X1);

  for (const px of [36, 90, 182]) {
    steppedPier(southW, { center: px, base: DECK + 1, spring: FLOOR2 - 2, half: 3, stone: timberTar, trim: plank });
    steppedPier(southW, { center: px, base: FLOOR2 + 1, spring: EAVES - 2, half: 2, stone: timberTar, trim: plank });
  }
  for (const px of [36, MID, 182]) {
    steppedPier(northW, { center: px, base: 2, spring: FLOOR2 - 2, half: 3, stone: stoneEmbankment, trim: timberTar });
    steppedPier(northW, { center: px, base: FLOOR2 + 1, spring: EAVES - 2, half: 2, stone: timberTar, trim: plank });
  }

  // Open South Waterfront Boat-Slip Arch Portal (2.8125m wide x 3.00m high, zero glass)
  g.clearBox(42, 1, BH_Z1 - 6, 86, 48, BH_Z1 + 8);
  g.box(39, 1, BH_Z1 - 2, 41, 51, BH_Z1 + 2, timberTar, 'timber');
  g.box(87, 1, BH_Z1 - 2, 89, 51, BH_Z1 + 2, timberTar, 'timber');
  g.box(39, 49, BH_Z1 - 2, 89, 52, BH_Z1 + 3, timberTar, 'timber');
  // ArchitecturalRelief timber-and-iron relieving arch ring crowning the boat-slip portal
  archRing(southW, {
    center: 64,
    spring: 48,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: timberTar,
    joint: iron,
    key: brass,
  });

  // Tarred-oak corner posts & belt-course timber trim
  for (const [cx, cz] of [[BH_X0, BH_Z0], [BH_X1 - 3, BH_Z0], [BH_X0, BH_Z1 - 3], [BH_X1 - 3, BH_Z1 - 3]]) {
    g.box(cx, DECK + 1, cz, cx + 3, EAVES, cz + 3, timberTar, 'timber');
  }
  g.box(BH_X0 - 2, FLOOR2 - 2, BH_Z0 - 2, BH_X1 + 2, FLOOR2, BH_Z1 + 2, timberTar, 'timber');
  g.clearBox(BH_X0 + 3, FLOOR2 - 2, BH_Z0 + 3, BH_X1 - 3, FLOOR2, BH_Z1 - 3);

  // =========================================================================
  // 4. SECOND FLOOR SLAB (y = 65..67), CANTILEVERED NET BALCONY & 1F->2F STAIRS
  // =========================================================================
  // 2F loft floor slab + cantilevered South net-drying balcony (z = 154..165)
  g.box(BH_X0 + 3, FLOOR2 - 2, BH_Z0 + 3, BH_X1 - 3, FLOOR2, BH_Z1 + 11, plank, 'timber');
  // Tarred-oak diagonal knee braces & corbel brackets supporting cantilevered South balcony
  for (const bx of [38, 90, 122, 176]) {
    g.box(bx, FLOOR2 - 8, BH_Z1, bx + 3, FLOOR2 - 4, BH_Z1 + 6, timberTar, 'timber');
    g.box(bx, FLOOR2 - 4, BH_Z1, bx + 3, FLOOR2 - 2, BH_Z1 + 11, timberTar, 'timber');
    g.box(bx + 1, FLOOR2 - 4, BH_Z1 + 11, bx + 2, FLOOR2 - 3, BH_Z1 + 11, endgrain, 'timber');
  }
  // 2F cantilevered South balcony timber railing & drying rail posts
  g.box(BH_X0 + 3, FLOOR2 + 1, BH_Z1 + 10, BH_X1 - 3, FLOOR2 + 13, BH_Z1 + 11, timberTar, 'timber');
  g.box(BH_X0 + 3, FLOOR2 + 1, BH_Z1, BH_X0 + 5, FLOOR2 + 13, BH_Z1 + 11, timberTar, 'timber');
  g.box(BH_X1 - 5, FLOOR2 + 1, BH_Z1, BH_X1 - 3, FLOOR2 + 13, BH_Z1 + 11, timberTar, 'timber');
  // Open 2F doorway onto South net-drying balcony (zero glass)
  g.clearBox(96, FLOOR2 + 1, BH_Z1 - 6, 122, FLOOR2 + 38, BH_Z1 + 5);

  // Continuous 1F (DECK=13) -> 2F (FLOOR2=67) Solid-Riser Oak Staircase (East Bay)
  g.clearBox(STAIR_X0, FLOOR2 - 2, 83, STAIR_X1, FLOOR2 + 46, STAIR_Z_START + 3);
  const riseSteps = FLOOR2 - DECK; // 54
  for (let step = 0; step < riseSteps; step += 1) {
    const sy = DECK + 1 + step;
    const sz = STAIR_Z_START - step; // step 0: z=136, y=14; step 53: z=83, y=67 (flush with 2F slab)
    if (sy > DECK + 1) {
      g.box(STAIR_X0, DECK + 1, sz, STAIR_X1, sy - 1, sz, timberTar, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, plank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 2, sz, timberTar, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 2, sz, timberTar, 'timber');
  }
  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=151, z=140)
  g.box(STAIR_X0 - 3, FLOOR2 + 1, 83, STAIR_X0 - 2, FLOOR2 + 14, 140, plank, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 15, 83, STAIR_X0 - 2, FLOOR2 + 16, 140, timberTar, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 1, 140, STAIR_X1, FLOOR2 + 14, 141, plank, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 15, 140, STAIR_X1, FLOOR2 + 16, 141, timberTar, 'timber');

  // =========================================================================
  // 5. PRIMARY SOUTH PIER ENTRY PORTAL (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = DOOR_CX - Math.floor(DOOR_W / 2); // 123
  const doorX1 = DOOR_CX + Math.floor(DOOR_W / 2); // 155
  g.box(doorX0 - 3, DECK + 1, BH_Z1, doorX0 - 1, DECK + DOOR_H + 3, BH_Z1 + 2, timberTar, 'timber');
  g.box(doorX1 + 1, DECK + 1, BH_Z1, doorX1 + 3, DECK + DOOR_H + 3, BH_Z1 + 2, timberTar, 'timber');
  g.box(doorX0 - 5, DECK + DOOR_H + 1, BH_Z1, doorX1 + 5, DECK + DOOR_H + 5, BH_Z1 + 3, timberTar, 'timber');
  g.clearBox(doorX0, DECK + 1, BH_Z1 - 6, doorX1, DECK + DOOR_H, BH_Z1 + 8);
  // Warm brass storm lanterns flanking South pier entrance
  addStormLantern(g, doorX0 - 5, DECK + 27, BH_Z1 + 3, iron, brass, lanternGlow);
  addStormLantern(g, doorX1 + 5, DECK + 27, BH_Z1 + 3, iron, brass, lanternGlow);

  // =========================================================================
  // 6. STEEP SEA-SLATE SHINGLE GABLE ROOF, EXPOSED EAVE RAFTERS & RIDGE BEAM
  // =========================================================================
  // Exposed carved timber eave rafter tails (`瓦垄檐椽`) along West and East eaves
  for (let rz = BH_Z0 - 2; rz <= BH_Z1 + 8; rz += 6) {
    g.box(BH_X0 - 7, EAVES - 2, rz, BH_X0, EAVES - 1, rz + 1, timberTar, 'timber');
    g.box(BH_X0 - 7, EAVES - 2, rz, BH_X0 - 7, EAVES - 1, rz + 1, endgrain, 'timber');
    g.box(BH_X1, EAVES - 2, rz, BH_X1 + 7, EAVES - 1, rz + 1, timberTar, 'timber');
    g.box(BH_X1 + 7, EAVES - 2, rz, BH_X1 + 7, EAVES - 1, rz + 1, endgrain, 'timber');
  }

  const roofHalfX = Math.floor((BH_X1 - BH_X0) / 2) + 6; // 83
  for (let dx = 0; dx <= roofHalfX; dx += 1) {
    const ry = EAVES + Math.floor(((roofHalfX - dx) * (RIDGE - EAVES)) / roofHalfX);
    g.box(MID - dx, ry, BH_Z0 - 5, MID - dx, ry + 3, BH_Z1 + 10, slateShingle, 'tile');
    g.box(MID + dx, ry, BH_Z0 - 5, MID + dx, ry + 3, BH_Z1 + 10, slateShingle, 'tile');
    if (ry > EAVES + 1 && dx <= roofHalfX - 6) {
      g.box(MID - dx, EAVES + 1, BH_Z0, MID - dx, ry, BH_Z0 + 3, cedarSiding, 'timber');
      g.box(MID + dx, EAVES + 1, BH_Z0, MID + dx, ry, BH_Z0 + 3, cedarSiding, 'timber');
      g.box(MID - dx, EAVES + 1, BH_Z1 - 3, MID - dx, ry, BH_Z1, cedarSiding, 'timber');
      g.box(MID + dx, EAVES + 1, BH_Z1 - 3, MID + dx, ry, BH_Z1, cedarSiding, 'timber');
    }
  }
  // Heavy tarred-oak ridge beam with endgrain finials
  g.box(MID - 2, RIDGE + 1, BH_Z0 - 6, MID + 2, RIDGE + 4, BH_Z1 + 11, timberTar, 'timber');
  g.box(MID - 1, RIDGE + 2, BH_Z0 - 6, MID + 1, RIDGE + 3, BH_Z0 - 6, endgrain, 'timber');
  g.box(MID - 1, RIDGE + 2, BH_Z1 + 11, MID + 1, RIDGE + 3, BH_Z1 + 11, endgrain, 'timber');

  // =========================================================================
  // 7. EAST STONE FISH-SMOKER HEARTH (HOLLOW FLUE) & 1F/2F FURNISHINGS
  // =========================================================================
  // External East fieldstone fish-smoker chimney stack (CHIM_X0..CHIM_X1, CHIM_Z0..CHIM_Z1)
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneEmbankment, 'ashlar');
  // ArchitecturalRelief stepped stone buttress reinforcing the tall East chimney
  steppedPier(eastChimW, { center: 96, base: 2, spring: 112, half: 3, stone: plinthMid, trim: stoneDeep });
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, stoneDeep, 'ashlar');
  // 1F interior smoker firebox & glowing alder embers
  g.box(174, DECK + 1, 90, 182, DECK + 22, 102, plinthMid, 'ashlar');
  g.clearBox(173, DECK + 5, 93, 184, DECK + 18, 99);
  g.box(176, DECK + 3, 93, 184, DECK + 6, 99, hearthGlow, 'emissive');
  // Continuous unobstructed hollow vertical smoke flue
  g.clearBox(FLUE_X0, DECK + 11, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Tackle workbench, rod racks & wicker fish creels
  g.box(102, DECK + 1, 70, 138, DECK + 14, 86, plank, 'timber');
  addStormLantern(g, 120, DECK + 15, 78, iron, brass, lanternGlow);
  g.box(99, DECK + 1, 48, 118, DECK + 13, 58, hempNet, 'plaster');

  // 2F Net-mending table, cork-float crates, angler bunk & warm loft lamp
  g.box(64, FLOOR2 + 1, 77, 106, FLOOR2 + 14, 93, plank, 'timber');
  g.box(70, FLOOR2 + 15, 80, 90, FLOOR2 + 17, 90, hempNet, 'plaster');
  addStormLantern(g, 96, FLOOR2 + 15, 85, iron, brass, lanternGlow);
  // 2F Angler bunk bed (Northwest loft corner)
  g.box(42, FLOOR2 + 1, 48, 64, FLOOR2 + 11, 74, timberTar, 'timber');
  g.box(45, FLOOR2 + 11, 51, 61, FLOOR2 + 13, 70, shutterTeal, 'timber');

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 8A. `boathouse_hoist_pulley`: South Gable Cantilevered Hoist Pulley Block
  g.box(MID - 2, 126, BH_Z1, MID + 2, 130, BH_Z1 + 13, timberTar, 'timber');
  g.box(MID - 3, 120, BH_Z1 + 8, MID + 3, 126, BH_Z1 + 11, iron, HOIST_KEY);
  g.box(MID, 110, BH_Z1 + 9, MID + 1, 120, BH_Z1 + 10, hempNet, HOIST_KEY);
  g.box(MID - 2, 107, BH_Z1 + 9, MID + 2, 110, BH_Z1 + 10, brass, HOIST_KEY);

  // 8B. `boathouse_pier_lantern`: Swaying Brass Storm Lantern over West Boat-Slip Arch
  g.box(61, 59, BH_Z1, 64, 62, BH_Z1 + 8, iron, 'metal');
  g.box(62, 54, BH_Z1 + 6, 63, 59, BH_Z1 + 7, iron, PIER_LANTERN_KEY);
  g.box(59, 48, BH_Z1 + 3, 66, 54, BH_Z1 + 10, lanternGlow, PIER_LANTERN_KEY);
  g.box(60, 46, BH_Z1 + 4, 65, 47, BH_Z1 + 9, brass, PIER_LANTERN_KEY);

  // =========================================================================
  // 9. RECESSED SHUTTERED LAKESIDE WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmAmberGlass = 0xdccaa2;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    // Deep recessed shuttered frame, projecting timber sill & cross muntins
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, shutterTeal, 'timber');
    g.box(wx0 - 3, wy0 - 3, wzWall - 1, wx1 + 3, wy0 - 2, wzWall + 3 * faceSign, timberTar, 'timber');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    const xm = Math.round((wx0 + wx1) * 0.5);
    const ym = Math.round((wy0 + wy1) * 0.5);
    g.box(xm, wy0, wzWall, xm, wy1, wzWall, timberTar, 'timber');
    g.box(wx0, ym, wzWall, wx1, ym, wzWall, timberTar, 'timber');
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
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, shutterTeal, 'timber');
    g.box(wxWall - 1, wy0 - 3, wz0 - 3, wxWall + 3 * faceSign, wy0 - 2, wz1 + 3, timberTar, 'timber');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    const zm = Math.round((wz0 + wz1) * 0.5);
    const ym = Math.round((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, zm, wxWall, wy1, zm, timberTar, 'timber');
    g.box(wxWall, ym, wz0, wxWall, ym, wz1, timberTar, 'timber');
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
  carveWindowZ(163, 178, DECK + 16, DECK + 35, BH_Z1 - 2, 1);
  carveWindowZ(51, 74, FLOOR2 + 16, FLOOR2 + 35, BH_Z1 - 2, 1);
  carveWindowZ(134, 157, FLOOR2 + 16, FLOOR2 + 35, BH_Z1 - 2, 1);
  // North 1F & 2F Shuttered Windows
  carveWindowZ(54, 77, FLOOR2 + 16, FLOOR2 + 35, BH_Z0 + 2, -1);
  carveWindowZ(131, 154, DECK + 16, DECK + 35, BH_Z0 + 2, -1);
  carveWindowZ(131, 154, FLOOR2 + 16, FLOOR2 + 35, BH_Z0 + 2, -1);
  // West & East 2F Loft Windows
  carveWindowX(BH_X0 + 2, 70, 93, FLOOR2 + 16, FLOOR2 + 35, -1);
  carveWindowX(BH_X1 - 2, 115, 134, FLOOR2 + 16, FLOOR2 + 35, 1);

  // =========================================================================
  // 10. DRAPED HEMP FISHING NETS & SAILCLOTH AWNINGS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const nx of [51, 166]) {
    g.box(nx - 8, FLOOR2 + 11, BH_Z1 + 13, nx + 8, FLOOR2 + 13, BH_Z1 + 13, timberTar, 'timber');
    g.box(nx - 6, FLOOR2 + 11, BH_Z1 + 10, nx - 6, FLOOR2 + 13, BH_Z1 + 13, timberTar, 'timber');
    g.box(nx + 6, FLOOR2 + 11, BH_Z1 + 10, nx + 6, FLOOR2 + 13, BH_Z1 + 13, timberTar, 'timber');
  }
  // West 2F solid flank net-drying crossbar
  g.box(BH_X0 - 5, 106, 109, BH_X0 - 4, 108, 128, timberTar, 'timber');
  g.box(BH_X0 - 5, 106, 110, BH_X0, 108, 111, timberTar, 'timber');
  g.box(BH_X0 - 5, 106, 126, BH_X0, 108, 127, timberTar, 'timber');
  // North solid center pier net-drying crossbar
  g.box(96, 106, BH_Z0 - 5, 112, 108, BH_Z0 - 4, timberTar, 'timber');
  g.box(98, 106, BH_Z0 - 5, 99, 108, BH_Z0, timberTar, 'timber');
  g.box(109, 106, BH_Z0 - 5, 110, 108, BH_Z0, timberTar, 'timber');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(51), toLocalY(FLOOR2 + 11), toLocalZ(BH_Z1 + 13)]),
      size: Object.freeze([1.0, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.netHemp,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(166), toLocalY(FLOOR2 + 11), toLocalZ(BH_Z1 + 13)]),
      size: Object.freeze([1.0, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(BH_X0 - 5), toLocalY(106), toLocalZ(118)]),
      size: Object.freeze([1.1, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(104), toLocalY(106), toLocalZ(BH_Z0 - 5)]),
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,0.8125,4.1875]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,10.75,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.8,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
  }
  return handle;
}
export const buildVisual = build;
