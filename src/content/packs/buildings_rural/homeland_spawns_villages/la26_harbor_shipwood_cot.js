/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_harbor_shipwood_cot.js
 * Unified Single Gold Version (Batch L2-Arch #46) — Greyharbor Salvaged-Shipwood Fisher Cot:
 * `c6_homeland_harbor_shipwood_cot` (船木渔屋 / Salvaged-Shipwood Coastal Fisher Cot).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `thatch`, `fabric`, `foliage`, `glaze`, `forged_metal`,
 *   `iron`, `brass`, `emissive_lamp`, `emissive_glow`).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) sea-eroded coastal rubble plinth,
 *   overhanging salvaged ship-plank wharf deck with boarding steps, rope-wrapped mooring bollards,
 *   and rear wharf landing pad grounded solidly to `gy = 0`.
 * - Watertight inverted ship-keel & curved-rib tarred-shingle hull roof using `Math.sqrt(1 - t*t)`
 *   with inward layer bridging (ZERO longitudinal crown slit), upturned oak prow/sternpost keel
 *   finials, and verdigris copper sheathing ribs.
 * - Hollow east-wall sea-galley hearth with driftwood ember glow (`emissive_glow`) and continuous
 *   open flue to sky (ZERO fire/smoke voxels).
 * - TWO dry closed-shell fluid containers (`harbor_fish_washing_basin` on front-west wharf deck
 *   and `coastal_rainwater_barrel` on east exterior flank, ZERO static water voxels).
 * - 16 recessed brass-rimmed porthole & square-grid glazed windows (`0` occluded glass panes),
 *   9 sailcloth awning valances, fishing-net drape & sea-breeze pennants (`0.00` pin gap, `0/0/0`
 *   sanitizer, RGB `<= 0xf0`), and 3 separable canonical-material kinetic submeshes
 *   (`cot_cabin_door`, `cot_bow_lantern`, `cot_fish_weathervane`).
 * - Reconciled 9-socket union (`la26` + `p4s2`), `storageProfile.slots === 24` (`12 + 12`),
 *   strict `AtomicSpec` socket-to-port `part` symmetry, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_harbor_shipwood_cot';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 180;
const D = 176;

const A = 28;
const B = 180;
const C = 32;
const D_WALL = 128;
const MID = 104;
const MIDZ = 80;

const GRADE = 14; // -0.875m slope-ready foundation depth
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const PLATE = 80; // Clear fisherman cabin interior 14..78 (4.0m)
const RIDGE_RISE = 40; // Inverted ship-keel roof ridge at y = 120
const RIDGE_Y = PLATE + RIDGE_RISE; // 120
const FLUE_TOP = RIDGE_Y + 16; // 136

// Dry closed-shell fluid container cavities (ZERO static water voxels)
const BASIN_X0 = 40;
const BASIN_X1 = 60;
const BASIN_Y0 = GRADE + 4; // 18
const BASIN_Y1 = GRADE + 11; // 25
const BASIN_Z0 = D_WALL + 8; // 136
const BASIN_Z1 = D_WALL + 14; // 142

const BARREL_X0 = B + 5; // 185
const BARREL_X1 = B + 10; // 190
const BARREL_Y0 = GRADE + 3; // 17
const BARREL_Y1 = GRADE + 13; // 27
const BARREL_Z0 = C + 12; // 44
const BARREL_Z1 = C + 17; // 49

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_GLAZE = 'glaze';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_GLOW = 'emissive_glow';

// Separable kinetic node names (matching p4s2 contract)
const DOOR_NODE = 'cot_cabin_door';
const LANTERN_NODE = 'cot_bow_lantern';
const VANE_NODE = 'cot_fish_weathervane';

// Nominal occupied center: X = 6..202 (cx = 104.5), Z = 18..159 (cz = 89.0), Y = 0..137
const NOMINAL_CX = 104.5;
const NOMINAL_CZ = 89.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((PLATE - GRADE - 2) * VS); // 4.0m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'harbor_fish_washing_basin',
    kind: 'fish_washing_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 275,
    spillRimY: toWorldY(BASIN_Y1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'harbor_fish_washing_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
          y: toWorldY(BASIN_Y1),
          z: toWorldZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.22,
      }),
    ]),
  }),
  Object.freeze({
    id: 'coastal_rainwater_barrel',
    kind: 'rainwater_barrel',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 203,
    spillRimY: toWorldY(BARREL_Y1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'coastal_rainwater_barrel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((BARREL_X0 + BARREL_X1 + 1) * 0.5),
          y: toWorldY(BARREL_Y1),
          z: toWorldZ((BARREL_Z0 + BARREL_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.18,
      }),
    ]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.3125,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.0625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'salvaged_shipwood_wharf_veranda_facade',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'ship_rib_timber_knee',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_wharf_landing_and_porthole_facade',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'ship_rib_timber_knee',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_catch_barrel_and_gable_porthole_facade',
      planeCoordM: -6.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'ship_rib_timber_knee',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_sea_galley_chimney_and_net_rack_facade',
      planeCoordM: 6.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'ship_rib_timber_knee',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(26 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toWorldX(MID), 0, toWorldZ(D_WALL)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.1563, -4.4375]),
    Object.freeze([6.1563, -4.4375]),
    Object.freeze([6.1563, 4.4375]),
    Object.freeze([-6.1563, 4.4375]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'sea_eroded_harbor_rubble' }),
    Object.freeze({ zone: 'dado', materialKey: MAT_ASHLAR, surfaceKit: 'harbor_salt_stone_dado' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_TIMBER, surfaceKit: 'salvaged_lapstrake_shipwood' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'tarred_hull_shingle_courses' }),
    Object.freeze({ zone: 'trim', materialKey: MAT_BRASS, surfaceKit: 'weathered_ship_brass_and_copper' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_fish_washing_basin', kind: 'fluid_container', side: 'front', localPos: Object.freeze([toWorldX(50.5), toWorldY(BASIN_Y1), toWorldZ(139.5)]) }),
    Object.freeze({ id: 'fix_rainwater_barrel', kind: 'fluid_container', side: 'right', localPos: Object.freeze([toWorldX(188), toWorldY(BARREL_Y1), toWorldZ(47)]) }),
    Object.freeze({ id: 'fix_bow_lantern', kind: 'hanging_lantern', side: 'front', localPos: Object.freeze([toWorldX(MID), toWorldY(PLATE - 14), toWorldZ(D_WALL + 19)]) }),
    Object.freeze({ id: 'fix_fish_weathervane', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(B + 10), toWorldY(RIDGE_Y + 6), toWorldZ(MIDZ)]) }),
  ]),
});

// Kinetic anchor coordinates
const DOOR_X0 = MID - 13; // 91
const DOOR_Y0 = GRADE + 1; // 15
const DOOR_Z0 = D_WALL - 1; // 127

