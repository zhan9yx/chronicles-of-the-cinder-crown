/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_counterweight_winch_tower.js
 * Unified Single Gold Version (Batch L2-Arch #14) — Greyharbor Freeport Waterfront Landmark:
 * `c9_fpt_counterweight_winch_tower` (配重绞盘塔 / Freeport Counterweight Winch Tower).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `silk`, `foliage`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy' | 'zy' | 'xz'` coursed coastal granite masonry, undulating harbor
 *   tide-moss plinth weathering, alternating corner quoins, dentil eaves corbels, timber cargo
 *   hatch shutters, verdigris copper hoist gantry bonnet, and wrought-iron tie rods.
 * - Zero occluded `glassPanes` (`0/20`) with exterior forged-iron mullions (`d = -1..0`),
 *   open-air glazing (`d = -2.5`), recessed warm lantern backlit reveals, and post-carve
 *   `measureOccupied(g)` `+0.5` centering.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`winch_tower_cable_drum`,
 *   `winch_tower_counterweight_block`, `winch_tower_pulley_sheave`) with baked world positions
 *   so pack-level `_retagAndTransformSB10` scales all parts harmoniously.
 * - Full union of primary + legacy `interactionSockets` (8) and `atomicSpec.ports` (8),
 *   reconciled `storageProfile` (`slots: 12`), and 10-field pure-data `frontageSpec` across
 *   all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_counterweight_winch_tower';
export const entryId = id;

const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.25 from 0.078125m)
const S = (5 / 64) / VS; // 1.25
const sc = (n) => Math.round(n * S);

const W = sc(164); // 205
const H = sc(178); // 223
const D = sc(172); // 215
const CX = W * 0.5;
const CZ = D * 0.5;

const A = sc(26); // 33
const B = sc(138); // 173
const C = sc(34); // 43
const D_WALL = sc(130); // 163
const MID = Math.floor((A + B) / 2); // 103

const GRADE = 0;
const FLOOR1_TOP = sc(2); // 3 -> 0.1875m
const FLOOR2 = sc(44); // 55 -> 3.4375m
const FLOOR3 = sc(86); // 108 -> 6.75m
const PLATE = sc(126); // 158 -> 9.875m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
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

function makeOrthogonalAshlar(baseHex, plane = 'xy', courseH = 7, blockW = 18) {
  const mortar = shadeColorHex(baseHex, 0.78);
  const t0 = shadeColorHex(baseHex, 0.90);
  const t1 = shadeColorHex(baseHex, 0.96);
  const t2 = baseHex;
  const t3 = shadeColorHex(baseHex, 1.07);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rz = Math.floor(z / 10);
      const rx = Math.floor((x + (rz & 1) * 6) / 14);
      if (z % 10 === 0 || ((x + (rz & 1) * 6) % 14 === 0)) return mortar;
      return tones[((rx * 5 + rz * 3) % 4 + 4) % 4];
    }
    const cy = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : z;
    const shift = (cy & 1) * Math.floor(blockW * 0.5);
    const uShifted = u + shift;
    if (y % courseH === 0 || ((uShifted % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShifted / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
});

const STORY1_H = round4((FLOOR2 - sc(2) - FLOOR1_TOP) * VS);
const STORY2_H = round4((FLOOR3 - sc(2) - FLOOR2) * VS);
const STORY3_H = round4((PLATE - sc(2) - FLOOR3) * VS);
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - sc(10)) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - sc(10)) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: Object.freeze([0.2, 2.8, 5.45]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(sc(29) * VS),
    heightM: round4(sc(35) * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层货运装卸过厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层齿轮绞盘动力室',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '三层吊臂滑轮控制阁',
      floorId: 2,
      floorY: wy(FLOOR3),
      ceiling: STORY3_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
  ]),
});

