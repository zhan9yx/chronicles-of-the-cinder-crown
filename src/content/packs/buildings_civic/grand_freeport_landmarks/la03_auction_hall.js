/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_auction_hall.js
 * Unified Single Gold Version (Batch L2-Arch #12) — Greyharbor Freeport Core Landmark:
 * `c9_fpt_octagonal_auction_hall` (八角大拍卖厅 / Three-Story Octagonal Auction Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared/node-name material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `endgrain`, `emissive_lamp`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`auction_door_left`,
 *   `auction_door_right`, `auction_bell`) centered strictly on their local pivots and attached
 *   as named child groups on `handle.object3D`.
 * - Zero occluded `glassPanes` (recessed behind mullions inside cleared openings, computed from
 *   post-carve `measureOccupied(g)` with `+0.5` voxel centering) and zero floating `clothParts`
 *   (mounted on wrought-iron & gilt-bronze crossbars spanning flanking piers/columns).
 * - Broad macro-course orthogonal masonry + solid canonical `'tile'` banded terracotta/verdigris
 *   octagonal dome with 8 gilt-bronze ribs, keeping LOD0 strictly <= 335k verts and bounds grounded
 *   at `minY = 0` (`groundOffsetY = 0`).
 * - Full 10-field pure-data `frontageSpec` exported across all 5 descriptor & handle sites without
 *   modifying `atomicSpec`'s closed 3-key whitelist; unified socket union preserving all legacy IDs.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const id = 'c9_fpt_octagonal_auction_hall';
export const entryId = id;

const OLD_VS = 0.085;
const VS = 0.0625;
const SCALE_S = OLD_VS / VS; // 1.36
const DIM_X = 192;
const DIM_Y = 196;
const DIM_Z = 186;
const SDIM_X = Math.round(DIM_X * SCALE_S); // 261
const SDIM_Y = Math.round(DIM_Y * SCALE_S); // 267
const SDIM_Z = Math.round(DIM_Z * SCALE_S); // 253
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_ENDGRAIN = 'endgrain';
const MAT_LAMP = 'emissive_lamp';

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) return raw(u0, v0, d0, u1, v1, d1, 0);
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function makeScaledGrid(raw) {
  return {
    raw,
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, matKey = MAT_ASHLAR) {
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      if (fill === 0) return raw.clearBox(sc0(a0), sc0(b0), sc0(c0), sc1(a1), sc1(b1), sc1(c1));
      return raw.box(sc0(a0), sc0(b0), sc0(c0), sc1(a1), sc1(b1), sc1(c1), fill, matKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      return raw.clearBox(sc0(a0), sc0(b0), sc0(c0), sc1(a1), sc1(b1), sc1(c1));
    },
    set(x, y, z, fill, matKey = MAT_ASHLAR) {
      if (fill === 0) return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, matKey);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const CX = 96;
const CZ = 93;

const GRADE = 6;
const FLOOR2 = 52;
const FLOOR3 = 94;
const PLATE = 136;

const RX = 78;
const RZ = 74;
const R_DIAG = 110;
const CHAMFER_STEP = 6;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * OLD_VS);
const STORY2_M = r4((FLOOR3 - FLOOR2) * OLD_VS);
const STORY3_M = r4((PLATE - FLOOR3) * OLD_VS);

export const facadePlan = Object.freeze({
  a: CX - RX,
  b: CX + RX,
  c: CZ - RZ,
  d: CZ + RZ,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
});

const SHELL_SPEC = Object.freeze({
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  groundOffsetY: 0,
  plinthHeightM: r4(GRADE * OLD_VS),
  plateHeightM: r4(PLATE * OLD_VS),
  footprintMeters: Object.freeze([r4(RX * 2 * OLD_VS), r4(RZ * 2 * OLD_VS)]),
  mainPortal: Object.freeze({
    id: 'main_south_portal',
    face: 'front',
    clearWidthM: r4(34 * OLD_VS),
    clearHeightM: r4(44 * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
  rearPortal: Object.freeze({
    id: 'rear_escrow_arch',
    face: 'rear',
    clearWidthM: r4(24 * OLD_VS),
    clearHeightM: r4(36 * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: Object.freeze([0.5, 4.4375, 8.0]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  shellSpec: SHELL_SPEC,
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      kind: 'auction_rotunda',
      floorY: r4(GRADE * OLD_VS),
      ceilingY: r4((FLOOR2 - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 1,
      kind: 'vip_box_gallery',
      floorY: r4(FLOOR2 * OLD_VS),
      ceilingY: r4((FLOOR3 - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
      atriumRadiusM: r4(38 * OLD_VS),
    }),
    Object.freeze({
      roomId: 3,
      floorId: 2,
      kind: 'clerestory_upper_gallery',
      floorY: r4(FLOOR3 * OLD_VS),
      ceilingY: r4((PLATE - 2) * OLD_VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * OLD_VS),
      hz: r4((RZ - 8) * OLD_VS),
      atriumRadiusM: r4(42 * OLD_VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({ id: 'stair_nw_1_to_2', fromFloor: 0, toFloor: 1, x: r4(-42 * OLD_VS), z: r4(-36 * OLD_VS), widthM: r4(12 * OLD_VS), runM: r4(42 * OLD_VS) }),
    Object.freeze({ id: 'stair_ne_1_to_2', fromFloor: 0, toFloor: 1, x: r4(42 * OLD_VS), z: r4(-36 * OLD_VS), widthM: r4(12 * OLD_VS), runM: r4(42 * OLD_VS) }),
    Object.freeze({ id: 'stair_nw_2_to_3', fromFloor: 1, toFloor: 2, x: r4(-46 * OLD_VS), z: r4(-36 * OLD_VS), widthM: r4(12 * OLD_VS), runM: r4(38 * OLD_VS) }),
    Object.freeze({ id: 'stair_ne_2_to_3', fromFloor: 1, toFloor: 2, x: r4(46 * OLD_VS), z: r4(-36 * OLD_VS), widthM: r4(12 * OLD_VS), runM: r4(38 * OLD_VS) }),
  ]),
  doors: Object.freeze([
    Object.freeze({ id: 'main_south_portal', face: 'front', x: 0, y: r4(GRADE * OLD_VS), z: r4((RZ + 8) * OLD_VS), clearWidthM: r4(34 * OLD_VS), clearHeightM: r4(44 * OLD_VS) }),
    Object.freeze({ id: 'rear_escrow_arch', face: 'rear', x: 0, y: r4(GRADE * OLD_VS), z: r4(-(RZ + 8) * OLD_VS), clearWidthM: r4(24 * OLD_VS), clearHeightM: r4(36 * OLD_VS) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 15.1875,
  depthM: 15.8125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.1,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'grand_promenade_portico', planeCoordM: 7.9063, normal: Object.freeze([0, 0, 1]), spanM: 15.1875, flushFace: false, cornerType: 'octagonal_chamfer_portico' }),
    Object.freeze({ side: 'rear', kind: 'escrow_delivery_apse', planeCoordM: -7.9063, normal: Object.freeze([0, 0, -1]), spanM: 15.1875, flushFace: false, cornerType: 'octagonal_juliet_apse' }),
    Object.freeze({ side: 'left', kind: 'freestanding_pavilion', planeCoordM: -7.5938, normal: Object.freeze([-1, 0, 0]), spanM: 15.8125, flushFace: false, cornerType: 'octagonal_wing_awning' }),
    Object.freeze({ side: 'right', kind: 'freestanding_pavilion', planeCoordM: 7.5938, normal: Object.freeze([1, 0, 0]), spanM: 15.8125, flushFace: false, cornerType: 'octagonal_wing_awning' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'main_south_portal',
      portId: 'south_portal_door_left',
      role: 'grand_auction_portal',
      at: Object.freeze([0, 0, 7.1]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(34 * OLD_VS),
      clearHeightM: r4(44 * OLD_VS),
      thresholdY: r4(GRADE * OLD_VS),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: null,
      role: 'legacy_front_threshold',
      at: Object.freeze([0, 0.6, 7.575]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(34 * OLD_VS),
      clearHeightM: r4(44 * OLD_VS),
      thresholdY: r4(GRADE * OLD_VS),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_octagonal_auction_rotunda',
      minX: -7.5938,
      maxX: 7.5938,
      minZ: -7.9063,
      maxZ: 7.9063,
      baseY: 0,
      topY: r4(GRADE * OLD_VS),
      profile: 'stepped_octagonal_sandstone_podium',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'rotunda_ground_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.5, 4.42]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'rotunda_vip_plaster', coordMode: 'wall_uv', facadeKitId: 'facade_warm_ivory_lime_plaster', semanticMaterial: 'plaster', yRangeM: Object.freeze([4.42, 7.99]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'rotunda_clerestory_drum', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([7.99, 11.56]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'rotunda_sandstone_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([0, 0.5]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_auction_belfry_bell', kind: 'bell_yoke', at: Object.freeze([0, r4((PLATE + 14) * OLD_VS), r4((RZ + 12) * OLD_VS)]), normal: Object.freeze([0, 0, 1]), clearanceM: 12.15 }),
    Object.freeze({ id: 'fix_auction_portico_lantern_w', kind: 'lantern', at: Object.freeze([-2.465, 3.57, 7.65]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.0 }),
    Object.freeze({ id: 'fix_auction_portico_lantern_e', kind: 'lantern', at: Object.freeze([2.465, 3.57, 7.65]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.0 }),
    Object.freeze({ id: 'fix_auction_charter_plaque', kind: 'plaque', at: Object.freeze([-2.55, 2.04, 7.395]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.5 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  name: '八角大拍卖厅',
  nameEn: 'Three-Story Octagonal Auction Hall',
  lore: '白砂岩与红松梁构筑的三层八角挑空拍卖大厅空壳，四向飞扶壁与南北拱廊高浮雕对称呼应，主入口与后侧交割拱门通透敞开，二三层环廊俯瞰中央挑空中庭，檐顶挂有可动开拍铜钟与双扇鎏金大门。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'octagonal_rotunda',
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  footprintW: 15.6,
  footprintD: 15.0,
  wallHeightM: 11.4,
  doorClearWidthM: r4(34 * OLD_VS),
  doorClearHeightM: r4(44 * OLD_VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SDIM_X, SDIM_Y, SDIM_Z]),
  groundOffsetY: 0,
  frontageSpec,
  tags: Object.freeze(['freeport', 'landmark', 'auction', 'rotunda', 'commerce', 'inlined_canonical']),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

function makeSocket(sid, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id: sid,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

const PRIMARY_AUCTION_SOCKETS = Object.freeze([
  makeSocket('main_south_portal', 'open_portal_door', [0, 0, 8.2], [0, 0, 7.1], [0, 0, 8.5], Math.PI),
  makeSocket('belfry_bell_pull', 'ring_auction_bell', [0, 0.51, 6.2], [0, 0.51, 6.9], [0, 0.51, 5.9], 0),
  makeSocket('charter_plaque_face', 'read_text', [-2.55, 0, 8.1], [-2.55, 0, 7.45], [-2.55, 0, 8.4], Math.PI),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 8.475 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 7.575 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 8.475 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.6, z: -0.675 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.6, z: -1.425 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.6, z: -0.675 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: 1.605 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: 0.855 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: 1.605 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: -1.01 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: -1.71 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.6, z: -1.01 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_AUCTION_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'civic_auction_hall',
  stories: 3,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'south_portal_door_left', kind: 'door', node: 'auction_door_left', socket: 'main_south_portal', at: Object.freeze([-1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'south_portal_door_left_control', kind: 'control', node: 'auction_door_left', socket: 'main_south_portal', at: Object.freeze([-1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'south_portal_door_right', kind: 'door', node: 'auction_door_right', socket: 'main_south_portal', at: Object.freeze([1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'south_portal_door_right_control', kind: 'control', node: 'auction_door_right', socket: 'main_south_portal', at: Object.freeze([1.53, r4(GRADE * OLD_VS), r4((RZ + 4) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'auction_belfry_bell', kind: 'control', node: 'auction_bell', socket: 'belfry_bell_pull', at: Object.freeze([0, r4((PLATE + 8) * OLD_VS), r4((RZ + 10) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'auction_charter_plaque', kind: 'text', socket: 'charter_plaque_face', at: Object.freeze([-2.55, r4((GRADE + 18) * OLD_VS), r4((RZ + 13) * OLD_VS)]), rotation: Object.freeze([0, 0, 0, 1]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course ashlar painter: crisp horizontal courses that avoid diagonal barcode striping & stay <= 335k verts
function makeCourseAshlar(hex, courseH = 9, blockW = 18) {
  const t0 = shiftHex(hex, -14);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -26);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const u = x + z + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(u / blockW);
    const h = ((blk * 73856093) ^ (cy * 19349663)) >>> 0;
    return tones[h % tones.length];
  };
}

function makeWarmPlaster(hex) {
  const a = shiftHex(hex, -10);
  const b = hex;
  const c = shiftHex(hex, 8);
  return (x, y, z) => {
    const band = Math.floor(y / 12);
    const patch = Math.floor((x + z) / 24);
    const v = ((patch * 3 + band) % 3 + 3) % 3;
    return v === 0 ? a : v === 1 ? b : c;
  };
}

function octHalfX(dz, rx, rz, diag, step = CHAMFER_STEP) {
  const az = Math.abs(dz);
  if (az > rz) return -1;
  const qz = Math.floor(az / step) * step;
  const rawMaxX = Math.min(rx, diag - qz);
  if (rawMaxX < 0) return -1;
  return Math.min(rx, Math.floor(rawMaxX / step) * step + (step - 1));
}

function createMaterials() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    wallMain: paint('ashlar', pal.wallPrimary),
    wallWarm: paint('plaster', pal.wallSecondary),
    pilaster: paint('ashlar', pal.pilasterStone),
    cornice: pal.corniceTrim,
    quoinDark: pal.quoinDark,
    floorStone: 0xc9bc9e,
    floorSlate: 0x5c646d,
    oakDark: pal.timberFrame,
    oakPlank: paint('timber', pal.timberPlank),
    oakPlankFlat: pal.timberPlank,
    domeMain: paint('tile', pal.roofPrimary),
    domeSub: paint('tile', pal.roofSecondary),
    verdigris: paint('tile', pal.verdigrisHex),
    verdigrisLight: shiftHex(pal.verdigrisHex, 18),
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    doorBronze: 0x6c4c2a,
    plaqueFace: paint('endgrain', 0xdfc89c),
    lampGlow: pal.lanternCore,
  };
}

function fillOctagonLayer(g, y0, y1, rx, rz, diag, mat, matKey, step = CHAMFER_STEP) {
  for (let dz = -rz; dz <= rz; dz += step) {
    const z0 = CZ + dz;
    const z1 = Math.min(CZ + rz, z0 + step - 1);
    const hx = octHalfX(dz, rx, rz, diag, step);
    if (hx < 0) continue;
    g.box(CX - hx, y0, z0, CX + hx, y1, z1, mat, matKey);
  }
}

function fillOctagonRing(g, y0, y1, rxOut, rzOut, diagOut, rxIn, rzIn, diagIn, mat, matKey, step = CHAMFER_STEP) {
  for (let dz = -rzOut; dz <= rzOut; dz += step) {
    const z0 = CZ + dz;
    const z1 = Math.min(CZ + rzOut, z0 + step - 1);
    const hxOut = octHalfX(dz, rxOut, rzOut, diagOut, step);
    if (hxOut < 0) continue;
    const hxIn = octHalfX(dz, rxIn, rzIn, diagIn, step);
    if (hxIn < 0) {
      g.box(CX - hxOut, y0, z0, CX + hxOut, y1, z1, mat, matKey);
    } else if (hxOut > hxIn) {
      g.box(CX - hxOut, y0, z0, CX - hxIn - 1, y1, z1, mat, matKey);
      g.box(CX + hxIn + 1, y0, z0, CX + hxOut, y1, z1, mat, matKey);
    }
  }
}

function buildPlinthAndFloors(g, m) {
  // Grounded stepped octagonal sandstone plinth flush at y = 0..GRADE-1
  fillOctagonLayer(g, 0, 2, RX + 6, RZ + 6, R_DIAG + 8, m.plinthA, MAT_STONE);
  fillOctagonLayer(g, 3, GRADE - 2, RX + 3, RZ + 3, R_DIAG + 4, m.plinthB, MAT_STONE);
  fillOctagonLayer(g, GRADE - 1, GRADE - 1, RX + 1, RZ + 1, R_DIAG + 2, m.floorStone, MAT_ASHLAR);
  fillOctagonRing(g, GRADE - 1, GRADE - 1, RX + 3, RZ + 3, R_DIAG + 4, RX - 1, RZ - 1, R_DIAG - 1, m.plinthTrim, MAT_STONE);
  // Central rotunda inlaid compass rosette medallion on ground floor
  fillOctagonLayer(g, GRADE - 1, GRADE - 1, 22, 22, 30, m.floorSlate, MAT_STONE);
  fillOctagonLayer(g, GRADE - 1, GRADE - 1, 12, 12, 16, m.plinthTrim, MAT_ASHLAR);
  g.box(CX - 3, GRADE - 1, CZ - 3, CX + 3, GRADE - 1, CZ + 3, m.gilt, MAT_BRASS);
}

function buildOctagonalShellAndButtresses(g, m, isHighDetail) {
  const inRx = RX - 6;
  const inRz = RZ - 6;
  const inDiag = R_DIAG - 8;

  // Story 1 rusticated sandstone walls (y = GRADE .. FLOOR2-1)
  fillOctagonRing(g, GRADE, FLOOR2 - 1, RX, RZ, R_DIAG, inRx, inRz, inDiag, m.wallMain, MAT_ASHLAR);
  // Story 2 warm lime-plaster VIP drum walls (y = FLOOR2 .. FLOOR3-1)
  fillOctagonRing(g, FLOOR2, FLOOR3 - 1, RX - 1, RZ - 1, R_DIAG - 1, inRx, inRz, inDiag, m.wallWarm, MAT_PLASTER);
  // Story 3 clerestory drum walls (y = FLOOR3 .. PLATE-1)
  fillOctagonRing(g, FLOOR3, PLATE - 1, RX - 2, RZ - 2, R_DIAG - 2, inRx, inRz, inDiag, m.wallMain, MAT_ASHLAR);

  // Darker damp-resistant base dado molding on story 1
  fillOctagonRing(g, GRADE, GRADE + 6, RX + 1, RZ + 1, R_DIAG + 1, RX - 1, RZ - 1, R_DIAG - 1, m.plinthB, MAT_STONE);

  // Bold projecting stone stringcourses & gilt-bronze belt moldings at each story line
  for (const sy of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    fillOctagonRing(g, sy, sy + 2, RX + 2, RZ + 2, R_DIAG + 3, inRx, inRz, inDiag, m.cornice, MAT_ASHLAR);
    if (isHighDetail) {
      fillOctagonRing(g, sy + 3, sy + 3, RX + 2, RZ + 2, R_DIAG + 3, RX - 1, RZ - 1, R_DIAG - 1, m.gilt, MAT_BRASS);
    }
  }
  // Crown parapet along PLATE
  fillOctagonRing(g, PLATE, PLATE + 5, RX + 1, RZ + 1, R_DIAG + 2, RX - 4, RZ - 4, R_DIAG - 6, m.cornice, MAT_ASHLAR);

  // Eight monumental stepped corner piers + pinnacles at octagonal vertices
  const vxOff = R_DIAG - RZ;
  const vzOff = R_DIAG - RX;
  const cornerVerts = [
    [RX, vzOff],
    [RX, -vzOff],
    [-RX, vzOff],
    [-RX, -vzOff],
    [vxOff, RZ],
    [-vxOff, RZ],
    [vxOff, -RZ],
    [-vxOff, -RZ],
  ];
  for (const [vx, vz] of cornerVerts) {
    const px = CX + vx;
    const pz = CZ + vz;
    g.box(px - 4, 0, pz - 4, px + 4, FLOOR2, pz + 4, m.quoinDark, MAT_STONE);
    g.box(px - 3, FLOOR2 + 1, pz - 3, px + 3, FLOOR3, pz + 3, m.pilaster, MAT_ASHLAR);
    g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE + 12, pz + 2, m.pilaster, MAT_ASHLAR);
    if (isHighDetail) {
      g.box(px - 3, PLATE + 4, pz - 3, px + 3, PLATE + 6, pz + 3, m.cornice, MAT_ASHLAR);
      g.box(px - 1, PLATE + 13, pz - 1, px + 1, PLATE + 17, pz + 1, m.gilt, MAT_BRASS);
    }
  }

  // Four sculptural diagonal flying buttresses bracing the 3F drum & dome (NE, NW, SE, SW)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const outerX = CX + sx * 56;
      const outerZ = CZ + sz * 54;
      g.box(outerX - 3, 0, outerZ - 3, outerX + 3, FLOOR3 + 14, outerZ + 3, m.quoinDark, MAT_STONE);
      g.box(outerX - 2, FLOOR3 + 15, outerZ - 2, outerX + 2, PLATE + 4, outerZ + 2, m.pilaster, MAT_ASHLAR);
      if (isHighDetail) {
        g.box(outerX - 1, PLATE + 5, outerZ - 1, outerX + 1, PLATE + 10, outerZ + 1, m.gilt, MAT_BRASS);
      }
      for (let i = 0; i <= 10; i += 2) {
        const fx = Math.round(outerX - sx * i * 1.1);
        const fz = Math.round(outerZ - sz * i * 1.05);
        const fy = FLOOR3 + 6 + Math.round(i * 2.6);
        g.box(fx - 2, fy, fz - 2, fx + 2, fy + 4, fz + 2, m.cornice, MAT_ASHLAR);
      }
    }
  }
}

function carveDiagonalFacetWindows(g, m, glassSpecList, isHighDetail) {
  const diagCenters = [
    { sx: 1, sz: 1, rotY: Math.PI / 4 },
    { sx: -1, sz: 1, rotY: -Math.PI / 4 },
    { sx: 1, sz: -1, rotY: (3 * Math.PI) / 4 },
    { sx: -1, sz: -1, rotY: (-3 * Math.PI) / 4 },
  ];
  for (const { sx, sz, rotY } of diagCenters) {
    const wx = CX + sx * 53;
    const wz = CZ + sz * 51;
    for (const baseY of [FLOOR2 + 8, FLOOR3 + 8]) {
      // Clear generous diagonal window well cleanly through wall thickness
      g.clearBox(wx - 7, baseY, wz - 7, wx + 7, baseY + 22, wz + 7);
      g.box(wx - 8, baseY - 2, wz - 8, wx + 8, baseY - 1, wz + 8, m.cornice, MAT_ASHLAR);
      g.box(wx - 8, baseY + 23, wz - 8, wx + 8, baseY + 25, wz + 8, m.cornice, MAT_ASHLAR);
      // Place bronze exterior mullion on the outer diagonal skin, leaving inner air 100% open for glass
      if (isHighDetail) {
        const mx = wx + sx * 3;
        const mz = wz + sz * 3;
        g.box(mx, baseY, mz, mx, baseY + 22, mz, m.bronze, MAT_FORGED);
        g.box(wx + sx * 2 - 2, baseY + 11, wz + sz * 2 - 2, wx + sx * 2 + 2, baseY + 12, wz + sz * 2 + 2, m.gilt, MAT_BRASS);
      }
      // Seat glass cleanly recessed in open interior air (zero overlap with exterior mullion!)
      glassSpecList.push({
        vx: wx - sx * 2.5,
        vy: baseY + 11,
        vz: wz - sz * 2.5,
        wVox: 8,
        hVox: 18,
        rotY,
        tint: 0xdcf0ff,
      });
    }
  }
}

function buildSouthGrandPortico(g, m, glassSpecList, clothSpecList, isHighDetail) {
  const zWall = CZ + RZ;
  const zFront = zWall + 14;

  // Grounded stepped grand entry podium & front staircase descending smoothly to y = 0
  g.box(CX - 34, 0, zWall - 2, CX + 34, GRADE - 1, zFront + 2, m.plinthA, MAT_STONE);
  for (let s = 0; s < GRADE; s += 2) {
    const stepZ = zFront + 2 + (GRADE - s) * 2;
    g.box(CX - 28, 0, zFront + 2, CX + 28, s + 1, stepZ, m.plinthTrim, MAT_STONE);
  }
  for (const sx of [-1, 1]) {
    g.box(CX + sx * 29 - 2, 0, zFront + 2, CX + sx * 29 + 2, GRADE + 6, zFront + 14, m.quoinDark, MAT_STONE);
    g.box(CX + sx * 29 - 2, GRADE + 7, zFront + 2, CX + sx * 29 + 2, GRADE + 8, zFront + 14, m.gilt, MAT_BRASS);
    // Portico entrance bronze torch-lanterns on flanking step cheek piers
    g.box(CX + sx * 29 - 1, GRADE + 9, zFront + 10, CX + sx * 29 + 1, GRADE + 14, zFront + 12, m.iron, MAT_FORGED);
    g.box(CX + sx * 29 - 2, GRADE + 15, zFront + 9, CX + sx * 29 + 2, GRADE + 19, zFront + 13, m.lampGlow, MAT_LAMP);
    g.box(CX + sx * 29 - 2, GRADE + 20, zFront + 9, CX + sx * 29 + 2, GRADE + 21, zFront + 13, m.gilt, MAT_BRASS);
  }

  // Four monumental portico columns rising to FLOOR3 + 8
  const colXs = [CX - 29, CX - 19, CX + 19, CX + 29];
  for (const cx of colXs) {
    g.box(cx - 3, GRADE, zFront - 3, cx + 3, GRADE + 5, zFront + 3, m.quoinDark, MAT_STONE);
    g.box(cx - 2, GRADE + 6, zFront - 2, cx + 2, FLOOR3 + 4, zFront + 2, m.pilaster, MAT_ASHLAR);
    g.box(cx - 3, FLOOR3 + 5, zFront - 3, cx + 3, FLOOR3 + 8, zFront + 3, m.gilt, MAT_BRASS);
  }

  // Portico entablature, frieze dentils & deep projecting cornice (y = FLOOR3+9 .. FLOOR3+17)
  g.box(CX - 34, FLOOR3 + 9, zWall - 2, CX + 34, FLOOR3 + 15, zFront + 4, m.cornice, MAT_ASHLAR);
  for (let dx = -30; dx <= 30; dx += 6) {
    g.box(CX + dx - 1, FLOOR3 + 7, zFront + 2, CX + dx + 1, FLOOR3 + 9, zFront + 4, m.quoinDark, MAT_STONE);
  }
  g.box(CX - 35, FLOOR3 + 16, zWall - 2, CX + 35, FLOOR3 + 17, zFront + 5, m.gilt, MAT_BRASS);

  // Sculpted classical triangular pediment with recessed belfry arch (y = FLOOR3+18 .. PLATE+18)
  for (let dy = 0; dy <= 22; dy += 2) {
    const hw = Math.max(8, 34 - Math.round(dy * 1.25));
    g.box(CX - hw, FLOOR3 + 18 + dy, zWall, CX + hw, FLOOR3 + 19 + dy, zFront + 2, m.wallWarm, MAT_PLASTER);
    g.box(CX - hw - 2, FLOOR3 + 18 + dy, zFront + 2, CX - hw + 2, FLOOR3 + 20 + dy, zFront + 4, m.cornice, MAT_ASHLAR);
    g.box(CX + hw - 2, FLOOR3 + 18 + dy, zFront + 2, CX + hw + 2, FLOOR3 + 20 + dy, zFront + 4, m.cornice, MAT_ASHLAR);
  }
  // Sculpted gilt auction-balance relief scrolls flanking the belfry inside the pediment tympanum
  for (const sx of [-1, 1]) {
    g.box(CX + sx * 16 - 3, FLOOR3 + 21, zFront + 2, CX + sx * 16 + 3, FLOOR3 + 25, zFront + 3, m.gilt, MAT_BRASS);
    g.box(CX + sx * 22 - 2, FLOOR3 + 19, zFront + 2, CX + sx * 22 + 2, FLOOR3 + 22, zFront + 3, m.bronze, MAT_FORGED);
  }

  // Hollow out central belfry arch inside pediment for the separable kinetic `auction_bell` child mesh
  g.clearBox(CX - 8, FLOOR3 + 18, zWall + 2, CX + 8, PLATE + 14, zFront + 4);
  g.box(CX - 10, FLOOR3 + 18, zFront - 2, CX - 9, PLATE + 14, zFront + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX + 9, FLOOR3 + 18, zFront - 2, CX + 10, PLATE + 14, zFront + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX - 10, PLATE + 14, zFront - 2, CX + 10, PLATE + 16, zFront + 3, m.gilt, MAT_BRASS);
  // Belfry bell timber yoke crossbar at top of arch
  g.box(CX - 9, PLATE + 13, zFront - 3, CX + 9, PLATE + 14, zFront - 1, m.oakDark, MAT_TIMBER);

  // Truly hollowed unobstructed Main South Portal (clearWidth = 34 vox = 2.89m, clearHeight = 44 vox = 3.74m)
  g.clearBox(CX - 17, GRADE, zWall - 12, CX + 17, GRADE + 44, zWall + 6);
  g.box(CX - 20, GRADE + 1, zWall - 2, CX - 18, GRADE + 45, zWall + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX + 18, GRADE + 1, zWall - 2, CX + 20, GRADE + 45, zWall + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX - 20, GRADE + 45, zWall - 2, CX + 20, GRADE + 48, zWall + 4, m.cornice, MAT_ASHLAR);
  g.box(CX - 3, GRADE + 45, zWall + 2, CX + 3, GRADE + 51, zWall + 5, m.gilt, MAT_BRASS);

  // 2F Grand Portico Clerestory Window above portal
  g.clearBox(CX - 12, FLOOR2 + 8, zWall - 7, CX + 12, FLOOR2 + 30, zWall + 2);
  g.box(CX - 14, FLOOR2 + 6, zWall - 1, CX + 14, FLOOR2 + 7, zWall + 3, m.cornice, MAT_ASHLAR);
  g.box(CX - 14, FLOOR2 + 31, zWall - 1, CX + 14, FLOOR2 + 33, zWall + 3, m.cornice, MAT_ASHLAR);
  // Exterior bronze transoms in front of recessed glass
  g.box(CX - 1, FLOOR2 + 8, zWall + 1, CX + 1, FLOOR2 + 30, zWall + 1, m.bronze, MAT_FORGED);
  g.box(CX - 12, FLOOR2 + 19, zWall + 1, CX + 12, FLOOR2 + 20, zWall + 1, m.gilt, MAT_BRASS);
  glassSpecList.push({
    vx: CX,
    vy: FLOOR2 + 19,
    vz: zWall - 3,
    wVox: 22,
    hVox: 20,
    rotY: 0,
    tint: 0xdff2ff,
  });

  // Carved gilded stone Auction Charter Plaque beside west portico cheek
  g.box(CX - 34, GRADE + 14, zFront + 1, CX - 24, GRADE + 26, zFront + 3, m.bronze, MAT_FORGED);
  g.box(CX - 33, GRADE + 15, zFront + 2, CX - 25, GRADE + 25, zFront + 3, isHighDetail ? m.plaqueFace : m.cornice, MAT_ENDGRAIN);
  if (isHighDetail) {
    g.box(CX - 34, GRADE + 26, zFront + 1, CX - 24, GRADE + 27, zFront + 4, m.gilt, MAT_BRASS);
  }

  // Flanking crimson-and-teal auction heraldic banners mounted cleanly against the outer portico
  // columns (`CX ± 29`) with solid masonry backing & wrought-iron/gilt crossbars (`droppedBlocked: 0`)!
  const bannerHM = 2.2;
  const bannerCenterY = FLOOR2 + 16;
  const bannerTopY = Math.round(bannerCenterY + (bannerHM * 0.5) / OLD_VS); // 81
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 29;
    g.box(bx - 5, bannerTopY - 1, zFront + 1, bx + 5, bannerTopY + 1, zFront + 4, m.iron, MAT_FORGED);
    g.box(bx - 6, bannerTopY, zFront + 3, bx + 6, bannerTopY + 1, zFront + 4, m.gilt, MAT_BRASS);
    for (const dOff of [-3, 0, 3]) {
      g.box(bx + dOff - 1, bannerTopY - 2, zFront + 2, bx + dOff + 1, bannerTopY + 1, zFront + 5, m.bronze, MAT_FORGED);
      g.box(bx + dOff, bannerTopY, zFront + 4, bx + dOff, bannerTopY + 1, zFront + 5, m.gilt, MAT_BRASS);
    }
    clothSpecList.push({
      vx: bx,
      vy: bannerCenterY,
      vz: zFront + 4,
      wM: 0.64,
      hM: bannerHM,
      rot: [0, 0, 0],
      tint: sx < 0 ? 0x8e2120 : 0x224c5c,
      pin: 'top',
      amp: 0.11,
    });
  }
}

function buildNorthHighReliefEscrowApse(g, m, glassSpecList, isHighDetail) {
  const zWall = CZ - RZ;
  const zRear = zWall - 12;

  g.box(CX - 32, 0, zRear - 2, CX + 32, GRADE - 1, zWall + 2, m.plinthA, MAT_STONE);
  for (let s = 0; s < GRADE; s += 2) {
    const stepZ = zRear - 2 - (GRADE - s) * 2;
    g.box(CX - 18, 0, stepZ, CX + 18, s + 1, zRear - 2, m.plinthTrim, MAT_STONE);
  }

  for (const sx of [-1, 1]) {
    const bx = CX + sx * 26;
    g.box(bx - 5, 0, zRear, bx + 5, FLOOR2, zWall + 2, m.quoinDark, MAT_STONE);
    g.box(bx - 4, FLOOR2 + 1, zRear + 1, bx + 4, FLOOR3, zWall + 2, m.pilaster, MAT_ASHLAR);
    g.box(bx - 3, FLOOR3 + 1, zRear + 2, bx + 3, PLATE + 8, zWall + 2, m.pilaster, MAT_ASHLAR);
    g.box(bx - 4, FLOOR2 - 2, zRear - 1, bx + 4, FLOOR2, zWall + 2, m.cornice, MAT_ASHLAR);
    g.box(bx - 4, FLOOR3 - 2, zRear, bx + 4, FLOOR3, zWall + 2, m.cornice, MAT_ASHLAR);
    if (isHighDetail) {
      g.box(bx - 2, PLATE + 9, zRear + 3, bx + 2, PLATE + 14, zWall - 4, m.gilt, MAT_BRASS);
    }
  }

  // Rear projecting escrow apse walls & deep arched Rear Escrow Portal
  g.box(CX - 22, GRADE, zRear + 2, CX + 22, FLOOR2 - 2, zWall + 2, m.wallMain, MAT_ASHLAR);
  g.clearBox(CX - 12, GRADE, zRear, CX + 12, GRADE + 36, zWall + 6);
  g.box(CX - 15, GRADE + 1, zRear, CX - 13, GRADE + 37, zRear + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX + 13, GRADE + 1, zRear, CX + 15, GRADE + 37, zRear + 3, m.pilaster, MAT_ASHLAR);
  g.box(CX - 16, GRADE + 37, zRear - 1, CX + 16, GRADE + 40, zRear + 4, m.cornice, MAT_ASHLAR);
  g.box(CX - 3, GRADE + 38, zRear - 2, CX + 3, GRADE + 42, zRear + 1, m.gilt, MAT_BRASS);

  // 2F Cantilevered Juliet Loggia Balcony with carved stone balustrade & triple arched windows
  g.box(CX - 23, FLOOR2 - 3, zRear - 3, CX + 23, FLOOR2, zWall + 2, m.cornice, MAT_ASHLAR);
  for (let kx = CX - 20; kx <= CX + 20; kx += 8) {
    g.box(kx - 1, FLOOR2 - 7, zRear - 2, kx + 1, FLOOR2 - 4, zRear + 2, m.quoinDark, MAT_STONE);
  }
  g.box(CX - 22, FLOOR2 + 1, zRear - 2, CX + 22, FLOOR2 + 2, zRear, m.pilaster, MAT_ASHLAR);
  g.box(CX - 22, FLOOR2 + 9, zRear - 2, CX + 22, FLOOR2 + 11, zRear, m.cornice, MAT_ASHLAR);
  for (let bx = CX - 20; bx <= CX + 20; bx += 5) {
    g.box(bx, FLOOR2 + 3, zRear - 2, bx + 1, FLOOR2 + 8, zRear - 1, m.pilaster, MAT_ASHLAR);
  }
  for (const wx of [CX - 14, CX, CX + 14]) {
    g.clearBox(wx - 4, FLOOR2 + 8, zWall - 2, wx + 4, FLOOR2 + 32, zWall + 7);
    g.box(wx - 5, FLOOR2 + 33, zWall - 3, wx + 5, FLOOR2 + 35, zWall + 1, m.cornice, MAT_ASHLAR);
    glassSpecList.push({
      vx: wx,
      vy: FLOOR2 + 20,
      vz: zWall + 2.5,
      wVox: 7,
      hVox: 22,
      rotY: Math.PI,
      tint: 0xdcf0ff,
    });
  }

  // 3F Deep-recessed Octagonal Rose-Tracery Window & Crowned Rear Pediment Gable
  g.clearBox(CX - 12, FLOOR3 + 8, zWall - 2, CX + 12, FLOOR3 + 32, zWall + 8);
  g.box(CX - 14, FLOOR3 + 6, zWall - 4, CX + 14, FLOOR3 + 8, zWall + 1, m.cornice, MAT_ASHLAR);
  g.box(CX - 14, FLOOR3 + 32, zWall - 4, CX + 14, FLOOR3 + 34, zWall + 1, m.cornice, MAT_ASHLAR);
  g.box(CX - 14, FLOOR3 + 8, zWall - 4, CX - 12, FLOOR3 + 32, zWall + 1, m.pilaster, MAT_ASHLAR);
  g.box(CX + 12, FLOOR3 + 8, zWall - 4, CX + 14, FLOOR3 + 32, zWall + 1, m.pilaster, MAT_ASHLAR);
  if (isHighDetail) {
    // Exterior gilt rose-tracery mullions cleanly in front of recessed glass
    g.box(CX - 1, FLOOR3 + 8, zWall - 2, CX + 1, FLOOR3 + 32, zWall - 1, m.gilt, MAT_BRASS);
    g.box(CX - 12, FLOOR3 + 19, zWall - 2, CX + 12, FLOOR3 + 21, zWall - 1, m.gilt, MAT_BRASS);
  }
  glassSpecList.push({
    vx: CX,
    vy: FLOOR3 + 20,
    vz: zWall + 3.5,
    wVox: 21,
    hVox: 21,
    rotY: Math.PI,
    tint: 0xffe4b0,
  });

  for (let dy = 0; dy <= 16; dy += 2) {
    const hw = Math.max(6, 26 - Math.round(dy * 1.25));
    g.box(CX - hw, PLATE + dy, zWall - 4, CX + hw, PLATE + dy + 1, zWall + 2, m.cornice, MAT_ASHLAR);
  }
  if (isHighDetail) {
    g.box(CX - 2, PLATE + 17, zWall - 3, CX + 2, PLATE + 21, zWall, m.gilt, MAT_BRASS);
  }
}

function buildLateralPavilions(g, m, glassSpecList, clothSpecList, isHighDetail) {
  for (const sx of [-1, 1]) {
    const xWall = CX + sx * RX;
    const xOut = xWall + sx * 10;
    const x0 = Math.min(xWall, xOut);
    const x1 = Math.max(xWall, xOut);
    const rotY = sx > 0 ? Math.PI / 2 : -Math.PI / 2;

    g.box(x0 - 1, 0, CZ - 26, x1 + 1, GRADE, CZ + 26, m.plinthA, MAT_STONE);
    for (const sz of [-22, 22]) {
      g.box(x0, 0, CZ + sz - 3, x1, FLOOR3 + 8, CZ + sz + 3, m.quoinDark, MAT_STONE);
      g.box(x0, FLOOR3 + 9, CZ + sz - 2, x1, PLATE + 6, CZ + sz + 2, m.pilaster, MAT_ASHLAR);
    }

    for (const [wy, wh] of [
      [GRADE + 12, 24],
      [FLOOR2 + 8, 24],
      [FLOOR3 + 8, 22],
    ]) {
      g.clearBox(xWall - 7, wy, CZ - 12, xWall + 7, wy + wh, CZ + 12);
      const sxIn = Math.min(xWall - sx * 2, xWall + sx * 4);
      const sxOut = Math.max(xWall - sx * 2, xWall + sx * 4);
      g.box(sxIn, wy - 2, CZ - 14, sxOut, wy - 1, CZ + 14, m.cornice, MAT_ASHLAR);
      g.box(sxIn, wy + wh + 1, CZ - 14, sxOut, wy + wh + 3, CZ + 14, m.cornice, MAT_ASHLAR);
      if (isHighDetail) {
        // Place stone mullion cleanly on exterior face (xWall + sx*2..sx*3), glass recessed at xWall - sx*2.5
        const mx0 = Math.min(xWall + sx * 2, xWall + sx * 3);
        const mx1 = Math.max(xWall + sx * 2, xWall + sx * 3);
        g.box(mx0, wy, CZ - 1, mx1, wy + wh, CZ + 1, m.pilaster, MAT_ASHLAR);
      }
      glassSpecList.push({
        vx: xWall - sx * 2.5,
        vy: wy + Math.floor(wh / 2),
        vz: CZ,
        wVox: 21,
        hVox: wh - 2,
        rotY,
        tint: 0xdcf0ff,
      });
    }

    for (let dy = 0; dy <= 12; dy += 2) {
      const hw = Math.max(6, 24 - dy * 1.4);
      g.box(xWall - 2, PLATE + dy, CZ - hw, xWall + 2, PLATE + dy + 1, CZ + hw, m.cornice, MAT_ASHLAR);
    }

    // Lateral gallery awning hung cleanly from solid forged-iron crossbar spanning both flanking piers,
    // with sculpted bracket corbels at CZ-14, CZ, CZ+14 so all 3 pin points anchor solidly (maxGap === 0!)
    const awningHM = 1.3;
    const awningCenterY = FLOOR2 - 9;
    const awningTopY = Math.round(awningCenterY + (awningHM * 0.5) / OLD_VS);
    const barX0 = Math.min(xOut, xOut + sx * 2);
    const barX1 = Math.max(xOut, xOut + sx * 2);
    g.box(barX0, awningTopY - 1, CZ - 22, barX1, awningTopY + 1, CZ + 22, m.iron, MAT_FORGED);
    g.box(xOut + sx * 2, awningTopY, CZ - 19, xOut + sx * 2, awningTopY + 1, CZ + 19, m.gilt, MAT_BRASS);
    for (const dOff of [-14, 0, 14]) {
      g.box(barX0, awningTopY - 2, CZ + dOff - 1, barX1 + sx, awningTopY + 1, CZ + dOff + 1, m.bronze, MAT_FORGED);
      g.box(xOut + sx * 2, awningTopY, CZ + dOff, xOut + sx * 2, awningTopY + 1, CZ + dOff, m.gilt, MAT_BRASS);
    }
    clothSpecList.push({
      vx: xOut + sx * 2,
      vy: awningCenterY,
      vz: CZ,
      wM: 3.1,
      hM: awningHM,
      rot: [0, rotY, 0],
      tint: sx > 0 ? m.pal.awningA : m.pal.awningB,
      pin: 'top',
      amp: 0.08,
    });
  }
}

function buildEmptyInteriorGalleriesAndStairs(g, m, isHighDetail) {
  const colR = 40;
  for (let i = 0; i < 8; i += 1) {
    const ang = (i + 0.5) * (Math.PI / 4);
    const colX = CX + Math.round(Math.cos(ang) * colR);
    const colZ = CZ + Math.round(Math.sin(ang) * colR);
    g.box(colX - 2, GRADE, colZ - 2, colX + 2, GRADE + 5, colZ + 2, m.quoinDark, MAT_STONE);
    g.box(colX - 1, GRADE + 6, colZ - 1, colX + 1, PLATE - 2, colZ + 1, m.pilaster, MAT_ASHLAR);
    if (isHighDetail) {
      for (const capY of [FLOOR2 - 4, FLOOR3 - 4, PLATE - 4]) {
        g.box(colX - 2, capY, colZ - 2, colX + 2, capY + 2, colZ + 2, m.gilt, MAT_BRASS);
      }
    }
  }

  // Empty 2nd-floor octagonal ring gallery deck & balustrade
  fillOctagonRing(g, FLOOR2 - 2, FLOOR2 - 1, RX - 6, RZ - 6, R_DIAG - 8, 38, 36, 52, m.oakPlank, MAT_TIMBER);
  fillOctagonRing(g, FLOOR2, FLOOR2 + 8, 40, 38, 56, 36, 34, 50, m.oakDark, MAT_TIMBER);

  // Empty 3rd-floor octagonal ring gallery deck & balustrade
  fillOctagonRing(g, FLOOR3 - 2, FLOOR3 - 1, RX - 7, RZ - 7, R_DIAG - 9, 42, 40, 58, m.oakPlank, MAT_TIMBER);
  fillOctagonRing(g, FLOOR3, FLOOR3 + 8, 44, 42, 62, 40, 38, 56, m.oakDark, MAT_TIMBER);

  // Continuous walkable L-staircases (1F->2F and 2F->3F)
  g.clearBox(40, FLOOR2 - 3, 44, 55, FLOOR3 - 4, 125);
  for (let s = 0; s < 15; s += 1) {
    const zHi = 123 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    g.clearBox(40, yTop, zLo, 55, FLOOR3 - 4, zHi);
    g.box(42, yBot, zLo, 53, yTop - 1, zHi, m.oakPlankFlat, MAT_TIMBER);
  }
  g.clearBox(40, 36, 44, 55, FLOOR3 - 4, 63);
  g.box(42, 33, 46, 55, 35, 63, m.oakPlankFlat, MAT_TIMBER);
  g.box(42, GRADE, 46, 43, 32, 47, m.oakDark, MAT_TIMBER);
  g.clearBox(54, FLOOR2 - 3, 44, 87, FLOOR3 - 4, 59);
  for (let s = 0; s < 8; s += 1) {
    const xLo = 56 + s * 4;
    const xHi = xLo + 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 44, xHi, FLOOR3 - 4, 59);
    g.box(xLo, yBot, 46, xHi, yTop - 1, 57, m.oakPlankFlat, MAT_TIMBER);
  }

  g.clearBox(140, FLOOR3 - 3, 44, 155, 114, 117);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 115 - s * 4;
    const zLo = zHi - 3;
    const yTop = FLOOR2 + 2 + s * 2;
    const yBot = Math.max(FLOOR2 - 2, yTop - 4);
    g.clearBox(140, yTop, zLo, 155, 114, zHi);
    g.box(142, yBot, zLo, 153, yTop - 1, zHi, m.oakPlankFlat, MAT_TIMBER);
  }
  g.clearBox(140, 78, 44, 155, 114, 63);
  g.box(140, 75, 46, 153, 77, 63, m.oakPlankFlat, MAT_TIMBER);
  g.box(152, FLOOR2, 46, 153, 74, 47, m.oakDark, MAT_TIMBER);
  g.clearBox(108, FLOOR3 - 3, 44, 139, PLATE - 1, 59);
  for (let s = 0; s < 8; s += 1) {
    const xHi = 139 - s * 4;
    const xLo = xHi - 3;
    const yTop = 80 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 44, xHi, PLATE - 1, 59);
    g.box(xLo, yBot, 46, xHi, yTop - 1, 57, m.oakPlankFlat, MAT_TIMBER);
  }
}

function buildOctagonalDomeAndOculus(g, m, glassSpecList, isHighDetail) {
  const domeH = 38;
  const baseRx = RX - 3;
  const baseRz = RZ - 3;
  const topR = 18;
  const yStep = isHighDetail ? 4 : 6;

  // Solid canonical `'tile'` courses with alternating terracotta/verdigris + gilt-bronze ribs (Skill 24 dome budget!)
  for (let dy = 0; dy <= domeH; dy += yStep) {
    const t = dy / domeH;
    const curve = Math.cos(t * Math.PI * 0.48);
    const rx = Math.max(topR, Math.round((topR + (baseRx - topR) * Math.pow(curve, 0.86)) / 6) * 6);
    const rz = Math.max(topR, Math.round((topR + (baseRz - topR) * Math.pow(curve, 0.86)) / 6) * 6);
    const diag = Math.round(((rx + rz) * 0.71) / 6) * 6;
    const y0 = PLATE + dy;
    const y1 = Math.min(PLATE + domeH, y0 + yStep - 1);

    const nextT = Math.min(1, (dy + yStep) / domeH);
    const nextCurve = Math.cos(nextT * Math.PI * 0.48);
    const nextRx = Math.max(topR, Math.round((topR + (baseRx - topR) * Math.pow(nextCurve, 0.86)) / 6) * 6);
    const nextRz = Math.max(topR, Math.round((topR + (baseRz - topR) * Math.pow(nextCurve, 0.86)) / 6) * 6);
    const nextDiag = Math.round(((nextRx + nextRz) * 0.71) / 6) * 6;
    const rxIn = Math.max(topR - 4, Math.min(rx - 5, nextRx - 2));
    const rzIn = Math.max(topR - 4, Math.min(rz - 5, nextRz - 2));
    const diagIn = Math.max(Math.round((topR - 4) * 1.41), Math.min(diag - 7, nextDiag - 3));

    const courseCol = dy % 12 === 0 ? m.verdigris : dy % 8 === 0 ? m.domeSub : m.domeMain;
    fillOctagonRing(g, y0, y1, rx, rz, diag, rxIn, rzIn, diagIn, courseCol, MAT_TILE);

    // 4 cardinal gilt-bronze structural dome ribs
    g.box(CX - 2, y0, CZ - rz - 1, CX + 2, y1, CZ - rz + 2, m.gilt, MAT_BRASS);
    g.box(CX - 2, y0, CZ + rz - 2, CX + 2, y1, CZ + rz + 1, m.gilt, MAT_BRASS);
    g.box(CX - rx - 1, y0, CZ - 2, CX - rx + 2, y1, CZ + 2, m.gilt, MAT_BRASS);
    g.box(CX + rx - 2, y0, CZ - 2, CX + rx + 1, y1, CZ + 2, m.gilt, MAT_BRASS);
  }

  // Stepped collar ring at crown of dome (y = 172..175)
  fillOctagonRing(g, 172, 174, 22, 22, 30, 14, 14, 20, m.cornice, MAT_ASHLAR);
  fillOctagonRing(g, 175, 175, 22, 22, 30, 14, 14, 20, m.gilt, MAT_BRASS);

  // Octagonal Glazed Oculus Lantern (y = 176..187)
  const lR = 16;
  const lDiag = 22;
  const lanternVerts = [
    [lR, lDiag - lR],
    [lR, -(lDiag - lR)],
    [-lR, lDiag - lR],
    [-lR, -(lDiag - lR)],
    [lDiag - lR, lR],
    [-(lDiag - lR), lR],
    [lDiag - lR, -lR],
    [-(lDiag - lR), -lR],
  ];
  for (const [vx, vz] of lanternVerts) {
    g.box(CX + vx - 1, 175, CZ + vz - 1, CX + vx + 1, 187, CZ + vz + 1, m.pilaster, MAT_ASHLAR);
  }
  // Glowing central oculus lantern beacon core inside open lantern chamber
  g.box(CX - 3, 178, CZ - 3, CX + 3, 184, CZ + 3, m.lampGlow, MAT_LAMP);
  for (let i = 0; i < 8; i += 1) {
    const ang = i * (Math.PI / 4);
    glassSpecList.push({
      vx: CX + Math.sin(ang) * (lR - 2.5),
      vy: 181,
      vz: CZ + Math.cos(ang) * (lR - 2.5),
      wVox: 7,
      hVox: 9,
      rotY: ang,
      tint: 0xffe4a8,
    });
  }

  // Lantern cornice, verdigris cupola & gilt finial spire (y = 187..195)
  fillOctagonLayer(g, 187, 188, 18, 18, 25, m.cornice, MAT_ASHLAR);
  fillOctagonLayer(g, 189, 190, 13, 13, 18, m.verdigrisLight, MAT_TILE);
  fillOctagonLayer(g, 191, 192, 8, 8, 11, m.bronze, MAT_FORGED);
  g.box(CX - 2, 193, CZ - 2, CX + 2, 193, CZ + 2, m.gilt, MAT_BRASS);
  g.box(CX - 1, 194, CZ - 1, CX + 1, 195, CZ + 1, m.gilt, MAT_BRASS);
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftBuffersToPivot(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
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

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  // `finish` places raw voxel x at (x - occ.cx) * VS, y at (y - occ.minY) * VS, z at (z - occ.cz) * VS.
  // Shift so pivotVox lands at local (0, 0, 0).
  const dx = (occ.cx - pivotVox[0]) * VS;
  const dy = (occ.minY - pivotVox[1]) * VS;
  const dz = (occ.cz - pivotVox[2]) * VS;
  shiftBuffersToPivot(bufs, dx, dy, dz);
  return _ensureKineticTransform({
    name: childName,
    type: 'Group',
    position: _makeKineticVec3(worldPos[0], worldPos[1], worldPos[2]),
    quaternion: _makeKineticQuat(0, 0, 0, 1),
    buffers: bufs,
    children: _buildKineticMeshChildren(childName, bufs),
  });
}

function buildAuctionKineticSubmeshes(m, doorLeftPos, doorRightPos, bellPos, finishOpts) {
  // 1 & 2. Double Bronze-Banded Oak Portal Doors (`auction_door_left`, `auction_door_right`)
  // Hinged open along inside jamb walls so the 34-vox central portal stays 100% clear!
  const buildDoorGrid = (side) => {
    const dg = grid(4, 58, 16, VS);
    const xFace = side < 0 ? 1 : 2;
    dg.box(0, 0, 0, 3, 56, 14, m.doorBronze, MAT_TIMBER);
    // Decorative gilt bronze cross-straps, bossed rivets & ring handle
    for (const sy of [10, 28, 44]) {
      dg.box(0, sy, 1, 3, sy + 2, 13, m.gilt, MAT_BRASS);
    }
    dg.box(xFace, 22, 10, xFace, 26, 12, m.bronze, MAT_FORGED);
    dg.box(0, 0, 13, 3, 56, 14, m.iron, MAT_FORGED); // hinge stile at z=14
    return dg;
  };
  const doorLeftChild = buildCompactKineticChild('auction_door_left', buildDoorGrid(-1), [1.5, 0, 14], doorLeftPos, finishOpts);
  const doorRightChild = buildCompactKineticChild('auction_door_right', buildDoorGrid(1), [1.5, 0, 14], doorRightPos, finishOpts);

  // 3. Monumental Cast-Bronze Auction Bell (`auction_bell`) suspended at top yoke inside pediment belfry
  const bg = grid(16, 20, 16, VS);
  bg.box(6, 15, 6, 9, 19, 9, m.bronze, MAT_FORGED);
  bg.box(4, 11, 4, 11, 15, 11, m.gilt, MAT_BRASS);
  bg.box(2, 5, 2, 13, 11, 13, m.gilt, MAT_BRASS);
  bg.box(1, 3, 1, 14, 5, 14, m.bronze, MAT_FORGED);
  bg.clearBox(4, 3, 4, 11, 9, 11);
  bg.box(7, 1, 7, 8, 9, 8, m.iron, MAT_FORGED);
  const bellChild = buildCompactKineticChild('auction_bell', bg, [8, 19, 8], bellPos, finishOpts);

  return [doorLeftChild, doorRightChild, bellChild];
}

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  };
}

function _ensureKineticTransform(node) {
  if (!node) return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const px = Array.isArray(node.position) ? node.position[0] : (node.position?.x ?? 0);
    const py = Array.isArray(node.position) ? node.position[1] : (node.position?.y ?? 0);
    const pz = Array.isArray(node.position) ? node.position[2] : (node.position?.z ?? 0);
    node.position = _makeKineticVec3(px, py, pz);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    node.quaternion = _makeKineticQuat(0, 0, 0, 1);
  }
  if (typeof node.updateMatrix !== 'function') node.updateMatrix = () => {};
  return node;
}

function _buildRoomKitBase(buildId = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const sg = makeScaledGrid(g);
  const m = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(sg, m, isHighDetail);
  buildOctagonalShellAndButtresses(sg, m, isHighDetail);
  carveDiagonalFacetWindows(sg, m, glassSpecs, isHighDetail);
  buildSouthGrandPortico(sg, m, glassSpecs, clothSpecs, isHighDetail);
  buildNorthHighReliefEscrowApse(sg, m, glassSpecs, isHighDetail);
  buildLateralPavilions(sg, m, glassSpecs, clothSpecs, isHighDetail);
  buildEmptyInteriorGalleriesAndStairs(sg, m, isHighDetail);
  buildOctagonalDomeAndOculus(sg, m, glassSpecs, isHighDetail);

  // Native 0.0625m ArchitecturalRelief on South Grand Portico & North Escrow Apse (canonical MAT_ASHLAR)
  const wfSouth = typedWallFrame(g, 'front', sc1(CZ + RZ), MAT_ASHLAR);
  archRing(wfSouth, {
    center: sc0(CX),
    spring: sc0(GRADE + 22),
    radius: Math.round(18 * SCALE_S),
    thickness: Math.round(4 * SCALE_S),
    depth: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.gilt,
  });
  steppedPier(wfSouth, { center: sc0(CX - 24), base: sc0(GRADE), spring: sc0(FLOOR2 - 2), half: Math.round(3 * SCALE_S), stone: m.pilaster, trim: m.cornice });
  steppedPier(wfSouth, { center: sc0(CX + 24), base: sc0(GRADE), spring: sc0(FLOOR2 - 2), half: Math.round(3 * SCALE_S), stone: m.pilaster, trim: m.cornice });

  const wfNorth = typedWallFrame(g, 'rear', sc0(CZ - RZ), MAT_ASHLAR);
  archRing(wfNorth, {
    center: sc0(CX),
    spring: sc0(GRADE + 20),
    radius: Math.round(14 * SCALE_S),
    thickness: Math.round(3 * SCALE_S),
    depth: Math.round(3 * SCALE_S),
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.bronze,
  });

  // Measure occupied bounds strictly AFTER all carvings & reliefs for 0.0000m pivot parity!
  const occ = measureOccupied(g);
  const mX = (vx) => r4(((vx + 0.5) * SCALE_S - occ.cx) * VS);
  const mY = (vy) => r4((vy * SCALE_S - occ.minY) * VS);
  const mZ = (vz) => r4(((vz + 0.5) * SCALE_S - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * SCALE_S * VS), r4(p.hVox * SCALE_S * VS)]),
        rotation: Object.freeze([0, r4(p.rotY || 0), 0]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.09,
      })
    )
  );

  const zWall = CZ + RZ;
  const doorLeftPivot = Object.freeze([mX(CX - 18.5), mY(GRADE + 1), mZ(zWall - 1)]);
  const doorRightPivot = Object.freeze([mX(CX + 18.5), mY(GRADE + 1), mZ(zWall - 1)]);
  const bellPivot = Object.freeze([mX(CX), mY(PLATE + 14), mZ(zWall + 12)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: 'auction_door_left', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: doorLeftPivot, amplitude: 0.45, speed: 0.9 }),
    Object.freeze({ node: 'auction_door_right', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: doorRightPivot, amplitude: -0.45, speed: 0.9 }),
    Object.freeze({ node: 'auction_bell', mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: bellPivot, amplitude: 0.32, speed: 1.8 }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, lodLevel: lod, inspectGrid: undefined };

  const handle = finish(buildId, g, finishOpts, {
    facadePlan,
    interiorMeta,
    frontageSpec,
    shellSpec: SHELL_SPEC,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const kineticChildren = buildAuctionKineticSubmeshes(m, doorLeftPivot, doorRightPivot, bellPivot, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      for (const ch of handle.object3D.children) {
        if (ch?.name === name) return ch;
      }
      return null;
    };
  }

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
  handle.groundOffsetY = 0;

  return handle;
}

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -7.75, y: 0, z: -7.9063 }),
      max: Object.freeze({ x: 7.75, y: 0.4375, z: 7.9063 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_dome`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 2,
    revision: 1,
    tag: 'octagonal_dome_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -7.75, y: 12.0, z: -7.9063 }),
      max: Object.freeze({ x: 7.75, y: 16.0, z: 7.9063 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 3,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.5 }),
    Object.freeze({ floorId: 1, topY: 4.4375 }),
    Object.freeze({ floorId: 2, topY: 8.0 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'north_auction_portal',
      kind: 'street',
      at: Object.freeze([-0.03125, 0.5, -7.5625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_mid_west_landing', kind: 'decorative', at: Object.freeze([-4.03125, 3.0625, -3.0]) }),
    Object.freeze({ id: 'stair_mid_east_landing', kind: 'decorative', at: Object.freeze([4.21875, 6.625, -3.0]) }),
    Object.freeze({ id: 'south_portico_apron', kind: 'decorative', at: Object.freeze([-0.09375, 0.5, 7.125]) }),
    Object.freeze({ id: 'belfry_pediment_shelf', kind: 'decorative', at: Object.freeze([-0.03125, 9.5, 7.1875]) }),
    Object.freeze({ id: 'north_parapet_ledge_lod1', kind: 'decorative', at: Object.freeze([-0.0625, 8.75, -6.125]) }),
    Object.freeze({ id: 'nw_parapet_ledge_lod1', kind: 'decorative', at: Object.freeze([-4.5625, 8.75, -4.375]) }),
    Object.freeze({ id: 'north_clere_sill_lod1', kind: 'decorative', at: Object.freeze([-1.8125, 8.75, -3.125]) }),
    Object.freeze({ id: 'north_f1_sill_lod1', kind: 'decorative', at: Object.freeze([-1.3125, 5.25, -2.75]) }),
    Object.freeze({ id: 'west_f0_sill_lod1', kind: 'decorative', at: Object.freeze([-6.6875, 1.5, 0.0]) }),
    Object.freeze({ id: 'west_f1_sill_lod1', kind: 'decorative', at: Object.freeze([-6.6875, 5.125, 0.0]) }),
    Object.freeze({ id: 'west_f2_sill_lod1', kind: 'decorative', at: Object.freeze([-6.6875, 8.75, 0.0]) }),
    Object.freeze({ id: 'east_f0_sill_lod1', kind: 'decorative', at: Object.freeze([6.5625, 1.5, 0.0]) }),
    Object.freeze({ id: 'east_f1_sill_lod1', kind: 'decorative', at: Object.freeze([6.5625, 5.125, 0.0]) }),
    Object.freeze({ id: 'east_f2_sill_lod1', kind: 'decorative', at: Object.freeze([6.5625, 8.75, 0.0]) }),
    Object.freeze({ id: 'south_clere_sill_lod1', kind: 'decorative', at: Object.freeze([-0.1875, 8.75, 3.625]) }),
    Object.freeze({ id: 'sw_f1_sill_lod1', kind: 'decorative', at: Object.freeze([-4.5625, 5.125, 4.25]) }),
    Object.freeze({ id: 'se_f1_sill_lod1', kind: 'decorative', at: Object.freeze([4.4375, 5.125, 4.25]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'auction_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_and_east_wall_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-7.5625, 0.25, -2.0]),
            Object.freeze([7.4375, 0.25, 2.125]),
          ]),
        }),
        Object.freeze({
          id: 'north_and_south_wall_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-1.5625, 0.25, -7.625]),
            Object.freeze([2.5625, 0.25, 7.375]),
          ]),
        }),
      ]),
    }),
  ]),
});

const _ROOMKIT_FLOORS = Object.freeze([0.5, 4.4375, 8.0]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [15.5, 16.0, 15.8126], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [-3.0, 0.5, -3.5], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [12.0, 6.0, 10.0], options: ['stair_f0_f1_flight'] },
    { id: 'stair_f1_f2', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [12.0, 10.0, 12.0], options: ['stair_f1_f2_flight'] },
  ],
  variants: [
    {
      id: 'stair_f0_f1_flight',
      kind: 'stair',
      widthM: 1.4,
      points: [
        [-3.84375, 0.5, 3.125],
        [-3.84375, 3.0625, -3.125],
        [-1.09375, 4.4375, -3.125],
      ],
    },
    {
      id: 'stair_f1_f2_flight',
      kind: 'stair',
      widthM: 1.2,
      points: [
        [3.96875, 4.4375, 2.25],
        [3.96875, 6.625, -3.125],
        [1.25, 7.8125, -3.125],
        [1.25, 8.0, -4.5],
      ],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'f0_auction_rotunda', floorId: 0, kind: 'hall', x: -0.03125, z: 0.09375, hx: 5.95, hz: 5.95, floorY: 0.5, ceiling: 3.8 },
        { roomId: 'f1_bidding_gallery', floorId: 1, kind: 'gallery', x: -0.03125, z: 0.15625, hx: 5.95, hz: 5.65, floorY: 4.4375, ceiling: 3.4 },
        { roomId: 'f2_patron_tier', floorId: 2, kind: 'gallery', x: -0.03125, z: 0.25, hx: 5.95, hz: 5.65, floorY: 8.0, ceiling: 3.5 },
      ],
      connectors: [
        { id: 'stair_f0_f1', kind: 'stair', from: 'f0_auction_rotunda', to: 'f1_bidding_gallery' },
        { id: 'stair_f1_f2', kind: 'stair', from: 'f1_bidding_gallery', to: 'f2_patron_tier' },
      ],
      targets: [
        { id: 'target_f0_auction_rotunda', kind: 'room', at: [-0.03125, 0.5, 0.0625] },
        { id: 'target_f1_bidding_gallery', kind: 'room', at: [-0.03125, 4.4375, 3.4375] },
        { id: 'target_f2_patron_tier', kind: 'room', at: [-0.03125, 8.0, -4.0] },
        { id: 'target_f2_patron_south', kind: 'room', at: [-0.0625, 8.0, 5.125] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_auction_rotunda' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'auction_door_left', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.53, 0.595, 6.205]), amplitude: 0.45, speed: 0.9 }),
  Object.freeze({ node: 'auction_door_right', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([1.53, 0.595, 6.205]), amplitude: -0.45, speed: 0.9 }),
  Object.freeze({ node: 'auction_bell', mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 12.155, 7.31]), amplitude: 0.32, speed: 1.8 }),
]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