const LANTERN_GX = MID;
const LANTERN_GY = PLATE - 14; // 66
const LANTERN_GZ = D_WALL + 19; // 147

const VANE_GX = B + 10; // 190
const VANE_GY = RIDGE_Y + 6; // 126
const VANE_GZ = MIDZ; // 80

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '船木舷窗正门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.35,
    pivot: Object.freeze([toWorldX(DOOR_X0), toWorldY(DOOR_Y0), toWorldZ(DOOR_Z0)]),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '前廊黄铜船首灯笼',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.1,
    phase: 0.0,
    pivot: Object.freeze([toWorldX(LANTERN_GX), toWorldY(LANTERN_GY), toWorldZ(LANTERN_GZ)]),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊黄铜海鱼风向标',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.42,
    pivot: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]),
  }),
]);

// Reconciled 9-socket union (`la26` 4 + `p4s2` 5) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    label: '前廊船木渔屋主入口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 22) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL - 10) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    label: '海港船灶烹饪炉台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 20), y: 0, z: toWorldZ(MIDZ) }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 12), y: 0, z: toWorldZ(MIDZ) }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 22), y: 0, z: toWorldZ(MIDZ) }), yaw: -1.5708 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    label: '船舱海味补给木箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 26), y: 0, z: toWorldZ(C + 24) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 26), y: 0, z: toWorldZ(C + 14) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 26), y: 0, z: toWorldZ(C + 26) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    label: '舱内黄铜船灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 42), y: 0, z: toWorldZ(MIDZ + 8) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 42), y: 1.4, z: toWorldZ(MIDZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 42), y: 0, z: toWorldZ(MIDZ + 10) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cot_cabin_door_socket',
    kind: 'control',
    label: '推开船木舷窗正门',
    part: DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 12) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0.9, z: toWorldZ(D_WALL + 2) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL - 10) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'fish_washing_basin_socket',
    kind: 'water',
    label: '前甲板石砌洗渔盆',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: 0, z: toWorldZ(D_WALL + 20) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: toWorldY(BASIN_Y1), z: toWorldZ(BASIN_Z1) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(50), y: 0, z: toWorldZ(D_WALL + 22) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cabin_dining_bench_socket',
    kind: 'seat',
    label: '船木餐桌木凳',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 32), y: 0, z: toWorldZ(D_WALL - 30) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 32), y: 0.45, z: toWorldZ(D_WALL - 22) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 32), y: 0, z: toWorldZ(D_WALL - 32) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'fisher_gear_chest_socket',
    kind: 'storage',
    label: '船长渔网与缆绳箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 30), y: 0, z: toWorldZ(D_WALL - 28) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 30), y: 0.65, z: toWorldZ(D_WALL - 16) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 30), y: 0, z: toWorldZ(D_WALL - 30) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'cot_bow_lantern_socket',
    kind: 'light',
    label: '前廊黄铜船首灯笼',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 24) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(LANTERN_GX), y: toWorldY(LANTERN_GY - 8), z: toWorldZ(LANTERN_GZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D_WALL + 26) }), yaw: 0 }),
  }),
]);

