/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_seafront_grand_tavern.js
 * Unified Single Gold Version — Seafront Grand Tavern (`c9_fpt_seafront_grand_tavern`).
 *
 * Deep-Polish Architectural Craft (`0.0625m` micro-voxel resolution, `groundOffsetY === 0`):
 * - Orthogonal face-tangent painted coastal reef-stone plinth & 1F ashlar (`plane: 'xy'|'zy'|'xz'`),
 *   undulating harbor tide-moss along the base, corner quoins, warm maritime lime-plaster 2F/3F
 *   half-timbering with diagonal X-bracing, moisture-proof reef-stone colonnade piers supporting
 *   cantilevered 2F/3F timber sea-view galleries with lattice balustrades, hollow red-brick side
 *   fireplace chimney with forged-iron rain hood, red terracotta hip-and-gable roof with 6 tiled
 *   dormers, warm interior & gallery harbor lanterns, 32 non-occluded recessed arched windows,
 *   and 6 cloth pieces (2 sloped seafront awnings + 4 masonry-backed flank/rear heraldic tavern
 *   banners with 3-pin brass bracket collars: `6/6` kept, `0` floating cloth).
 * - Four separable kinetic submeshes built in compact `VoxelCraftGrid`s using canonical semantic
 *   material keys (`0` `matte_voxel`, `0` node-name material keys):
 *   1. `grand_tavern_swing_sign` (`oscillate` wrought-iron, seasoned oak & brass-goblet signboard)
 *   2. `grand_tavern_weathervane` (`rotate` continuously atop ridge cupola, no `amplitude`)
 *   3. `grand_tavern_front_door_left` (`actuator` ship-oak & brass-strapped door folded clear)
 *   4. `grand_tavern_front_door_right` (`actuator` matching right door folded clear)
 * - Preserves full union `[...PRIMARY_TAVERN_SOCKETS, ...LEGACY_V1_SOCKETS]`, strict 3-key
 *   `atomicSpec`, `storageProfile` (`slots: 16`), `roomKit`, and pure-data 10-field `frontageSpec`
 *   across all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_seafront_grand_tavern';
export const entryId = id;

const VS = 0.0625;
const W = 216;
const H = 192;
const D = 180;
const CX = W * 0.5; // 108
const CZ = D * 0.5; // 90

const A = 28;
const B = 188;
const C = 28;
const D_WALL = 124;
const MID = Math.floor((A + B) / 2); // 108

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2 = 44;
const FLOOR3 = 84;
const PLATE = 124;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS);
const STORY2_H = round4((FLOOR3 - 2 - FLOOR2) * VS);
const STORY3_H = round4((PLATE - 2 - FLOOR3) * VS);
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 10) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

const FRONT_PORTAL_LEFT_X = MID - 22;
const FRONT_PORTAL_RIGHT_X = MID + 22;

// Canonical semantic material keys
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

const SIGN_NODE = 'grand_tavern_swing_sign';
const VANE_NODE = 'grand_tavern_weathervane';
const DOOR_L_NODE = 'grand_tavern_front_door_left';
const DOOR_R_NODE = 'grand_tavern_front_door_right';

const SIGN_BRACKET_X = B - 16; // 172
const SIGN_PIVOT_Y = FLOOR2 + 24; // 68
const SIGN_PIVOT_Z = D_WALL + 20; // 144

const VANE_X = MID; // 108
const VANE_Y = PLATE + 45; // 169
const VANE_Z = Math.floor((C + D_WALL) * 0.5); // 76

const TERRACE_EDGE_Z = wz(152);
const TERRACE_APP_Z = wz(162);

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
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: Object.freeze([wy(FLOOR1_TOP), wy(FLOOR2), wy(FLOOR3)]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(FRONT_PORTAL_LEFT_X),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(23 * VS),
    heightM: round4(32 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层海港柱廊大堂',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层海景挑廊雅厅',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '三层船长观海露台阁',
      floorId: 2,
      floorY: wy(FLOOR3),
      ceiling: STORY3_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
  ]),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({ sid, actionId, role, actorAnchor = 'feet', contact, approach, exit, yawRad = 0 }) {
  return Object.freeze({
    id: sid,
    kind: role,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

const PRIMARY_TAVERN_SOCKETS = Object.freeze([
  makeSocket({
    sid: 'socket_tavern_seafront_portal',
    actionId: 'enter_seafront_grand_tavern',
    role: 'door',
    contact: [wx(FRONT_PORTAL_LEFT_X), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(FRONT_PORTAL_LEFT_X), 0, TERRACE_APP_Z],
    exit: [wx(FRONT_PORTAL_LEFT_X), 0, TERRACE_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    sid: 'socket_tavern_sign_control',
    actionId: 'toggle_tavern_swing_sign',
    role: 'control',
    contact: [wx(SIGN_BRACKET_X), wy(FLOOR2), wz(D_WALL + 10)],
    approach: [wx(SIGN_BRACKET_X - 4), wy(FLOOR2), wz(D_WALL + 10)],
    exit: [wx(SIGN_BRACKET_X - 4), wy(FLOOR2), wz(D_WALL + 10)],
    yawRad: Math.PI * 0.5,
  }),
  makeSocket({
    sid: 'socket_tavern_vane_control',
    actionId: 'inspect_tavern_weathervane',
    role: 'control',
    contact: [wx(MID), wy(FLOOR3), wz(D_WALL + 10)],
    approach: [wx(MID), wy(FLOOR3), wz(D_WALL + 6)],
    exit: [wx(MID), wy(FLOOR3), wz(D_WALL + 6)],
    yawRad: 0,
  }),
  makeSocket({
    sid: 'socket_tavern_signboard_plaque',
    actionId: 'read_tavern_menu_plaque',
    role: 'text',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    approach: [wx(MID), wy(FLOOR1_TOP), TERRACE_EDGE_Z],
    exit: [wx(MID), wy(FLOOR1_TOP), TERRACE_EDGE_Z],
    yawRad: Math.PI,
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4141 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5141 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4141 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3699, y: 0, z: -0.0996 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3699, y: 0, z: -0.8496 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3699, y: 0, z: -0.0996 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: 1.2598 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: 0.5098 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: 1.2598 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: -0.3195 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: -1.0195 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3699, y: 0, z: -0.3195 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([
  ...PRIMARY_TAVERN_SOCKETS,
  ...LEGACY_V1_SOCKETS,
]);

export const furnishingMeta = Object.freeze({
  entryId,
  buildingRole: 'seafront_grand_tavern',
  storageProfile: Object.freeze({
    kind: 'tavern_cellar_chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_tavern_main_door', kind: 'door', socket: 'socket_tavern_seafront_portal', at: Object.freeze([wx(FRONT_PORTAL_LEFT_X), wy(FLOOR1_TOP), wz(D_WALL)]), rotation: Object.freeze([0, 1, 0, 0]) }),
    Object.freeze({ id: 'port_tavern_swing_sign', kind: 'control', socket: 'socket_tavern_sign_control', node: SIGN_NODE, at: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'port_tavern_weathervane', kind: 'control', socket: 'socket_tavern_vane_control', node: VANE_NODE, at: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'port_tavern_signboard_text', kind: 'text', socket: 'socket_tavern_signboard_plaque', at: Object.freeze([wx(MID), wy(FLOOR1_TOP + 16), wz(D_WALL + 2)]), rotation: Object.freeze([0, 1, 0, 0]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3699, 0, -1.0195]), accepts: Object.freeze(['goods', 'provisions', 'ale']), slots: 16 }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]),
    amplitude: 0.26,
    speed: 0.85,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
    speed: 0.6,
  }),
  Object.freeze({
    node: DOOR_L_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(MID - 7), wy(FLOOR1_TOP + 1), wz(D_WALL - 6)]),
    amplitude: 1.25,
  }),
  Object.freeze({
    node: DOOR_R_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(MID + 7), wy(FLOOR1_TOP + 1), wz(D_WALL - 6)]),
    amplitude: -1.25,
  }),
]);

