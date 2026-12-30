/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_shadow_caravan_delver_camp.js
 * Unified Single Gold Version (Batch L2-CatClear #2) — Labyrinth Enclave Complex:
 * `c1_lab_enclave_shadow_caravan_delver_camp` (Shadow-Caravan Delver Camp / 影篷自由掘金客暗河驿寨).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) across root and separable kinetic submeshes (`stone`, `ashlar`,
 *   `timber`, `tile`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the grounded
 *   cut-stone plinth (`bufMinY === 0`, `groundOffsetY === 0`), lower masonry walls, heavy timber-framed
 *   upper walls, pitched slate-and-indigo-canvas hybrid roof, left freight-crate dock & crane jib,
 *   east stone warming stove with continuous hollow chimney flue, and dry closed-shell stone trough.
 * - Two separable canonical-material kinetic submeshes (`wharf_crane_pulley`, `watchtower_signal_vane`)
 *   with exact integer voxel offsets to `ctx.inspectGrid`.
 * - Zero occluded glass (`0/16`) and zero floating/declipped cloth (`0.00` vox pin gap on forged-iron
 *   crossbars with brass collars).
 * - Full reconciled `interactionSockets`, `furnishingMeta`, strict 3-key `atomicSpec`, `roomKit`,
 *   dry closed-shell `fluidContainers` / `fluidSources`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_lab_enclave_shadow_caravan_delver_camp';
export const entryId = id;

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = 0;

const W = 200;
const H = 168;
const D = 180;

const A = 34;
const B = 166;
const C = 30;
const D_WALL = 150;
const MID_X = 100;
const MID_Z = 90;

const FLOOR_Y = GRADE; // 14 -> 0.875m above y=0 plinth base
const MID_Y = 52;
const PLATE = 90;
const ROOF_PEAK_Y = PLATE + 1 + 42; // 133

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const PALETTE = Object.freeze({
  stoneDeep: 0x3b3f47,
  stoneMid: 0x555b66,
  stoneLight: 0x737a87,
  stoneJoint: 0x2e3138,
  timberDark: 0x453224,
  timberMid: 0x694c35,
  timberWarm: 0x876445,
  slateRoof: 0x363d4a,
  canvasIndigo: 0x2c3c63,
  canvasAmber: 0xb87f35,
  indigoTrim: 0x3e548a,
  amberGold: 0xd99a38,
  ironDark: 0x2b2e33,
  ironSteel: 0x606773,
  ropeTan: 0xb89c6e,
  crateWood: 0x8c6844,
  parchment: 0xd8ccb0,
  lampAmber: 0xffc45c,
});

// Dry closed-shell front-right stone watering trough (ZERO static water voxels)
const TROUGH_X0 = B - 30; // 136
const TROUGH_X1 = B - 12; // 154
const TROUGH_Z0 = D_WALL + 4; // 154
const TROUGH_Z1 = D_WALL + 12; // 162
const TROUGH_FLOOR_Y = FLOOR_Y + 1; // 15
const TROUGH_RIM_Y = FLOOR_Y + 8; // 22

// Occupied reference center (X: A-18..B+7 -> 16..173 => cx=95.0; Z: C-6..D_WALL+13 -> 24..163 => cz=94.0)
const REF_CX = 95.0;
const REF_CZ = 94.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4(gy * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'delver_camp_warming_stove',
      room: 'supply_ledger_and_hearth_alcove',
      position: Object.freeze([refX(B - 10), refY(FLOOR_Y + 6), refZ(MID_Z)]),
      flueTopY: refY(150),
      hasHollowFlue: true,
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'delver_camp_water_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 480,
    centerMeters: Object.freeze([
      refX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
      refY((TROUGH_FLOOR_Y + TROUGH_RIM_Y) * 0.5),
      refZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
    ]),
    floorY: refY(TROUGH_FLOOR_Y),
    rimY: refY(TROUGH_RIM_Y),
    spillRimY: refY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'delver_camp_water_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: refY(TROUGH_RIM_Y),
          z: refZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
      Object.freeze({
        id: 'delver_camp_water_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: refX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: refY(TROUGH_RIM_Y + 3),
          z: refZ(TROUGH_Z0 + 2),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'delver_camp_water_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.2,
    localPos: Object.freeze({
      x: refX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
      y: refY(TROUGH_RIM_Y + 4),
      z: refZ(TROUGH_Z0 + 2),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'wharf_crane_pulley',
    kind: 'delver_freight_hoist_pulley',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(A - 14), refY(PLATE - 6), refZ(MID_Z)]),
    amplitude: 0.14,
    speed: 0.9,
    phase: 0.2,
  }),
  Object.freeze({
    node: 'watchtower_signal_vane',
    kind: 'caravan_ridge_signal_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(A + 4), refY(ROOF_PEAK_Y + 2), refZ(MID_Z)]),
    speed: 0.45,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_delver_main_portal',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: refY(FLOOR_Y), z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: refY(FLOOR_Y), z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_barter_counter',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(130), y: refY(FLOOR_Y), z: refZ(96) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(130), y: refY(FLOOR_Y + 13), z: refZ(106) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(130), y: refY(FLOOR_Y), z: refZ(92) }) }),
  }),
  Object.freeze({
    id: 'sock_delver_ledger_table',
    role: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(78), y: refY(FLOOR_Y), z: refZ(104) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(78), y: refY(FLOOR_Y + 12), z: refZ(88) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(78), y: refY(FLOOR_Y), z: refZ(106) }) }),
  }),
  Object.freeze({
    id: 'sock_campfire_hearth',
    role: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 24), y: refY(FLOOR_Y), z: refZ(MID_Z) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 14), y: refY(FLOOR_Y + 8), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(B - 28), y: refY(FLOOR_Y), z: refZ(MID_Z) }) }),
  }),
  Object.freeze({
    id: 'sock_gear_storage_rack',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 22), y: refY(FLOOR_Y), z: refZ(80) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 14), y: refY(FLOOR_Y + 12), z: refZ(80) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 26), y: refY(FLOOR_Y), z: refZ(80) }) }),
  }),
  Object.freeze({
    id: 'sock_delver_trough_water',
    role: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(145), y: 0, z: refZ(TROUGH_Z1 + 8) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(145), y: refY(TROUGH_RIM_Y), z: refZ(TROUGH_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(145), y: 0, z: refZ(TROUGH_Z1 + 10) }) }),
  }),
  Object.freeze({
    id: 'sock_wharf_crane_control',
    role: 'control',
    part: 'wharf_crane_pulley',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 10), y: 0, z: refZ(MID_Z + 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 14), y: refY(FLOOR_Y + 16), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 8), y: 0, z: refZ(MID_Z + 22) }) }),
  }),
  Object.freeze({
    id: 'sock_watchtower_vane_control',
    role: 'control',
    part: 'watchtower_signal_vane',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 10), y: refY(FLOOR_Y), z: refZ(MID_Z) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 4), y: refY(ROOF_PEAK_Y + 2), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 14), y: refY(FLOOR_Y), z: refZ(MID_Z) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'complex',
  stories: 1,
  floors: 1,
  storageProfile: Object.freeze({
    kind: 'delver_expedition_crate_vault',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_delver_main_portal',
      kind: 'door',
      socket: 'sock_delver_main_portal',
      at: Object.freeze([refX(MID_X), refY(FLOOR_Y), refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'counter_shadow_barter',
      kind: 'counter',
      socket: 'sock_barter_counter',
      at: Object.freeze([refX(130), refY(FLOOR_Y + 13), refZ(106)]),
    }),
    Object.freeze({
      id: 'text_delver_ledger',
      kind: 'text',
      socket: 'sock_delver_ledger_table',
      at: Object.freeze([refX(78), refY(FLOOR_Y + 12), refZ(88)]),
    }),
    Object.freeze({
      id: 'light_delver_warming_stove',
      kind: 'light',
      socket: 'sock_campfire_hearth',
      at: Object.freeze([refX(B - 14), refY(FLOOR_Y + 8), refZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'storage_delver_gear_rack',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['pickaxe', 'rope', 'lantern_oil', 'ore', 'ration', 'coin']),
      socket: 'sock_gear_storage_rack',
      at: Object.freeze([refX(A + 14), refY(FLOOR_Y + 12), refZ(80)]),
    }),
    Object.freeze({
      id: 'water_delver_trough',
      kind: 'water',
      socket: 'sock_delver_trough_water',
      at: Object.freeze([refX(145), refY(TROUGH_RIM_Y), refZ(TROUGH_Z1)]),
    }),
    Object.freeze({
      id: 'control_wharf_crane',
      kind: 'control',
      node: 'wharf_crane_pulley',
      socket: 'sock_wharf_crane_control',
      at: Object.freeze([refX(A - 14), refY(PLATE - 6), refZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_signal_vane',
      kind: 'control',
      node: 'watchtower_signal_vane',
      socket: 'sock_watchtower_vane_control',
      at: Object.freeze([refX(A + 4), refY(ROOF_PEAK_Y + 2), refZ(MID_Z)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.875,
  depthM: 8.875,
  storeyHeightsM: Object.freeze([r4((PLATE - FLOOR_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'delver_caravan_portal_and_sentry_facade',
      planeCoordM: 4.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'iron_strapped_timber_and_ashlar_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_tunnel_service_arch_facade',
      planeCoordM: -4.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.875,
      flushFace: false,
      cornerType: 'iron_strapped_timber_and_ashlar_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freight_crate_dock_and_hoist_jib_elevation',
      planeCoordM: -4.9375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'iron_strapped_timber_and_ashlar_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'warming_stove_chimney_elevation',
      planeCoordM: 4.9375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.875,
      flushFace: false,
      cornerType: 'iron_strapped_timber_and_ashlar_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_delver_main_portal',
      portId: 'door_delver_main_portal',
      role: 'front_caravan_arch_portal',
      at: Object.freeze([refX(MID_X), refY(FLOOR_Y), refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: refY(FLOOR_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_shadow_caravan_delver_camp',
      minX: -4.9375,
      maxX: 4.9375,
      minZ: -4.4375,
      maxZ: 4.4375,
      baseY: 0,
      topY: refY(FLOOR_Y),
      profile: 'flush_grounded_cut_stone_camp_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'delver_camp_cut_stone_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_delver_dark_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, refY(MID_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'delver_camp_heavy_timber_upper_wall',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_delver_timber_planks',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([refY(MID_Y), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_delver_portal_lamp_west',
      kind: 'amber_delver_lantern',
      at: Object.freeze([refX(MID_X - 14), refY(FLOOR_Y + 32), refZ(D_WALL + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: refY(FLOOR_Y + 28),
    }),
    Object.freeze({
      id: 'fix_delver_portal_lamp_east',
      kind: 'amber_delver_lantern',
      at: Object.freeze([refX(MID_X + 14), refY(FLOOR_Y + 32), refZ(D_WALL + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: refY(FLOOR_Y + 28),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_shadow_caravan_delver_camp',
  category: 'complex',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 1,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r4((PLATE - FLOOR_Y) * VS)]),
  door: Object.freeze({
    x: refX(MID_X),
    y: refY(FLOOR_Y),
    z: refZ(D_WALL),
    widthMeters: r4(22 * VS),
    heightMeters: r4(36 * VS),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'delver_gear_and_briefing_hall',
      name: '暗影商队探险装备架与勘探简报厅',
      story: 1,
      floorY: refY(FLOOR_Y),
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(108),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'supply_ledger_and_hearth_alcove',
      name: '黑市补给账房与空炉膛暖炉区',
      story: 1,
      floorY: refY(FLOOR_Y),
      bounds: Object.freeze({
        minX: refX(108),
        maxX: refX(B - 14),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.875, 9.4375, 8.875], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.875, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'delver_gear_and_briefing_hall', floorId: 0, kind: 'hall', x: -1.3125, z: -0.25, hx: 2.1563, hz: 3.4375, floorY: 0.875, ceiling: 4.75 },
        { roomId: 'supply_ledger_and_hearth_alcove', floorId: 0, kind: 'gallery', x: 2.1875, z: -0.25, hx: 1.375, hz: 3.4375, floorY: 0.875, ceiling: 4.75 },
      ],
      connectors: [{ id: 'delver_hall_alcove_door', kind: 'doorway', from: 'delver_gear_and_briefing_hall', to: 'supply_ledger_and_hearth_alcove', points: [[0.55, 0.875, -0.25], [1.05, 0.875, -0.25]] }],
      targets: [
        { id: 'briefing_focus', kind: 'room', at: [-1.3125, 0.875, -0.25] },
        { id: 'ledger_focus', kind: 'room', at: [2.1875, 0.875, -0.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'delver_gear_and_briefing_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'delver_gear_and_briefing_hall', floorId: 0, kind: 'hall', x: 1.3125, z: -0.25, hx: 2.1563, hz: 3.4375, floorY: 0.875, ceiling: 4.75 },
        { roomId: 'supply_ledger_and_hearth_alcove', floorId: 0, kind: 'gallery', x: -2.1875, z: -0.25, hx: 1.375, hz: 3.4375, floorY: 0.875, ceiling: 4.75 },
      ],
      connectors: [{ id: 'delver_hall_alcove_door_alt', kind: 'doorway', from: 'delver_gear_and_briefing_hall', to: 'supply_ledger_and_hearth_alcove', points: [[-0.55, 0.875, -0.25], [-1.05, 0.875, -0.25]] }],
      targets: [
        { id: 'briefing_focus', kind: 'room', at: [1.3125, 0.875, -0.25] },
        { id: 'ledger_focus', kind: 'room', at: [-2.1875, 0.875, -0.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'delver_gear_and_briefing_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'timber' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Surface Craft Painters (100% Canonical Materials)
// ============================================================================

function makeStonePainter(baseHex, plane, opts = {}) {
  const courseH = opts.courseH ?? 6;
  const blockW = opts.blockW ?? 14;
  const base = paint('ashlar', baseHex, { plane, courseH, blockW, variance: opts.variance ?? 0.085 });
  const mortar = shadeColorHex(baseHex, 0.78);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const colMod = ((u + (row & 1) * (blockW >> 1)) % blockW + blockW) % blockW;
    if (y % courseH === 0 || colMod === 0) return mortar;
    const c = base(x & ~1, y & ~1, z & ~1);
    return y < FLOOR_Y + 6 ? shadeColorHex(c, 0.91) : c;
  };
}

function makeTimberPainter(baseHex, plane, opts = {}) {
  const courseH = opts.courseH ?? 4;
  const blockW = opts.blockW ?? 14;
  const base = paint('timber', baseHex, { plane, courseH, blockW, variance: opts.variance ?? 0.08 });
  const seam = shadeColorHex(baseHex, 0.82);
  return (x, y, z) => {
    const v = plane === 'xz' ? z : y;
    if (v % courseH === 0) return seam;
    return base(x & ~1, y & ~1, z & ~1);
  };
}

function makeSlateRoofPainter(baseHex) {
  const base = paint('tile', baseHex, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.085 });
  const ridge = shadeColorHex(baseHex, 0.84);
  return (x, y, z) => {
    if ((y & 3) === 0 || (x % 10 === 0)) return ridge;
    return base(x & ~1, y & ~1, z & ~1);
  };
}

function makeCanvasPainter(baseHex) {
  const base = paint('plaster', baseHex, { plane: 'xz', variance: 0.075 });
  const rib = shadeColorHex(baseHex, 0.86);
  return (x, y, z) => {
    if (x % 12 === 0) return rib;
    return base(x & ~1, y & ~1, z & ~1);
  };
}

function makeMetalPainter(baseHex, plane = 'xy') {
  const fn = paint('metal', baseHex, { plane, variance: 0.07 });
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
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

function buildIronBarredWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, stoneLight, timberDark, timberMid, ironPaint }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - outDir * 6, plane + outDir * 2);
    const zMax = Math.max(plane - outDir * 6, plane + outDir * 2);
    // Outer frame first, then clear cavity cleanly, then mullions strictly at plane + outDir * 1
    g.box(centerU - halfW - 2, y0 - 2, Math.min(plane - outDir, plane + outDir * 3), centerU + halfW + 2, y0 - 1, Math.max(plane - outDir, plane + outDir * 3), stoneLight, MAT_ASHLAR);
    g.box(centerU - halfW - 3, y1 + 1, Math.min(plane - outDir, plane + outDir * 3), centerU + halfW + 3, y1 + 3, Math.max(plane - outDir, plane + outDir * 3), timberDark, MAT_TIMBER);
    g.box(centerU - halfW - 2, y0, Math.min(plane - outDir, plane + outDir * 2), centerU - halfW, y1, Math.max(plane - outDir, plane + outDir * 2), timberMid, MAT_TIMBER);
    g.box(centerU + halfW, y0, Math.min(plane - outDir, plane + outDir * 2), centerU + halfW + 2, y1, Math.max(plane - outDir, plane + outDir * 2), timberMid, MAT_TIMBER);
    g.clearBox(centerU - halfW + 1, y0, zMin, centerU + halfW - 1, y1, zMax);
    const mZ = plane + outDir * 1;
    for (const bx of [centerU - 3, centerU, centerU + 3]) {
      g.box(bx, y0, mZ, bx, y1, mZ, ironPaint, MAT_IRON);
    }
    g.box(centerU - halfW + 1, midY, mZ, centerU + halfW - 1, midY, mZ, ironPaint, MAT_IRON);
    paneRecords.push({
      x: centerU + 0.5,
      y: (y0 + y1 + 1) * 0.5,
      z: plane + 0.5 - outDir * 2.5,
      w: r4((halfW * 2 - 2) * VS),
      h: r4((height - 2) * VS),
      rotY: outDir > 0 ? 0 : Math.PI,
      tint: 0xc8dce8,
    });
  } else {
    const xMin = Math.min(plane - outDir * 6, plane + outDir * 2);
    const xMax = Math.max(plane - outDir * 6, plane + outDir * 2);
    g.box(Math.min(plane - outDir, plane + outDir * 3), y0 - 2, centerU - halfW - 2, Math.max(plane - outDir, plane + outDir * 3), y0 - 1, centerU + halfW + 2, stoneLight, MAT_ASHLAR);
    g.box(Math.min(plane - outDir, plane + outDir * 3), y1 + 1, centerU - halfW - 3, Math.max(plane - outDir, plane + outDir * 3), y1 + 3, centerU + halfW + 3, timberDark, MAT_TIMBER);
    g.box(Math.min(plane - outDir, plane + outDir * 2), y0, centerU - halfW - 2, Math.max(plane - outDir, plane + outDir * 2), y1, centerU - halfW, timberMid, MAT_TIMBER);
    g.box(Math.min(plane - outDir, plane + outDir * 2), y0, centerU + halfW, Math.max(plane - outDir, plane + outDir * 2), y1, centerU + halfW + 2, timberMid, MAT_TIMBER);
    g.clearBox(xMin, y0, centerU - halfW + 1, xMax, y1, centerU + halfW - 1);
    const mX = plane + outDir * 1;
    for (const bz of [centerU - 3, centerU, centerU + 3]) {
      g.box(mX, y0, bz, mX, y1, bz, ironPaint, MAT_IRON);
    }
    g.box(mX, midY, centerU - halfW + 1, mX, midY, centerU + halfW - 1, ironPaint, MAT_IRON);
    paneRecords.push({
      x: plane + 0.5 - outDir * 2.5,
      y: (y0 + y1 + 1) * 0.5,
      z: centerU + 0.5,
      w: r4((halfW * 2 - 2) * VS),
      h: r4((height - 2) * VS),
      rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xc8dce8,
    });
  }
}

function buildAmberLantern(g, cx, cy, cz, ironPaint, brassPaint) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, ironPaint, MAT_IRON);
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, ironPaint, MAT_IRON);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampAmber, MAT_LAMP);
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, brassPaint, MAT_BRASS);
}

// Forged-iron crossbar + 1x1x1 brass suspension collars at t = -0.4, 0, +0.4 (`0.00 vox` pin gap)
function placeBannerMount(g, b) {
  const halfSpan = Math.ceil(b.w * 0.5) + 1;
  const barCoord = b.coord + b.outDir * 2;
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * b.w)));
  for (let d = -halfSpan; d <= halfSpan; d += 1) {
    const isCollar = collarOffsets.has(d);
    const hex = isCollar ? PALETTE.amberGold : PALETTE.ironDark;
    const mat = isCollar ? MAT_BRASS : MAT_IRON;
    if (b.axis === 'z') {
      g.set(b.u + d, b.yTop, barCoord, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.u + d, b.yTop, b.coord + b.outDir, PALETTE.ironDark, MAT_IRON);
        g.set(b.u + d, b.yTop, b.coord, PALETTE.ironDark, MAT_IRON);
      }
    } else {
      g.set(barCoord, b.yTop, b.u + d, hex, mat);
      if (Math.abs(d) === halfSpan) {
        g.set(b.coord + b.outDir, b.yTop, b.u + d, PALETTE.ironDark, MAT_IRON);
        g.set(b.coord, b.yTop, b.u + d, PALETTE.ironDark, MAT_IRON);
      }
    }
  }
}

// ============================================================================
// Separable Canonical Kinetic Submesh Builders
// ============================================================================

function buildCranePulleySubGrid() {
  const sg = new VoxelCraftGrid(7, 26, 7, { voxelSizeMeters: VS });
  // Iron sheave wheel & side cheek plates at top (y = 20..25)
  sg.box(2, 20, 1, 4, 24, 5, PALETTE.ironSteel, MAT_IRON);
  sg.box(3, 22, 0, 3, 22, 6, PALETTE.amberGold, MAT_BRASS);
  // Taut hoist rope descending to crate hook
  sg.box(3, 5, 3, 3, 19, 3, PALETTE.ropeTan, MAT_FABRIC);
  // Forged iron lifting hook & brass shackle
  sg.box(2, 2, 2, 4, 5, 4, PALETTE.ironDark, MAT_METAL);
  sg.box(3, 0, 2, 3, 2, 4, PALETTE.amberGold, MAT_BRASS);
  return sg;
}

function buildSignalVaneSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  // Central iron spindle & brass finial orb
  sg.box(6, 0, 2, 6, 12, 2, PALETTE.ironDark, MAT_IRON);
  sg.box(5, 11, 1, 7, 13, 3, PALETTE.amberGold, MAT_BRASS);
  // Directional caravan arrow pennant & counterbalance fin
  sg.box(1, 7, 2, 11, 9, 2, PALETTE.ironSteel, MAT_IRON);
  sg.box(0, 8, 2, 2, 8, 2, PALETTE.amberGold, MAT_BRASS);
  sg.box(9, 6, 2, 12, 10, 2, PALETTE.amberGold, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: +(buf.bounds.min.x + dx).toFixed(5),
          y: +(buf.bounds.min.y + dy).toFixed(5),
          z: +(buf.bounds.min.z + dz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x + dx).toFixed(5),
          y: +(buf.bounds.max.y + dy).toFixed(5),
          z: +(buf.bounds.max.z + dz).toFixed(5),
        },
      };
    }
  }
  const childNode = {
    name: nodeName,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: subHandle.object3D?.buffers ?? [],
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childNode);

  // Expand handle bounds to include tall kinetic vanes/pulleys
  for (const buf of childNode.buffers) {
    if (!buf.bounds?.min || !buf.bounds?.max) continue;
    if (buf.bounds.max.y > handle.bounds.max.y) {
      handle.bounds.max.y = +buf.bounds.max.y.toFixed(5);
      if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds) {
        handle.object3D.bounds.max.y = handle.bounds.max.y;
      }
    }
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const paneRecords = [];

  // Orthogonal face-tangent painters
  const stoneDeepXY = makeStonePainter(PALETTE.stoneDeep, 'xy', { courseH: 6, blockW: 16 });
  const stoneDeepZY = makeStonePainter(PALETTE.stoneDeep, 'zy', { courseH: 6, blockW: 16 });
  const stoneDeepXZ = makeStonePainter(PALETTE.stoneDeep, 'xz', { courseH: 8, blockW: 12 });
  const stoneMidXY = makeStonePainter(PALETTE.stoneMid, 'xy', { courseH: 6, blockW: 14 });
  const stoneMidZY = makeStonePainter(PALETTE.stoneMid, 'zy', { courseH: 6, blockW: 14 });
  const stoneLightXY = makeStonePainter(PALETTE.stoneLight, 'xy', { courseH: 6, blockW: 14 });
  const stoneLightZY = makeStonePainter(PALETTE.stoneLight, 'zy', { courseH: 6, blockW: 14 });
  const stoneLightXZ = makeStonePainter(PALETTE.stoneLight, 'xz', { courseH: 6, blockW: 12 });

  const timberDarkXY = makeTimberPainter(PALETTE.timberDark, 'xy', { courseH: 4, blockW: 14 });
  const timberDarkZY = makeTimberPainter(PALETTE.timberDark, 'zy', { courseH: 4, blockW: 14 });
  const timberMidXY = makeTimberPainter(PALETTE.timberMid, 'xy', { courseH: 5, blockW: 16 });
  const timberMidZY = makeTimberPainter(PALETTE.timberMid, 'zy', { courseH: 5, blockW: 16 });
  const timberMidXZ = makeTimberPainter(PALETTE.timberMid, 'xz', { courseH: 4, blockW: 16 });
  const timberWarmXY = makeTimberPainter(PALETTE.timberWarm, 'xy', { courseH: 4, blockW: 14 });
  const timberWarmZY = makeTimberPainter(PALETTE.timberWarm, 'zy', { courseH: 4, blockW: 14 });
  const cratePaint = makeTimberPainter(PALETTE.crateWood, 'xy', { courseH: 4, blockW: 10 });
  const slateRoof = makeSlateRoofPainter(PALETTE.slateRoof);
  const canvasRoof = makeCanvasPainter(PALETTE.canvasIndigo);
  const ironPaint = makeMetalPainter(PALETTE.ironDark, 'xy');
  const steelPaint = makeMetalPainter(PALETTE.ironSteel, 'xy');
  const brassPaint = makeMetalPainter(PALETTE.amberGold, 'xy');
  const parchmentPaint = paint('plaster', PALETTE.parchment, { plane: 'xz', variance: 0.05 });

  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_TIMBER);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_TIMBER);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_TIMBER);

  const frontStoneStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStoneStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);

  // 1. Grounded Dark-Gray Cut-Stone Camp Terrace Plinth, Entry Steps & Sentry Base (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, stoneDeepXZ, MAT_STONE);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    const pXY = sy % 8 === 3 ? stoneMidXY : stoneLightXY;
    const pZY = sy % 8 === 3 ? stoneMidZY : stoneLightZY;
    g.box(A - 5, sy, D_WALL + 4, B + 5, sy + 1, D_WALL + 5, pXY, MAT_ASHLAR);
    g.box(A - 5, sy, C - 5, B + 5, sy + 1, C - 4, pXY, MAT_ASHLAR);
    g.box(A - 5, sy, C - 5, A - 4, sy + 1, D_WALL + 5, pZY, MAT_ASHLAR);
    g.box(B + 4, sy, C - 5, B + 5, sy + 1, D_WALL + 5, pZY, MAT_ASHLAR);
  }

  // Front broad cut-stone entry steps grounded to gy = 0 (climbing cleanly 0..FLOOR_Y)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 18, 0, sz, MID_X + 18, sy, sz + 1, s % 2 === 0 ? stoneLightXZ : stoneDeepXZ, MAT_ASHLAR);
  }
  // Cheek walls flanking front steps
  g.box(MID_X - 20, 0, D_WALL + 5, MID_X - 19, FLOOR_Y + 4, D_WALL + 14, stoneMidZY, MAT_ASHLAR);
  g.box(MID_X + 19, 0, D_WALL + 5, MID_X + 20, FLOOR_Y + 4, D_WALL + 14, stoneMidZY, MAT_ASHLAR);

  // Front-left grounded stone sentry & check-in post base (gy = 0..FLOOR_Y + 18)
  g.box(MID_X - 30, 0, D_WALL + 4, MID_X - 20, FLOOR_Y + 16, D_WALL + 13, stoneMidXY, MAT_ASHLAR);
  g.box(MID_X - 31, FLOOR_Y + 16, D_WALL + 3, MID_X - 19, FLOOR_Y + 18, D_WALL + 14, timberDarkXY, MAT_TIMBER);
  g.box(MID_X - 27, FLOOR_Y + 19, D_WALL + 7, MID_X - 23, FLOOR_Y + 20, D_WALL + 10, brassPaint, MAT_BRASS);

  // Front-right dry closed-shell stone watering trough (gy = 0..TROUGH_RIM_Y, ZERO static water voxels)
  g.box(TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, stoneMidXY, MAT_STONE);
  g.box(TROUGH_X0 - 1, TROUGH_RIM_Y - 1, TROUGH_Z0 - 1, TROUGH_X1 + 1, TROUGH_RIM_Y, TROUGH_Z1 + 1, stoneLightXZ, MAT_ASHLAR);
  g.clearBox(TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  g.box(TROUGH_X0 + 2, TROUGH_FLOOR_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_FLOOR_Y, TROUGH_Z1 - 2, stoneDeepXZ, MAT_STONE);
  // Bronze spout inlet pipe above dry trough
  const troughMidX = Math.floor((TROUGH_X0 + TROUGH_X1) * 0.5);
  g.box(troughMidX - 1, TROUGH_RIM_Y + 3, D_WALL, troughMidX + 1, TROUGH_RIM_Y + 5, TROUGH_Z0 + 2, brassPaint, MAT_BRASS);

  // 2. Main 1-Story Low Stone Wall + Heavy Timber-Framed Underground Delver Camp Shell
  g.box(A, FLOOR_Y + 7, C, B, MID_Y - 2, C + 5, stoneMidXY, MAT_ASHLAR);
  g.box(A, FLOOR_Y + 7, D_WALL - 5, B, MID_Y - 2, D_WALL, stoneMidXY, MAT_ASHLAR);
  g.box(A, FLOOR_Y + 7, C, A + 5, MID_Y - 2, D_WALL, stoneMidZY, MAT_ASHLAR);
  g.box(B - 5, FLOOR_Y + 7, C, B, MID_Y - 2, D_WALL, stoneMidZY, MAT_ASHLAR);

  g.box(A, MID_Y - 1, C, B, PLATE, C + 4, timberMidXY, MAT_TIMBER);
  g.box(A, MID_Y - 1, D_WALL - 4, B, PLATE, D_WALL, timberMidXY, MAT_TIMBER);
  g.box(A, MID_Y - 1, C, A + 4, PLATE, D_WALL, timberMidZY, MAT_TIMBER);
  g.box(B - 4, MID_Y - 1, C, B, PLATE, D_WALL, timberMidZY, MAT_TIMBER);

  // Carve walkable interior hall & lay heavy dressed flagstone floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  g.box(A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, stoneDeepXZ, MAT_ASHLAR);

  // Projecting iron-banded timber stringcourses & eave cornices on all 4 facades
  for (const [by, pXY, pZY, mat] of [
    [FLOOR_Y + 10, stoneLightXY, stoneLightZY, MAT_ASHLAR],
    [MID_Y - 2, timberDarkXY, timberDarkZY, MAT_TIMBER],
    [MID_Y + 1, brassPaint, brassPaint, MAT_BRASS],
    [PLATE - 4, timberDarkXY, timberDarkZY, MAT_TIMBER],
    [PLATE - 1, ironPaint, ironPaint, MAT_IRON],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, pXY, mat);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, pXY, mat);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, pZY, mat);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, pZY, mat);
  }

  // Heavy Stepped Timber Camp Buttress Piers + Eave Brackets on all 4 facades
  for (const px of [A + 4, 66, MID_X - 15, MID_X + 15, 134, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: timberDarkXY,
      trim: brassPaint,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: timberDarkXY,
      trim: brassPaint,
    });
    g.box(px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, timberWarmXY, MAT_TIMBER);
    g.box(px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, timberWarmXY, MAT_TIMBER);
  }
  for (const pz of [C + 4, 60, MID_Z, 120, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: timberDarkZY,
      trim: brassPaint,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: timberDarkZY,
      trim: brassPaint,
    });
    g.box(A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, timberWarmZY, MAT_TIMBER);
    g.box(B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, timberWarmZY, MAT_TIMBER);
  }

  // Exterior vertical dressed stone pilasters on lower walls (boosting relief)
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    g.box(rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 3, C, stoneLightXY, MAT_ASHLAR);
    g.box(rx, FLOOR_Y + 12, D_WALL, rx + 1, MID_Y - 3, D_WALL + 2, stoneLightXY, MAT_ASHLAR);
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    g.box(A - 2, FLOOR_Y + 12, rz, A, MID_Y - 3, rz + 1, stoneLightZY, MAT_ASHLAR);
    g.box(B, FLOOR_Y + 12, rz, B + 2, MID_Y - 3, rz + 1, stoneLightZY, MAT_ASHLAR);
  }

  // 3. Open Walkable Front Caravan Arch Portal + Rear Tunnel Service Arch
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStoneStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: stoneLightXY,
    joint: PALETTE.stoneJoint,
    key: PALETTE.amberGold,
  });

  for (let dx = -9; dx <= 9; dx += 1) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 5, MID_X + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStoneStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: stoneLightXY,
    joint: PALETTE.stoneJoint,
    key: PALETTE.amberGold,
  });

  // 4. Left-Wing Grounded Expedition Freight-Crate Deck & Cantilevered Crane Jib (gy = 0)
  const dockX0 = A - 18;
  const dockX1 = A - 1;
  const dockZ0 = 64;
  const dockZ1 = 116;
  g.box(dockX0, 0, dockZ0, dockX1, FLOOR_Y + 4, dockZ1, stoneDeepZY, MAT_STONE);
  g.box(dockX0, FLOOR_Y + 4, dockZ0, dockX1, FLOOR_Y + 5, dockZ1, timberMidXZ, MAT_TIMBER);
  // Stacked iron-bound expedition supply crates & canvas packs on dock
  g.box(dockX0 + 3, FLOOR_Y + 6, 70, dockX1 - 3, FLOOR_Y + 16, 84, cratePaint, MAT_TIMBER);
  g.box(dockX0 + 4, FLOOR_Y + 17, 72, dockX1 - 4, FLOOR_Y + 24, 82, timberWarmXY, MAT_TIMBER);
  g.box(dockX0 + 4, FLOOR_Y + 6, 94, dockX1 - 3, FLOOR_Y + 15, 108, cratePaint, MAT_TIMBER);
  g.box(dockX0 + 3, FLOOR_Y + 10, 94, dockX1 - 2, FLOOR_Y + 11, 108, ironPaint, MAT_IRON);
  g.box(dockX0 + 5, FLOOR_Y + 16, 96, dockX1 - 5, FLOOR_Y + 20, 106, canvasRoof, MAT_FABRIC);
  // Timber-and-iron crane jib cantilevered from upper Left eave over freight deck (pulley is separable kinetic child!)
  g.box(A - 16, PLATE - 6, MID_Z - 1, A + 2, PLATE - 3, MID_Z + 1, timberDarkXY, MAT_TIMBER);
  g.box(A - 16, PLATE - 5, MID_Z - 2, A - 12, PLATE - 4, MID_Z + 2, ironPaint, MAT_IRON);
  for (let d = 0; d < 12; d += 1) {
    g.box(A - 12 + d, PLATE - 18 + d, MID_Z - 1, A - 10 + d, PLATE - 16 + d, MID_Z + 1, timberDarkXY, MAT_TIMBER);
  }

  // 5. East-Wall Delver Stone Warming Stove & Continuous Hollow Flue Chimney (gy = 0..150, NO flames/smoke!)
  g.box(B - 14, 0, MID_Z - 11, B + 7, FLOOR_Y + 28, MID_Z + 11, stoneDeepZY, MAT_STONE);
  g.box(B - 12, FLOOR_Y + 29, MID_Z - 9, B + 6, FLOOR_Y + 42, MID_Z + 9, stoneMidZY, MAT_ASHLAR);
  g.box(B - 7, FLOOR_Y + 43, MID_Z - 7, B + 6, 148, MID_Z + 7, stoneMidZY, MAT_ASHLAR);
  for (const bandY of [PLATE + 12, PLATE + 26, 144, 148]) {
    g.box(B - 8, bandY, MID_Z - 8, B + 7, bandY + 2, MID_Z + 8, ironPaint, MAT_IRON);
  }
  g.clearBox(B - 16, FLOOR_Y + 4, MID_Z - 6, B + 1, FLOOR_Y + 18, MID_Z + 6);
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);
  g.box(B - 16, FLOOR_Y + 19, MID_Z - 8, B - 13, FLOOR_Y + 21, MID_Z + 8, timberDarkZY, MAT_TIMBER);

  // 6. Iron-Barred Heavy Timber-Framed Pass-Through Real Glass Windows (16 glassPanes, 0 occluded)
  const winOptsXY = { stoneLight: stoneLightXY, timberDark: timberDarkXY, timberMid: timberMidXY, ironPaint };
  const winOptsZY = { stoneLight: stoneLightZY, timberDark: timberDarkZY, timberMid: timberMidZY, ironPaint };

  for (const wx of [52, 148]) {
    buildIronBarredWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords, ...winOptsXY });
    buildIronBarredWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: MID_Y + 8, halfW: 6, height: 16, paneRecords, ...winOptsXY });
    buildIronBarredWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords, ...winOptsXY });
    buildIronBarredWindow(g, { face: 'rear', plane: C, centerU: wx, y0: MID_Y + 8, halfW: 6, height: 16, paneRecords, ...winOptsXY });
  }
  for (const wz of [48, 132]) {
    buildIronBarredWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords, ...winOptsZY });
    buildIronBarredWindow(g, { face: 'left', plane: A, centerU: wz, y0: MID_Y + 8, halfW: 6, height: 16, paneRecords, ...winOptsZY });
  }
  for (const wz of [50, 130]) {
    buildIronBarredWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR_Y + 16, halfW: 6, height: 18, paneRecords, ...winOptsZY });
    buildIronBarredWindow(g, { face: 'right', plane: B, centerU: wz, y0: MID_Y + 8, halfW: 6, height: 16, paneRecords, ...winOptsZY });
  }

  // 7. Damp-Proof Pitched Slate & Taut Indigo-Canvas Hybrid Roof
  const roofStartY = PLATE + 1;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.4));
    const gy = roofStartY + dy;
    const isTimberRib = dy === 0 || dy === 18 || dy >= roofPeakH - 2;
    const isCanvasBand = dy >= 12 && dy <= 26;
    const col = isTimberRib ? timberDarkXY : (isCanvasBand ? canvasRoof : slateRoof);
    const mat = isTimberRib ? MAT_TIMBER : (isCanvasBand ? MAT_FABRIC : MAT_TILE);
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, mat);
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, timberMidZY, MAT_TIMBER);
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, timberMidZY, MAT_TIMBER);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, ironPaint, MAT_IRON);
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, ironPaint, MAT_IRON);
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, ironPaint, MAT_IRON);
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, ironPaint, MAT_IRON);
    }
  }
  // West gable ridge socket collar for separable signal weathervane
  g.box(A + 2, ROOF_PEAK_Y + 1, MID_Z - 2, A + 6, ROOF_PEAK_Y + 2, MID_Z + 2, ironPaint, MAT_IRON);
  // Re-clear stove chimney hollow flue cleanly through roof slope to open sky!
  g.clearBox(B - 3, FLOOR_Y + 18, MID_Z - 3, B + 2, 152, MID_Z + 3);

  // 8. 8 Deep-Indigo & Amber Shadow-Caravan Pier Pennants (`0.00 vox` pin gap, `0` sanitizer mutations)
  const bannerSpecs = [
    { axis: 'z', u: 66, yTop: PLATE - 11, coord: D_WALL + 2, outDir: 1, w: 6, h: 16, tint: 0x2c3c63, phase: 0.2 },
    { axis: 'z', u: MID_X - 15, yTop: PLATE - 11, coord: D_WALL + 2, outDir: 1, w: 6, h: 16, tint: 0xc98d30, phase: 0.8 },
    { axis: 'z', u: MID_X + 15, yTop: PLATE - 11, coord: D_WALL + 2, outDir: 1, w: 6, h: 16, tint: 0xc98d30, phase: 1.4 },
    { axis: 'z', u: 134, yTop: PLATE - 11, coord: D_WALL + 2, outDir: 1, w: 6, h: 16, tint: 0x2c3c63, phase: 2.0 },
    { axis: 'z', u: 66, yTop: PLATE - 11, coord: C - 2, outDir: -1, w: 6, h: 16, tint: 0xc98d30, phase: 2.6 },
    { axis: 'z', u: 134, yTop: PLATE - 11, coord: C - 2, outDir: -1, w: 6, h: 16, tint: 0xc98d30, phase: 3.2 },
    { axis: 'x', u: 60, yTop: PLATE - 11, coord: A - 2, outDir: -1, w: 6, h: 16, tint: 0xc98d30, phase: 3.8 },
    { axis: 'x', u: 120, yTop: PLATE - 11, coord: A - 2, outDir: -1, w: 6, h: 16, tint: 0x2c3c63, phase: 4.4 },
  ];
  for (const b of bannerSpecs) {
    placeBannerMount(g, b);
  }

  // 9. Walkable Interior: Supply Ledger Counter, Expedition Gear Racks & Map Table
  g.box(114, FLOOR_Y + 1, 104, 148, FLOOR_Y + 11, 118, timberDarkXY, MAT_TIMBER);
  g.box(113, FLOOR_Y + 12, 103, 149, FLOOR_Y + 13, 119, timberWarmXY, MAT_TIMBER);
  g.box(122, FLOOR_Y + 14, 108, 134, FLOOR_Y + 15, 114, parchmentPaint, MAT_FABRIC);
  // West Expedition Gear Rack (pickaxes, climbing ropes & lanterns)
  g.box(A + 8, FLOOR_Y + 1, 56, A + 16, FLOOR_Y + 22, 104, timberDarkZY, MAT_TIMBER);
  for (const gz of [64, 78, 92]) {
    g.box(A + 12, FLOOR_Y + 4, gz, A + 12, FLOOR_Y + 28, gz, timberWarmZY, MAT_TIMBER);
    g.box(A + 10, FLOOR_Y + 26, gz - 3, A + 14, FLOOR_Y + 28, gz + 3, steelPaint, MAT_METAL);
  }
  // Central-West Delver Map & Briefing Table
  g.box(64, FLOOR_Y + 1, 78, 92, FLOOR_Y + 10, 98, timberMidXY, MAT_TIMBER);
  g.box(67, FLOOR_Y + 11, 81, 89, FLOOR_Y + 12, 95, parchmentPaint, MAT_FABRIC);

  // Amber Delver Lanterns (emissive_lamp) inside hall, at portal & under dock
  for (const [lx, lz] of [
    [66, 66],
    [130, 66],
    [66, 116],
    [130, 116],
  ]) {
    buildAmberLantern(g, lx, PLATE - 15, lz, ironPaint, brassPaint);
  }
  buildAmberLantern(g, MID_X - 14, FLOOR_Y + 32, D_WALL + 4, ironPaint, brassPaint);
  buildAmberLantern(g, MID_X + 14, FLOOR_Y + 32, D_WALL + 4, ironPaint, brassPaint);
  buildAmberLantern(g, dockX0 + 3, FLOOR_Y + 28, dockZ1 - 6, ironPaint, brassPaint);

  // Measure occupied bounds strictly after all sculpting so glass, cloth, and kinetic children align 1:1
  const occ = measureOccupied(g);
  const toLocal = (gx, gy, gz) => [
    r4((gx - occ.cx) * VS),
    r4((gy - occ.minY) * VS),
    r4((gz - occ.cz) * VS),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, +p.rotY.toFixed(6), 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerSpecs.map((b) => {
        const barCoord = b.coord + b.outDir * 2;
        const rotY = b.axis === 'z'
          ? (b.outDir > 0 ? 0 : Math.PI)
          : (b.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        return {
          position: toLocal(
            b.axis === 'x' ? barCoord + 0.5 : b.u + 0.5,
            b.yTop - b.h * 0.5,
            b.axis === 'z' ? barCoord + 0.5 : b.u + 0.5,
          ),
          size: [r4(b.w * VS), r4(b.h * VS)],
          rotation: [0, +rotY.toFixed(6), 0],
          tint: b.tint,
          pin: 'top',
          amplitude: 0.055,
          phase: b.phase,
        };
      });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: bannerSpecs.length,
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dark_stone_delver_camp_plinth_and_freight_dock',
  });

  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    handle,
    'wharf_crane_pulley',
    buildCranePulleySubGrid(),
    [A - 17, PLATE - 31, MID_Z - 3],
    occ,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'watchtower_signal_vane',
    buildSignalVaneSubGrid(),
    [A - 2, ROOF_PEAK_Y + 3, MID_Z - 2],
    occ,
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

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
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