// storageProfile.slots === 24 === 12 (supply_storage_chest) + 12 (fisher_gear_storage)
export const furnishingMeta = Object.freeze({
  category: 'homeland_harbor_shipwood_cot',
  storageProfile: Object.freeze({
    kind: 'fisher_gear_and_galley_chests',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([toWorldX(MID), 0, toWorldZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_primary_work_station',
      at: Object.freeze([toWorldX(B - 12), 0.5, toWorldZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['goods', 'supplies']),
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([toWorldX(B - 26), 0.5, toWorldZ(C + 14)]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([toWorldX(A + 42), 1.4, toWorldZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'cot_entry_door',
      kind: 'control',
      node: DOOR_NODE,
      socket: 'cot_cabin_door_socket',
      at: Object.freeze([toWorldX(MID), 0.9, toWorldZ(D_WALL + 2)]),
    }),
    Object.freeze({
      id: 'fish_washing_station',
      kind: 'water',
      socket: 'fish_washing_basin_socket',
      at: Object.freeze([toWorldX(50.5), toWorldY(BASIN_Y1), toWorldZ(139.5)]),
    }),
    Object.freeze({
      id: 'cabin_dining_seat',
      kind: 'seat',
      socket: 'cabin_dining_bench_socket',
      at: Object.freeze([toWorldX(A + 32), 0.45, toWorldZ(D_WALL - 22)]),
    }),
    Object.freeze({
      id: 'fisher_gear_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['fish', 'rope', 'net', 'tool']),
      socket: 'fisher_gear_chest_socket',
      at: Object.freeze([toWorldX(B - 30), 0.65, toWorldZ(D_WALL - 16)]),
    }),
    Object.freeze({
      id: 'cot_bow_lantern_light',
      kind: 'light',
      socket: 'cot_bow_lantern_socket',
      at: Object.freeze([toWorldX(LANTERN_GX), toWorldY(LANTERN_GY - 8), toWorldZ(LANTERN_GZ)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'harbor_coastal',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'harbor_shipwood_cot',
  name: '船木渔屋',
  nameZh: '船木渔屋',
  nameEn: 'Salvaged-Shipwood Coastal Fisher Cot',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: r4(ORIGIN_Y),
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'fisherman_living_cabin',
        name: '船木渔夫起居室',
        floor: 0,
        floorY: f0Y,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: r4(f0Y + STORY1_M), z: zMax }),
        }),
        features: Object.freeze([
          'shipwood_dining_table',
          'built_in_bunk_and_hammock_frame',
          'fishing_gear_and_oar_rack',
          'hollow_sea_galley_stove',
          'open_galley_flue',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_deck_cabin_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: r4(26 * VS),
        heightM: r4(38 * VS),
      }),
      Object.freeze({
        id: 'rear_wharf_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: r4(20 * VS),
        heightM: r4(36 * VS),
      }),
    ]),
    stairs: Object.freeze([]),
    waterCavities: Object.freeze([
      Object.freeze({
        id: 'harbor_fish_washing_basin',
        kind: 'fish_washing_basin',
        bedYMeters: mapper.toY(BASIN_Y0),
        rimYMeters: mapper.toY(BASIN_Y1),
        surfaceYMeters: mapper.toY(BASIN_Y1 - 1),
        boundsVoxels: Object.freeze({ x0: BASIN_X0, y0: BASIN_Y0, z0: BASIN_Z0, x1: BASIN_X1, y1: BASIN_Y1, z1: BASIN_Z1 }),
      }),
      Object.freeze({
        id: 'coastal_rainwater_barrel',
        kind: 'rainwater_barrel',
        bedYMeters: mapper.toY(BARREL_Y0),
        rimYMeters: mapper.toY(BARREL_Y1),
        surfaceYMeters: mapper.toY(BARREL_Y1 - 1),
        boundsVoxels: Object.freeze({ x0: BARREL_X0, y0: BARREL_Y0, z0: BARREL_Z0, x1: BARREL_X1, y1: BARREL_Y1, z1: BARREL_Z1 }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => toWorldX(x),
  toY: (y) => toWorldY(y),
  toZ: (z) => toWorldZ(z),
});

// =============================================================================
// ORTHOGONAL SEMANTIC PAINTERS & HELPERS
// =============================================================================

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_TIMBER) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupied(g) {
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
  };
}

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + ORIGIN_Y),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(ORIGIN_Y),
  };
}

function makePalette() {
  return {
    rubbleXY: orthoPaint('ashlar', 0x626a70, 'xy', { courseH: 5, blockW: 10, quantizeNormal: 1 }),
    rubbleZY: orthoPaint('ashlar', 0x626a70, 'zy', { courseH: 5, blockW: 10, quantizeNormal: 1 }),
    rubbleXZ: orthoPaint('ashlar', 0x5c646a, 'xz', { blockW: 8, blockD: 8, quantizeNormal: 1 }),
    rubbleFlat: 0x626a70,
    seaMoss: paint('plaster', 0x3e5c42, { variance: 0.08 }),
    trimStone: orthoPaint('ashlar', 0x91979c, 'xy', { courseH: 5, blockW: 10 }),
    trimStoneFlat: 0x91979c,
    jointStone: 0x42474c,
    stoveStoneZY: orthoPaint('ashlar', 0x545a60, 'zy', { courseH: 5, blockW: 10 }),
    stoveStoneFlat: 0x545a60,

    tarTimberXY: orthoPaint('timber', 0x3a2b22, 'xy', { quantizeNormal: 1 }),
    tarTimberZY: orthoPaint('timber', 0x3a2b22, 'zy', { quantizeNormal: 1 }),
    tarTimberFlat: 0x3a2b22,
    shipWallXY: orthoPaint('timber', 0x76614d, 'xy', { quantizeNormal: 1 }),
    shipWallZY: orthoPaint('timber', 0x76614d, 'zy', { quantizeNormal: 1 }),
    hullTealXY: orthoPaint('timber', 0x3d6870, 'xy', { quantizeNormal: 1 }),
    hullTealZY: orthoPaint('timber', 0x3d6870, 'zy', { quantizeNormal: 1 }),
    hullTealFlat: 0x3d6870,
    bleachedOakXY: orthoPaint('timber', 0x9e8769, 'xy', { quantizeNormal: 1 }),
    bleachedOakZY: orthoPaint('timber', 0x9e8769, 'zy', { quantizeNormal: 1 }),
    bleachedOakFlat: 0x9e8769,
    deckWoodXZ: orthoPaint('timber', 0x826b51, 'xz', { blockW: 8, blockD: 4, quantizeNormal: 1 }),
    barrelWood: paint('timber', 0x6b4b32),

    hullRoofMid: orthoPaint('tile', 0x46535f, 'xz', { courseH: 3, blockW: 6, quantizeNormal: 1 }),
    hullRoofDark: orthoPaint('tile', 0x35404a, 'xz', { courseH: 3, blockW: 6, quantizeNormal: 1 }),
    copperPatina: paint('metal', 0x4f8479, { variance: 0.06 }),
    copperBright: paint('metal', 0xb67746, { variance: 0.05 }),
    brassTrim: paint('metal', 0xbe9244, { variance: 0.06 }),
    brassFlat: 0xbe9244,
    brassDark: 0x8c692c,
    forgedIron: paint('metal', 0x2c3036, { variance: 0.05 }),
    ironFlat: 0x2c3036,

    ropeHemp: paint('thatch', 0xc2ab7b),
    netCord: paint('thatch', 0x8f8368),
    buoyGlass: paint('glaze', 0x5ba39a),
    linenCream: paint('plaster', 0xdcd3bf, { variance: 0.05 }),
    blanketRed: paint('plaster', 0x943a2e, { variance: 0.06 }),
    lampGlow: 0xf4b650,
    hearthGlow: 0xff7b29,
  };
}

function addCabinWindow(g, face, plane, uCenter, vBase, halfW, winH, isPorthole, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, isPorthole ? MAT_BRASS : MAT_TIMBER);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const frameCol = isPorthole ? P.brassFlat : P.tarTimberFlat;
  const frameMat = isPorthole ? MAT_BRASS : MAT_TIMBER;

  // 1. Frame sill, lintel, jambs & optional brass porthole corner lugs FIRST
  wf(u0 - 1, vBase - 1, -1, u1 + 1, vBase + 1, 3, frameCol, frameMat);
  wf(u0 - 1, vTop - 1, -1, u1 + 1, vTop + 1, 3, frameCol, frameMat);
  wf(u0 - 1, vBase, -1, u0 + 1, vTop, 2, frameCol, frameMat);
  wf(u1 - 1, vBase, -1, u1 + 1, vTop, 2, frameCol, frameMat);

  // 2. Carve unobstructed reveal cavity AFTER outer frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase + 2, u0 + 2] : [u0 + 2, vBase + 2, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop - 2, u1 - 2] : [u1 - 2, vTop - 2, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior mullions & porthole chamfer bolts strictly at d = 0..2 (clear of glass at d = -3.0)
  if (isPorthole) {
    wf(u0 + 2, vBase + 2, 1, u0 + 2, vBase + 2, 2, P.brassDark, MAT_BRASS);
    wf(u1 - 2, vBase + 2, 1, u1 - 2, vBase + 2, 2, P.brassDark, MAT_BRASS);
    wf(u0 + 2, vTop - 2, 1, u0 + 2, vTop - 2, 2, P.brassDark, MAT_BRASS);
    wf(u1 - 2, vTop - 2, 1, u1 - 2, vTop - 2, 2, P.brassDark, MAT_BRASS);
  }
  const vMid = Math.floor((vBase + vTop) * 0.5);
  wf(uCenter, vBase + 2, 0, uCenter, vTop - 2, 1, isPorthole ? P.brassDark : P.bleachedOakFlat, isPorthole ? MAT_BRASS : MAT_TIMBER);
  wf(u0 + 2, vMid, 0, u1 - 2, vMid, 1, isPorthole ? P.brassDark : P.bleachedOakFlat, isPorthole ? MAT_BRASS : MAT_TIMBER);

  // 4. Translucent glass pane inside cleared air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (vBase + vTop + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 4) * VS), r4((winH - 4) * VS)],
    tint: 0xc2d8e0,
    opacity: 0.36,
  });
}

function addBrassShipLantern(g, x, yTop, z, dropCells, P) {
  clampBox(g, x, yTop - dropCells, z, x, yTop, z, P.ironFlat, MAT_IRON);
  clampBox(g, x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, P.brassFlat, MAT_BRASS);
  clampBox(g, x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, P.brassFlat, MAT_BRASS);
  clampBox(g, x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, P.lampGlow, MAT_LAMP);
}

function addPierBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  wf(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD, P.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu, rodY, outD, cu, rodY, outD, P.brassFlat, MAT_BRASS);
  }
  const outerVox = plane + sign * outD;
  return sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
}