export const fluidContainers = Object.freeze([]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.875,
  depthM: 9.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'seafront_colonnade_primary',
      planeCoordM: 4.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'timber_gallery_overhang',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'harbor_alley_service',
      planeCoordM: -4.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.875,
      flushFace: false,
      cornerType: 'buttressed_masonry_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -5.4375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'buttressed_half_timber_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 5.4375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'brick_hearth_chimney_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_tavern_seafront_portal',
      portId: 'port_tavern_main_door',
      role: 'primary_seafront_arcade_portal',
      at: Object.freeze([wx(FRONT_PORTAL_LEFT_X), wy(FLOOR1_TOP), wz(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: round4(23 * VS),
      clearHeightM: round4(32 * VS),
      thresholdY: wy(FLOOR1_TOP),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_seafront_grand_tavern',
      minX: -5.4375,
      maxX: 5.4375,
      minZ: -4.5313,
      maxZ: 4.5313,
      baseY: 0,
      topY: wy(FLOOR1_TOP),
      profile: 'moisture_proof_reef_stone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'reef_stone_ground_story',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.125, 2.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_upper_stories',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_warm_plaster_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([2.75, 7.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_tavern_swing_sign', kind: 'sign', at: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]) }),
    Object.freeze({ id: 'fix_tavern_weathervane', kind: 'vane', at: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]) }),
    Object.freeze({ id: 'fix_tavern_lantern_mid', kind: 'lantern', at: Object.freeze([0, wy(FLOOR2 - 7), wz(D_WALL + 17)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海滨大酒馆',
  nameEn: 'Seafront Grand Tavern',
  shortName: 'seafront_grand_tavern',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(22), y: 0, z: wz(14) }),
    max: Object.freeze({ x: wx(196), y: wy(184), z: wz(160) }),
  }),
  lore: '面朝自由港南湾帆影的三层石木海滨大酒馆，底层筑防潮礁石柱廊与双开阔石拱正门，二三层挑出木构花格观海长廊，东侧立贯通空心红砖壁炉高烟囱，覆红瓦歇山坡顶与海风遮阳布棚，临海悬挑锻铁酒杯大招牌与屋脊航海风标可随风摆动。',
  tags: Object.freeze(['building', 'civic', 'landmark', 'freeport', 'tavern', 'seafront', 'inn', 'empty_shell', 'inlined_canonical']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  voxelSizeMeters: VS,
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
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat);
  };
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
  if (Math.abs(dy) < 1e-6) return 0;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += dy;
    }
  }
  return dy;
}

function addHarborLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, MAT_IRON);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron, MAT_IRON);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, MAT_LAMP);
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, MAT_BRASS);
}

function addSteppedButtress(g, face, wallCoord, centerAlong, y0, y1, halfW, depth, mat) {
  const midY = Math.floor(y0 + (y1 - y0) * 0.52);
  if (face === 'rear' || face === 'front') {
    const out = face === 'front' ? 1 : -1;
    const zBase0 = Math.min(wallCoord, wallCoord + out * depth);
    const zBase1 = Math.max(wallCoord, wallCoord + out * depth);
    const zTop0 = Math.min(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    const zTop1 = Math.max(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    g.box(centerAlong - halfW, y0, zBase0, centerAlong + halfW, midY, zBase1, mat.stoneDark, MAT_ASHLAR);
    g.box(centerAlong - halfW - 1, midY, zBase0, centerAlong + halfW + 1, midY + 1, zBase1, mat.trim, MAT_ASHLAR);
    g.box(centerAlong - Math.max(2, halfW - 1), midY + 2, zTop0, centerAlong + Math.max(2, halfW - 1), y1, zTop1, mat.stoneDark, MAT_ASHLAR);
    g.box(centerAlong - Math.max(2, halfW - 1), y1, zTop0, centerAlong + Math.max(2, halfW - 1), y1 + 1, zTop1, mat.trim, MAT_ASHLAR);
  } else {
    const out = face === 'right' ? 1 : -1;
    const xBase0 = Math.min(wallCoord, wallCoord + out * depth);
    const xBase1 = Math.max(wallCoord, wallCoord + out * depth);
    const xTop0 = Math.min(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    const xTop1 = Math.max(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    g.box(xBase0, y0, centerAlong - halfW, xBase1, midY, centerAlong + halfW, mat.stoneDark, MAT_ASHLAR);
    g.box(xBase0, midY, centerAlong - halfW - 1, xBase1, midY + 1, centerAlong + halfW + 1, mat.trim, MAT_ASHLAR);
    g.box(xTop0, midY + 2, centerAlong - Math.max(2, halfW - 1), xTop1, y1, centerAlong + Math.max(2, halfW - 1), mat.stoneDark, MAT_ASHLAR);
    g.box(xTop0, y1, centerAlong - Math.max(2, halfW - 1), xTop1, y1 + 1, centerAlong + Math.max(2, halfW - 1), mat.trim, MAT_ASHLAR);
  }
}

function carveRecessedArchedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 2;
  const openH = height - 2;
  const springY = y1 - Math.min(4, Math.floor(halfW * 0.7));

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim, MAT_ASHLAR);
    g.box(centerAlong - halfW - 1, y0 - 3, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark, MAT_TIMBER);
    g.box(centerAlong + halfW - 1, y0 - 3, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark, MAT_TIMBER);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber, MAT_TIMBER);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber, MAT_TIMBER);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark, MAT_TIMBER);
    g.box(centerAlong - 1, y1 + 1, wallCoord + out * 2, centerAlong + 1, y1 + 3, wallCoord + out * 3, mat.trim, MAT_ASHLAR);

    const barZ = wallCoord;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark, MAT_TIMBER);
    g.box(centerAlong - halfW + 1, springY - 4, barZ, centerAlong + halfW - 1, springY - 4, barZ, mat.timberDark, MAT_TIMBER);

    glassSpecs.push({
      vx: centerAlong + 0.5,
      vy: y0 + height * 0.5,
      vz: wallCoord - out * 2.4,
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xa6cad6,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);
    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim, MAT_ASHLAR);
    g.box(wallCoord, y0 - 3, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timberDark, MAT_TIMBER);
    g.box(wallCoord, y0 - 3, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timberDark, MAT_TIMBER);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber, MAT_TIMBER);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber, MAT_TIMBER);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark, MAT_TIMBER);
    g.box(wallCoord + out * 2, y1 + 1, centerAlong - 1, wallCoord + out * 3, y1 + 3, centerAlong + 1, mat.trim, MAT_ASHLAR);

    const barX = wallCoord;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark, MAT_TIMBER);
    g.box(barX, springY - 4, centerAlong - halfW + 1, barX, springY - 4, centerAlong + halfW - 1, mat.timberDark, MAT_TIMBER);

    glassSpecs.push({
      vx: wallCoord - out * 2.4,
      vy: y0 + height * 0.5,
      vz: centerAlong + 0.5,
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xa6cad6,
    });
  }
}

function addTiledDormer(g, cx, zFace, baseY, outSign, mat, glassSpecs) {
  const halfW = 6;
  const h = 13;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster, MAT_PLASTER);
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(
    cx - halfW + 2,
    baseY + 2,
    Math.min(zFace - outSign * 2, zFace + outSign),
    cx + halfW - 2,
    baseY + h - 2,
    Math.max(zFace - outSign * 2, zFace + outSign)
  );
  // Subtle warm candle glow deep inside attic dormer
  g.box(cx - 1, baseY + 4, zBack + outSign * 2, cx + 1, baseY + 6, zBack + outSign * 2, mat.lampGlow, MAT_LAMP);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark, MAT_TIMBER);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark, MAT_TIMBER);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofTile, MAT_TILE);
    g.box(
      cx - span,
      ry,
      Math.min(zFace + outSign, zFace + outSign * 2),
      cx + span,
      ry,
      Math.max(zFace + outSign, zFace + outSign * 2),
      mat.timberDark,
      MAT_TIMBER
    );
  }

  glassSpecs.push({
    vx: cx + 0.5,
    vy: baseY + h * 0.5,
    vz: zFace - outSign * 2.2,
    size: [round4((halfW * 2 - 5) * VS), round4((h - 5) * VS)],
    rotation: [0, outSign > 0 ? 0 : Math.PI, 0],
    tint: 0xa6cad6,
  });
}

function addDownspout(g, x, z, y0, y1, outSign, mat) {
  const pz = z + outSign * 2;
  g.box(x - 1, y0, Math.min(pz, pz + outSign), x, y1, Math.max(pz, pz + outSign), mat.copper, MAT_FORGED);
  g.box(x - 2, y1 - 2, Math.min(z + outSign, pz + outSign * 2), x + 1, y1 + 1, Math.max(z + outSign, pz + outSign * 2), mat.copper, MAT_FORGED);
  for (let by = y0 + 16; by < y1 - 6; by += 24) {
    g.box(x - 2, by, Math.min(z + outSign, pz + outSign), x + 1, by + 1, Math.max(z + outSign, pz + outSign), mat.iron, MAT_IRON);
  }
}