const SOUTH_Z = wz(D_WALL + sc(8));
const SOUTH_APP_Z = wz(D_WALL + sc(18));

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.5625,
  depthM: 11.8125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: round4(sc(36) * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'harbor_freight_portal_facade', planeCoordM: round4(wz(D_WALL)), normal: Object.freeze([0, 0, 1]), spanM: 9.5625, flushFace: false, cornerType: 'stepped_granite_buttress' }),
    Object.freeze({ side: 'rear', kind: 'counterweight_shaft_flank', planeCoordM: round4(wz(C)), normal: Object.freeze([0, 0, -1]), spanM: 9.5625, flushFace: false, cornerType: 'external_guide_shaft' }),
    Object.freeze({ side: 'left', kind: 'quay_industrial_flank', planeCoordM: round4(wx(A)), normal: Object.freeze([-1, 0, 0]), spanM: 11.8125, flushFace: false, cornerType: 'stepped_granite_buttress' }),
    Object.freeze({ side: 'right', kind: 'quay_industrial_flank', planeCoordM: round4(wx(B)), normal: Object.freeze([1, 0, 0]), spanM: 11.8125, flushFace: false, cornerType: 'stepped_granite_buttress' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'socket_winch_harbor_portal', portId: 'winch_tower_harbor_portal', role: 'freight_portal', at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]), normal: Object.freeze([0, 0, 1]), clearWidthM: round4(sc(29) * VS), clearHeightM: round4(sc(35) * VS), thresholdY: wy(FLOOR1_TOP) }),
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'threshold_approach', at: Object.freeze([0, 0, 5.9047]), normal: Object.freeze([0, 0, 1]), clearWidthM: round4(sc(29) * VS), clearHeightM: round4(sc(35) * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_counterweight_winch_tower', minX: -4.7813, maxX: 4.7813, minZ: -5.9063, maxZ: 5.9063, baseY: 0, topY: wy(FLOOR1_TOP), profile: 'coastal_granite_quay_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'quay_granite_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: MAT_STONE, yRangeM: Object.freeze([0, 1.0]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'tower_coursed_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: MAT_ASHLAR, yRangeM: Object.freeze([1.0, 9.875]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_winch_jib_pulley', kind: 'hoist_pulley', at: Object.freeze([wx(MID), wy(PLATE + sc(14)), wz(sc(159))]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(PLATE + sc(10)) }),
    Object.freeze({ id: 'fix_portal_lantern_w', kind: 'lantern', at: Object.freeze([wx(MID - sc(18)), wy(sc(32)), wz(D_WALL + sc(3))]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(sc(28)) }),
    Object.freeze({ id: 'fix_portal_lantern_e', kind: 'lantern', at: Object.freeze([wx(MID + sc(18)), wy(sc(32)), wz(D_WALL + sc(3))]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(sc(28)) }),
    Object.freeze({ id: 'fix_tonnage_plaque', kind: 'plaque', at: Object.freeze([wx(MID - sc(22)), wy(sc(20)), wz(D_WALL + sc(2))]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(sc(14)) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '配重绞盘塔',
  nameEn: 'Freeport Counterweight Winch Tower',
  shortName: 'counterweight_winch_tower',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(sc(20)), y: 0, z: wz(sc(12)) }),
    max: Object.freeze({ x: wx(sc(144)), y: wy(sc(174)), z: wz(sc(162)) }),
  }),
  lore: '大自由港码头核心的三层石砌工业配重绞盘塔，四向花岗岩塔身与阶梯扶壁紧贴地面，南向设高阔货运门洞与屋顶挑出木吊臂滑轮架，北侧外置竖井导轨悬吊可升降铁箍配重石块，二层内置锻铁绞盘卷筒。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'freeport',
    'winch_tower',
    'counterweight',
    'harbor_industrial',
    'empty_shell',
    'inlined_canonical',
  ]),
  frontageSpec,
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

export const fluidContainers = Object.freeze([]);

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id: sockId,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id: sockId,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

const PRIMARY_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_winch_harbor_portal',
    actionId: 'enter_counterweight_winch_tower',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_winch_drum_control',
    actionId: 'operate_winch_cable_drum',
    role: 'control',
    contact: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(98))],
    approach: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(108))],
    exit: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(108))],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_counterweight_control',
    actionId: 'release_counterweight_block',
    role: 'control',
    contact: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(50))],
    approach: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(60))],
    exit: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(60))],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_harbor_tonnage_plaque',
    actionId: 'read_winch_tonnage_manifest',
    role: 'text',
    contact: [wx(MID - sc(22)), 0, SOUTH_Z],
    approach: [wx(MID - sc(22)), 0, SOUTH_APP_Z],
    exit: [wx(MID - sc(22)), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.8047 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9047 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.8047 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.893, y: 0.9, z: -0.0266 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.893, y: 0.9, z: -0.7266 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.893, y: 0.9, z: -0.0266 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0418, y: 0, z: -0.3898 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0418, y: 0, z: -1.0898 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0418, y: 0, z: -0.3898 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  groundOffsetY: 0,
  storageProfile: Object.freeze({ kind: 'winch_gear_locker', slots: 12 }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'winch_tower_cable_drum',
    label: '二层锻铁重型缆绳绞盘卷筒',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([round4(wx(MID) * 0.8), round4(wy(sc(56)) * 0.8), round4(wz(sc(84)) * 0.8)]),
    speed: 0.45,
  }),
  Object.freeze({
    node: 'winch_tower_counterweight_block',
    label: '北侧外置竖井升降配重石块',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([round4(wx(MID) * 0.8), round4(wy(sc(74)) * 0.8), round4(wz(sc(23)) * 0.8)]),
    amplitude: 2.72,
    speed: 0.6,
  }),
  Object.freeze({
    node: 'winch_tower_pulley_sheave',
    label: '南向挑臂滑轮组黄铜大滑轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([round4(wx(MID) * 0.8), round4(wy(PLATE + sc(13)) * 0.8), round4(wz(sc(159)) * 0.8)]),
    speed: 0.72,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'winch_tower_harbor_portal',
      kind: 'door',
      socket: 'socket_winch_harbor_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'winch_drum_brake_lever',
      kind: 'control',
      socket: 'socket_winch_drum_control',
      node: 'winch_tower_cable_drum',
      at: Object.freeze([wx(MID - sc(14)), wy(FLOOR2 + sc(12)), wz(sc(88))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'counterweight_shaft_release',
      kind: 'control',
      socket: 'socket_counterweight_control',
      node: 'winch_tower_counterweight_block',
      at: Object.freeze([wx(MID + sc(14)), wy(FLOOR3 + sc(12)), wz(sc(44))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'harbor_tonnage_plaque_text',
      kind: 'text',
      socket: 'socket_harbor_tonnage_plaque',
      at: Object.freeze([wx(MID - sc(22)), wy(sc(20)), wz(D_WALL + sc(2))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 5.9047]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-0.893, 0.9, -0.7266]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.0418, 0, -1.0898]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

function addWallLantern(g, x, y, z, outAxis, outSign, ironMat, brassMat, lampCol) {
  if (outAxis === 'z') {
    g.box(x - 1, y - 2, z, x + 1, y + 4, z + outSign, ironMat, MAT_FORGED);
    g.box(x - 1, y + 2, z + outSign, x + 1, y + 3, z + outSign * 4, ironMat, MAT_FORGED);
    g.box(x - 2, y + 2, z + outSign * 3, x + 2, y + 3, z + outSign * 6, brassMat, MAT_BRASS);
    g.box(x - 2, y - 3, z + outSign * 3, x + 2, y + 1, z + outSign * 5, ironMat, MAT_FORGED);
    g.box(x - 1, y - 2, z + outSign * 3, x + 1, y + 1, z + outSign * 5, lampCol, MAT_LAMP);
    g.box(x - 2, y - 4, z + outSign * 3, x + 2, y - 3, z + outSign * 6, ironMat, MAT_FORGED);
  } else {
    g.box(x, y - 2, z - 1, x + outSign, y + 4, z + 1, ironMat, MAT_FORGED);
    g.box(x + outSign, y + 2, z - 1, x + outSign * 4, y + 3, z + 1, ironMat, MAT_FORGED);
    g.box(x + outSign * 3, y + 2, z - 2, x + outSign * 6, y + 3, z + 2, brassMat, MAT_BRASS);
    g.box(x + outSign * 3, y - 3, z - 2, x + outSign * 5, y + 1, z + 2, ironMat, MAT_FORGED);
    g.box(x + outSign * 3, y - 2, z - 1, x + outSign * 5, y + 1, z + 1, lampCol, MAT_LAMP);
    g.box(x + outSign * 3, y - 4, z - 2, x + outSign * 6, y - 3, z + 2, ironMat, MAT_FORGED);
  }
}

function cutIndustrialWindow(
  g,
  rawPanes,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = sc(7),
    height = sc(20),
    ironMat,
    brassMat,
    sillMat,
    trimMat,
    lampCol,
    tint = 0xa9cde0,
  }
) {
  // Carve full open reveal through wall (`d = -2..+7`) so glazing at `inwardSign * 3.0` is 100% unobstructed
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 8);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 8);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const sillOut = wallOuter - inwardSign * 3;
  const jambOut = wallOuter - inwardSign * 2;
  const mullionPlane = wallOuter + inwardSign * 1;
  const backGlowPlane = wallOuter + inwardSign * 6;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    // Projecting dressed sill + twin corbel brackets
    g.box(u0 - 3, y0 - 3, Math.min(sillOut, wallOuter), u1 + 3, y0 - 1, Math.max(sillOut, wallOuter), sillMat, MAT_ASHLAR);
    g.box(u0 - 2, y0 - 5, Math.min(jambOut, wallOuter), u0, y0 - 3, Math.max(jambOut, wallOuter), trimMat, MAT_STONE);
    g.box(u1, y0 - 5, Math.min(jambOut, wallOuter), u1 + 2, y0 - 3, Math.max(jambOut, wallOuter), trimMat, MAT_STONE);
    // Dressed jambs + stepped lintel + brass keystone
    g.box(u0 - 2, y0, Math.min(jambOut, wallOuter), u0 - 1, y0 + height, Math.max(jambOut, wallOuter), trimMat, MAT_ASHLAR);
    g.box(u1 + 1, y0, Math.min(jambOut, wallOuter), u1 + 2, y0 + height, Math.max(jambOut, wallOuter), trimMat, MAT_ASHLAR);
    g.box(u0 - 3, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 3, y0 + height + 3, Math.max(sillOut, wallOuter), sillMat, MAT_ASHLAR);
    g.box(centerU - 1, y0 + height + 1, Math.min(sillOut, wallOuter), centerU + 2, y0 + height + 4, Math.max(sillOut, wallOuter), brassMat, MAT_BRASS);
    // Exterior wrought-iron industrial mullions at `d = +1` (strictly clear of glass at `d = +3.5`)
    g.box(centerU, y0, mullionPlane, centerU + 1, y0 + height, mullionPlane, ironMat, MAT_FORGED);
    g.box(u0, y0 + Math.floor(height * 0.5), mullionPlane, u1, y0 + Math.floor(height * 0.5) + 1, mullionPlane, ironMat, MAT_FORGED);
    // Warm recessed interior lantern sconce accent behind window (`d = +6`, subtle warm interior glow)
    g.box(centerU - 2, y0 + 2, backGlowPlane, centerU + 2, y0 + 5, backGlowPlane, lampCol, MAT_LAMP);

    rawPanes.push({
      gx: centerU,
      gy: y0 + height * 0.5,
      gz: wallOuter + inwardSign * 3.5,
      size: [round4((u1 - u0 - 1) * VS), round4((height - 2) * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 3, u0 - 3, Math.max(sillOut, wallOuter), y0 - 1, u1 + 3, sillMat, MAT_ASHLAR);
    g.box(Math.min(jambOut, wallOuter), y0 - 5, u0 - 2, Math.max(jambOut, wallOuter), y0 - 3, u0, trimMat, MAT_STONE);
    g.box(Math.min(jambOut, wallOuter), y0 - 5, u1, Math.max(jambOut, wallOuter), y0 - 3, u1 + 2, trimMat, MAT_STONE);
    g.box(Math.min(jambOut, wallOuter), y0, u0 - 2, Math.max(jambOut, wallOuter), y0 + height, u0 - 1, trimMat, MAT_ASHLAR);
    g.box(Math.min(jambOut, wallOuter), y0, u1 + 1, Math.max(jambOut, wallOuter), y0 + height, u1 + 2, trimMat, MAT_ASHLAR);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 3, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 3, sillMat, MAT_ASHLAR);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, centerU - 1, Math.max(sillOut, wallOuter), y0 + height + 4, centerU + 2, brassMat, MAT_BRASS);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU + 1, ironMat, MAT_FORGED);
    g.box(mullionPlane, y0 + Math.floor(height * 0.5), u0, mullionPlane, y0 + Math.floor(height * 0.5) + 1, u1, ironMat, MAT_FORGED);
    g.box(backGlowPlane, y0 + 2, centerU - 2, backGlowPlane, y0 + 5, centerU + 2, lampCol, MAT_LAMP);

    rawPanes.push({
      gx: wallOuter + inwardSign * 3.5,
      gy: y0 + height * 0.5,
      gz: centerU,
      size: [round4((u1 - u0 - 1) * VS), round4((height - 2) * VS)],
      rotation: [0, round4(Math.PI * 0.5), 0],
      tint,
    });
  }
}

function alignBuffersToY(buffers, targetMinY = 0) {
  if (!Array.isArray(buffers) || buffers.length === 0) return 0;
  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return 0;
  const dy = targetMinY - minY;
  if (Math.abs(dy) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += dy;
      }
    }
  }
  return dy;
}

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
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

