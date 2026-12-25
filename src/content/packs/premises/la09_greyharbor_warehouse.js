/**
 * @file src/content/packs/premises/la09_greyharbor_warehouse.js
 * Unified Single Gold Version (Batch L2-Arch #28) — Greyharbor Waterfront Commercial Landmark:
 * `c1_prem_greyharbor_teak_fish_warehouse` (Greyharbor Teak Fish Warehouse / 灰港柚木海产盐藏大货仓).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `endgrain`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`,
 *   `thatch`, `foliage`, `emissive_lamp`).
 * - Orthogonal face-tangent coastal ashlar & weathered tung-oil teak craft (`plane: 'xy'|'zy'|'xz'`):
 *   grounded harbor quay plinth (`minY = 0`), sloped cobble cart ramp, rope-wrapped mooring bollards,
 *   tidal drainage vents, rusticated 1F ashlar with alternating corner quoins & blind harbor arches,
 *   2F weathered teak board-and-batten loft with corbeled jetty cornice, steep T-gable slate roof
 *   with ventilated maritime louver cupola, forged-iron anchor signboard, and wall-side salt-cured
 *   fish casks & crates.
 * - 100% dry closed-shell interior brine-curing vat (`fluidContainers`, 0 baked water voxels).
 * - Cloth-on-rafter separation: sloped blue-and-white striped sailcloth canopies authored as
 *   crisp semantic `fabric` voxel courses over forged-iron brackets, paired with unobstructed
 *   vertical eave valances (`kind: 'awning'`) and pier banners (`0` shifted, `0.00` vox pin gap).
 * - Zero occluded glazing (`0/19` occluded glass panes — clear window cavities, outer teak mullions
 *   flush at `d = 0..1`, translucent `glassPanes` cleanly in empty air at `d = -3`).
 * - Separable canonical-material kinetic submeshes (`gable_hoist_pulley` oscillating &
 *   `harbor_cupola_vane` rotating without `amplitude`) with valid `SurfaceSpec` modes.
 * - Reconciled 8-socket union (`la09 + p3b`), `storageProfile.slots === 32` matching
 *   `storage_salted_fish_crates`, `roomKit`, and frozen 10-field `frontageSpec` on all 5 sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_greyharbor_teak_fish_warehouse';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 206; // 12.875m
const DIM_Y = 166; // 10.375m
const DIM_Z = 144; // 9.0m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_THATCH = 'thatch';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const HOIST_PULLEY_KEY = 'gable_hoist_pulley';
const CUPOLA_VANE_KEY = 'harbor_cupola_vane';

export const facadePlan = Object.freeze({
  a: 16,
  b: 190,
  c: 16,
  d: 124,
  grade: 10,
  plate: 106,
});

// T-gable massing coordinates: transverse hall (z = 16..90) + central front T-stem (x = 58..148, z = 90..124)
const STEM_X0 = 58;
const STEM_X1 = 148;
const MAIN_Z1 = 90;
const STEM_CX = 103;
const MAIN_CZ = 53;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62)
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE); // 3.125m
const H2_M = r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE); // 2.75m

// Reference center from full quay footprint X=0..205 (cx=103), Z=0..143 (cz=72)
const REF_CX = 103;
const REF_CZ = 72;
const refX = (vx) => r4((vx - REF_CX) * VOXEL_SIZE);
const refY = (vy) => r4(vy * VOXEL_SIZE);
const refZ = (vz) => r4((vz - REF_CZ) * VOXEL_SIZE);

// 100% Dry closed-shell interior brine-curing vat (x=124..142, y=11..20, z=24..38, 0 baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'warehouse_brine_curing_vat',
    kind: 'dry_timber_curing_vat',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: r4(20 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'warehouse_brine_curing_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(133), y: refY(20), z: refZ(31) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.36,
      }),
    ]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.875,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harbor_t_gable_cart_portal_and_hoist_facade',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.875,
      flushFace: false,
      cornerType: 'coastal_ashlar_quoin_and_teak_jetty',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'dockside_service_door_and_shuttered_alley_facade',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.875,
      flushFace: false,
      cornerType: 'coastal_ashlar_quoin_and_teak_jetty',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_wharf_terrace_and_teak_gable_elevation',
      planeCoordM: -6.4375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'coastal_ashlar_quoin_and_teak_jetty',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_wharf_terrace_and_anchor_sign_elevation',
      planeCoordM: 6.4375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'coastal_ashlar_quoin_and_teak_jetty',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_warehouse_loading_bay',
      portId: 'warehouse_main_door',
      role: 'front_cart_loading_portal',
      at: Object.freeze([0, 0.625, 3.25]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r3(38 * VOXEL_SIZE),
      clearHeightM: r3(45 * VOXEL_SIZE),
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_greyharbor_teak_fish_warehouse',
      minX: -6.4375,
      maxX: 6.4375,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: 0,
      topY: 0.625,
      profile: 'coastal_granite_quay_plinth_with_cart_ramp',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'coastal_ashlar_harbor_walls_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_coastal_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'weathered_tung_oil_teak_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_greyharbor_teak_board_batten',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([3.875, 6.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_harbor_lantern_west',
      kind: 'hanging_harbor_lantern',
      at: Object.freeze([refX(77), refY(48), refZ(129)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_harbor_lantern_east',
      kind: 'hanging_harbor_lantern',
      at: Object.freeze([refX(129), refY(48), refZ(129)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_anchor_signboard',
      kind: 'forged_iron_anchor_sign',
      at: Object.freeze([refX(164), refY(68), refZ(124)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.6875,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0.625, 3.875]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_salt_curing_floor',
      name: '一楼海产盐藏主货厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 184, y0: 11, y1: 59, z0: 22, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_cart_loading_bay',
      name: '一楼平板车装卸通道',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 142, y0: 11, y1: 59, z0: 85, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dried_fish_loft',
      name: '二楼海产干货储藏阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 184, y0: 63, y1: 105, z0: 22, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_hoist_receiving_deck',
      name: '二楼山墙吊梁起货平台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 142, y0: 63, y1: 105, z0: 85, z1: 118 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 44, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_cart_loading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 84, x1: 121, y0: 11, y1: 55, z0: 118, z1: 129 }),
    }),
    Object.freeze({
      id: 'rear_dock_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 115, y0: 11, y1: 52, z0: 12, z1: 22 }),
    }),
    Object.freeze({
      id: 'front_loft_hoist_hatch',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 113, y0: 66, y1: 97, z0: 118, z1: 128 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰港柚木海产盐藏大货仓',
  nameZh: '灰港柚木海产盐藏大货仓',
  nameEn: 'Greyharbor Teak Fish Warehouse',
  lore: '灰港南岸码头区涂刷防潮桐油的T字山墙柚木条石大货仓，宽阔拱门可容渔获平板车直入盐藏主厅，外立面设防风木百叶窗、蓝白船帆条纹雨棚、山墙吊梁滑轮与锻铁锚形悬招，门旁堆列盐渍海产木桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  buildingRole: 'harbor_fish_warehouse',
  premisesCategory: 'harbor_fish_warehouse',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 12.875,
  footprintD: 9.0,
  wallHeightM: 10.25,
  roofStyle: 't_gable',
  massingTopology: 'T_junction',
  wingSide: 'both',
  signatureFeature: 'forged_iron_anchor_sign_sailcloth_awning_and_gable_hoist_beam',
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

// Valid SurfaceSpec modes ONLY (omit amplitude on continuous 'rotate')
export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_PULLEY_KEY,
    kind: 'gable_hoist_pulley',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([refX(STEM_CX), refY(131), refZ(138)]),
    amplitude: 0.14,
    periodSec: 4.8,
    phase: 0.3,
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    kind: 'harbor_cupola_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(STEM_CX), refY(162), refZ(MAIN_CZ)]),
    speed: 0.55,
  }),
]);

// Reconciled 8-socket union (`la09` 2 sockets + `p3b` 6 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_warehouse_loading_bay',
    role: 'enter_fish_warehouse',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
  Object.freeze({
    id: 'sock_warehouse_cargo_storage',
    role: 'access_salt_fish_store',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.625, z: -0.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 1.0, z: -0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.625, z: 0.2 }) }),
  }),
  Object.freeze({
    id: 'socket_wharf_loading_south',
    role: 'entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.4 }) }),
  }),
  Object.freeze({
    id: 'socket_fish_tally_desk',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.625, z: -1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.625, z: -2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.625, z: -1.0 }) }),
  }),
  Object.freeze({
    id: 'socket_salted_fish_crates',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 3.875, z: -1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.4, y: 3.875, z: -1.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.8, y: 3.875, z: -0.6 }) }),
  }),
  Object.freeze({
    id: 'socket_loading_dock_pad',
    role: 'cargo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.4 }) }),
  }),
  Object.freeze({
    id: 'socket_gable_hoist_pulley',
    role: 'control',
    part: HOIST_PULLEY_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'socket_harbor_cupola_vane',
    role: 'control',
    part: CUPOLA_VANE_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.875, z: -0.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.875, z: -1.1875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.875, z: -0.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  buildingRole: 'harbor_fish_warehouse',
  placement: 'floor',
  footprintM: Object.freeze([12.875, 9.0]),
  heightM: 10.25,
  storageProfile: Object.freeze({
    kind: 'harbor_fish_cargo_hold',
    slots: 32,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'warehouse_main_door',
      kind: 'door',
      socket: 'sock_warehouse_loading_bay',
      at: Object.freeze([0, 0.625, 2.875]),
    }),
    Object.freeze({
      id: 'warehouse_salt_cargo',
      kind: 'cargo',
      socket: 'sock_warehouse_cargo_storage',
      at: Object.freeze([-3.0, 1.0, -0.8]),
      clearanceM: Object.freeze([0.8, 0.8, 0.8]),
      accepts: Object.freeze(['cargo_crate', 'grain_sack', 'wine_barrel']),
    }),
    Object.freeze({
      id: 'door_wharf_loading_south',
      kind: 'door',
      socket: 'socket_wharf_loading_south',
      at: Object.freeze([0, 0.625, 3.25]),
    }),
    Object.freeze({
      id: 'counter_fish_tally_desk',
      kind: 'counter',
      socket: 'socket_fish_tally_desk',
      at: Object.freeze([-2.2, 1.4, -2.5]),
    }),
    Object.freeze({
      id: 'storage_salted_fish_crates',
      kind: 'storage',
      slots: 32,
      accepts: Object.freeze(['fish', 'crate', 'barrel', 'cargo']),
      socket: 'socket_salted_fish_crates',
      at: Object.freeze([3.4, 4.3, -2.0]),
    }),
    Object.freeze({
      id: 'cargo_loading_dock_pad',
      kind: 'cargo',
      accepts: Object.freeze(['fish', 'crate', 'cargo_crate', 'supply_box', 'barrel', 'wine_barrel', 'wooden_bucket', 'cargo']),
      clearanceM: Object.freeze([1.8, 1.8, 1.8]),
      socket: 'socket_loading_dock_pad',
      at: Object.freeze([0, 0.725, 1.5]),
    }),
    Object.freeze({
      id: 'control_gable_hoist_pulley',
      kind: 'control',
      node: HOIST_PULLEY_KEY,
      socket: 'socket_gable_hoist_pulley',
      at: Object.freeze([refX(STEM_CX), refY(115), refZ(138)]),
    }),
    Object.freeze({
      id: 'control_harbor_cupola_vane',
      kind: 'control',
      node: CUPOLA_VANE_KEY,
      socket: 'socket_harbor_cupola_vane',
      at: Object.freeze([refX(STEM_CX), refY(162), refZ(MAIN_CZ)]),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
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

// Broad orthogonal painter keeps LOD0 comfortably <= 335k while preserving rich coastal ashlar & teak grain
function orthoCoarsePaint(kind, base, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, base, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(z / 4) * 4);
    if (plane === 'zy') return fn(Math.floor(x / 4) * 4, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, Math.floor(y / 4) * 4, Math.floor(z / stepV) * stepV);
  };
}

function addHarborLantern(g, cx, topY, cz, brass, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_METAL);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, brass, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_METAL);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, brass, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.iron, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.iron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.iron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brass, MAT_BRASS);
  }
}

// Zero-occlusion 1F ashlar harbor window with heavy teak lintel and slatted coastal storm shutters
function addGroundShutterWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Frame surround, sill, hood & shutters FIRST
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.stoneDarkFlat, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.stoneDarkFlat, MAT_ASHLAR);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 3, P.teakDarkFlat, MAT_TIMBER);
  stamp(uCenter - 2, v1 + 2, 2, uCenter + 2, v1 + 5, 4, P.quoinAccent, MAT_ASHLAR);

  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSeaBlue, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 2 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 2, vBase + 4, 3, P.iron, MAT_METAL);
    stamp(dir < 0 ? su1 - 2 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 2, v1 - 3, 3, P.iron, MAT_METAL);
  }

  // 2. Carve unobstructed window opening AFTER surround (extends >= 2 vox past inner face & outer face)
  const c0 = side ? [plane + sign * -8, vBase, u0] : [u0, vBase, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. Outer teak cross-mullion flush at d = 0..1 (strictly separated from glass at d = -3)
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, 0, uCenter, v1, 1, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0, vMid, 0, u1, vMid, 1, P.teakDarkFlat, MAT_TIMBER);

  // 4. Translucent glass pane cleanly inside open air reveal at d = -3
  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -3,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdf9e,
  });
}

// Zero-occlusion 2F weathered teak loft casement window with slatted coastal storm shutters
function addLoftShutterWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Projecting dark teak casing, drip hood, sill & slatted shutters FIRST
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.teakDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.teakLightFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.teakDarkFlat, MAT_TIMBER);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.teakDarkFlat, MAT_TIMBER);

  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterSeaBlue, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterSeaBlue, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterSeaBlue, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_METAL);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_METAL);
  }

  // 2. Carve unobstructed aperture AFTER frame
  const c0 = side ? [plane + sign * -8, vBase, u0] : [u0, vBase, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. Outer teak cross-mullion at d = 0..1 (clear of glass at d = -3)
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, 0, uCenter, v1, 1, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0, vMid, 0, u1, vMid, 1, P.teakDarkFlat, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -3,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe09c,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid, MAT_ASHLAR);
  }
}

function addTeakLoftFraming(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.teakDarkFlat, MAT_TIMBER);

  for (let y = y0 + 5; y <= y1 - 4; y += 5) {
    if (Math.abs(y - yMid) <= 2) continue;
    stamp(u0 + 2, y, 1, u1 - 2, y + 1, 1, P.teakLightFlat, MAT_TIMBER);
  }

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.teakDarkFlat, MAT_TIMBER);
  }
  if (studs.length > 0 && studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.teakDarkFlat, MAT_TIMBER);
  }

  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.teakDarkFlat, MAT_TIMBER);
    }
  }
}

function addTeakJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.teakDarkFlat, MAT_TIMBER);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.teakLightFlat, MAT_TIMBER);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.teakDarkFlat, MAT_TIMBER);
    stamp(u, y - 4, 1, u, y - 2, 2, P.teakLightFlat, MAT_TIMBER);
  }
}

function addBlindHarborArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.stoneDarkFlat, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent, MAT_ASHLAR);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.iron, MAT_METAL);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarJoint,
      key: P.quoinAccent,
    });
  }
}

function addFishCrate(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.crateWood, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + w, baseY + 1, z0 + d, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY + h - 1, z0, x0 + w, baseY + h, z0 + d, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0, x0 + 1, baseY + h, z0 + 1, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + w - 1, baseY, z0, x0 + w, baseY + h, z0 + 1, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, x0, baseY, z0 + d - 1, x0 + 1, baseY + h, z0 + d, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + w - 1, baseY, z0 + d - 1, x0 + w, baseY + h, z0 + d, P.teakDarkFlat, MAT_TIMBER);
}

function addSaltFishBarrel(g, cx, baseY, cz, r, h, P, withFish = false) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood, MAT_TIMBER);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, MAT_METAL);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, MAT_METAL);
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, MAT_METAL);
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, MAT_METAL);
  clampBox(g, cx - r + 2, baseY + h, cz - r + 2, cx + r - 2, baseY + h + 1, cz + r - 2, P.sailWhite, MAT_ENDGRAIN);
  if (withFish) {
    clampBox(g, cx - 1, baseY + h + 1, cz - 2, cx + 1, baseY + h + 2, cz + 2, P.fishSilver, MAT_METAL);
  }
}

// Separable canonical-material kinetic submeshes
function buildHoistPulleySubGrid(P) {
  const sg = new VoxelCraftGrid(10, 40, 10, { voxelSizeMeters: VOXEL_SIZE });
  // Iron & brass pulley block at top (y=34..39)
  sg.box(3, 34, 3, 6, 39, 6, P.iron, MAT_METAL);
  sg.box(4, 35, 4, 5, 38, 5, P.brass, MAT_BRASS);
  // Taut hemp hoist rope (y=12..33)
  sg.box(4, 12, 4, 5, 33, 5, P.ropeHemp, MAT_THATCH);
  // Forged iron hook (y=9..11)
  sg.box(3, 9, 3, 6, 11, 6, P.iron, MAT_METAL);
  // Suspended slatted fish shipping crate (y=0..8)
  sg.box(0, 0, 0, 9, 8, 9, P.crateWoodFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 9, 1, 9, P.teakDarkFlat, MAT_TIMBER);
  sg.box(0, 7, 0, 9, 8, 9, P.teakDarkFlat, MAT_TIMBER);
  sg.box(0, 3, 0, 9, 4, 9, P.iron, MAT_IRON);
  return sg;
}

function buildCupolaVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VOXEL_SIZE });
  sg.box(6, 0, 1, 7, 9, 2, P.iron, MAT_METAL);
  sg.box(1, 5, 1, 12, 6, 2, P.brassBright, MAT_BRASS);
  sg.box(10, 4, 1, 13, 7, 2, P.brass, MAT_BRASS);
  sg.box(0, 4, 1, 2, 7, 2, P.brassBright, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivotMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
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
    userData: { kineticNode: nodeName, pivot: pivotMeters },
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    quayDarkXZ: orthoCoarsePaint('ashlar', 0x3b434b, 'xz', 6, 6),
    quayStoneXZ: orthoCoarsePaint('ashlar', 0x57616b, 'xz', 6, 6),
    quayStoneFlat: 0x57616b,
    cobbleApronXZ: orthoCoarsePaint('ashlar', 0x737b82, 'xz', 6, 6),
    ashlarXY: orthoCoarsePaint('ashlar', 0x848b90, 'xy', 6, 6),
    ashlarZY: orthoCoarsePaint('ashlar', 0x848b90, 'zy', 6, 6),
    stoneDarkFlat: 0x515961,
    quoinLight: 0xa6adb2,
    quoinMid: 0x8d959c,
    quoinAccent: 0xc2c8cc,
    mortarJoint: 0x424a52,
    teakXY: orthoCoarsePaint('timber', 0x704a2d, 'xy', 6, 6),
    teakZY: orthoCoarsePaint('timber', 0x704a2d, 'zy', 6, 6),
    teakDarkFlat: 0x422a19,
    teakLightFlat: 0x8f623d,
    teakPlankXZ: orthoCoarsePaint('timber', 0x9b6f47, 'xz', 6, 6),
    crateWood: orthoCoarsePaint('timber', 0xb38958, 'xy', 4, 4),
    crateWoodFlat: 0xb38958,
    barrelWood: 0x694529,
    roofSlate: orthoCoarsePaint('tile', 0x384654, 'xz', 6, 4),
    roofSlateAlt: orthoCoarsePaint('tile', 0x495a6b, 'xz', 6, 4),
    roofRidge: 0x28323d,
    shutterSeaBlue: 0x2c5c7a,
    shutterDark: 0x1d3f54,
    sailBlue: 0x245582,
    sailWhite: 0xf3eee1,
    iron: 0x2b3138,
    ironHighlight: 0x4f5864,
    brass: 0xcfa044,
    brassBright: 0xe3ba5a,
    ropeHemp: 0xc7a872,
    fishSilver: 0x8ea7ba,
    windowGlow: 0xffd984,
    lanternGlow: 0xffe6a3,
    parchment: 0xe8d9b5,
    netMoss: 0x4c6b50,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED COASTAL QUAY PLINTH, CART RAMP & MOORING BOLLARDS (y = 0..10)
  // =========================================================================
  clampBox(g, 0, 0, 0, 205, 2, 143, P.quayDarkXZ, MAT_STONE);
  clampBox(g, 4, 2, 6, 201, 5, 139, P.cobbleApronXZ, MAT_ASHLAR);
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.quayStoneXZ, MAT_STONE);
  clampBox(g, STEM_X0 - 4, 0, MAIN_Z1, STEM_X1 + 4, grade, d + 4, P.quayStoneXZ, MAT_STONE);

  clampBox(g, a - 2, 0, MAIN_Z1 + 1, STEM_X0 - 5, grade - 1, d - 2, P.cobbleApronXZ, MAT_ASHLAR);
  clampBox(g, STEM_X1 + 5, 0, MAIN_Z1 + 1, b + 2, grade - 1, d - 2, P.cobbleApronXZ, MAT_ASHLAR);
  clampBox(g, a + 2, 0, d - 1, STEM_X0 - 8, 6, d + 6, P.quayStoneXZ, MAT_STONE);
  clampBox(g, STEM_X1 + 8, 0, d - 1, b - 2, 6, d + 6, P.quayStoneXZ, MAT_STONE);

  // Wide sloped cobble cart loading ramp centered on the arched portal
  for (let rz = 0; rz <= 16; rz += 1) {
    const ry = Math.max(3, grade - Math.floor((rz * (grade - 3)) / 16));
    clampBox(g, 80, 0, d + rz, 126, ry, d + rz, P.cobbleApronXZ, MAT_ASHLAR);
    clampBox(g, 78, 0, d + rz, 80, ry + 2, d + rz, P.quoinMid, MAT_ASHLAR);
    clampBox(g, 126, 0, d + rz, 128, ry + 2, d + rz, P.quoinMid, MAT_ASHLAR);
  }

  // Heavy weathered teak wharf mooring bollards with coiled hemp rope
  for (const [bx, bz] of [[10, 136], [62, 138], [144, 138], [196, 136], [10, 12], [196, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 12, bz + 2, P.teakDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 3, 5, bz - 3, bx + 3, 7, bz + 3, P.ropeHemp, MAT_THATCH);
    clampBox(g, bx - 2, 13, bz - 2, bx + 2, 13, bz + 2, P.iron, MAT_METAL);
  }

  // Arched tidal drainage & cellar vents in the stone plinth skirt
  for (const ax of [38, 76, 130, 168]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight, MAT_ASHLAR);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, MAT_METAL);
  }
  for (const az of [36, 70]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight, MAT_ASHLAR);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, MAT_METAL);
    g.clearBox(b, 2, az - 5, b + 4, 7, az + 5);
    clampBox(g, b, 7, az - 6, b + 4, 8, az + 6, P.quoinLight, MAT_ASHLAR);
    clampBox(g, b + 3, 2, az, b + 3, 7, az, P.iron, MAT_METAL);
  }

  // =========================================================================
  // 2. T-GABLE TWO-STORY SHELL: 1F ASHLAR STONE + 2F WEATHERED TEAK LOFT
  // =========================================================================
  // 1F Ashlar stone exterior shell (orthogonal xy/zy skins)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, c + 5, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, a, grade, MAIN_Z1 - 5, STEM_X0, FLOOR2_Y - 1, MAIN_Z1, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, STEM_X1, grade, MAIN_Z1 - 5, b, FLOOR2_Y - 1, MAIN_Z1, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, STEM_X0, grade, d - 5, STEM_X1, FLOOR2_Y - 1, d, P.ashlarXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 5, FLOOR2_Y - 1, MAIN_Z1, P.ashlarZY, MAT_ASHLAR);
  clampBox(g, b - 5, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.ashlarZY, MAT_ASHLAR);
  clampBox(g, STEM_X0, grade, MAIN_Z1, STEM_X0 + 5, FLOOR2_Y - 1, d, P.ashlarZY, MAT_ASHLAR);
  clampBox(g, STEM_X1 - 5, grade, MAIN_Z1, STEM_X1, FLOOR2_Y - 1, d, P.ashlarZY, MAT_ASHLAR);

  // 2F Weathered tung-oil teak loft exterior shell (orthogonal xy/zy skins)
  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 5, P.teakXY, MAT_TIMBER);
  clampBox(g, a, FLOOR2_Y, MAIN_Z1 - 5, STEM_X0, plate, MAIN_Z1, P.teakXY, MAT_TIMBER);
  clampBox(g, STEM_X1, FLOOR2_Y, MAIN_Z1 - 5, b, plate, MAIN_Z1, P.teakXY, MAT_TIMBER);
  clampBox(g, STEM_X0, FLOOR2_Y, d - 5, STEM_X1, plate, d, P.teakXY, MAT_TIMBER);
  clampBox(g, a, FLOOR2_Y, c, a + 5, plate, MAIN_Z1, P.teakZY, MAT_TIMBER);
  clampBox(g, b - 5, FLOOR2_Y, c, b, plate, MAIN_Z1, P.teakZY, MAT_TIMBER);
  clampBox(g, STEM_X0, FLOOR2_Y, MAIN_Z1, STEM_X0 + 5, plate, d, P.teakZY, MAT_TIMBER);
  clampBox(g, STEM_X1 - 5, FLOOR2_Y, MAIN_Z1, STEM_X1, plate, d, P.teakZY, MAT_TIMBER);

  // 1F Floor finish: heavy harbor flagstone & cart wheel tracks
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, MAIN_Z1 - 6, P.cobbleApronXZ, MAT_ASHLAR);
  clampBox(g, STEM_X0 + 6, grade, MAIN_Z1 - 6, STEM_X1 - 6, grade, d - 6, P.cobbleApronXZ, MAT_ASHLAR);
  clampBox(g, 92, grade, 50, 95, grade, d - 6, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 111, grade, 50, 114, grade, d - 6, P.teakDarkFlat, MAT_TIMBER);

  // 2F Structural heavy teak floor slab & exposed ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.teakPlankXZ, MAT_TIMBER);
  clampBox(g, STEM_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, STEM_X1 - 6, FLOOR2_Y, d - 6, P.teakPlankXZ, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const zEnd = bx >= STEM_X0 + 6 && bx <= STEM_X1 - 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.teakDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.teakDarkFlat, MAT_TIMBER);
  }
  for (const [px, pz] of [[72, 54], [72, 82], [134, 54], [134, 82]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.teakDarkFlat, MAT_TIMBER);
  }
  // Hanging interior lanterns visible through clear windows
  for (const [lx, ly, lz] of [[103, 48, 53], [45, 48, 53], [160, 48, 53], [103, 94, 53]]) {
    clampBox(g, lx, ly + 3, lz, lx, ly + 8, lz, P.iron, MAT_IRON);
    clampBox(g, lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, MAT_LAMP);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON T-GABLE FACADES
  // =========================================================================
  const fFrontStem = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fFrontWest = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fFrontEast = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeftMain = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fLeftStem = semanticWallFrame(g, 'left', STEM_X0, MAT_ASHLAR);
  const fRightMain = semanticWallFrame(g, 'right', b, MAT_ASHLAR);
  const fRightStem = semanticWallFrame(g, 'right', STEM_X1, MAT_ASHLAR);

  const segments = [
    [fFrontStem, STEM_X0, STEM_X1],
    [fFrontWest, a, STEM_X0],
    [fFrontEast, STEM_X1, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftStem, MAIN_Z1, d],
    [fRightMain, c, MAIN_Z1],
    [fRightStem, MAIN_Z1, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.quayStoneFlat, MAT_STONE);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight, MAT_ASHLAR);
    stamp(u0, 34, 1, u1, 35, 2, P.quoinMid, MAT_ASHLAR);
    addTeakJettyCornice(stamp, u0, u1, 58, P);
    addTeakLoftFraming(stamp, u0, u1, 64, 101, 12, P);
    addTeakJettyCornice(stamp, u0, u1, 101, P);
    addCornerQuoins(stamp, u0, 1, grade + 6, 56, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 56, P);
  }

  // --- FRONT (SOUTH) CENTRAL T-STEM (z = 124, x = 58..148) ---
  for (const px of [72, 134]) {
    steppedPier(fFrontStem, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  g.clearBox(84, grade + 1, d - 6, 121, 55, d + 5);
  archRing(fFrontStem, {
    center: STEM_CX,
    spring: 38,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fFrontStem(80, grade + 1, -2, 83, 44, 3, P.quoinLight, MAT_ASHLAR);
  fFrontStem(122, grade + 1, -2, 125, 44, 3, P.quoinLight, MAT_ASHLAR);
  // Heavy iron-banded teak double warehouse doors folded open inside portal jambs
  clampBox(g, 84, grade + 1, d - 5, 86, 44, d - 1, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 119, grade + 1, d - 5, 121, 44, d - 1, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 84, 24, d - 4, 86, 25, d, P.iron, MAT_METAL);
  clampBox(g, 119, 24, d - 4, 121, 25, d, P.iron, MAT_METAL);
  // Flanking brass harbor entrance lanterns
  addHarborLantern(g, 77, 52, d + 5, P.brass, P.iron, P.lanternGlow);
  addHarborLantern(g, 129, 52, d + 5, P.brass, P.iron, P.lanternGlow);

  // 2F Front loft hoist loading hatch
  g.clearBox(92, 66, d - 6, 113, 97, d + 4);
  fFrontStem(89, 65, -2, 91, 98, 3, P.teakDarkFlat, MAT_TIMBER);
  fFrontStem(114, 65, -2, 116, 98, 3, P.teakDarkFlat, MAT_TIMBER);
  fFrontStem(88, 98, -2, 117, 100, 3, P.teakDarkFlat, MAT_TIMBER);
  fFrontStem(89, 64, -2, 116, 65, 3, P.teakLightFlat, MAT_TIMBER);
  for (const dir of [-1, 1]) {
    const hx0 = dir < 0 ? 79 : 117;
    const hx1 = dir < 0 ? 88 : 126;
    fFrontStem(hx0, 66, 1, hx1, 97, 2, P.shutterSeaBlue, MAT_TIMBER);
    fFrontStem(hx0, 66, 2, hx1, 67, 3, P.teakDarkFlat, MAT_TIMBER);
    fFrontStem(hx0, 96, 2, hx1, 97, 3, P.teakDarkFlat, MAT_TIMBER);
    fFrontStem(hx0, 81, 2, hx1, 82, 3, P.iron, MAT_METAL);
    fFrontStem(hx0, 71, 2, hx1, 72, 3, P.iron, MAT_METAL);
    fFrontStem(hx0, 91, 2, hx1, 92, 3, P.iron, MAT_METAL);
  }
  clampBox(g, 92, 74, d - 1, 113, 75, d, P.teakLightFlat, MAT_TIMBER);

  // --- FRONT CROSS-WING WINDOWS ---
  addGroundShutterWindow(g, fFrontWest, 'front', MAIN_Z1, 37, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fFrontWest, 'front', MAIN_Z1, 37, 71, 6, 21, P, glassSpecs);
  addGroundShutterWindow(g, fFrontEast, 'front', MAIN_Z1, 169, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fFrontEast, 'front', MAIN_Z1, 169, 71, 6, 21, P, glassSpecs);

  // --- LEFT (WEST) MAIN & T-STEM WALLS ---
  for (const pz of [24, 53, 82]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addGroundShutterWindow(g, fLeftMain, 'left', a, 38, 20, 7, 26, P, glassSpecs);
  addBlindHarborArch(fLeftMain, 68, 20, 7, 26, P);
  addLoftShutterWindow(g, fLeftMain, 'left', a, 38, 71, 6, 21, P, glassSpecs);
  addLoftShutterWindow(g, fLeftMain, 'left', a, 68, 71, 6, 21, P, glassSpecs);
  addGroundShutterWindow(g, fLeftStem, 'left', STEM_X0, 107, 20, 6, 26, P, glassSpecs);
  addLoftShutterWindow(g, fLeftStem, 'left', STEM_X0, 107, 71, 6, 21, P, glassSpecs);

  // --- RIGHT (EAST) MAIN & T-STEM WALLS ---
  for (const pz of [24, 53, 82]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addBlindHarborArch(fRightMain, 38, 20, 7, 26, P);
  addGroundShutterWindow(g, fRightMain, 'right', b, 68, 20, 7, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRightMain, 'right', b, 38, 71, 6, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRightMain, 'right', b, 68, 71, 6, 21, P, glassSpecs);
  addGroundShutterWindow(g, fRightStem, 'right', STEM_X1, 107, 20, 6, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRightStem, 'right', STEM_X1, 107, 71, 6, 21, P, glassSpecs);

  // --- REAR (NORTH) HARBOR ALLEY WALL ---
  for (const px of [28, 72, 134, 178]) {
    steppedPier(fRear, { center: px, base: grade, spring: 57, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  g.clearBox(90, grade + 1, c - 4, 115, 52, c + 6);
  archRing(fRear, {
    center: STEM_CX,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  addGroundShutterWindow(g, fRear, 'rear', c, 50, 20, 8, 26, P, glassSpecs);
  addGroundShutterWindow(g, fRear, 'rear', c, 156, 20, 8, 26, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, 50, 71, 7, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, STEM_CX, 71, 8, 21, P, glassSpecs);
  addLoftShutterWindow(g, fRear, 'rear', c, 156, 71, 7, 21, P, glassSpecs);

  // =========================================================================
  // 4. FORGED IRON ANCHOR HANGING SIGNBOARD (CORNER SIGNATURE)
  // =========================================================================
  clampBox(g, STEM_X1 + 1, 60, d - 2, STEM_X1 + 2, 84, d + 2, P.iron, MAT_METAL);
  clampBox(g, STEM_X1 + 2, 82, d - 1, STEM_X1 + 29, 84, d + 1, P.iron, MAT_METAL);
  for (let s = 0; s <= 16; s += 1) {
    clampBox(g, STEM_X1 + 2 + s, 65 + s, d, STEM_X1 + 3 + s, 66 + s, d, P.iron, MAT_METAL);
  }
  clampBox(g, STEM_X1 + 30, 82, d, STEM_X1 + 33, 83, d, P.brass, MAT_BRASS);
  clampBox(g, STEM_X1 + 27, 85, d, STEM_X1 + 29, 87, d, P.iron, MAT_METAL);
  for (const cx of [STEM_X1 + 9, STEM_X1 + 23]) {
    clampBox(g, cx, 77, d, cx, 81, d, P.iron, MAT_METAL);
  }
  clampBox(g, STEM_X1 + 6, 59, d - 1, STEM_X1 + 26, 76, d + 1, P.iron, MAT_METAL);
  clampBox(g, STEM_X1 + 8, 61, d, STEM_X1 + 24, 74, d, P.teakDarkFlat, MAT_TIMBER);
  const acx = STEM_X1 + 16;
  clampBox(g, acx - 1, 72, d - 2, acx + 1, 73, d + 2, P.brassBright, MAT_BRASS);
  clampBox(g, acx, 63, d - 2, acx, 72, d + 2, P.ironHighlight, MAT_METAL);
  clampBox(g, acx - 4, 70, d - 2, acx + 4, 70, d + 2, P.brass, MAT_BRASS);
  clampBox(g, acx - 3, 62, d - 2, acx + 3, 63, d + 2, P.ironHighlight, MAT_METAL);
  clampBox(g, acx - 5, 64, d - 2, acx - 3, 66, d + 2, P.ironHighlight, MAT_METAL);
  clampBox(g, acx + 3, 64, d - 2, acx + 5, 66, d + 2, P.ironHighlight, MAT_METAL);
  clampBox(g, acx - 5, 66, d - 2, acx - 4, 67, d + 2, P.brassBright, MAT_BRASS);
  clampBox(g, acx + 4, 66, d - 2, acx + 5, 67, d + 2, P.brassBright, MAT_BRASS);
  addHarborLantern(g, STEM_X1 + 4, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. SLOPED STRIPED SAILCLOTH AWNINGS (SOLID SEMANTIC FABRIC ON IRON RAFTERS)
  //    + UNOBSTRUCTED VERTICAL EAVE VALANCES (`kind: 'awning'`) & CASKS
  // =========================================================================
  const buildFrontAwning = (x0, x1) => {
    for (const ax of [x0 + 1, Math.round((x0 + x1) * 0.5), x1 - 1]) {
      clampBox(g, ax, 49, MAIN_Z1 + 1, ax, 53, MAIN_Z1 + 2, P.iron, MAT_METAL);
      for (let dz = 1; dz <= 12; dz += 1) {
        const ry = 55 - Math.floor(dz * 0.4);
        clampBox(g, ax, ry - 1, MAIN_Z1 + dz, ax, ry, MAIN_Z1 + dz, P.iron, MAT_METAL);
      }
    }
    clampBox(g, x0, 54, MAIN_Z1 + 1, x1, 56, MAIN_Z1 + 2, P.teakDarkFlat, MAT_TIMBER);
    // Sloped blue-and-white striped canopy as crisp semantic `fabric` courses above iron rafters
    for (let dz = 1; dz <= 12; dz += 1) {
      const ry = 56 - Math.floor(dz * 0.4);
      for (let sx = x0; sx <= x1; sx += 4) {
        const stripeCol = Math.floor((sx - x0) / 4) % 2 === 0 ? P.sailBlue : P.sailWhite;
        clampBox(g, sx, ry, MAIN_Z1 + dz, Math.min(x1, sx + 3), ry, MAIN_Z1 + dz, stripeCol, MAT_FABRIC);
      }
    }
    // Front eave iron rod + brass collars supporting vertical unobstructed valance (`y = 50 -> 44`, headroom >= 2.75m!)
    const rodY = 50;
    clampBox(g, x0, rodY, MAIN_Z1 + 12, x1, rodY + 1, MAIN_Z1 + 13, P.iron, MAT_IRON);
    const midX = Math.round((x0 + x1) * 0.5);
    const spanW = x1 - x0;
    for (const frac of [-0.4, 0, 0.4]) {
      const cx = Math.round(midX + frac * spanW);
      clampBox(g, cx - 1, rodY, MAIN_Z1 + 12, cx + 1, rodY + 1, MAIN_Z1 + 13, P.brass, MAT_BRASS);
    }
    const valH = 0.375; // 6 vox vertical eave valance -> bottom y = 44 (2.75m)
    clothSpecs.push({
      kind: 'awning',
      pos: [midX, (rodY + 0.5) - (valH * 0.5) / VOXEL_SIZE, MAIN_Z1 + 12.6],
      size: [r3(spanW * VOXEL_SIZE), valH],
      rotation: [0, 0, 0],
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.04,
    });
  };
  buildFrontAwning(21, 53);
  buildFrontAwning(153, 185);

  // West dockside awning over 1F coastal shutter window (z = 26..50)
  for (const az of [27, 38, 49]) {
    clampBox(g, a - 2, 49, az, a - 1, 53, az, P.iron, MAT_METAL);
    for (let dx = 1; dx <= 11; dx += 1) {
      const ry = 55 - Math.floor(dx * 0.4);
      clampBox(g, a - dx, ry - 1, az, a - dx, ry, az, P.iron, MAT_METAL);
    }
  }
  clampBox(g, a - 2, 54, 26, a - 1, 56, 50, P.teakDarkFlat, MAT_TIMBER);
  for (let dx = 1; dx <= 11; dx += 1) {
    const ry = 56 - Math.floor(dx * 0.4);
    for (let sz = 26; sz <= 50; sz += 4) {
      const stripeCol = Math.floor((sz - 26) / 4) % 2 === 0 ? P.sailBlue : P.sailWhite;
      clampBox(g, a - dx, ry, sz, a - dx, ry, Math.min(50, sz + 3), stripeCol, MAT_FABRIC);
    }
  }
  clampBox(g, a - 12, 50, 26, a - 11, 51, 50, P.iron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cz = Math.round(38 + frac * 24);
    clampBox(g, a - 12, 50, cz - 1, a - 11, 51, cz + 1, P.brass, MAT_BRASS);
  }
  clothSpecs.push({
    kind: 'awning',
    pos: [a - 11.6, 50.5 - (0.375 * 0.5) / VOXEL_SIZE, 38],
    size: [r3(24 * VOXEL_SIZE), 0.375],
    rotation: [0, -Math.PI * 0.5, 0],
    tint: P.sailWhite,
    pin: 'top',
    amplitude: 0.04,
  });

  // Two vertical harbor maritime banners mounted onto solid T-stem 2F corner piers (x = 67, 139, pinGap = 0.00)
  for (const [bx, tint] of [[67, P.sailBlue], [139, P.sailWhite]]) {
    const rodY = 96;
    const banH = 1.5; // 24 vox -> bottom y = 72 (strictly above 1F jetty y = 63)
    addBannerMount(g, 'front', d, bx, rodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx, rodY - (banH * 0.5) / VOXEL_SIZE, d + 3.2],
      size: [0.5, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // Wall-side oak salt-cured fish barrels & shipping crates grounded on the wharf apron
  addSaltFishBarrel(g, 26, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addSaltFishBarrel(g, 37, grade, MAIN_Z1 + 6, 4, 10, P, false);
  addSaltFishBarrel(g, 47, grade, MAIN_Z1 + 7, 4, 10, P, true);
  addFishCrate(g, 22, grade, MAIN_Z1 + 15, 11, 9, 9, P);
  addFishCrate(g, 24, grade + 9, MAIN_Z1 + 16, 8, 7, 7, P);

  addSaltFishBarrel(g, 158, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addSaltFishBarrel(g, 169, grade, MAIN_Z1 + 6, 4, 10, P, false);
  addSaltFishBarrel(g, 180, grade, MAIN_Z1 + 6, 4, 10, P, true);
  addFishCrate(g, 174, grade, MAIN_Z1 + 15, 11, 9, 9, P);

  addSaltFishBarrel(g, 68, grade + 1, d + 5, 4, 10, P, true);
  addSaltFishBarrel(g, 138, grade + 1, d + 5, 4, 10, P, true);

  // Draped fishing net accent hanging on the west wharf terrace rail
  clampBox(g, 48, grade, 108, 52, grade + 8, 120, P.teakLightFlat, MAT_TIMBER);
  clampBox(g, 47, grade + 3, 110, 53, grade + 9, 118, P.netMoss, MAT_FOLIAGE);

  // =========================================================================
  // 6. WALKABLE 2-STORY INTERIOR: DRY BRINE VAT, CART, STAIRS & LOFT
  // =========================================================================
  for (const bx of [150, 162, 174]) {
    addSaltFishBarrel(g, bx, grade + 1, 32, 4, 11, P, true);
    addSaltFishBarrel(g, bx, grade + 1, 46, 4, 11, P, false);
    addSaltFishBarrel(g, bx, grade + 1, 74, 4, 11, P, true);
  }
  // 100% Dry closed-shell brine-curing vat along north-east wall (0 baked water voxels!)
  clampBox(g, 124, grade + 1, 24, 142, grade + 10, 38, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 124, grade + 3, 24, 142, grade + 4, 38, P.iron, MAT_IRON);
  clampBox(g, 124, grade + 8, 24, 142, grade + 9, 38, P.iron, MAT_IRON);
  clampBox(g, 126, grade + 2, 26, 140, grade + 2, 36, P.teakLightFlat, MAT_TIMBER);
  g.clearBox(126, grade + 3, 26, 140, grade + 11, 36); // strictly dry empty cavity

  // Salting & weighing tally workbench along north-west wall
  clampBox(g, 52, grade + 1, 24, 84, grade + 11, 34, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 51, grade + 12, 23, 85, grade + 13, 35, P.teakPlankXZ, MAT_TIMBER);
  clampBox(g, 58, grade + 14, 26, 66, grade + 15, 32, P.parchment, MAT_FABRIC);
  clampBox(g, 72, grade + 14, 27, 78, grade + 16, 31, P.fishSilver, MAT_METAL);

  // Wooden flatbed fish handcart parked beside central loading bay
  clampBox(g, 124, grade + 4, 92, 136, grade + 6, 110, P.crateWood, MAT_TIMBER);
  clampBox(g, 123, grade + 1, 96, 124, grade + 5, 100, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 136, grade + 1, 96, 137, grade + 5, 100, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 123, grade + 1, 104, 124, grade + 5, 108, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 136, grade + 1, 104, 137, grade + 5, 108, P.teakDarkFlat, MAT_TIMBER);
  addFishCrate(g, 126, grade + 7, 94, 8, 7, 7, P);
  addFishCrate(g, 126, grade + 7, 102, 8, 7, 7, P);

  // Heavy interior timber warehouse staircase along west wall
  g.clearBox(23, FLOOR2_Y - 2, 28, 45, FLOOR2_Y + 1, 80);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 80 - s * 2;
    clampBox(g, 24, FLOOR1_Y + 1, sz - 1, 44, sy, sz, P.teakPlankXZ, MAT_TIMBER);
    clampBox(g, 43, sy + 1, sz, 44, sy + 10, sz, P.teakDarkFlat, MAT_TIMBER);
    clampBox(g, 43, sy + 10, sz - 1, 44, sy + 11, sz + 1, P.teakLightFlat, MAT_TIMBER);
  }
  clampBox(g, 45, FLOOR2_Y + 1, 28, 46, FLOOR2_Y + 12, 80, P.teakDarkFlat, MAT_TIMBER);
  for (let z = 32; z <= 76; z += 6) {
    g.clearBox(45, FLOOR2_Y + 3, z, 46, FLOOR2_Y + 10, z + 3);
  }

  // 2F Dried-fish storage loft furnishings
  addFishCrate(g, 146, FLOOR2_Y + 1, 28, 12, 10, 10, P);
  addFishCrate(g, 160, FLOOR2_Y + 1, 28, 12, 10, 10, P);
  addFishCrate(g, 150, FLOOR2_Y + 11, 29, 10, 9, 9, P);
  addSaltFishBarrel(g, 174, FLOOR2_Y + 1, 66, 4, 10, P, false);
  addSaltFishBarrel(g, 162, FLOOR2_Y + 1, 66, 4, 10, P, false);
  clampBox(g, 74, FLOOR2_Y + 1, 46, 76, FLOOR2_Y + 26, 47, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 126, FLOOR2_Y + 1, 46, 128, FLOOR2_Y + 26, 47, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, 74, FLOOR2_Y + 24, 46, 128, FLOOR2_Y + 25, 47, P.teakLightFlat, MAT_TIMBER);
  for (let fx = 82; fx <= 120; fx += 8) {
    clampBox(g, fx, FLOOR2_Y + 18, 46, fx + 2, FLOOR2_Y + 23, 47, P.fishSilver, MAT_METAL);
  }

  // =========================================================================
  // 7. INTERSECTING STEEP T-GABLE SLATE ROOFS, HOIST BEAM & RIDGE CUPOLA
  // =========================================================================
  const over = 7;
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.teakDarkFlat, MAT_ENDGRAIN);
    const zSouth = x >= STEM_X0 && x <= STEM_X1 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.teakDarkFlat, MAT_ENDGRAIN);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : STEM_X0;
    const xEast = z <= MAIN_Z1 ? b : STEM_X1;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.teakDarkFlat, MAT_ENDGRAIN);
    clampBox(g, xEast, plate - 2, z, xEast + over - 1, plate - 1, z + 1, P.teakDarkFlat, MAT_ENDGRAIN);
  }

  // Main East-West pitched gable roof
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 44
  const mainRise = 44; // peaks at y = 150
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - MAIN_CZ) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - MAIN_CZ) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.teakZY, MAT_TIMBER);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.teakZY, MAT_TIMBER);
      if (Math.abs(z - MAIN_CZ) <= 1 || Math.abs(z - MAIN_CZ) === 14) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.teakDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.teakDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col, MAT_TILE);
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.teakDarkFlat, MAT_TIMBER);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.teakDarkFlat, MAT_TIMBER);
  }
  clampBox(g, a - over, 150, MAIN_CZ - 2, b + over, 152, MAIN_CZ + 2, P.roofRidge, MAT_TILE);
  clampBox(g, a - over + 1, 153, MAIN_CZ, b + over - 1, 153, MAIN_CZ, P.brass, MAT_BRASS);

  // Intersecting North-South pitched gable roof over central T-stem
  const stemHalfX = (STEM_X1 - STEM_X0) * 0.5 + over; // 52
  const stemRise = 44;
  for (let x = STEM_X0 - over; x <= STEM_X1 + over; x += 1) {
    const u = Math.abs(x - STEM_CX) / stemHalfX;
    const h = plate + Math.round(stemRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - STEM_CX) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofSlate : P.roofSlateAlt;
    if (x >= STEM_X0 && x <= STEM_X1) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.teakXY, MAT_TIMBER);
      if (Math.abs(x - STEM_CX) <= 1 || Math.abs(x - STEM_CX) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.teakDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), MAIN_CZ, x, h + rib, d + over, col, MAT_TILE);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.teakDarkFlat, MAT_TIMBER);
  }
  clampBox(g, STEM_CX - 2, 150, MAIN_CZ, STEM_CX + 2, 152, d + over, P.roofRidge, MAT_TILE);

  // Ventilated maritime ridge louver cupola at the T-intersection (vane attached as separable kinetic child)
  clampBox(g, 93, 146, 45, 113, 156, 61, P.teakDarkFlat, MAT_TIMBER);
  for (let ly = 149; ly <= 154; ly += 2) {
    clampBox(g, 95, ly, 44, 111, ly, 62, P.shutterSeaBlue, MAT_TIMBER);
    clampBox(g, 92, ly, 47, 114, ly, 59, P.shutterSeaBlue, MAT_TIMBER);
  }
  clampBox(g, 91, 156, 43, 115, 157, 63, P.roofRidge, MAT_TILE);
  clampBox(g, 95, 158, 47, 111, 159, 59, P.roofSlate, MAT_TILE);
  clampBox(g, 99, 160, 50, 107, 161, 56, P.roofRidge, MAT_TILE);
  clampBox(g, STEM_CX - 1, 161, MAIN_CZ - 1, STEM_CX + 1, 162, MAIN_CZ + 1, P.iron, MAT_METAL);

  // --- PROJECTING FRONT GABLE HOIST BEAM & PROTECTIVE HOOD (pulley+crate attached as separable kinetic child) ---
  clampBox(g, STEM_CX - 2, 132, d - 6, STEM_CX + 2, 136, d + 17, P.teakDarkFlat, MAT_TIMBER);
  clampBox(g, STEM_CX - 3, 131, d + 2, STEM_CX + 3, 137, d + 4, P.iron, MAT_METAL);
  clampBox(g, STEM_CX - 3, 131, d + 15, STEM_CX + 3, 137, d + 17, P.iron, MAT_METAL);
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, STEM_CX - 1, 120 + s, d + s, STEM_CX + 1, 122 + s, d + 2 + s, P.teakDarkFlat, MAT_TIMBER);
  }
  for (let hx = -6; hx <= 6; hx += 1) {
    const hh = 141 - Math.floor(Math.abs(hx) * 0.6);
    clampBox(g, STEM_CX + hx, hh, d + 1, STEM_CX + hx, hh + 1, d + 18, P.roofSlate, MAT_TILE);
  }

  // Gable attic circular porthole vents on east & west gables
  for (const gx of [a, b]) {
    const dir = gx === a ? -1 : 1;
    clampBox(g, gx + dir * 1, 118, MAIN_CZ - 4, gx + dir * 2, 126, MAIN_CZ + 4, P.teakDarkFlat, MAT_TIMBER);
    clampBox(g, gx + dir * 1, 120, MAIN_CZ - 2, gx + dir * 1, 124, MAIN_CZ + 2, P.windowGlow, MAT_LAMP);
  }

  // Re-assert clear portals, loft hoist hatch & dry brine vat cavity
  g.clearBox(84, grade + 1, d - 6, 121, 55, d + 5);
  g.clearBox(90, grade + 1, c - 4, 115, 52, c + 6);
  g.clearBox(92, 66, d - 6, 113, 97, d + 4);
  g.clearBox(126, grade + 3, 26, 140, grade + 11, 36);

  // =========================================================================
  // 8. POST-SCULPT `measureOccupiedBounds(g)` & WORLD-SPACE CHANNEL MAPPING
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.71),
      };
      if (cs.kind) part.kind = cs.kind;
      return Object.freeze(part);
    }),
  );

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Attach separable canonical-material kinetic submeshes
  attachKineticChild(
    handle,
    HOIST_PULLEY_KEY,
    buildHoistPulleySubGrid(P),
    local(STEM_CX, 112, d + 14),
    [STEM_CX - 5, 92, d + 9],
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    CUPOLA_VANE_KEY,
    buildCupolaVaneSubGrid(P),
    local(STEM_CX, 164, MAIN_CZ),
    [STEM_CX - 7, 159, MAIN_CZ - 2],
    effectiveCtx,
  );

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.875, 10.25, 9], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0.625, 2.875], yaw: 0, sizeM: [2.2, 2.6, 0.5], options: ['cargo_arch'] },
    { id: 'curing_to_loft_stairs', kind: 'stair', at: [2.5, 0.625, -1], yaw: 0, sizeM: [1.6, 3.8, 4.2], options: ['warehouse_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, -1.125], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'curing_to_loft_stairs_alt', kind: 'stair', at: [2.5, 0.625, 1], yaw: 0, sizeM: [1.6, 3.8, 4.2], options: ['warehouse_stair_alt'] },
    { id: 'entry_door_alt', kind: 'door', at: [0, 0.625, -2.875], yaw: 3.1416, sizeM: [2.2, 2.6, 0.5], options: ['cargo_arch_alt'] },
    { id: 'finish_trim_alt', kind: 'wall', at: [0, 0.625, 1.125], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_salt_curing_floor', floorId: 0, kind: 'hall', x: 0, z: -1.125, hx: 5.0625, hz: 1.9375, floorY: 0.625, ceiling: 3 },
        { roomId: 'ground_cart_loading_bay', floorId: 0, kind: 'bay', x: 0, z: 1.875, hx: 2.4375, hz: 1, floorY: 0.625, ceiling: 3 },
        { roomId: 'second_dried_fish_loft', floorId: 1, kind: 'loft', x: 0, z: -1.125, hx: 5.0625, hz: 1.9375, floorY: 3.875, ceiling: 2.625 },
        { roomId: 'second_hoist_receiving_deck', floorId: 1, kind: 'deck', x: 0, z: 1.875, hx: 2.4375, hz: 1, floorY: 3.875, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'curing_to_bay', kind: 'door', from: 'ground_salt_curing_floor', to: 'ground_cart_loading_bay', points: [[0, 0.625, 0.6], [0, 0.625, 1.3]] },
        { id: 'loft_to_deck', kind: 'door', from: 'second_dried_fish_loft', to: 'second_hoist_receiving_deck', points: [[0, 3.875, 0.6], [0, 3.875, 1.3]] },
        { id: 'curing_to_loft_stairs', kind: 'stair', from: 'ground_salt_curing_floor', to: 'second_dried_fish_loft' },
      ],
      targets: [
        { id: 'curing_target', kind: 'room', at: [0, 0.625, -1.125] },
        { id: 'bay_target', kind: 'room', at: [0, 0.625, 1.875] },
        { id: 'loft_target', kind: 'room', at: [0, 3.875, -1.125] },
        { id: 'deck_target', kind: 'room', at: [0, 3.875, 1.875] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'ground_cart_loading_bay' },
        { id: 'finish_trim', roomId: 'ground_salt_curing_floor' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_salt_curing_floor', floorId: 0, kind: 'hall', x: 0, z: 1.125, hx: 5.0625, hz: 1.9375, floorY: 0.625, ceiling: 3 },
        { roomId: 'ground_cart_loading_bay', floorId: 0, kind: 'bay', x: 0, z: -1.875, hx: 2.4375, hz: 1, floorY: 0.625, ceiling: 3 },
        { roomId: 'second_dried_fish_loft', floorId: 1, kind: 'loft', x: 0, z: 1.125, hx: 5.0625, hz: 1.9375, floorY: 3.875, ceiling: 2.625 },
        { roomId: 'second_hoist_receiving_deck', floorId: 1, kind: 'deck', x: 0, z: -1.875, hx: 2.4375, hz: 1, floorY: 3.875, ceiling: 2.625 },
      ],
      connectors: [
        { id: 'curing_to_bay_alt', kind: 'door', from: 'ground_salt_curing_floor', to: 'ground_cart_loading_bay', points: [[0, 0.625, -0.6], [0, 0.625, -1.3]] },
        { id: 'loft_to_deck_alt', kind: 'door', from: 'second_dried_fish_loft', to: 'second_hoist_receiving_deck', points: [[0, 3.875, -0.6], [0, 3.875, -1.3]] },
        { id: 'curing_to_loft_stairs_alt', kind: 'stair', from: 'ground_salt_curing_floor', to: 'second_dried_fish_loft' },
      ],
      targets: [
        { id: 'curing_target', kind: 'room', at: [0, 0.625, 1.125] },
        { id: 'bay_target', kind: 'room', at: [0, 0.625, -1.875] },
        { id: 'loft_target', kind: 'room', at: [0, 3.875, 1.125] },
        { id: 'deck_target', kind: 'room', at: [0, 3.875, -1.875] },
      ],
      parts: [
        { id: 'entry_door_alt', roomId: 'ground_cart_loading_bay' },
        { id: 'finish_trim_alt', roomId: 'ground_salt_curing_floor' },
      ],
    },
    { id: 'cargo_arch', kind: 'door', frame: 'stone_arch', sizeM: [2.2, 2.6, 0.5] },
    { id: 'warehouse_stair', kind: 'stair', widthM: 1, points: [[0, 0, 1.3], [0, 3.25, -1.3]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'warehouse_stair_alt', kind: 'stair', widthM: 1, points: [[0, 0, -1.3], [0, 3.25, 1.3]] },
    { id: 'cargo_arch_alt', kind: 'door', frame: 'stone_arch', sizeM: [2.2, 2.6, 0.5] },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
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
  build,
  buildVisual,
});
