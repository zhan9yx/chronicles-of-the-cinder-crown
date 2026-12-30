/**
 * @file src/content/packs/buildings_rural/la27_copperanvil_kiln.js
 * Unified Single Gold Version (Batch L2-Arch #27) — Copperanvil Foothill Charcoal Kiln Stonehouse:
 * `c1_rural_copperanvil_kiln_t_stonehouse` (铜砧山麓炭窑T型石砌工舍 / Copperanvil Foothill Charcoal Kiln T-Junction Stonehouse).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent Copperanvil ashlar, kiln-brick, seasoned timber, and slate-tile
 *   surface craft (`plane: 'xy'|'zy'|'xz'`): heavy basalt-and-cobble foothill terrace plinth
 *   (`minY = 0`), T-junction 2-story heavy-ashlar workshop crossbar with steep copper-crested
 *   slate gable roof, projecting south stone-arched beehive charcoal kiln reinforced with forged
 *   iron & burnished copper compression hoops and a TRUE hollow unobstructed vertical chimney flue
 *   (zero baked fire/smoke voxels), deep-recessed stone mullion windows (`0` occluded glass),
 *   hardwood charcoal log racks, malachite & copper-ore baskets, forged-iron wall lanterns,
 *   copper downspouts, and walkable 2-story interior with anvil, workbench & east timber stairs.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes bound in `object3D`, `kineticParts`,
 *   and `atomicSpec`:
 *     1. `copperanvil_kiln_damper` (`mode: 'actuator', travel: 'rotate', axis: [1, 0, 0]`) perched
 *        atop the open kiln chimney crown.
 *     2. `copperanvil_swing_sign` (`mode: 'oscillate', axis: [0, 0, 1]`) hanging from a static
 *        forged-iron scroll bracket on the south-east workshop corner.
 * - Zero floating/shifted cloth (`0.00 vox` pin gap): leather forge-apron on iron yard rack +
 *   2 Copperanvil guild banners mounted on iron crossbars with brass collars (`t = -0.4, 0, +0.4`).
 * - Reconciled 4-socket / 5-port contract (`r18`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_rural_copperanvil_kiln_t_stonehouse';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 220; // 13.75m
const DIM_Y = 160; // 10.0m
const DIM_Z = 188; // 11.75m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const DAMPER_NODE = 'copperanvil_kiln_damper';
const SIGN_NODE = 'copperanvil_swing_sign';

export const facadePlan = Object.freeze({
  a: 20,
  b: 200,
  c: 20,
  d: 172,
  mid: 110,
  grade: 10,
  plate: 94,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const LOFT_Y = 58; // 3.625m
const PLATE_Y = facadePlan.plate; // 94 -> 5.875m
const KILN_CX = 110;
const KILN_CZ = 144;
const CHIMNEY_TOP_Y = 146; // 9.125m (damper hood rises to 153 -> 9.5625m, matching 9.5m baseline)

const WX0 = facadePlan.a; // 20
const WX1 = facadePlan.b; // 200
const WZ0 = facadePlan.c; // 20
const WZ1 = 104;
const DOOR_CX = 48;
const SIGN_X = 186;
const SIGN_Z = WZ1 + 8;

const NOMINAL_CX = 110;
const NOMINAL_CZ = 94;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VOXEL_SIZE);
const toNomY = (gy) => r4(gy * VOXEL_SIZE);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VOXEL_SIZE);

export const fluidContainers = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((LOFT_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - LOFT_Y) * VOXEL_SIZE),
  ]),
  doorClearanceMeters: Object.freeze({
    width: r3(24 * VOXEL_SIZE),
    height: r3(38 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_stonehouse_workshop',
      name: '铜砧石砌工舍底层工坊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 194, y0: 11, y1: 55, z0: 26, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'kiln_charging_vestibule',
      name: '炭窑装料衔接廊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 144, y0: 11, y1: 55, z0: 99, z1: 124 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_timber_charcoal_loft',
      name: '二层木构木炭储料阁楼',
      floor: 2,
      floorYMeters: r3(LOFT_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 194, y0: 59, y1: 93, z0: 26, z1: 98 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'workshop_east_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 174, x1: 192, y0: FLOOR1_Y + 1, y1: LOFT_Y, z0: 32, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'workshop_south_west_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 60, y0: 11, y1: 48, z0: 98, z1: 108 }),
    }),
    Object.freeze({
      id: 'kiln_south_stoke_mouth',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(28 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 122, y0: 11, y1: 38, z0: 162, z1: 174 }),
    }),
    Object.freeze({
      id: 'workshop_rear_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 97, x1: 123, y0: 11, y1: 48, z0: 16, z1: 26 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'beehive_charcoal_kiln_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 94, x1: 126, y0: 11, y1: 44, z0: 128, z1: 160 }),
      boundsVoxels: Object.freeze({ x0: 107, x1: 113, y0: 22, y1: CHIMNEY_TOP_Y, z0: 141, z1: 147 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

const DAMPER_PIVOT = Object.freeze([toNomX(KILN_CX), toNomY(CHIMNEY_TOP_Y + 1), toNomZ(KILN_CZ)]);
const SIGN_PIVOT = Object.freeze([toNomX(SIGN_X), toNomY(51), toNomZ(SIGN_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DAMPER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: DAMPER_PIVOT,
    amplitude: 0.35,
    speed: 0.35,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_entrance',
    role: 'workshop_main_entrance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(WZ1 + 14) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(WZ1) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(WZ1 - 12) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_kiln_damper',
    role: 'kiln_chimney_damper_control',
    part: DAMPER_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(KILN_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(180) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(KILN_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(173) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(KILN_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(184) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_swing_sign',
    role: 'copperanvil_sign_bracket',
    part: SIGN_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(WZ1 + 16) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(42), z: toNomZ(SIGN_Z) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(WZ1 + 20) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_kiln_workshop',
    role: 'rural_kiln_workshop_hall',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(128), y: toNomY(FLOOR1_Y + 1), z: toNomZ(66) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(140), y: toNomY(FLOOR1_Y + 1), z: toNomZ(58) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(124), y: toNomY(FLOOR1_Y + 1), z: toNomZ(70) }),
      facingRad: Math.PI,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_kiln_damper',
      kind: 'control',
      node: DAMPER_NODE,
      socket: 'sock_kiln_damper',
      at: DAMPER_PIVOT,
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_swing_sign',
      at: Object.freeze([SIGN_PIVOT[0], toNomY(44), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'door_stonehouse_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(FLOOR1_Y + 1), toNomZ(WZ1)]),
    }),
    Object.freeze({
      id: 'station_kiln_workshop',
      kind: 'station',
      domain: 'smithing_kiln',
      socket: 'sock_kiln_workshop',
      at: Object.freeze([toNomX(140), toNomY(FLOOR1_Y + 1), toNomZ(58)]),
    }),
    Object.freeze({
      id: 'text_copperanvil_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(52), toNomZ(WZ1 + 4)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.5,
  depthM: 11.5,
  storeyHeightsM: Object.freeze([2.875, 2.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'beehive_charcoal_kiln_wing_and_workshop_yard_facade',
      planeCoordM: 5.75,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.5,
      flushFace: false,
      cornerType: 'heavy_ashlar_quoins_and_battered_kiln_buttresses',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'workshop_delivery_arch_and_stone_mullion_facade',
      planeCoordM: -5.75,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.5,
      flushFace: false,
      cornerType: 'heavy_ashlar_quoins_and_copper_belt_course',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_slate_gable_and_hardwood_log_rack_return',
      planeCoordM: -6.75,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'heavy_ashlar_gable_and_copper_downspout',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_slate_gable_and_copper_anvil_sign_return',
      planeCoordM: 6.75,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'heavy_ashlar_gable_and_copper_downspout',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_stonehouse_main',
      role: 'southwest_workshop_arched_entry',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(FLOOR1_Y + 1), toNomZ(WZ1)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.375,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_copperanvil_kiln_stonehouse',
      minX: -6.75,
      maxX: 6.75,
      minZ: -5.75,
      maxZ: 5.75,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_foothill_basalt_and_cobble_workyard_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'kiln_heavy_ashlar_workshop_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 5.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'kiln_beehive_brick_dome_and_stack',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_kiln_brick',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.625, 9.125]),
      faces: Object.freeze(['front', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_copperanvil_swing_sign',
      kind: 'hanging_workshop_sign',
      at: SIGN_PIVOT,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_copperanvil_kiln_damper',
      kind: 'chimney_smoke_damper',
      at: DAMPER_PIVOT,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'copperanvil_kiln_t_stonehouse',
  name: '铜砧山麓炭窑T型石砌工舍',
  nameZh: '铜砧山麓炭窑T型石砌工舍',
  nameEn: 'Copperanvil Foothill Charcoal Kiln T-Junction Stonehouse',
  lore: '铜砧山麓重型条石砌筑的T型炭窑工舍，南翼砖石蜂窝炭窑外箍铁铜环带并直通中空高耸石烟囱与可动铜风门，正翼木石工坊覆板岩人字坡顶，嵌深凹石窗棂与包铁硬木门，院侧堆放硬木炭材与铜矿石筐。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  floors: 2,
  footprintW: r3(216 * VOXEL_SIZE),
  footprintD: r3(184 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(153 * VOXEL_SIZE),
  roofStyle: 't_junction_slate_gable_and_beehive_kiln',
  massingTopology: 'T_junction_stonehouse_with_beehive_kiln',
  signatureFeature: 'stone_beehive_charcoal_kiln_and_hollow_flue',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
  tags: Object.freeze(['rural', 'copperanvil', 'kiln', 'charcoal', 'stonehouse', 'T_junction']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.5, 9.5625, 11.5], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [2.5, 0.625, -2], yaw: 0, sizeM: [1.0, 3.0, 3.5], options: ['kiln_loft_stair'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'main_stonehouse_workshop', floorId: 0, kind: 'hall', x: 0, z: -2, hx: 5.25, hz: 2.25, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'kiln_charging_vestibule', floorId: 0, kind: 'hall', x: 0, z: 1.125, hx: 2.125, hz: 0.7813, floorY: 0.625, ceiling: 2.875 },
        { roomId: 'upper_timber_charcoal_loft', floorId: 1, kind: 'storage', x: 0, z: -2, hx: 5.25, hz: 2.25, floorY: 3.625, ceiling: 2.25 },
      ],
      connectors: [
        { id: 'workshop_to_vestibule', kind: 'archway', from: 'main_stonehouse_workshop', to: 'kiln_charging_vestibule', points: [[0, 0.625, 0.25], [0, 0.625, 0.75]] },
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'main_stonehouse_workshop', to: 'upper_timber_charcoal_loft' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [0, 0.625, -2] },
        { id: 'vestibule_focus', kind: 'room', at: [0, 0.625, 1.125] },
        { id: 'loft_focus', kind: 'room', at: [0, 3.625, -2] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'main_stonehouse_workshop' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'kiln_loft_stair', kind: 'stair', widthM: 0.875, points: [[0, 0, 1.125], [0, 3.0, -1.125]] },
  ],
};

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const cells = g.cells;
  const sy = g._strideY;
  const sz = g._strideZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_ASHLAR);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, color, typeof key === 'string' ? key : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function addForgeLantern(g, cx, topY, cz, copper, iron, glow) {
  clampBox(g, cx, topY - 1, cz, cx, topY + 1, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 3, cz - 2, cx + 2, topY - 2, cz + 2, copper, MAT_BRASS);
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 7, cz + dz, cx + dx, topY - 4, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, iron, MAT_FORGED);
}

// Deep-set Copperanvil stone mullion window with warm workshop glow and 0 occluded glass
function addStoneMullionWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), vBase, u0, Math.max(pIn, pOut), v1, u1);
  } else {
    g.clearBox(u0, vBase, Math.min(pIn, pOut), u1, v1, Math.max(pIn, pOut));
  }

  // Recessed warm lantern-lit interior window glow at d = -5 (leaves d = -4..-2 open air)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush outer stone mullions & iron casement bars at d = -1..0
  stamp(uCenter, vBase, -1, uCenter, v1, 0, P.stoneLight, MAT_ASHLAR);
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), 0, P.stoneLight, MAT_ASHLAR);
  for (const offset of [-Math.floor(halfW * 0.5), Math.floor(halfW * 0.5)]) {
    stamp(uCenter + offset, vBase + 1, -1, uCenter + offset, v1 - 1, 0, P.iron, MAT_FORGED);
  }

  // Heavy chamfered stone jambs, projecting drip sill & copper-studded lintel
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.stoneLight, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.stoneLight, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneCap, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneLight, MAT_ASHLAR);

  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneLight,
      joint: P.mortarJoint,
      key: P.copper,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.stoneCap, MAT_ASHLAR);
    stamp(u0 - 2, v1 + 1, 3, u0 - 1, v1 + 2, 3, P.copper, MAT_BRASS);
    stamp(u1 + 1, v1 + 1, 3, u1 + 2, v1 + 2, 3, P.copper, MAT_BRASS);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffe2a2,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const len = Math.floor((y - y0) / 5) % 2 === 0 ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneLight, MAT_ASHLAR);
  }
}

function addCopperBeltCourse(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.stoneCap, MAT_ASHLAR);
  for (let u = u0 + 4; u <= u1 - 4; u += 8) {
    stamp(u, y + 2, 3, u + 1, y + 3, 4, P.copper, MAT_BRASS);
  }
}

function addHardwoodLogStack(g, x0, z0, lenX, rowsZ, tiersY, P) {
  clampBox(g, x0 - 2, FLOOR1_Y + 1, z0, x0 - 1, FLOOR1_Y + tiersY * 3 + 4, z0 + rowsZ * 3, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0 + lenX + 1, FLOOR1_Y + 1, z0, x0 + lenX + 2, FLOOR1_Y + tiersY * 3 + 4, z0 + rowsZ * 3, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, x0 - 3, FLOOR1_Y + tiersY * 3 + 4, z0 - 1, x0 + lenX + 3, FLOOR1_Y + tiersY * 3 + 5, z0 + rowsZ * 3 + 1, P.slateRoof, MAT_TILE);
  for (let t = 0; t < tiersY; t += 1) {
    const ly = FLOOR1_Y + 1 + t * 3;
    for (let r = 0; r < rowsZ; r += 1) {
      const lz = z0 + 1 + r * 3;
      const col = (t + r) % 2 === 0 ? P.hardwoodLog : P.charcoalLog;
      clampBox(g, x0, ly, lz, x0 + lenX, ly + 1, lz + 1, col, MAT_TIMBER);
      clampBox(g, x0, ly, lz, x0, ly + 1, lz + 1, P.logEndGrain, MAT_TIMBER);
      clampBox(g, x0 + lenX, ly, lz, x0 + lenX, ly + 1, lz + 1, P.logEndGrain, MAT_TIMBER);
    }
  }
}

function addCopperOreBasket(g, cx, cz, P) {
  clampBox(g, cx - 5, FLOOR1_Y + 1, cz - 5, cx + 5, FLOOR1_Y + 10, cz + 5, P.basketWood, MAT_TIMBER);
  clampBox(g, cx - 6, FLOOR1_Y + 3, cz - 6, cx + 6, FLOOR1_Y + 4, cz + 6, P.iron, MAT_FORGED);
  clampBox(g, cx - 6, FLOOR1_Y + 8, cz - 6, cx + 6, FLOOR1_Y + 9, cz + 6, P.iron, MAT_FORGED);
  clampBox(g, cx - 4, FLOOR1_Y + 10, cz - 4, cx + 4, FLOOR1_Y + 13, cz + 4, P.oreRock, MAT_STONE);
  clampBox(g, cx - 3, FLOOR1_Y + 12, cz - 2, cx - 1, FLOOR1_Y + 15, cz + 1, P.oreMalachite, MAT_STONE);
  clampBox(g, cx + 1, FLOOR1_Y + 12, cz - 3, cx + 3, FLOOR1_Y + 15, cz, P.copperBright, MAT_BRASS);
  clampBox(g, cx - 1, FLOOR1_Y + 13, cz + 1, cx + 2, FLOOR1_Y + 15, cz + 3, P.oreMalachite, MAT_STONE);
}

// Separable kinetic child #1: hinged forged-iron & copper chimney smoke damper cowl (`copperanvil_kiln_damper`)
function buildKineticDamperChild(worldPos, lodLevel, P) {
  const gDamp = new VoxelCraftGrid(16, 10, 16, { voxelSizeMeters: VOXEL_SIZE });
  // Twin iron hinge struts seated on chimney rim (y = 0..3), leaving flue open
  clampBox(gDamp, 2, 0, 6, 3, 4, 9, P.iron, MAT_FORGED);
  clampBox(gDamp, 12, 0, 6, 13, 4, 9, P.iron, MAT_FORGED);
  // Tiered forged-iron & burnished-copper smoke damper cowl (y = 3..8)
  clampBox(gDamp, 1, 3, 1, 14, 4, 14, P.iron, MAT_FORGED);
  clampBox(gDamp, 3, 5, 3, 12, 6, 12, P.copper, MAT_BRASS);
  clampBox(gDamp, 5, 7, 5, 10, 8, 10, P.copperBright, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${DAMPER_NODE}`, gDamp, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const buffers = rawBuffers.map((b) => ({ ...b, name: b.materialKey }));
  return {
    name: DAMPER_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// Separable kinetic child #2: swinging forged-iron & copper-anvil workshop signboard (`copperanvil_swing_sign`)
function buildKineticSignChild(worldPos, lodLevel, P) {
  const gSign = new VoxelCraftGrid(6, 18, 14, { voxelSizeMeters: VOXEL_SIZE });
  // Twin iron suspension chains from top pivot (y = 13..17)
  clampBox(gSign, 2, 12, 3, 3, 17, 4, P.iron, MAT_FORGED);
  clampBox(gSign, 2, 12, 9, 3, 17, 10, P.iron, MAT_FORGED);
  // Heavy iron sign plate & sculpted burnished-copper anvil emblem
  clampBox(gSign, 2, 2, 1, 3, 12, 12, P.iron, MAT_FORGED);
  clampBox(gSign, 1, 7, 2, 4, 10, 11, P.copperBright, MAT_BRASS);
  clampBox(gSign, 1, 4, 4, 4, 7, 9, P.copper, MAT_BRASS);
  clampBox(gSign, 1, 2, 3, 4, 4, 10, P.copperBright, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${SIGN_NODE}`, gSign, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const offY = 17 * VOXEL_SIZE;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i];
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2];
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name: SIGN_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, grade, plate } = facadePlan;

  const P = {
    terraceDark: orthoPaint('ashlar', 0x474a4f, 'xz', { courseH: 12, blockW: 20, mortar: false, variance: 0.05 }),
    plinthStone: orthoPaint('ashlar', 0x5c6168, 'xy', { courseH: 10, blockW: 22, mortar: false, variance: 0.055 }),
    cobbleYard: orthoPaint('ashlar', 0x77797d, 'xz', { courseH: 10, blockW: 16, blockD: 14, mortar: false, variance: 0.06 }),
    wallAshlarXY: orthoPaint('ashlar', 0x7d8084, 'xy', { courseH: 10, blockW: 22, mortar: false, variance: 0.055 }),
    wallAshlarZY: orthoPaint('ashlar', 0x7d8084, 'zy', { courseH: 10, blockW: 22, mortar: false, variance: 0.055 }),
    wallDark: orthoPaint('ashlar', 0x5e6268, 'xy', { courseH: 10, blockW: 20, mortar: false, variance: 0.055 }),
    stoneLight: 0x9fa3a8,
    stoneCap: 0xb9bdc2,
    mortarJoint: 0x45494e,
    kilnBrick: orthoPaint('ashlar', 0x7a5748, 'xy', { courseH: 6, blockW: 14, mortar: false, variance: 0.065 }),
    kilnDark: 0x5a4036,
    kilnSoot: 0x353331,
    ashBed: 0x4f4e4c,
    timberDark: orthoPaint('timber', 0x4e3625, 'xy', { plankW: 6, plankLen: 26, variance: 0.05 }),
    timberDarkFlat: 0x4e3625,
    timberWarm: orthoPaint('timber', 0x7b563a, 'xz', { plankW: 6, plankLen: 24, variance: 0.05 }),
    timberPlank: orthoPaint('timber', 0x8f6746, 'xz', { plankW: 6, plankLen: 28, variance: 0.055 }),
    hardwoodLog: 0x61442e,
    charcoalLog: 0x2f2d2b,
    logEndGrain: 0xa8845c,
    basketWood: 0x997044,
    slateRoof: orthoPaint('tile', 0x444d57, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.06 }),
    slateAlt: orthoPaint('tile', 0x56606b, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.06 }),
    slateRidge: 0x343b43,
    iron: 0x323840,
    copper: 0xb8733d,
    copperBright: 0xd99455,
    oreRock: 0x585c61,
    oreMalachite: 0x3b8a6b,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    apronLeather: 0x6e4328,
    guildBanner: 0x9e3d28,
    guildTrim: 0x2f536e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOOTHILL TERRACE PLINTH & WORKYARD APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 2, 0, 2, 217, 3, 185, P.terraceDark, MAT_STONE);
  clampBox(g, 10, 4, 10, 210, 7, 114, P.plinthStone, MAT_STONE);
  clampBox(g, 14, 8, 14, 206, grade, 110, P.cobbleYard, MAT_STONE);
  clampBox(g, 14, 4, 110, 206, 7, 180, P.plinthStone, MAT_STONE);
  clampBox(g, 18, 8, 110, 202, grade, 178, P.cobbleYard, MAT_STONE);
  clampBox(g, 14, 8, 178, 206, 11, 182, P.stoneLight, MAT_ASHLAR);
  clampBox(g, 64, 4, 178, 156, 10, 185, P.plinthStone, MAT_STONE);
  clampBox(g, 92, 4, 180, 128, 7, 185, P.stoneCap, MAT_ASHLAR);

  // =========================================================================
  // 2. MAIN EAST-WEST WORKSHOP CROSSBAR WING (x = 20..200, z = 20..104, y = 10..94)
  // =========================================================================
  clampBox(g, WX0, grade, WZ0, WX1, plate, WZ1, P.wallAshlarXY, MAT_ASHLAR);
  clampBox(g, WX0, grade, WZ0, WX0 + 2, plate, WZ1, P.wallAshlarZY, MAT_ASHLAR);
  clampBox(g, WX1 - 2, grade, WZ0, WX1, plate, WZ1, P.wallAshlarZY, MAT_ASHLAR);
  // Carve 1F & 2F walkable workshop interiors
  g.clearBox(WX0 + 6, grade + 1, WZ0 + 6, WX1 - 6, LOFT_Y - 3, WZ1 - 6);
  g.clearBox(WX0 + 6, LOFT_Y + 1, WZ0 + 6, WX1 - 6, plate - 1, WZ1 - 6);
  // 2F structural timber loft floor slab & heavy ceiling beams
  clampBox(g, WX0 + 6, LOFT_Y - 2, WZ0 + 6, WX1 - 6, LOFT_Y, WZ1 - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = WX0 + 22; bx <= WX1 - 22; bx += 22) {
    clampBox(g, bx - 1, LOFT_Y - 4, WZ0 + 6, bx + 1, LOFT_Y - 2, WZ1 - 6, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, WZ0 + 6, bx + 1, plate - 1, WZ1 - 6, P.timberDarkFlat, MAT_TIMBER);
  }
  // Interior timber stair on east workshop wall
  g.clearBox(174, LOFT_Y - 2, 32, 192, LOFT_Y + 1, 78);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 176, FLOOR1_Y + 1, sz - 1, 192, sy, sz, P.timberWarm, MAT_TIMBER);
  }
  // Interior workbench & Copperanvil iron-and-copper anvil inside 1F workshop
  clampBox(g, 34, grade + 1, 46, 62, grade + 10, 62, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 134, grade + 1, 52, 146, grade + 7, 64, P.plinthStone, MAT_STONE);
  clampBox(g, 136, grade + 8, 55, 144, grade + 12, 61, P.iron, MAT_FORGED);
  clampBox(g, 134, grade + 12, 56, 146, grade + 14, 60, P.copper, MAT_BRASS);

  // =========================================================================
  // 3. PERPENDICULAR SOUTH CHARCOAL BEEHIVE KILN WING (x = 68..152, z = 104..172)
  // =========================================================================
  const KX0 = 68;
  const KX1 = 152;
  const KZ0 = 104;
  const KZ1 = 128;

  clampBox(g, KX0, grade, KZ0, KX1, 86, KZ1, P.wallAshlarXY, MAT_ASHLAR);
  clampBox(g, KX0, grade, KZ0, KX0 + 2, 86, KZ1, P.wallAshlarZY, MAT_ASHLAR);
  clampBox(g, KX1 - 2, grade, KZ0, KX1, 86, KZ1, P.wallAshlarZY, MAT_ASHLAR);
  g.clearBox(KX0 + 8, grade + 1, KZ0 - 6, KX1 - 8, 55, KZ1 - 4);

  // Monumental Stone-Arched Beehive Charcoal Kiln Dome (centered at x = 110, z = 144, y = 10..94)
  for (let y = grade; y <= 94; y += 1) {
    const yCourse = Math.floor((y - grade) / 3) * 3;
    const t = Math.max(0, yCourse / (94 - grade));
    const outerR = Math.round(36 - 22 * Math.pow(t, 1.35));
    const innerR = Math.max(4, outerR - 8);
    const isHoop = y === 24 || y === 38 || y === 52 || y === 66 || y === 80;
    const isCopperBand = y === 38 || y === 66;
    for (let dz = -outerR - 2; dz <= outerR + 2; dz += 1) {
      for (let dx = -outerR - 2; dx <= outerR + 2; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (isHoop && dist >= outerR - 1 && dist <= outerR + 2) {
          clampBox(
            g,
            KILN_CX + dx, y, KILN_CZ + dz,
            KILN_CX + dx, y + 1, KILN_CZ + dz,
            isCopperBand ? P.copper : P.iron,
            isCopperBand ? MAT_BRASS : MAT_FORGED,
          );
          continue;
        }
        if (dist <= outerR && dist >= innerR) {
          const isBase = y < 22;
          const col = isBase ? P.plinthStone : y % 7 === 0 ? P.kilnDark : P.kilnBrick;
          g.set(
            KILN_CX + dx, y, KILN_CZ + dz,
            typeof col === 'function' ? col(KILN_CX + dx, y, KILN_CZ + dz) : col,
            isBase ? MAT_STONE : MAT_ASHLAR,
          );
        }
      }
    }
  }
  clampBox(g, KILN_CX - 26, grade, KILN_CZ - 26, KILN_CX + 26, grade, KILN_CZ + 26, P.ashBed, MAT_STONE);

  // Four heavy battered stone kiln buttress piers anchoring the beehive dome
  for (const [bx, bz] of [[76, 130], [144, 130], [82, 166], [138, 166]]) {
    clampBox(g, bx - 7, grade, bz - 7, bx + 7, 36, bz + 7, P.wallDark, MAT_STONE);
    clampBox(g, bx - 8, 37, bz - 8, bx + 8, 38, bz + 8, P.stoneCap, MAT_ASHLAR);
    clampBox(g, bx - 5, 39, bz - 5, bx + 5, 62, bz + 5, P.wallAshlarXY, MAT_ASHLAR);
    clampBox(g, bx - 6, 63, bz - 6, bx + 6, 64, bz + 6, P.stoneCap, MAT_ASHLAR);
    clampBox(g, bx - 3, 65, bz - 3, bx + 3, 76, bz + 3, P.stoneLight, MAT_ASHLAR);
  }

  // Projecting South Kiln Stoke-Mouth Portal
  clampBox(g, 92, grade, 162, 128, 48, 172, P.wallAshlarXY, MAT_ASHLAR);
  g.clearBox(98, grade + 1, 152, 122, 38, 175);
  const fKilnFront = semanticWallFrame(g, 'front', 172, MAT_ASHLAR);
  archRing(fKilnFront, {
    center: KILN_CX,
    spring: 26,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  fKilnFront(93, grade + 1, -2, 97, 32, 3, P.stoneLight, MAT_ASHLAR);
  fKilnFront(123, grade + 1, -2, 127, 32, 3, P.stoneLight, MAT_ASHLAR);
  fKilnFront(91, 46, 0, 129, 48, 4, P.stoneCap, MAT_ASHLAR);
  // Heavy iron-banded kiln stoke door swung open on east jamb
  clampBox(g, 123, grade + 1, 171, 125, 34, 181, P.iron, MAT_FORGED);
  clampBox(g, 122, 18, 172, 126, 20, 180, P.copper, MAT_BRASS);
  clampBox(g, 122, 28, 172, 126, 30, 180, P.copper, MAT_BRASS);
  addForgeLantern(g, 94, 44, 176, P.copper, P.iron, P.lanternGlow);

  // Towering Kiln Chimney Stack rising from beehive crown (y = 90..146) with TRUE HOLLOW FLUE
  clampBox(g, KILN_CX - 11, 90, KILN_CZ - 11, KILN_CX + 11, 116, KILN_CZ + 11, P.kilnBrick, MAT_ASHLAR);
  clampBox(g, KILN_CX - 9, 117, KILN_CZ - 9, KILN_CX + 9, 140, KILN_CZ + 9, P.wallAshlarXY, MAT_ASHLAR);
  for (const cy of [96, 116, 132]) {
    clampBox(g, KILN_CX - 11, cy, KILN_CZ - 11, KILN_CX + 11, cy + 2, KILN_CZ + 11, P.copper, MAT_BRASS);
  }
  clampBox(g, KILN_CX - 11, 141, KILN_CZ - 11, KILN_CX + 11, 143, KILN_CZ + 11, P.stoneCap, MAT_ASHLAR);
  clampBox(g, KILN_CX - 10, 144, KILN_CZ - 10, KILN_CX + 10, CHIMNEY_TOP_Y, KILN_CZ + 10, P.kilnSoot, MAT_STONE);
  g.clearBox(KILN_CX - 3, 22, KILN_CZ - 3, KILN_CX + 3, CHIMNEY_TOP_Y + 4, KILN_CZ + 3);

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF, DOORS, MULLION WINDOWS & SIGN BRACKET
  // =========================================================================
  const fMainFront = semanticWallFrame(g, 'front', WZ1, MAT_ASHLAR);
  const fMainRear = semanticWallFrame(g, 'rear', WZ0, MAT_ASHLAR);
  const fMainLeft = semanticWallFrame(g, 'left', WX0, MAT_ASHLAR);
  const fMainRight = semanticWallFrame(g, 'right', WX1, MAT_ASHLAR);
  const fStemLeft = semanticWallFrame(g, 'left', KX0, MAT_ASHLAR);
  const fStemRight = semanticWallFrame(g, 'right', KX1, MAT_ASHLAR);

  for (const [stamp, u0, u1] of [
    [fMainFront, WX0, WX1],
    [fMainRear, WX0, WX1],
    [fMainLeft, WZ0, WZ1],
    [fMainRight, WZ0, WZ1],
  ]) {
    stamp(u0, grade, 1, u1, grade + 4, 2, P.plinthStone, MAT_STONE);
    addCopperBeltCourse(stamp, u0, u1, grade + 4, P);
    addCopperBeltCourse(stamp, u0, u1, LOFT_Y - 4, P);
    addCopperBeltCourse(stamp, u0, u1, plate - 5, P);
    addCornerQuoins(stamp, u0, 1, grade + 9, plate - 6, P);
    addCornerQuoins(stamp, u1, -1, grade + 9, plate - 6, P);
  }

  // Copper drainage downspouts on West & East rear corners
  for (const dx of [WX0 - 2, WX1 + 1]) {
    clampBox(g, dx, grade + 1, WZ0 - 2, dx + 1, plate - 2, WZ0 - 1, P.copper, MAT_BRASS);
    clampBox(g, dx - 1, grade + 1, WZ0 - 4, dx + 2, grade + 3, WZ0 - 1, P.iron, MAT_FORGED);
  }

  // --- FRONT (SOUTH) WORKSHOP WINGS ---
  for (const px of [28, 66, 154, 192]) {
    steppedPier(fMainFront, { center: px, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fMainFront, { center: px, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  g.clearBox(36, grade + 1, WZ1 - 6, 60, 48, WZ1 + 4);
  archRing(fMainFront, {
    center: DOOR_CX,
    spring: 36,
    radius: 12,
    thickness: 3,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  // Copperanvil Workshop Plaque centered above entrance (`text_copperanvil_plaque`)
  clampBox(g, DOOR_CX - 7, 50, WZ1 + 1, DOOR_CX + 7, 54, WZ1 + 3, P.iron, MAT_FORGED);
  clampBox(g, DOOR_CX - 5, 51, WZ1 + 2, DOOR_CX + 5, 53, WZ1 + 4, P.copperBright, MAT_BRASS);
  addForgeLantern(g, 33, 46, WZ1 + 4, P.copper, P.iron, P.lanternGlow);
  addForgeLantern(g, 63, 46, WZ1 + 4, P.copper, P.iron, P.lanternGlow);

  // Half-open iron-banded hardwood door leaf inside doorway
  clampBox(g, 37, grade + 1, WZ1 - 16, 39, 44, WZ1 - 2, P.timberDark, MAT_TIMBER);
  clampBox(g, 36, 20, WZ1 - 15, 40, 22, WZ1 - 3, P.iron, MAT_FORGED);
  clampBox(g, 36, 35, WZ1 - 15, 40, 37, WZ1 - 3, P.iron, MAT_FORGED);

  // Static wrought-iron bracket arm on SE workshop corner for separable `copperanvil_swing_sign`
  clampBox(g, SIGN_X - 1, 51, WZ1 + 1, SIGN_X + 1, 53, WZ1 + 14, P.iron, MAT_FORGED);
  clampBox(g, SIGN_X - 1, 44, WZ1 + 1, SIGN_X + 1, 51, WZ1 + 3, P.iron, MAT_FORGED);
  clampBox(g, SIGN_X - 1, 51, WZ1 + 14, SIGN_X + 1, 53, WZ1 + 15, P.copperBright, MAT_BRASS);

  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 174, 22, 8, 24, P, glassSpecs);
  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 48, 64, 7, 20, P, glassSpecs);
  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 174, 64, 8, 20, P, glassSpecs);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 92, 128, 154, 192]) {
    steppedPier(fMainRear, { center: px, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fMainRear, { center: px, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  g.clearBox(97, grade + 1, WZ0 - 4, 123, 48, WZ0 + 6);
  archRing(fMainRear, {
    center: KILN_CX,
    spring: 35,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  addForgeLantern(g, 92, 46, WZ0 - 4, P.copper, P.iron, P.lanternGlow);
  addForgeLantern(g, 128, 46, WZ0 - 4, P.copper, P.iron, P.lanternGlow);
  for (const wx of [47, 173]) {
    addStoneMullionWindow(g, fMainRear, 'rear', WZ0, wx, 22, 8, 24, P, glassSpecs);
    addStoneMullionWindow(g, fMainRear, 'rear', WZ0, wx, 64, 8, 20, P, glassSpecs);
  }
  addStoneMullionWindow(g, fMainRear, 'rear', WZ0, KILN_CX, 64, 8, 20, P, glassSpecs);

  // --- LEFT (WEST) & RIGHT (EAST) FACADES ---
  for (const [stamp, face, plane] of [[fMainLeft, 'left', WX0], [fMainRight, 'right', WX1]]) {
    for (const pz of [28, 62, 96]) {
      steppedPier(stamp, { center: pz, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
      steppedPier(stamp, { center: pz, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    }
    addStoneMullionWindow(g, stamp, face, plane, 45, 22, 7, 24, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 79, 22, 7, 24, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 45, 64, 7, 20, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 79, 64, 7, 20, P, glassSpecs);
  }
  for (const [stamp, face, plane] of [[fStemLeft, 'left', KX0], [fStemRight, 'right', KX1]]) {
    addCopperBeltCourse(stamp, KZ0, KZ1, LOFT_Y - 4, P);
    addStoneMullionWindow(g, stamp, face, plane, 116, 24, 5, 18, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 116, 62, 5, 16, P, glassSpecs);
  }

  // =========================================================================
  // 5. T-JUNCTION SLATE PITCHED GABLE ROOFS (y = 86..136)
  // =========================================================================
  const midZ = Math.round((WZ0 + WZ1) * 0.5); // 62
  const halfZ = (WZ1 - WZ0) * 0.5 + 8; // 50
  const mainRise = 39; // peaks at y = 133

  for (let z = WZ0; z <= WZ1; z += 1) {
    const t = Math.abs(z - midZ) / ((WZ1 - WZ0) * 0.5);
    const gh = plate + Math.round((mainRise - 2) * Math.max(0, 1 - t));
    clampBox(g, WX0, plate, z, WX0 + 5, gh, z, P.wallAshlarZY, MAT_ASHLAR);
    clampBox(g, WX1 - 5, plate, z, WX1, gh, z, P.wallAshlarZY, MAT_ASHLAR);
  }
  // Exposed timber eave rafter tails under north & south main eaves
  for (let x = WX0 - 4; x <= WX1 + 4; x += 10) {
    clampBox(g, x, plate - 2, WZ0 - 7, x + 1, plate - 1, WZ0, P.timberDarkFlat, MAT_TIMBER);
    if (x < KX0 - 4 || x > KX1 + 4) {
      clampBox(g, x, plate - 2, WZ1, x + 1, plate - 1, WZ1 + 7, P.timberDarkFlat, MAT_TIMBER);
    }
  }

  // Main East-West slate pitched gable roof
  for (let x = WX0 - 8; x <= WX1 + 8; x += 1) {
    for (let z = WZ0 - 8; z <= WZ1 + 8; z += 1) {
      const v = Math.abs(z - midZ) / halfZ;
      if (v > 1.01) continue;
      const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
      const band = Math.floor(x / 16) % 2 === 0;
      clampBox(g, x, Math.max(plate - 1, h - 2), z, x, h, z, band ? P.slateRoof : P.slateAlt, MAT_TILE);
    }
  }
  clampBox(g, WX0 - 8, plate + mainRise, midZ - 2, WX1 + 8, plate + mainRise + 2, midZ + 2, P.slateRidge, MAT_TILE);
  clampBox(g, WX0 - 6, plate + mainRise + 3, midZ - 1, WX1 + 6, plate + mainRise + 3, midZ + 1, P.copper, MAT_BRASS);

  // Carve West & East gable attic lancet windows strictly AFTER pitched roof loops
  addStoneMullionWindow(g, fMainLeft, 'left', WX0, midZ, 98, 6, 16, P, glassSpecs);
  addStoneMullionWindow(g, fMainRight, 'right', WX1, midZ, 98, 6, 16, P, glassSpecs);

  // Perpendicular South T-Junction Stem Gable Roof
  const stemHalfX = (KX1 - KX0) * 0.5 + 6; // 48
  const stemRise = 33;
  for (let z = midZ; z <= KZ1 + 2; z += 1) {
    for (let x = KX0 - 6; x <= KX1 + 6; x += 1) {
      const u = Math.abs(x - KILN_CX) / stemHalfX;
      if (u > 1.01) continue;
      const h = 86 + Math.round(stemRise * Math.max(0, 1 - u));
      const band = Math.floor(z / 16) % 2 === 0;
      clampBox(g, x, Math.max(85, h - 2), z, x, h, z, band ? P.slateRoof : P.slateAlt, MAT_TILE);
    }
  }
  clampBox(g, KILN_CX - 2, 86 + stemRise, midZ, KILN_CX + 2, 86 + stemRise + 2, KZ1 + 2, P.slateRidge, MAT_TILE);
  clampBox(g, KILN_CX - 1, 86 + stemRise + 3, midZ + 4, KILN_CX + 1, 86 + stemRise + 3, KZ1 + 1, P.copper, MAT_BRASS);

  // =========================================================================
  // 6. STACKED HARDWOOD CHARCOAL LOGS, COPPER-ORE BASKETS & PINNED CLOTH
  // =========================================================================
  addHardwoodLogStack(g, 24, 128, 30, 4, 4, P);
  addHardwoodLogStack(g, 162, 126, 30, 4, 4, P);

  addCopperOreBasket(g, 28, 162, P);
  addCopperOreBasket(g, 46, 166, P);
  addCopperOreBasket(g, 174, 162, P);
  addCopperOreBasket(g, 190, 152, P);

  // Wrought-iron forge-apron rack beside southwest workshop entrance (`maxClothPinGapVoxels === 0.00`)
  clampBox(g, 24, grade + 1, 111, 24, grade + 20, 113, P.iron, MAT_FORGED);
  clampBox(g, 34, grade + 1, 111, 34, grade + 20, 113, P.iron, MAT_FORGED);
  clampBox(g, 23, grade + 19, 111, 35, grade + 20, 113, P.copper, MAT_BRASS);
  for (const rx of [26, 29, 32]) {
    clampBox(g, rx, grade + 19, 112, rx, grade + 20, 113, P.iron, MAT_FORGED);
  }
  const apronH = 0.78;
  clothSpecs.push({
    pos: [29.5, grade + 19.8 - (apronH * 0.5) / VOXEL_SIZE, 112.5],
    size: [0.52, apronH],
    rotation: [0, 0, 0],
    tint: P.apronLeather,
    pin: 'top',
    kind: 'bunting',
    amplitude: 0.035,
  });

  // Two Copperanvil guild banners mounted on solid wrought-iron crossbars + brass collars on front workshop piers
  for (const [bx, tint] of [[28, P.guildTrim], [192, P.guildBanner]]) {
    const rodY = 82;
    clampBox(g, bx - 4, rodY, WZ1 + 1, bx + 4, rodY + 1, WZ1 + 4, P.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      clampBox(g, bx + dx, rodY, WZ1 + 4, bx + dx, rodY + 1, WZ1 + 4, P.copperBright, MAT_BRASS);
    }
    const banH = 1.15;
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, WZ1 + 4.5],
      size: [0.54, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.048,
    });
  }

  // Final re-assertion of TRUE unobstructed hollow beehive kiln flue & walkable portals
  g.clearBox(KILN_CX - 3, 22, KILN_CZ - 3, KILN_CX + 3, CHIMNEY_TOP_Y + 4, KILN_CZ + 3);
  g.clearBox(36, grade + 1, WZ1 - 6, 60, 48, WZ1 + 4);
  g.clearBox(97, grade + 1, WZ0 - 4, 123, 48, WZ0 + 6);
  g.clearBox(98, grade + 1, 152, 122, 38, 175);

  // =========================================================================
  // 7. POST-SCULPT `measureOccupiedBounds` & RUNTIME HANDLE ASSEMBLY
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
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.045,
        phase: r3(idx * 0.77),
      })
    )
  );

  const damperWorldPos = [r4((KILN_CX - cx) * VOXEL_SIZE), r4((CHIMNEY_TOP_Y + 1 - minVY) * VOXEL_SIZE), r4((KILN_CZ - cz) * VOXEL_SIZE)];
  const signWorldPos = [r4((SIGN_X - cx) * VOXEL_SIZE), r4((51 - minVY) * VOXEL_SIZE), r4((SIGN_Z - cz) * VOXEL_SIZE)];
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(damperWorldPos) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(signWorldPos) }),
  ]);

  const h = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const damperNode = buildKineticDamperChild(damperWorldPos, lodLevel, P);
  const signNode = buildKineticSignChild(signWorldPos, lodLevel, P);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(damperNode, signNode);
    h.object3D.getObjectByName = (targetName) =>
      h.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.paletteAccentHex = shadeColorHex(P.copper, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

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