// =============================================================================
// SEPARABLE CANONICAL-MATERIAL KINETIC SUBMESHES
// =============================================================================

function buildCabinDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(24, 36, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 23, 35, 2, P.shipWallXY, MAT_TIMBER);
  sg.box(0, 0, 1, 23, 2, 2, P.tarTimberFlat, MAT_TIMBER);
  sg.box(0, 33, 1, 23, 35, 2, P.tarTimberFlat, MAT_TIMBER);
  sg.box(0, 16, 1, 23, 17, 2, P.tarTimberFlat, MAT_TIMBER);
  // Brass porthole ring on upper door panel
  sg.box(8, 22, 0, 15, 29, 3, P.brassFlat, MAT_BRASS);
  sg.box(10, 24, 0, 13, 27, 3, P.buoyGlass, MAT_GLAZE);
  sg.box(19, 14, 0, 21, 18, 3, P.ironFlat, MAT_IRON);
  return sg;
}

function buildBowLanternSubGrid(P) {
  const sg = new VoxelCraftGrid(7, 13, 7, { voxelSizeMeters: VS });
  sg.box(3, 9, 3, 3, 12, 3, P.ironFlat, MAT_IRON);
  sg.box(1, 7, 1, 5, 8, 5, P.brassFlat, MAT_BRASS);
  sg.box(2, 2, 2, 4, 6, 4, P.lampGlow, MAT_LAMP);
  for (const lx of [1, 5]) {
    for (const lz of [1, 5]) {
      sg.box(lx, 2, lz, lx, 6, lz, P.brassDark, MAT_BRASS);
    }
  }
  sg.box(1, 0, 1, 5, 1, 5, P.brassFlat, MAT_BRASS);
  return sg;
}