function getOccupiedCenterXZ(gridObj) {
  let minX = gridObj.dimX;
  let maxX = -1;
  let minY = gridObj.dimY;
  let minZ = gridObj.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = gridObj;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * _strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minY: minY < dimY ? minY : 0,
    midX: maxX >= minX ? (minX + maxX + 1) * 0.5 : dimX * 0.5,
    midZ: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : dimZ * 0.5,
  };
}

function carveGalleryBalconyDoor(g, wallCoord, centerX, floorY, halfW, height, mat) {
  const yTop = floorY + height;
  g.box(centerX - halfW, floorY, wallCoord - 4, centerX + halfW, floorY, wallCoord, mat.floorWood, MAT_TIMBER);
  g.box(centerX - halfW - 2, floorY + 1, wallCoord - 1, centerX - halfW - 1, yTop + 1, wallCoord + 2, mat.timberDark, MAT_TIMBER);
  g.box(centerX + halfW + 1, floorY + 1, wallCoord - 1, centerX + halfW + 2, yTop + 1, wallCoord + 2, mat.timberDark, MAT_TIMBER);
  g.box(centerX - halfW - 3, yTop + 1, wallCoord - 1, centerX + halfW + 3, yTop + 2, wallCoord + 3, mat.timberDark, MAT_TIMBER);
  g.box(centerX - 1, yTop + 2, wallCoord + 2, centerX + 1, yTop + 3, wallCoord + 3, mat.trim, MAT_ASHLAR);
  for (const [lx0, lx1, hx] of [
    [centerX - halfW - 7, centerX - halfW - 3, centerX - halfW - 3],
    [centerX + halfW + 3, centerX + halfW + 7, centerX + halfW + 3],
  ]) {
    g.box(lx0, floorY + 2, wallCoord + 1, lx1, yTop, wallCoord + 1, mat.timberDark, MAT_TIMBER);
    g.box(lx0 + 1, floorY + 3, wallCoord + 1, lx1 - 1, floorY + 11, wallCoord + 2, mat.timberLight, MAT_TIMBER);
    g.box(lx0 + 1, floorY + 13, wallCoord + 1, lx1 - 1, yTop - 2, wallCoord + 1, mat.plaster, MAT_PLASTER);
    g.box(lx0 + 2, floorY + 13, wallCoord + 1, lx0 + 2, yTop - 2, wallCoord + 2, mat.timber, MAT_TIMBER);
    g.box(lx0 + 1, floorY + 19, wallCoord + 1, lx1 - 1, floorY + 19, wallCoord + 2, mat.timber, MAT_TIMBER);
    g.set(hx, floorY + 12, wallCoord + 2, mat.brass, MAT_BRASS);
  }
  g.clearBox(centerX - halfW, floorY + 1, wallCoord - 6, centerX + halfW, yTop, wallCoord + 5);
}

function carveGrandArchedPortal(g, face, wallCoord, centerX, floorY, halfW, rectH, archR, mat) {
  const out = face === 'front' ? 1 : -1;
  const zMin = Math.min(wallCoord - out * 6, wallCoord + out * 6);
  const zMax = Math.max(wallCoord - out * 6, wallCoord + out * 6);

  g.box(centerX - halfW - 3, floorY, wallCoord - 2, centerX - halfW - 1, floorY + rectH + 2, wallCoord + out * 3, mat.trim, MAT_ASHLAR);
  g.box(centerX + halfW + 1, floorY, wallCoord - 2, centerX + halfW + 3, floorY + rectH + 2, wallCoord + out * 3, mat.trim, MAT_ASHLAR);

  const springY = floorY + rectH - 2;
  for (let dx = -(archR + 3); dx <= archR + 3; dx += 1) {
    for (let dy = 0; dy <= archR + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= archR && dist <= archR + 3) {
        const isKeystone = Math.abs(dx) <= 1 && dy >= archR - 1;
        const c = isKeystone ? mat.brass : ((dx + dy) % 3 === 0 ? mat.trimDark : mat.trim);
        const surf = isKeystone ? MAT_BRASS : MAT_ASHLAR;
        g.box(centerX + dx, springY + dy, wallCoord - 2, centerX + dx, springY + dy, wallCoord + out * 3, c, surf);
      }
    }
  }

  g.clearBox(centerX - halfW, floorY, zMin, centerX + halfW, floorY + rectH, zMax);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
    if (dyMax > 0) {
      g.clearBox(centerX + dx, springY, zMin, centerX + dx, springY + dyMax, zMax);
    }
  }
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

function buildKineticSubmeshes(ctx, signPivot, vanePivot, doorLPivot, doorRPivot) {
  const iron = shadeColorHex(0x2c3138, 1.0);
  const oakDark = shadeColorHex(0x452d1a, 1.0);
  const oakLight = shadeColorHex(0x7d5838, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);
  const copper = shadeColorHex(0x486d68, 1.0);

  // 1. `grand_tavern_swing_sign` (0 matte_voxel — timber board, forged_metal frame, brass goblet)
  const sg = grid(12, 22, 22, VS);
  sg.box(5, 16, 4, 6, 21, 5, iron, MAT_IRON);
  sg.box(5, 16, 16, 6, 21, 17, iron, MAT_IRON);
  sg.box(4, 2, 2, 7, 16, 19, iron, MAT_FORGED);
  sg.box(5, 3, 3, 6, 15, 18, oakDark, MAT_TIMBER);
  sg.box(4, 4, 4, 7, 14, 17, oakLight, MAT_TIMBER);
  sg.box(3, 10, 8, 8, 13, 13, brass, MAT_BRASS);
  sg.box(3, 6, 10, 8, 10, 11, brass, MAT_BRASS);
  sg.box(3, 5, 8, 8, 6, 13, brass, MAT_BRASS);
  const signHandle = finish(`${entryId}__swing_sign`, sg, { ...ctx, interiorMode: 'none' });

  // 2. `grand_tavern_weathervane` (0 matte_voxel — iron spindle, brass arrow & compass, verdigris tile fin)
  const vg = grid(24, 18, 24, VS);
  vg.box(11, 0, 11, 12, 16, 12, iron, MAT_IRON);
  vg.box(10, 14, 10, 13, 17, 13, brass, MAT_BRASS);
  vg.box(4, 5, 11, 19, 6, 12, iron, MAT_FORGED);
  vg.box(11, 5, 4, 12, 6, 19, iron, MAT_FORGED);
  vg.box(3, 4, 11, 4, 7, 12, brass, MAT_BRASS);
  vg.box(19, 4, 11, 20, 7, 12, brass, MAT_BRASS);
  vg.box(11, 10, 2, 12, 11, 21, brass, MAT_BRASS);
  vg.box(10, 9, 2, 13, 12, 5, brass, MAT_BRASS);
  vg.box(11, 8, 16, 12, 14, 21, copper, MAT_TILE);
  const vaneHandle = finish(`${entryId}__weathervane`, vg, { ...ctx, interiorMode: 'none' });

  // 3 & 4. Operable Ship-Oak & Brass-Strapped Double Front Tavern Doors (folded clear inside central portal)
  const makeDoorGrid = (isLeft) => {
    const dg = grid(4, 29, 7, VS);
    dg.box(1, 0, 0, 2, 28, 6, oakDark, MAT_TIMBER);
    dg.box(1, 2, 1, 2, 12, 5, oakLight, MAT_TIMBER);
    dg.box(1, 15, 1, 2, 25, 5, oakLight, MAT_TIMBER);
    for (const hy of [5, 22]) {
      dg.box(0, hy, 0, 3, hy + 1, 5, iron, MAT_FORGED);
    }
    dg.set(isLeft ? 2 : 1, 13, 1, brass, MAT_BRASS);
    return dg;
  };
  const doorLHandle = finish(`${entryId}__door_l`, makeDoorGrid(true), { ...ctx, interiorMode: 'none' });
  const doorRHandle = finish(`${entryId}__door_r`, makeDoorGrid(false), { ...ctx, interiorMode: 'none' });

  return [
    { name: SIGN_NODE, pivot: signPivot, buffers: signHandle?.object3D?.buffers || [] },
    { name: VANE_NODE, pivot: vanePivot, buffers: vaneHandle?.object3D?.buffers || [] },
    { name: DOOR_L_NODE, pivot: doorLPivot, buffers: doorLHandle?.object3D?.buffers || [] },
    { name: DOOR_R_NODE, pivot: doorRPivot, buffers: doorRHandle?.object3D?.buffers || [] },
  ];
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
      children: [],
    };
    obj.children.push(ch);
    namedMap.set(sm.name, ch);
  }
  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => namedMap.get(name) || (origGet ? origGet(name) : null);
}

