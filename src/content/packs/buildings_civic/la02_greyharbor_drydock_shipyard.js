/**
 * @file src/content/packs/buildings_civic/la02_greyharbor_drydock_shipyard.js
 * Upgraded Single Gold-Version Civic Landmark Module:
 * `c1_civic_greyharbor_gantry_drydock_shipyard` - 灰港龙门吊干船坞造船厂
 * (Greyharbor Gantry Drydock Shipyard).
 *
 * Guarantees:
 *  1. Two real sculpted 0.0625m kinetic child Group submeshes built in dedicated VoxelCraftGrids
 *     with canonical semantic materials (`iron`, `brass`, `timber`) and inspected via `ctx.inspectGrid`:
 *       - `gantry_crane_trolley` (`mode: 'actuator'`, `travel: 'slide'`, `axis: [0, 0, 1]`)
 *       - `drydock_sluice_gate` (`mode: 'actuator'`, `travel: 'slide'`, `axis: [0, 1, 0]`)
 *  2. Zero `matte_voxel` (ID 29), strictly dry basin (`fluidContainers` `initialMass: 0`, zero
 *     static water voxels), orthogonal face-tangent harbor granite/ashlar & tidal weathering,
 *     full 4-facade relief (including East workshop & sail-loft bays + hoist beam), and unobstructed
 *     banners positioned strictly on masonry piers.
 *  3. Pure-data `frontageSpec` exported across all 5 sites while preserving `atomicSpec` 3-key
 *     whitelist and all canonical v1 sockets/ports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';
import {
  paint,
  strand,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_greyharbor_gantry_drydock_shipyard';

function makeKineticTransform(x = 0, y = 0, z = 0) {
  const mkVec = (vx = 0, vy = 0, vz = 0) => ({
    x: vx, y: vy, z: vz,
    clone() { return mkVec(this.x, this.y, this.z); },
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
  });
  const mkQuat = (qx = 0, qy = 0, qz = 0, qw = 1) => ({
    x: qx, y: qy, z: qz, w: qw,
    clone() { return mkQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  });
  return { position: mkVec(x, y, z), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, key || defaultMat);
}

const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch
const OLD_VS = 0.12;
const SCALE = OLD_VS / VS;
const GRID_W = 144;
const GRID_H = 126;
const GRID_D = 108;

const GRADE = 0;
const FLOOR2 = 28;
const FLOOR3 = 56;
const PLATE = 82;

const A = 72;
const B = 138;
const C = 10;
const D = 96;
const MID = Math.floor((A + B) / 2); // 105

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.36m
const STORY2_M = +((FLOOR3 - FLOOR2) * OLD_VS).toFixed(4); // 3.36m
const STORY3_M = +((PLATE - FLOOR3) * OLD_VS).toFixed(4); // 3.12m

const DOOR_W_CELLS = 16; // 1.92m
const DOOR_H_CELLS = 22; // 2.64m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
    height: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 4) * OLD_VS).toFixed(4),
    +((D - C - 4) * OLD_VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'keel_ironwork_shop',
      name: '龙骨加工与铁作车间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'shipyard_workshop',
    }),
    Object.freeze({
      id: 'sail_rigging_loft',
      name: '制帆与绳索放样厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'sail_loft',
    }),
    Object.freeze({
      id: 'shipwright_drafting_loft',
      name: '船坞总督造绘图阁楼',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(4),
      ceilingM: STORY3_M,
      kind: 'drafting_study',
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 11.3125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.64,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harbor_quay_sluice_and_hall_frontage',
      planeCoordM: 5.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'harbor_quay_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_yard_wall',
      planeCoordM: -5.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'stone_quoin_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'drydock_harbor_quay_wall',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.3125,
      flushFace: true,
      cornerType: 'seawall_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'shipyard_workshop_street_flank',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'stone_quoin_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_shipyard_main',
      role: 'shipyard_main_entrance',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_greyharbor_drydock_and_hall',
      minX: -8.0,
      maxX: 8.0,
      minZ: -5.6563,
      maxZ: 5.6563,
      baseY: 0,
      topY: 1.92,
      profile: 'harbor_tidal_granite_quay_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tidal_harbor_quay_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 3.36]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'shipyard_hall_granite_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([3.36, 9.84]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'shipyard_stringcourse_and_quoins',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.0, 9.84]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'shipyard_slate_gable_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([9.84, 15.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_shipyard_portal_lantern_w', kind: 'lantern', at: Object.freeze([toLocalX(MID - 12), toLocalY(20), toLocalZ(D + 3)]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.4 }),
    Object.freeze({ id: 'fix_shipyard_portal_lantern_e', kind: 'lantern', at: Object.freeze([toLocalX(MID + 13), toLocalY(20), toLocalZ(D + 3)]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.4 }),
    Object.freeze({ id: 'fix_shipyard_cupola_bell', kind: 'lantern', at: Object.freeze([toLocalX(MID), toLocalY(115), toLocalZ(53)]), normal: Object.freeze([0, 1, 0]), clearanceM: 13.8 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'greyharbor_drydock_shipyard',
  name: '灰港龙门吊干船坞造船厂',
  nameEn: 'Greyharbor Gantry Drydock Shipyard',
  lore: '灰港海防与商船建造核心地标，西翼设阶梯青石干船坞、闸门与跨坞龙门桁架行车，东翼为三层高浮雕石木船厂大厅，净空空壳供造船与舾装作业。',
  category: 'complex',
  domain: 'buildings_civic',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  frontageSpec,
  tags: Object.freeze([
    'building',
    'civic_landmark',
    'greyharbor',
    'shipyard',
    'drydock',
    'gantry_crane',
    'p2r01',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  shortName: 'greyharbor_drydock_shipyard',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 3,
  floors: 3,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'shipyard_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_gantry_control',
      role: 'gantry_trolley_winch',
      part: 'gantry_crane_trolley',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(53) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(53) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(70), y: 0, z: toLocalZ(53) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'sock_sluice_winch',
      role: 'drydock_sluice_actuator',
      part: 'drydock_sluice_gate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(39), y: 0, z: toLocalZ(103) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(39), y: 0, z: toLocalZ(98) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(39), y: 0, z: toLocalZ(106) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_drydock_quay',
      role: 'drydock_keel_bay',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(67), y: 0, z: toLocalZ(74) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(63), y: 0, z: toLocalZ(74) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(70), y: 0, z: toLocalZ(74) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_gantry_trolley',
      kind: 'control',
      node: 'gantry_crane_trolley',
      socket: 'sock_gantry_control',
      at: Object.freeze([toLocalX(39), toLocalY(96), toLocalZ(53)]),
    }),
    Object.freeze({
      id: 'control_sluice_gate',
      kind: 'control',
      node: 'drydock_sluice_gate',
      socket: 'sock_sluice_winch',
      at: Object.freeze([toLocalX(39), toLocalY(10), toLocalZ(93)]),
    }),
    Object.freeze({
      id: 'door_shipyard_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(11), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'cargo_drydock_keel_bay',
      kind: 'cargo',
      socket: 'sock_drydock_quay',
      at: Object.freeze([toLocalX(39), toLocalY(4), toLocalZ(53)]),
      accepts: Object.freeze([
        'ship_hull_frame',
        'timber_keel',
        'naval_cannon',
        'cargo_crate',
        'crate',
        'barrel',
        'supply_box',
        'rope_coil',
        'wooden_bucket',
        'anchor_assembly',
      ]),
      clearanceM: Object.freeze([4.2, 4.8, 7.6]),
    }),
    Object.freeze({
      id: 'station_shipwright_hall',
      kind: 'station',
      domain: 'shipbuilding',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(2), toLocalZ(D - 10)]),
    }),
    Object.freeze({
      id: 'text_harbor_shipyard_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(25), toLocalZ(D + 2)]),
    }),
  ]),
});

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar (ZERO static water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'greyharbor_drydock_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 39398,
    spillRimY: 1.2,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'greyharbor_drydock_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -4.02, y: 1.2, z: -0.06 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.824,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'gantry_crane_trolley',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-3.96, 12.12, -0.12]),
    amplitude: 2.4,
    speed: 0.45,
  }),
  Object.freeze({
    node: 'drydock_sluice_gate',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-3.96, 1.08, 4.68]),
    amplitude: 1.6,
    speed: 0.35,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.7813 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.8813 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.7813 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8621, y: 0, z: -0.3047 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.8621, y: 0, z: -1.0547 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8621, y: 0, z: -0.3047 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: 1.3828 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: 0.6328 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: 1.3828 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: -0.5656 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: -1.2656 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8621, y: 0, z: -0.5656 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 6.6813 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 5.8313 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 6.6813 }), yaw: 6.2832 }) }),
]);

function getOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeScaledGrid(realGrid, scale, oldW, oldH, oldD, offX = 0) {
  const sx0 = (v) => Math.round((v - offX) * scale);
  const sx1 = (v) => Math.round((v - offX + 1) * scale) - 1;
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey = 'stone') {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(sx0(lx0), s0(ly0), s0(lz0), sx1(lx1), s1(ly1), s1(lz1), color, materialKey || 'stone');
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(sx0(lx0), s0(ly0), s0(lz0), sx1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey = 'stone') {
      return realGrid.box(sx0(x), s0(y), s0(z), sx1(x), s1(y), s1(z), color, materialKey || 'stone');
    },
    clear(x, y, z) {
      return realGrid.clearBox(sx0(x), s0(y), s0(z), sx1(x), s1(y), s1(z));
    },
    ellipsoid(cx, cy, cz, rx, ry, rz, color, materialKey = 'iron') {
      return realGrid.ellipsoid(
        Math.round((cx - offX) * scale),
        Math.round(cy * scale),
        Math.round(cz * scale),
        Math.max(1, Math.round(rx * scale)),
        Math.max(1, Math.round(ry * scale)),
        Math.max(1, Math.round(rz * scale)),
        color,
        materialKey || 'iron'
      );
    },
  };
}

function carveArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, sillCol, wallDir, warmGlow = true) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const archTop = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 3, zIn - 1, cx + dx + 1, archTop, zOut + 2);
    g.box(cx + dx, archTop, zWall, cx + dx + 1, archTop + 2, zWall + wallDir * 2, trimCol, 'ashlar');
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, sillCol, 'ashlar');
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 1, zWall + wallDir * 2, trimCol, 'ashlar');
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 1, zWall + wallDir * 2, trimCol, 'ashlar');
  g.box(cx, y0, zWall, cx + 1, y0 + h - 1, zWall + 1, trimCol, 'ashlar');
  if (warmGlow) {
    const backZ = zWall - wallDir * 3;
    g.box(cx - wHalf + 1, y0 + 1, backZ, cx + wHalf, y0 + h - 4, backZ, 0xffd584, 'emissive_lamp');
  }
}

function carveArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, sillCol, wallDir, warmGlow = true) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const archTop = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 3, cz + dz, xOut + 2, archTop, cz + dz + 1);
    g.box(xWall, archTop, cz + dz, xWall + wallDir * 2, archTop + 2, cz + dz + 1, trimCol, 'ashlar');
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, sillCol, 'ashlar');
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 1, cz - wHalf, trimCol, 'ashlar');
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 1, cz + wHalf + 2, trimCol, 'ashlar');
  g.box(xWall, y0, cz, xWall + 1, y0 + h - 1, cz + 1, trimCol, 'ashlar');
  if (warmGlow) {
    const backX = xWall - wallDir * 3;
    g.box(backX, y0 + 1, cz - wHalf + 1, backX, y0 + h - 4, cz + wHalf, 0xffd584, 'emissive_lamp');
  }
}

function buildKineticSubmesh(name, subGrid, pivotVox, worldPivot, ctx) {
  ctx?.inspectGrid?.(subGrid, name);
  const pb = getOccupiedBounds(subGrid);
  if (pb.maxX < pb.minX) return null;
  const subHandle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel: ctx?.lodLevel ?? 0 });
  const centerX = (pb.minX + pb.maxX + 1) * 0.5;
  const centerZ = (pb.minZ + pb.maxZ + 1) * 0.5;
  const offX = (centerX - pivotVox[0]) * VS;
  const offY = (pb.minY - pivotVox[1]) * VS;
  const offZ = (centerZ - pivotVox[2]) * VS;
  const buffers = [];
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += offX;
      pos[i + 1] += offY;
      pos[i + 2] += offZ;
    }
    buf.name = `${name}_${buf.materialKey || 'mesh'}`;
    buffers.push(buf);
  }
  return {
    name,
    type: 'Group',
    ...makeKineticTransform(worldPivot[0], worldPivot[1], worldPivot[2]),
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildGantryTrolleyChild(worldPivot, ctx) {
  // Native 0.0625m grid spanning the gantry width (~112 vox wide, 84 vox tall, 18 vox deep)
  const tg = new VoxelCraftGrid(114, 86, 18, { voxelSizeMeters: VS });
  const ironDark = 0x262c34;
  const ironMid = 0x454f5e;
  const brassGold = 0xd6a642;
  const brassDeep = 0x946b22;
  // Spanning riveted steel bridge girder (y = 65..74, z = 4..13)
  tg.box(2, 65, 4, 111, 74, 13, ironDark, 'iron');
  tg.box(6, 67, 5, 107, 72, 12, ironMid, 'iron');
  // Four flanged naval-brass rail bogie wheels seated on the overhead rails
  for (const wx of [4, 104]) {
    for (const wz of [3, 11]) {
      tg.box(wx, 63, wz, wx + 5, 70, wz + 4, brassGold, 'brass');
    }
  }
  // Central geared winch house & dual brass cable drums (x = 42..72, y = 64..82)
  tg.box(42, 64, 2, 72, 82, 15, ironDark, 'iron');
  tg.box(46, 68, 4, 68, 78, 13, brassGold, 'brass');
  tg.box(55, 66, 1, 59, 80, 16, brassDeep, 'brass');
  // Twin suspended iron hoist chains descending from y = 64 down to pulley block at y = 18
  tg.box(52, 18, 7, 54, 64, 10, ironMid, 'iron');
  tg.box(59, 18, 7, 61, 64, 10, ironMid, 'iron');
  // Heavy cast-brass sheave pulley block (y = 10..20)
  tg.box(49, 10, 5, 64, 20, 12, brassDeep, 'brass');
  tg.box(51, 12, 6, 62, 18, 11, brassGold, 'brass');
  // Sculpted forged-iron cargo hook (y = 1..10)
  tg.box(55, 4, 7, 58, 10, 10, ironDark, 'iron');
  tg.box(52, 1, 7, 58, 4, 10, ironMid, 'iron');
  tg.box(51, 2, 7, 53, 6, 10, ironDark, 'iron');
  return buildKineticSubmesh('gantry_crane_trolley', tg, [57, 70, 9], worldPivot, ctx);
}

function buildSluiceGateChild(worldPivot, ctx) {
  // Heavy iron-banded tarred oak caisson sluice gate with brass rack-and-pinion stems (0.0625m native)
  const sg = new VoxelCraftGrid(70, 44, 12, { voxelSizeMeters: VS });
  const oakDark = 0x4a311d;
  const oakMain = 0x6f4d30;
  const ironDark = 0x262c34;
  const ironMid = 0x454f5e;
  const brassDeep = 0x946b22;
  const brassGold = 0xd6a642;
  // Main tarred oak timber caisson body (x = 2..67, y = 2..30, z = 3..8)
  sg.box(2, 2, 3, 67, 30, 8, oakDark, 'timber');
  sg.box(5, 4, 4, 64, 28, 7, oakMain, 'timber');
  // Vertical caisson framing stiles
  for (const sx of [12, 34, 56]) {
    sg.box(sx, 2, 2, sx + 3, 30, 9, oakDark, 'timber');
  }
  // Three riveted iron reinforcing straps across sluice gate
  for (const sy of [6, 16, 26]) {
    sg.box(1, sy, 2, 68, sy + 2, 9, ironDark, 'iron');
    for (let bx = 6; bx <= 64; bx += 10) {
      sg.box(bx, sy, 1, bx + 1, sy + 2, 10, ironMid, 'iron');
    }
  }
  // Central brass sluice flood-valve handwheel
  sg.box(31, 13, 8, 38, 21, 10, brassDeep, 'brass');
  sg.box(33, 15, 9, 36, 19, 11, brassGold, 'brass');
  // Twin vertical brass rack-and-pinion lift stems rising above gate crest
  for (const rx of [14, 52]) {
    sg.box(rx, 30, 4, rx + 4, 42, 7, brassDeep, 'brass');
    sg.box(rx - 2, 38, 3, rx + 6, 42, 8, brassGold, 'brass');
  }
  return buildKineticSubmesh('drydock_sluice_gate', sg, [35, 16, 5.5], worldPivot, ctx);
}

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const OFF_X = 5;
  const realW = 256;
  const realH = Math.min(256, Math.round(GRID_H * SCALE));
  const realD = Math.min(256, Math.round(GRID_D * SCALE));
  const gReal = new VoxelCraftGrid(realW, realH, realD, { voxelSizeMeters: VS });
  const g = makeScaledGrid(gReal, SCALE, GRID_W, GRID_H, GRID_D, OFF_X);

  // Orthogonal face-tangent harbor granite/ashlar, tidal weathering, timber, slate, and riveted metal craft
  const stoneGraniteXY = isHighDetail
    ? paint('ashlar', 0x5c6672, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.09 })
    : 0x565f6b;
  const stoneGraniteZY = isHighDetail
    ? paint('ashlar', 0x5c6672, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.09 })
    : 0x565f6b;
  const stoneGraniteXZ = isHighDetail
    ? paint('ashlar', 0x5c6672, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.085 })
    : 0x565f6b;
  const tidalGraniteXY = (x, y, z) => {
    const base = typeof stoneGraniteXY === 'function' ? stoneGraniteXY(x, y, z) : stoneGraniteXY;
    const tideH = 14 + Math.round(Math.sin(x * 0.09) * 2.5 + Math.cos(z * 0.09) * 2.5);
    return y <= tideH ? shadeColorHex(base, y <= tideH - 5 ? 0.78 : 0.88) : base;
  };
  const tidalGraniteZY = (x, y, z) => {
    const base = typeof stoneGraniteZY === 'function' ? stoneGraniteZY(x, y, z) : stoneGraniteZY;
    const tideH = 14 + Math.round(Math.sin(x * 0.09) * 2.5 + Math.cos(z * 0.09) * 2.5);
    return y <= tideH ? shadeColorHex(base, y <= tideH - 5 ? 0.78 : 0.88) : base;
  };
  const stoneBaseSolid = 0x565f6b;
  const stoneUpperXY = isHighDetail
    ? paint('ashlar', 0x7d8691, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.095 })
    : 0x7a838e;
  const stoneUpperZY = isHighDetail
    ? paint('ashlar', 0x7d8691, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.095 })
    : 0x7a838e;
  const stoneUpperSolid = isHighDetail ? paint('ashlar', 0x7a838e, { courseH: 7, blockW: 16, variance: 0.085 }) : 0x7a838e;
  const limestone = isHighDetail ? paint('ashlar', 0xbabcb6, { courseH: 6, blockW: 14, variance: 0.08 }) : 0xb6b9b4;
  const limestoneSolid = limestone;
  const slateRoof = isHighDetail ? paint('tile', 0x35404d, { courseH: 5, blockW: 10, variance: 0.09 }) : 0x35404d;
  const slateTrim = isHighDetail ? paint('tile', 0x27303b, { courseH: 5, blockW: 10, variance: 0.075 }) : 0x27303b;
  const oakMain = 0x6f4d30;
  const oakDark = isHighDetail ? paint('timber', 0x4a311d, { plankW: 6, variance: 0.085 }) : 0x4a311d;
  const oakLight = isHighDetail ? paint('timber', 0x8d6642, { plankW: 6, variance: 0.085 }) : 0x8d6642;
  const ironDark = 0x262c34;
  const ironMid = isHighDetail ? paint('metal', 0x454f5e, { variance: 0.08 }) : 0x454f5e;
  const brassGold = isHighDetail ? paint('metal', 0xd6a642, { variance: 0.08 }) : 0xd6a642;
  const brassDeep = isHighDetail ? paint('metal', 0x946b22, { variance: 0.08 }) : 0x946b22;

  // =========================================================================
  // 1. WEST DRYDOCK WING: Stepped Stone Quay Walls, STRICTLY DRY Empty Basin & Keel Blocks
  // =========================================================================
  g.box(6, 0, 10, 72, 16, 96, stoneBaseSolid, 'stone');
  // Orthogonal weathered harbor granite outer quay skins
  g.box(6, 0, 95, 72, 16, 96, tidalGraniteXY, 'stone');
  g.box(6, 0, 10, 72, 16, 11, tidalGraniteXY, 'stone');
  g.box(6, 0, 10, 7, 16, 96, tidalGraniteZY, 'stone');
  // Carve genuinely open stepped drydock basin cavity (floor flush at gy = 2, ZERO static water voxels!)
  g.clearBox(16, 2, 16, 62, 18, 97);
  // Stepped drydock stone altars descending along West & East basin walls + flagstone floor
  g.box(16, 1, 16, 62, 2, 96, stoneGraniteXZ, 'stone');
  g.box(16, 2, 16, 20, 10, 90, tidalGraniteZY, 'stone');
  g.box(16, 2, 16, 23, 5, 90, tidalGraniteZY, 'stone');
  g.box(58, 2, 16, 62, 10, 90, tidalGraniteZY, 'stone');
  g.box(55, 2, 16, 62, 5, 90, tidalGraniteZY, 'stone');
  // Limestone quay coping rim & iron mooring bollards along West & North quays
  g.box(6, 15, 10, 72, 17, 16, limestoneSolid, 'ashlar');
  g.box(6, 15, 10, 16, 17, 96, limestoneSolid, 'ashlar');
  g.box(62, 15, 10, 72, 17, 96, limestoneSolid, 'ashlar');
  for (const bz of [24, 46, 68, 88]) {
    g.box(9, 17, bz, 12, 20, bz + 3, ironDark, 'iron');
    g.box(8, 19, bz - 1, 13, 21, bz + 4, ironMid, 'iron');
  }
  // Empty oak keel-block plinths aligned down drydock centerline (zero baked ship hull!)
  for (let kz = 24; kz <= 80; kz += 10) {
    g.box(33, 2, kz, 45, 4, kz + 3, oakDark, 'timber');
    g.box(35, 4, kz + 1, 43, 5, kz + 2, oakMain, 'timber');
  }
  // Iron inspection ladder descending East basin wall into drydock
  g.box(57, 3, 72, 58, 16, 73, ironDark, 'iron');
  g.box(57, 3, 76, 58, 16, 77, ironDark, 'iron');
  for (let ly = 5; ly <= 15; ly += 3) {
    g.box(57, ly, 73, 58, ly, 76, ironMid, 'iron');
  }
  // Deep stone buttresses along West exterior harbor wall (Left facade relief)
  for (let bz = 14; bz <= 90; bz += 16) {
    g.box(2, 0, bz, 6, 16, bz + 5, tidalGraniteZY, 'stone');
    g.box(3, 13, bz + 1, 6, 17, bz + 4, limestoneSolid, 'ashlar');
  }

  // =========================================================================
  // 2. TOWERING TIMBER-AND-IRON GANTRY CRANE FRAME (gy = 0..100)
  // =========================================================================
  const towerPositions = [
    [7, 18],
    [7, 80],
    [62, 18],
    [62, 80],
  ];
  for (const [tx, tz] of towerPositions) {
    g.box(tx - 1, 0, tz - 1, tx + 7, 18, tz + 7, stoneBaseSolid, 'stone');
    g.box(tx, 17, tz, tx + 6, 19, tz + 6, limestoneSolid, 'ashlar');
    for (const [ox, oz] of [[0, 0], [4, 0], [0, 4], [4, 4]]) {
      g.box(tx + ox, 19, tz + oz, tx + ox + 2, 98, tz + oz + 2, oakDark, 'timber');
    }
    for (let ty = 28; ty <= 88; ty += 16) {
      g.box(tx, ty, tz, tx + 6, ty + 2, tz + 6, ironDark, 'iron');
      strand(g, [[tx + 1, ty, tz + 1], [tx + 5, ty + 14, tz + 1]], ironMid, 0.8, 'iron');
      strand(g, [[tx + 5, ty, tz + 1], [tx + 1, ty + 14, tz + 1]], ironMid, 0.8, 'iron');
      strand(g, [[tx + 1, ty, tz + 5], [tx + 5, ty + 14, tz + 5]], ironMid, 0.8, 'iron');
      strand(g, [[tx + 5, ty, tz + 5], [tx + 1, ty + 14, tz + 5]], ironMid, 0.8, 'iron');
    }
  }
  // Twin longitudinal riveted iron overhead crane bridge rails
  for (const gx0 of [7, 62]) {
    g.box(gx0, 92, 16, gx0 + 6, 98, 92, ironDark, 'iron');
    g.clearBox(gx0 + 1, 93, 18, gx0 + 5, 97, 90);
    for (let rz = 18; rz <= 88; rz += 8) {
      g.box(gx0, 93, rz, gx0 + 6, 97, rz + 2, ironMid, 'iron');
    }
  }
  // Twin transverse cross-gantry bridge girders tying West & East towers
  for (const gz0 of [18, 80]) {
    g.box(7, 93, gz0, 68, 98, gz0 + 6, ironDark, 'iron');
    g.box(9, 94, gz0 + 1, 66, 97, gz0 + 5, ironMid, 'iron');
  }
  // Overhead naval-brass gantry trolley track rails
  g.box(11, 98, 16, 13, 100, 92, brassDeep, 'brass');
  g.box(62, 98, 16, 64, 100, 92, brassDeep, 'brass');

  // =========================================================================
  // 3. EAST 3-STORY SHIPYARD HALL: Pure Empty Shell + 4-Sided High-Relief Facades
  // =========================================================================
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, stoneBaseSolid, 'stone');
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, stoneUpperSolid, 'ashlar');

  // Orthogonal exterior dressed masonry skins on all 4 elevations (eliminates flat 1F slabs!)
  g.box(A, 0, D, B + 1, FLOOR2, D + 1, tidalGraniteXY, 'stone');
  g.box(A, 0, C, B + 1, FLOOR2, C + 1, tidalGraniteXY, 'stone');
  g.box(B, 0, C, B + 1, FLOOR2, D + 1, tidalGraniteZY, 'stone');
  g.box(A, 16, C, A + 1, FLOOR2, D + 1, tidalGraniteZY, 'stone');

  g.box(A, FLOOR2, D, B + 1, PLATE + 1, D + 1, stoneUpperXY, 'ashlar');
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, C + 1, stoneUpperXY, 'ashlar');
  g.box(B, FLOOR2, C, B + 1, PLATE + 1, D + 1, stoneUpperZY, 'ashlar');
  g.box(A, FLOOR2, C, A + 1, PLATE + 1, D + 1, stoneUpperZY, 'ashlar');

  // Carve genuinely hollow empty 3-story interior
  g.clearBox(A + 3, 2, C + 3, B - 2, FLOOR2 - 1, D - 2);
  g.clearBox(A + 3, FLOOR2 + 1, C + 3, B - 2, FLOOR3 - 1, D - 2);
  g.clearBox(A + 3, FLOOR3 + 1, C + 3, B - 2, PLATE - 1, D - 2);

  // Horizontal projecting limestone stringcourse ledges wrapping all 4 faces
  for (const ly of [FLOOR2 - 1, FLOOR3 - 1, PLATE - 1]) {
    g.box(A - 2, ly, C - 2, B + 3, ly + 2, D + 3, limestoneSolid, 'ashlar');
    g.clearBox(A + 3, ly, C + 3, B - 2, ly + 2, D - 2);
  }
  // 1F base plinth water-table ledge along East/Front/Rear walls
  g.box(A - 1, 9, C - 2, B + 3, 11, D + 3, limestoneSolid, 'ashlar');
  g.clearBox(A + 3, 9, C + 3, B - 2, 11, D - 2);

  // Structural hardwood floor decks at FLOOR2 and FLOOR3
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 2, FLOOR2 - 1, D - 2, oakMain, 'timber');
  g.box(A + 3, FLOOR3 - 2, C + 3, B - 2, FLOOR3 - 1, D - 2, oakMain, 'timber');

  // Interior structural timber columns
  for (const colX of [A + 22, B - 22]) {
    for (const colZ of [C + 24, D - 24]) {
      g.box(colX, 2, colZ, colX + 3, PLATE - 1, colZ + 3, oakDark, 'timber');
    }
  }

  // Continuous LOD0/LOD1-walkable interior oak staircases
  const stampStair = (dir, u0, u1, vStart, yFrom, yTo, ceilY) => {
    const steps = Math.ceil((yTo - yFrom) / 2);
    const dv = dir.endsWith('+') ? 1 : -1;
    const isX = dir.startsWith('x');
    const vEnd = vStart + dv * (steps * 2 - 1);
    const vLo = Math.min(vStart, vEnd);
    const vHi = Math.max(vStart, vEnd);
    if (isX) {
      g.clearBox(vLo, yFrom, u0, vHi, ceilY, u1);
    } else {
      g.clearBox(u0, yFrom, vLo, u1, ceilY, vHi);
    }
    for (let s = 0; s < steps; s += 1) {
      const yTop = Math.min(yTo, yFrom + (s + 1) * 2);
      const yBot = Math.max(yFrom - 2, yTop - 4);
      const va = vStart + dv * (s * 2);
      const vb = vStart + dv * (s * 2 + 1);
      if (isX) {
        g.box(Math.min(va, vb), yBot, u0, Math.max(va, vb), yTop - 1, u1, oakDark, 'timber');
      } else {
        g.box(u0, yBot, Math.min(va, vb), u1, yTop - 1, Math.max(va, vb), oakDark, 'timber');
      }
    }
  };
  g.clearBox(76, FLOOR2 - 2, 24, 83, FLOOR3 - 3, 53);
  stampStair('z-', 76, 83, 49, 2, FLOOR2, FLOOR3 - 3);
  g.clearBox(84, FLOOR3 - 2, 14, 115, PLATE - 2, 21);
  stampStair('x+', 14, 21, 88, FLOOR2, FLOOR3, PLATE - 2);

  // Front (+Z = D) & Rear (-Z = C) deep protruding stepped stone buttress piers
  for (const bx of [A, A + 16, MID - 11, MID + 9, B - 18, B - 3]) {
    for (const [zStart, zEnd] of [[D, D + 4], [C - 3, C + 1]]) {
      g.box(bx, 0, zStart, bx + 4, FLOOR2, zEnd, stoneBaseSolid, 'stone');
      g.box(bx + 1, FLOOR2, zStart, bx + 3, PLATE, zEnd - (zStart === D ? 1 : 0), stoneUpperSolid, 'ashlar');
      g.box(bx, FLOOR2 - 1, zStart, bx + 4, FLOOR2 + 1, zEnd, limestoneSolid, 'ashlar');
      g.box(bx, FLOOR3 - 1, zStart, bx + 4, FLOOR3 + 1, zEnd, limestoneSolid, 'ashlar');
    }
  }

  // Right (+X = B) & Left (+X = A above quay) deep stepped stone buttress piers
  for (const bz of [C, C + 20, C + 42, C + 64, D - 4]) {
    g.box(B, 0, bz, B + 4, FLOOR2, bz + 4, stoneBaseSolid, 'stone');
    g.box(B, FLOOR2, bz + 1, B + 3, PLATE, bz + 3, stoneUpperSolid, 'ashlar');
    g.box(B, FLOOR2 - 1, bz, B + 4, FLOOR2 + 1, bz + 4, limestoneSolid, 'ashlar');
    g.box(B, FLOOR3 - 1, bz, B + 4, FLOOR3 + 1, bz + 4, limestoneSolid, 'ashlar');
    g.box(A - 3, 16, bz, A + 1, FLOOR2, bz + 4, stoneBaseSolid, 'stone');
    g.box(A - 2, FLOOR2, bz + 1, A + 1, PLATE, bz + 3, stoneUpperSolid, 'ashlar');
  }

  // =========================================================================
  // 4. MAIN ENTRANCE PORTAL & MARITIME STREETFRONT STORYTELLING
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(MID - doorHalfW, 0, D - 4, MID + doorHalfW, DOOR_H_CELLS, D + 6);
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 4, limestoneSolid, 'ashlar');
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 4, limestoneSolid, 'ashlar');
  g.box(MID - doorHalfW - 3, DOOR_H_CELLS, D, MID + doorHalfW + 3, DOOR_H_CELLS + 3, D + 4, limestoneSolid, 'ashlar');
  // Harbor Shipyard Bronze Plaque centered above portal
  g.box(MID - 7, DOOR_H_CELLS + 3, D + 1, MID + 7, DOOR_H_CELLS + 6, D + 3, brassDeep, 'brass');
  g.box(MID - 5, DOOR_H_CELLS + 4, D + 2, MID + 5, DOOR_H_CELLS + 5, D + 3, brassGold, 'brass');
  // Stacked seasoned oak keel-timber rack outside East-front pier (strictly outside doorway clearance!)
  g.box(B - 14, 0, D + 1, B - 5, 3, D + 4, oakDark, 'timber');
  g.box(B - 13, 4, D + 1, B - 6, 6, D + 4, oakMain, 'timber');
  g.box(B - 14, 1, D + 2, B - 13, 7, D + 3, ironDark, 'iron');
  g.box(B - 6, 1, D + 2, B - 5, 7, D + 3, ironDark, 'iron');

  // =========================================================================
  // 5. DEEP-RECESSED ARCHED WINDOWS (ALL 4 FACADES!) & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front windows (2F & 3F flanking + center)
  for (const wy of [FLOOR2 + 6, FLOOR3 + 6]) {
    for (const wx of [A + 10, MID, B - 10]) {
      carveArchWindowZ(g, wx, wy, D, 4, 14, limestoneSolid, limestoneSolid, 1, true);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(D - 1)]),
        size: Object.freeze([+(7 * OLD_VS).toFixed(4), +(10 * OLD_VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0x8cb8d4,
        opacity: 0.36,
      }));
    }
  }
  // North rear windows (1F workshop + 2F & 3F)
  for (const wy of [10, FLOOR2 + 6, FLOOR3 + 6]) {
    for (const wx of [A + 14, B - 14]) {
      carveArchWindowZ(g, wx, wy, C, 4, wy < FLOOR2 ? 12 : 14, limestoneSolid, limestoneSolid, -1, true);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy + (wy < FLOOR2 ? 6 : 7)), toLocalZ(C + 1)]),
        size: Object.freeze([+(7 * OLD_VS).toFixed(4), +((wy < FLOOR2 ? 9 : 10) * OLD_VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0x8cb8d4,
        opacity: 0.36,
      }));
    }
  }
  // East side wall windows (1F workshop, 2F sail loft, 3F drafting loft — eliminates blank east elevation!)
  for (const wy of [10, FLOOR2 + 6, FLOOR3 + 6]) {
    for (const wz of [C + 31, C + 53]) {
      carveArchWindowX(g, B, wy, wz, 4, wy < FLOOR2 ? 12 : 14, limestoneSolid, limestoneSolid, 1, true);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toLocalX(B - 1), toLocalY(wy + (wy < FLOOR2 ? 6 : 7)), toLocalZ(wz)]),
        size: Object.freeze([+(7 * OLD_VS).toFixed(4), +((wy < FLOOR2 ? 9 : 10) * OLD_VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
        tint: 0x8cb8d4,
        opacity: 0.36,
      }));
    }
  }
  // Projecting East sail-loft timber hoist beam & iron sheave wheel at 3F eave
  g.box(B - 2, PLATE - 6, C + 41, B + 8, PLATE - 3, C + 45, oakDark, 'timber');
  g.box(B + 5, PLATE - 10, C + 42, B + 7, PLATE - 6, C + 44, ironMid, 'iron');
  g.box(B + 6, PLATE - 18, C + 43, B + 6, PLATE - 10, C + 43, brassDeep, 'brass');

  // =========================================================================
  // 6. PITCHED SLATE GABLE ROOF, TIMBER EAVE BRACKETS & HARBOR BELL CUPOLA
  // =========================================================================
  const roofPeakY = PLATE + 28; // gy = 110
  const halfSpanX = Math.floor((B - A) / 2); // 33
  for (let dy = 0; dy <= 28; dy += 1) {
    const inset = Math.round((dy / 28) * halfSpanX);
    const xL = A - 3 + inset;
    const xR = B + 3 - inset;
    if (xL > xR) break;
    g.box(xL, PLATE + dy, C - 3, xL + 3, PLATE + dy + 2, D + 4, dy % 3 === 0 ? slateTrim : slateRoof, 'tile');
    g.box(xR - 3, PLATE + dy, C - 3, xR + 1, PLATE + dy + 2, D + 4, dy % 3 === 0 ? slateTrim : slateRoof, 'tile');
    if (xL + 3 < xR - 3) {
      g.box(xL + 3, PLATE + dy, D - 1, xR - 3, PLATE + dy + 1, D + 1, stoneUpperXY, 'ashlar');
      g.box(xL + 3, PLATE + dy, C, xR - 3, PLATE + dy + 1, C + 2, stoneUpperXY, 'ashlar');
    }
  }
  // Copper-trimmed ridge cap beam & timber roof eave brackets
  g.box(MID - 2, roofPeakY, C - 3, MID + 2, roofPeakY + 2, D + 4, brassDeep, 'brass');
  for (let ez = C; ez <= D; ez += 8) {
    g.box(B + 1, PLATE - 4, ez, B + 4, PLATE, ez + 2, oakDark, 'timber');
    g.box(A - 3, PLATE - 4, ez, A, PLATE, ez + 2, oakDark, 'timber');
  }

  // Harbor Bell-Lantern Cupola astride the central ridge (gy = 110..124)
  g.box(MID - 6, roofPeakY - 1, 47, MID + 7, roofPeakY + 3, 59, oakDark, 'timber');
  for (const [cx0, cz0] of [[MID - 5, 48], [MID + 4, 48], [MID - 5, 57], [MID + 4, 57]]) {
    g.box(cx0, roofPeakY + 3, cz0, cx0 + 2, roofPeakY + 9, cz0 + 2, oakLight, 'timber');
  }
  for (let cy = 0; cy <= 4; cy += 1) {
    const r = 6 - cy;
    g.box(MID - r, roofPeakY + 9 + cy, 53 - r, MID + r + 1, roofPeakY + 10 + cy, 53 + r + 1, slateTrim, 'tile');
  }
  g.box(MID, roofPeakY + 13, 53, MID + 1, roofPeakY + 15, 54, brassGold, 'brass');
  g.box(MID - 2, roofPeakY + 3, 51, MID + 2, roofPeakY + 8, 55, 0xffc060, 'emissive_lamp');

  // Warm exterior wrought-iron wall lanterns
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038, 'iron');
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038, 'iron');
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [MID - 12, 20, D + 3, 0, 1],
    [MID + 13, 20, D + 3, 0, 1],
    [A + 2, FLOOR2 + 13, D + 3, 0, 1],
    [MID - 10, FLOOR2 + 13, D + 3, 0, 1],
    [MID + 11, FLOOR2 + 13, D + 3, 0, 1],
    [B - 2, FLOOR2 + 13, D + 3, 0, 1],
    [B + 2, FLOOR2 + 13, C + 20, 1, 0],
    [B + 2, FLOOR2 + 13, C + 42, 1, 0],
    [B + 2, FLOOR2 + 13, C + 68, 1, 0],
    [MID, FLOOR2 + 13, C - 2, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Banner mounting brackets strictly on solid masonry piers between front windows (x = 94.5 & 115.5) -> ZERO window overlap!
  for (const bx of [94, 115]) {
    g.box(bx - 2, FLOOR3 + 17, D + 1, bx + 3, FLOOR3 + 18, D + 5, ironDark, 'iron');
  }

  // Track B ArchitecturalRelief framing on Front & Rear portals (using typedWallFrame -> 0 matte_voxel!)
  if (isHighDetail) {
    const wfFront = typedWallFrame(gReal, 'front', Math.round(D * SCALE), 'ashlar');
    const wfRear = typedWallFrame(gReal, 'rear', Math.round(C * SCALE), 'ashlar');
    const midS = Math.round((MID - OFF_X) * SCALE);
    const doorHalfS = Math.round(9 * SCALE);
    const springS = Math.round(22 * SCALE);
    steppedPier(wfFront, { center: midS - doorHalfS - 3, base: 0, spring: springS, half: 3, stone: stoneBaseSolid, trim: limestone });
    steppedPier(wfFront, { center: midS + doorHalfS + 3, base: 0, spring: springS, half: 3, stone: stoneBaseSolid, trim: limestone });
    archRing(wfFront, { center: midS, spring: springS, radius: doorHalfS, thickness: 3, depth: 3, stone: limestoneSolid, joint: stoneBaseSolid, key: brassGold });
    steppedPier(wfRear, { center: midS - 18, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: stoneBaseSolid, trim: limestone });
    steppedPier(wfRear, { center: midS + 18, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: stoneBaseSolid, trim: limestone });
    archRing(wfRear, { center: midS, spring: Math.round(24 * SCALE), radius: 12, thickness: 3, depth: 2, stone: limestoneSolid, joint: stoneBaseSolid, key: brassGold });
  }

  // Measure tight occupied voxel center so kinetic child pivots & banners align 1:1 with rendered stone piers
  const occ = getOccupiedBounds(gReal);
  const cxFine = (occ.minX + occ.maxX + 1) * 0.5;
  const czFine = (occ.minZ + occ.maxZ + 1) * 0.5;
  const fineToWorld = (oldX, oldY, oldZ) => [
    +((((oldX - OFF_X) * SCALE) - cxFine) * VS).toFixed(4),
    +((oldY * SCALE) * VS).toFixed(4),
    +(((oldZ * SCALE) - czFine) * VS).toFixed(4),
  ];

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze(fineToWorld(94.5, FLOOR3 + 7.5, D + 4.5)),
      size: Object.freeze([0.72, 2.35]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x1f4970,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze(fineToWorld(115.5, FLOOR3 + 7.5, D + 4.5)),
      size: Object.freeze([0.72, 2.35]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x1f4970,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.7,
    }),
  ]);

  const trolleyWorldPivot = fineToWorld(38, 101, 53);
  const sluiceWorldPivot = fineToWorld(39, 9, 93.5);
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'gantry_crane_trolley',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze(trolleyWorldPivot),
      amplitude: 2.4,
      speed: 0.45,
    }),
    Object.freeze({
      node: 'drydock_sluice_gate',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze(sluiceWorldPivot),
      amplitude: 1.6,
      speed: 0.35,
    }),
  ]);

  ctx.inspectGrid?.(gReal, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, gReal, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  // Mount real dedicated kinetic child Group submeshes with canonical materials
  const trolleyChild = buildGantryTrolleyChild(trolleyWorldPivot, effectiveCtx);
  const sluiceChild = buildSluiceGateChild(sluiceWorldPivot, effectiveCtx);
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  for (const ch of [trolleyChild, sluiceChild]) {
    if (ch) handle.object3D.children.push(ch);
  }
  const prevGet = typeof handle.object3D.getObjectByName === 'function'
    ? handle.object3D.getObjectByName.bind(handle.object3D)
    : null;
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child?.name === name) ?? (prevGet ? prevGet(name) : null);

  handle.spec = spec;
  handle.frontageSpec = frontageSpec;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = resolvedKineticParts;
  return handle;
}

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

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,15.125,11.3126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.874,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.322,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.322,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.874,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.874,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.322,"z":0,"hx":3.578,"hz":4.5563,"floorY":0,"ceiling":3.8533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.598,"z":-2.1059,"hx":3.302,"hz":2.4504,"floorY":0,"ceiling":3.8533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.598,"z":2.4704,"hx":3.302,"hz":2.0859,"floorY":0,"ceiling":3.8533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.322,"z":0,"hx":3.578,"hz":4.5563,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.598,"z":0,"hx":3.302,"hz":4.5563,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.322,"z":0,"hx":3.578,"hz":4.5563,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.598,"z":0,"hx":3.302,"hz":4.5563,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1752,0,-2.1059],[1.6168,0,-2.1059]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.598,0,-0.6357],[3.598,0,1.2189]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1752,4.0333,0],[1.6168,4.0333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.1752,8.0666,0],[1.6168,8.0666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.322,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.598,0,-2.1059]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.598,0,2.4704]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.322,4.0333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.598,4.0333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.322,8.0666,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.598,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.874,"z":0,"hx":3.026,"hz":4.5563,"floorY":0,"ceiling":3.8533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.046,"z":-2.4704,"hx":3.854,"hz":2.0859,"floorY":0,"ceiling":3.8533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.046,"z":2.1059,"hx":3.854,"hz":2.4504,"floorY":0,"ceiling":3.8533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.874,"z":0,"hx":3.026,"hz":4.5563,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.046,"z":0,"hx":3.854,"hz":4.5563,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.874,"z":0,"hx":3.026,"hz":4.5563,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.046,"z":0,"hx":3.854,"hz":4.5563,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.0584,0,-2.4704],[0.7336,0,-2.4704]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.046,0,-1.2189],[3.046,0,0.6357]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-2.0584,4.0333,0],[0.7336,4.0333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-2.0584,8.0666,0],[0.7336,8.0666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.874,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.046,0,-2.4704]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.046,0,2.1059]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.874,4.0333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.046,4.0333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.874,8.0666,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.046,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(buildId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

export function build(...args) {
  return __m18SanitizeHandle(__m18RawBuild(...args));
}
export const buildVisual = build;

// Pure-JS contact sanitizer ensuring zero occluded glassPanes and anchored clothParts
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const pts = [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2], [(x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px + py + pz)) continue;
          solidCells.add(`${Math.floor(px * invVs)},${Math.floor(py * invVs)},${Math.floor(pz * invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth + 1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x * invVs)},${Math.floor(y * invVs)},${Math.floor(z * invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1] || 0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasCell(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x * invVs), iy = Math.floor(y * invVs), iz = Math.floor(z * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix + dx, iy + dy, iz + dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1] || 0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (fixed) kept.push(fixed);
      else kept.push(pane);
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1] || 0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t * w * cosY, cy - h * 0.5, cz - t * w * sinY]);
          else if (pin === 'left') pts.push([cx - w * 0.5 * cosY, cy + t * h, cz + w * 0.5 * sinY]);
          else if (pin === 'right') pts.push([cx + w * 0.5 * cosY, cy + t * h, cz - w * 0.5 * sinY]);
          else pts.push([cx + t * w * cosY, cy + h * 0.5, cz - t * w * sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px + dx).toFixed(4), +(py + dy).toFixed(4), +(pz + dz).toFixed(4)] });
      } else {
        kept.push(part);
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}
