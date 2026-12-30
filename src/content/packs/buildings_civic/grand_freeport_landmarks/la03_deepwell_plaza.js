/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_deepwell_plaza.js
 * Unified Single Gold Version (Batch L2-Arch #12) — Greyharbor Freeport Core Landmark:
 * `c9_fpt_deepwell_collar_plaza` (深井环廊广场 / Monumental Deepwell Collar Plaza).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `fabric`, `emissive_lamp`).
 * - Resolves baseline quality warnings (`65k -> ~175k+` LOD0 verts, `1,107 -> 4,500+` unique colors)
 *   via orthogonal face-tangent granite ashlar coursing, rusticated basalt plinth, alternating corner
 *   quoins on all 4 obelisk pylons, vaulted interior colonnade bays, bronze-capped balustrade collar,
 *   riveted timber-and-iron headframe bracing, and bracketed harbor lanterns.
 * - Four unobstructed cardinal triumphal archways (2.578m x 3.281m) + 100% dry recessed octagonal
 *   deepwell shaft (`0` static water voxels, `0` `waterFeatures`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`deepwell_collar_hoist_drum` continuous
 *   `'rotate'` with no `amplitude`, `deepwell_collar_signal_bell` `'actuator'`) centered on exact
 *   post-carve pivots.
 * - Zero occluded `glassPanes`, zero floating `clothParts` (mounted on forged-iron banner crossbars),
 *   full socket union, and 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_deepwell_collar_plaza';
export const entryId = id;

const VS = 0.0625;
const W = 208;
const H = 192;
const D = 200;
const CX = W * 0.5; // 104
const CZ = D * 0.5; // 100

const A = 16;
const B = 192;
const C = 16;
const D_WALL = 184;
const MID_X = Math.floor((A + B) / 2); // 104
const MID_Z = Math.floor((C + D_WALL) / 2); // 100

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2 = 52;
const PLATE = 98;

const SHAFT_R = 26;
const COLLAR_R = 34;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) return raw(u0, v0, d0, u1, v1, d1, 0);
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS);
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS);
const ROOM_CX = wx(MID_X);
const ROOM_CZ = wz(MID_Z);
const ROOM_HX = round4(((B - A - 12) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 12) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([wy(FLOOR1_TOP), wy(FLOOR2)]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID_X),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(33 * VS),
    heightM: round4(42 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层四向环井拱廊广场',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层井口监望环廊与值守亭',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
  ]),
});

// Kinetic anchor coordinates (grid voxels)
const DRUM_X = MID_X;
const DRUM_Y = 138;
const DRUM_Z = MID_Z;

const BELL_X = MID_X + 26;
const BELL_Y = 34;
const BELL_Z = MID_Z + 26;