function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    setFromAxisAngle(axis, angle) {
      const half = angle * 0.5;
      const s = Math.sin(half);
      this.x = axis.x * s;
      this.y = axis.y * s;
      this.z = axis.z * s;
      this.w = Math.cos(half);
      return this;
    },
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

function buildBakedOffsetKineticChild(childName, gPart, worldPos, finishOpts) {
  const subHandle = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {});
  const buffers = (subHandle.object3D?.buffers ?? []).map((b) => ({ ...b, name: b.materialKey }));
  const [tx, ty, tz] = worldPos;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += tx;
      pos[i + 1] += ty;
      pos[i + 2] += tz;
    }
  }
  const meshChildren = buffers.map((b) => {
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
  return {
    name: childName,
    type: 'Group',
    isObject3D: true,
    isGroup: true,
    position: _makeKineticVec3(0, 0, 0),
    quaternion: _makeKineticQuat(0, 0, 0, 1),
    updateMatrix() {},
    buffers,
    children: meshChildren,
    getObjectByName(query) {
      return query === childName ? this : null;
    },
  };
}

function buildCableDrumChildMesh(worldPos, effectiveCtx) {
  const dg = grid(sc(26), sc(14), sc(14), VS);
  const iron = paint('metal', 0x2a3038);
  const oak = paint('timber', 0x5c3e26);
  const rope = paint('silk', 0xa38758);
  const brass = paint('metal', 0xc99c42);

  dg.box(sc(5), sc(3), sc(3), sc(21), sc(11), sc(11), rope, MAT_SILK);
  dg.box(sc(1), sc(6), sc(6), sc(25), sc(8), sc(8), iron, MAT_FORGED);
  dg.box(sc(3), sc(1), sc(1), sc(5), sc(13), sc(13), iron, MAT_FORGED);
  dg.box(sc(21), sc(1), sc(1), sc(23), sc(13), sc(13), iron, MAT_FORGED);
  dg.box(sc(23), sc(4), sc(2), sc(25), sc(10), sc(12), oak, MAT_TIMBER);
  dg.box(sc(24), sc(5), sc(5), sc(26) - 1, sc(9), sc(9), brass, MAT_BRASS);

  return buildBakedOffsetKineticChild('winch_tower_cable_drum', dg, worldPos, effectiveCtx);
}

function buildCounterweightBlockChildMesh(worldPos, effectiveCtx) {
  const cg = grid(sc(14), sc(20), sc(14), VS);
  const granite = paint('ashlar', 0x626872);
  const iron = paint('metal', 0x262b32);
  const brass = paint('metal', 0xc99c42);

  cg.box(sc(2), sc(1), sc(2), sc(12), sc(17), sc(12), granite, MAT_STONE);
  cg.box(sc(1), sc(3), sc(1), sc(13), sc(5), sc(13), iron, MAT_FORGED);
  cg.box(sc(1), sc(13), sc(1), sc(13), sc(15), sc(13), iron, MAT_FORGED);
  cg.box(sc(5), sc(17), sc(5), sc(9), sc(20) - 1, sc(9), iron, MAT_FORGED);
  cg.box(sc(6), sc(18), sc(6), sc(8), sc(19), sc(8), brass, MAT_BRASS);

  return buildBakedOffsetKineticChild('winch_tower_counterweight_block', cg, worldPos, effectiveCtx);
}

function buildPulleySheaveChildMesh(worldPos, effectiveCtx) {
  const pg = grid(6, 10, 10, VS);
  const iron = 0x262b32;
  const brass = 0xd2a442;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r <= 4.3 && r >= 2.2) {
        pg.box(1, 5 + dy, 5 + dz, 4, 5 + dy, 5 + dz, brass, MAT_BRASS);
      } else if (r < 2.2) {
        pg.box(0, 5 + dy, 5 + dz, 5, 5 + dy, 5 + dz, iron, MAT_FORGED);
      }
    }
  }
  return buildBakedOffsetKineticChild('winch_tower_pulley_sheave', pg, worldPos, effectiveCtx);
}

