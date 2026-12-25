/**
 * @file src/content/packs/buildings_civic/la04_twin_turret_portcullis_gatehouse.js
 * Unified Single Gold Version (Batch L2-Arch #9 Deep-Polish):
 * `c5_civ_twin_turret_portcullis_gatehouse` - 双塔吊闸城门楼
 * (Twin-Turret Portcullis Gatehouse).
 *
 * Craft & Engineering Guarantees (`VS = 0.0625m`, `minY === 0`):
 *  1. ZERO `matte_voxel` (ID 29) & ZERO undeclared material keys across root grid,
 *     `semanticWallFrame` (`steppedPier`/`archRing`), and two real separable kinetic
 *     child submeshes (`gatehouse_iron_portcullis`, `portcullis_winch_drum`) using
 *     canonical keys (`stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `emissive_lamp`).
 *  2. Monumental defensible arch gateway grounded flush on `minY === 0`:
 *     - Wide unobstructed central carriageway tunnel (`3.359m >= 3.2m` clear width x `3.281m >= 3.2m`
 *       clear rectangular height, vaulted arch apex `3.98m`) with cobbled paving, stone arch
 *       voussoir rings, interior barrel vault ribs, iron wheel-guard bollards, and sculpted
 *       forged-iron portcullis teeth stowed visibly at the arch head.
 *     - Solidly enclosed West & East curtain flank walls seamlessly joining the flanking twin
 *       octagonal barbican turrets (ZERO hollow side wall holes!), orthogonal macro-course ashlar
 *       masonry (ZERO diagonal stripe artifacts!), battered dark basalt plinths, machicolation
 *       corbels, crenellated battlements, recessed arrow slits, fine-stepped verdigris-copper
 *       conical turret roofs with lookout dormers and brass spires.
 *     - Rich timber parapet walkways (allures), flagstone roof terrace, roofed timber-and-slate
 *       stairhead watch shelter, standing roof braziers, warm bracketed watch-lanterns, glazed
 *       warm-lit Story 2 watch windows, and flush-anchored heraldic banners.
 *  3. Pure-data `frontageSpec` (all 10 V5-07 fields) exported cleanly outside `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { MASTER, finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_twin_turret_portcullis_gatehouse';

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

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, key);
}

const VS = 1 / 16; // 0.0625m Track B
const OLD_VS = 5 / 64; // 0.078125m legacy unit
const S = OLD_VS / VS; // 1.25
const sc = (v) => Math.round(v * S);
const W = 216;
const H = 180;
const D = 152;
const CX = W * 0.5;
const CZ = D * 0.5;

function makeScaledGrid(g) {
  const lo = (v) => Math.round(v * S);
  const hi = (v) => Math.round((v + 1) * S) - 1;
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat = 'ashlar') {
      g.box(
        lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
        hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)),
        col, mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
        hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)),
      );
    },
  };
}

const A = 16;
const B = 200;
const C = 34;
const D_WALL = 118;
const MID = Math.floor((A + B) / 2); // 108

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 58; // 4.53125m (accommodates >= 3.28m tall carriageway tunnel + vaulted arch)
const PLATE = 104; // 8.125m (Story 2 clear = 3.4375m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * OLD_VS);
const wy = (vy) => round4(vy * OLD_VS);
const wz = (vz) => round4((vz - CZ) * OLD_VS);

export const facadePlan = Object.freeze({
  a: sc(A),
  b: sc(B),
  c: sc(C),
  d: sc(D_WALL),
  mid: sc(MID),
  grade: sc(GRADE),
  floor2: sc(FLOOR2),
  plate: sc(PLATE),
  stories: 2,
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * OLD_VS);
const STORY2_H = round4((PLATE - 2 - FLOOR2) * OLD_VS);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.5625,
  depthM: 7.4375,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.2813,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_portcullis_carriage_gate',
      planeCoordM: 3.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.5625,
      flushFace: false,
      cornerType: 'octagonal_barbican_turret',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'inner_courtyard_gatehouse_arch',
      planeCoordM: -3.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.5625,
      flushFace: false,
      cornerType: 'octagonal_barbican_turret',
    }),
    Object.freeze({
      side: 'left',
      kind: 'city_wall_curtain_abutment',
      planeCoordM: -7.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.4375,
      flushFace: false,
      cornerType: 'octagonal_barbican_turret',
    }),
    Object.freeze({
      side: 'right',
      kind: 'city_wall_curtain_abutment',
      planeCoordM: 7.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.4375,
      flushFace: false,
      cornerType: 'octagonal_barbican_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_gatehouse_main_arch',
      portId: 'gatehouse_main_carriage_arch',
      role: 'primary_carriageway_arch_south',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(43 * OLD_VS), // 3.3594m >= 3.2m
      clearHeightM: round4(42 * OLD_VS), // 3.2813m >= 3.2m
      thresholdY: wy(FLOOR1_TOP),
    }),
    Object.freeze({
      socketId: 'socket_west_guardroom_door',
      portId: 'gatehouse_west_guardroom_door',
      role: 'rear_west_guardroom_door',
      at: Object.freeze([wx(74), wy(FLOOR1_TOP), wz(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.25,
      clearHeightM: 2.1875,
      thresholdY: wy(FLOOR1_TOP),
    }),
    Object.freeze({
      socketId: 'socket_east_guardroom_door',
      portId: 'gatehouse_east_guardroom_door',
      role: 'rear_east_guardroom_door',
      at: Object.freeze([wx(142), wy(FLOOR1_TOP), wz(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.25,
      clearHeightM: 2.1875,
      thresholdY: wy(FLOOR1_TOP),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_twin_turret_gatehouse_main',
      minX: -7.2813,
      maxX: 7.2813,
      minZ: -3.7188,
      maxZ: 3.7188,
      baseY: 0.0,
      topY: wy(FLOOR1_TOP),
      profile: 'battered_barbican_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'gatehouse_battered_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'gatehouse_curtain_and_turret_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.25, 11.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'gatehouse_verdigris_turret_cones',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([11.0, 14.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_gate_lantern_sw', kind: 'watch_lantern', at: Object.freeze([wx(MID - 24), wy(28), wz(D_WALL + 4)]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(28) }),
    Object.freeze({ id: 'fix_gate_lantern_se', kind: 'watch_lantern', at: Object.freeze([wx(MID + 24), wy(28), wz(D_WALL + 4)]), normal: Object.freeze([0, 0, 1]), clearanceM: wy(28) }),
    Object.freeze({ id: 'fix_parapet_brazier_w', kind: 'watch_brazier', at: Object.freeze([wx(74), wy(PLATE + 6), wz(D_WALL - 8)]), normal: Object.freeze([0, 1, 0]), clearanceM: wy(PLATE + 6) }),
    Object.freeze({ id: 'fix_parapet_brazier_e', kind: 'watch_brazier', at: Object.freeze([wx(142), wy(PLATE + 6), wz(D_WALL - 8)]), normal: Object.freeze([0, 1, 0]), clearanceM: wy(PLATE + 6) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸城门楼',
  nameEn: 'Twin-Turret Portcullis Gatehouse',
  shortName: 'twin_turret_portcullis_gatehouse',
  packId: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: sc(W), sy: sc(H), sz: sc(D) }),
  grade: sc(GRADE),
  plate: sc(PLATE),
  plan: Object.freeze([sc(A), sc(B), sc(C), sc(D_WALL)]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(14), y: 0, z: wz(30) }),
    max: Object.freeze({ x: wx(202), y: wy(178), z: wz(122) }),
  }),
  lore: '拱卫城垣要道的双八角塔吊闸城门楼，东西双塔底筑收分玄武岩基座并设箭窗与堞口女儿墙，中段一层贯通宽阔石拱车马门洞并辅以双侧守卫值班室，二层绞盘控制厅内置锻铁升降吊闸与卷筒机构，屋顶设木栈巡城步道与值守瞭望亭。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'gatehouse',
    'portcullis',
    'twin_turret',
    'fortification',
    'empty_shell',
    'inlined_canonical',
  ]),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '双塔吊闸城门楼',
  nameEn: 'Twin-Turret Portcullis Gatehouse',
  craftTier: MASTER,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const fluidContainers = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(43 * OLD_VS), // 3.3594m >= 3.2m
    heightM: round4(42 * OLD_VS), // 3.2813m >= 3.2m (arch apex 3.98m)
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层贯通城门拱洞与双侧守卫室',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: wx(MID), z: wz(CZ) }),
      halfExtents: Object.freeze({ x: round4(46 * OLD_VS), z: round4(38 * OLD_VS) }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层吊闸绞盘控制厅与城墙回廊',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: wx(MID), z: wz(CZ) }),
      halfExtents: Object.freeze({ x: round4(46 * OLD_VS), z: round4(38 * OLD_VS) }),
    }),
  ]),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

const SOUTH_Z = wz(D_WALL + 8);
const SOUTH_APP_Z = wz(D_WALL + 18);
const NORTH_Z = wz(C - 8);
const NORTH_APP_Z = wz(C - 18);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_gatehouse_main_arch',
    actionId: 'pass_portcullis_gatehouse',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_west_guardroom_door',
    actionId: 'enter_west_guardroom',
    role: 'door',
    contact: [wx(74), 0, NORTH_Z],
    approach: [wx(74), 0, NORTH_APP_Z],
    exit: [wx(74), 0, NORTH_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_east_guardroom_door',
    actionId: 'enter_east_guardroom',
    role: 'door',
    contact: [wx(142), 0, NORTH_Z],
    approach: [wx(142), 0, NORTH_APP_Z],
    exit: [wx(142), 0, NORTH_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_portcullis_control',
    actionId: 'toggle_gatehouse_portcullis',
    role: 'control',
    contact: [wx(MID - 12), wy(FLOOR2), wz(102)],
    approach: [wx(MID - 12), wy(FLOOR2), wz(92)],
    exit: [wx(MID - 12), wy(FLOOR2), wz(92)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_winch_drum_control',
    actionId: 'crank_portcullis_winch_drum',
    role: 'control',
    contact: [wx(MID + 12), wy(FLOOR2), wz(102)],
    approach: [wx(MID + 12), wy(FLOOR2), wz(92)],
    exit: [wx(MID + 12), wy(FLOOR2), wz(92)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_gatehouse_crest_plaque',
    actionId: 'read_gatehouse_city_crest',
    role: 'text',
    contact: [wx(MID - 24), 0, SOUTH_Z],
    approach: [wx(MID - 24), 0, SOUTH_APP_Z],
    exit: [wx(MID - 24), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
]);

const FURNISHING_META = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  groundOffsetY: 0,
  interactionSockets: INTERACTION_SOCKETS,
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'gatehouse_iron_portcullis',
    label: '城门楼垂直升降锻铁吊闸栅门',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, -1, 0]),
    pivot: Object.freeze([wx(MID), wy(48), wz(112)]),
    amplitude: 3.25,
    speed: 0.65,
  }),
  Object.freeze({
    node: 'portcullis_winch_drum',
    label: '二层吊闸铁链绞盘卷筒',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(64), wz(106)]),
    speed: 0.45,
  }),
]);
export const kineticParts = KINETIC_PARTS;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gatehouse_main_carriage_arch',
      kind: 'door',
      socket: 'socket_gatehouse_main_arch',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_west_guardroom_door',
      kind: 'door',
      socket: 'socket_west_guardroom_door',
      at: Object.freeze([wx(74), wy(FLOOR1_TOP), wz(C)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'gatehouse_east_guardroom_door',
      kind: 'door',
      socket: 'socket_east_guardroom_door',
      at: Object.freeze([wx(142), wy(FLOOR1_TOP), wz(C)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'gatehouse_portcullis_release',
      kind: 'control',
      socket: 'socket_portcullis_control',
      node: 'gatehouse_iron_portcullis',
      at: Object.freeze([wx(MID - 12), wy(FLOOR2 + 12), wz(106)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_winch_drum_crank',
      kind: 'control',
      socket: 'socket_winch_drum_control',
      node: 'portcullis_winch_drum',
      at: Object.freeze([wx(MID + 12), wy(FLOOR2 + 12), wz(106)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_heraldic_crest_text',
      kind: 'text',
      socket: 'socket_gatehouse_crest_plaque',
      at: Object.freeze([wx(MID), wy(68), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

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

function addWatchLantern(g, cx, cy, cz, dirX, dirZ, iron, brass, glow) {
  const bx0 = Math.min(cx, cx - dirX * 3);
  const bx1 = Math.max(cx, cx - dirX * 3);
  const bz0 = Math.min(cz, cz - dirZ * 3);
  const bz1 = Math.max(cz, cz - dirZ * 3);
  g.box(bx0, cy + 4, bz0, bx1, cy + 5, bz1, iron, 'forged_metal');
  g.box(cx - 1, cy + 3, cz - 1, cx + 1, cy + 4, cz + 1, brass, 'brass');
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 2, cz + 1, glow, 'emissive_lamp');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy - 1, cz + 1, iron, 'forged_metal');
}

function buildPortcullisChildMesh(ctx, lodLevel) {
  const name = 'gatehouse_iron_portcullis';
  const realPg = grid(sc(44), sc(16), sc(6), VS);
  const pg = makeScaledGrid(realPg);
  const iron = paint('metal', 0x242a32);
  const spike = paint('metal', 0x525d6b);
  const brass = paint('metal', 0xc89a40);

  // Heavy horizontal forged-iron crossbars
  pg.box(1, 13, 2, 42, 15, 4, iron, 'forged_metal');
  pg.box(1, 7, 2, 42, 9, 4, iron, 'forged_metal');
  pg.box(1, 3, 2, 42, 4, 4, iron, 'forged_metal');
  // Vertical forged-iron spear bars with sharpened lower portcullis teeth & brass boss rivets
  for (let gx = 2; gx <= 40; gx += 4) {
    pg.box(gx, 2, 2, gx + 1, 15, 4, iron, 'forged_metal');
    pg.box(gx, 0, 2, gx + 1, 2, 4, spike, 'forged_metal');
    pg.box(gx, 8, 4, gx + 1, 8, 4, brass, 'brass');
  }

  ctx.inspectGrid?.(realPg, name);
  const subHandle = finish(name, realPg, { lodLevel }, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  // Stowed cleanly at upper arch head (y = 44..60) so teeth show dramatically while 3.28m tunnel stays 100% clear!
  const px = wx(MID);
  const py = wy(45);
  const pz = wz(112);
  for (const buf of buffers) buf.name = name;

  return {
    name,
    buffers,
    children: [],
    position: _makeVec3(px, py, pz),
    quaternion: _makeQuat(0, 0, 0, 1),
    updateMatrix: () => {},
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildWinchDrumChildMesh(ctx, lodLevel) {
  const name = 'portcullis_winch_drum';
  const realWg = grid(sc(26), sc(12), sc(12), VS);
  const wg = makeScaledGrid(realWg);
  const oak = paint('timber', 0x5c3e26);
  const iron = paint('metal', 0x2a3038);
  const brass = paint('metal', 0xc99c42);

  wg.box(4, 3, 3, 22, 9, 9, oak, 'timber');
  wg.box(1, 5, 5, 25, 7, 7, iron, 'forged_metal');
  wg.box(3, 1, 1, 5, 11, 11, iron, 'forged_metal');
  wg.box(21, 1, 1, 23, 11, 11, iron, 'forged_metal');
  wg.box(23, 4, 2, 25, 8, 10, brass, 'brass');

  ctx.inspectGrid?.(realWg, name);
  const subHandle = finish(name, realWg, { lodLevel }, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const px = wx(MID);
  const py = wy(FLOOR2 + 6);
  const pz = wz(106);
  for (const buf of buffers) buf.name = name;

  return {
    name,
    buffers,
    children: [],
    position: _makeVec3(px, py, pz),
    quaternion: _makeQuat(0, 0, 0, 1),
    updateMatrix: () => {},
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function stampOctagonalTurret(g, tcx, tcz, mat) {
  const octDist = (dx, dz) => Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));

  // Battered dark basalt plinth (y=0..16, R=26..24), ashlar shaft (y=16..126, R=23),
  // machicolation corbel flare (y=126..140, R=25)
  for (let y = 0; y < 142; y += 2) {
    let outerR = 23;
    if (y < 8) outerR = 26;
    else if (y < 16) outerR = 24;
    else if (y >= 128) outerR = 25;
    const innerR = outerR - 5;
    const isFloorSlab = y === 0 || y === FLOOR2 - 2 || y === PLATE - 2 || y === 128;
    const isBelt = y === 16 || y === FLOOR2 || y === PLATE || y === 126;
    const col = y < 16 ? mat.plinthStone : isBelt ? mat.trimStone : mat.wallStoneTurret;
    const mKey = y < 16 ? 'stone' : 'ashlar';

    for (let dz = -outerR; dz <= outerR; dz += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = octDist(dx, dz);
        if (d > outerR) continue;
        if (isFloorSlab) {
          g.box(tcx + dx, y, tcz + dz, tcx + dx + 1, y + 2, tcz + dz + 1, d > innerR ? col : mat.floorStone, d > innerR ? mKey : 'stone');
        } else if (d > innerR) {
          if (y >= 134 && (Math.abs(dx) % 8 < 3 || Math.abs(dz) % 8 < 3)) continue;
          g.box(tcx + dx, y, tcz + dz, tcx + dx + 1, y + 2, tcz + dz + 1, col, mKey);
        }
      }
    }
  }

  // Machicolation corbel brackets ringing each turret below the flare (y = 122..126)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const cx = tcx + Math.round(Math.cos(ang) * 24);
    const cz = tcz + Math.round(Math.sin(ang) * 24);
    g.box(cx - 1, 122, cz - 1, cx + 1, 126, cz + 1, mat.plinthStone, 'stone');
  }

  // Carve cardinal arrow-slit embrasures on Story 1 (y=22..38) & Story 2 (y=70..88) with warm slit depth
  for (const y0 of [22, 70]) {
    g.clearBox(tcx - 1, y0, tcz + 16, tcx + 1, y0 + 16, tcz + 26);
    g.clearBox(tcx - 1, y0, tcz - 26, tcx + 1, y0 + 16, tcz - 16);
    g.clearBox(tcx - 26, y0, tcz - 1, tcx - 16, y0 + 16, tcz + 1);
    g.clearBox(tcx + 16, y0, tcz - 1, tcx + 26, y0 + 16, tcz + 1);
    // Subtle warm guard-lantern glow inside upper arrow slits
    if (y0 === 70) {
      g.box(tcx - 1, y0 + 4, tcz + 17, tcx + 1, y0 + 10, tcz + 17, mat.winGlowAmber, 'emissive_lamp');
      g.box(tcx - 1, y0 + 4, tcz - 17, tcx + 1, y0 + 10, tcz - 17, mat.winGlowAmber, 'emissive_lamp');
    }
  }

  // Fine-stepped conical octagonal verdigris-copper turret roof (y=142..172) + brass collar & finial spire
  for (let dy = 0; dy <= 28; dy += 1) {
    const r = Math.max(2, Math.round(24 * (1 - dy / 30)));
    const isBand = dy === 0 || dy === 14;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = octDist(dx, dz);
        if (d <= r && (dy === 0 || d >= Math.max(0, r - 2))) {
          g.box(tcx + dx, 142 + dy, tcz + dz, tcx + dx + 1, 143 + dy, tcz + dz + 1, isBand ? mat.brassAccent : mat.copperRoof, isBand ? 'brass' : 'tile');
        }
      }
    }
  }
  // Small hooded turret lookout dormer facing South (+Z)
  g.box(tcx - 4, 146, tcz + 16, tcx + 4, 154, tcz + 22, mat.plinthStone, 'stone');
  g.clearBox(tcx - 2, 147, tcz + 17, tcx + 2, 152, tcz + 23);
  g.box(tcx - 2, 148, tcz + 18, tcx + 2, 151, tcz + 18, mat.winGlowAmber, 'emissive_lamp');
  g.box(tcx - 5, 153, tcz + 15, tcx + 5, 155, tcz + 23, mat.copperRoof, 'tile');

  g.box(tcx - 2, 170, tcz - 2, tcx + 2, 174, tcz + 2, mat.brassAccent, 'brass');
  g.box(tcx, 174, tcz, tcx + 1, 178, tcz + 1, mat.brassAccent, 'brass');
}

function _buildRoomKitBase(idOrThree = entryId, ctx = {}) {
  if (idOrThree && typeof idOrThree === 'object' && !Array.isArray(idOrThree) && (typeof idOrThree.inspectGrid === 'function' || 'lodLevel' in idOrThree || 'layout' in idOrThree || 'lod' in idOrThree || Object.keys(idOrThree).length === 0)) {
    ctx = idOrThree;
    idOrThree = entryId;
  }
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;

  const realG = grid(sc(W), sc(H), sc(D), VS);
  const g = makeScaledGrid(realG);

  // Clean orthogonal macro-course semantic materials (ZERO diagonal striping, 0 matte_voxel, ~285k-305k LOD0)
  const mat = {
    plinthStone: isHighDetail ? paint('ashlar', 0x545b64, { courseH: 6, blockW: 14, mortar: true, variance: 0.06 }) : 0x545b64,
    wallStoneXY: isHighDetail ? paint('ashlar', 0x9198a3, { plane: 'xy', courseH: 6, blockW: 14, mortar: true, variance: 0.065 }) : 0x9198a3,
    wallStoneZY: isHighDetail ? paint('ashlar', 0x9198a3, { plane: 'zy', courseH: 6, blockW: 14, mortar: true, variance: 0.065 }) : 0x9198a3,
    wallStoneTurret: isHighDetail ? paint('ashlar', 0x8c939e, { courseH: 6, blockW: 14, mortar: true, variance: 0.065 }) : 0x8c939e,
    wallInterior: 0x828892,
    trimStone: isHighDetail ? paint('ashlar', 0xb6bcc4, { courseH: 7, blockW: 16, mortar: false, variance: 0.045 }) : 0xb6bcc4,
    floorStone: isHighDetail ? paint('ashlar', 0x767c85, { plane: 'xz', blockW: 12, blockD: 12, mortar: true, variance: 0.06 }) : 0x767c85,
    roadCobble: isHighDetail ? paint('ashlar', 0x62676f, { plane: 'xz', blockW: 8, blockD: 10, mortar: true, variance: 0.07 }) : 0x62676f,
    oakTimber: isHighDetail ? paint('timber', 0x66462b, { plankW: 6, plankLen: 24, variance: 0.06 }) : 0x66462b,
    timberDark: isHighDetail ? paint('timber', 0x452d1a, { plankW: 6, plankLen: 24, variance: 0.05 }) : 0x452d1a,
    forgedIron: isHighDetail ? paint('metal', 0x242a32) : 0x242a32,
    copperRoof: isHighDetail ? paint('tile', 0x3b7360, { courseH: 6, blockW: 14, mortar: false, variance: 0.065 }) : 0x3b7360,
    slateRoof: isHighDetail ? paint('tile', 0x303b48, { courseH: 6, blockW: 14, mortar: false, variance: 0.055 }) : 0x303b48,
    brassAccent: isHighDetail ? paint('metal', 0xcfa044) : 0xcfa044,
    lampGlow: shadeColorHex(0xffe08a, 1.0),
    winGlowAmber: shadeColorHex(0xe8a445, 1.0),
  };

  const glassSpecs = [];

  // 1. Central Gatehouse Keep ground slab & FULLY ENCLOSED 4-SIDED CURTAIN WALLS (fixes side wall gaps!)
  g.box(54, 0, C - 2, 162, FLOOR1_TOP, D_WALL + 2, mat.plinthStone, 'stone');
  g.box(58, 1, C + 2, 158, FLOOR1_TOP, D_WALL - 2, mat.floorStone, 'stone');
  // Cobbled carriageway paving strip running cleanly through the central tunnel
  g.box(MID - 21, 1, C - 2, MID + 21, FLOOR1_TOP, D_WALL + 2, mat.roadCobble, 'stone');

  const wallT = 5;
  // South & North gatehouse curtain walls (with orthogonal exterior ashlar skins)
  g.box(54, 0, D_WALL - wallT, 162, PLATE, D_WALL, mat.wallInterior, 'ashlar');
  g.box(54, 0, D_WALL - 1, 162, PLATE, D_WALL, mat.wallStoneXY, 'ashlar');
  g.box(54, 0, C, 162, PLATE, C + wallT, mat.wallInterior, 'ashlar');
  g.box(54, 0, C, 162, PLATE, C + 1, mat.wallStoneXY, 'ashlar');
  // SOLID West & East flank curtain walls seamlessly enclosing the gatehouse between South/North walls & turrets!
  g.box(54, 0, C, 59, PLATE, D_WALL, mat.wallStoneZY, 'ashlar');
  g.box(157, 0, C, 162, PLATE, D_WALL, mat.wallStoneZY, 'ashlar');
  // Battered dark plinth base wrapping South, North, West, East curtain faces
  g.box(54, 0, D_WALL - 1, 162, 12, D_WALL + 1, mat.plinthStone, 'stone');
  g.box(54, 0, C - 1, 162, 12, C + 1, mat.plinthStone, 'stone');
  g.box(53, 0, C, 55, 12, D_WALL, mat.plinthStone, 'stone');
  g.box(161, 0, C, 163, 12, D_WALL, mat.plinthStone, 'stone');

  // Inner guardroom partition walls flanking the wider 3.36m central carriage tunnel (x = 81..85 and x = 131..135)
  g.box(81, FLOOR1_TOP, C + wallT, 85, FLOOR2, D_WALL - wallT, mat.wallInterior, 'ashlar');
  g.box(131, FLOOR1_TOP, C + wallT, 135, FLOOR2, D_WALL - wallT, mat.wallInterior, 'ashlar');

  // Story 2 Winch Control Hall floor slab & Flagstone Paved Roof Watch Deck
  g.box(58, FLOOR2 - 2, C + wallT, 158, FLOOR2, D_WALL - wallT, mat.oakTimber, 'timber');
  g.box(56, PLATE - 2, C, 160, PLATE, D_WALL, mat.floorStone, 'stone');

  // 2. Twin Flanking Octagonal Barbican Turrets (grounded flush on Y = 0)
  stampOctagonalTurret(g, 42, CZ, mat);
  stampOctagonalTurret(g, 174, CZ, mat);

  // 3. Machicolation Corbels, Crenellated Battlements & TIMBER PARAPET WALKWAYS (ALLURES)
  g.box(54, PLATE - 2, D_WALL - 2, 162, PLATE + 3, D_WALL + 3, mat.trimStone, 'ashlar');
  g.box(54, PLATE - 2, C - 3, 162, PLATE + 3, C + 2, mat.trimStone, 'ashlar');
  g.box(53, PLATE - 2, C, 59, PLATE + 3, D_WALL, mat.trimStone, 'ashlar');
  g.box(157, PLATE - 2, C, 163, PLATE + 3, D_WALL, mat.trimStone, 'ashlar');
  // Crenellated merlons along South, North, West & East parapets
  for (let mx = 62; mx <= 152; mx += 10) {
    g.box(mx, PLATE + 3, D_WALL, mx + 6, PLATE + 12, D_WALL + 3, mat.wallStoneXY, 'ashlar');
    g.box(mx, PLATE + 12, D_WALL, mx + 6, PLATE + 13, D_WALL + 3, mat.trimStone, 'ashlar');
    g.box(mx, PLATE + 3, C - 3, mx + 6, PLATE + 12, C, mat.wallStoneXY, 'ashlar');
    g.box(mx, PLATE + 12, C - 3, mx + 6, PLATE + 13, C, mat.trimStone, 'ashlar');
  }
  for (let mz = C + 4; mz <= D_WALL - 8; mz += 12) {
    g.box(54, PLATE + 3, mz, 57, PLATE + 11, mz + 6, mat.wallStoneZY, 'ashlar');
    g.box(159, PLATE + 3, mz, 162, PLATE + 11, mz + 6, mat.wallStoneZY, 'ashlar');
  }
  // Machicolation stone corbel teeth under both South & North parapet overhangs
  for (let cx = 62; cx <= 154; cx += 8) {
    g.box(cx, PLATE - 6, D_WALL, cx + 3, PLATE - 2, D_WALL + 2, mat.plinthStone, 'stone');
    g.box(cx, PLATE - 6, C - 2, cx + 3, PLATE - 2, C, mat.plinthStone, 'stone');
  }

  // Elevated Timber Parapet Walkways (Allures) along South & North battlements + Stairhead Watch Shelter
  // (Transforms the flat roof deck into a believable medieval military rampart!)
  g.box(62, PLATE + 1, D_WALL - 14, 154, PLATE + 3, D_WALL - 2, mat.oakTimber, 'timber');
  g.box(62, PLATE + 1, C + 2, 154, PLATE + 3, C + 14, mat.oakTimber, 'timber');
  // Timber walkway transverse joists & inner oak handrail posts
  for (let wxPost = 66; wxPost <= 150; wxPost += 14) {
    g.box(wxPost, PLATE, D_WALL - 15, wxPost + 2, PLATE + 8, D_WALL - 13, mat.timberDark, 'timber');
    g.box(wxPost, PLATE, C + 13, wxPost + 2, PLATE + 8, C + 15, mat.timberDark, 'timber');
  }
  g.box(66, PLATE + 7, D_WALL - 15, 152, PLATE + 8, D_WALL - 14, mat.oakTimber, 'timber');
  g.box(66, PLATE + 7, C + 14, 152, PLATE + 8, C + 15, mat.oakTimber, 'timber');

  // Roofed Timber-and-Slate Stairhead Watch Shelter over East Roof Hatch (x=130..150, z=C+16..C+36)
  g.box(130, PLATE, C + 16, 150, PLATE + 18, C + 36, mat.timberDark, 'timber');
  g.clearBox(133, PLATE + 1, C + 19, 147, PLATE + 16, C + 33);
  g.clearBox(129, PLATE + 1, C + 22, 134, PLATE + 14, C + 30); // Open watchman entry facing West
  for (let rdy = 0; rdy <= 8; rdy += 1) {
    g.box(128 + rdy, PLATE + 18 + rdy, C + 14, 152 - rdy, PLATE + 19 + rdy, C + 38, mat.slateRoof, 'tile');
  }
  g.box(139, PLATE + 27, C + 14, 141, PLATE + 28, C + 38, mat.forgedIron, 'forged_metal');

  // Standing Iron Roof Watch-Braziers / Beacon Lanterns on the Rampart Walkways
  for (const [bx, bz] of [[74, D_WALL - 8], [142, D_WALL - 8], [74, C + 8], [118, C + 8]]) {
    g.box(bx - 1, PLATE + 3, bz - 1, bx + 1, PLATE + 7, bz + 1, mat.forgedIron, 'forged_metal');
    g.box(bx - 2, PLATE + 7, bz - 2, bx + 2, PLATE + 8, bz + 2, mat.forgedIron, 'forged_metal');
    g.box(bx - 1, PLATE + 8, bz - 1, bx + 1, PLATE + 10, bz + 1, mat.lampGlow, 'emissive_lamp');
  }

  // 4. Story 2 Glazed Watch Windows on South & North Curtain Facades (warm recessed glow + 0% occlusion!)
  for (const [wallZ, inwardSign] of [
    [D_WALL, -1],
    [C, 1],
  ]) {
    for (const wxCenter of [74, 142]) {
      const z0 = Math.min(wallZ - inwardSign * 1, wallZ + inwardSign * 6);
      const z1 = Math.max(wallZ - inwardSign * 1, wallZ + inwardSign * 6);
      g.clearBox(wxCenter - 6, FLOOR2 + 12, z0, wxCenter + 6, FLOOR2 + 30, z1);
      g.box(wxCenter - 8, FLOOR2 + 10, wallZ - 1, wxCenter + 8, FLOOR2 + 12, wallZ + 1, mat.trimStone, 'ashlar');
      g.box(wxCenter - 7, FLOOR2 + 30, wallZ - 1, wxCenter + 7, FLOOR2 + 32, wallZ + 1, mat.trimStone, 'ashlar');
      // Warm candlelit watchroom glow deeply recessed behind glass
      g.box(wxCenter - 5, FLOOR2 + 13, wallZ + inwardSign * 4, wxCenter + 5, FLOOR2 + 29, wallZ + inwardSign * 4, mat.winGlowAmber, 'emissive_lamp');
      // Exterior forged-iron cruciform mullion bar in front of glass
      g.box(wxCenter, FLOOR2 + 12, wallZ, wxCenter, FLOOR2 + 30, wallZ, mat.forgedIron, 'forged_metal');
      g.box(wxCenter - 6, FLOOR2 + 21, wallZ, wxCenter + 6, FLOOR2 + 21, wallZ, mat.forgedIron, 'forged_metal');
      glassSpecs.push({
        position: [wx(wxCenter + 0.5), wy(FLOOR2 + 21), wz(wallZ + inwardSign * 2 + 0.5)],
        size: [round4(11 * OLD_VS), round4(16 * OLD_VS)],
        rotation: [0, 0, 0],
        tint: 0xc4d8e4,
      });
    }
  }

  // Heraldic city-crest bronze-and-stone gate plaque above south carriage arch
  g.box(MID - 10, 62, D_WALL, MID + 10, 74, D_WALL + 2, mat.plinthStone, 'stone');
  g.box(MID - 7, 64, D_WALL + 1, MID + 7, 72, D_WALL + 3, mat.brassAccent, 'brass');
  g.box(MID - 2, 66, D_WALL + 3, MID + 2, 70, D_WALL + 3, mat.forgedIron, 'forged_metal');

  // 5. Rear Courtyard Rampart Staircase from Story 1 to Story 2 (east inner corner)
  for (let s = 0; s < 28; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 58 - s * 2;
    g.box(137, sy, sz, 151, sy + 2, sz + 3, mat.plinthStone, 'stone');
  }
  g.clearBox(136, FLOOR2 - 2, C + 6, 152, FLOOR2 + 18, C + 32);

  // 6. CRITICAL: WIDE UNOBSTRUCTED CARRIAGEWAY TUNNEL (>= 3.35m wide x >= 3.28m rect height, 3.98m arch apex!)
  g.clearBox(MID - 21, FLOOR1_TOP, C - 10, MID + 21, 44, D_WALL + 10);
  // Semicircular vaulted barrel-arch crown (y = 44..51)
  for (let dx = -21; dx <= 21; dx += 1) {
    const t = dx / 21;
    const archY = 44 + Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 7);
    g.clearBox(MID + dx, 44, C - 10, MID + dx, archY, D_WALL + 10);
  }
  // Carved stone arch voussoir ring & interior tunnel vault ribs
  for (let dx = -23; dx <= 23; dx += 1) {
    const t = Math.min(1, Math.abs(dx) / 23);
    const outerY = 45 + Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 8);
    g.box(MID + dx, outerY, D_WALL, MID + dx + 1, outerY + 2, D_WALL + 2, mat.plinthStone, 'stone');
    g.box(MID + dx, outerY, C - 2, MID + dx + 1, outerY + 2, C, mat.plinthStone, 'stone');
  }
  // Forged-iron carriage wheel-guard bollards flanking South & North arch jambs (outside clear 3.2m center!)
  for (const bx of [MID - 22, MID + 22]) {
    g.box(bx - 1, FLOOR1_TOP, D_WALL + 1, bx + 1, FLOOR1_TOP + 8, D_WALL + 3, mat.forgedIron, 'forged_metal');
    g.box(bx - 1, FLOOR1_TOP, C - 3, bx + 1, FLOOR1_TOP + 8, C - 1, mat.forgedIron, 'forged_metal');
  }
  // Portcullis drop slot carved into Story 2 floor directly above the carriage tunnel
  g.clearBox(MID - 21, 50, 110, MID + 21, FLOOR2 + 2, 114);

  // Warm bracketed iron watch-lanterns flanking South & North carriage arches and inside carriage vault
  addWatchLantern(g, MID - 26, 26, D_WALL + 4, 0, 1, mat.forgedIron, mat.brassAccent, mat.lampGlow);
  addWatchLantern(g, MID + 26, 26, D_WALL + 4, 0, 1, mat.forgedIron, mat.brassAccent, mat.lampGlow);
  addWatchLantern(g, MID - 26, 26, C - 4, 0, -1, mat.forgedIron, mat.brassAccent, mat.lampGlow);
  addWatchLantern(g, MID + 26, 26, C - 4, 0, -1, mat.forgedIron, mat.brassAccent, mat.lampGlow);
  // Warm interior carriageway ceiling lantern
  g.box(MID - 2, 48, CZ - 2, MID + 2, 50, CZ + 2, mat.lampGlow, 'emissive_lamp');

  // Unobstructed rear courtyard doorways into West & East Guardrooms
  g.clearBox(64, FLOOR1_TOP, C - 6, 79, 30, C + 8);
  g.clearBox(137, FLOOR1_TOP, C - 6, 152, 30, C + 8);
  // Interior doorways connecting West & East Guardrooms to the central carriage arch & turrets
  g.clearBox(80, FLOOR1_TOP, 70, 86, 30, 86);
  g.clearBox(130, FLOOR1_TOP, 70, 136, 30, 86);
  g.clearBox(53, FLOOR1_TOP, 70, 68, 30, 84);
  g.clearBox(148, FLOOR1_TOP, 70, 163, 30, 84);
  g.clearBox(53, FLOOR2, 70, 68, FLOOR2 + 28, 84);
  g.clearBox(148, FLOOR2, 70, 163, FLOOR2 + 28, 84);

  // Track B ArchitecturalRelief carved arch rings & flanking stepped piers via semanticWallFrame
  const wfSouth = semanticWallFrame(realG, 'front', sc(D_WALL) + 1, 'ashlar');
  const wfNorth = semanticWallFrame(realG, 'rear', sc(C), 'ashlar');
  for (const wf of [wfSouth, wfNorth]) {
    archRing(wf, {
      center: sc(MID),
      spring: sc(44),
      radius: sc(21),
      thickness: 6,
      depth: 5,
      stone: mat.plinthStone,
      joint: mat.forgedIron,
      key: mat.brassAccent,
    });
    for (const px of [MID - 27, MID + 27]) {
      steppedPier(wf, {
        center: sc(px),
        base: 0,
        spring: sc(PLATE) - 4,
        half: 4,
        stone: mat.plinthStone,
        trim: mat.trimStone,
      });
    }
  }

  // 7. Four forged-iron defense banner crossbars anchored FLUSH onto flat turret front faces & curtain piers
  // (Eliminates overhanging banners sticking past octagonal bevel corners!)
  const bannerAnchors = [
    { x: 42, y: 96, z: CZ + 24, tint: 0x8f2822, w: 0.95, h: 2.3 },
    { x: MID - 27, y: 92, z: D_WALL + 4, tint: 0x29466b, w: 0.85, h: 2.1 },
    { x: MID + 27, y: 92, z: D_WALL + 4, tint: 0x29466b, w: 0.85, h: 2.1 },
    { x: 174, y: 96, z: CZ + 24, tint: 0x8f2822, w: 0.95, h: 2.3 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 5, b.y, b.z - 3, b.x + 5, b.y + 1, b.z + 1, mat.forgedIron, 'forged_metal');
  }

  ctx.inspectGrid?.(realG, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(s.position),
        size: Object.freeze(s.size),
        rotation: Object.freeze(s.rotation),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b, idx) =>
      Object.freeze({
        id: `gatehouse_banner_${idx + 1}`,
        position: Object.freeze([wx(b.x), +(wy(b.y) - b.h * 0.5).toFixed(4), wz(b.z + 1)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
      })
    )
  );

  const handle = finish(buildId, realG, { ...ctx, lodLevel }, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta: FURNISHING_META,
    atomicSpec,
    frontageSpec,
    fluidContainers,
    glassPanes,
    clothParts,
    kineticParts: KINETIC_PARTS,
  });

  // Ground root mesh buffers strictly to Y = 0
  const dy = alignBuffersToY(handle.object3D?.buffers, 0);
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = round4(handle.bounds.max.y + dy);
  }
  if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
    handle.object3D.bounds.min.y = 0;
    handle.object3D.bounds.max.y = round4(handle.object3D.bounds.max.y + dy);
  }

  // Attach real named movable child meshes for portcullis grate and winch drum
  const portcullisChild = buildPortcullisChildMesh(ctx, lodLevel);
  const winchDrumChild = buildWinchDrumChildMesh(ctx, lodLevel);

  handle.object3D.children = [portcullisChild, winchDrumChild];
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((child) => child.name === name) ?? null;

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = FURNISHING_META;
  handle.atomicSpec = atomicSpec;
  handle.frontageSpec = frontageSpec;
  handle.fluidContainers = fluidContainers;
  handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = KINETIC_PARTS;

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'partial';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.625,14,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.489,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.992,0,0],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.992,3.7333,0],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.489,0,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.489,3.7333,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":0,"ceiling":3.5533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":3.2405,"z":-1.2865,"hx":2.972,"hz":1.4885,"floorY":0,"ceiling":3.5533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":3.2405,"z":1.5085,"hx":2.972,"hz":1.2665,"floorY":0,"ceiling":3.5533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":3.2405,"z":0,"hx":2.972,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":3.2405,"z":0,"hx":2.972,"hz":2.775,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.0597,0,-1.2865],[1.4573,0,-1.2865]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[3.2405,0,-0.3934],[3.2405,0,0.7486]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.0597,3.7333,0],[1.4573,3.7333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.0597,7.4666,0],[1.4573,7.4666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.992,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[3.2405,0,-1.2865]},{"id":"target_f0_armory_store","kind":"room","at":[3.2405,0,1.5085]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.992,3.7333,0]},{"id":"target_f1_captain_office","kind":"room","at":[3.2405,3.7333,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-2.992,7.4666,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[3.2405,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":0,"ceiling":3.5533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.7435,"z":-1.5085,"hx":3.469,"hz":1.2665,"floorY":0,"ceiling":3.5533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.7435,"z":1.2865,"hx":3.469,"hz":1.4885,"floorY":0,"ceiling":3.5533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.7435,"z":0,"hx":3.469,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":2.7435,"z":0,"hx":3.469,"hz":2.775,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.8549,0,-1.5085],[0.6621,0,-1.5085]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.7435,0,-0.7486],[2.7435,0,0.3934]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.8549,3.7333,0],[0.6621,3.7333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.8549,7.4666,0],[0.6621,7.4666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.489,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.7435,0,-1.5085]},{"id":"target_f0_armory_store","kind":"room","at":[2.7435,0,1.2865]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.489,3.7333,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.7435,3.7333,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-3.489,7.4666,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[2.7435,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _wrappedArgs = args.slice();
  if (_origInspect && ctxIdx >= 0) {
    _wrappedArgs[ctxIdx] = {
      ...ctx,
      inspectGrid: (g, k = 'root') => {
        if (k === 'root' && g) _rootGrids.push(g);
        else _origInspect(g, k);
      },
    };
  }
  const handle = _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.width || 0) * (best.dimY || best.sy || best.height || 0) * (best.dimZ || best.sz || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.width || 0) * (cand.dimY || cand.sy || cand.height || 0) * (cand.dimZ || cand.sz || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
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
    handle.frontageSpec = frontageSpec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}
export const buildVisual = build;

// --- Unified interactionSockets & furnishingMeta (preserves all v1 sockets + gatehouse atomicSpec sockets) ---
const LEGACY_V1_SOCKETS = Object.freeze([
  {"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.9672},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":3.1416}},
  {"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":3.1416},"contactLocal":{"position":{"x":-1.534,"y":0,"z":-0.7676},"yaw":3.1416},"exitLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":6.2832}},
  {"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":3.1416},"contactLocal":{"position":{"x":1.534,"y":0,"z":-0.9211},"yaw":3.1416},"exitLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":6.2832}},
  {"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},
]);

export const interactionSockets = Object.freeze([
  ...INTERACTION_SOCKETS,
  ...LEGACY_V1_SOCKETS,
]);

export const furnishingMeta = Object.freeze({
  ...FURNISHING_META,
  interactionSockets,
});