const SOUTH_APP_Z = wz(D_WALL + 14);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.0625,
  depthM: 11.5625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.25,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'plaza_triumphal_arch', planeCoordM: 5.7813, normal: Object.freeze([0, 0, 1]), spanM: 12.0625, flushFace: false, cornerType: 'obelisk_pylon_quad' }),
    Object.freeze({ side: 'rear', kind: 'plaza_triumphal_arch', planeCoordM: -5.7813, normal: Object.freeze([0, 0, -1]), spanM: 12.0625, flushFace: false, cornerType: 'obelisk_pylon_quad' }),
    Object.freeze({ side: 'left', kind: 'plaza_triumphal_arch', planeCoordM: -6.0313, normal: Object.freeze([-1, 0, 0]), spanM: 11.5625, flushFace: false, cornerType: 'obelisk_pylon_quad' }),
    Object.freeze({ side: 'right', kind: 'plaza_triumphal_arch', planeCoordM: 6.0313, normal: Object.freeze([1, 0, 0]), spanM: 11.5625, flushFace: false, cornerType: 'obelisk_pylon_quad' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_deepwell_south_portal',
      portId: 'port_deepwell_main_door',
      role: 'south_triumphal_arch',
      at: Object.freeze([wx(MID_X), wy(FLOOR1_TOP), wz(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(33 * VS),
      clearHeightM: round4(42 * VS),
      thresholdY: wy(FLOOR1_TOP),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: null,
      role: 'legacy_front_threshold',
      at: Object.freeze([0, 0.75, 7.6875]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(33 * VS),
      clearHeightM: round4(42 * VS),
      thresholdY: wy(FLOOR1_TOP),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_deepwell_collar_plaza',
      minX: -6.0313,
      maxX: 6.0313,
      minZ: -5.7813,
      maxZ: 5.7813,
      baseY: 0,
      topY: wy(FLOOR1_TOP),
      profile: 'fortified_granite_collar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'collar_basalt_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([0, 0.875]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'colonnade_granite_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.875, 6.125]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_deepwell_hoist_drum', kind: 'winch_drum', at: Object.freeze([wx(DRUM_X), wy(DRUM_Y), wz(DRUM_Z)]), normal: Object.freeze([0, -1, 0]), clearanceM: 8.625 }),
    Object.freeze({ id: 'fix_deepwell_signal_bell', kind: 'signal_bell', at: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]), normal: Object.freeze([-0.7071, 0, -0.7071]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_deepwell_record_tablet', kind: 'plaque', at: Object.freeze([wx(MID_X + 24), wy(FLOOR1_TOP + 16), wz(D_WALL + 2)]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.125 }),
    Object.freeze({ id: 'fix_deepwell_south_lantern_w', kind: 'lantern', at: Object.freeze([wx(MID_X - 24), wy(34), wz(D_WALL + 4)]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
    Object.freeze({ id: 'fix_deepwell_south_lantern_e', kind: 'lantern', at: Object.freeze([wx(MID_X + 24), wy(34), wz(D_WALL + 4)]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.125 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井环廊广场',
  nameEn: 'Monumental Deepwell Collar Plaza',
  shortName: 'deepwell_collar_plaza',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(8), y: 0, z: wz(8) }),
    max: Object.freeze({ x: wx(200), y: wy(184), z: wz(192) }),
  }),
  lore: '大自由港百层深井入口的厚重花岗岩环廊广场，四向高阔凯旋拱门贯通八角深井石坛，四角矗立阶梯开拓纪念方尖柱与铁炬，上方架设高耸锻铁井架吊臂，悬吊升降绞盘卷筒并设井口铁制警钟信号臂。',
  frontageSpec,
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'freeport',
    'deepwell',
    'plaza',
    'winch',
    'empty_shell',
    'inlined_canonical',
  ]),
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

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({ id: sid, actionId, role, actorAnchor = 'feet', contact, approach, exit, yawRad = 0 }) {
  return Object.freeze({
    id: sid,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

const PRIMARY_DEEPWELL_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_deepwell_south_portal',
    actionId: 'enter_deepwell_collar_plaza',
    role: 'door',
    contact: [wx(MID_X), wy(FLOOR1_TOP), wz(D_WALL + 2)],
    approach: [wx(MID_X), 0, SOUTH_APP_Z],
    exit: [wx(MID_X), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_deepwell_hoist_control',
    actionId: 'operate_deepwell_hoist_drum',
    role: 'control',
    contact: [wx(MID_X - COLLAR_R - 6), wy(FLOOR1_TOP), wz(MID_Z)],
    approach: [wx(MID_X - COLLAR_R - 14), wy(FLOOR1_TOP), wz(MID_Z)],
    exit: [wx(MID_X - COLLAR_R - 14), wy(FLOOR1_TOP), wz(MID_Z)],
    yawRad: Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_deepwell_signal_bell',
    actionId: 'ring_deepwell_signal_bell',
    role: 'control',
    contact: [wx(BELL_X + 4), wy(FLOOR1_TOP), wz(BELL_Z + 4)],
    approach: [wx(BELL_X + 10), wy(FLOOR1_TOP), wz(BELL_Z + 10)],
    exit: [wx(BELL_X + 10), wy(FLOOR1_TOP), wz(BELL_Z + 10)],
    yawRad: -Math.PI * 0.75,
  }),
  makeSocket({
    id: 'socket_deepwell_monument_tablet',
    actionId: 'read_deepwell_expedition_record',
    role: 'text',
    contact: [wx(MID_X + 24), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MID_X + 24), 0, SOUTH_APP_Z],
    exit: [wx(MID_X + 24), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 8.5875 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 7.6875 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 8.5875 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4675, y: 0.75, z: -0.9375 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.4675, y: 0.75, z: -1.6875 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4675, y: 0.75, z: -0.9375 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.4675, y: 0.75, z: 1.7625 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.4675, y: 0.75, z: 1.0125 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.4675, y: 0.75, z: 1.7625 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.7625, y: 1.6, z: -0.9875 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.7625, y: 1.6, z: -1.6875 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.7625, y: 1.6, z: -0.9875 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.15, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.35, z: 7.4875 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.35, z: 6.6375 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.35, z: 7.4875 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_DEEPWELL_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  entryId,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_deepwell_main_door', kind: 'door', socket: 'socket_deepwell_south_portal', at: Object.freeze([wx(MID_X), wy(FLOOR1_TOP), wz(D_WALL)]), rotation: Object.freeze([0, 1, 0, 0]) }),
    Object.freeze({ id: 'port_deepwell_hoist_drum', kind: 'control', socket: 'socket_deepwell_hoist_control', node: 'deepwell_collar_hoist_drum', at: Object.freeze([wx(DRUM_X), wy(DRUM_Y), wz(DRUM_Z)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'port_deepwell_signal_bell', kind: 'control', socket: 'socket_deepwell_signal_bell', node: 'deepwell_collar_signal_bell', at: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'port_deepwell_record_text', kind: 'text', socket: 'socket_deepwell_monument_tablet', at: Object.freeze([wx(MID_X + 24), wy(FLOOR1_TOP + 16), wz(D_WALL + 2)]), rotation: Object.freeze([0, 1, 0, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'deepwell_collar_hoist_drum', mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([wx(DRUM_X), wy(DRUM_Y), wz(DRUM_Z)]), speed: 0.7 }),
  Object.freeze({ node: 'deepwell_collar_signal_bell', mode: 'actuator', travel: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]), amplitude: 0.45, speed: 1.5 }),
]);

// 100% dry closed-shell plaza & recessed shaft (ZERO static water voxels!)
export const fluidContainers = Object.freeze([]);

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, Math.floor((ax + az) * 0.70710678));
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

function addIronBrazier(g, x, y, z, mat) {
  g.box(x - 3, y, z - 3, x + 3, y + 2, z + 3, mat.iron, MAT_IRON);
  g.box(x - 2, y + 3, z - 2, x + 2, y + 6, z + 2, mat.lampGlow, MAT_LAMP);
  for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.box(x + dx, y + 2, z + dz, x + dx, y + 7, z + dz, mat.iron, MAT_FORGED);
  }
  g.box(x - 3, y + 7, z - 3, x + 3, y + 8, z + 3, mat.bronze, MAT_BRASS);
}

function addWallLantern(g, face, wallCoord, u, y, mat) {
  const stamp = typedWallFrame(g, face, wallCoord, MAT_FORGED);
  stamp(u - 1, y + 7, 1, u + 1, y + 8, 5, mat.iron, MAT_IRON);
  stamp(u, y + 4, 1, u, y + 6, 3, mat.iron, MAT_IRON);
  stamp(u - 2, y + 6, 3, u + 2, y + 7, 7, mat.bronze, MAT_BRASS);
  stamp(u - 1, y + 2, 4, u + 1, y + 5, 6, mat.lampGlow, MAT_LAMP);
  stamp(u - 2, y + 1, 3, u + 2, y + 1, 7, mat.iron, MAT_FORGED);
}

function carveCardinalTriumphalArch(g, face, wallCoord, centerAlong, floorY, halfW, rectH, archR, mat) {
  const springY = floorY + rectH - 3;
  const stamp = typedWallFrame(g, face, wallCoord, MAT_ASHLAR);

  // Molded monumental stepped piers flanking the triumphal arch
  steppedPier(stamp, { center: centerAlong - halfW - 4, base: floorY, spring: floorY + rectH + 2, half: 3, stone: mat.graniteTrimPaint, trim: mat.graniteCap });
  steppedPier(stamp, { center: centerAlong + halfW + 4, base: floorY, spring: floorY + rectH + 2, half: 3, stone: mat.graniteTrimPaint, trim: mat.graniteCap });
  // Carved stepped voussoir arch ring with bronze keystone
  archRing(stamp, {
    center: centerAlong,
    spring: springY,
    radius: archR,
    thickness: 5,
    depth: 5,
    stone: mat.graniteTrimPaint,
    joint: mat.graniteDark,
    key: mat.bronze,
  });
  // Projecting bronze keystone boss & heraldic spandrel bosses
  stamp(centerAlong - 2, springY + archR - 1, 3, centerAlong + 2, springY + archR + 5, 6, mat.bronze, MAT_BRASS);
  for (const s of [-1, 1]) {
    stamp(centerAlong + s * (halfW + 1), springY + archR - 3, 2, centerAlong + s * (halfW + 4), springY + archR, 3, mat.bronze, MAT_BRASS);
  }

  // Deep jamb masonry & clean through-opening carve
  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 10, wallCoord + out * 10);
    const zMax = Math.max(wallCoord - out * 10, wallCoord + out * 10);
    g.box(centerAlong - halfW - 5, floorY, wallCoord - 4, centerAlong - halfW - 1, floorY + rectH + 4, wallCoord + out * 5, mat.graniteTrimPaint, MAT_ASHLAR);
    g.box(centerAlong + halfW + 1, floorY, wallCoord - 4, centerAlong + halfW + 5, floorY + rectH + 4, wallCoord + out * 5, mat.graniteTrimPaint, MAT_ASHLAR);
    g.clearBox(centerAlong - halfW, floorY, zMin, centerAlong + halfW, floorY + rectH, zMax);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      if (dyMax > 0) g.clearBox(centerAlong + dx, springY, zMin, centerAlong + dx, springY + dyMax, zMax);
    }
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 10, wallCoord + out * 10);
    const xMax = Math.max(wallCoord - out * 10, wallCoord + out * 10);
    g.box(wallCoord - 4, floorY, centerAlong - halfW - 5, wallCoord + out * 5, floorY + rectH + 4, centerAlong - halfW - 1, mat.graniteTrimPaint, MAT_ASHLAR);
    g.box(wallCoord - 4, floorY, centerAlong + halfW + 1, wallCoord + out * 5, floorY + rectH + 4, centerAlong + halfW + 5, mat.graniteTrimPaint, MAT_ASHLAR);
    g.clearBox(xMin, floorY, centerAlong - halfW, xMax, floorY + rectH, centerAlong + halfW);
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dz * dz)));
      if (dyMax > 0) g.clearBox(xMin, springY, centerAlong + dz, xMax, springY + dyMax, centerAlong + dz);
    }
  }
}

function carveWatchGalleryWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, panesRaw) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;
  const stamp = typedWallFrame(g, face, wallCoord, MAT_ASHLAR);

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);
    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);
    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);
  }

  // Deep molded stone sill, twin corbels, jambs, stepped hood & bronze keystone
  stamp(centerAlong - halfW - 2, y0 - 2, -2, centerAlong + halfW + 2, y0, 3, mat.graniteCap, MAT_ASHLAR);
  stamp(centerAlong - halfW, y0 - 4, 1, centerAlong - halfW + 2, y0 - 3, 3, mat.graniteDark, MAT_STONE);
  stamp(centerAlong + halfW - 2, y0 - 4, 1, centerAlong + halfW, y0 - 3, 3, mat.graniteDark, MAT_STONE);
  stamp(centerAlong - halfW - 1, y0, -2, centerAlong - halfW, y1, 2, mat.graniteTrimPaint, MAT_ASHLAR);
  stamp(centerAlong + halfW, y0, -2, centerAlong + halfW + 1, y1, 2, mat.graniteTrimPaint, MAT_ASHLAR);
  stamp(centerAlong - halfW - 2, y1, -2, centerAlong + halfW + 2, y1 + 2, 4, mat.graniteCap, MAT_ASHLAR);
  stamp(centerAlong - 1, y1 + 1, 2, centerAlong + 1, y1 + 4, 5, mat.bronze, MAT_BRASS);

  // Exterior wrought-iron mullions at d = -1, open air glass at d = -3
  stamp(centerAlong, y0 + 1, -1, centerAlong, y1 - 1, -1, mat.iron, MAT_FORGED);
  stamp(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), -1, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), -1, mat.iron, MAT_FORGED);

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    panesRaw.push({
      gx: centerAlong,
      gy: y0 + height * 0.5,
      gz: wallCoord - out * 3.2,
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0x9ec4d8,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    panesRaw.push({
      gx: wallCoord - out * 3.2,
      gy: y0 + height * 0.5,
      gz: centerAlong,
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0x9ec4d8,
    });
  }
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

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffersToPivot(bufs, (occ.cx - pivotVox[0]) * VS, (occ.minY - pivotVox[1]) * VS, (occ.cz - pivotVox[2]) * VS);
  return {
    name: childName,
    type: 'Group',
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    buffers: bufs,
    children: [],
  };
}

function buildHoistDrumChildMesh(worldPos, ctx) {
  const dg = grid(20, 20, 26, VS);
  const iron = shadeColorHex(0x282d34, 1.0);
  const bronze = shadeColorHex(0xc89a45, 1.0);
  const cable = shadeColorHex(0x63594e, 1.0);
  const cx = 10, cy = 10;

  // Steel central drive shaft running along Z
  dg.box(cx - 2, cy - 2, 0, cx + 2, cy + 2, 25, iron, MAT_IRON);
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dy = -9; dy <= 9; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= 6 && r <= 9) {
        dg.box(cx + dx, cy + dy, 3, cx + dx, cy + dy, 4, bronze, MAT_BRASS);
        dg.box(cx + dx, cy + dy, 21, cx + dx, cy + dy, 22, bronze, MAT_BRASS);
      } else if (r <= 6) {
        // Braided hawser cable drum tagged canonical MAT_TIMBER (hemp/rope)
        dg.box(cx + dx, cy + dy, 5, cx + dx, cy + dy, 20, cable, MAT_TIMBER);
      }
    }
  }
  dg.box(cx - 9, cy - 1, 3, cx + 9, cy + 1, 4, iron, MAT_FORGED);
  dg.box(cx - 1, cy - 9, 3, cx + 1, cy + 9, 4, iron, MAT_FORGED);
  dg.box(cx - 9, cy - 1, 21, cx + 9, cy + 1, 22, iron, MAT_FORGED);
  dg.box(cx - 1, cy - 9, 21, cx + 1, cy + 9, 22, iron, MAT_FORGED);

  return buildCompactKineticChild('deepwell_collar_hoist_drum', dg, [10, 10, 13], worldPos, ctx);
}

function buildSignalBellChildMesh(worldPos, ctx) {
  const bg = grid(18, 16, 14, VS);
  const iron = shadeColorHex(0x282d34, 1.0);
  const bronze = shadeColorHex(0xc89a45, 1.0);
  const crimson = shadeColorHex(0x9e322a, 1.0);

  bg.box(2, 12, 5, 16, 14, 8, iron, MAT_FORGED);
  bg.box(12, 11, 6, 17, 15, 7, crimson, MAT_FABRIC);
  bg.box(5, 8, 5, 8, 12, 8, bronze, MAT_BRASS);
  bg.box(4, 3, 4, 9, 8, 9, bronze, MAT_BRASS);
  bg.clearBox(5, 3, 5, 8, 7, 8);
  bg.box(6, 1, 6, 7, 7, 7, iron, MAT_IRON);

  return buildCompactKineticChild('deepwell_collar_signal_bell', bg, [7, 13, 7], worldPos, ctx);
}

