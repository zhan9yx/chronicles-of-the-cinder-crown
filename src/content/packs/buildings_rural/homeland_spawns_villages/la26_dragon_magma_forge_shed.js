/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_dragon_magma_forge_shed.js
 * Unified Single Gold Version (Batch L2-Arch #46) — Copperanvil Dragonkin Heavy Forge Shed:
 * `c6_homeland_dragon_magma_forge_shed` (熔火锻铁棚 / Cinder-Vent Blacksmith Forge Shed).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`, `fur`,
 *   `emissive_lamp`, `emissive_glow`, `emissive_rune`).
 * - Grounded volcanic basalt plinth (`minY === 0`, `GRADE = 14`), wide front basalt steps with
 *   obsidian cheek-walls, flanking dragon-rune brazier pillars (`emissive_rune`), and semi-open
 *   front forged-iron & basalt forging colonnade with open walkthrough portals (`>= 2.25m`).
 * - East-wall massive stepped basalt smelting furnace & continuous hollow chimney flue rising
 *   cleanly to open sky (ZERO static flames/lava/smoke), counter-balanced West slag-vent buttress,
 *   steep forged-iron & dark-slate pitched roof with pure vertical course parity, elevated ridge
 *   heat-vent clerestory monitor, and serrated obsidian & dragon-gold dragon-spine cresting.
 * - Walkable interior featuring obsidian-rimmed magma crucible (`emissive_glow`), iron floor slag
 *   grates, dragon-scale forged-iron anvil, DRY CLOSED-SHELL basalt quenching trough with bronze
 *   cooling spout (`fluidContainers` + `fluidSources`, ZERO static water voxels), bellows stand,
 *   greatsword/dragon-axe weapon rack, and rear ore-ingot storage room.
 * - 14 recessed pass-through iron-lattice glazed windows (`0` occluded glass panes), 11 banners &
 *   valances (`0.00` pin gap, `0/0/0` sanitizer, RGB `<= 0xf0`), and 4 separable canonical-material
 *   kinetic submeshes (`forge_rear_door`, `magma_bellows_arm`, `forge_hoist_gear`, `dragon_forge_sign`).
 * - Reconciled 7-socket union with strict `AtomicSpec` socket-to-port `part` symmetry,
 *   `storageProfile.slots === 12`, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_dragon_magma_forge_shed';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // 0.875m raised basalt forge plinth above grade
const MIN_Y = 0; // Grounded at y = 0

const W = 200;
const H = 172;
const D = 184;

const A = 32;
const B = 168;
const C = 30;
const D_WALL = 154;
const MID_X = 100;
const MID_Z = 92;

const FLOOR_Y = GRADE; // 14 -> 0.875m walkable forge floor
const MID_Y = 54;
const PLATE = 94;

// Dry closed-shell basalt quenching trough interior cavity coordinates (ZERO static water)
const TROUGH_X0 = 49;
const TROUGH_X1 = 65;
const TROUGH_Y0 = FLOOR_Y + 3; // 17
const TROUGH_Y1 = FLOOR_Y + 13; // 27
const TROUGH_Z0 = 117;
const TROUGH_Z1 = 129;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FUR = 'fur';
const MAT_LAMP = 'emissive_lamp';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

// Kinetic submesh node names (preserving p4s2 contract)
const REAR_DOOR_NODE = 'forge_rear_door';
const BELLOWS_NODE = 'magma_bellows_arm';
const HOIST_GEAR_NODE = 'forge_hoist_gear';
const SIGN_NODE = 'dragon_forge_sign';

// Nominal occupied center: X = 25..177 (cx = 101.5), Z = 20..168 (cz = 94.5), Y = 0..164
const NOMINAL_CX = 101.5;
const NOMINAL_CZ = 94.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((PLATE - FLOOR_Y) * VS); // 5.0m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

const WATER_BASIN = Object.freeze({
  id: 'dragon_quench_trough',
  kind: 'dragon_quenching_trough',
  shape: 'rect',
  minX: toWorldX(TROUGH_X0),
  maxX: toWorldX(TROUGH_X1 + 1),
  minY: toWorldY(TROUGH_Y0),
  maxY: toWorldY(TROUGH_Y1),
  waterLevelY: toWorldY(TROUGH_Y1 - 2),
  minZ: toWorldZ(TROUGH_Z0),
  maxZ: toWorldZ(TROUGH_Z1 + 1),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dragon_quench_trough',
    kind: 'dragon_quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 365,
    spillRimY: toWorldY(TROUGH_Y1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dragon_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toWorldY(TROUGH_Y1),
          z: toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
      Object.freeze({
        id: 'dragon_quench_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX(TROUGH_X0 + 1),
          y: toWorldY(TROUGH_Y1 + 2),
          z: toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0.6, y: -0.8, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'dragon_quench_trough_source',
    kind: 'spout_inlet',
    containerId: 'dragon_quench_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX(TROUGH_X0 + 1),
      y: toWorldY(TROUGH_Y1 + 2),
      z: toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
    }),
    normal: Object.freeze({ x: 0.6, y: -0.8, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.5625,
  depthM: 9.3125,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'dragonkin_iron_colonnade_and_portal_facade',
      planeCoordM: 4.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'obsidian_stepped_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'basalt_ore_store_service_facade',
      planeCoordM: -4.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'obsidian_stepped_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_slag_buttress_and_window_facade',
      planeCoordM: -4.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'obsidian_stepped_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_smelting_furnace_chimney_facade',
      planeCoordM: 4.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'obsidian_stepped_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_forge_portal',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
      localPos: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR_Y), toWorldZ(D_WALL)]),
    }),
    Object.freeze({
      socketId: 'sock_rear_service_door',
      kind: 'service_door',
      side: 'rear',
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
      localPos: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR_Y), toWorldZ(C)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.7813, -4.6563]),
    Object.freeze([4.7813, -4.6563]),
    Object.freeze([4.7813, 4.6563]),
    Object.freeze([-4.7813, 4.6563]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'volcanic_basalt_plinth' }),
    Object.freeze({ zone: 'wall', materialKey: MAT_ASHLAR, surfaceKit: 'coursed_basalt_ashlar' }),
    Object.freeze({ zone: 'trim', materialKey: MAT_METAL, surfaceKit: 'dragonkin_crimson_forged_iron' }),
    Object.freeze({ zone: 'ornament', materialKey: MAT_BRASS, surfaceKit: 'copperanvil_dragon_gold' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'ribbed_iron_slate_plates' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_quench_trough', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([toWorldX(57.5), toWorldY(TROUGH_Y1), toWorldZ(123.5)]) }),
    Object.freeze({ id: 'fix_bellows_arm', kind: 'forge_bellows', side: 'interior', localPos: Object.freeze([toWorldX(132), toWorldY(FLOOR_Y + 18), toWorldZ(114)]) }),
    Object.freeze({ id: 'fix_hoist_gear', kind: 'gantry_gear', side: 'interior', localPos: Object.freeze([toWorldX(MID_X), toWorldY(PLATE - 14), toWorldZ(102)]) }),
    Object.freeze({ id: 'fix_forge_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(74), toWorldY(FLOOR_Y + 34), toWorldZ(D_WALL + 8)]) }),
  ]),
});

// Kinetic anchor coordinates (exact grid voxels)
const REAR_DOOR_GX = MID_X - 11; // 89
const REAR_DOOR_GY = FLOOR_Y + 1; // 15
const REAR_DOOR_GZ = C + 1; // 31

const BELLOWS_GX = 132;
const BELLOWS_GY = FLOOR_Y + 18; // 32
const BELLOWS_GZ = 114;

const HOIST_GX = MID_X;
const HOIST_GY = PLATE - 14; // 80
const HOIST_GZ = 102;

const SIGN_GX = 74;
const SIGN_GY = FLOOR_Y + 34; // 48
const SIGN_GZ = D_WALL + 8; // 162

export const kineticParts = Object.freeze([
  Object.freeze({
    id: REAR_DOOR_NODE,
    node: REAR_DOOR_NODE,
    label: '后侧矿料补给铁木门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toWorldX(REAR_DOOR_GX), toWorldY(REAR_DOOR_GY), toWorldZ(REAR_DOOR_GZ)]),
  }),
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '熔岩坩埚鼓风压杆',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.18,
    speed: 1.6,
    pivot: Object.freeze([toWorldX(BELLOWS_GX), toWorldY(BELLOWS_GY), toWorldZ(BELLOWS_GZ)]),
  }),
  Object.freeze({
    id: HOIST_GEAR_NODE,
    node: HOIST_GEAR_NODE,
    label: '锻造天车吊装齿轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.52,
    pivot: Object.freeze([toWorldX(HOIST_GX), toWorldY(HOIST_GY), toWorldZ(HOIST_GZ)]),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '熔火锻铁棚铁艺徽牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toWorldX(SIGN_GX), toWorldY(SIGN_GY), toWorldZ(SIGN_GZ)]),
  }),
]);

// Reconciled 7-socket set with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_forge_portal',
    kind: 'door',
    label: '焦岩熔火锻棚主拱门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: 0, z: toWorldZ(D_WALL + 16) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y), z: toWorldZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y), z: toWorldZ(D_WALL - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_rear_service_door',
    kind: 'control',
    label: '后侧矿料补给铁木门',
    part: REAR_DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y), z: toWorldZ(C + 14) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y + 16), z: toWorldZ(REAR_DOOR_GZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: 0, z: toWorldZ(C - 12) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_dragon_anvil_station',
    kind: 'station',
    label: '龙鳞重锤锻造铁砧',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y), z: toWorldZ(134) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y + 18), z: toWorldZ(120) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID_X), y: toWorldY(FLOOR_Y), z: toWorldZ(136) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_magma_bellows_lever',
    kind: 'control',
    label: '熔岩坩埚鼓风压杆',
    part: BELLOWS_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(124), y: toWorldY(FLOOR_Y), z: toWorldZ(126) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(BELLOWS_GX), y: toWorldY(BELLOWS_GY), z: toWorldZ(BELLOWS_GZ) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(120), y: toWorldY(FLOOR_Y), z: toWorldZ(128) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_quench_trough_water',
    kind: 'water',
    label: '玄武岩龙首淬火水槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(74), y: toWorldY(FLOOR_Y), z: toWorldZ(123) }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(66), y: toWorldY(TROUGH_Y1), z: toWorldZ(123) }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(76), y: toWorldY(FLOOR_Y), z: toWorldZ(123) }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'sock_ore_ingot_rack',
    kind: 'storage',
    label: '黑铁矿锭与鳞盾备料箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(60), y: toWorldY(FLOOR_Y), z: toWorldZ(64) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(52), y: toWorldY(FLOOR_Y + 10), z: toWorldZ(48) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(62), y: toWorldY(FLOOR_Y), z: toWorldZ(66) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_dragon_forge_sign',
    kind: 'text',
    label: '熔火锻铁棚铁艺徽牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(SIGN_GX), y: 0, z: toWorldZ(D_WALL + 14) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(SIGN_GX), y: toWorldY(SIGN_GY - 4), z: toWorldZ(SIGN_GZ) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(SIGN_GX), y: 0, z: toWorldZ(D_WALL + 16) }), yaw: 0 }),
  }),
]);

// storageProfile.slots === 12 === sum(atomicSpec.ports where kind === 'storage')
export const furnishingMeta = Object.freeze({
  category: 'homeland_dragon_magma_forge_shed',
  storageProfile: Object.freeze({
    kind: 'ore_ingot_pallet_rack',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_main_forge_portal',
      kind: 'door',
      socket: 'sock_main_forge_portal',
      at: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR_Y + 16), toWorldZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'control_rear_service_door',
      kind: 'control',
      socket: 'sock_rear_service_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR_Y + 16), toWorldZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_dragon_anvil_forge',
      kind: 'station',
      domain: 'smithy',
      socket: 'sock_dragon_anvil_station',
      at: Object.freeze([toWorldX(MID_X), toWorldY(FLOOR_Y + 18), toWorldZ(120)]),
    }),
    Object.freeze({
      id: 'control_magma_bellows',
      kind: 'control',
      socket: 'sock_magma_bellows_lever',
      node: BELLOWS_NODE,
      at: Object.freeze([toWorldX(BELLOWS_GX), toWorldY(BELLOWS_GY), toWorldZ(BELLOWS_GZ)]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough_water',
      at: Object.freeze([toWorldX(57.5), toWorldY(TROUGH_Y1 - 1), toWorldZ(123.5)]),
    }),
    Object.freeze({
      id: 'storage_ore_ingot_rack',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ore', 'ingot', 'weapon', 'tool']),
      socket: 'sock_ore_ingot_rack',
      at: Object.freeze([toWorldX(52), toWorldY(FLOOR_Y + 10), toWorldZ(48)]),
    }),
    Object.freeze({
      id: 'text_dragon_forge_sign',
      kind: 'text',
      socket: 'sock_dragon_forge_sign',
      at: Object.freeze([toWorldX(SIGN_GX), toWorldY(SIGN_GY - 4), toWorldZ(SIGN_GZ)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'dragonkin_volcanic',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dragon_magma_forge_shed',
  name: '熔火锻铁棚',
  nameEn: 'Cinder-Vent Blacksmith Forge Shed',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_copperanvil',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: WATER_BASIN,
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M]),
    doorClearanceMeters: Object.freeze({
      width: r4(30 * VS),
      height: r4(40 * VS),
    }),
    doorBaseY: toWorldY(FLOOR_Y),
    door: Object.freeze({
      x: mapper.toX(MID_X),
      y: mapper.toY(FLOOR_Y),
      z: mapper.toZ(D_WALL),
      widthMeters: r4(30 * VS),
      heightMeters: r4(40 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        id: 'front_open_dragon_forging_bay',
        name: '前敞玄武岩锻造工区与淬火槽',
        story: 1,
        floorY: toWorldY(FLOOR_Y),
        bounds: Object.freeze({
          minX: r3(mapper.toX(A + 5)),
          maxX: r3(mapper.toX(B - 16)),
          minZ: r3(mapper.toZ(89)),
          maxZ: r3(mapper.toZ(D_WALL - 5)),
        }),
      }),
      Object.freeze({
        id: 'rear_ore_ingot_and_tool_store',
        name: '后侧矿锭与锻造工具储藏间',
        story: 1,
        floorY: toWorldY(FLOOR_Y),
        bounds: Object.freeze({
          minX: r3(mapper.toX(A + 5)),
          maxX: r3(mapper.toX(B - 16)),
          minZ: r3(mapper.toZ(C + 5)),
          maxZ: r3(mapper.toZ(86)),
        }),
      }),
    ]),
    waterCavities: Object.freeze([
      Object.freeze({
        id: 'dragon_quench_trough',
        kind: 'dragon_quenching_trough',
        bedYMeters: mapper.toY(TROUGH_Y0),
        rimYMeters: mapper.toY(TROUGH_Y1),
        surfaceYMeters: mapper.toY(TROUGH_Y1 - 2),
        boundsVoxels: Object.freeze({
          x0: TROUGH_X0,
          y0: TROUGH_Y0,
          z0: TROUGH_Z0,
          x1: TROUGH_X1,
          y1: TROUGH_Y1,
          z1: TROUGH_Z1,
        }),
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
// ORTHOGONAL SEMANTIC PAINTERS & RELIEF HELPERS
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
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
    toY: (y) => r4((y - occ.minY) * VS),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
  };
}

function makePalette() {
  return {
    basaltDeepXY: orthoPaint('ashlar', 0x30333b, 'xy', { courseH: 6, blockW: 14 }),
    basaltDeepZY: orthoPaint('ashlar', 0x30333b, 'zy', { courseH: 6, blockW: 14 }),
    basaltDeepXZ: orthoPaint('ashlar', 0x343740, 'xz', { blockW: 10, blockD: 10 }),
    basaltDeepFlat: 0x30333b,

    basaltMidXY: orthoPaint('ashlar', 0x484c56, 'xy', { courseH: 6, blockW: 14 }),
    basaltMidZY: orthoPaint('ashlar', 0x484c56, 'zy', { courseH: 6, blockW: 14 }),
    basaltMidXZ: orthoPaint('ashlar', 0x444852, 'xz', { blockW: 10, blockD: 10 }),
    basaltMidFlat: 0x484c56,

    basaltLightXY: orthoPaint('ashlar', 0x676c78, 'xy', { courseH: 6, blockW: 12 }),
    basaltLightZY: orthoPaint('ashlar', 0x676c78, 'zy', { courseH: 6, blockW: 12 }),
    basaltLightFlat: 0x676c78,

    obsidianXY: orthoPaint('ashlar', 0x1f1c27, 'xy', { courseH: 8, blockW: 16 }),
    obsidianZY: orthoPaint('ashlar', 0x1f1c27, 'zy', { courseH: 8, blockW: 16 }),
    obsidianFlat: 0x1f1c27,
    obsidianEdge: 0x383047,

    ironDark: paint('metal', 0x2a2d33, { variance: 0.06 }),
    ironDarkFlat: 0x2a2d33,
    ironSteel: paint('metal', 0x5c6470, { variance: 0.06 }),
    ironSteelFlat: 0x5c6470,

    slateRoofDark: orthoPaint('tile', 0x2d323a, 'xz', { courseH: 4, blockW: 10 }),
    slateRoofMid: orthoPaint('tile', 0x454d59, 'xz', { courseH: 4, blockW: 10 }),

    crimsonMetal: paint('metal', 0x8d2b22, { variance: 0.06 }),
    crimsonDark: paint('metal', 0x611c16, { variance: 0.06 }),
    dragonGold: paint('metal', 0xc9963c, { variance: 0.06 }),
    dragonGoldFlat: 0xc9963c,
    brassDark: paint('metal', 0x8f6626, { variance: 0.05 }),

    oakCharredXY: orthoPaint('timber', 0x4a3324, 'xy'),
    oakCharredZY: orthoPaint('timber', 0x4a3324, 'zy'),
    oakCharredFlat: 0x4a3324,
    hideWarm: paint('plaster', 0x6d422a, { variance: 0.06 }),

    emberLamp: 0xffb84d,
    magmaCore: 0xff731c,
    magmaBright: 0xffb336,
    runeEmber: 0xff541f,
  };
}

function buildIronLatticeWindow(g, face, plane, centerU, y0, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // 1. Stone sill, forged-iron lintel hood & obsidian jambs FIRST
  wf(u0 - 3, y0 - 3, -2, u1 + 3, y0 - 1, 3, P.basaltLightFlat, MAT_ASHLAR);
  wf(u0 - 3, y1 + 1, -2, u1 + 3, y1 + 4, 3, P.ironDarkFlat, MAT_METAL);
  wf(u0 - 2, y0, -1, u0 - 1, y1, 2, P.obsidianFlat, MAT_ASHLAR);
  wf(u1 + 1, y0, -1, u1 + 2, y1, 2, P.obsidianFlat, MAT_ASHLAR);

  // 2. Carve unobstructed reveal cavity AFTER outer frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, y0, u0] : [u0, y0, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior dragon-gold lattice mullions at d = 0..1 (strictly clear of glass at d = -3.0)
  wf(centerU, y0, 0, centerU, y1, 1, P.dragonGoldFlat, MAT_BRASS);
  wf(u0, midY, 0, u1, midY, 1, P.dragonGoldFlat, MAT_BRASS);

  // 4. Translucent glass pane inside cleared air cavity at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((height - 1) * VS)],
    tint: 0xd9c2a6,
    opacity: 0.40,
  });
}

function buildEmberSconce(g, cx, cy, cz, P) {
  clampBox(g, cx, cy + 4, cz, cx, cy + 7, cz, P.ironDarkFlat, MAT_IRON);
  clampBox(g, cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, P.dragonGoldFlat, MAT_BRASS);
  clampBox(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, P.emberLamp, MAT_LAMP);
  clampBox(g, cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, P.ironDarkFlat, MAT_IRON);
}

function buildRuneBrazierPillar(g, cx, cz, P) {
  clampBox(g, cx - 3, 0, cz - 3, cx + 3, 6, cz + 3, P.basaltDeepFlat, MAT_STONE);
  clampBox(g, cx - 2, 7, cz - 2, cx + 2, 18, cz + 2, P.obsidianFlat, MAT_ASHLAR);
  clampBox(g, cx - 3, 17, cz - 3, cx + 3, 19, cz + 3, P.dragonGoldFlat, MAT_BRASS);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, 20, cz + dz, cx + dx, 24, cz + dz, P.ironDarkFlat, MAT_IRON);
    }
  }
  clampBox(g, cx - 1, 20, cz - 1, cx + 1, 22, cz + 1, P.runeEmber, MAT_RUNE);
  clampBox(g, cx - 3, 25, cz - 3, cx + 3, 26, cz + 3, P.crimsonMetal, MAT_METAL);
  clampBox(g, cx - 1, 27, cz - 1, cx + 1, 28, cz + 1, P.dragonGoldFlat, MAT_BRASS);
}

/**
 * Mount a crossbar strictly outside `steppedPier` (d = +5) with ZERO downward bracket overhang
 * (`y = rodY..rodY + 1`) and 1x1x1 contrasting `MAT_BRASS` pin voxels at `t = -0.4, 0, +0.4`.
 * Returns the exact parity-invariant cloth anchor coordinate (`sign > 0 ? outerVox + 1.05 : outerVox + 0.05`).
 */
function addPierBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  // Support brackets strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
  wf(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, outD, P.ironDarkFlat, MAT_IRON);
  wf(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, outD, P.ironDarkFlat, MAT_IRON);
  // Horizontal iron crossbar at d = outD..outD
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD, P.ironDarkFlat, MAT_IRON);
  // 1x1x1 contrasting brass pin rings at t = -0.4, 0, +0.4 on exposed outer face
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu, rodY, outD, cu, rodY, outD, P.dragonGoldFlat, MAT_BRASS);
  }
  const outerVox = plane + sign * outD;
  return sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
}

// =============================================================================
// SEPARABLE CANONICAL-MATERIAL KINETIC SUBMESHES (ZERO nodeName materialKey!)
// =============================================================================

function buildRearDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(20, 34, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 19, 33, 2, P.oakCharredXY, MAT_TIMBER);
  for (const y of [3, 15, 27]) {
    sg.box(0, y, 0, 19, y + 2, 3, P.ironDark, MAT_IRON);
  }
  sg.box(0, 0, 0, 2, 33, 3, P.crimsonMetal, MAT_METAL);
  sg.box(17, 0, 0, 19, 33, 3, P.crimsonMetal, MAT_METAL);
  sg.box(14, 15, 0, 16, 18, 3, P.dragonGold, MAT_BRASS);
  return sg;
}

function buildBellowsArmSubGrid(P) {
  const sg = new VoxelCraftGrid(16, 8, 8, { voxelSizeMeters: VS });
  sg.box(0, 3, 3, 15, 4, 4, P.ironDark, MAT_IRON);
  sg.box(2, 1, 1, 9, 6, 6, P.hideWarm, MAT_FUR);
  sg.box(2, 0, 1, 9, 1, 6, P.oakCharredFlat, MAT_TIMBER);
  sg.box(2, 6, 1, 9, 7, 6, P.oakCharredFlat, MAT_TIMBER);
  sg.box(13, 2, 2, 15, 5, 5, P.dragonGold, MAT_BRASS);
  return sg;
}

function buildHoistGearSubGrid(P) {
  const sg = new VoxelCraftGrid(14, 14, 4, { voxelSizeMeters: VS });
  const c = 6.5;
  for (let x = 0; x < 14; x += 1) {
    for (let y = 0; y < 14; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      if (r <= 2.1) {
        sg.box(x, y, 0, x, y, 3, P.ironDarkFlat, MAT_IRON);
      } else if (r >= 3.8 && r <= 5.4) {
        sg.box(x, y, 1, x, y, 2, P.dragonGoldFlat, MAT_BRASS);
      } else if (r > 5.4 && r <= 6.8 && (Math.abs(dx) < 1.3 || Math.abs(dy) < 1.3 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.3)) {
        sg.box(x, y, 1, x, y, 2, P.brassDark, MAT_BRASS);
      } else if (r < 3.8 && (Math.abs(dx) < 1.1 || Math.abs(dy) < 1.1)) {
        sg.box(x, y, 1, x, y, 2, P.ironSteelFlat, MAT_METAL);
      }
    }
  }
  return sg;
}

function buildForgeSignSubGrid(P) {
  const sg = new VoxelCraftGrid(14, 13, 4, { voxelSizeMeters: VS });
  sg.box(2, 10, 1, 3, 12, 2, P.ironDarkFlat, MAT_IRON);
  sg.box(10, 10, 1, 11, 12, 2, P.ironDarkFlat, MAT_IRON);
  sg.box(1, 0, 1, 12, 9, 2, P.ironDarkFlat, MAT_IRON);
  sg.box(2, 1, 1, 11, 8, 2, P.crimsonMetal, MAT_METAL);
  // Hammer-and-anvil emblem in dragon gold
  sg.box(4, 2, 0, 9, 4, 3, P.dragonGoldFlat, MAT_BRASS);
  sg.box(5, 5, 0, 8, 7, 3, P.dragonGoldFlat, MAT_BRASS);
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
  const shiftY = (oy + subOcc.minY - occ.minY) * VS;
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
// MAIN 0.0625M FORGE SHED SCULPTOR
// =============================================================================

function sculptForgeShed(g, P, glassSpecs, clothSpecs) {
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Grounded Dark-Basalt Heavy Plinth & Entry Steps (100% solid down to gy = 0)
  clampBox(g, A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, P.basaltDeepXZ, MAT_STONE);
  clampBox(g, A - 4, 0, D_WALL + 2, B + 4, FLOOR_Y + 6, D_WALL + 4, P.basaltDeepXY, MAT_STONE);
  clampBox(g, A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, C - 2, P.basaltDeepXY, MAT_STONE);
  clampBox(g, A - 4, 0, C - 4, A - 2, FLOOR_Y + 6, D_WALL + 4, P.basaltDeepZY, MAT_STONE);
  clampBox(g, B + 2, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, P.basaltDeepZY, MAT_STONE);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    clampBox(g, A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? P.basaltMidFlat : P.basaltLightFlat, MAT_ASHLAR);
  }
  // Wide front basalt entry steps grounded solidly to gy = 0 + obsidian cheek walls
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    clampBox(g, MID_X - 20, 0, sz, MID_X + 20, sy, sz + 1, s % 2 === 0 ? P.basaltLightXY : P.basaltMidXY, MAT_ASHLAR);
  }
  clampBox(g, MID_X - 23, 0, D_WALL + 4, MID_X - 21, FLOOR_Y + 4, D_WALL + 14, P.obsidianXY, MAT_ASHLAR);
  clampBox(g, MID_X + 21, 0, D_WALL + 4, MID_X + 23, FLOOR_Y + 4, D_WALL + 14, P.obsidianXY, MAT_ASHLAR);
  // Flanking dragon-rune ember brazier pillars on forecourt
  buildRuneBrazierPillar(g, MID_X - 28, D_WALL + 10, P);
  buildRuneBrazierPillar(g, MID_X + 28, D_WALL + 10, P);
  // Rear service entry steps
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - 4 + s * 2;
    const sz = C - 5 - (2 - s) * 2;
    clampBox(g, MID_X - 13, 0, sz - 1, MID_X + 13, sy, sz, P.basaltMidXY, MAT_ASHLAR);
  }

  // 2. Main 1-Story Basalt Forging Shed Shell (Rear enclosed storage + Front semi-open iron colonnade)
  clampBox(g, A, FLOOR_Y + 7, C, B, PLATE, C + 5, P.basaltMidXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR_Y + 7, C, A + 5, PLATE, D_WALL, P.basaltMidZY, MAT_ASHLAR);
  clampBox(g, B - 5, FLOOR_Y + 7, C, B, PLATE, D_WALL, P.basaltMidZY, MAT_ASHLAR);
  // Front facade: dwarf stone parapet below + upper basalt transom wall above MID_Y + 4
  clampBox(g, A, FLOOR_Y + 7, D_WALL - 5, B, FLOOR_Y + 18, D_WALL, P.basaltMidXY, MAT_ASHLAR);
  clampBox(g, A, MID_Y + 4, D_WALL - 5, B, PLATE, D_WALL, P.basaltMidXY, MAT_ASHLAR);

  // Carve walkable interiors & lay heavy coursed basalt forge floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  clampBox(g, A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, P.basaltDeepXZ, MAT_STONE);

  // Interior partition wall separating Front Forging Bay & Rear Ore-Tool Room with wide open archway
  clampBox(g, A + 5, FLOOR_Y + 1, 86, B - 16, PLATE - 2, 89, P.basaltMidXY, MAT_ASHLAR);
  for (let dx = -15; dx <= 15; dx += 1) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 225 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, 85, MID_X + dx, FLOOR_Y + archH, 90);
  }

  // Projecting obsidian & crimson-gold horizontal stringcourses & eave dentil cornice bands on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 10, P.basaltLightFlat, MAT_ASHLAR],
    [MID_Y - 1, P.obsidianFlat, MAT_ASHLAR],
    [MID_Y + 2, P.dragonGoldFlat, MAT_BRASS],
    [PLATE - 4, P.ironDarkFlat, MAT_METAL],
    [PLATE - 1, P.crimsonMetal, MAT_METAL],
  ]) {
    clampBox(g, A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    clampBox(g, A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    clampBox(g, A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    clampBox(g, B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }
  // Forged-gold eave dentils under plate on all 4 elevations
  for (let fx = A + 6; fx <= B - 6; fx += 8) {
    clampBox(g, fx, PLATE - 6, D_WALL + 1, fx + 2, PLATE - 4, D_WALL + 2, P.dragonGoldFlat, MAT_BRASS);
    clampBox(g, fx, PLATE - 6, C - 2, fx + 2, PLATE - 4, C - 1, P.dragonGoldFlat, MAT_BRASS);
  }
  for (let fz = C + 6; fz <= D_WALL - 6; fz += 8) {
    clampBox(g, A - 2, PLATE - 6, fz, A - 1, PLATE - 4, fz + 2, P.dragonGoldFlat, MAT_BRASS);
    clampBox(g, B + 1, PLATE - 6, fz, B + 2, PLATE - 4, fz + 2, P.dragonGoldFlat, MAT_BRASS);
  }

  // Heavy Dragonkin Stepped Basalt & Forged-Iron Colonnade Piers (100% grounded to gy = 0)
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 138, B - 4]) {
    clampBox(g, px - 3, 0, D_WALL - 3, px + 3, FLOOR_Y + 8, D_WALL + 3, P.obsidianXY, MAT_ASHLAR);
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P.ironDarkFlat,
      trim: P.dragonGoldFlat,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P.basaltDeepFlat,
      trim: P.dragonGoldFlat,
    });
    // Forged-iron dragon-wing eave brackets
    clampBox(g, px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, P.crimsonMetal, MAT_METAL);
    clampBox(g, px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, P.crimsonMetal, MAT_METAL);
  }
  for (const pz of [C + 4, 60, MID_Z, 124, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P.basaltDeepFlat,
      trim: P.dragonGoldFlat,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: P.basaltDeepFlat,
      trim: P.dragonGoldFlat,
    });
    clampBox(g, A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, P.crimsonMetal, MAT_METAL);
    clampBox(g, B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, P.crimsonMetal, MAT_METAL);
  }

  // Vertical obsidian relief ribs on Rear, Left, and Right facades
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    clampBox(g, rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 2, C, P.obsidianEdge, MAT_ASHLAR);
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    clampBox(g, A - 2, FLOOR_Y + 12, rz, A, MID_Y - 2, rz + 1, P.obsidianEdge, MAT_ASHLAR);
    clampBox(g, B, FLOOR_Y + 12, rz, B + 2, MID_Y - 2, rz + 1, P.obsidianEdge, MAT_ASHLAR);
  }

  // 3. Front Wide Forging Colonnade Arch Portal (>= 2.5m tall) + Flanking Semi-Open Iron Bays
  for (let dx = -15; dx <= 15; dx += 1) {
    const archH = 30 + Math.floor(Math.sqrt(Math.max(0, 225 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 30,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: P.obsidianFlat,
    joint: P.basaltLightFlat,
    key: P.dragonGoldFlat,
  });
  // Twin dragon-horn brass cresting above front central portal
  for (let i = 0; i < 8; i += 1) {
    clampBox(g, MID_X - 5 - i, FLOOR_Y + 46 + Math.floor(i * 0.7), D_WALL + 2, MID_X - 4 - i, FLOOR_Y + 48 + Math.floor(i * 0.7), D_WALL + 4, P.dragonGoldFlat, MAT_BRASS);
    clampBox(g, MID_X + 4 + i, FLOOR_Y + 46 + Math.floor(i * 0.7), D_WALL + 2, MID_X + 5 + i, FLOOR_Y + 48 + Math.floor(i * 0.7), D_WALL + 4, P.dragonGoldFlat, MAT_BRASS);
  }
  // Flanking semi-open colonnade iron railing bars between dwarf wall and upper transom
  for (const [x0, x1] of [[A + 8, 58], [142, B - 8]]) {
    clampBox(g, x0, FLOOR_Y + 19, D_WALL - 2, x1, FLOOR_Y + 21, D_WALL + 1, P.ironDarkFlat, MAT_IRON);
    for (let bx = x0 + 3; bx <= x1 - 3; bx += 5) {
      clampBox(g, bx, FLOOR_Y + 21, D_WALL - 1, bx, FLOOR_Y + 34, D_WALL, P.ironSteelFlat, MAT_METAL);
    }
  }
  // Bracket on front facade for kinetic hanging forge sign (`dragon_forge_sign`)
  clampBox(g, SIGN_GX - 1, SIGN_GY + 1, D_WALL + 1, SIGN_GX + 1, SIGN_GY + 3, SIGN_GZ + 2, P.ironDarkFlat, MAT_IRON);
  clampBox(g, SIGN_GX - 1, SIGN_GY - 2, D_WALL + 1, SIGN_GX + 1, SIGN_GY, D_WALL + 4, P.dragonGoldFlat, MAT_BRASS);

  // Rear Service Door Arch into Ore-Ingot Storage Room (clear height >= 2.25m for kinetic rear door)
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 5, MID_X + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P.obsidianFlat,
    joint: P.basaltLightFlat,
    key: P.dragonGoldFlat,
  });

  // 4. East-Wall Massive Basalt Smelting Furnace & Tall Hollow Chimney (gy = 0..164, NO flames/smoke)
  const chimZ0 = MID_Z - 14;
  const chimZ1 = MID_Z + 14;
  clampBox(g, B - 16, 0, chimZ0, B + 9, FLOOR_Y + 34, chimZ1, P.basaltDeepZY, MAT_STONE);
  clampBox(g, B - 15, FLOOR_Y + 28, chimZ0 + 1, B + 8, FLOOR_Y + 46, chimZ1 - 1, P.ironDark, MAT_METAL);
  clampBox(g, B - 16, FLOOR_Y + 28, chimZ0, B + 9, FLOOR_Y + 30, chimZ1, P.dragonGold, MAT_BRASS);
  clampBox(g, B - 12, FLOOR_Y + 47, chimZ0 + 3, B + 8, PLATE + 8, chimZ1 - 3, P.obsidianZY, MAT_ASHLAR);
  clampBox(g, B - 7, PLATE + 9, MID_Z - 9, B + 7, 162, MID_Z + 9, P.basaltMidZY, MAT_ASHLAR);
  for (const bandY of [PLATE + 18, PLATE + 34, PLATE + 50, 156, 162]) {
    clampBox(g, B - 8, bandY, MID_Z - 10, B + 8, bandY + 2, MID_Z + 10, bandY === 162 ? P.dragonGold : P.crimsonMetal, bandY === 162 ? MAT_BRASS : MAT_METAL);
  }
  // Chimney corner cap piers up to 164 (leaving flue 100% open sky)
  for (const cx of [B - 7, B + 6]) {
    for (const cz of [MID_Z - 9, MID_Z + 8]) {
      clampBox(g, cx, 163, cz, cx + 1, 164, cz + 1, P.obsidianFlat, MAT_ASHLAR);
    }
  }
  // Glowing exterior slag-vent slit on East furnace shoulder (recessed open through B+9 with iron grate)
  g.clearBox(B + 7, FLOOR_Y + 12, MID_Z - 3, B + 9, FLOOR_Y + 18, MID_Z + 3);
  clampBox(g, B + 7, FLOOR_Y + 12, MID_Z - 3, B + 8, FLOOR_Y + 18, MID_Z + 3, P.magmaCore, MAT_GLOW);
  clampBox(g, B + 8, FLOOR_Y + 14, MID_Z - 2, B + 8, FLOOR_Y + 16, MID_Z + 2, P.magmaBright, MAT_GLOW);
  clampBox(g, B + 9, FLOOR_Y + 11, MID_Z - 4, B + 9, FLOOR_Y + 11, MID_Z + 4, P.ironDarkFlat, MAT_IRON);
  clampBox(g, B + 9, FLOOR_Y + 19, MID_Z - 4, B + 9, FLOOR_Y + 19, MID_Z + 4, P.ironDarkFlat, MAT_IRON);
  clampBox(g, B + 9, FLOOR_Y + 12, MID_Z, B + 9, FLOOR_Y + 18, MID_Z, P.ironDarkFlat, MAT_IRON);

  // Carve CLEAN EMPTY firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 166)
  g.clearBox(B - 18, FLOOR_Y + 9, MID_Z - 8, B + 2, FLOOR_Y + 26, MID_Z + 8);
  g.clearBox(B - 3, FLOOR_Y + 26, MID_Z - 4, B + 3, 166, MID_Z + 4);
  clampBox(g, B - 14, FLOOR_Y + 9, MID_Z - 6, B - 4, FLOOR_Y + 10, MID_Z + 6, P.magmaCore, MAT_GLOW);
  clampBox(g, B - 11, FLOOR_Y + 10, MID_Z - 4, B - 6, FLOOR_Y + 11, MID_Z + 4, P.magmaBright, MAT_GLOW);
  clampBox(g, B - 20, FLOOR_Y + 1, MID_Z - 11, B - 16, FLOOR_Y + 8, MID_Z + 11, P.basaltLightZY, MAT_ASHLAR);

  // 5. Pass-Through Forged-Iron Glazed Windows (14 glassPanes, 0% occluded)
  // Front Upper Clerestory Transoms: 4 glassPanes
  for (const wx of [48, 74, 126, 152]) {
    buildIronLatticeWindow(g, 'front', D_WALL, wx, MID_Y + 10, 5, 16, P, glassSpecs);
  }
  // Rear Tool-Storage Room: 2 lower + 2 upper (4 glassPanes, >= 15 vox from corner piers 36 & 164)
  for (const wx of [56, 144]) {
    buildIronLatticeWindow(g, 'rear', C, wx, FLOOR_Y + 16, 5, 18, P, glassSpecs);
    buildIronLatticeWindow(g, 'rear', C, wx, MID_Y + 10, 5, 16, P, glassSpecs);
  }
  // Left Facade: 2 lower + 2 upper (4 glassPanes, >= 19 vox from piers 34, 92, 150)
  for (const wz of [58, 126]) {
    buildIronLatticeWindow(g, 'left', A, wz, FLOOR_Y + 16, 5, 18, P, glassSpecs);
    buildIronLatticeWindow(g, 'left', A, wz, MID_Y + 10, 5, 16, P, glassSpecs);
  }
  // Right Facade (flanking basalt furnace & chimney): 2 upper (2 glassPanes, >= 17 vox from piers 34 & 150)
  for (const wz of [56, 128]) {
    buildIronLatticeWindow(g, 'right', B, wz, MID_Y + 10, 5, 16, P, glassSpecs);
  }

  // 6. Obsidian-Spined Forged-Iron & Dark-Slate Pitched Roof + Elevated Ridge Heat-Vent Monitor
  const roofStartY = PLATE + 1;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.4));
    const gy = roofStartY + dy;
    const isIronRib = dy % 5 === 0 || dy >= roofPeakH - 2;
    const col = dy >= roofPeakH - 2 ? P.obsidianFlat : (isIronRib ? P.slateRoofDark : P.slateRoofMid);
    const mat = dy >= roofPeakH - 2 ? MAT_ASHLAR : (isIronRib ? MAT_METAL : MAT_TILE);
    // Pure left/right sloped roof shells (4 vox thick) + gable triangles (pure vertical course parity!)
    clampBox(g, A - 7, gy, MID_Z - halfD, B + 7, gy, MID_Z - halfD + 4, col, mat);
    clampBox(g, A - 7, gy, MID_Z + halfD - 4, B + 7, gy, MID_Z + halfD, col, mat);
    if (dy >= roofPeakH - 3) {
      clampBox(g, A - 7, gy, MID_Z - halfD, B + 7, gy, MID_Z + halfD, col, mat);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      const gCourse = Math.floor(gy / 3) % 2 === 0 ? P.basaltMidZY : P.basaltDeepZY;
      clampBox(g, A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, gCourse, MAT_ASHLAR);
      clampBox(g, B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, gCourse, MAT_ASHLAR);
      // Crimson-iron bargeboards
      clampBox(g, A - 7, gy, MID_Z - halfD, A - 5, gy, MID_Z - halfD + 3, P.crimsonMetal, MAT_METAL);
      clampBox(g, A - 7, gy, MID_Z + halfD - 3, A - 5, gy, MID_Z + halfD, P.crimsonMetal, MAT_METAL);
      clampBox(g, B + 5, gy, MID_Z - halfD, B + 7, gy, MID_Z - halfD + 3, P.crimsonMetal, MAT_METAL);
      clampBox(g, B + 5, gy, MID_Z + halfD - 3, B + 7, gy, MID_Z + halfD, P.crimsonMetal, MAT_METAL);
    }
  }
  // Elevated Ridge Heat-Vent Clerestory Monitor (cleared cleanly inside)
  const ridgeY = roofStartY + roofPeakH + 1; // 140
  clampBox(g, A - 4, ridgeY, MID_Z - 3, B + 4, ridgeY + 2, MID_Z + 3, P.obsidianFlat, MAT_ASHLAR);
  clampBox(g, MID_X - 30, ridgeY + 1, MID_Z - 8, MID_X + 30, ridgeY + 9, MID_Z + 8, P.ironDark, MAT_METAL);
  g.clearBox(MID_X - 28, ridgeY + 2, MID_Z - 6, MID_X + 28, ridgeY + 8, MID_Z + 6);
  // Glowing ember louver slits along front & rear of monitor
  clampBox(g, MID_X - 26, ridgeY + 4, MID_Z - 7, MID_X + 26, ridgeY + 6, MID_Z - 7, P.magmaCore, MAT_GLOW);
  clampBox(g, MID_X - 26, ridgeY + 4, MID_Z + 7, MID_X + 26, ridgeY + 6, MID_Z + 7, P.magmaCore, MAT_GLOW);
  for (let lx = MID_X - 24; lx <= MID_X + 24; lx += 6) {
    clampBox(g, lx, ridgeY + 2, MID_Z - 8, lx + 1, ridgeY + 8, MID_Z - 8, P.ironDarkFlat, MAT_IRON);
    clampBox(g, lx, ridgeY + 2, MID_Z + 8, lx + 1, ridgeY + 8, MID_Z + 8, P.ironDarkFlat, MAT_IRON);
  }
  clampBox(g, MID_X - 32, ridgeY + 9, MID_Z - 9, MID_X + 32, ridgeY + 10, MID_Z + 9, P.obsidianFlat, MAT_ASHLAR);
  clampBox(g, MID_X - 29, ridgeY + 11, MID_Z - 6, MID_X + 29, ridgeY + 12, MID_Z + 6, P.crimsonMetal, MAT_METAL);
  // Serrated obsidian & dragon-gold spine cresting along outer ridge shoulders
  for (const sx of [A + 8, A + 22, MID_X - 26, MID_X, MID_X + 26, B - 24]) {
    const baseY = (sx >= MID_X - 28 && sx <= MID_X + 28) ? ridgeY + 13 : ridgeY + 3;
    clampBox(g, sx, baseY, MID_Z - 1, sx + 4, baseY + 4, MID_Z + 1, P.obsidianEdge, MAT_ASHLAR);
    clampBox(g, sx + 1, baseY + 5, MID_Z - 1, sx + 3, baseY + 7, MID_Z + 1, P.dragonGoldFlat, MAT_BRASS);
  }
  // Re-clear chimney hollow flue cleanly through roof slope to open sky
  g.clearBox(B - 3, FLOOR_Y + 26, MID_Z - 4, B + 3, 166, MID_Z + 4);

  // 7. Walkable Interior: Magma Crucible, Anvil, Dry Quenching Trough, Bellows Stand, Gantry & Ore Store
  // Overhead forged-iron hoist gantry beam supporting kinetic `forge_hoist_gear`
  clampBox(g, A + 6, PLATE - 9, 100, B - 16, PLATE - 6, 104, P.ironDark, MAT_METAL);
  clampBox(g, MID_X - 3, PLATE - 14, 101, MID_X + 3, PLATE - 9, 103, P.ironSteelFlat, MAT_METAL);

  // Recessed floor slag-grate magma channels feeding central forge bay
  clampBox(g, A + 14, FLOOR_Y, 102, B - 18, FLOOR_Y, 105, P.magmaCore, MAT_GLOW);
  for (let gx = A + 18; gx <= B - 22; gx += 6) {
    clampBox(g, gx, FLOOR_Y, 102, gx + 1, FLOOR_Y, 105, P.ironDarkFlat, MAT_IRON);
  }

  // Heavy Dragon-Scale Forged-Iron Anvil on basalt-and-gold pedestal (center of Front Forging Bay)
  clampBox(g, 92, FLOOR_Y + 1, 114, 108, FLOOR_Y + 9, 126, P.basaltLightXY, MAT_ASHLAR);
  clampBox(g, 94, FLOOR_Y + 10, 116, 106, FLOOR_Y + 13, 124, P.ironDark, MAT_METAL);
  clampBox(g, 95, FLOOR_Y + 14, 117, 105, FLOOR_Y + 17, 123, P.ironDark, MAT_METAL);
  clampBox(g, 90, FLOOR_Y + 18, 116, 110, FLOOR_Y + 21, 124, P.ironSteel, MAT_METAL);
  clampBox(g, 111, FLOOR_Y + 19, 118, 116, FLOOR_Y + 21, 122, P.dragonGold, MAT_BRASS);

  // Grounded DRY CLOSED-SHELL Stone Quenching Trough (ZERO static water voxels!) + Bronze Dragon Spout
  clampBox(g, 46, 0, 114, 68, FLOOR_Y + 13, 132, P.basaltMidXY, MAT_ASHLAR);
  clampBox(g, 46, FLOOR_Y + 12, 114, 68, FLOOR_Y + 13, 132, P.basaltLightFlat, MAT_ASHLAR);
  g.clearBox(TROUGH_X0, TROUGH_Y0, TROUGH_Z0, TROUGH_X1, TROUGH_Y1 + 2, TROUGH_Z1);
  clampBox(g, TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_Y0 - 1, TROUGH_Z1, P.obsidianFlat, MAT_STONE);
  // West wall basalt spout column & bronze dragon cooling spout feeding trough
  clampBox(g, 42, FLOOR_Y + 1, 121, 45, TROUGH_Y1 + 5, 125, P.basaltDeepZY, MAT_ASHLAR);
  clampBox(g, 45, TROUGH_Y1 + 1, 122, 49, TROUGH_Y1 + 3, 124, P.brassDark, MAT_BRASS);
  clampBox(g, 48, TROUGH_Y1 + 1, 122, 50, TROUGH_Y1 + 2, 124, P.dragonGoldFlat, MAT_BRASS);

  // Fixed Bellows Base & Tuyere Pipe feeding East-wall Smelting Furnace (kinetic arm sits atop!)
  clampBox(g, 124, FLOOR_Y + 1, 108, 144, FLOOR_Y + 10, 122, P.oakCharredXY, MAT_TIMBER);
  clampBox(g, 126, FLOOR_Y + 11, 110, 142, FLOOR_Y + 16, 120, P.hideWarm, MAT_FUR);
  clampBox(g, 144, FLOOR_Y + 11, 102, B - 15, FLOOR_Y + 13, 114, P.dragonGold, MAT_BRASS);

  // Forged Greatsword & Dragon-Axe Weapon Rack along West wall of Front Bay (inset clear of left window at z=126)
  clampBox(g, A + 7, FLOOR_Y + 1, 96, A + 14, FLOOR_Y + 22, 112, P.ironDark, MAT_IRON);
  for (const wz of [100, 105, 110]) {
    clampBox(g, A + 10, FLOOR_Y + 4, wz, A + 11, FLOOR_Y + 30, wz, P.ironSteelFlat, MAT_METAL);
    clampBox(g, A + 9, FLOOR_Y + 10, wz - 1, A + 12, FLOOR_Y + 12, wz + 1, P.dragonGoldFlat, MAT_BRASS);
  }

  // Rear Ore-Ingot & Tool Storage Room: Stacked Iron/Gold Ingot Pallets & Tool Bench (inset clear of rear/left windows)
  for (const ix of [48, 68, 130]) {
    clampBox(g, ix - 6, FLOOR_Y + 1, C + 12, ix + 6, FLOOR_Y + 8, C + 24, P.oakCharredXY, MAT_TIMBER);
    clampBox(g, ix - 5, FLOOR_Y + 9, C + 14, ix + 5, FLOOR_Y + 13, C + 22, ix === 130 ? P.dragonGold : P.ironSteel, ix === 130 ? MAT_BRASS : MAT_METAL);
  }
  clampBox(g, A + 10, FLOOR_Y + 1, 66, A + 24, FLOOR_Y + 11, 80, P.oakCharredZY, MAT_TIMBER);
  clampBox(g, A + 11, FLOOR_Y + 12, 68, A + 23, FLOOR_Y + 14, 78, P.ironSteel, MAT_METAL);

  // Warm Ember Wall Sconces & Hanging Forge Lamps (emissive_lamp)
  for (const [lx, lz] of [
    [66, 62],
    [130, 62],
    [66, 118],
    [130, 118],
  ]) {
    buildEmberSconce(g, lx, PLATE - 15, lz, P);
  }
  buildEmberSconce(g, MID_X - 18, FLOOR_Y + 34, D_WALL + 4, P);
  buildEmberSconce(g, MID_X + 18, FLOOR_Y + 34, D_WALL + 4, P);

  // 8. 11 Dragonkin Clan Banners & Forging Bay Valances (0.00 pin gap, 0/0/0 sanitizer, RGB <= 0xf0)
  // 2 Front Solid-Pier Banners on piers 62 & 138 (below upper windows y=64..80, 24 vox from portal)
  const pierBanH = 1.0; // 16 vox
  const pierHalfV = (pierBanH * 0.5) / VS; // 8
  for (const [bx, tint, phase] of [
    [62, 0x9c2c22, 0.2],
    [138, 0x9c2c22, 0.9],
  ]) {
    const rodY = 58;
    const pz = addPierBannerMount(g, 'front', D_WALL, bx, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [bx + 0.5, rodY - pierHalfV, pz],
      size: [0.375, pierBanH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // 2 Front Awning Valances (`kind: 'awning'`, width 20*VS = 1.25m, clearance 2.50m above plinth)
  const valH = 0.375; // 6 vox
  const valHalfV = (valH * 0.5) / VS; // 3
  for (const [bx, tint, phase] of [
    [48, 0x6b3a24, 0.5],
    [152, 0x6b3a24, 1.3],
  ]) {
    const rodY = 60;
    const pz = addPierBannerMount(g, 'front', D_WALL, bx, rodY, 10, 5, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, rodY - valHalfV, pz],
      size: [1.25, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // 2 Rear Solid-Pier Banners on piers 36 & 164 (>= 15 vox clear of rear windows at 56 & 144)
  for (const [bx, tint, phase] of [
    [A + 4, 0x9c2c22, 1.6],
    [B - 4, 0xc89638, 2.2],
  ]) {
    const rodY = 78;
    const pz = addPierBannerMount(g, 'rear', C, bx, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [bx + 0.5, rodY - pierHalfV, pz],
      size: [0.375, pierBanH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }
  // 3 Left Solid-Pier Banners on piers 34, 92, 150 (>= 19 vox clear of left windows at 58 & 126)
  for (const [bz, tint, phase] of [
    [C + 4, 0x9c2c22, 0.4],
    [MID_Z, 0xc89638, 1.1],
    [D_WALL - 4, 0x6b3a24, 1.8],
  ]) {
    const rodY = 78;
    const px = addPierBannerMount(g, 'left', A, bz, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [px, rodY - pierHalfV, bz + 0.5],
      size: [0.375, pierBanH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint,
      phase,
    });
  }
  // 2 Right Solid-Pier Banners on piers 34 & 150 (>= 17 vox clear of right windows at 56 & 128)
  for (const [bz, tint, phase] of [
    [C + 4, 0x9c2c22, 2.5],
    [D_WALL - 4, 0xc89638, 3.1],
  ]) {
    const rodY = 78;
    const px = addPierBannerMount(g, 'right', B, bz, rodY, 3, 5, P);
    clothSpecs.push({
      pos: [px, rodY - pierHalfV, bz + 0.5],
      size: [0.375, pierBanH],
      rotation: [0, Math.PI * 0.5, 0],
      tint,
      phase,
    });
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  sculptForgeShed(g, P, glassSpecs, clothSpecs);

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
          amplitude: 0.08,
          phase: cs.phase,
        })),
      );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: r4(GRADE * VS),
    plinthDepthM: 0,
    skirtStyle: 'dragonkin_basalt_plinth_and_magma_furnace_base',
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: 0, z: -hd }),
      Object.freeze({ x: hw, y: 0, z: -hd }),
      Object.freeze({ x: -hw, y: 0, z: hd }),
      Object.freeze({ x: hw, y: 0, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    mode: 'procedural',
    culture: 'dragonkin_volcanic',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: glassSpecs.length,
    clothPartCount: clothSpecs.length,
    waterBasin: WATER_BASIN,
    rooms: resolvedInteriorMeta.rooms,
  });

  // Single root grid capture before finish() — pass inspectGrid: undefined to avoid double capture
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
    fluidSources,
    waterBasin: WATER_BASIN,
  });

  // Attach 4 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(h, REAR_DOOR_NODE, buildRearDoorSubGrid(P), kineticParts[0].pivot, [REAR_DOOR_GX, REAR_DOOR_GY, REAR_DOOR_GZ], occ, effectiveCtx);
  attachKineticChild(h, BELLOWS_NODE, buildBellowsArmSubGrid(P), kineticParts[1].pivot, [BELLOWS_GX - 8, BELLOWS_GY - 4, BELLOWS_GZ - 4], occ, effectiveCtx);
  attachKineticChild(h, HOIST_GEAR_NODE, buildHoistGearSubGrid(P), kineticParts[2].pivot, [HOIST_GX - 7, HOIST_GY - 7, HOIST_GZ - 2], occ, effectiveCtx);
  attachKineticChild(h, SIGN_NODE, buildForgeSignSubGrid(P), kineticParts[3].pivot, [SIGN_GX - 7, SIGN_GY - 13, SIGN_GZ - 2], occ, effectiveCtx);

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
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0.875]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.5625, 10.3125, 9.125], options: ['primary_plan', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.875, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'front_open_dragon_forging_bay', floorId: 0, kind: 'workshop', x: 0, z: 1.5, hx: 3.6, hz: 1.8, floorY: 0.875, ceiling: 5.0 },
        { roomId: 'rear_ore_ingot_and_tool_store', floorId: 0, kind: 'storage', x: 0, z: -2.0, hx: 3.6, hz: 1.6, floorY: 0.875, ceiling: 5.0 },
      ],
      connectors: [{ id: 'arch_forge_to_store', kind: 'doorway', from: 'front_open_dragon_forging_bay', to: 'rear_ore_ingot_and_tool_store', points: [[0, 0.875, 0.2], [0, 0.875, -0.6]] }],
      targets: [{ id: 'target_forging_bay', kind: 'room', at: [0, 0.875, 1.5] }, { id: 'target_ore_store', kind: 'room', at: [0, 0.875, -2.0] }],
      parts: [{ id: 'finish_trim', roomId: 'front_open_dragon_forging_bay' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'front_open_dragon_forging_bay', floorId: 0, kind: 'workshop', x: -0.25, z: 1.5, hx: 3.35, hz: 1.8, floorY: 0.875, ceiling: 5.0 },
        { roomId: 'rear_ore_ingot_and_tool_store', floorId: 0, kind: 'storage', x: 0.25, z: -2.0, hx: 3.35, hz: 1.6, floorY: 0.875, ceiling: 5.0 },
      ],
      connectors: [{ id: 'arch_forge_to_store_alt', kind: 'doorway', from: 'front_open_dragon_forging_bay', to: 'rear_ore_ingot_and_tool_store', points: [[0, 0.875, 0.2], [0, 0.875, -0.6]] }],
      targets: [{ id: 'target_forging_bay', kind: 'room', at: [-0.25, 0.875, 1.5] }, { id: 'target_ore_store', kind: 'room', at: [0.25, 0.875, -2.0] }],
      parts: [{ id: 'finish_trim', roomId: 'front_open_dragon_forging_bay' }],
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