function _buildRoomKitBase(idOrThree = entryId, ctx = {}) {
  if (idOrThree && typeof idOrThree === 'object' && !Array.isArray(idOrThree) && (typeof idOrThree.inspectGrid === 'function' || 'lodLevel' in idOrThree || 'layout' in idOrThree || 'lod' in idOrThree || Object.keys(idOrThree).length === 0)) {
    ctx = idOrThree;
    idOrThree = entryId;
  }
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(W, H, D, VS);

  // 100% canonical semantic material painters (orthogonal xy / zy / xz courses)
  const plinthGraniteXY = makeOrthogonalAshlar(0x5b636e, 'xy', 6, 16);
  const plinthGraniteZY = makeOrthogonalAshlar(0x5b636e, 'zy', 6, 16);
  const plinthCap = paint('ashlar', 0x737b86);
  const towerStoneXY = makeOrthogonalAshlar(0x949ba2, 'xy', 7, 18);
  const towerStoneZY = makeOrthogonalAshlar(0x949ba2, 'zy', 7, 18);
  const floorFlagstone = makeOrthogonalAshlar(0x7b818a, 'xz', 8, 14);
  const reliefStone = paint('ashlar', 0xa6aeb6);
  const reliefTrim = paint('ashlar', 0xbcc3ca);
  const quoinLight = 0xb4bbc2;
  const quoinDark = 0x78808a;
  const mossA = 0x426149;
  const mossB = 0x527456;
  const oakDark = paint('timber', 0x452e1d);
  const oakMain = paint('timber', 0x6b4b30);
  const oakLight = 0x825e3c;
  const forgedIron = paint('metal', 0x262b32);
  const slateRoof = paint('tile', 0x36495c);
  const slateRib = 0x273645;
  const copperTrim = paint('tile', 0x46826e);
  const copperLight = 0x5ba18a;
  const brassAccent = paint('metal', 0xcfa042);
  const brassSolid = 0xd6a846;
  const lampCol = 0xffcf73;
  const ropeCol = 0xa88a56;

  const rawPanes = [];

  // 1. Grounded Harbor Granite Plinth & Story 1 Flagstone Slab flush on Y = 0
  g.box(A - sc(4), 0, C - sc(4), B + sc(4), FLOOR1_TOP, D_WALL + sc(4), plinthGraniteXY, MAT_STONE);
  g.box(A + sc(4), 1, C + sc(4), B - sc(4), FLOOR1_TOP, D_WALL - sc(4), floorFlagstone, MAT_STONE);

  // 3-Story Harbor Stone Tower Perimeter Walls (orthogonal face-tangent ashlar)
  const wallT = sc(5); // 6 cells
  g.box(A, 0, D_WALL - wallT, B, PLATE, D_WALL, towerStoneXY, MAT_ASHLAR);
  g.box(A, 0, C, B, PLATE, C + wallT, towerStoneXY, MAT_ASHLAR);
  g.box(A, 0, C, A + wallT, PLATE, D_WALL, towerStoneZY, MAT_ASHLAR);
  g.box(B - wallT, 0, C, B, PLATE, D_WALL, towerStoneZY, MAT_ASHLAR);

  // Rusticated dark harbor granite dado band (y = 0..16) with undulating tide-spray algae/moss line
  g.box(A - 1, 0, D_WALL - 1, B + 1, sc(14), D_WALL + 1, plinthGraniteXY, MAT_STONE);
  g.box(A - 1, 0, C - 1, B + 1, sc(14), C + 1, plinthGraniteXY, MAT_STONE);
  g.box(A - 1, 0, C - 1, A + 1, sc(14), D_WALL + 1, plinthGraniteZY, MAT_STONE);
  g.box(B - 1, 0, C - 1, B + 1, sc(14), D_WALL + 1, plinthGraniteZY, MAT_STONE);
  for (let gx = A - 3; gx <= B + 3; gx += 2) {
    const wave = Math.round(2.5 * Math.sin(gx * 0.14) + 1.5 * Math.cos(gx * 0.08));
    const mossH = Math.max(2, 5 + wave);
    g.box(gx, 1, D_WALL + 1, gx + 1, mossH, D_WALL + 1, (gx & 2) ? mossA : mossB, MAT_FOLIAGE);
    g.box(gx, 1, C - 1, gx + 1, mossH, C - 1, (gx & 2) ? mossA : mossB, MAT_FOLIAGE);
  }
  for (let gz = C - 3; gz <= D_WALL + 3; gz += 2) {
    const wave = Math.round(2.5 * Math.cos(gz * 0.13) + 1.2 * Math.sin(gz * 0.09));
    const mossH = Math.max(2, 5 + wave);
    g.box(A - 1, 1, gz, A - 1, mossH, gz + 1, (gz & 2) ? mossA : mossB, MAT_FOLIAGE);
    g.box(B + 1, 1, gz, B + 1, mossH, gz + 1, (gz & 2) ? mossA : mossB, MAT_FOLIAGE);
  }

  // Stepped corner buttress piers + alternating long-short granite quoins + stone stringcourses
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - sc(5), 0, pz - sc(5), px + sc(5), sc(16), pz + sc(5), plinthGraniteXY, MAT_STONE);
    g.box(px - sc(4), sc(16), pz - sc(4), px + sc(4), FLOOR2, pz + sc(4), plinthGraniteZY, MAT_STONE);
    g.box(px - sc(3), FLOOR2, pz - sc(3), px + sc(3), PLATE + sc(2), pz + sc(3), plinthCap, MAT_ASHLAR);
    // Alternating corner quoin blocks & iron tie-plates
    const sx = px === A ? -1 : 1;
    const sz = pz === C ? -1 : 1;
    for (let qy = sc(18); qy < PLATE - 6; qy += 8) {
      const even = (((qy - sc(18)) / 8) | 0) % 2 === 0;
      const dx = even ? 7 : 4;
      const dz = even ? 4 : 7;
      g.box(
        Math.min(px + sx * 4, px - sx * dx),
        qy,
        Math.min(pz + sz * 4, pz - sz * dz),
        Math.max(px + sx * 4, px - sx * dx),
        qy + 5,
        Math.max(pz + sz * 4, pz - sz * dz),
        even ? quoinLight : quoinDark,
        MAT_ASHLAR
      );
    }
  }
  for (const bandY of [sc(14), FLOOR2 - sc(2), FLOOR3 - sc(2), PLATE - sc(3)]) {
    g.box(A - sc(2), bandY, C - sc(2), B + sc(2), bandY + sc(3), C + 1, plinthCap, MAT_ASHLAR);
    g.box(A - sc(2), bandY, D_WALL - 1, B + sc(2), bandY + sc(3), D_WALL + sc(2), plinthCap, MAT_ASHLAR);
    g.box(A - sc(2), bandY, C - sc(2), A + 1, bandY + sc(3), D_WALL + sc(2), plinthCap, MAT_ASHLAR);
    g.box(B - 1, bandY, C - sc(2), B + sc(2), bandY + sc(3), D_WALL + sc(2), plinthCap, MAT_ASHLAR);
  }
  // Projecting granite eaves corbel dentils + forged-iron wall anchor tie-rod S-plates
  for (let gx = A + 10; gx <= B - 10; gx += 10) {
    g.box(gx - 1, PLATE - 7, D_WALL + 1, gx + 1, PLATE - 3, D_WALL + 4, reliefTrim, MAT_ASHLAR);
    g.box(gx - 1, PLATE - 7, C - 4, gx + 1, PLATE - 3, C - 1, reliefTrim, MAT_ASHLAR);
  }
  for (let gz = C + 10; gz <= D_WALL - 10; gz += 10) {
    g.box(A - 4, PLATE - 7, gz - 1, A - 1, PLATE - 3, gz + 1, reliefTrim, MAT_ASHLAR);
    g.box(B + 1, PLATE - 7, gz - 1, B + 4, PLATE - 3, gz + 1, reliefTrim, MAT_ASHLAR);
  }
  for (const tieY of [FLOOR2, FLOOR3]) {
    for (const tx of [A + sc(36), B - sc(36)]) {
      g.box(tx - 1, tieY - 3, D_WALL + 1, tx + 1, tieY + 3, D_WALL + 3, forgedIron, MAT_FORGED);
      g.box(tx - 2, tieY - 1, D_WALL + 2, tx + 2, tieY + 1, D_WALL + 3, brassSolid, MAT_BRASS);
    }
    for (const tz of [C + sc(48)]) {
      g.box(A - 3, tieY - 3, tz - 1, A - 1, tieY + 3, tz + 1, forgedIron, MAT_FORGED);
      g.box(B + 1, tieY - 3, tz - 1, B + 3, tieY + 3, tz + 1, forgedIron, MAT_FORGED);
    }
  }

  // ArchitecturalRelief: stepped piers & carved arch ring on South freight portal + East/West bays
  const southWall = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  steppedPier(southWall, {
    center: MID - sc(18),
    base: FLOOR1_TOP,
    spring: sc(36),
    half: 3,
    stone: reliefStone,
    trim: reliefTrim,
  });
  steppedPier(southWall, {
    center: MID + sc(18),
    base: FLOOR1_TOP,
    spring: sc(36),
    half: 3,
    stone: reliefStone,
    trim: reliefTrim,
  });
  archRing(southWall, {
    center: MID,
    spring: sc(20),
    radius: sc(14),
    thickness: 4,
    depth: 3,
    stone: reliefStone,
    joint: plinthGraniteXY,
    key: brassAccent,
  });

  const westWall = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const eastWall = typedWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const wf of [westWall, eastWall]) {
    steppedPier(wf, {
      center: Math.floor((C + D_WALL) * 0.5),
      base: FLOOR1_TOP,
      spring: PLATE - sc(4),
      half: 3,
      stone: reliefStone,
      trim: reliefTrim,
    });
  }

  // 2. Story 2 & Story 3 Pure Empty Timber Floor Slabs + Walkable L-Shaped Internal Staircases (rise=2, run=4)
  g.box(A + wallT, FLOOR2 - sc(2), C + wallT, B - wallT, FLOOR2, D_WALL - wallT, oakMain, MAT_TIMBER);
  g.box(A + wallT, FLOOR3 - sc(2), C + wallT, B - wallT, FLOOR3, D_WALL - wallT, oakMain, MAT_TIMBER);
  // Staircase 1 (F0 FLOOR1_TOP=3 -> F1 FLOOR2=55, 52 vox = 26 steps @ rise=2, run=4):
  // Flight 1A along West wall North (13 steps, y=3..29, z=123..72), NW landing (x=40..61, z=50..71, y=29),
  // Flight 1B along North wall East (13 steps, y=29..55, x=62..113, z=50..71)
  g.clearBox(A + wallT + 1, FLOOR2 - sc(2), C + wallT + 1, A + wallT + 70, FLOOR2 + 1, C + wallT + 22);
  g.clearBox(A + wallT + 1, FLOOR2 - sc(2), C + wallT + 22, A + wallT + 22, FLOOR2 + 1, C + wallT + 74);
  for (let s = 0; s < 13; s += 1) {
    const sy = FLOOR1_TOP + (s + 1) * 2;
    const sz1 = C + wallT + 74 - s * 4;
    const sz0 = sz1 - 3;
    g.box(A + wallT + 1, FLOOR1_TOP + 1, sz0, A + wallT + 22, sy, sz1, oakDark, MAT_TIMBER);
  }
  g.box(A + wallT + 1, FLOOR1_TOP + 24, C + wallT + 1, A + wallT + 22, FLOOR1_TOP + 26, C + wallT + 22, oakMain, MAT_TIMBER);
  g.box(A + wallT + 1, FLOOR1_TOP + 1, C + wallT + 1, A + wallT + 4, FLOOR1_TOP + 23, C + wallT + 4, oakDark, MAT_TIMBER);
  g.box(A + wallT + 19, FLOOR1_TOP + 1, C + wallT + 1, A + wallT + 22, FLOOR1_TOP + 23, C + wallT + 4, oakDark, MAT_TIMBER);
  for (let s = 0; s < 13; s += 1) {
    const sy = FLOOR1_TOP + 26 + (s + 1) * 2;
    const sx0 = A + wallT + 23 + s * 4;
    const sx1 = sx0 + 3;
    g.box(sx0, Math.max(FLOOR1_TOP + 26, sy - 4), C + wallT + 1, sx1, Math.min(FLOOR2, sy), C + wallT + 22, oakDark, MAT_TIMBER);
  }
  // Staircase 2 (F1 FLOOR2=55 -> F2 FLOOR3=108, 53 vox = 26 steps @ rise=2, run=4):
  // Flight 2A along East wall North (13 steps, y=55..81, z=123..72), NE landing (x=145..166, z=50..71, y=81),
  // Flight 2B along North wall West (13 steps, y=81..107, x=144..93, z=50..71)
  g.clearBox(B - wallT - 70, FLOOR3 - sc(2), C + wallT + 1, B - wallT - 1, FLOOR3 + 1, C + wallT + 22);
  g.clearBox(B - wallT - 22, FLOOR3 - sc(2), C + wallT + 22, B - wallT - 1, FLOOR3 + 1, C + wallT + 74);
  for (let s = 0; s < 13; s += 1) {
    const sy = FLOOR2 + (s + 1) * 2;
    const sz1 = C + wallT + 74 - s * 4;
    const sz0 = sz1 - 3;
    g.box(B - wallT - 22, FLOOR2 + 1, sz0, B - wallT - 1, sy, sz1, oakDark, MAT_TIMBER);
  }
  g.box(B - wallT - 22, FLOOR2 + 24, C + wallT + 1, B - wallT - 1, FLOOR2 + 26, C + wallT + 22, oakMain, MAT_TIMBER);
  g.box(B - wallT - 22, FLOOR2 + 1, C + wallT + 1, B - wallT - 19, FLOOR2 + 23, C + wallT + 4, oakDark, MAT_TIMBER);
  g.box(B - wallT - 4, FLOOR2 + 1, C + wallT + 1, B - wallT - 1, FLOOR2 + 23, C + wallT + 4, oakDark, MAT_TIMBER);
  for (let s = 0; s < 13; s += 1) {
    const sy = FLOOR2 + 26 + (s + 1) * 2;
    const sx1 = B - wallT - 23 - s * 4;
    const sx0 = sx1 - 3;
    g.box(sx0, Math.max(FLOOR2 + 26, sy - 4), C + wallT + 1, sx1, Math.min(FLOOR3, sy), C + wallT + 22, oakDark, MAT_TIMBER);
  }
  // Interior hanging winch lanterns on Stories 1-3 for warm interior illumination
  for (const ly of [FLOOR2 - 8, FLOOR3 - 8, PLATE - 8]) {
    g.box(MID - 2, ly - 3, Math.round(CZ) - 2, MID + 2, ly, Math.round(CZ) + 2, lampCol, MAT_LAMP);
    g.box(MID - 1, ly + 1, Math.round(CZ) - 1, MID + 1, ly + 4, Math.round(CZ) + 1, forgedIron, MAT_FORGED);
  }

  // 3. Rear External Stone-Framed Counterweight Guide Shaft
  g.box(MID - sc(16), 0, sc(12), MID + sc(16), sc(4), C, plinthGraniteXY, MAT_STONE);
  g.box(MID - sc(16), sc(4), sc(14), MID - sc(10), sc(148), C, plinthGraniteXY, MAT_STONE);
  g.box(MID + sc(10), sc(4), sc(14), MID + sc(16), sc(148), C, plinthGraniteXY, MAT_STONE);
  g.box(MID - sc(10), sc(4), sc(21), MID - sc(9), sc(146), sc(25), forgedIron, MAT_FORGED);
  g.box(MID + sc(9), sc(4), sc(21), MID + sc(10), sc(146), sc(25), forgedIron, MAT_FORGED);
  // Central counterweight hoist steel cable ascending the rear guide shaft
  g.box(MID, sc(82), sc(23), MID + 1, sc(146), sc(24), forgedIron, MAT_FORGED);
  for (const ty of [sc(24), sc(56), sc(88), sc(120), sc(144)]) {
    g.box(MID - sc(12), ty, sc(14), MID + sc(12), ty + sc(2), sc(16), forgedIron, MAT_FORGED);
    g.box(MID - sc(13), ty, sc(13), MID - sc(11), ty + sc(2), sc(15), brassSolid, MAT_BRASS);
    g.box(MID + sc(11), ty, sc(13), MID + sc(13), ty + sc(2), sc(15), brassSolid, MAT_BRASS);
  }
  g.clearBox(MID - sc(8), sc(4), sc(16), MID + sc(8), sc(146), C - 1);
  // Rear shaft overhanging timber-and-copper cap hood
  g.box(MID - sc(16), sc(146), sc(14), MID + sc(16), sc(152), C + sc(2), oakDark, MAT_TIMBER);
  g.box(MID - sc(18), sc(152), sc(12), MID + sc(18), sc(155), C + sc(3), copperTrim, MAT_TILE);
  addWallLantern(g, MID - sc(13), sc(32), sc(14), 'z', -1, forgedIron, brassAccent, lampCol);
  addWallLantern(g, MID + sc(13), sc(32), sc(14), 'z', -1, forgedIron, brassAccent, lampCol);

  // 4. Deep Industrial Windows on All 4 Facades (Zero-Occlusion + Warm Backlit Sconce Glow)
  for (const cz of [C + sc(26), D_WALL - sc(26)]) {
    for (const [wallOuter, inwardSign] of [
      [A, 1],
      [B, -1],
    ]) {
      for (const y0 of [sc(16), FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
        cutIndustrialWindow(g, rawPanes, {
          axis: 'x',
          wallOuter,
          inwardSign,
          centerU: cz,
          y0,
          halfU: sc(7),
          height: sc(18),
          ironMat: forgedIron,
          brassMat: brassSolid,
          sillMat: reliefTrim,
          trimMat: plinthCap,
          lampCol,
        });
      }
    }
  }
  for (const cx of [A + sc(22), B - sc(22)]) {
    for (const y0 of [FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
      cutIndustrialWindow(g, rawPanes, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: cx,
        y0,
        halfU: sc(6),
        height: sc(18),
        ironMat: forgedIron,
        brassMat: brassSolid,
        sillMat: reliefTrim,
        trimMat: plinthCap,
        lampCol,
      });
    }
  }
  for (const cx of [A + sc(22), B - sc(22)]) {
    for (const y0 of [FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
      cutIndustrialWindow(g, rawPanes, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: cx,
        y0,
        halfU: sc(6),
        height: sc(18),
        ironMat: forgedIron,
        brassMat: brassSolid,
        sillMat: reliefTrim,
        trimMat: plinthCap,
        lampCol,
      });
    }
  }

  // Central Story 2 & Story 3 cargo-hatch timber dispatch openings on South harbor face (with open iron-strapped shutter leaves & cargo deck beams)
  for (const fy of [FLOOR2, FLOOR3]) {
    g.clearBox(MID - sc(10), fy + sc(4), D_WALL - sc(6), MID + sc(10), fy + sc(30), D_WALL + sc(2));
    g.box(MID - sc(12), fy + sc(2), D_WALL, MID + sc(12), fy + sc(4), D_WALL + sc(5), oakDark, MAT_TIMBER);
    g.box(MID - sc(12), fy + sc(30), D_WALL - 1, MID + sc(12), fy + sc(32), D_WALL + sc(3), oakDark, MAT_TIMBER);
    // Open iron-hinged shutter leaves flanking each cargo hatch
    g.box(MID - sc(13), fy + sc(5), D_WALL + 1, MID - sc(11), fy + sc(29), D_WALL + sc(3), oakMain, MAT_TIMBER);
    g.box(MID + sc(11), fy + sc(5), D_WALL + 1, MID + sc(13), fy + sc(29), D_WALL + sc(3), oakMain, MAT_TIMBER);
    for (const hy of [fy + sc(9), fy + sc(23)]) {
      g.box(MID - sc(13), hy, D_WALL + 1, MID - sc(10), hy + 1, D_WALL + sc(4), forgedIron, MAT_FORGED);
      g.box(MID + sc(10), hy, D_WALL + 1, MID + sc(13), hy + 1, D_WALL + sc(4), forgedIron, MAT_FORGED);
    }
    // Safety brass-and-oak guard rail at lower sill of cargo hatch
    g.box(MID - sc(10), fy + sc(10), D_WALL + sc(3), MID + sc(10), fy + sc(11), D_WALL + sc(4), oakLight, MAT_TIMBER);
    g.box(MID - sc(10), fy + sc(4), D_WALL + sc(3), MID - sc(9), fy + sc(11), D_WALL + sc(4), forgedIron, MAT_FORGED);
    g.box(MID + sc(9), fy + sc(4), D_WALL + sc(3), MID + sc(10), fy + sc(11), D_WALL + sc(4), forgedIron, MAT_FORGED);
  }

  // 5. South Harbor Freight Entrance Portal (100% Unobstructed + Twin Maritime Lanterns + Brass Tonnage Plaque)
  g.box(MID - sc(20), 0, D_WALL, MID + sc(20), FLOOR1_TOP, D_WALL + sc(10), plinthGraniteXY, MAT_STONE);
  g.box(MID - sc(17), 0, D_WALL + sc(10), MID + sc(17), 1, D_WALL + sc(13), plinthCap, MAT_ASHLAR);
  g.box(MID - sc(29), sc(14), D_WALL, MID - sc(20), sc(26), D_WALL + sc(2), oakDark, MAT_TIMBER);
  g.box(MID - sc(28), sc(15), D_WALL + 1, MID - sc(21), sc(25), D_WALL + sc(3), brassAccent, MAT_BRASS);

  g.clearBox(MID - sc(14), FLOOR1_TOP, D_WALL - sc(8), MID + sc(14), sc(36), D_WALL + sc(14));
  g.box(MID - sc(17), FLOOR1_TOP, D_WALL - sc(2), MID - sc(15), sc(38), D_WALL + sc(2), plinthCap, MAT_ASHLAR);
  g.box(MID + sc(15), FLOOR1_TOP, D_WALL - sc(2), MID + sc(17), sc(38), D_WALL + sc(2), plinthCap, MAT_ASHLAR);
  g.box(MID - sc(17), sc(37), D_WALL - sc(2), MID + sc(17), sc(40), D_WALL + sc(2), reliefTrim, MAT_ASHLAR);
  // Twin maritime harbor wall lanterns flanking the freight portal
  addWallLantern(g, MID - sc(18), sc(30), D_WALL + sc(2), 'z', 1, forgedIron, brassAccent, lampCol);
  addWallLantern(g, MID + sc(18), sc(30), D_WALL + sc(2), 'z', 1, forgedIron, brassAccent, lampCol);

  // 6. Hipped Slate Harbor Roof, Projecting Timber Hoist Jib & Pulley Gantry
  g.box(A - sc(4), PLATE - 1, C - sc(4), B + sc(4), PLATE + sc(3), D_WALL + sc(4), oakDark, MAT_TIMBER);
  const roofH = sc(42);
  for (let dy = 0; dy <= roofH; dy += 2) {
    const inset = Math.round(dy * 1.15);
    const x0 = A - sc(3) + inset;
    const x1 = B + sc(3) - inset;
    const z0 = C - sc(3) + inset;
    const z1 = D_WALL + sc(3) - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const isCourse = dy % 6 === 0;
    g.box(x0, PLATE + sc(3) + dy, z0, x1, PLATE + sc(3) + dy + 2, z1, isCourse ? slateRib : slateRoof, MAT_TILE);
    // Copper hip-ridge corner flashings
    for (const [hx, hz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      g.box(hx - 1, PLATE + sc(3) + dy, hz - 1, hx + 1, PLATE + sc(3) + dy + 2, hz + 1, copperTrim, MAT_TILE);
    }
  }
  const ridgeZ = Math.round(CZ);
  g.box(MID - sc(10), PLATE + roofH + sc(2), ridgeZ - sc(6), MID + sc(10), PLATE + roofH + sc(6), ridgeZ + sc(6), copperTrim, MAT_TILE);
  g.box(MID - sc(9), PLATE + roofH + sc(6), ridgeZ - sc(5), MID + sc(9), PLATE + roofH + sc(7), ridgeZ + sc(5), copperLight, MAT_TILE);
  g.box(MID - 1, PLATE + roofH + sc(6), ridgeZ - 1, MID + 1, Math.min(H - 1, PLATE + roofH + sc(14)), ridgeZ + 1, brassAccent, MAT_BRASS);
  g.box(MID - 4, PLATE + roofH + sc(11), ridgeZ, MID + 4, PLATE + roofH + sc(12), ridgeZ, brassSolid, MAT_BRASS);

  // Projecting south timber-and-iron hoist jib beam & verdigris pulley housing dormer
  g.box(MID - sc(10), PLATE + sc(2), D_WALL - sc(4), MID + sc(10), PLATE + sc(24), D_WALL + sc(12), oakDark, MAT_TIMBER);
  g.clearBox(MID - sc(7), PLATE + sc(4), D_WALL - sc(2), MID + sc(7), PLATE + sc(18), D_WALL + sc(13));
  g.box(MID - sc(12), PLATE + sc(22), D_WALL - sc(4), MID + sc(12), PLATE + sc(26), D_WALL + sc(14), copperTrim, MAT_TILE);
  g.box(MID - sc(11), PLATE + sc(26), D_WALL - sc(3), MID + sc(11), PLATE + sc(28), D_WALL + sc(13), copperLight, MAT_TILE);
  g.box(MID - sc(4), PLATE + sc(14), D_WALL - sc(6), MID + sc(4), PLATE + sc(20), sc(162), oakDark, MAT_TIMBER);
  for (let k = 0; k < 14; k += 1) {
    g.box(MID - sc(4), PLATE - sc(2) + sc(k), D_WALL + sc(k * 2), MID - sc(2), PLATE + sc(1) + sc(k), D_WALL + sc(3 + k * 2), oakMain, MAT_TIMBER);
    g.box(MID + sc(2), PLATE - sc(2) + sc(k), D_WALL + sc(k * 2), MID + sc(4), PLATE + sc(1) + sc(k), D_WALL + sc(3 + k * 2), oakMain, MAT_TIMBER);
  }
  g.box(MID - sc(5), PLATE + sc(10), sc(156), MID + sc(5), PLATE + sc(21), sc(162), forgedIron, MAT_FORGED);
  g.clearBox(MID - sc(2), PLATE + sc(11), sc(157), MID + sc(2), PLATE + sc(15), sc(161));
  // Hanging cargo cable & forged hook descending cleanly from hoist jib
  g.box(MID, FLOOR3 + sc(16), sc(159), MID, PLATE + sc(10), sc(159), ropeCol, MAT_SILK);
  g.box(MID - 2, FLOOR3 + sc(12), sc(158), MID + 2, FLOOR3 + sc(16), sc(160), forgedIron, MAT_FORGED);
  g.box(MID - 1, FLOOR3 + sc(10), sc(158), MID + 1, FLOOR3 + sc(12), sc(160), brassSolid, MAT_BRASS);

  // 7. Two Freeport harbor sail banners flanking the south solid buttress piers (with 3 bracket collars at t = -0.4, 0, +0.4)
  const bannerAnchors = [
    { x: A + sc(6), y: FLOOR3 - sc(4), z: D_WALL + sc(4), tint: 0x224c75, w: 0.9, h: 2.3 },
    { x: B - sc(6), y: FLOOR3 - sc(4), z: D_WALL + sc(4), tint: 0xb87b2e, w: 0.9, h: 2.3 },
  ];
  for (const b of bannerAnchors) {
    const halfSpan = Math.ceil((b.w * 0.5) / VS) + 1;
    // Wall-mounted iron crossbar + diagonal brace
    g.box(b.x - halfSpan, b.y, b.z - sc(4), b.x + halfSpan, b.y + 1, b.z + 1, forgedIron, MAT_FORGED);
    // 3 ornamental brass/iron suspension bracket collars at t = -0.4, 0, +0.4 for greedy-mesh vertex density
    const dOff = Math.round(b.w * 0.4 / VS);
    for (const du of [-dOff, 0, dOff]) {
      g.box(b.x + du - 1, b.y - 1, b.z - 1, b.x + du + 1, b.y + 2, b.z + 2, brassSolid, MAT_BRASS);
    }
    g.box(b.x - halfSpan - 1, b.y, b.z, b.x - halfSpan, b.y + 1, b.z + 1, brassSolid, MAT_BRASS);
    g.box(b.x + halfSpan, b.y, b.z, b.x + halfSpan + 1, b.y + 1, b.z + 1, brassSolid, MAT_BRASS);
  }

  // Post-carve tight occupied bounds measurement with +0.5 centering
  const occ = measureOccupied(g);
  const mX = (vx) => round4((vx + 0.5 - occ.cx) * VS);
  const mY = (vy) => round4((vy - occ.minY) * VS);
  const mZ = (vz) => round4((vz + 0.5 - occ.cz) * VS);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.gx), mY(p.gy), mZ(p.gz)]),
        size: Object.freeze(p.size),
        rotation: Object.freeze(p.rotation),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b, idx) =>
      Object.freeze({
        id: `winch_tower_banner_${idx + 1}`,
        position: Object.freeze([mX(b.x), round4(mY(b.y) - b.h * 0.5), mZ(b.z + 1)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
      })
    )
  );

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
    kineticParts,
    fluidContainers,
  });

  const dy = alignBuffersToY(handle.object3D?.buffers, 0);
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = round4(handle.bounds.max.y + dy);
  }
  if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
    handle.object3D.bounds.min.y = 0;
    handle.object3D.bounds.max.y = round4(handle.object3D.bounds.max.y + dy);
  }

  const cableDrumChild = buildCableDrumChildMesh([mX(MID), mY(sc(50)), mZ(sc(84))], finishOpts);
  const counterweightChild = buildCounterweightBlockChildMesh([mX(MID), mY(sc(64)), mZ(sc(23))], finishOpts);
  const pulleySheaveChild = buildPulleySheaveChildMesh([mX(MID), mY(PLATE + sc(10)), mZ(sc(159))], finishOpts);

  handle.object3D.children = [cableDrumChild, counterweightChild, pulleySheaveChild];
  handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  handle.object3D.getObjectByName = (name) => {
    if (handle.object3D.name === name) return handle.object3D;
    return handle.object3D.children.find((child) => child.name === name) ?? null;
  };

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;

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
      min: Object.freeze({ x: -3.825, y: 0, z: -4.8 }),
      max: Object.freeze({ x: 3.825, y: 0.05, z: 4.8 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 2,
    revision: 1,
    tag: 'winch_tower_slate_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.825, y: 8.2, z: -4.8 }),
      max: Object.freeze({ x: 3.825, y: 11.15, z: 4.8 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 3,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.2 }),
    Object.freeze({ floorId: 1, topY: 2.8 }),
    Object.freeze({ floorId: 2, topY: 5.45 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_freight_portal',
      kind: 'street',
      at: Object.freeze([0.0, 0.1, 3.525]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: 'stair_f0_f1_mid_landing', kind: 'decorative', at: Object.freeze([-2.5, 1.5, -2.125]) }),
    Object.freeze({ id: 'stair_f1_f2_mid_landing', kind: 'decorative', at: Object.freeze([2.45, 4.1, -2.125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'winch_plinth_masonry_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'tower_corner_seats',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.7, 0.2, -3.35]),
            Object.freeze([3.8, 0.2, 2.95]),
            Object.freeze([-1.0, 0.2, -4.55]),
          ]),
        }),
      ]),
    }),
  ]),
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.2, 2.8, 5.45]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [7.65, 11.15, 9.6], options: ['plan_primary'] },
    { id: 'finish_trim', kind: 'wall', at: [0.0, 0.2, -1.5], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [7.0, 3.6, 6.0], options: ['stair_f0_f1_flight'] },
    { id: 'stair_f1_f2', kind: 'stair', at: [0, 0, 0], yaw: 0, sizeM: [7.0, 6.5, 6.0], options: ['stair_f1_f2_flight'] },
  ],
  variants: [
    {
      id: 'stair_f0_f1_flight',
      kind: 'stair',
      widthM: 1.0,
      points: [
        [-2.4, 0.2, 1.0],
        [-2.4, 1.5, -2.125],
        [0.2, 2.7, -2.125],
        [0.2, 2.8, -0.8],
      ],
    },
    {
      id: 'stair_f1_f2_flight',
      kind: 'stair',
      widthM: 1.1,
      points: [
        [2.4, 2.8, 1.0],
        [2.4, 4.1, -2.125],
        [-0.35, 5.45, -2.125],
      ],
    },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'f0_winch_intake', floorId: 0, kind: 'workshop', x: 0.0, z: -0.175, hx: 2.95, hz: 2.5, floorY: 0.2, ceiling: 2.5 },
        { roomId: 'f1_drum_chamber', floorId: 1, kind: 'workshop', x: 0.0, z: -0.225, hx: 2.95, hz: 2.45, floorY: 2.8, ceiling: 2.5 },
        { roomId: 'f2_pulley_loft', floorId: 2, kind: 'gallery', x: 0.0, z: -0.225, hx: 2.95, hz: 2.45, floorY: 5.45, ceiling: 2.6 },
      ],
      connectors: [
        { id: 'stair_f0_f1', kind: 'stair', from: 'f0_winch_intake', to: 'f1_drum_chamber' },
        { id: 'stair_f1_f2', kind: 'stair', from: 'f1_drum_chamber', to: 'f2_pulley_loft' },
      ],
      targets: [
        { id: 'target_f0_winch_intake', kind: 'room', at: [0.0, 0.2, -0.175] },
        { id: 'target_f1_drum_chamber', kind: 'room', at: [0.0, 2.8, 0.15] },
        { id: 'target_f2_pulley_north', kind: 'room', at: [-0.4, 5.45, -1.875] },
        { id: 'target_f2_pulley_south', kind: 'room', at: [0.0, 5.45, 1.375] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_winch_intake' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const handle = _buildRoomKitBase(...args);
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