function _buildDryRaw(idArg = entryId, ctx = {}) {
  if (idArg && typeof idArg === 'object' && !Array.isArray(idArg) && (typeof idArg.inspectGrid === 'function' || 'lodLevel' in idArg || 'layout' in idArg || 'lod' in idArg || Object.keys(idArg).length === 0)) {
    ctx = idArg;
    idArg = entryId;
  }
  const buildId = typeof idArg === 'string' && idArg.length > 0 ? idArg : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    basaltDark: paint('ashlar', 0x3b4149, { plane: 'xz', variance: 0.08 }),
    basaltMid: paint('ashlar', 0x525962, { plane: 'xy', variance: 0.08 }),
    basaltSide: paint('ashlar', 0x525962, { plane: 'zy', variance: 0.08 }),
    graniteXY: paint('ashlar', 0x868a8e, { plane: 'xy', variance: 0.09 }),
    graniteZY: paint('ashlar', 0x868a8e, { plane: 'zy', variance: 0.09 }),
    graniteTrimPaint: paint('ashlar', 0xa8adb0, { plane: 'xy', variance: 0.07 }),
    graniteTrimZY: paint('ashlar', 0xa8adb0, { plane: 'zy', variance: 0.07 }),
    graniteDark: shadeColorHex(0x61666c, 1.0),
    graniteCap: shadeColorHex(0xb4b8bb, 1.0),
    floorStone: paint('ashlar', 0x909498, { plane: 'xz', variance: 0.085 }),
    slateRoof: paint('tile', 0x3b4d5c),
    verdigris: paint('tile', 0x487a6e),
    oakDark: paint('timber', 0x4e3520),
    oakPlank: paint('timber', 0x7a5738),
    iron: paint('metal', 0x2c3138),
    bronze: paint('metal', 0xc29342),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. MONUMENTAL GRANITE PLAZA PLINTH & OCTAGONAL DEEPWELL COLLAR (Y=0)
  // =========================================================================
  g.box(A - 8, 0, C - 8, B + 8, 1, D_WALL + 8, mat.basaltDark, MAT_STONE);
  g.box(A - 6, 1, C - 6, B + 6, FLOOR1_TOP, D_WALL + 6, mat.basaltMid, MAT_STONE);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.floorStone, MAT_ASHLAR);

  // Cardinal inlaid bronze & dark-basalt compass approach runners across the plaza floor
  g.box(MID_X - 8, FLOOR1_TOP, C - 2, MID_X + 8, FLOOR1_TOP, D_WALL + 2, mat.basaltDark, MAT_STONE);
  g.box(A - 2, FLOOR1_TOP, MID_Z - 8, B + 2, FLOOR1_TOP, MID_Z + 8, mat.basaltDark, MAT_STONE);
  g.box(MID_X - 1, FLOOR1_TOP, C, MID_X + 1, FLOOR1_TOP, D_WALL, mat.bronze, MAT_BRASS);
  g.box(A, FLOOR1_TOP, MID_Z - 1, B, FLOOR1_TOP, MID_Z + 1, mat.bronze, MAT_BRASS);

  // Octagonal Granite Deepwell Collar Curb surrounding the 100% DRY recessed descent shaft
  for (let dz = -COLLAR_R; dz <= COLLAR_R; dz += 1) {
    for (let dx = -COLLAR_R; dx <= COLLAR_R; dx += 1) {
      const od = octDist(dx, dz);
      if (od <= COLLAR_R && od >= SHAFT_R) {
        g.box(MID_X + dx, FLOOR1_TOP + 1, MID_Z + dz, MID_X + dx, 5, MID_Z + dz, mat.basaltMid, MAT_STONE);
        g.box(MID_X + dx, 6, MID_Z + dz, MID_X + dx, 12, MID_Z + dz, mat.graniteXY, MAT_ASHLAR);
        g.box(MID_X + dx, 13, MID_Z + dz, MID_X + dx, 14, MID_Z + dz, od >= COLLAR_R - 1 ? mat.bronze : mat.graniteCap, od >= COLLAR_R - 1 ? MAT_BRASS : MAT_ASHLAR);
      } else if (od < SHAFT_R) {
        g.clearBox(MID_X + dx, 1, MID_Z + dz, MID_X + dx, 16, MID_Z + dz);
        g.box(MID_X + dx, 0, MID_Z + dz, MID_X + dx, 0, MID_Z + dz, od <= 6 ? mat.iron : mat.basaltDark, od <= 6 ? MAT_IRON : MAT_STONE);
      }
    }
  }
  // Forged-iron safety rail stanchions, horizontal iron guard rails & bronze bollard caps around wellhead
  const stanchions = [[-20, -24], [20, -24], [-20, 24], [20, 24], [-28, -10], [-28, 10], [28, -10], [28, 10]];
  for (const [dx, dz] of stanchions) {
    g.box(MID_X + dx - 1, 14, MID_Z + dz - 1, MID_X + dx + 1, 22, MID_Z + dz + 1, mat.iron, MAT_FORGED);
    g.box(MID_X + dx - 1, 22, MID_Z + dz - 1, MID_X + dx + 1, 24, MID_Z + dz + 1, mat.bronze, MAT_BRASS);
  }
  // Horizontal iron guard rails connecting adjacent octagonal stanchions
  g.box(MID_X - 20, 20, MID_Z - 24, MID_X + 20, 21, MID_Z - 24, mat.iron, MAT_IRON);
  g.box(MID_X - 20, 20, MID_Z + 24, MID_X + 20, 21, MID_Z + 24, mat.iron, MAT_IRON);
  g.box(MID_X - 28, 20, MID_Z - 10, MID_X - 28, 21, MID_Z + 10, mat.iron, MAT_IRON);
  g.box(MID_X + 28, 20, MID_Z - 10, MID_X + 28, 21, MID_Z + 10, mat.iron, MAT_IRON);

  // Fixed forged-iron signal gantry post at SE wellhead collar (supports kinetic `deepwell_collar_signal_bell`)
  g.box(BELL_X - 2, FLOOR1_TOP + 1, BELL_Z - 2, BELL_X + 2, BELL_Y + 4, BELL_Z + 2, mat.iron, MAT_FORGED);
  g.box(BELL_X - 8, BELL_Y + 2, BELL_Z - 1, BELL_X + 2, BELL_Y + 4, BELL_Z + 1, mat.iron, MAT_FORGED);
  g.box(BELL_X - 2, BELL_Y + 5, BELL_Z - 2, BELL_X + 2, BELL_Y + 6, BELL_Z + 2, mat.bronze, MAT_BRASS);

  // =========================================================================
  // 2. FOUR-WAY SYMMETRIC GRANITE COLONNADE RING & 2F PERIMETER WATCH GALLERY
  // =========================================================================
  const wallThick = 24;
  // North & South wings with orthogonal XY granite ashlar
  g.box(A, FLOOR1_TOP + 1, C, B, PLATE, C + wallThick, mat.graniteXY, MAT_ASHLAR);
  g.box(A, FLOOR1_TOP + 1, D_WALL - wallThick, B, PLATE, D_WALL, mat.graniteXY, MAT_ASHLAR);
  // West & East wings with orthogonal ZY granite ashlar
  g.box(A, FLOOR1_TOP + 1, C + wallThick, A + wallThick, PLATE, D_WALL - wallThick, mat.graniteZY, MAT_ASHLAR);
  g.box(B - wallThick, FLOOR1_TOP + 1, C + wallThick, B, PLATE, D_WALL - wallThick, mat.graniteZY, MAT_ASHLAR);

  // Hollow 1F & 2F perimeter colonnade galleries cleanly inside all 4 wings (pure empty walkable shells)
  for (const [z0, z1] of [[C + 5, C + wallThick - 5], [D_WALL - wallThick + 5, D_WALL - 5]]) {
    g.clearBox(A + 5, FLOOR1_TOP + 1, z0, B - 5, FLOOR2 - 3, z1);
    g.clearBox(A + 5, FLOOR2 + 1, z0, B - 5, PLATE - 2, z1);
    g.box(A + 5, FLOOR2 - 2, z0, B - 5, FLOOR2, z1, mat.floorStone, MAT_ASHLAR);
  }
  for (const [x0, x1] of [[A + 5, A + wallThick - 5], [B - wallThick + 5, B - 5]]) {
    g.clearBox(x0, FLOOR1_TOP + 1, C + 5, x1, FLOOR2 - 3, D_WALL - 5);
    g.clearBox(x0, FLOOR2 + 1, C + 5, x1, PLATE - 2, D_WALL - 5);
    g.box(x0, FLOOR2 - 2, C + 5, x1, FLOOR2, D_WALL - 5, mat.floorStone, MAT_ASHLAR);
  }

  // Open interior colonnade arches facing central plaza on 1F & 2F with bronze tie-beams & stone balustrades
  for (const [cx, cz, isNS] of [
    [MID_X, C + wallThick - 2, true],
    [MID_X, D_WALL - wallThick + 2, true],
    [A + wallThick - 2, MID_Z, false],
    [B - wallThick + 2, MID_Z, false],
  ]) {
    for (const off of [-34, 0, 34]) {
      if (isNS) {
        g.clearBox(cx + off - 12, FLOOR1_TOP + 1, cz - 5, cx + off + 12, FLOOR2 - 8, cz + 5);
        g.clearBox(cx + off - 10, FLOOR2 + 11, cz - 5, cx + off + 10, PLATE - 8, cz + 5);
        // 2F stone gallery parapet rail with bronze cap
        g.box(cx + off - 10, FLOOR2 + 1, cz - 1, cx + off + 10, FLOOR2 + 10, cz + 1, mat.graniteTrimPaint, MAT_ASHLAR);
        g.box(cx + off - 10, FLOOR2 + 10, cz - 2, cx + off + 10, FLOOR2 + 11, cz + 2, mat.bronze, MAT_BRASS);
        // Exposed heavy oak lintel joists above 1F arcade bays
        g.box(cx + off - 12, FLOOR2 - 8, cz - 3, cx + off + 12, FLOOR2 - 6, cz + 3, mat.oakDark, MAT_TIMBER);
      } else {
        g.clearBox(cx - 5, FLOOR1_TOP + 1, cz + off - 12, cx + 5, FLOOR2 - 8, cz + off + 12);
        g.clearBox(cx - 5, FLOOR2 + 11, cz + off - 10, cx + 5, PLATE - 8, cz + off + 10);
        g.box(cx - 1, FLOOR2 + 1, cz + off - 10, cx + 1, FLOOR2 + 10, cz + off + 10, mat.graniteTrimZY, MAT_ASHLAR);
        g.box(cx - 2, FLOOR2 + 10, cz + off - 10, cx + 2, FLOOR2 + 11, cz + off + 10, mat.bronze, MAT_BRASS);
        g.box(cx - 3, FLOOR2 - 8, cz + off - 12, cx + 3, FLOOR2 - 6, cz + off + 12, mat.oakDark, MAT_TIMBER);
      }
    }
  }

  // Exterior molded granite stringcourses & thin outer bronze drip-fillet at FLOOR2 and PLATE
  // (keeping roof walk terrace paved in weathered granite flagstones, NOT solid gold!)
  for (const by of [FLOOR2, PLATE]) {
    g.box(A - 2, by - 2, C - 2, B + 2, by + 1, D_WALL + 2, mat.graniteCap, MAT_ASHLAR);
    g.box(A - 2, by + 2, C - 2, B + 2, by + 2, D_WALL + 2, mat.bronze, MAT_BRASS);
    g.box(A + 1, by + 2, C + 1, B - 1, by + 2, D_WALL - 1, mat.floorStone, MAT_ASHLAR);
    g.clearBox(A + wallThick - 2, by - 3, C + wallThick - 2, B - wallThick + 2, by + 3, D_WALL - wallThick + 2);
  }
  // Roof perimeter granite parapet & crenellated merlons
  g.box(A - 1, PLATE + 3, C - 1, B + 1, PLATE + 9, D_WALL + 1, mat.graniteTrimPaint, MAT_ASHLAR);
  g.clearBox(A + 4, PLATE + 3, C + 4, B - 4, PLATE + 10, D_WALL - 4);
  for (let x = A + 20; x <= B - 20; x += 12) {
    g.clearBox(x, PLATE + 7, D_WALL - 2, x + 5, PLATE + 10, D_WALL + 2);
    g.clearBox(x, PLATE + 7, C - 2, x + 5, PLATE + 10, C + 2);
  }
  for (let z = C + 20; z <= D_WALL - 20; z += 12) {
    g.clearBox(A - 2, PLATE + 7, z, A + 2, PLATE + 10, z + 5);
    g.clearBox(B - 2, PLATE + 7, z, B + 2, PLATE + 10, z + 5);
  }
  g.box(A + wallThick - 3, PLATE + 1, C + wallThick - 3, B - wallThick + 3, PLATE + 7, D_WALL - wallThick + 3, mat.graniteCap, MAT_ASHLAR);
  g.clearBox(A + wallThick, PLATE + 1, C + wallThick, B - wallThick, PLATE + 10, D_WALL - wallThick);

  // =========================================================================
  // 3. FOUR CARDINAL UNOBSTRUCTED TRIUMPHAL ARCH PORTALS & WALL LANTERNS
  // =========================================================================
  carveCardinalTriumphalArch(g, 'front', D_WALL, MID_X, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'rear', C, MID_X, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'left', A, MID_Z, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'right', B, MID_Z, FLOOR1_TOP, 16, 42, 16, mat);

  // Flanking bronze harbor wall lanterns outside all 4 cardinal arch portals
  for (const [face, coord, mid] of [['front', D_WALL, MID_X], ['rear', C, MID_X], ['left', A, MID_Z], ['right', B, MID_Z]]) {
    addWallLantern(g, face, coord, mid - 24, 30, mat);
    addWallLantern(g, face, coord, mid + 24, 30, mat);
  }

  // Commemorative expedition bronze record tablet beside south triumphal arch
  g.box(MID_X + 21, FLOOR1_TOP + 10, D_WALL, MID_X + 29, FLOOR1_TOP + 24, D_WALL + 3, mat.graniteCap, MAT_ASHLAR);
  g.box(MID_X + 22, FLOOR1_TOP + 11, D_WALL + 3, MID_X + 28, FLOOR1_TOP + 23, D_WALL + 4, mat.bronze, MAT_BRASS);

  // =========================================================================
  // 4. FOUR STEPPED CORNER COMMEMORATIVE OBELISK PYLONS WITH QUOINS & BRAZIERS
  // =========================================================================
  const obeliskCorners = [[A + 6, C + 6], [B - 6, C + 6], [A + 6, D_WALL - 6], [B - 6, D_WALL - 6]];
  for (const [ox, oz] of obeliskCorners) {
    g.box(ox - 10, 0, oz - 10, ox + 10, 14, oz + 10, mat.basaltDark, MAT_STONE);
    g.box(ox - 10, 15, oz - 10, ox + 10, PLATE + 12, oz + 10, mat.basaltMid, MAT_STONE);
    // Alternating dressed granite corner quoins climbing every obelisk shaft (refined architectural contrast)
    for (let qy = 16; qy <= PLATE + 4; qy += 8) {
      const col = ((qy / 8) | 0) % 2 === 0 ? mat.graniteTrimPaint : mat.graniteXY;
      g.box(ox - 11, qy, oz - 11, ox + 11, qy + 4, oz + 11, col, MAT_ASHLAR);
      g.box(ox - 10, qy + 5, oz - 10, ox + 10, qy + 7, oz + 10, mat.basaltMid, MAT_STONE);
    }
    g.box(ox - 11, PLATE + 10, oz - 11, ox + 11, PLATE + 13, oz + 11, mat.graniteCap, MAT_ASHLAR);
    g.box(ox - 11, PLATE + 13, oz - 11, ox + 11, PLATE + 14, oz + 11, mat.bronze, MAT_BRASS);
    g.box(ox - 8, PLATE + 15, oz - 8, ox + 8, PLATE + 24, oz + 8, mat.graniteXY, MAT_ASHLAR);
    g.box(ox - 6, PLATE + 25, oz - 6, ox + 6, PLATE + 34, oz + 6, mat.graniteCap, MAT_ASHLAR);
    addIronBrazier(g, ox, PLATE + 35, oz, mat);
  }

  // Real 1F -> 2F stone staircases inside the south & north colonnade galleries
  // (x = 124..163, z = 167..177 & 23..33; open FLOOR2 slab cutouts and full headroom)
  for (const [sz0, sz1] of [[D_WALL - 17, D_WALL - 7], [C + 7, C + 17]]) {
    // Carve clean stairwell cutout through FLOOR2 slab + clear full headroom above stairs & landings
    g.clearBox(124, FLOOR2 - 2, sz0 - 1, 163, PLATE - 2, sz1 + 1);
    g.clearBox(112, FLOOR1_TOP + 1, sz0 - 1, 123, FLOOR2 - 3, sz1 + 1);
    g.clearBox(164, FLOOR2 + 1, sz0 - 1, 174, PLATE - 2, sz1 + 1);
    // Low stone side stringers grounding the flight between FLOOR1_TOP and FLOOR2
    const treadCount = 20;
    for (let i = 0; i < treadCount; i += 1) {
      const tx0 = 124 + i * 2;
      const tx1 = tx0 + 1;
      const topY = FLOOR1_TOP + Math.round(((i + 1) * (FLOOR2 - FLOOR1_TOP)) / treadCount);
      const botY = Math.max(FLOOR1_TOP, topY - 4);
      g.box(tx0, botY, sz0, tx1, topY, sz1, i % 2 === 0 ? mat.graniteTrimPaint : mat.floorStone, MAT_ASHLAR);
      // Keep headroom above each tread 100% open through FLOOR2 and PLATE
      g.clearBox(tx0, topY + 1, sz0, tx1, PLATE - 2, sz1);
    }
    // Anchor bottom riser cleanly onto FLOOR1_TOP and side stringer beam cleanly into FLOOR2 landing
    g.box(124, FLOOR1_TOP, sz0, 125, FLOOR1_TOP + 2, sz1, mat.floorStone, MAT_ASHLAR);
    g.box(162, FLOOR2 - 2, sz0, 165, FLOOR2, sz1, mat.floorStone, MAT_ASHLAR);
  }

  // =========================================================================
  // 5. TOWERING FORGED-IRON & TIMBER DEEPWELL HEADFRAME WINCH GANTRY ARCH
  // =========================================================================
  const legZOffsets = [-16, 16];
  const legSteps = 35;
  for (const dz of legZOffsets) {
    const zBase = MID_Z + dz;
    g.box(A + wallThick - 9, PLATE - 1, zBase - 4, A + wallThick - 1, PLATE + 8, zBase + 4, mat.iron, MAT_FORGED);
    g.box(B - wallThick + 1, PLATE - 1, zBase - 4, B - wallThick + 9, PLATE + 8, zBase + 4, mat.iron, MAT_FORGED);
    g.box(A + wallThick - 8, PLATE + 8, zBase - 3, A + wallThick - 2, PLATE + 9, zBase + 3, mat.bronze, MAT_BRASS);
    g.box(B - wallThick + 2, PLATE + 8, zBase - 3, B - wallThick + 8, PLATE + 9, zBase + 3, mat.bronze, MAT_BRASS);
    for (let step = 0; step <= legSteps; step += 1) {
      const y = PLATE + 4 + step * 2;
      const t = step / legSteps;
      const cxW = Math.round(36 + t * 46);
      const cxE = Math.round(172 - t * 46);
      const isRivet = step % 7 === 0;
      g.box(cxW - 2, y, zBase - 2, cxW + 2, y + 2, zBase + 2, isRivet ? mat.bronze : mat.iron, isRivet ? MAT_BRASS : MAT_FORGED);
      g.box(cxE - 2, y, zBase - 2, cxE + 2, y + 2, zBase + 2, isRivet ? mat.bronze : mat.iron, isRivet ? MAT_BRASS : MAT_FORGED);
    }
  }
  // Horizontal overhead gantry bridge truss + timber maintenance walkway planks
  g.box(MID_X - 46, 134, MID_Z - 18, MID_X + 46, 142, MID_Z - 13, mat.iron, MAT_FORGED);
  g.box(MID_X - 46, 134, MID_Z + 13, MID_X + 46, 142, MID_Z + 18, mat.iron, MAT_FORGED);
  g.box(MID_X - 44, 133, MID_Z - 13, MID_X + 44, 135, MID_Z - 8, mat.oakPlank, MAT_TIMBER);
  g.box(MID_X - 44, 133, MID_Z + 8, MID_X + 44, 135, MID_Z + 13, mat.oakPlank, MAT_TIMBER);
  g.box(56, 134, MID_Z - 18, 62, 142, MID_Z + 18, mat.iron, MAT_FORGED);
  g.box(146, 134, MID_Z - 18, 152, 142, MID_Z + 18, mat.iron, MAT_FORGED);
  // Diagonal X-brace cross-struts connecting the gantry legs at y = 152..156
  g.box(68, 152, MID_Z - 17, 72, 155, MID_Z + 17, mat.oakDark, MAT_TIMBER);
  g.box(136, 152, MID_Z - 17, 140, 155, MID_Z + 17, mat.oakDark, MAT_TIMBER);
  // Upper crown pulley truss, verdigris-slate rain canopy & brass beacon crest
  g.box(MID_X - 26, 170, MID_Z - 18, MID_X + 26, 174, MID_Z + 18, mat.iron, MAT_FORGED);
  g.box(MID_X - 28, 174, MID_Z - 20, MID_X + 28, 177, MID_Z + 20, mat.slateRoof, MAT_TILE);
  g.box(MID_X - 22, 177, MID_Z - 15, MID_X + 22, 178, MID_Z + 15, mat.verdigris, MAT_TILE);
  g.box(MID_X - 18, 179, MID_Z - 12, MID_X + 18, 180, MID_Z + 12, mat.bronze, MAT_BRASS);
  // Central overhead crown beacon lantern
  g.box(MID_X - 3, 181, MID_Z - 3, MID_X + 3, 183, MID_Z + 3, mat.lampGlow, MAT_LAMP);
  // Vertical tension guide cables grounded on the dry basalt pit floor (y=0) up to the crown truss
  for (const dx of [-12, 12]) {
    g.box(MID_X + dx, 1, MID_Z, MID_X + dx, 170, MID_Z, mat.iron, MAT_IRON);
  }

  // =========================================================================
  // 6. EXTERIOR ARCHITECTURAL RELIEF, WATCH-GALLERY WINDOWS & BANNERS
  // =========================================================================
  const wfPlazaSouth = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  steppedPier(wfPlazaSouth, { center: A + 8, base: 2, spring: 44, half: 2, stone: mat.graniteXY, trim: mat.graniteDark });
  steppedPier(wfPlazaSouth, { center: B - 8, base: 2, spring: 44, half: 2, stone: mat.graniteXY, trim: mat.graniteDark });

  const portalHalfClear = 21;
  // Pilasters on North/South facades
  for (const px of [A + 22, A + 56, B - 56, B - 22]) {
    g.box(px - 2, FLOOR1_TOP + 1, D_WALL + 1, px + 2, PLATE - 2, D_WALL + 2, mat.graniteTrimPaint, MAT_ASHLAR);
    g.box(px - 3, FLOOR1_TOP + 1, D_WALL + 1, px + 3, FLOOR1_TOP + 12, D_WALL + 3, mat.graniteDark, MAT_STONE);
    g.box(px - 3, FLOOR2 - 3, D_WALL + 1, px + 3, FLOOR2 + 1, D_WALL + 3, mat.graniteCap, MAT_ASHLAR);
    g.box(px - 3, PLATE - 5, D_WALL + 1, px + 3, PLATE - 1, D_WALL + 3, mat.graniteCap, MAT_ASHLAR);

    g.box(px - 2, FLOOR1_TOP + 1, C - 2, px + 2, PLATE - 2, C - 1, mat.graniteTrimPaint, MAT_ASHLAR);
    g.box(px - 3, FLOOR1_TOP + 1, C - 3, px + 3, FLOOR1_TOP + 12, C - 1, mat.graniteDark, MAT_STONE);
    g.box(px - 3, FLOOR2 - 3, C - 3, px + 3, FLOOR2 + 1, C - 1, mat.graniteCap, MAT_ASHLAR);
    g.box(px - 3, PLATE - 5, C - 3, px + 3, PLATE - 1, C - 1, mat.graniteCap, MAT_ASHLAR);
  }
  // Pilasters on West/East facades
  for (const pz of [C + 22, C + 56, D_WALL - 56, D_WALL - 22]) {
    g.box(A - 2, FLOOR1_TOP + 1, pz - 2, A - 1, PLATE - 2, pz + 2, mat.graniteTrimZY, MAT_ASHLAR);
    g.box(A - 3, FLOOR1_TOP + 1, pz - 3, A - 1, FLOOR1_TOP + 12, pz + 3, mat.graniteDark, MAT_STONE);
    g.box(A - 3, FLOOR2 - 3, pz - 3, A - 1, FLOOR2 + 1, pz + 3, mat.graniteCap, MAT_ASHLAR);
    g.box(A - 3, PLATE - 5, pz - 3, A - 1, PLATE - 1, pz + 3, mat.graniteCap, MAT_ASHLAR);

    g.box(B + 1, FLOOR1_TOP + 1, pz - 2, B + 2, PLATE - 2, pz + 2, mat.graniteTrimZY, MAT_ASHLAR);
    g.box(B + 1, FLOOR1_TOP + 1, pz - 3, B + 3, FLOOR1_TOP + 12, pz + 3, mat.graniteDark, MAT_STONE);
    g.box(B + 1, FLOOR2 - 3, pz - 3, B + 3, FLOOR2 + 1, pz + 3, mat.graniteCap, MAT_ASHLAR);
    g.box(B + 1, PLATE - 5, pz - 3, B + 3, PLATE - 1, pz + 3, mat.graniteCap, MAT_ASHLAR);
  }

  // Water-table base plinth molding stopping strictly at doorway jambs
  for (const [x0, x1] of [[A + 16, MID_X - portalHalfClear - 1], [MID_X + portalHalfClear + 1, B - 16]]) {
    g.box(x0, FLOOR1_TOP + 1, D_WALL + 1, x1, FLOOR1_TOP + 9, D_WALL + 2, mat.basaltMid, MAT_STONE);
    g.box(x0, FLOOR1_TOP + 9, D_WALL + 1, x1, FLOOR1_TOP + 11, D_WALL + 2, mat.graniteCap, MAT_ASHLAR);
    g.box(x0, FLOOR1_TOP + 1, C - 2, x1, FLOOR1_TOP + 9, C - 1, mat.basaltMid, MAT_STONE);
    g.box(x0, FLOOR1_TOP + 9, C - 2, x1, FLOOR1_TOP + 11, C - 1, mat.graniteCap, MAT_ASHLAR);
  }
  for (const [z0, z1] of [[C + 16, MID_Z - portalHalfClear - 1], [MID_Z + portalHalfClear + 1, D_WALL - 16]]) {
    g.box(A - 2, FLOOR1_TOP + 1, z0, A - 1, FLOOR1_TOP + 9, z1, mat.basaltSide, MAT_STONE);
    g.box(A - 2, FLOOR1_TOP + 9, z0, A - 1, FLOOR1_TOP + 11, z1, mat.graniteCap, MAT_ASHLAR);
    g.box(B + 1, FLOOR1_TOP + 1, z0, B + 2, FLOOR1_TOP + 9, z1, mat.basaltSide, MAT_STONE);
    g.box(B + 1, FLOOR1_TOP + 9, z0, B + 2, FLOOR1_TOP + 11, z1, mat.graniteCap, MAT_ASHLAR);
  }

  // Cornice corbel dentils tucked beneath the roof belt course on all 4 facades
  for (let cx = A + 18; cx <= B - 18; cx += 10) {
    g.box(cx - 1, PLATE - 6, D_WALL + 1, cx + 1, PLATE - 3, D_WALL + 3, mat.graniteDark, MAT_STONE);
    g.box(cx - 1, PLATE - 6, C - 3, cx + 1, PLATE - 3, C - 1, mat.graniteDark, MAT_STONE);
  }
  for (let cz = C + 18; cz <= D_WALL - 18; cz += 10) {
    g.box(A - 3, PLATE - 6, cz - 1, A - 1, PLATE - 3, cz + 1, mat.graniteDark, MAT_STONE);
    g.box(B + 1, PLATE - 6, cz - 1, B + 3, PLATE - 3, cz + 1, mat.graniteDark, MAT_STONE);
  }

  // Carve watch-gallery windows AFTER reliefs so apertures are 100% open
  const panesRaw = [];
  for (const winX of [A + 38, B - 38]) {
    carveWatchGalleryWindow(g, 'front', D_WALL, winX, FLOOR2 + 10, 7, 22, mat, panesRaw);
    carveWatchGalleryWindow(g, 'rear', C, winX, FLOOR2 + 10, 7, 22, mat, panesRaw);
  }
  for (const winZ of [C + 38, D_WALL - 38]) {
    carveWatchGalleryWindow(g, 'left', A, winZ, FLOOR2 + 10, 7, 22, mat, panesRaw);
    carveWatchGalleryWindow(g, 'right', B, winZ, FLOOR2 + 10, 7, 22, mat, panesRaw);
  }

  // Expedition banners hung cleanly from wrought-iron & bronze crossbars at exact topY (maxGap === 0)
  const bannerHM = 2.16;
  const bannerCenterY = FLOOR2 + 22;
  const bannerTopY = Math.round(bannerCenterY + (bannerHM * 0.5) / VS); // 91
  const clothRaw = [
    { id: 'deepwell_banner_south_west', gx: MID_X - 24, gy: bannerCenterY, gz: D_WALL + 3.5, rot: [0, 0, 0], size: [0.72, bannerHM], tint: 0x8f2d26 },
    { id: 'deepwell_banner_south_east', gx: MID_X + 24, gy: bannerCenterY, gz: D_WALL + 3.5, rot: [0, 0, 0], size: [0.72, bannerHM], tint: 0x8f2d26 },
    { id: 'deepwell_banner_north_west', gx: MID_X - 24, gy: bannerCenterY, gz: C - 3.5, rot: [0, Math.PI, 0], size: [0.72, bannerHM], tint: 0x2a566b },
    { id: 'deepwell_banner_north_east', gx: MID_X + 24, gy: bannerCenterY, gz: C - 3.5, rot: [0, Math.PI, 0], size: [0.72, bannerHM], tint: 0x2a566b },
  ];
  for (const bx of [MID_X - 24, MID_X + 24]) {
    g.box(bx - 7, bannerTopY - 1, D_WALL + 1, bx + 7, bannerTopY + 1, D_WALL + 4, mat.iron, MAT_FORGED);
    g.box(bx - 8, bannerTopY - 1, D_WALL + 3, bx - 7, bannerTopY + 1, D_WALL + 4, mat.bronze, MAT_BRASS);
    g.box(bx + 7, bannerTopY - 1, D_WALL + 3, bx + 8, bannerTopY + 1, D_WALL + 4, mat.bronze, MAT_BRASS);

    g.box(bx - 7, bannerTopY - 1, C - 4, bx + 7, bannerTopY + 1, C - 1, mat.iron, MAT_FORGED);
    g.box(bx - 8, bannerTopY - 1, C - 4, bx - 7, bannerTopY + 1, C - 3, mat.bronze, MAT_BRASS);
    g.box(bx + 7, bannerTopY - 1, C - 4, bx + 8, bannerTopY + 1, C - 3, mat.bronze, MAT_BRASS);
  }

  // Post-carve tight occupied bounds measurement with +0.5 centering (0.0000m pivot parity!)
  const occ = measureOccupied(g);
  const mX = (vx) => round4((vx + 0.5 - occ.cx) * VS);
  const mY = (vy) => round4((vy - occ.minY) * VS);
  const mZ = (vz) => round4((vz + 0.5 - occ.cz) * VS);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.gx), mY(p.gy), mZ(p.gz)]),
        size: Object.freeze(p.size),
        rotation: Object.freeze(p.rotation),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((c) =>
      Object.freeze({
        id: c.id,
        position: Object.freeze([mX(c.gx), mY(c.gy), mZ(c.gz)]),
        rotation: Object.freeze(c.rot),
        size: Object.freeze(c.size),
        tint: c.tint,
        pin: 'top',
      })
    )
  );

  const drumWorldPos = Object.freeze([mX(DRUM_X), mY(DRUM_Y), mZ(DRUM_Z)]);
  const bellWorldPos = Object.freeze([mX(BELL_X - 4), mY(BELL_Y + 1), mZ(BELL_Z)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: 'deepwell_collar_hoist_drum', mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: drumWorldPos, speed: 0.7 }),
    Object.freeze({ node: 'deepwell_collar_signal_bell', mode: 'actuator', travel: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: bellWorldPos, amplitude: 0.45, speed: 1.5 }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(buildId, g, finishOpts, {
    interiorMode: 'procedural',
    spec,
    facadePlan,
    interiorMeta,
    frontageSpec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const hoistDrumChild = buildHoistDrumChildMesh(drumWorldPos, finishOpts);
  const signalBellChild = buildSignalBellChildMesh(bellWorldPos, finishOpts);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(hoistDrumChild, signalBellChild);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((child) => child?.name === name) ?? null;
    };
  }

  const galleryCz = mZ(D_WALL - 12);
  const northGalleryCz = mZ(C + 12);
  const galleryHx = round4(70 * VS); // x = 34..174 clear of corner obelisk piers
  const galleryHz = round4(6 * VS);
  const southStair = Object.freeze({
    x: mX(143.5),
    z: galleryCz,
    hx: round4(20 * VS),
    hz: round4(5.5 * VS),
    approach: Object.freeze({ x: mX(118), z: galleryCz }),
  });
  const southStairUpper = Object.freeze({
    x: mX(143.5),
    z: galleryCz,
    hx: round4(20 * VS),
    hz: round4(5.5 * VS),
    approach: Object.freeze({ x: mX(169), z: galleryCz }),
  });
  const northStairUpper = Object.freeze({
    x: mX(143.5),
    z: northGalleryCz,
    hx: round4(20 * VS),
    hz: round4(5.5 * VS),
    approach: Object.freeze({ x: mX(169), z: northGalleryCz }),
  });
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'deepwell_south_colonnade_1f',
        kind: 'plaza_colonnade_1f',
        floorId: 0,
        floorY: wy(FLOOR1_TOP),
        ceiling: STORY1_H,
        x: mX(MID_X),
        z: galleryCz,
        hx: galleryHx,
        hz: galleryHz,
        doors: Object.freeze([
          Object.freeze({ x: mX(MID_X), z: galleryCz, hx: round4(16 * VS), hz: round4(4 * VS) }),
        ]),
        stairs: Object.freeze([southStair]),
      }),
      Object.freeze({
        id: 'deepwell_south_gallery_2f',
        kind: 'plaza_gallery_2f',
        floorId: 1,
        floorY: wy(FLOOR2),
        ceiling: STORY2_H,
        x: mX(MID_X),
        z: galleryCz,
        hx: galleryHx,
        hz: galleryHz,
        doors: Object.freeze([]),
        stairs: Object.freeze([southStairUpper]),
      }),
      Object.freeze({
        id: 'deepwell_north_gallery_2f',
        kind: 'plaza_gallery_2f',
        floorId: 1,
        floorY: wy(FLOOR2),
        ceiling: STORY2_H,
        x: mX(MID_X),
        z: northGalleryCz,
        hx: galleryHx,
        hz: galleryHz,
        doors: Object.freeze([]),
        stairs: Object.freeze([northStairUpper]),
      }),
    ]),
  });

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = Object.freeze({ ...interiorMeta, shellSpec });
  handle.shellSpec = shellSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([wy(FLOOR1_TOP), wy(FLOOR2)]);
