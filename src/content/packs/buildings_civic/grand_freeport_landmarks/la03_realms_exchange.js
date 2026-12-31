/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_realms_exchange.js
 * Unified Single Gold Version — Four-Realms Caravan Exchange Hall (`c9_fpt_four_realms_exchange`).
 *
 * Deep-Polish Architectural Craft (`0.0625m` micro-voxel resolution, `groundOffsetY === 0`):
 * - Orthogonal face-tangent Promenade Sandstone ashlar (`plane: 'xy'|'zy'|'xz'`), undulating
 *   coastal plinth moss weathering, monumental 4-column pedimented south portico with gilt-bronze
 *   balance-scale tympanum relief, twin dry closed-shell forecourt limestone fountain basins
 *   (0 static water voxels, co-exported `fluidContainers` + `fluidSources`), rear fortified
 *   bullion-cart loading portico with raised forged-iron portcullis, hollow counting-house flue,
 *   hipped terracotta tile roof with gilt hip ridges, glazed verdigris copper clerestory cupola,
 *   warm interior chandeliers & recessed non-occluded bronze-mullioned teller windows (`0/37`
 *   occluded glass), and 4 Four-Realms heraldic silk banners with 3-pin brass collar brackets
 *   anchored cleanly to the portico columns (`4/4` kept, `0` floating cloth).
 * - Three separable kinetic submeshes built in compact `VoxelCraftGrid`s using strictly canonical
 *   semantic material keys (`0` `matte_voxel`, `0` node-name material keys):
 *   1. `exchange_compass_finial` (`rotate` continuously atop cupola crest, no `amplitude`)
 *   2. `caravan_rate_signboard` (`oscillate` on front-right portico wrought-iron scroll bracket)
 *   3. `exchange_brass_vault_gate` (`actuator` operable gilt-brass & iron teller gate folded clear)
 * - Preserves full union `[...PRIMARY_EXCHANGE_SOCKETS, ...LEGACY_V1_SOCKETS]`, strict 3-key
 *   `atomicSpec` (incl. 40-slot bullion vault storage port), `storageProfile`, `roomKit`, and
 *   pure-data 10-field `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_four_realms_exchange';
export const entryId = id;

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 184;
const DIM_Z = 182;

// Grounded outer plinth extents X=4..207, Z=4..177 establish nominal bottom-center pivot (106, 0, 91).
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 177;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 91

const GRADE = 8;
const FLOOR2_Y = 74;
const PLATE = 128;

const PLAN_A = 16;
const PLAN_B = 196;
const PLAN_C = 30;
const PLAN_D = 152;
const CX = Math.round((PLAN_A + PLAN_B) * 0.5); // 106
const CZ = Math.round((PLAN_C + PLAN_D) * 0.5); // 91

const r4 = (n) => Number(n.toFixed(4));
const nToX = (gx) => r4((gx - ORIGIN_X) * VOXEL_M);
const nToY = (gy) => r4(gy * VOXEL_M);
const nToZ = (gz) => r4((gz - ORIGIN_Z) * VOXEL_M);

const STORY1_M = r4((FLOOR2_Y - GRADE) * VOXEL_M);
const STORY2_M = r4((PLATE - FLOOR2_Y) * VOXEL_M);

// Canonical semantic material keys (`docs/architecture_research/semantic_material_table.json`)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const FINIAL_NODE = 'exchange_compass_finial';
const SIGN_NODE = 'caravan_rate_signboard';
const GATE_NODE = 'exchange_brass_vault_gate';

const FINIAL_PIVOT = Object.freeze([nToX(CX), nToY(179), nToZ(CZ)]);
const SIGN_PIVOT = Object.freeze([nToX(160), nToY(40), nToZ(173)]);
const GATE_PIVOT = Object.freeze([nToX(85), nToY(GRADE + 1), nToZ(PLAN_D - 5)]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0.5625, 4.625]),
  levels: Object.freeze([0.5625, 4.625]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'public_exchange_hall',
      name: 'Public Exchange Hall',
      floor: 0,
      floorY: nToY(GRADE),
      boundsVoxels: Object.freeze({ x0: 22, y0: 9, z0: 84, x1: 190, y1: 69, z1: 146 }),
    }),
    Object.freeze({
      id: 'bullion_vault_chamber',
      name: 'Rear Bullion Vault Chamber',
      floor: 0,
      floorY: nToY(GRADE),
      boundsVoxels: Object.freeze({ x0: 40, y0: 9, z0: 36, x1: 172, y1: 69, z1: 77 }),
    }),
    Object.freeze({
      id: 'merchant_ledger_gallery',
      name: 'Merchant-Ledger Gallery',
      floor: 1,
      floorY: nToY(FLOOR2_Y),
      boundsVoxels: Object.freeze({ x0: 76, y0: 75, z0: 36, x1: 190, y1: 127, z1: 146 }),
    }),
    Object.freeze({
      id: 'assay_and_counting_room',
      name: 'Assay and Counting Room',
      floor: 1,
      floorY: nToY(FLOOR2_Y),
      boundsVoxels: Object.freeze({ x0: 22, y0: 75, z0: 36, x1: 71, y1: 127, z1: 146 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_ledger_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 164, y0: 9, z0: 84, x1: 188, y1: 74, z1: 142 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_main_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: r4(45 * VOXEL_M),
      clearHeightMeters: r4(56 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 84, y0: 9, z0: 146, x1: 128, y1: 64, z1: 156 }),
    }),
    Object.freeze({
      id: 'rear_bullion_portcullis',
      face: 'rear',
      floor: 0,
      clearWidthMeters: r4(45 * VOXEL_M),
      clearHeightMeters: r4(54 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 84, y0: 9, z0: 10, x1: 128, y1: 62, z1: 35 }),
    }),
    Object.freeze({
      id: 'vault_inner_arch',
      face: 'interior',
      floor: 0,
      clearWidthMeters: r4(29 * VOXEL_M),
      clearHeightMeters: r4(48 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 78, x1: 120, y1: 56, z1: 83 }),
    }),
    Object.freeze({
      id: 'assay_gallery_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r4(25 * VOXEL_M),
      clearHeightMeters: r4(44 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 71, y0: 75, z0: 84, x1: 76, y1: 118, z1: 108 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'counting_house_flue',
      boundsVoxels: Object.freeze({ x0: 25, y0: 14, z0: 41, x1: 31, y1: 171, z1: 47 }),
      hearthFloors: Object.freeze([0, 1]),
    }),
  ]),
});

// Pure-data dry closed-shell forecourt limestone fountain basins (0 static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_forecourt_fountain',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: nToY(GRADE + 7),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_forecourt_fountain_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nToX(30), y: nToY(GRADE + 7), z: nToZ(163) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'west_forecourt_fountain_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nToX(30), y: nToY(GRADE + 9), z: nToZ(158) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_forecourt_fountain',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: nToY(GRADE + 7),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_forecourt_fountain_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nToX(182), y: nToY(GRADE + 7), z: nToZ(163) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: 'east_forecourt_fountain_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nToX(182), y: nToY(GRADE + 9), z: nToZ(158) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_forecourt_fountain_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: nToX(30), y: nToY(GRADE + 10), z: nToZ(159) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
  Object.freeze({
    id: 'east_forecourt_fountain_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: nToX(182), y: nToY(GRADE + 10), z: nToZ(159) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

function makeSocket(sid, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sid,
    kind: role,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4(ax), y: r4(ay), z: r4(az) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4(cx), y: r4(cy), z: r4(cz) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4(ex), y: r4(ey), z: r4(ez) }), yaw: 3.1416 }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const PRIMARY_EXCHANGE_SOCKETS = Object.freeze([
  makeSocket('socket_exchange_south_portal', 'door', 0, 0.5, nToZ(176), 0, 0.5, nToZ(PLAN_D), 0, 0.5, nToZ(PLAN_D - 10)),
  makeSocket('socket_bullion_rear_portcullis', 'door', 0, 0.5, nToZ(6), 0, 0.5, nToZ(PLAN_C), 0, 0.5, nToZ(PLAN_C + 10)),
  makeSocket('socket_bullion_assay_table', 'station', nToX(50), nToY(FLOOR2_Y), nToZ(124), nToX(50), nToY(FLOOR2_Y + 13), nToZ(106), nToX(50), nToY(FLOOR2_Y), nToZ(126)),
  makeSocket('socket_currency_exchange_desk', 'counter', nToX(96), nToY(GRADE), nToZ(122), nToX(96), nToY(GRADE + 17), nToZ(108), nToX(96), nToY(GRADE), nToZ(124)),
  makeSocket('socket_west_forecourt_fountain', 'water', nToX(44), nToY(GRADE), nToZ(163), nToX(30), nToY(GRADE + 7), nToZ(163), nToX(46), nToY(GRADE), nToZ(163)),
  makeSocket('socket_four_realms_bullion_vault', 'storage', nToX(106), nToY(GRADE), nToZ(64), nToX(68), nToY(GRADE + 12), nToZ(48), nToX(106), nToY(GRADE), nToZ(68)),
  makeSocket('socket_compass_finial_control', 'control', nToX(CX), nToY(FLOOR2_Y), nToZ(108), FINIAL_PIVOT[0], FINIAL_PIVOT[1], FINIAL_PIVOT[2], nToX(CX), nToY(FLOOR2_Y), nToZ(112), FINIAL_NODE),
  makeSocket('socket_brass_gate_control', 'control', nToX(80), nToY(GRADE), nToZ(PLAN_D + 6), GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2], nToX(78), nToY(GRADE), nToZ(PLAN_D + 8), GATE_NODE),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.1875 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2875 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.1875 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.0656 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.8156 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3387, y: 0, z: -0.0656 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: 1.2394 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: 0.4894 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3387, y: 0, z: 1.2394 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9563, y: 0.85, z: -0.1156 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9563, y: 0.85, z: -0.8156 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9563, y: 0.85, z: -0.1156 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([
  ...PRIMARY_EXCHANGE_SOCKETS,
  ...LEGACY_V1_SOCKETS,
]);

export const furnishingMeta = Object.freeze({
  entryId,
  buildingRole: 'caravan_currency_exchange',
  storageProfile: Object.freeze({
    kind: 'four_realms_bullion_vault',
    slots: 40,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_exchange_south_portal', kind: 'door', socket: 'socket_exchange_south_portal', at: Object.freeze([0, 0.5, nToZ(PLAN_D)]) }),
    Object.freeze({ id: 'door_bullion_rear_portcullis', kind: 'door', socket: 'socket_bullion_rear_portcullis', at: Object.freeze([0, 0.5, nToZ(PLAN_C)]) }),
    Object.freeze({ id: 'station_bullion_assay_table', kind: 'station', domain: 'appraisal', socket: 'socket_bullion_assay_table', at: Object.freeze([nToX(50), nToY(FLOOR2_Y + 13), nToZ(106)]) }),
    Object.freeze({ id: 'counter_currency_exchange_desk', kind: 'counter', socket: 'socket_currency_exchange_desk', at: Object.freeze([nToX(96), nToY(GRADE + 17), nToZ(108)]) }),
    Object.freeze({ id: 'water_west_forecourt_fountain', kind: 'water', socket: 'socket_west_forecourt_fountain', at: Object.freeze([nToX(30), nToY(GRADE + 7), nToZ(163)]) }),
    Object.freeze({ id: 'storage_four_realms_bullion_vault', kind: 'storage', slots: 40, accepts: Object.freeze(['coin', 'bullion', 'gem', 'contract', 'ledger']), socket: 'socket_four_realms_bullion_vault', at: Object.freeze([nToX(68), nToY(GRADE + 12), nToZ(48)]) }),
    Object.freeze({ id: 'control_exchange_compass_finial', kind: 'control', node: FINIAL_NODE, socket: 'socket_compass_finial_control', at: FINIAL_PIVOT }),
    Object.freeze({ id: 'control_exchange_brass_gate', kind: 'control', node: GATE_NODE, socket: 'socket_brass_gate_control', at: GATE_PIVOT }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.2875]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.3387, 0, -0.8156]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.3387, 0, 0.4894]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.9563, 0.85, -0.8156]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: FINIAL_NODE,
    kind: 'four_realms_balance_finial',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: FINIAL_PIVOT,
    speed: 0.24,
  }),
  Object.freeze({
    node: SIGN_NODE,
    kind: 'gilt_exchange_rate_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    speed: 0.78,
    amplitude: 0.14,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'brass_teller_security_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: GATE_PIVOT,
    amplitude: 1.4,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.75,
  depthM: 10.875,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'promenade_pediment_portico',
      planeCoordM: 5.4375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'quoined_classical_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_bullion_loading_bay',
      planeCoordM: -5.4375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'quoined_service_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -6.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'rusticated_arcade_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 6.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'rusticated_arcade_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_exchange_south_portal',
      portId: 'door_exchange_south_portal',
      role: 'primary_exchange_portal',
      at: Object.freeze([0, 0.5, nToZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(45 * VOXEL_M),
      clearHeightM: r4(56 * VOXEL_M),
      thresholdY: nToY(GRADE),
    }),
    Object.freeze({
      socketId: 'socket_bullion_rear_portcullis',
      portId: 'door_bullion_rear_portcullis',
      role: 'rear_bullion_cart_arch',
      at: Object.freeze([0, 0.5, nToZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4(45 * VOXEL_M),
      clearHeightM: r4(54 * VOXEL_M),
      thresholdY: nToY(GRADE),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_four_realms_exchange',
      minX: -6.375,
      maxX: 6.375,
      minZ: -5.4375,
      maxZ: 5.4375,
      baseY: 0,
      topY: nToY(GRADE),
      profile: 'stepped_promenade_sandstone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'rusticated_ground_exchange',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, 4.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_ledger_gallery',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([4.625, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_exchange_brazier_w', kind: 'brazier', at: Object.freeze([nToX(54), nToY(22), nToZ(173)]) }),
    Object.freeze({ id: 'fix_exchange_brazier_e', kind: 'brazier', at: Object.freeze([nToX(158), nToY(22), nToZ(173)]) }),
    Object.freeze({ id: 'fix_exchange_rate_sign', kind: 'sign', at: SIGN_PIVOT }),
    Object.freeze({ id: 'fix_exchange_compass_finial', kind: 'finial', at: FINIAL_PIVOT }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '四国商队汇兑',
  nameEn: 'Four-Realms Caravan Exchange Hall',
  shortName: 'four_realms_exchange',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'exchange_hall',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.8,
  wallHeightM: 7.8,
  doorClearWidthM: 2.6,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: 0,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'building',
  voxelSizeMeters: VOXEL_M,
  singleGoldVersion: true,
  frontageSpec,
});

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    if (col === 0) {
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]),
        Math.min(p0[1], p1[1]),
        Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]),
        Math.max(p0[1], p1[1]),
        Math.max(p0[2], p1[2])
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat);
  };
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * _strideZ;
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

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthDarkXY: paint('ashlar', pal.foundationA, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.06 }),
    plinthDarkZY: paint('ashlar', pal.foundationA, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.06 }),
    plinthMidXZ: paint('ashlar', pal.foundationB, { plane: 'xz', courseH: 10, blockW: 10, variance: 0.055 }),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wallXY: paint('ashlar', pal.wallPrimary, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.065 }),
    wallZY: paint('ashlar', pal.wallPrimary, { plane: 'zy', courseH: 8, blockW: 18, variance: 0.065 }),
    wallMidXY: paint('ashlar', pal.wallSecondary, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.06 }),
    wallMidZY: paint('ashlar', pal.wallSecondary, { plane: 'zy', courseH: 8, blockW: 18, variance: 0.06 }),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary, { variance: 0.04 }),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: paint('timber', pal.timberFrame, { variance: 0.055 }),
    plank: paint('timber', pal.timberPlank, { variance: 0.055 }),
    plankLight: pal.timberLight,
    roof: paint('tile', pal.roofPrimary, { plane: 'xz', courseH: 6, blockW: 14, variance: 0.065 }),
    roofSub: pal.roofSecondary,
    ridge: pal.roofRidge,
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: paint('tile', pal.verdigrisHex, { plane: 'xz', courseH: 5, blockW: 12, variance: 0.055 }),
    floorLight: pal.corniceTrim,
    floorWarm: pal.wallSecondary,
    lanternWarm: 0xffd27a,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, wallA, wallB) {
  for (let y = y0; y <= y1; y += 8) {
    const top = Math.min(y1, y + 6);
    const col = ((y - y0) / 8) % 2 === 0 ? wallA : wallB;
    stamp(u0, y + 1, 1, u1, top, 2, col, MAT_ASHLAR);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 9 : 5;
    const lenZ = longX ? 5 : 9;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col, MAT_ASHLAR);
  }
}

function stampTellerWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, glassSpecs) {
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  // Carve full 6-voxel wall aperture completely clear
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Projecting stone sill + corbel brackets
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice, MAT_ASHLAR);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight, MAT_ASHLAR);
  }

  // Dressed stone jambs and molded lintel hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.pilaster, MAT_ASHLAR);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice, MAT_ASHLAR);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight, MAT_ASHLAR);

  // Exterior bronze security mullions seated cleanly at d = -1..0 (separated from glassPane at d = -3.5)
  for (const du of [-Math.floor(halfW * 0.5), 0, Math.floor(halfW * 0.5)]) {
    stamp(uCenter + du, yBase, -1, uCenter + du, yBase + height, -1, P.bronze, MAT_BRASS);
  }
  stamp(uCenter - halfW, yBase + Math.floor(height * 0.52), -1, uCenter + halfW, yBase + Math.floor(height * 0.52), -1, P.gilt, MAT_BRASS);

  // Register glassPane cleanly centered inside cleared air reveal at d = -3.5 (zero mullion/jamb occlusion)
  const wM = r4((halfW * 2 - 2) * VOXEL_M);
  const hM = r4((height - 2) * VOXEL_M);
  const yMid = yBase + height * 0.5;
  glassSpecs.push({
    x: isSide ? plane - sign * 3.5 : uCenter + 0.5,
    y: yMid,
    z: isSide ? uCenter + 0.5 : plane - sign * 3.5,
    rotY: isSide ? Math.PI * 0.5 : 0,
    size: [wM, hM],
    tint: 0x9ac4cf,
  });
}

function stampWallLantern(g, x, y, z, dx, dz, P) {
  if (dx !== 0) {
    g.box(Math.min(x, x + dx * 5), y + 5, z, Math.max(x, x + dx * 5), y + 6, z, P.iron, MAT_IRON);
  }
  if (dz !== 0) {
    g.box(x, y + 5, Math.min(z, z + dz * 5), x, y + 6, Math.max(z, z + dz * 5), P.iron, MAT_IRON);
  }
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.bronze, MAT_FORGED);
  g.box(x - 2, y + 1, z - 2, x + 2, y + 4, z + 2, P.pal.lanternCore, MAT_LAMP);
  g.box(x - 2, y + 5, z - 2, x + 2, y + 5, z + 2, P.gilt, MAT_BRASS);
  g.box(x - 1, y + 6, z - 1, x + 1, y + 7, z + 1, P.iron, MAT_IRON);
}

function stampBalanceScaleEmblem(g, cx, cy, z, P) {
  g.box(cx - 2, cy - 2, z, cx + 2, cy, z + 2, P.gilt, MAT_BRASS);
  g.box(cx - 1, cy, z, cx + 1, cy + 12, z + 2, P.gilt, MAT_BRASS);
  g.box(cx - 14, cy + 9, z, cx + 14, cy + 10, z + 2, P.gilt, MAT_BRASS);
  g.box(cx - 2, cy + 12, z, cx + 2, cy + 14, z + 2, P.bronze, MAT_FORGED);
  for (const s of [-1, 1]) {
    const px = cx + s * 12;
    g.box(px, cy + 3, z + 1, px, cy + 9, z + 2, P.bronze, MAT_FORGED);
    g.box(px - 4, cy + 1, z, px + 4, cy + 2, z + 3, P.gilt, MAT_BRASS);
    g.box(px - 3, cy, z, px + 3, cy, z + 2, P.bronze, MAT_FORGED);
  }
}

function stampClassicalColumn(g, cx, cz, yBase, yTop, P) {
  g.box(cx - 5, yBase, cz - 5, cx + 5, yBase + 5, cz + 5, P.quoinDark, MAT_ASHLAR);
  g.box(cx - 4, yBase + 6, cz - 4, cx + 4, yBase + 8, cz + 4, P.cornice, MAT_ASHLAR);
  g.box(cx - 3, yBase + 9, cz - 2, cx + 3, yTop - 7, cz + 2, P.pilaster, MAT_ASHLAR);
  g.box(cx - 2, yBase + 9, cz - 3, cx + 2, yTop - 7, cz + 3, P.pilaster, MAT_ASHLAR);
  g.box(cx - 4, yTop - 6, cz - 4, cx + 4, yTop - 6, cz + 4, P.bronze, MAT_BRASS);
  g.box(cx - 4, yTop - 5, cz - 4, cx + 4, yTop - 3, cz + 4, P.pilaster, MAT_ASHLAR);
  g.box(cx - 5, yTop - 2, cz - 5, cx + 5, yTop, cz + 5, P.cornice, MAT_ASHLAR);
}

function stampDryForecourtBasin(g, bx, bz, yBase, P) {
  // Dry empty closed-shell carved limestone forecourt basin (0 static water voxels)
  g.box(bx - 12, yBase, bz - 6, bx + 12, yBase + 6, bz + 6, P.quoinLight, MAT_ASHLAR);
  g.box(bx - 13, yBase + 6, bz - 7, bx + 13, yBase + 7, bz + 7, P.cornice, MAT_ASHLAR);
  // Carve dry closed basin interior (bottom closed shell stays solid at yBase..yBase+1)
  g.clearBox(bx - 9, yBase + 2, bz - 3, bx + 9, yBase + 7, bz + 3);
  g.box(bx - 9, yBase + 1, bz - 3, bx + 9, yBase + 1, bz + 3, P.plinthMidXZ, MAT_STONE);
  // Rear stone stele & bronze lion spout nozzle
  g.box(bx - 3, yBase + 2, bz - 6, bx + 3, yBase + 12, bz - 4, P.pilaster, MAT_ASHLAR);
  g.box(bx - 4, yBase + 12, bz - 7, bx + 4, yBase + 13, bz - 3, P.cornice, MAT_ASHLAR);
  g.box(bx - 1, yBase + 9, bz - 4, bx + 1, yBase + 10, bz - 2, P.gilt, MAT_BRASS);
}

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function buildKineticSubmeshes(P, opts, finPivot, signPivot, gatePivot) {
  // 1. Rotating Four-Realms Gilt-Brass Balance & Compass Finial (compact 14x12x14 grid, 0 matte_voxel)
  const fg = grid(14, 12, 14, VOXEL_M);
  fg.box(6, 0, 6, 7, 11, 7, P.gilt, MAT_BRASS);
  fg.box(1, 5, 6, 12, 6, 7, P.gilt, MAT_BRASS);
  fg.box(6, 5, 1, 7, 6, 12, P.gilt, MAT_BRASS);
  fg.box(1, 3, 5, 2, 4, 8, P.bronze, MAT_FORGED);
  fg.box(11, 3, 5, 12, 4, 8, P.bronze, MAT_FORGED);
  fg.box(5, 9, 5, 8, 10, 8, P.gilt, MAT_BRASS);
  const finHandle = finish(`${entryId}_compass_finial`, fg, opts);

  // 2. Swinging Gilt-Framed Exchange Rate Signboard (12x12x4)
  const sg = grid(12, 12, 4, VOXEL_M);
  sg.box(2, 9, 1, 3, 11, 2, P.iron, MAT_IRON);
  sg.box(8, 9, 1, 9, 11, 2, P.iron, MAT_IRON);
  sg.box(0, 0, 1, 11, 9, 2, P.iron, MAT_FORGED);
  sg.box(1, 1, 1, 10, 8, 2, P.oak, MAT_TIMBER);
  sg.box(3, 3, 0, 8, 6, 3, P.gilt, MAT_BRASS);
  const signHandle = finish(`${entryId}_rate_signboard`, sg, opts);

  // 3. Operable Gilt-Brass & Iron Teller Security Gate Leaf (folded open clear of walkthrough)
  const gg = grid(4, 38, 14, VOXEL_M);
  gg.box(1, 0, 0, 2, 37, 1, P.iron, MAT_IRON);
  gg.box(1, 0, 12, 2, 37, 13, P.iron, MAT_IRON);
  gg.box(1, 0, 0, 2, 2, 13, P.iron, MAT_IRON);
  gg.box(1, 35, 0, 2, 37, 13, P.gilt, MAT_BRASS);
  for (const gz of [4, 7, 10]) {
    gg.box(1, 3, gz, 2, 34, gz, P.gilt, MAT_BRASS);
  }
  gg.box(1, 18, 1, 2, 19, 12, P.bronze, MAT_FORGED);
  const gateHandle = finish(`${entryId}_vault_gate`, gg, opts);

  return [
    { name: FINIAL_NODE, pivot: finPivot, buffers: finHandle?.object3D?.buffers || [] },
    { name: SIGN_NODE, pivot: signPivot, buffers: signHandle?.object3D?.buffers || [] },
    { name: GATE_NODE, pivot: gatePivot, buffers: gateHandle?.object3D?.buffers || [] },
  ];
}

function _buildKineticMeshChildren(childName, buffers) {
  return (buffers || []).map((b) => {
    const pos = b?.positions;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    if (pos && pos.length >= 3) {
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const hasBounds = Number.isFinite(minX) && minX < maxX && minY < maxY && minZ < maxZ;
    return {
      name: b.name || b.materialKey || childName,
      type: 'Mesh',
      isObject3D: true,
      isMesh: true,
      materialKey: b.materialKey,
      geometry: {
        attributes: {
          position: { array: pos, count: pos ? pos.length / 3 : 0, itemSize: 3 },
        },
        ...(hasBounds ? {
          boundingBox: {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            isEmpty: () => false,
          },
          computeBoundingBox() {},
        } : {}),
      },
    };
  });
}

function mountNamedKineticChildren(handle, submeshes) {
  const obj = handle?.object3D;
  if (!obj) return;
  if (!Array.isArray(obj.children)) obj.children = [];
  const namedMap = new Map();
  for (const sm of submeshes) {
    const ch = {
      name: sm.name,
      type: 'Group',
      position: _makeVec3(sm.pivot[0], sm.pivot[1], sm.pivot[2]),
      quaternion: _makeQuat(0, 0, 0, 1),
      updateMatrix() {},
      buffers: sm.buffers,
      children: _buildKineticMeshChildren(sm.name, sm.buffers),
    };
    obj.children.push(ch);
    namedMap.set(sm.name, ch);
  }
  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => namedMap.get(name) || (origGet ? origGet(name) : null);
}

function _buildDryRaw(buildId = entryId, ctx = {}) {
  if (buildId && typeof buildId === 'object' && !Array.isArray(buildId)) {
    ctx = buildId;
    buildId = entryId;
  }
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const grade = GRADE;
  const plate = PLATE;

  // 1. Solid Grounded Foundation Plinth (y = 0..grade) with undulating coastal moss
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDarkXY, MAT_STONE);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, 5, PLINTH_Z1 - 2, P.plinthMidXZ, MAT_STONE);
  g.box(a - 4, 6, c - 4, b + 4, grade, d + 4, P.plinthTrim, MAT_ASHLAR);

  for (let x = PLINTH_X0; x <= PLINTH_X1; x += 6) {
    const hF = Math.max(0, Math.round(1.2 + Math.sin(x * 0.14) * 1.1));
    const hR = Math.max(0, Math.round(1.1 + Math.cos(x * 0.17) * 1.0));
    if (hF > 0) g.box(x, 0, PLINTH_Z1, Math.min(PLINTH_X1, x + 3), hF, PLINTH_Z1, x % 12 === 0 ? P.mossA : P.mossB, MAT_FOLIAGE);
    if (hR > 0) g.box(x, 0, PLINTH_Z0, Math.min(PLINTH_X1, x + 3), hR, PLINTH_Z0, x % 12 === 0 ? P.mossB : P.mossA, MAT_FOLIAGE);
  }
  for (let z = PLINTH_Z0; z <= PLINTH_Z1; z += 6) {
    const hL = Math.max(0, Math.round(1.1 + Math.sin(z * 0.16) * 1.0));
    const hR = Math.max(0, Math.round(1.1 + Math.cos(z * 0.15) * 1.0));
    if (hL > 0) g.box(PLINTH_X0, 0, z, PLINTH_X0, hL, Math.min(PLINTH_Z1, z + 3), z % 12 === 0 ? P.mossA : P.mossB, MAT_FOLIAGE);
    if (hR > 0) g.box(PLINTH_X1, 0, z, PLINTH_X1, hR, Math.min(PLINTH_Z1, z + 3), z % 12 === 0 ? P.mossB : P.mossA, MAT_FOLIAGE);
  }

  // 2. Main 2-Story Structural Stone Shell (orthogonal xy/zy painted sandstone ashlar)
  g.box(a, grade + 1, c, b, plate, c + 5, P.wallXY, MAT_ASHLAR);
  g.box(a, grade + 1, d - 5, b, plate, d, P.wallXY, MAT_ASHLAR);
  g.box(a, grade + 1, c + 6, a + 5, plate, d - 6, P.wallZY, MAT_ASHLAR);
  g.box(b - 5, grade + 1, c + 6, b, plate, d - 6, P.wallZY, MAT_ASHLAR);

  // Ground-floor checkered sandstone exchange floor (y = grade)
  for (let x = a + 6; x <= b - 6; x += 12) {
    for (let z = c + 6; z <= d - 6; z += 12) {
      const alt = (Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0;
      g.box(x, grade, z, Math.min(b - 6, x + 11), grade, Math.min(d - 6, z + 11), alt ? P.floorLight : P.floorWarm, MAT_ASHLAR);
    }
  }

  // 3. Four-Side Rusticated Ground Floor + Belt Course + Dentiled Cornice
  const fFront = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  stampRusticatedCourse(fFront, a + 6, b - 6, grade + 1, 65, P.wallXY, P.wallMidXY);
  stampRusticatedCourse(fRear, a + 6, b - 6, grade + 1, 65, P.wallXY, P.wallMidXY);
  stampRusticatedCourse(fLeft, c + 6, d - 6, grade + 1, 65, P.wallZY, P.wallMidZY);
  stampRusticatedCourse(fRight, c + 6, d - 6, grade + 1, 65, P.wallZY, P.wallMidZY);

  for (const f of [fFront, fRear]) {
    f(a - 2, 66, 0, b + 2, 68, 2, P.quoinLight, MAT_ASHLAR);
    f(a - 3, 69, 0, b + 3, 71, 4, P.cornice, MAT_ASHLAR);
    f(a - 2, 72, 0, b + 2, 73, 2, P.pilaster, MAT_ASHLAR);
  }
  for (const f of [fLeft, fRight]) {
    f(c - 2, 66, 0, d + 2, 68, 2, P.quoinLight, MAT_ASHLAR);
    f(c - 3, 69, 0, d + 3, 71, 4, P.cornice, MAT_ASHLAR);
    f(c - 2, 72, 0, d + 2, 73, 2, P.pilaster, MAT_ASHLAR);
  }

  for (const f of [fFront, fRear]) {
    f(a - 2, 117, 0, b + 2, 119, 2, P.pilaster, MAT_ASHLAR);
    f(a - 3, 120, 0, b + 3, 122, 3, P.quoinLight, MAT_ASHLAR);
    for (let u = a - 2; u <= b + 2; u += 4) {
      f(u, 121, 3, Math.min(b + 2, u + 1), 123, 5, P.cornice, MAT_ASHLAR);
    }
    f(a - 4, 124, 0, b + 4, 128, 5, P.cornice, MAT_ASHLAR);
  }
  for (const f of [fLeft, fRight]) {
    f(c - 2, 117, 0, d + 2, 119, 2, P.pilaster, MAT_ASHLAR);
    f(c - 3, 120, 0, d + 3, 122, 3, P.quoinLight, MAT_ASHLAR);
    for (let u = c - 2; u <= d + 2; u += 4) {
      f(u, 121, 3, Math.min(d + 2, u + 1), 123, 5, P.cornice, MAT_ASHLAR);
    }
    f(c - 4, 124, 0, d + 4, 128, 5, P.cornice, MAT_ASHLAR);
  }

  stampQuoins(g, a, c, -1, -1, grade + 1, 119, P);
  stampQuoins(g, b, c, 1, -1, grade + 1, 119, P);
  stampQuoins(g, a, d, -1, 1, grade + 1, 119, P);
  stampQuoins(g, b, d, 1, 1, grade + 1, 119, P);

  // 4. Front Facade: Monumental 4-Column Pedimented Portico + Twin Dry Forecourt Basins
  g.box(50, 4, 152, 162, grade, 171, P.plinthTrim, MAT_ASHLAR);
  // Walkable central entrance steps (rise=2, run=4) between middle portico columns onto open street-level apron (z=173..177)
  g.clearBox(90, 7, 168, 122, grade, 171);
  g.box(90, 4, 168, 122, 6, 171, P.cornice, MAT_ASHLAR);
  g.box(90, 4, 172, 122, 4, 174, P.plinthTrim, MAT_ASHLAR);
  g.clearBox(58, 4, 175, 154, grade + 2, 177);
  // Flanking stair cheek-walls with gilt-bronze braziers (set flush to z=172 so z=173..177 stays open to street)
  for (const sx of [52, 155]) {
    g.box(sx, 4, 169, sx + 5, 16, 172, P.quoinLight, MAT_ASHLAR);
    g.box(sx - 1, 17, 168, sx + 6, 18, 173, P.cornice, MAT_ASHLAR);
    g.box(sx + 1, 19, 170, sx + 4, 21, 172, P.bronze, MAT_FORGED);
    g.box(sx + 2, 22, 170, sx + 3, 25, 171, P.pal.lanternCore, MAT_LAMP);
  }

  // Twin dry closed-shell forecourt limestone basins on West/East terrace corners (0 static water)
  stampDryForecourtBasin(g, 30, 163, grade, P);
  stampDryForecourtBasin(g, 182, 163, grade, P);

  // Wrought-iron scroll bracket on front-right portico column supporting swinging `caravan_rate_signboard`
  g.box(156, 46, 168, 162, 48, 174, P.iron, MAT_IRON);
  g.box(156, 40, 168, 158, 46, 170, P.iron, MAT_IRON);

  // Four monumental classical columns supporting front portico
  for (const colX of [58, 84, 128, 154]) {
    stampClassicalColumn(g, colX, 166, grade + 1, 117, P);
  }
  g.box(50, 118, 152, 162, 126, 172, P.pilaster, MAT_ASHLAR);
  g.clearBox(58, 118, 154, 154, 121, 165);
  g.box(49, 122, 172, 163, 123, 173, P.gilt, MAT_BRASS);
  for (let x = 50; x <= 162; x += 4) {
    g.box(x, 124, 172, Math.min(162, x + 1), 125, 174, P.cornice, MAT_ASHLAR);
  }
  g.box(48, 126, 151, 164, 128, 174, P.cornice, MAT_ASHLAR);

  // Classical triangular pediment with sculpted bronze balance-scale emblem
  for (let dy = 0; dy <= 18; dy += 1) {
    const inset = dy * 3;
    const x0 = 50 + inset;
    const x1 = 162 - inset;
    if (x0 > x1) break;
    g.box(x0, 129 + dy, 153, x1, 129 + dy, 170, P.wallShade, MAT_ASHLAR);
    g.box(x0 - 2, 129 + dy, 170, x0 + 2, 130 + dy, 174, P.cornice, MAT_ASHLAR);
    g.box(x1 - 2, 129 + dy, 170, x1 + 2, 130 + dy, 174, P.cornice, MAT_ASHLAR);
    g.box(x0 - 2, 130 + dy, 146, x1 + 2, 131 + dy, 172, P.roof, MAT_TILE);
  }
  g.clearBox(68, 129, 168, 144, 141, 170);
  g.box(68, 129, 167, 144, 141, 167, P.wallShadow, MAT_STONE);
  stampBalanceScaleEmblem(g, CX, 131, 168, P);

  // Clear monumental main portal (width = 45 voxels = 2.8125m, height = 56 voxels = 3.50m)
  g.clearBox(84, grade + 1, d - 6, 128, grade + 56, d + 4);
  archRing(fFront, { center: CX, spring: 44, radius: 22, thickness: 5, depth: 5, stone: P.pilaster, joint: P.wallShadow, key: P.gilt });
  for (const jx of [81, 129]) {
    g.box(jx, grade + 1, d - 5, jx + 2, 46, d + 3, P.pilaster, MAT_ASHLAR);
  }
  // Right static folded oak-and-bronze portal leaf recessed cleanly inside jamb
  g.box(126, grade + 1, d - 5, 128, 56, d - 1, P.oak, MAT_TIMBER);
  for (const hy of [18, 36, 50]) {
    g.box(126, hy, d - 5, 128, hy + 1, d - 1, P.bronze, MAT_BRASS);
  }

  // Front flanking ground-floor & upper-floor bays + upper center gallery windows
  for (const bx of [36, 176]) {
    steppedPier(fFront, { center: bx - 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fFront, { center: bx + 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fFront, { center: bx, spring: 44, radius: 11, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampTellerWindow(g, 'front', d, bx, 20, 26, 8, false, 1, P, glassSpecs);
    fFront(bx - 13, 74, 0, bx - 10, 116, 3, P.pilaster, MAT_ASHLAR);
    fFront(bx + 10, 74, 0, bx + 13, 116, 3, P.pilaster, MAT_ASHLAR);
    stampTellerWindow(g, 'front', d, bx, 84, 24, 7, false, 1, P, glassSpecs);
    stampWallLantern(g, bx, 58, d + 5, 0, -1, P);
  }
  for (const wx of [71, 106, 141]) {
    stampTellerWindow(g, 'front', d, wx, 82, 26, 7, false, 1, P, glassSpecs);
  }

  // Four-realm heraldic silk banners anchored cleanly onto solid column shafts with 3-pin brass collar brackets
  const realmTints = [0x8f3326, 0x295678, 0x2f6b4e, 0xb8862d];
  const bannerXs = [58, 84, 128, 154];
  for (let i = 0; i < bannerXs.length; i += 1) {
    const bx = bannerXs[i];
    // Horizontal brass crossbar tied directly into column necking + 3 ornamental pin collars (t = -0.4, 0, +0.4)
    g.box(bx - 6, 111, 169, bx + 6, 112, 173, P.gilt, MAT_BRASS);
    for (const du of [-4, 0, 4]) {
      g.box(bx + du, 110, 172, bx + du, 113, 174, P.iron, MAT_FORGED);
    }
    clothSpecs.push({
      x: bx + 0.5,
      y: 93.0,
      z: 173.2,
      size: [0.68, 2.25],
      tint: realmTints[i],
      pin: 'top',
      amplitude: 0.06,
      phase: +(i * 0.9).toFixed(3),
    });
  }

  // 5. Left & Right Side Facades (3-bay rusticated arcade + recessed teller windows + pilasters)
  const sideBays = [54, 91, 128];
  const sidePiers = [36, 72, 110, 146];
  for (const [faceName, plane, sign] of [['left', a, -1], ['right', b, 1]]) {
    const fSide = typedWallFrame(g, faceName, plane, MAT_ASHLAR);
    for (const pz of sidePiers) {
      steppedPier(fSide, { center: pz, base: grade + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
      fSide(pz - 3, 74, 0, pz + 3, 116, 3, P.pilaster, MAT_ASHLAR);
      fSide(pz - 4, 74, 0, pz + 4, 76, 4, P.cornice, MAT_ASHLAR);
      fSide(pz - 4, 114, 0, pz + 4, 116, 4, P.cornice, MAT_ASHLAR);
    }
    for (const bz of sideBays) {
      archRing(fSide, { center: bz, spring: 46, radius: 13, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
      if (faceName === 'left' && bz === 54) {
        fSide(bz - 8, 20, -1, bz + 8, 44, 2, P.quoinDark, MAT_ASHLAR);
        fSide(bz - 6, 26, 2, bz + 6, 38, 3, P.bronze, MAT_FORGED);
      } else {
        stampTellerWindow(g, faceName, plane, bz, 20, 26, 9, true, sign, P, glassSpecs);
      }
      stampTellerWindow(g, faceName, plane, bz, 84, 24, 8, true, sign, P, glassSpecs);
      stampWallLantern(g, plane + sign * 5, 58, bz, -sign, 0, P);
    }
  }

  // 6. Rear Facade: Fortified Bullion-Cart Loading Portico with Iron Portcullis Frame
  g.box(72, 4, 6, 140, grade, 30, P.plinthMidXZ, MAT_STONE);
  for (let step = 0; step < 4; step += 1) {
    g.box(80, 4 + step, 5 + step, 132, 4 + step, 5 + step, P.plinthTrim, MAT_ASHLAR);
  }
  g.box(72, grade + 1, 10, 140, 70, 30, P.wallMidXY, MAT_ASHLAR);
  g.clearBox(84, grade + 1, 10, 128, 62, 35);
  for (const px of [72, 134]) {
    g.box(px, grade + 1, 10, px + 6, 70, 16, P.quoinDark, MAT_ASHLAR);
  }
  const fPortico = typedWallFrame(g, 'rear', 10, MAT_ASHLAR);
  archRing(fPortico, { center: CX, spring: 42, radius: 22, thickness: 5, depth: 5, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  g.box(70, 68, 8, 142, 71, 31, P.cornice, MAT_ASHLAR);
  for (let x = 72; x <= 136; x += 12) {
    g.box(x, 72, 9, x + 7, 77, 13, P.quoinLight, MAT_ASHLAR);
  }
  for (let x = 86; x <= 126; x += 5) {
    g.box(x, 46, 12, x + 1, 63, 13, P.iron, MAT_IRON);
    g.box(x, 44, 12, x, 45, 13, P.bronze, MAT_FORGED);
  }
  for (const py of [48, 55, 61]) {
    g.box(84, py, 12, 128, py + 1, 13, P.iron, MAT_IRON);
  }
  for (const bx of [74, 138]) {
    g.box(bx - 1, grade + 1, 7, bx + 1, grade + 11, 9, P.iron, MAT_IRON);
    g.box(bx - 1, grade + 12, 7, bx + 1, grade + 13, 9, P.bronze, MAT_BRASS);
  }

  for (const bx of [42, 170]) {
    steppedPier(fRear, { center: bx - 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fRear, { center: bx + 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fRear, { center: bx, spring: 44, radius: 11, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampTellerWindow(g, 'rear', c, bx, 22, 24, 8, false, -1, P, glassSpecs);
    fRear(bx - 13, 74, 0, bx - 10, 116, 3, P.pilaster, MAT_ASHLAR);
    fRear(bx + 10, 74, 0, bx + 13, 116, 3, P.pilaster, MAT_ASHLAR);
    stampTellerWindow(g, 'rear', c, bx, 84, 24, 7, false, -1, P, glassSpecs);
    stampWallLantern(g, bx, 58, c - 5, 0, 1, P);
  }
  for (const wx of [86, 106, 126]) {
    fRear(wx - 10, 74, 0, wx - 8, 116, 3, P.pilaster, MAT_ASHLAR);
    stampTellerWindow(g, 'rear', c, wx, 84, 24, 6, false, -1, P, glassSpecs);
  }
  fRear(134, 74, 0, 136, 116, 3, P.pilaster, MAT_ASHLAR);

  // 7. True 2-Story Walkable Interior
  g.box(a + 6, grade + 1, 78, b - 6, FLOOR2_Y - 5, 83, P.wallShade, MAT_ASHLAR);
  g.clearBox(92, grade + 1, 78, 120, 56, 83);
  g.box(90, grade + 1, 77, 91, 58, 84, P.quoinDark, MAT_ASHLAR);
  g.box(121, grade + 1, 77, 122, 58, 84, P.quoinDark, MAT_ASHLAR);
  g.box(90, 57, 77, 122, 59, 84, P.iron, MAT_IRON);

  // Public Exchange Hall teller counter & bronze teller cages
  g.box(44, grade + 1, 104, 148, grade + 15, 112, P.oak, MAT_TIMBER);
  g.box(43, grade + 16, 103, 149, grade + 17, 113, P.plankLight, MAT_TIMBER);
  for (let x = 46; x <= 146; x += 16) {
    g.box(x, grade + 18, 107, x + 1, grade + 34, 108, P.bronze, MAT_FORGED);
    if (x + 14 <= 146) {
      g.box(x + 2, grade + 33, 107, x + 14, grade + 34, 108, P.gilt, MAT_BRASS);
      g.box(x + 8, grade + 18, 108, x + 8, grade + 24, 108, P.gilt, MAT_BRASS);
      g.box(x + 5, grade + 23, 108, x + 11, grade + 23, 108, P.gilt, MAT_BRASS);
    }
  }

  // Bullion Vault strongboxes
  for (const bx of [52, 68, 142, 158]) {
    g.box(bx - 5, grade + 1, 44, bx + 5, grade + 9, 52, P.oak, MAT_TIMBER);
    g.box(bx - 5, grade + 4, 44, bx + 5, grade + 5, 52, P.iron, MAT_IRON);
    g.box(bx - 2, grade + 10, 46, bx + 2, grade + 12, 50, P.gilt, MAT_BRASS);
  }

  // Second-floor timber joist slab + central skylight atrium + oak railing
  g.box(a + 6, 70, c + 6, b - 6, 72, d - 6, P.oak, MAT_TIMBER);
  g.box(a + 6, 73, c + 6, b - 6, 73, d - 6, P.plank, MAT_TIMBER);
  g.clearBox(88, 70, 104, 124, 73, 130);
  for (let x = 87; x <= 125; x += 6) {
    g.box(x, FLOOR2_Y, 103, x, FLOOR2_Y + 13, 103, P.oak, MAT_TIMBER);
    g.box(x, FLOOR2_Y, 131, x, FLOOR2_Y + 13, 131, P.oak, MAT_TIMBER);
  }
  for (let z = 103; z <= 131; z += 6) {
    g.box(87, FLOOR2_Y, z, 87, FLOOR2_Y + 13, z, P.oak, MAT_TIMBER);
    g.box(125, FLOOR2_Y, z, 125, FLOOR2_Y + 13, z, P.oak, MAT_TIMBER);
  }
  g.box(87, FLOOR2_Y + 14, 103, 125, FLOOR2_Y + 15, 103, P.plankLight, MAT_TIMBER);
  g.box(87, FLOOR2_Y + 14, 131, 125, FLOOR2_Y + 15, 131, P.plankLight, MAT_TIMBER);
  g.box(87, FLOOR2_Y + 14, 103, 87, FLOOR2_Y + 15, 131, P.plankLight, MAT_TIMBER);
  g.box(125, FLOOR2_Y + 14, 103, 125, FLOOR2_Y + 15, 131, P.plankLight, MAT_TIMBER);

  // Carved East L-Shaped Staircase (pure rise=2, run=4, width=18 -> 26.6 deg, LOD0 & LOD1 walkable)
  // Flight 1A north along east wall (20 steps: z=132..53, y=10..48), NE landing (x=172..189, z=36..52, y=48), Flight 1B west (13 steps: x=171..120, y=50..73)
  g.clearBox(172, 24, 78, 189, FLOOR2_Y - 1, 83);
  g.clearBox(172, 70, 36, 189, 73, 114);
  g.clearBox(120, 70, 36, 171, 73, 52);
  for (let s = 0; s < 20; s += 1) {
    const zHi = 132 - s * 4;
    const zLo = zHi - 3;
    const yTop = grade + (s + 1) * 2;
    const yBot = Math.max(grade + 1, yTop - 4);
    g.box(172, yBot, zLo, 189, yTop, zHi, s % 2 === 0 ? P.oak : P.plank, MAT_TIMBER);
  }
  g.box(172, 44, 36, 189, 48, 52, P.oak, MAT_TIMBER);
  for (let s = 0; s < 13; s += 1) {
    const xHi = 171 - s * 4;
    const xLo = xHi - 3;
    const yTop = Math.min(FLOOR2_Y - 1, 48 + (s + 1) * 2);
    const yBot = yTop - 4;
    g.box(xLo, yBot, 36, xHi, yTop, 52, s % 2 === 0 ? P.oak : P.plank, MAT_TIMBER);
  }

  // Second-floor Assay Room partition wall & desks
  g.box(72, FLOOR2_Y, c + 6, 75, plate - 2, d - 6, P.plaster, MAT_PLASTER);
  g.clearBox(72, FLOOR2_Y, 84, 75, FLOOR2_Y + 44, 108);
  g.box(71, FLOOR2_Y, 82, 76, FLOOR2_Y + 46, 83, P.oak, MAT_TIMBER);
  g.box(71, FLOOR2_Y, 109, 76, FLOOR2_Y + 46, 110, P.oak, MAT_TIMBER);
  g.box(71, FLOOR2_Y + 45, 82, 76, FLOOR2_Y + 47, 110, P.oak, MAT_TIMBER);

  g.box(134, FLOOR2_Y, 64, 154, FLOOR2_Y + 11, 78, P.oak, MAT_TIMBER);
  g.box(133, FLOOR2_Y + 12, 63, 155, FLOOR2_Y + 13, 79, P.plankLight, MAT_TIMBER);
  g.box(42, FLOOR2_Y, 96, 58, FLOOR2_Y + 11, 116, P.oak, MAT_TIMBER);
  g.box(41, FLOOR2_Y + 12, 95, 59, FLOOR2_Y + 13, 117, P.plankLight, MAT_TIMBER);

  // Warm interior hanging chandeliers & subtle backlit interior sconces
  for (const [lx, ly, lz] of [[CX, 62, 118], [CX, 62, 56], [CX, 122, 116], [48, 122, 92], [164, 122, 92], [CX, 164, CZ]]) {
    g.box(lx, ly + 4, lz, lx, ly + 7, lz, P.iron, MAT_IRON);
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronze, MAT_FORGED);
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternWarm, MAT_LAMP);
  }

  // 8. Hipped Terracotta Roof (y = 129..156) + Glazed Verdigris Clerestory Cupola (y = 154..179)
  const rx0 = a - 6;
  const rx1 = b + 6;
  const rz0 = c - 6;
  const rz1 = d + 6;
  const hipHeight = 27;
  for (let dy = 0; dy <= hipHeight; dy += 1) {
    const insetX = Math.round(dy * 2.0);
    const insetZ = Math.round(dy * 1.35);
    const x0 = rx0 + insetX;
    const x1 = rx1 - insetX;
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (x0 >= x1 || z0 >= z1) break;
    const y = plate + 1 + dy;
    g.box(x0, y, z0, x1, y, z1, P.roof, MAT_TILE);
    if (dy > 1 && x1 - x0 > 12 && z1 - z0 > 12) {
      g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
    g.box(x0, y, z0, x0 + 2, y + 1, z0 + 2, P.ridge, MAT_BRASS);
    g.box(x1 - 2, y, z0, x1, y + 1, z0 + 2, P.ridge, MAT_BRASS);
    g.box(x0, y, z1 - 2, x0 + 2, y + 1, z1, P.ridge, MAT_BRASS);
    g.box(x1 - 2, y, z1 - 2, x1, y + 1, z1, P.ridge, MAT_BRASS);
  }

  const lx0 = 70;
  const lx1 = 142;
  const lz0 = 68;
  const lz1 = 114;
  g.box(lx0 - 2, 152, lz0 - 2, lx1 + 2, 155, lz1 + 2, P.cornice, MAT_ASHLAR);
  g.box(lx0, 156, lz0, lx1, 171, lz1, P.verdigris, MAT_TILE);
  g.clearBox(lx0 + 3, 152, lz0 + 3, lx1 - 3, 171, lz1 - 3);

  // Clerestory lantern glazed bays: mullions strictly on outer plane, glassPanes recessed 2 vox inward (0% occlusion)
  for (const bx of [81, 97, 115, 131]) {
    for (const [lz, inward] of [[lz0, 1], [lz1, -1]]) {
      g.clearBox(bx - 5, 157, lz - 2, bx + 5, 169, lz + 2);
      g.box(bx, 157, lz, bx, 169, lz, P.gilt, MAT_BRASS);
      glassSpecs.push({
        x: bx + 0.5,
        y: 163,
        z: lz + inward * 2.2,
        rotY: 0,
        size: [r4(9 * VOXEL_M), r4(11 * VOXEL_M)],
        tint: 0x9ec9cf,
      });
    }
  }
  for (const bz of [80, 102]) {
    for (const [lx, inward] of [[lx0, 1], [lx1, -1]]) {
      g.clearBox(lx - 2, 157, bz - 6, lx + 2, 169, bz + 6);
      g.box(lx, 157, bz, lx, 169, bz, P.gilt, MAT_BRASS);
      glassSpecs.push({
        x: lx + inward * 2.2,
        y: 163,
        z: bz + 0.5,
        rotY: Math.PI * 0.5,
        size: [r4(11 * VOXEL_M), r4(11 * VOXEL_M)],
        tint: 0x9ec9cf,
      });
    }
  }

  g.box(lx0 - 3, 171, lz0 - 3, lx1 + 3, 172, lz1 + 3, P.verdigris, MAT_TILE);
  for (let dy = 0; dy <= 6; dy += 1) {
    const ix = dy * 4;
    const iz = dy * 3;
    g.box(lx0 - 2 + ix, 173 + dy, lz0 - 2 + iz, lx1 + 2 - ix, 173 + dy, lz1 + 2 - iz, dy % 2 === 0 ? P.verdigris : P.roofSub, MAT_TILE);
  }
  g.box(88, 179, CZ - 1, 124, 179, CZ + 1, P.gilt, MAT_BRASS);
  for (const fx of [88, 124]) {
    g.box(fx - 1, 179, CZ - 1, fx + 1, 181, CZ + 1, P.gilt, MAT_BRASS);
  }
  // Central bronze cupola socket pedestal supporting rotating `exchange_compass_finial`
  g.box(CX - 2, 179, CZ - 2, CX + 2, 179, CZ + 2, P.bronze, MAT_FORGED);

  // 9. True Hollow Counting-House Chimney Flue (left-rear x = 22..34, z = 38..50)
  g.box(22, grade + 1, 38, 34, 168, 50, P.quoinDark, MAT_ASHLAR);
  g.box(20, 169, 36, 36, 171, 52, P.cornice, MAT_ASHLAR);
  g.box(21, 172, 37, 35, 173, 51, P.quoinLight, MAT_ASHLAR);
  g.box(22, 174, 38, 34, 174, 50, P.bronze, MAT_BRASS);
  g.clearBox(25, 14, 41, 31, 174, 47);
  g.clearBox(32, grade + 2, 41, 34, grade + 18, 47);
  g.box(26, grade + 2, 42, 30, grade + 4, 46, P.pal.windowGlow, MAT_LAMP);
  g.clearBox(32, FLOOR2_Y + 2, 41, 34, FLOOR2_Y + 18, 47);
  g.box(26, FLOOR2_Y + 2, 42, 30, FLOOR2_Y + 4, 46, P.pal.windowGlow, MAT_LAMP);

  // Measure occupied voxel center STRICTLY AFTER all carvings and additions
  const occ = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VOXEL_M),
      r4((gy - occ.minY) * VOXEL_M),
      r4((gz - occ.cz) * VOXEL_M),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: toLocal(gs.x, gs.y, gs.z),
        rotation: Object.freeze([0, r4(gs.rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: toLocal(cs.x, cs.y, cs.z),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      })
    )
  );

  const finPivot = toLocal(CX + 0.5, 179.5, CZ + 0.5);
  const signPivot = toLocal(160.5, 40.5, 173.0);
  const gatePivot = toLocal(85.5, GRADE + 1, PLAN_D - 12);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: finPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  effectiveCtx.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined };
  const handle = finish(buildId, g, finishOpts, {
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  const submeshes = buildKineticSubmeshes(P, finishOpts, finPivot, signPivot, gatePivot);
  mountNamedKineticChildren(handle, submeshes);

  handle.entryId = buildId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0.5625, 4.625]);

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'exchange_sandstone_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.375, y: 0, z: -5.4375 }),
      max: Object.freeze({ x: 6.375, y: 0.2, z: 5.4375 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'terracotta_hip_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.375, y: 8.0, z: -5.4375 }),
      max: Object.freeze({ x: 6.375, y: 11.375, z: 5.4375 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.5625 }),
    Object.freeze({ floorId: 1, topY: 4.625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: 'north_bullion_portcullis', kind: 'street', at: Object.freeze([-0.03125, 0.3125, -5.34375]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_ne_landing', kind: 'decorative', at: Object.freeze([4.53125, 3.0625, -2.75]) }),
    Object.freeze({ id: 'f1_east_desk_top', kind: 'decorative', at: Object.freeze([2.40625, 5.5, -1.21875]) }),
    Object.freeze({ id: 'f1_west_desk_top', kind: 'decorative', at: Object.freeze([-3.46875, 5.5, 0.96875]) }),
    Object.freeze({ id: 'roof_cupola_deck', kind: 'decorative', at: Object.freeze([0.03125, 8.1875, 0.03125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'exchange_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_and_east_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.5625, 0.375, -3.875]),
            Object.freeze([5.6875, 0.375, 4]),
          ]),
        }),
        Object.freeze({
          id: 'north_and_south_plinth_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-1.8125, 0.375, -5]),
            Object.freeze([3.4375, 0.375, 4.75]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _EXCHANGE_ROOMS = [
  { roomId: 'f0_bullion_vault', floorId: 0, kind: 'storage', x: 0, z: -2.15, hx: 5.0, hz: 1.3, floorY: 0.5625, ceiling: 3.8 },
  { roomId: 'f0_exchange_hall', floorId: 0, kind: 'hall', x: 0, z: 2.2, hx: 5.0, hz: 2.6, floorY: 0.5625, ceiling: 3.8 },
  { roomId: 'f1_ledger_gallery', floorId: 1, kind: 'office', x: 1.6, z: 0, hx: 3.4, hz: 3.2, floorY: 4.625, ceiling: 3.2 },
  { roomId: 'f1_assay_room', floorId: 1, kind: 'office', x: -3.6, z: 0, hx: 1.4, hz: 3.2, floorY: 4.625, ceiling: 3.2 },
];
const _EXCHANGE_TARGETS = [
  { id: 'target_f0_bullion_vault', kind: 'room', at: [0.03125, 0.5625, -2.15625] },
  { id: 'target_f0_exchange_hall', kind: 'room', at: [0.03125, 0.5625, 0.40625] },
  { id: 'target_f1_ledger_gallery', kind: 'room', at: [1.59375, 4.625, 0.03125] },
  { id: 'target_f1_assay_room', kind: 'room', at: [-3.59375, 4.625, -0.09375] },
];
const _EXCHANGE_CONNECTORS = [
  { id: 'door_f0_vault_hall', kind: 'doorway', from: 'f0_bullion_vault', to: 'f0_exchange_hall', points: [[0, 0.5625, -1.3], [0, 0.5625, 0.2]] },
  { id: 'stair_f0_f1', kind: 'stair', from: 'f0_exchange_hall', to: 'f1_ledger_gallery' },
  { id: 'door_f1_gallery_assay', kind: 'doorway', from: 'f1_ledger_gallery', to: 'f1_assay_room', points: [[-1.4, 4.625, -0.25], [-2.6, 4.625, -0.25]] },
];
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.75, 11.375, 10.875], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [0.03125, 0.5625, 0.40625], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [2.6, 0.5625, 0.15], yaw: 0, sizeM: [5.0, 4.6, 7.2], options: ['stair_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_f0_f1_flight', kind: 'stair', widthM: 0.9, points: [[1.85, 0, 2.88], [1.85, 2.5, -2.88], [-1.85, 4.0625, -2.88]] },
    { id: 'plan_primary', kind: 'plan', use: 'landmark', rooms: _EXCHANGE_ROOMS, connectors: _EXCHANGE_CONNECTORS, targets: _EXCHANGE_TARGETS, parts: [{ id: 'finish_trim', roomId: 'f0_exchange_hall' }] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildDryRaw(...args);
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
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
  buildingMeta,
  colliders,
  architecture,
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