function buildFishWeathervaneSubGrid(P) {
  const sg = new VoxelCraftGrid(15, 9, 3, { voxelSizeMeters: VS });
  sg.box(7, 0, 1, 7, 7, 1, P.ironFlat, MAT_IRON);
  sg.box(3, 4, 1, 11, 7, 1, P.brassFlat, MAT_BRASS);
  sg.box(0, 3, 1, 2, 8, 1, P.brassDark, MAT_BRASS);
  sg.box(12, 5, 1, 14, 6, 1, P.brassFlat, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS + ORIGIN_Y;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotWorld },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

// =============================================================================
// MAIN 0.0625M HARBOR SHIPWOOD COT SCULPTOR
// =============================================================================

function sculptHarborCot(g, P, glassSpecs, clothSpecs) {
  // 1. Sea-Eroded Rubble Low Plinth, Tarred Pilings, Boarding Steps & Pads (100% solid to gy = 0)
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, P.rubbleXZ, MAT_STONE);
  clampBox(g, A - 6, 0, C - 6, B + 6, GRADE, C - 4, P.rubbleXY, MAT_STONE);
  clampBox(g, A - 6, 0, D_WALL + 4, B + 6, GRADE, D_WALL + 6, P.rubbleXY, MAT_STONE);
  clampBox(g, A - 6, 0, C - 6, A - 4, GRADE, D_WALL + 6, P.rubbleZY, MAT_STONE);
  clampBox(g, B + 4, 0, C - 6, B + 6, GRADE, D_WALL + 6, P.rubbleZY, MAT_STONE);
  // Subtle sea-moss damp course at rubble waterline
  clampBox(g, A - 6, 0, C - 6, B + 6, 2, C - 5, P.seaMoss, MAT_FOLIAGE);
  clampBox(g, A - 6, 0, D_WALL + 5, B + 6, 2, D_WALL + 6, P.seaMoss, MAT_FOLIAGE);

  // Front overhanging wooden deck substructure & rubble steps grounded to gy = 0
  clampBox(g, A + 2, 0, D_WALL + 4, B - 2, GRADE - 1, D_WALL + 22, P.rubbleXY, MAT_STONE);
  clampBox(g, MID - 22, 0, D_WALL + 22, MID + 22, GRADE - 5, D_WALL + 27, P.rubbleXY, MAT_STONE);
  clampBox(g, MID - 16, 0, D_WALL + 27, MID + 16, GRADE - 9, D_WALL + 31, P.rubbleXY, MAT_STONE);
  // Rear wharf landing pad grounded to gy = 0
  clampBox(g, MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, P.rubbleXY, MAT_STONE);
  // West fish-catch barrel stone pad & East sea-stove + rainwater-barrel stone pads grounded to gy = 0
  clampBox(g, A - 12, 0, MIDZ - 24, A - 6, GRADE, MIDZ + 24, P.rubbleZY, MAT_STONE);
  clampBox(g, B + 4, 0, C + 8, B + 14, GRADE, D_WALL - 8, P.rubbleZY, MAT_STONE);

  // 2. Main 1-Story Salvaged Ship-Plank Cottage Shell (5-cell walls)
  clampBox(g, A, GRADE, C, B, GRADE + 16, C + 4, P.rubbleXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, D_WALL - 4, B, GRADE + 16, D_WALL, P.rubbleXY, MAT_ASHLAR);
  clampBox(g, A, GRADE, C, A + 4, GRADE + 16, D_WALL, P.rubbleZY, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE, C, B, GRADE + 16, D_WALL, P.rubbleZY, MAT_ASHLAR);

  clampBox(g, A, GRADE + 17, C, B, PLATE, C + 4, P.shipWallXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 17, D_WALL - 4, B, PLATE, D_WALL, P.shipWallXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 17, C, A + 4, PLATE, D_WALL, P.shipWallZY, MAT_TIMBER);
  clampBox(g, B - 4, GRADE + 17, C, B, PLATE, D_WALL, P.shipWallZY, MAT_TIMBER);

  // Salt-washed hull-teal painted strake band around cabin mid-hull
  clampBox(g, A, GRADE + 34, C, B, GRADE + 42, C + 1, P.hullTealXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 34, D_WALL - 1, B, GRADE + 42, D_WALL, P.hullTealXY, MAT_TIMBER);
  clampBox(g, A, GRADE + 34, C, A + 1, GRADE + 42, D_WALL, P.hullTealZY, MAT_TIMBER);
  clampBox(g, B - 1, GRADE + 34, C, B, GRADE + 42, D_WALL, P.hullTealZY, MAT_TIMBER);

  // Carve walkable fisherman living cabin & lay salvaged ship-deck plank floor
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  clampBox(g, A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, P.deckWoodXZ, MAT_TIMBER);
  clampBox(g, A + 4, GRADE, D_WALL + 4, B - 4, GRADE, D_WALL + 21, P.deckWoodXZ, MAT_TIMBER);

  // 3. Four-Sided Wall Frames, Tar-Soaked Ship-Timber Pile Piers & Lapstrake Hull Wales
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  const longPiers = [A + 4, A + 38, A + 68, B - 68, B - 38, B - 4];
  const sidePiers = [C + 4, MIDZ - 18, MIDZ + 18, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, P.trimStoneFlat, MAT_ASHLAR);
    stamp(A, GRADE + 15, 0, B, GRADE + 17, 3, P.tarTimberFlat, MAT_TIMBER);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, P.tarTimberFlat, MAT_TIMBER);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: P.rubbleFlat, trim: P.trimStoneFlat });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: P.tarTimberFlat, trim: P.bleachedOakFlat });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, P.trimStoneFlat, MAT_ASHLAR);
    stamp(C, GRADE + 15, 0, D_WALL, GRADE + 17, 3, P.tarTimberFlat, MAT_TIMBER);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, P.tarTimberFlat, MAT_TIMBER);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 16, half: 3, stone: P.rubbleFlat, trim: P.trimStoneFlat });
      steppedPier(stamp, { center: u, base: GRADE + 17, spring: PLATE - 3, half: 2, stone: P.tarTimberFlat, trim: P.bleachedOakFlat });
    }
  }

  // Heavy salvaged ship-rib corner posts & forged-iron/copper knee straps
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 3, GRADE + 1, cz - 3, cx + 3, PLATE, cz + 3, P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, cx - 3, GRADE + 16, cz - 3, cx + 3, GRADE + 18, cz + 3, P.ironFlat, MAT_IRON);
    clampBox(g, cx - 3, GRADE + 42, cz - 3, cx + 3, GRADE + 44, cz + 3, P.copperBright, MAT_BRASS);
  }

  // 4. Front Arched Cabin Door (>= 2.375m tall), Rear Wharf Doorway & Overhanging Wharf Deck
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 6, MID + 13, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 27,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.tarTimberFlat,
    joint: P.brassFlat,
    key: P.bleachedOakFlat,
  });
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 36, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.tarTimberFlat,
    joint: P.jointStone,
    key: P.bleachedOakFlat,
  });

  // Tar-soaked deck verandah posts grounded solid to gy = 0 + overhanging ship-plank awning
  for (const px of [A + 8, MID - 20, MID + 20, B - 8]) {
    clampBox(g, px - 3, 0, D_WALL + 17, px + 3, GRADE + 5, D_WALL + 22, P.rubbleXY, MAT_STONE);
    clampBox(g, px - 2, GRADE + 5, D_WALL + 18, px + 2, PLATE - 11, D_WALL + 21, P.tarTimberXY, MAT_TIMBER);
  }
  clampBox(g, A + 5, PLATE - 12, D_WALL + 17, B - 5, PLATE - 9, D_WALL + 22, P.tarTimberFlat, MAT_TIMBER);
  for (let i = 0; i < 9; i += 1) {
    clampBox(g, A + 3, PLATE - 9 + i, D_WALL + 1, B - 3, PLATE - 8 + i, D_WALL + 24 - i * 2, i % 2 === 0 ? P.hullRoofMid : P.hullRoofDark, MAT_TILE);
  }
  // Heavy rope-wrapped mooring bollards grounded solid to gy = 0 at front deck corners
  for (const bx of [A + 12, B - 12]) {
    clampBox(g, bx - 2, 0, D_WALL + 22, bx + 2, GRADE + 13, D_WALL + 26, P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, bx - 3, GRADE + 7, D_WALL + 21, bx + 3, GRADE + 10, D_WALL + 27, P.ropeHemp, MAT_THATCH);
    clampBox(g, bx - 2, GRADE + 14, D_WALL + 22, bx + 2, GRADE + 14, D_WALL + 26, P.ironFlat, MAT_IRON);
  }
  // Front-West DRY CLOSED-SHELL Stone Fish-Washing Basin (ZERO static water voxels!)
  clampBox(g, BASIN_X0 - 2, GRADE + 1, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_Y1, BASIN_Z1 + 2, P.rubbleXY, MAT_ASHLAR);
  clampBox(g, BASIN_X0 - 2, BASIN_Y1 - 1, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_Y1, BASIN_Z1 + 2, P.trimStoneFlat, MAT_ASHLAR);
  g.clearBox(BASIN_X0, BASIN_Y0, BASIN_Z0, BASIN_X1, BASIN_Y1 + 2, BASIN_Z1);
  clampBox(g, BASIN_X0, GRADE + 1, BASIN_Z0, BASIN_X1, BASIN_Y0 - 1, BASIN_Z1, P.rubbleXZ, MAT_STONE);

  // Front-East wooden deck bench, deck balustrade rails & glass-buoy drying rail
  clampBox(g, MID + 24, GRADE + 1, D_WALL + 11, B - 16, GRADE + 7, D_WALL + 16, P.tarTimberFlat, MAT_TIMBER);
  clampBox(g, MID + 23, GRADE + 7, D_WALL + 10, B - 15, GRADE + 9, D_WALL + 17, P.bleachedOakFlat, MAT_TIMBER);
  // Turned wharf deck railing balusters along front-West & front-East deck edges
  for (const [rx0, rx1] of [[A + 12, MID - 23], [MID + 23, B - 12]]) {
    clampBox(g, rx0, GRADE + 13, D_WALL + 19, rx1, GRADE + 14, D_WALL + 20, P.bleachedOakXY, MAT_TIMBER);
    clampBox(g, rx0, GRADE + 5, D_WALL + 19, rx1, GRADE + 6, D_WALL + 20, P.tarTimberXY, MAT_TIMBER);
    for (let bx = rx0 + 4; bx <= rx1 - 4; bx += 6) {
      clampBox(g, bx, GRADE + 1, D_WALL + 19, bx + 1, GRADE + 13, D_WALL + 20, P.tarTimberXY, MAT_TIMBER);
    }
  }
  // Carved exposed ship-timber rafter tails under front & rear hull eaves
  for (let rx = A + 6; rx <= B - 6; rx += 8) {
    clampBox(g, rx, PLATE - 3, C - 6, rx + 1, PLATE - 1, C - 1, P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, rx, PLATE - 3, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 6, P.tarTimberFlat, MAT_TIMBER);
  }
  // Coiled hemp hawser rope stack beside West mooring bollard
  clampBox(g, A + 18, GRADE + 1, D_WALL + 17, A + 24, GRADE + 5, D_WALL + 21, P.ropeHemp, MAT_THATCH);
  clampBox(g, A + 19, GRADE + 6, D_WALL + 18, A + 23, GRADE + 8, D_WALL + 20, P.ropeHemp, MAT_THATCH);
  clampBox(g, MID + 22, GRADE + 38, D_WALL + 18, B - 8, GRADE + 39, D_WALL + 20, P.bleachedOakFlat, MAT_TIMBER);
  for (const bx of [MID + 28, MID + 40, B - 18]) {
    clampBox(g, bx, GRADE + 33, D_WALL + 18, bx + 2, GRADE + 36, D_WALL + 20, P.buoyGlass, MAT_GLAZE);
    clampBox(g, bx + 1, GRADE + 36, D_WALL + 19, bx + 1, GRADE + 38, D_WALL + 19, P.ropeHemp, MAT_THATCH);
  }

  // 5. Watertight Inverted Ship-Keel & Curved-Rib Tarred-Shingle Hull Roof (ZERO crown slit!)
  const halfHullMax = Math.floor((D_WALL - C) * 0.5) + 8; // 56
  for (let dy = 0; dy <= RIDGE_RISE; dy += 1) {
    const ry = PLATE + dy;
    const t = dy / RIDGE_RISE;
    const tNext = Math.min(1, (dy + 1) / RIDGE_RISE);
    const halfZ = Math.round(halfHullMax * Math.sqrt(Math.max(0, 1 - t * t)));
    const nextHalfZ = Math.round(halfHullMax * Math.sqrt(Math.max(0, 1 - tNext * tNext)));
    const innerZ = Math.max(0, nextHalfZ - 3);

    // Gable wall fills (pure vertical course parity)
    const gableZ = Math.max(0, halfZ - 6);
    if (gableZ > 0 && dy < RIDGE_RISE - 1) {
      const gCol = Math.floor(ry / 4) % 2 === 0 ? P.shipWallZY : P.bleachedOakZY;
      clampBox(g, A, ry, MIDZ - gableZ, A + 4, ry, MIDZ + gableZ, gCol, MAT_TIMBER);
      clampBox(g, B - 4, ry, MIDZ - gableZ, B, ry, MIDZ + gableZ, gCol, MAT_TIMBER);
    }

    // Watertight curved shingle hull shell bridged inward to innerZ
    const roofCol = Math.floor(dy / 3) % 2 === 0 ? P.hullRoofMid : P.hullRoofDark;
    clampBox(g, A - 8, ry, MIDZ - halfZ, B + 8, ry, MIDZ - innerZ, roofCol, MAT_TILE);
    clampBox(g, A - 8, ry, MIDZ + innerZ, B + 8, ry, MIDZ + halfZ, roofCol, MAT_TILE);
    // Tarred oak bargeboards on West & East gable overhangs
    clampBox(g, A - 8, ry, MIDZ - halfZ, A - 6, ry, MIDZ - Math.max(0, halfZ - 3), P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, A - 8, ry, MIDZ + Math.max(0, halfZ - 3), A - 6, ry, MIDZ + halfZ, P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, B + 6, ry, MIDZ - halfZ, B + 8, ry, MIDZ - Math.max(0, halfZ - 3), P.tarTimberFlat, MAT_TIMBER);
    clampBox(g, B + 6, ry, MIDZ + Math.max(0, halfZ - 3), B + 8, ry, MIDZ + halfZ, P.tarTimberFlat, MAT_TIMBER);

    // External curved ship-rib bands + verdigris copper sheathing strips
    for (const rx of [A + 20, A + 56, B - 56, B - 20]) {
      clampBox(g, rx - 1, ry, MIDZ - halfZ - 1, rx + 1, ry, MIDZ - halfZ, P.tarTimberFlat, MAT_TIMBER);
      clampBox(g, rx - 1, ry, MIDZ + halfZ, rx + 1, ry, MIDZ + halfZ + 1, P.tarTimberFlat, MAT_TIMBER);
      clampBox(g, rx, ry, MIDZ - halfZ - 1, rx, ry, MIDZ - halfZ - 1, P.copperPatina, MAT_BRASS);
      clampBox(g, rx, ry, MIDZ + halfZ + 1, rx, ry, MIDZ + halfZ + 1, P.copperPatina, MAT_BRASS);
    }
  }
  // Massive inverted oak ship-keel spine along roof ridge + upturned prow/sternpost ends
  clampBox(g, A - 14, RIDGE_Y - 1, MIDZ - 3, B + 14, RIDGE_Y + 4, MIDZ + 3, P.tarTimberFlat, MAT_TIMBER);
  clampBox(g, A - 14, RIDGE_Y + 4, MIDZ - 1, B + 14, RIDGE_Y + 6, MIDZ + 1, P.brassFlat, MAT_BRASS);
  for (const [gx, dir] of [[A - 14, -1], [B + 14, 1]]) {
    for (let i = 0; i < 8; i += 1) {
      clampBox(g, gx + dir * i, RIDGE_Y + 1 + i, MIDZ - 2, gx + dir * (i + 1), RIDGE_Y + 4 + i, MIDZ + 2, P.tarTimberFlat, MAT_TIMBER);
    }
  }

  // 6. Brass-Rimmed Porthole & Square-Grid Glazed Windows (16 glassPanes, carved AFTER roof!)
  // Front facade: 2 square-grid + 2 brass portholes = 4
  for (const wx of [A + 22, B - 22]) {
    addCabinWindow(g, 'front', D_WALL, wx, GRADE + 20, 6, 22, false, P, glassSpecs);
  }
  for (const wx of [A + 52, B - 52]) {
    addCabinWindow(g, 'front', D_WALL, wx, GRADE + 24, 5, 14, true, P, glassSpecs);
  }
  // Rear facade: 4 main square-grid (>= 16 vox clear of corner piers 32 & 176) = 4
  for (const wx of [A + 26, A + 54, B - 54, B - 26]) {
    addCabinWindow(g, 'rear', C, wx, GRADE + 20, 6, 22, false, P, glassSpecs);
  }
  // Left gable: 2 lower square (>= 14 vox from piers 36 & 124) + 2 upper gable portholes = 4
  for (const wz of [C + 24, D_WALL - 24]) {
    addCabinWindow(g, 'left', A, wz, GRADE + 20, 6, 22, false, P, glassSpecs);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addCabinWindow(g, 'left', A, wz, PLATE + 5, 5, 13, true, P, glassSpecs);
  }
  // Right gable (flanking sea-stove chimney): 2 lower square + 2 upper gable portholes = 4 -> 16 total
  for (const wz of [C + 24, D_WALL - 24]) {
    addCabinWindow(g, 'right', B, wz, GRADE + 20, 6, 22, false, P, glassSpecs);
  }
  for (const wz of [MIDZ - 14, MIDZ + 14]) {
    addCabinWindow(g, 'right', B, wz, PLATE + 5, 5, 13, true, P, glassSpecs);
  }

  // 7. HOLLOW SEA-GALLEY STOVE & CONTINUOUS OPEN FLUE ON EAST WALL (ZERO FIRE/SMOKE!)
  clampBox(g, B - 9, 0, MIDZ - 9, B + 7, GRADE + 20, MIDZ + 9, P.stoveStoneZY, MAT_ASHLAR);
  clampBox(g, B - 10, GRADE + 19, MIDZ - 10, B + 8, GRADE + 21, MIDZ + 10, P.trimStoneFlat, MAT_ASHLAR);
  clampBox(g, B - 4, GRADE + 21, MIDZ - 6, B + 7, FLUE_TOP - 6, MIDZ + 6, P.stoveStoneZY, MAT_ASHLAR);
  clampBox(g, B - 5, PLATE + 6, MIDZ - 7, B + 8, PLATE + 8, MIDZ + 7, P.brassFlat, MAT_BRASS);
  for (const [px, pz] of [
    [B - 3, MIDZ - 5],
    [B + 5, MIDZ - 5],
    [B - 3, MIDZ + 4],
    [B + 5, MIDZ + 4],
  ]) {
    clampBox(g, px, FLUE_TOP - 6, pz, px + 1, FLUE_TOP - 1, pz + 1, P.forgedIron, MAT_METAL);
  }
  clampBox(g, B - 6, FLUE_TOP - 1, MIDZ - 8, B + 9, FLUE_TOP + 1, MIDZ + 8, P.hullRoofDark, MAT_TILE);
  // Carve empty sea-galley hearth & continuous hollow flue straight to cowl vents
  g.clearBox(B - 11, GRADE + 3, MIDZ - 5, B + 1, GRADE + 15, MIDZ + 5);
  g.clearBox(B - 1, GRADE + 3, MIDZ - 3, B + 4, FLUE_TOP - 2, MIDZ + 3);
  g.clearBox(B - 5, FLUE_TOP - 5, MIDZ - 4, B + 8, FLUE_TOP - 2, MIDZ + 4);
  g.clearBox(B - 2, FLUE_TOP - 5, MIDZ - 7, B + 5, FLUE_TOP - 2, MIDZ + 7);
  // Warm driftwood ember bed inside hearth firebox
  clampBox(g, B - 7, GRADE + 3, MIDZ - 3, B - 2, GRADE + 5, MIDZ + 3, P.hearthGlow, MAT_GLOW);

  // East exterior DRY CLOSED-SHELL iron-hooped oak rainwater barrel (`coastal_rainwater_barrel`, ZERO water!)
  clampBox(g, BARREL_X0 - 2, GRADE + 1, BARREL_Z0 - 2, BARREL_X1 + 2, BARREL_Y1, BARREL_Z1 + 2, P.barrelWood, MAT_TIMBER);
  clampBox(g, BARREL_X0 - 2, GRADE + 5, BARREL_Z0 - 2, BARREL_X1 + 2, GRADE + 6, BARREL_Z1 + 2, P.ironFlat, MAT_IRON);
  clampBox(g, BARREL_X0 - 2, GRADE + 10, BARREL_Z0 - 2, BARREL_X1 + 2, GRADE + 11, BARREL_Z1 + 2, P.ironFlat, MAT_IRON);
  g.clearBox(BARREL_X0, BARREL_Y0, BARREL_Z0, BARREL_X1, BARREL_Y1 + 2, BARREL_Z1);
  clampBox(g, BARREL_X0, GRADE + 1, BARREL_Z0, BARREL_X1, BARREL_Y0 - 1, BARREL_Z1, P.tarTimberFlat, MAT_TIMBER);

  // East exterior fishing-net drying frame (for `kind: 'bunting'` hanging net drape)
  const netX = B + 11; // 191
  clampBox(g, netX - 1, GRADE + 1, 96, netX + 1, GRADE + 34, 98, P.tarTimberFlat, MAT_TIMBER);
  clampBox(g, netX - 1, GRADE + 1, 118, netX + 1, GRADE + 34, 120, P.tarTimberFlat, MAT_TIMBER);
  clampBox(g, netX - 1, GRADE + 33, 95, netX + 1, GRADE + 34, 121, P.bleachedOakFlat, MAT_TIMBER);
  // 1x1x1 brass pin rings at t = -0.4, 0, +0.4 on exposed +X outer face (netX + 1)
  for (const frac of [-0.4, 0, 0.4]) {
    const cz = Math.round(108 + frac * 18);
    clampBox(g, netX + 1, GRADE + 33, cz, netX + 1, GRADE + 33, cz, P.brassFlat, MAT_BRASS);
  }

  // 8. Walkable Interior: Shipwood Table, Bunk/Hammock Frame, Fishing Gear Rack & West Catch Barrels
  for (const bx of [A + 38, A + 68, B - 68, B - 38]) {
    clampBox(g, bx - 2, PLATE - 6, C + 5, bx + 2, PLATE - 2, D_WALL - 5, P.tarTimberFlat, MAT_TIMBER);
  }
  // West interior built-in ship-bunk (inset clear of left/rear windows)
  clampBox(g, A + 10, GRADE + 1, C + 10, A + 38, GRADE + 9, C + 24, P.tarTimberXY, MAT_TIMBER);
  clampBox(g, A + 12, GRADE + 9, C + 12, A + 36, GRADE + 11, C + 22, P.linenCream, MAT_FABRIC);
  clampBox(g, A + 18, GRADE + 11, C + 12, A + 36, GRADE + 12, C + 22, P.blanketRed, MAT_FABRIC);
  clampBox(g, A + 10, GRADE + 1, C + 10, A + 12, GRADE + 26, C + 12, P.tarTimberFlat, MAT_TIMBER);
  clampBox(g, A + 36, GRADE + 1, C + 10, A + 38, GRADE + 26, C + 12, P.tarTimberFlat, MAT_TIMBER);

  // Central-west shipwood dining table & bench
  clampBox(g, A + 18, GRADE + 1, D_WALL - 28, A + 46, GRADE + 11, D_WALL - 14, P.tarTimberXY, MAT_TIMBER);
  clampBox(g, A + 17, GRADE + 11, D_WALL - 29, A + 47, GRADE + 13, D_WALL - 13, P.bleachedOakFlat, MAT_TIMBER);

  // East wall fishing gear & oar rack + captain's gear chest
  clampBox(g, B - 38, GRADE + 1, C + 10, B - 14, GRADE + 26, C + 15, P.tarTimberXY, MAT_TIMBER);
  g.clearBox(B - 36, GRADE + 4, C + 11, B - 16, GRADE + 24, C + 16);
  for (const sy of [GRADE + 10, GRADE + 18]) {
    clampBox(g, B - 37, sy, C + 10, B - 15, sy + 1, C + 15, P.bleachedOakFlat, MAT_TIMBER);
  }
  clampBox(g, B - 40, GRADE + 1, D_WALL - 22, B - 20, GRADE + 11, D_WALL - 12, P.tarTimberXY, MAT_TIMBER);
  clampBox(g, B - 41, GRADE + 11, D_WALL - 23, B - 19, GRADE + 12, D_WALL - 11, P.bleachedOakFlat, MAT_TIMBER);
  clampBox(g, B - 32, GRADE + 7, D_WALL - 23, B - 28, GRADE + 9, D_WALL - 23, P.brassFlat, MAT_BRASS);

  // Exterior salted fish-catch oak barrels on grounded west stone pad
  for (const bz of [MIDZ - 14, MIDZ, MIDZ + 14]) {
    clampBox(g, A - 11, GRADE + 1, bz - 3, A - 7, GRADE + 12, bz + 3, P.barrelWood, MAT_TIMBER);
    clampBox(g, A - 11, GRADE + 4, bz - 3, A - 7, GRADE + 5, bz + 3, P.ironFlat, MAT_IRON);
    clampBox(g, A - 11, GRADE + 9, bz - 3, A - 7, GRADE + 10, bz + 3, P.ironFlat, MAT_IRON);
  }

  // 9. Brass-Caged Ship Lanterns (emissive_lamp)
  for (const lx of [A + 22, MID - 20, MID + 20, B - 22]) {
    addBrassShipLantern(g, lx, PLATE - 12, D_WALL + 19, 8, P);
  }
  addBrassShipLantern(g, MID, GRADE + 38, C - 5, 5, P);
  addBrassShipLantern(g, A + 42, PLATE - 6, MIDZ, 14, P);
  addBrassShipLantern(g, B - 42, PLATE - 6, MIDZ, 14, P);

  // 10. 9 Weathered Sailcloth Valances, Net Drape & Solid-Pier Fishing Pennants (0.00 pin gap, 0/0/0 sanitizer, RGB <= 0xf0)
  // 4 Front Verandah Sailcloth Awning Valances (`kind: 'awning'`, width 15*VS = 0.9375m, height 6*VS = 0.375m, clearance 3.0625m)
  const valH = 0.375; // 6 vox
  const valHalfV = (valH * 0.5) / VS; // 3
  const valRodY = PLATE - 11; // 69
  for (const [bx, tint, phase] of [
    [A + 22, 0xd8ceb6, 0.2],
    [A + 52, 0xc8bfa8, 0.8],
    [B - 52, 0xc8bfa8, 1.4],
    [B - 22, 0xd8ceb6, 2.0],
  ]) {
    // 1x1x1 brass pin rings directly on verandah front eave beam outer face (D_WALL + 22 = 150)
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(bx + frac * 15);
      clampBox(g, cu, valRodY, D_WALL + 22, cu, valRodY, D_WALL + 22, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, valRodY - valHalfV, D_WALL + 22 + 1.05],
      size: [0.9375, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // 2 Rear Solid-Pier Fishing Pennants on corner piers A+4 (32) & B-4 (176) (>= 16 vox clear of rear windows)
  const penH = 1.0; // 16 vox
  const penHalfV = (penH * 0.5) / VS; // 8
  for (const [bx, tint, phase] of [
    [A + 4, 0x355873, 2.6],
    [B - 4, 0x9c4833, 3.2],
  ]) {
    const rodY = PLATE - 8; // 72
    const pz = addPierBannerMount(g, 'rear', C, bx, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [bx + 0.5, rodY - penHalfV, pz],
      size: [0.375, penH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }

  // 2 Left/Right Solid-Pier Pennants on piers C+4 (36) on left & D_WALL-4 (124) on left (>= 14 vox clear of windows)
  for (const [bz, tint, phase] of [
    [C + 4, 0xd8ceb6, 0.5],
    [D_WALL - 4, 0x355873, 1.9],
  ]) {
    const rodY = PLATE - 8;
    const px = addPierBannerMount(g, 'left', A, bz, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [px, rodY - penHalfV, bz + 0.5],
      size: [0.375, penH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint,
      phase,
    });
  }

  // 1 East Fishing-Net Drying Frame Drape (`kind: 'bunting'`)
  const netH = 1.25; // 20 vox
  const netHalfV = (netH * 0.5) / VS; // 10
  clothSpecs.push({
    kind: 'bunting',
    pos: [netX + 1 + 1.05, GRADE + 33 - netHalfV, 108 + 0.5],
    size: [1.125, netH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: 0x9c8867,
    phase: 3.6,
  });

  // Re-assert clear doorway & chimney flue passages
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 6, MID + 13, GRADE + 38, D_WALL + 6);
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 36, C + 6);
  g.clearBox(B - 1, GRADE + 3, MIDZ - 3, B + 4, FLUE_TOP - 2, MIDZ + 3);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  sculptHarborCot(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) => {
          const side = gs.face === 'left' || gs.face === 'right';
          const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
          const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
          const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
          const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
          return Object.freeze({
            position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
            rotation: Object.freeze([0, r4(rotY), 0]),
            size: Object.freeze(gs.size),
            tint: gs.tint,
            opacity: gs.opacity,
          });
        }),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        clothSpecs.map((cs) => Object.freeze({
          ...(cs.kind ? { kind: cs.kind } : {}),
          position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
          rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
          size: Object.freeze(cs.size),
          tint: cs.tint,
          pin: 'top',
          amplitude: 0.10,
          phase: cs.phase,
        })),
      );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'harbor',
    wealthTier: 1,
    rooms: resolvedInteriorMeta.rooms,
  });

  // Single root capture before finish() — pass inspectGrid: undefined to avoid double capture
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: resolvedInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Single-shift root buffers & bounds by ORIGIN_Y (-0.875m) with alias guard
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let k = 1; k < pos.length; k += 3) {
      pos[k] += ORIGIN_Y;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  // Attach 3 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(h, DOOR_NODE, buildCabinDoorSubGrid(P), kineticParts[0].pivot, [DOOR_X0 + 1, DOOR_Y0, DOOR_Z0 - 1], occ, effectiveCtx);
  attachKineticChild(h, LANTERN_NODE, buildBowLanternSubGrid(P), kineticParts[1].pivot, [LANTERN_GX - 3, LANTERN_GY - 13, LANTERN_GZ - 3], occ, effectiveCtx);
  attachKineticChild(h, VANE_NODE, buildFishWeathervaneSubGrid(P), kineticParts[2].pivot, [VANE_GX - 7, VANE_GY, VANE_GZ - 1], occ, effectiveCtx);

  // Sync handle.bounds.max.y if weathervane extends above root top
  const vaneTopY = mapper.toY(VANE_GY + 9);
  if (vaneTopY > h.bounds.max.y) {
    h.bounds.max.y = vaneTopY;
    h.object3D.bounds = h.bounds;
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.3125, 8.625, 8.875], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.6201, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.2458, z: 0, hx: 2.433, hz: 3.3725, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.473, z: 0, hx: 2.2058, hz: 3.3725, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.0293, 0, 0], [1.3701, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-2.2458, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.473, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.6201, z: 0, hx: 2.0587, hz: 3.3725, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.0986, z: 0, hx: 2.5802, hz: 3.3725, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.5907, 0, 0], [0.8085, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-2.6201, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.0986, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  build,
  buildVisual,
});