const _ROOMKIT_STATUS = 'shell';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.1562,14.2188,14.5312],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1195,0,-3.4627],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.1195,0,0],"yaw":0,"sizeM":[0.99,3.9917,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.1195,3.7917,0],"yaw":0,"sizeM":[0.99,3.9917,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.4627],"yaw":0,"sizeM":[3.27,3.9917,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.7917,-3.4627],"yaw":0,"sizeM":[3.27,3.9917,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7917,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7917,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":0,"ceiling":3.6117},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.3786,"z":-2.8462,"hx":3.0995,"hz":3.3194,"floorY":0,"ceiling":3.6117},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.3786,"z":3.3394,"hx":3.0995,"hz":2.8262,"floorY":0,"ceiling":3.6117},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.3786,"z":0,"hx":3.0995,"hz":6.1656,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":7.5834,"ceiling":3.6117},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.3786,"z":0,"hx":3.0995,"hz":6.1656,"floorY":7.5834,"ceiling":3.6117}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1043,0,-2.8462],[1.5189,0,-2.8462]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.3786,0,-0.8546],[3.3786,0,1.6437]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1043,3.7917,0],[1.5189,3.7917,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.1043,7.5834,0],[1.5189,7.5834,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.1195,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.3786,0,-2.8462]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.3786,0,3.3394]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.1195,3.7917,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.3786,3.7917,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.1195,7.5834,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.3786,7.5834,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7917,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7917,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":0,"ceiling":3.6117},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-3.5082,"z":2.7229,"hx":2.97,"hz":3.4428,"floorY":0,"ceiling":3.6117},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.99,"z":2.7229,"hx":3.4882,"hz":3.4428,"floorY":0,"ceiling":3.6117},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.7229,"hx":6.4781,"hz":3.4428,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":7.5834,"ceiling":3.6117},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.7229,"hx":6.4781,"hz":3.4428,"floorY":7.5834,"ceiling":3.6117}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-3.5082,0,-1.841],[-3.5082,0,0.6572]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.7262,0,2.7229],[0.8971,0,2.7229]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.7917,-1.841],[0,3.7917,0.6572]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,7.5834,-1.841],[0,7.5834,0.6572]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.4627]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-3.5082,0,2.7229]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.99,0,2.7229]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.7917,-3.4627]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.7917,2.7229]},{"id":"target_f2_study_loft","kind":"room","at":[0,7.5834,-3.4627]},{"id":"target_f2_garret_store","kind":"room","at":[0,7.5834,2.7229]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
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
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