function _buildRoomKitBase(buildId = entryId, ctx = {}) {
  if (buildId && typeof buildId === 'object' && !Array.isArray(buildId) && (typeof buildId.inspectGrid === 'function' || 'lodLevel' in buildId || 'layout' in buildId || 'lod' in buildId || Object.keys(buildId).length === 0)) {
    ctx = buildId;
    buildId = entryId;
  }
  const effectiveId = typeof buildId === 'string' && buildId.length > 0 ? buildId : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    reefPlinthXY: paint('ashlar', 0x525a60, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.06 }),
    reefPlinthXZ: paint('ashlar', 0x525a60, { plane: 'xz', courseH: 8, blockW: 10, variance: 0.05 }),
    reefPlinth: shadeColorHex(0x525a60, 1.0),
    reefCap: shadeColorHex(0x70787e, 1.0),
    mossA: 0x3b6351,
    mossB: 0x4b7760,
    stoneXY: paint('ashlar', 0x9c9282, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.065 }),
    stoneZY: paint('ashlar', 0x9c9282, { plane: 'zy', courseH: 8, blockW: 16, variance: 0.065 }),
    stone: shadeColorHex(0x9c9282, 1.0),
    stoneDark: shadeColorHex(0x7e7668, 1.0),
    plaster: paint('plaster', 0xd6c8b0, { variance: 0.045 }),
    trim: shadeColorHex(0xc2b6a0, 1.0),
    trimDark: shadeColorHex(0x948976, 1.0),
    brickXY: paint('ashlar', 0x874536, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.06 }),
    brickZY: paint('ashlar', 0x874536, { plane: 'zy', courseH: 4, blockW: 10, variance: 0.06 }),
    brick: shadeColorHex(0x874536, 1.0),
    brickDark: shadeColorHex(0x6b3326, 1.0),
    timber: paint('timber', 0x614128, { variance: 0.055 }),
    timberDark: paint('timber', 0x452d1a, { variance: 0.05 }),
    timberLight: shadeColorHex(0x7d5838, 1.0),
    iron: shadeColorHex(0x2c3138, 1.0),
    copper: shadeColorHex(0x486d68, 1.0),
    brass: shadeColorHex(0xd4a438, 1.0),
    roofTile: paint('tile', 0x8f432e, { plane: 'xz', courseH: 5, blockW: 12, variance: 0.065 }),
    roofRidge: shadeColorHex(0x662e1e, 1.0),
    floorStone: paint('ashlar', 0x7a756c, { plane: 'xz', courseH: 10, blockW: 10, variance: 0.05 }),
    floorWood: paint('timber', 0x735032, { plane: 'xz', variance: 0.05 }),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // 1. MOISTURE-PROOF REEF-STONE PLINTH, SEAFRONT COLONNADE DECK & STEPS (Y=0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.reefPlinthXY, MAT_STONE);
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, mat.reefPlinthXY, MAT_STONE);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.reefCap, MAT_ASHLAR);

  const terrZ1 = 150;
  g.box(A - 2, 0, D_WALL + 1, B + 2, FLOOR1_TOP - 1, terrZ1, mat.reefPlinthXZ, MAT_STONE);
  g.box(A - 2, FLOOR1_TOP, D_WALL + 1, B + 2, FLOOR1_TOP, terrZ1, mat.floorWood, MAT_TIMBER);
  g.box(A - 3, 0, terrZ1 - 1, B + 3, FLOOR1_TOP, terrZ1 + 1, mat.reefCap, MAT_ASHLAR);
  g.box(MID - 32, 0, terrZ1 + 1, MID + 32, 1, terrZ1 + 4, mat.reefCap, MAT_ASHLAR);
  g.box(MID - 34, 0, terrZ1 + 5, MID + 34, 0, terrZ1 + 7, mat.reefPlinth, MAT_STONE);

  // Undulating coastal tide-moss accents along seafront plinth base
  for (let x = A - 4; x <= B + 4; x += 8) {
    const h = Math.max(0, Math.round(1.1 + Math.sin(x * 0.16) * 0.9));
    if (h > 0) g.box(x, 0, C - 5, Math.min(B + 4, x + 3), h, C - 5, x % 16 === 0 ? mat.mossA : mat.mossB, MAT_FOLIAGE);
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 8) {
    const h = Math.max(0, Math.round(1.1 + Math.cos(z * 0.17) * 0.9));
    if (h > 0) {
      g.box(A - 5, 0, z, A - 5, h, Math.min(D_WALL + 4, z + 3), mat.mossA, MAT_FOLIAGE);
      g.box(B + 5, 0, z, B + 5, h, Math.min(D_WALL + 4, z + 3), mat.mossB, MAT_FOLIAGE);
    }
  }

  for (const [rx0, rx1] of [[A - 2, MID - 34], [MID + 34, B + 2]]) {
    g.box(rx0, FLOOR1_TOP + 1, terrZ1 - 1, rx1, FLOOR1_TOP + 2, terrZ1, mat.timberDark, MAT_TIMBER);
    g.box(rx0, FLOOR1_TOP + 11, terrZ1 - 1, rx1, FLOOR1_TOP + 12, terrZ1, mat.timber, MAT_TIMBER);
    for (let bx = rx0 + 2; bx <= rx1 - 2; bx += 5) {
      g.box(bx, FLOOR1_TOP + 2, terrZ1 - 1, bx + 1, FLOOR1_TOP + 11, terrZ1, mat.timberDark, MAT_TIMBER);
    }
  }

  g.box(MID - 18, 0, C - 12, MID + 18, FLOOR1_TOP, C - 1, mat.reefPlinth, MAT_STONE);
  g.box(MID - 19, FLOOR1_TOP, C - 12, MID + 19, FLOOR1_TOP, C - 1, mat.reefCap, MAT_ASHLAR);
  g.box(MID - 16, 0, C - 15, MID + 16, 0, C - 13, mat.reefPlinth, MAT_STONE);

  // 2. MAIN 3-STORY EMPTY WALKABLE SHELL (STONE 1F + HALF-TIMBERED 2F/3F)
  g.box(A, FLOOR1_TOP + 1, C, B, 10, D_WALL, mat.reefPlinthXY, MAT_STONE);
  g.box(A - 1, 10, C - 1, B + 1, 11, D_WALL + 1, mat.reefCap, MAT_ASHLAR);
  g.box(A, 12, C, B, FLOOR2, C + 4, mat.stoneXY, MAT_ASHLAR);
  g.box(A, 12, D_WALL - 4, B, FLOOR2, D_WALL, mat.stoneXY, MAT_ASHLAR);
  g.box(A, 12, C + 4, A + 4, FLOOR2, D_WALL - 4, mat.stoneZY, MAT_ASHLAR);
  g.box(B - 4, 12, C + 4, B, FLOOR2, D_WALL - 4, mat.stoneZY, MAT_ASHLAR);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, mat.plaster, MAT_PLASTER);

  g.clearBox(A + 4, FLOOR1_TOP + 1, C + 4, B - 4, FLOOR2 - 3, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, FLOOR3 - 3, D_WALL - 4);
  g.clearBox(A + 4, FLOOR3 + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);

  g.box(A + 4, FLOOR1_TOP, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, mat.floorStone, MAT_ASHLAR);
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D_WALL - 4, mat.floorWood, MAT_TIMBER);
  g.box(A + 4, FLOOR3 - 2, C + 4, B - 4, FLOOR3, D_WALL - 4, mat.floorWood, MAT_TIMBER);
  for (let bx = A + 16; bx <= B - 16; bx += 20) {
    g.box(bx - 1, FLOOR2 - 4, C + 4, bx + 1, FLOOR2 - 3, D_WALL - 4, mat.timberDark, MAT_TIMBER);
    g.box(bx - 1, FLOOR3 - 4, C + 4, bx + 1, FLOOR3 - 3, D_WALL - 4, mat.timberDark, MAT_TIMBER);
    g.box(bx - 1, PLATE - 3, C + 4, bx + 1, PLATE - 1, D_WALL - 4, mat.timberDark, MAT_TIMBER);
  }

  for (const px of [72, 144]) {
    for (const pz of [58, 94]) {
      g.box(px - 2, FLOOR1_TOP + 1, pz - 2, px + 2, FLOOR2 - 3, pz + 2, mat.timberDark, MAT_TIMBER);
      g.box(px - 2, FLOOR2 + 1, pz - 2, px + 2, FLOOR3 - 3, pz + 2, mat.timber, MAT_TIMBER);
      g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber, MAT_TIMBER);
    }
  }

  // Northwest structural timber staircases (1F->2F and 2F->3F)
  g.clearBox(36, FLOOR2 - 3, 36, 50, FLOOR2 + 2, 66);
  g.clearBox(36, FLOOR3 - 3, 36, 50, FLOOR3 + 2, 66);
  for (let step = 0; step < 20; step += 1) {
    const sy1 = FLOOR1_TOP + 1 + step * 2;
    const sy2 = FLOOR2 + 1 + step * 2;
    const sz = 64 - step;
    g.box(36, FLOOR1_TOP + 1, sz, 48, sy1, sz + 1, mat.timberDark, MAT_TIMBER);
    g.box(36, sy1, sz, 48, sy1 + 1, sz + 1, mat.timberLight, MAT_TIMBER);
    g.box(36, FLOOR2 + 1, sz, 48, sy2, sz + 1, mat.timberDark, MAT_TIMBER);
    g.box(36, sy2, sz, 48, sy2 + 1, sz + 1, mat.timberLight, MAT_TIMBER);
  }
  for (const fy of [FLOOR2, FLOOR3]) {
    g.box(49, fy + 1, 36, 50, fy + 11, 66, mat.timber, MAT_TIMBER);
    g.clearBox(49, fy + 2, 38, 50, fy + 9, 64);
  }

  // Half-timber horizontal belt courses, vertical studs & diagonal corner braces
  for (const by of [FLOOR2, FLOOR3, PLATE]) {
    g.box(A - 2, by - 2, C - 2, B + 2, by + 1, D_WALL + 2, mat.timberDark, MAT_TIMBER);
    g.clearBox(A + 4, by - 2, C + 4, B - 4, by + 1, D_WALL - 4);
  }
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D_WALL - 4, mat.floorWood, MAT_TIMBER);
  g.box(A + 4, FLOOR3 - 2, C + 4, B - 4, FLOOR3, D_WALL - 4, mat.floorWood, MAT_TIMBER);
  g.clearBox(36, FLOOR2 - 3, 36, 50, FLOOR2 + 2, 66);
  g.clearBox(36, FLOOR3 - 3, 36, 50, FLOOR3 + 2, 66);

  for (let tx = A; tx <= B; tx += 20) {
    g.box(tx - 1, FLOOR2 + 1, D_WALL - 1, tx + 1, PLATE - 2, D_WALL + 2, mat.timber, MAT_TIMBER);
    g.box(tx - 1, FLOOR2 + 1, C - 2, tx + 1, PLATE - 2, C + 1, mat.timber, MAT_TIMBER);
  }
  for (let tz = C; tz <= D_WALL; tz += 19) {
    g.box(A - 2, FLOOR2 + 1, tz - 1, A + 1, PLATE - 2, tz + 1, mat.timber, MAT_TIMBER);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 2, PLATE - 2, tz + 1, mat.timber, MAT_TIMBER);
  }
  // Diagonal half-timber knee braces on rear & flank upper bays for coastal tavern craft
  for (const fy of [FLOOR2 + 2, FLOOR3 + 2]) {
    for (let i = 0; i < 8; i += 1) {
      g.box(A + 2 + i, fy + i, C - 1, A + 3 + i, fy + i + 1, C, mat.timberDark, MAT_TIMBER);
      g.box(B - 3 - i, fy + i, C - 1, B - 2 - i, fy + i + 1, C, mat.timberDark, MAT_TIMBER);
      g.box(A - 1, fy + i, C + 2 + i, A, fy + i + 1, C + 3 + i, mat.timberDark, MAT_TIMBER);
      g.box(A - 1, fy + i, D_WALL - 3 - i, A, fy + i + 1, D_WALL - 2 - i, mat.timberDark, MAT_TIMBER);
    }
  }

  for (let cx = A + 6; cx <= B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 5, D_WALL + 1, cx + 1, PLATE - 2, D_WALL + 4, mat.timberDark, MAT_TIMBER);
    g.box(cx - 1, PLATE - 5, C - 4, cx + 1, PLATE - 2, C - 1, mat.timberDark, MAT_TIMBER);
  }
  for (let cz = C + 6; cz <= D_WALL - 6; cz += 10) {
    g.box(A - 4, PLATE - 5, cz - 1, A - 1, PLATE - 2, cz + 1, mat.timberDark, MAT_TIMBER);
    g.box(B + 1, PLATE - 5, cz - 1, B + 4, PLATE - 2, cz + 1, mat.timberDark, MAT_TIMBER);
  }

  // 3. STEPPED MASONRY BUTTRESSES ON REAR & FLANKS (SOLID TO Y=0)
  for (const bx of [A + 10, A + 50, B - 50, B - 10]) {
    addSteppedButtress(g, 'rear', C, bx, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'rear', C, bx, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }
  for (const bz of [C + 10, C + 36, D_WALL - 36, D_WALL - 10]) {
    addSteppedButtress(g, 'left', A, bz, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'left', A, bz, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }
  for (const bz of [C + 10, D_WALL - 10]) {
    addSteppedButtress(g, 'right', B, bz, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'right', B, bz, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }

  // 4. FRONT TWIN-ARCH PORTALS, STONE COLONNADE & 2F/3F SEA-VIEW GALLERIES
  carveGrandArchedPortal(g, 'front', D_WALL, FRONT_PORTAL_LEFT_X, FLOOR1_TOP + 1, 11, 31, 11, mat);
  carveGrandArchedPortal(g, 'front', D_WALL, FRONT_PORTAL_RIGHT_X, FLOOR1_TOP + 1, 11, 31, 11, mat);
  carveGrandArchedPortal(g, 'front', D_WALL, MID, FLOOR1_TOP + 1, 6, 30, 6, mat);

  for (const [px0, px1] of [[MID - 10, MID - 7], [MID + 7, MID + 10]]) {
    g.box(px0, FLOOR1_TOP + 1, D_WALL - 3, px1, FLOOR2 - 2, D_WALL + 2, mat.trim, MAT_ASHLAR);
    g.box(px0, FLOOR1_TOP + 1, D_WALL - 3, px1, FLOOR1_TOP + 6, D_WALL + 2, mat.reefPlinth, MAT_STONE);
    g.box(px0, FLOOR1_TOP + 30, D_WALL - 3, px1, FLOOR1_TOP + 31, D_WALL + 3, mat.trimDark, MAT_ASHLAR);
  }
  g.box(MID - 9, FLOOR1_TOP + 36, D_WALL + 2, MID + 9, FLOOR1_TOP + 40, D_WALL + 3, mat.timberDark, MAT_TIMBER);
  g.box(MID - 8, FLOOR1_TOP + 37, D_WALL + 3, MID + 8, FLOOR1_TOP + 39, D_WALL + 4, mat.brass, MAT_BRASS);

  for (const [dx0, dx1] of [
    [FRONT_PORTAL_LEFT_X - 11, FRONT_PORTAL_LEFT_X + 11],
    [MID - 6, MID + 6],
    [FRONT_PORTAL_RIGHT_X - 11, FRONT_PORTAL_RIGHT_X + 11],
  ]) {
    g.box(dx0, FLOOR1_TOP, D_WALL - 4, dx1, FLOOR1_TOP, D_WALL + 1, mat.floorStone, MAT_ASHLAR);
  }

  g.clearBox(MID - 6, FLOOR1_TOP + 1, D_WALL - 6, MID + 6, FLOOR1_TOP + 31, D_WALL + 6);
  for (let dx = -6; dx <= 6; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 36 - dx * dx)));
    if (dyMax > 0) g.clearBox(MID + dx, FLOOR1_TOP + 29, D_WALL - 6, MID + dx, FLOOR1_TOP + 29 + dyMax, D_WALL + 6);
  }
  g.clearBox(FRONT_PORTAL_LEFT_X - 11, FLOOR1_TOP + 1, D_WALL - 6, FRONT_PORTAL_LEFT_X + 11, FLOOR1_TOP + 31, D_WALL + 6);
  g.clearBox(FRONT_PORTAL_RIGHT_X - 11, FLOOR1_TOP + 1, D_WALL - 6, FRONT_PORTAL_RIGHT_X + 11, FLOOR1_TOP + 31, D_WALL + 6);

  const galX0 = A + 8;
  const galX1 = B - 8;
  const galZ1 = D_WALL + 18;
  const galPosts = [galX0 + 2, MID - 40, MID - 14, MID + 14, MID + 40, galX1 - 2];

  for (const gx of galPosts) {
    g.box(gx - 3, 0, galZ1 - 4, gx + 3, FLOOR1_TOP + 10, galZ1 + 1, mat.reefPlinth, MAT_STONE);
    g.box(gx - 3, FLOOR1_TOP + 10, galZ1 - 4, gx + 3, FLOOR1_TOP + 11, galZ1 + 1, mat.reefCap, MAT_ASHLAR);
    g.box(gx - 2, FLOOR1_TOP + 12, galZ1 - 3, gx + 2, FLOOR2 - 3, galZ1, mat.stone, MAT_ASHLAR);
    g.box(gx - 3, FLOOR2 - 3, galZ1 - 4, gx + 3, FLOOR2 - 1, galZ1 + 1, mat.trim, MAT_ASHLAR);
    g.box(gx - 1, FLOOR2 + 1, galZ1 - 2, gx + 1, FLOOR3 - 2, galZ1 - 1, mat.timber, MAT_TIMBER);
    g.box(gx - 1, FLOOR3 + 1, galZ1 - 2, gx + 1, PLATE - 2, galZ1 - 1, mat.timber, MAT_TIMBER);
    for (const fy of [FLOOR2, FLOOR3, PLATE]) {
      g.box(gx - 1, fy - 3, D_WALL + 1, gx + 1, fy - 1, galZ1, mat.timberDark, MAT_TIMBER);
      for (let s = 0; s < 7; s += 1) {
        g.box(gx - 1, fy - 10 + s, D_WALL + 1 + s, gx + 1, fy - 9 + s, D_WALL + 2 + s, mat.timber, MAT_TIMBER);
      }
    }
  }

  for (const fy of [FLOOR2, FLOOR3]) {
    g.box(galX0, fy - 2, D_WALL + 1, galX1, fy, galZ1, mat.floorWood, MAT_TIMBER);
    g.box(galX0 - 1, fy - 2, galZ1 - 1, galX1 + 1, fy, galZ1 + 1, mat.timberDark, MAT_TIMBER);
    g.box(galX0, fy + 1, galZ1 - 1, galX1, fy + 2, galZ1, mat.timberDark, MAT_TIMBER);
    g.box(galX0, fy + 11, galZ1 - 1, galX1, fy + 12, galZ1, mat.timberLight, MAT_TIMBER);
    for (let rx = galX0 + 4; rx <= galX1 - 4; rx += 5) {
      g.box(rx, fy + 2, galZ1 - 1, rx, fy + 11, galZ1, mat.timber, MAT_TIMBER);
      if (rx + 4 <= galX1 - 4) {
        g.box(rx + 2, fy + 6, galZ1 - 1, rx + 3, fy + 7, galZ1, mat.timberLight, MAT_TIMBER);
      }
    }
    for (const sx of [galX0, galX1]) {
      g.box(sx, fy + 1, D_WALL + 1, sx + 1, fy + 2, galZ1, mat.timberDark, MAT_TIMBER);
      g.box(sx, fy + 11, D_WALL + 1, sx + 1, fy + 12, galZ1, mat.timberLight, MAT_TIMBER);
      for (let rz = D_WALL + 4; rz <= galZ1 - 3; rz += 4) {
        g.box(sx, fy + 2, rz, sx + 1, fy + 11, rz, mat.timber, MAT_TIMBER);
      }
    }
  }

  for (let dz = 1; dz <= 19; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.42);
    g.box(galX0 - 2, ry, D_WALL + dz, galX1 + 2, ry + 1, D_WALL + dz, mat.roofTile, MAT_TILE);
  }
  g.box(galX0 - 2, PLATE - 4, galZ1 + 1, galX1 + 2, PLATE - 2, galZ1 + 2, mat.timberDark, MAT_TIMBER);

  // Warm harbor lanterns along colonnade, galleries, and interior floors (warm backlit windows)
  for (const lx of [MID - 40, MID, MID + 40]) {
    addHarborLantern(g, lx, FLOOR2 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, FLOOR3 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, PLATE - 8, galZ1 - 1, mat);
  }
  for (const fy of [FLOOR2 - 11, FLOOR3 - 11, PLATE - 11]) {
    addHarborLantern(g, MID - 36, fy, 76, mat);
    addHarborLantern(g, MID, fy, 96, mat);
    addHarborLantern(g, MID + 36, fy, 76, mat);
  }

  // Fixed wrought-iron bracket on front-right 2F gallery corner supporting kinetic `grand_tavern_swing_sign`
  g.box(SIGN_BRACKET_X - 1, SIGN_PIVOT_Y - 8, D_WALL + 1, SIGN_BRACKET_X + 1, SIGN_PIVOT_Y + 4, D_WALL + 3, mat.iron, MAT_IRON);
  g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y + 1, D_WALL + 2, SIGN_BRACKET_X, SIGN_PIVOT_Y + 3, SIGN_PIVOT_Z + 8, mat.iron, MAT_FORGED);
  for (let s = 0; s < 10; s += 1) {
    g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y - 7 + s, D_WALL + 3 + s, SIGN_BRACKET_X, SIGN_PIVOT_Y - 6 + s, D_WALL + 3 + s, mat.iron, MAT_IRON);
  }

  // 5. REAR SERVICE ARCHED PORTAL, COPPER DOWNSPOUTS & HOLLOW BRICK CHIMNEY
  carveGrandArchedPortal(g, 'rear', C, MID, FLOOR1_TOP, 10, 29, 10, mat);
  addHarborLantern(g, MID - 15, FLOOR1_TOP + 20, C - 3, mat);
  addHarborLantern(g, MID + 15, FLOOR1_TOP + 20, C - 3, mat);
  addDownspout(g, A + 22, C, FLOOR1_TOP, PLATE - 2, -1, mat);
  addDownspout(g, B - 22, C, FLOOR1_TOP, PLATE - 2, -1, mat);

  const chimZ0 = 68;
  const chimZ1 = 84;
  g.box(B - 5, 0, chimZ0, B + 5, 174, chimZ1, mat.brickZY, MAT_ASHLAR);
  g.box(B + 5, 0, chimZ0 + 1, B + 8, 48, chimZ1 - 1, mat.reefPlinth, MAT_STONE);
  g.box(B + 5, 48, chimZ0 + 1, B + 8, 50, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  g.box(B + 4, 51, chimZ0 + 2, B + 6, 126, chimZ1 - 2, mat.brickDark, MAT_ASHLAR);
  g.box(B - 6, 170, chimZ0 - 1, B + 6, 174, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(B - 2, FLOOR1_TOP + 12, chimZ0 + 4, B + 2, 176, chimZ1 - 4);
  g.clearBox(B - 6, FLOOR1_TOP + 1, chimZ0 + 3, B - 1, FLOOR1_TOP + 14, chimZ1 - 3);
  g.box(B - 6, FLOOR1_TOP + 15, chimZ0 + 1, B - 4, FLOOR1_TOP + 18, chimZ1 - 1, mat.trim, MAT_ASHLAR);
  for (const px of [B - 3, B + 3]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 175, pz, px, 178, pz, mat.iron, MAT_IRON);
    }
  }
  g.box(B - 4, 178, chimZ0 + 2, B + 4, 179, chimZ1 - 2, mat.iron, MAT_FORGED);

  // 6. RED TERRACOTTA HIP-AND-GABLE PITCHED ROOF & RIDGE CUPOLA
  const roofOver = 5;
  const roofRise = 40;
  const gableSplitY = 22;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const zInset = Math.floor(dy * 1.25);
    const z0 = C - roofOver + zInset;
    const z1 = D_WALL + roofOver - zInset;
    if (z0 > z1) break;
    const xInset = dy <= gableSplitY ? Math.floor(dy * 1.15) : Math.floor(gableSplitY * 1.15);
    const x0 = A - roofOver + xInset;
    const x1 = B + roofOver - xInset;
    if (x0 >= x1) break;
    g.box(x0, ry, z0, x1, ry, z1, mat.roofTile, MAT_TILE);
    if (dy > gableSplitY && z1 - z0 >= 6) {
      g.box(x0 + 2, ry, z0 + 2, x0 + 3, ry, z1 - 2, mat.plaster, MAT_PLASTER);
      g.box(x1 - 3, ry, z0 + 2, x1 - 2, ry, z1 - 2, mat.plaster, MAT_PLASTER);
      g.box(x0, ry, z0, x0 + 1, ry, z1, mat.timberDark, MAT_TIMBER);
      g.box(x1 - 1, ry, z0, x1, ry, z1, mat.timberDark, MAT_TIMBER);
    }
  }

  const ridgeZ = Math.floor((C + D_WALL) * 0.5);
  g.box(A + 22, PLATE + roofRise, ridgeZ - 2, B - 22, PLATE + roofRise + 2, ridgeZ + 2, mat.roofRidge, MAT_TILE);
  g.box(VANE_X - 4, PLATE + roofRise + 1, VANE_Z - 4, VANE_X + 4, PLATE + roofRise + 4, VANE_Z + 4, mat.copper, MAT_TILE);
  g.box(VANE_X - 2, PLATE + roofRise + 4, VANE_Z - 2, VANE_X + 2, PLATE + roofRise + 5, VANE_Z + 2, mat.brass, MAT_BRASS);

  g.box(B - 5, PLATE, chimZ0, B + 5, 174, chimZ1, mat.brickZY, MAT_ASHLAR);
  g.box(B - 6, 170, chimZ0 - 1, B + 6, 174, chimZ1 + 1, mat.trim, MAT_ASHLAR);
  g.clearBox(B - 2, FLOOR1_TOP + 12, chimZ0 + 4, B + 2, 176, chimZ1 - 4);

  // 7. FOUR-SIDED RECESSED ARCHED/MULLIONED WINDOWS & 6 ROOF DORMERS
  const glassSpecs = [];
  for (const winX of [A + 22, B - 22]) {
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }
  for (const doorX of [MID - 22, MID + 22]) {
    carveGalleryBalconyDoor(g, D_WALL, doorX, FLOOR2, 7, 27, mat);
    carveGalleryBalconyDoor(g, D_WALL, doorX, FLOOR3, 7, 27, mat);
  }
  for (const winX of [A + 28, B - 28]) {
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
  }
  for (const winX of [A + 28, MID, B - 28]) {
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }
  for (const winZ of [C + 20, D_WALL - 20]) {
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }
  for (const dx of [A + 36, MID, B - 36]) {
    addTiledDormer(g, dx, D_WALL - 8, PLATE + 8, 1, mat, glassSpecs);
    addTiledDormer(g, dx, C + 8, PLATE + 8, -1, mat, glassSpecs);
  }

  // Stepped corner stone piers on front corners
  const wfTavernSouth = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  steppedPier(wfTavernSouth, { center: A + 8, base: 2, spring: 40, half: 2, stone: mat.stoneXY, trim: mat.trim });
  steppedPier(wfTavernSouth, { center: B - 8, base: 2, spring: 40, half: 2, stone: mat.stoneXY, trim: mat.trim });

  // 8. HARBOR SUNSHADE AWNINGS & MASONRY-BACKED TAVERN BANNERS WITH 3-PIN COLLARS (6/6 KEPT)
  // Horizontal wrought-iron awning valence rods spanning West and East awnings (stamped BEFORE collars!)
  g.box(A + 10, FLOOR2 + 1, galZ1 + 2, A + 42, FLOOR2 + 2, galZ1 + 4, mat.iron, MAT_IRON);
  g.box(B - 42, FLOOR2 + 1, galZ1 + 2, B - 10, FLOOR2 + 2, galZ1 + 4, mat.iron, MAT_IRON);
  for (const ax of [A + 12, A + 26, A + 41, B - 41, B - 26, B - 12]) {
    g.box(ax - 1, FLOOR2 - 4, galZ1 + 1, ax + 1, FLOOR2 - 3, galZ1 + 3, mat.iron, MAT_IRON);
    g.box(ax - 1, FLOOR2 - 6, galZ1 + 4, ax + 1, FLOOR2 - 5, galZ1 + 6, mat.iron, MAT_FORGED);
    g.box(ax - 1, FLOOR2 - 9, galZ1 + 7, ax + 1, FLOOR2 - 8, galZ1 + 9, mat.iron, MAT_IRON);
    // Ornamental brass collar directly at all 3 top pin points (t = -0.4, 0, +0.4)
    g.box(ax - 1, FLOOR2 + 1, galZ1 + 1, ax + 1, FLOOR2 + 3, galZ1 + 4, mat.brass, MAT_BRASS);
  }
  // Rear & side masonry-backed banner crossbars with 3-pin brass collar brackets (zero droppedBlocked!)
  for (const bx of [A + 10, B - 10]) {
    g.box(bx - 5, FLOOR3 + 27, C - 5, bx + 5, FLOOR3 + 29, C - 1, mat.iron, MAT_IRON);
    for (const du of [-3, 0, 3]) g.box(bx + du, FLOOR3 + 26, C - 5, bx + du, FLOOR3 + 29, C - 4, mat.brass, MAT_BRASS);
  }
  for (const bz of [C + 36, D_WALL - 36]) {
    g.box(A - 5, FLOOR3 + 27, bz - 5, A - 1, FLOOR3 + 29, bz + 5, mat.iron, MAT_IRON);
    for (const du of [-3, 0, 3]) g.box(A - 5, FLOOR3 + 26, bz + du, A - 4, FLOOR3 + 29, bz + du, mat.brass, MAT_BRASS);
  }

  // Measure occupied center STRICTLY AFTER all facade carvings & brackets
  const { minY: occMinY, midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => round4((vx - occMidX) * VS);
  const my = (vy) => round4((vy - occMinY) * VS);
  const mz = (vz) => round4((vz - occMidZ) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mx(s.vx), my(s.vy), mz(s.vz)]),
        size: Object.freeze(s.size),
        rotation: Object.freeze(s.rotation),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze([
    Object.freeze({
      id: 'tavern_harbor_awning_west',
      position: Object.freeze([mx(A + 26.5), my(FLOOR2 - 4.5), mz(galZ1 + 3.6)]),
      rotation: Object.freeze([-0.75, 0, 0]),
      size: Object.freeze([2.24, 0.78]),
      tint: 0x265c6e,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.0,
    }),
    Object.freeze({
      id: 'tavern_harbor_awning_east',
      position: Object.freeze([mx(B - 26.5), my(FLOOR2 - 4.5), mz(galZ1 + 3.6)]),
      rotation: Object.freeze([-0.75, 0, 0]),
      size: Object.freeze([2.24, 0.78]),
      tint: 0xa83628,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.55,
    }),
    Object.freeze({
      id: 'tavern_rear_banner_west',
      position: Object.freeze([mx(A + 10.5), my(FLOOR3 + 17.5), mz(C - 5.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([0.48, 1.32]),
      tint: 0xa83628,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.1,
    }),
    Object.freeze({
      id: 'tavern_rear_banner_east',
      position: Object.freeze([mx(B - 9.5), my(FLOOR3 + 17.5), mz(C - 5.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([0.48, 1.32]),
      tint: 0xd4a438,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.7,
    }),
    Object.freeze({
      id: 'tavern_west_banner_north',
      position: Object.freeze([mx(A - 5.2), my(FLOOR3 + 17.5), mz(C + 36.5)]),
      rotation: Object.freeze([0, round4(-Math.PI * 0.5), 0]),
      size: Object.freeze([0.48, 1.32]),
      tint: 0x265c6e,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.3,
    }),
    Object.freeze({
      id: 'tavern_west_banner_south',
      position: Object.freeze([mx(A - 5.2), my(FLOOR3 + 17.5), mz(D_WALL - 35.5)]),
      rotation: Object.freeze([0, round4(-Math.PI * 0.5), 0]),
      size: Object.freeze([0.48, 1.32]),
      tint: 0xd4a438,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.9,
    }),
  ]);

  const signPivot = Object.freeze([mx(SIGN_BRACKET_X + 0.5), my(SIGN_PIVOT_Y - 12), mz(SIGN_PIVOT_Z + 0.5)]);
  const vanePivot = Object.freeze([mx(VANE_X + 0.5), my(VANE_Y), mz(VANE_Z + 0.5)]);
  const doorLPivot = Object.freeze([mx(MID - 7.5), my(FLOOR1_TOP + 1), mz(D_WALL - 6.5)]);
  const doorRPivot = Object.freeze([mx(MID + 7.5), my(FLOOR1_TOP + 1), mz(D_WALL - 6.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: doorLPivot }),
    Object.freeze({ ...kineticParts[3], pivot: doorRPivot }),
  ]);

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, effectiveCtx, {
    interiorMode: 'procedural',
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

  const dy = alignBuffersToY(handle.object3D?.buffers, 0);
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = round4(handle.bounds.max.y + dy);
  }
  if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
    handle.object3D.bounds.min.y = 0;
    handle.object3D.bounds.max.y = round4(handle.object3D.bounds.max.y + dy);
  }

  const submeshes = buildKineticSubmeshes(effectiveCtx, signPivot, vanePivot, doorLPivot, doorRPivot);
  mountNamedKineticChildren(handle, submeshes);

  handle.entryId = effectiveId;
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
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([wy(FLOOR1_TOP), wy(FLOOR2), wy(FLOOR3)]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.75, 14.0625, 11.4062], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-3.244, 0, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.782, 0, 0], yaw: 0, sizeM: [0.99, 3.95, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_primary_f1_f2', kind: 'stair', at: [-2.782, 3.75, 0], yaw: 0, sizeM: [0.99, 3.95, 3.27], options: ['stair_plan_primary_f1_f2_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-3.244, 0, 0], yaw: 0, sizeM: [0.99, 3.95, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
    { id: 'stair_plan_alt_f1_f2', kind: 'stair', at: [-3.244, 3.75, 0], yaw: 0, sizeM: [0.99, 3.95, 3.27], options: ['stair_plan_alt_f1_f2_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.75, 1.14]] },
    { id: 'stair_plan_primary_f1_f2_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.75, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: -2.782, z: 0, hx: 2.993, hz: 4.6031, floorY: 0, ceiling: 3.57 },
        { roomId: 'f0_taproom_counter', floorId: 0, kind: 'counter', x: 3.013, z: -2.1275, hx: 2.762, hz: 2.4757, floorY: 0, ceiling: 3.57 },
        { roomId: 'f0_kitchen_pantry', floorId: 0, kind: 'kitchen', x: 3.013, z: 2.4957, hx: 2.762, hz: 2.1075, floorY: 0, ceiling: 3.57 },
        { roomId: 'f1_upper_gallery', floorId: 1, kind: 'corridor', x: -2.782, z: 0, hx: 2.993, hz: 4.6031, floorY: 3.75, ceiling: 3.57 },
        { roomId: 'f1_guest_chamber', floorId: 1, kind: 'bedroom', x: 3.013, z: 0, hx: 2.762, hz: 4.6031, floorY: 3.75, ceiling: 3.57 },
        { roomId: 'f2_keeper_quarters', floorId: 2, kind: 'bedroom', x: -2.782, z: 0, hx: 2.993, hz: 4.6031, floorY: 7.5, ceiling: 3.57 },
        { roomId: 'f2_cellar_loft', floorId: 2, kind: 'storage', x: 3.013, z: 0, hx: 2.762, hz: 4.6031, floorY: 7.5, ceiling: 3.57 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0_0_1', kind: 'doorway', from: 'f0_common_hall', to: 'f0_taproom_counter', points: [[-0.9862, 0, -2.1275], [1.3558, 0, -2.1275]] },
        { id: 'door_plan_primary_f0_1_2', kind: 'doorway', from: 'f0_taproom_counter', to: 'f0_kitchen_pantry', points: [[3.013, 0, -0.6421], [3.013, 0, 1.2312]] },
        { id: 'door_plan_primary_f1_0_1', kind: 'doorway', from: 'f1_upper_gallery', to: 'f1_guest_chamber', points: [[-0.9862, 3.75, 0], [1.3558, 3.75, 0]] },
        { id: 'door_plan_primary_f2_0_1', kind: 'doorway', from: 'f2_keeper_quarters', to: 'f2_cellar_loft', points: [[-0.9862, 7.5, 0], [1.3558, 7.5, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_upper_gallery' },
        { id: 'stair_plan_primary_f1_f2', kind: 'stair', from: 'f1_upper_gallery', to: 'f2_keeper_quarters' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [-2.782, 0, 0] },
        { id: 'target_f0_taproom_counter', kind: 'room', at: [3.013, 0, -2.1275] },
        { id: 'target_f0_kitchen_pantry', kind: 'room', at: [3.013, 0, 2.4957] },
        { id: 'target_f1_upper_gallery', kind: 'room', at: [-2.782, 3.75, 0] },
        { id: 'target_f1_guest_chamber', kind: 'room', at: [3.013, 3.75, 0] },
        { id: 'target_f2_keeper_quarters', kind: 'room', at: [-2.782, 7.5, 0] },
        { id: 'target_f2_cellar_loft', kind: 'room', at: [3.013, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.75, 1.14]] },
    { id: 'stair_plan_alt_f1_f2_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.75, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: -3.244, z: 0, hx: 2.531, hz: 4.6031, floorY: 0, ceiling: 3.57 },
        { roomId: 'f0_taproom_counter', floorId: 0, kind: 'counter', x: 2.551, z: -2.4957, hx: 3.224, hz: 2.1075, floorY: 0, ceiling: 3.57 },
        { roomId: 'f0_kitchen_pantry', floorId: 0, kind: 'kitchen', x: 2.551, z: 2.1275, hx: 3.224, hz: 2.4757, floorY: 0, ceiling: 3.57 },
        { roomId: 'f1_upper_gallery', floorId: 1, kind: 'corridor', x: -3.244, z: 0, hx: 2.531, hz: 4.6031, floorY: 3.75, ceiling: 3.57 },
        { roomId: 'f1_guest_chamber', floorId: 1, kind: 'bedroom', x: 2.551, z: 0, hx: 3.224, hz: 4.6031, floorY: 3.75, ceiling: 3.57 },
        { roomId: 'f2_keeper_quarters', floorId: 2, kind: 'bedroom', x: -3.244, z: 0, hx: 2.531, hz: 4.6031, floorY: 7.5, ceiling: 3.57 },
        { roomId: 'f2_cellar_loft', floorId: 2, kind: 'storage', x: 2.551, z: 0, hx: 3.224, hz: 4.6031, floorY: 7.5, ceiling: 3.57 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0_0_1', kind: 'doorway', from: 'f0_common_hall', to: 'f0_taproom_counter', points: [[-1.7254, 0, -2.4957], [0.6166, 0, -2.4957]] },
        { id: 'door_plan_alt_f0_1_2', kind: 'doorway', from: 'f0_taproom_counter', to: 'f0_kitchen_pantry', points: [[2.551, 0, -1.2312], [2.551, 0, 0.6421]] },
        { id: 'door_plan_alt_f1_0_1', kind: 'doorway', from: 'f1_upper_gallery', to: 'f1_guest_chamber', points: [[-1.7254, 3.75, 0], [0.6166, 3.75, 0]] },
        { id: 'door_plan_alt_f2_0_1', kind: 'doorway', from: 'f2_keeper_quarters', to: 'f2_cellar_loft', points: [[-1.7254, 7.5, 0], [0.6166, 7.5, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_upper_gallery' },
        { id: 'stair_plan_alt_f1_f2', kind: 'stair', from: 'f1_upper_gallery', to: 'f2_keeper_quarters' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [-3.244, 0, 0] },
        { id: 'target_f0_taproom_counter', kind: 'room', at: [2.551, 0, -2.4957] },
        { id: 'target_f0_kitchen_pantry', kind: 'room', at: [2.551, 0, 2.1275] },
        { id: 'target_f1_upper_gallery', kind: 'room', at: [-3.244, 3.75, 0] },
        { id: 'target_f1_guest_chamber', kind: 'room', at: [2.551, 3.75, 0] },
        { id: 'target_f2_keeper_quarters', kind: 'room', at: [-3.244, 7.5, 0] },
        { id: 'target_f2_cellar_loft', kind: 'room', at: [2.551, 7.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _safeCtx = _origInspect ? {
    ...ctx,
    inspectGrid: (g, k = 'root') => {
      if (k === 'root' && g) _rootGrids.push(g);
      else _origInspect(g, k);
    },
  } : ctx;
  const _wrappedArgs = args.slice();
  if (ctxIdx >= 0) _wrappedArgs[ctxIdx] = _safeCtx;
  const handle = ctxIdx === 0 ? _buildRoomKitBase(entryId, _safeCtx) : _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || 0) * (best.dimY || 0) * (best.dimZ || 0);
    for (let i = 1; i < _rootGrids.length; i += 1) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || 0) * (cand.dimY || 0) * (cand.dimZ || 0);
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
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
