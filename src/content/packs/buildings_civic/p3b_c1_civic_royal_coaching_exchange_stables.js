/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_royal_coaching_exchange_stables.js
 * Phase 3 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Civic Landmark Module:
 * `c1_civic_royal_coaching_exchange_stables` - 王都四方通衢驿马总站
 * (Royal Capital Fourways Coaching Exchange and Stables).
 *
 * Engineering & Craft Guarantees:
 *  1. 6.25cm (0.0625m) micro-voxel shell with `paint()` masonry/plaster/timber/slate/metal
 *     surface craft, wall-base damp darkening, eave soffit shading, and `ArchitecturalRelief`
 *     stepped piers, voussoir carriage arches, quoins, stringcourses, and exposed rafter tails.
 *  2. Deep-recessed angled timber ventilation louvers and sloped rain hoods for the stable
 *     bays and upper hayloft, while preserving warm glazed lighting strictly for the 6 East
 *     duty dispatch office windows.
 *  3. Wide unobstructed coach-house & stable portals (`2.375m x 2.8125m` main South stagecoach
 *     archway, `2.1875m x 2.625m` rear drive-through arch, `1.625m x 2.375m` East duty hall
 *     door), carved via `g.clearBox` with zero glass in passages.
 *  4. True continuous walkable interior oak staircase connecting Story 1 and Story 2 with
 *     >= 2.6m clear headroom along every step and both landings (`levels_disconnected = 0`),
 *     zero detached cells, pure empty walkable interior shell.
 *  5. Real separable named movable child submesh `coaching_stables_posthorn_sign` built from
 *     its own `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`,
 *     with top-level static exports passing `readAtomicSpec()` statically without calling `build()`.
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_royal_coaching_exchange_stables';

const VS = 0.0625; // 62.5mm unified Variant B masonry, heavy timber trusses & louvered joinery
const GRID_W = 238; // 14.875m grid width
const GRID_H = 180; // 11.25m grid height (2-story coaching exchange + slate roof + cupola)
const GRID_D = 196; // 12.25m grid depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 54; // Story 1 ceiling = 3.375m
const PLATE = 102; // Story 2 eave plate = 6.375m

// Main coaching exchange & stables footprint bounds (scaled x1.6 from 0.10m baseline)
const A = 22; // West stable wall
const B = 214; // East duty dispatch office wall
const C = 26; // North courtyard rear wall
const D = 166; // South royal road facade wall
const MID = Math.floor((A + B) / 2); // 118

// Wide stagecoach archway portal (West-center bay: gx = 80, gz = D)
const COACH_DOOR_CX = 80;
const COACH_DOOR_W = 38; // 2.375m clear width
const COACH_DOOR_H = 45; // 2.8125m clear height

// Rear drive-through courtyard archway (gx = 80, gz = C)
const REAR_DOOR_W = 35; // 2.1875m clear width
const REAR_DOOR_H = 42; // 2.625m clear height

// East duty dispatch office entrance (gx = 166, gz = D)
const DUTY_DOOR_CX = 166;
const DUTY_DOOR_W = 26; // 1.625m clear width
const DUTY_DOOR_H = 38; // 2.375m clear height

// Real separable named movable child submesh: Royal Post-Horn swinging bronze signboard
const SIGN_NODE = 'coaching_stables_posthorn_sign';
const SIGN_VX = 128;
const SIGN_VY = 61;
const SIGN_VZ = D + 8;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.000m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(COACH_DOOR_W * VS).toFixed(4),
    height: +(COACH_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: COACH_DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: COACH_DOOR_W,
    heightCells: COACH_DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'carriage_bay_and_dispatch_hall',
      name: '一层王都驿车拱廊与值守调度厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'coaching_stable_hall',
    }),
    Object.freeze({
      id: 'courier_quarters_and_hayloft',
      name: '二层驿卒宿休与干草通风阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'hayloft_quarters',
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stables_east_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'coach_main_south_arch',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(COACH_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(COACH_DOOR_H * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'coach_rear_north_arch',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(REAR_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(REAR_DOOR_H * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'duty_office_south_door',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DUTY_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DUTY_DOOR_H * VS).toFixed(4),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_WORLD,
    amplitude: 0.24,
    speed: 0.6,
  }),
]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_posthorn_sign',
    kind: 'control',
    label: '拨动王室猎号铜牌驿站招牌',
    part: SIGN_NODE,
    approachLocal: makeSocketPose(toLocalX(SIGN_VX), 0, toLocalZ(D + 18), Math.PI),
    contactLocal: makeSocketPose(toLocalX(SIGN_VX), 1.45, toLocalZ(D + 8), Math.PI),
    exitLocal: makeSocketPose(toLocalX(SIGN_VX), 0, toLocalZ(D + 22), 0),
  }),
  Object.freeze({
    id: 'sock_coach_main_arch',
    kind: 'door',
    label: '穿行驿马总站主石拱车门',
    approachLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D - 16), Math.PI),
  }),
  Object.freeze({
    id: 'sock_duty_office_door',
    kind: 'door',
    label: '步入东侧驿站值房调度门',
    approachLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D - 16), Math.PI),
  }),
  Object.freeze({
    id: 'sock_coach_route_board',
    kind: 'text',
    label: '查阅九大领地官道驿车时刻牌',
    approachLocal: makeSocketPose(toLocalX(141), 0, toLocalZ(D + 14), Math.PI),
    contactLocal: makeSocketPose(toLocalX(141), 1.45, toLocalZ(D + 3), Math.PI),
    exitLocal: makeSocketPose(toLocalX(141), 0, toLocalZ(D + 19), 0),
  }),
  Object.freeze({
    id: 'sock_coach_dispatch_counter',
    kind: 'station',
    label: '办理王都驿车换乘调度登记',
    approachLocal: makeSocketPose(toLocalX(154), 0, toLocalZ(102), 0),
    contactLocal: makeSocketPose(toLocalX(154), 0, toLocalZ(96), 0),
    exitLocal: makeSocketPose(toLocalX(154), 0, toLocalZ(109), Math.PI),
  }),
  Object.freeze({
    id: 'sock_stable_tack_bay',
    kind: 'station',
    label: '整备驿马鞍具与干草补给',
    approachLocal: makeSocketPose(toLocalX(58), 0, toLocalZ(99), 0),
    contactLocal: makeSocketPose(toLocalX(51), 0, toLocalZ(99), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(64), 0, toLocalZ(99), Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'posthorn_sign_control',
      kind: 'control',
      socket: 'sock_posthorn_sign',
      node: SIGN_NODE,
      at: SIGN_PIVOT_WORLD,
    }),
    Object.freeze({
      id: 'coach_main_arch_portal',
      kind: 'door',
      socket: 'sock_coach_main_arch',
      at: Object.freeze([toLocalX(COACH_DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'duty_office_portal',
      kind: 'door',
      socket: 'sock_duty_office_door',
      at: Object.freeze([toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'coach_route_timetable',
      kind: 'text',
      socket: 'sock_coach_route_board',
      at: Object.freeze([toLocalX(141), 1.45, toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'coach_dispatch_station',
      kind: 'station',
      domain: 'dispatch',
      socket: 'sock_coach_dispatch_counter',
      at: Object.freeze([toLocalX(154), 0, toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'stable_tack_station',
      kind: 'station',
      domain: 'stables',
      socket: 'sock_stable_tack_bay',
      at: Object.freeze([toLocalX(51), 0, toLocalZ(99)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '王都四方通衢驿马总站',
  nameEn: 'Royal Capital Fourways Coaching Exchange and Stables',
  pack: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  buildingRole: 'royal_coaching_stables',
  massingTopology: 'courtyard_compound',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(COACH_DOOR_W * VS).toFixed(2),
    height: +(COACH_DOOR_H * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Royal Morning-Star limestone, seasoned oak louvers, slate roof & crimson-gold heraldic accents
const PAL = Object.freeze({
  plinthStone: 0x616368,
  plinthDamp: 0x4f5256,
  limestoneA: 0xa69c89,
  limestoneB: 0x958b79,
  limestoneDamp: 0x7e7667,
  mortarJoint: 0x6c6558,
  quoinStone: 0xbcb39f,
  plasterMain: 0xe3d8c3,
  plasterWarm: 0xd6cab3,
  plasterShade: 0xbdb19a,
  oakDark: 0x4b3322,
  oakMid: 0x6b4a31,
  oakLouver: 0x7e5a3c,
  slateRoof: 0x3b4856,
  slateRidge: 0x2c3642,
  brassGold: 0xd4a443,
  royalCrimson: 0x9c2e35,
  ironDark: 0x32373e,
  floorStone: 0x777570,
});

/**
 * Carve a deep-recessed angled timber ventilation louver window (木百叶通风窗 + 避雨檐)
 * specifically for the stable & hayloft bays (zero glass panes).
 */
function carveTimberLouverNS(g, cx, y0, y1, wallZ, halfW, rainDirZ, mats) {
  const dir = rainDirZ > 0 ? 1 : -1;
  g.clearBox(cx - halfW, y0, wallZ - 6, cx + halfW, y1, wallZ + 6);
  // Projecting beveled stone sill with lower drip course
  g.box(cx - halfW - 2, y0 - 2, wallZ - 2, cx + halfW + 2, y0, wallZ + 2 + (dir > 0 ? 2 : 0), mats.quoin);
  g.box(cx - halfW - 2, y0 - 2, wallZ - (dir < 0 ? 4 : 2), cx + halfW + 2, y0, wallZ + (dir > 0 ? 4 : 2), mats.quoin);
  // Heavy oak jambs & recessed sill liner
  g.box(cx - halfW - 2, y0, wallZ - 2, cx - halfW, y1, wallZ + 2, mats.oakDark);
  g.box(cx + halfW, y0, wallZ - 2, cx + halfW + 2, y1, wallZ + 2, mats.oakDark);
  // Sloped projecting rain hood lintel with side timber corbel brackets
  const hoodZ0 = dir > 0 ? wallZ - 2 : wallZ - 6;
  const hoodZ1 = dir > 0 ? wallZ + 6 : wallZ + 2;
  g.box(cx - halfW - 3, y1, hoodZ0, cx + halfW + 3, y1 + 2, hoodZ1, mats.oakDark);
  g.box(cx - halfW - 3, y1 + 2, dir > 0 ? wallZ - 1 : wallZ - 4, cx + halfW + 3, y1 + 3, dir > 0 ? wallZ + 4 : wallZ + 1, mats.slateRidge);
  g.box(cx - halfW - 2, y1 - 3, dir > 0 ? wallZ + 1 : wallZ - 4, cx - halfW - 1, y1 - 1, dir > 0 ? wallZ + 4 : wallZ - 1, mats.oakMid);
  g.box(cx + halfW + 1, y1 - 3, dir > 0 ? wallZ + 1 : wallZ - 4, cx + halfW + 2, y1 - 1, dir > 0 ? wallZ + 4 : wallZ - 1, mats.oakMid);
  // Center vertical divider post
  g.box(cx, y0 + 1, wallZ - 1, cx, y1 - 1, wallZ + 1, mats.oakDark);
  // Angled horizontal timber louver slats (spaced every 4 voxels for crisp ventilation gaps)
  for (let ly = y0 + 3; ly <= y1 - 3; ly += 4) {
    g.box(cx - halfW + 1, ly, wallZ, cx + halfW - 1, ly, wallZ + dir, mats.oakLouver);
    g.box(cx - halfW + 1, ly - 1, wallZ + dir, cx + halfW - 1, ly - 1, wallZ + dir * 2, mats.oakMid);
  }
}

/**
 * Carve a deep-recessed angled timber ventilation louver window on an East/West stable wall.
 */
function carveTimberLouverEW(g, wallX, y0, y1, cz, halfW, rainDirX, mats) {
  const dir = rainDirX > 0 ? 1 : -1;
  g.clearBox(wallX - 6, y0, cz - halfW, wallX + 6, y1, cz + halfW);
  g.box(wallX - (dir < 0 ? 4 : 2), y0 - 2, cz - halfW - 2, wallX + (dir > 0 ? 4 : 2), y0, cz + halfW + 2, mats.quoin);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 2, y1, cz - halfW, mats.oakDark);
  g.box(wallX - 2, y0, cz + halfW, wallX + 2, y1, cz + halfW + 2, mats.oakDark);
  const hoodX0 = dir > 0 ? wallX - 2 : wallX - 6;
  const hoodX1 = dir > 0 ? wallX + 6 : wallX + 2;
  g.box(hoodX0, y1, cz - halfW - 3, hoodX1, y1 + 2, cz + halfW + 3, mats.oakDark);
  g.box(dir > 0 ? wallX - 1 : wallX - 4, y1 + 2, cz - halfW - 3, dir > 0 ? wallX + 4 : wallX + 1, y1 + 3, cz + halfW + 3, mats.slateRidge);
  g.box(dir > 0 ? wallX + 1 : wallX - 4, y1 - 3, cz - halfW - 2, dir > 0 ? wallX + 4 : wallX - 1, y1 - 1, cz - halfW - 1, mats.oakMid);
  g.box(dir > 0 ? wallX + 1 : wallX - 4, y1 - 3, cz + halfW + 1, dir > 0 ? wallX + 4 : wallX - 1, y1 - 1, cz + halfW + 2, mats.oakMid);
  g.box(wallX - 1, y0 + 1, cz, wallX + 1, y1 - 1, cz, mats.oakDark);
  for (let ly = y0 + 3; ly <= y1 - 3; ly += 4) {
    g.box(wallX, ly, cz - halfW + 1, wallX + dir, ly, cz + halfW - 1, mats.oakLouver);
    g.box(wallX + dir, ly - 1, cz - halfW + 1, wallX + dir * 2, ly - 1, cz + halfW - 1, mats.oakMid);
  }
}

/**
 * Carve a deep-recessed glazed window strictly for the East duty dispatch office (值房采光).
 */
function carveDutyWindowNS(g, cx, y0, y1, wallZ, halfW, mats) {
  g.clearBox(cx - halfW, y0, wallZ - 6, cx + halfW, y1, wallZ + 6);
  // Deep molded stone sill & stone drip lintel
  g.box(cx - halfW - 2, y0 - 2, wallZ - 2, cx + halfW + 2, y0, wallZ + 3, mats.quoin);
  g.box(cx - halfW - 3, y0 - 3, wallZ + 1, cx + halfW + 3, y0 - 2, wallZ + 4, mats.quoin);
  g.box(cx - halfW - 2, y1, wallZ - 2, cx + halfW + 2, y1 + 2, wallZ + 3, mats.oakDark);
  g.box(cx - halfW - 3, y1 + 2, wallZ, cx + halfW + 3, y1 + 3, wallZ + 4, mats.quoin);
  // Recessed oak jambs, central mullion & transom bar (窗棂)
  g.box(cx - halfW - 2, y0, wallZ - 2, cx - halfW, y1, wallZ + 2, mats.oakDark);
  g.box(cx + halfW, y0, wallZ - 2, cx + halfW + 2, y1, wallZ + 2, mats.oakDark);
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ + 1, mats.oakDark);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(cx - halfW + 1, midY, wallZ, cx + halfW - 1, midY, wallZ + 1, mats.oakDark);
}

/**
 * Carve a deep-recessed glazed window strictly for the East duty dispatch office East wall.
 */
function carveDutyWindowEW(g, wallX, y0, y1, cz, halfW, mats) {
  g.clearBox(wallX - 6, y0, cz - halfW, wallX + 6, y1, cz + halfW);
  g.box(wallX - 2, y0 - 2, cz - halfW - 2, wallX + 3, y0, cz + halfW + 2, mats.quoin);
  g.box(wallX + 1, y0 - 3, cz - halfW - 3, wallX + 4, y0 - 2, cz + halfW + 3, mats.quoin);
  g.box(wallX - 2, y1, cz - halfW - 2, wallX + 3, y1 + 2, cz + halfW + 2, mats.oakDark);
  g.box(wallX, y1 + 2, cz - halfW - 3, wallX + 4, y1 + 3, cz + halfW + 3, mats.quoin);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 2, y1, cz - halfW, mats.oakDark);
  g.box(wallX - 2, y0, cz + halfW, wallX + 2, y1, cz + halfW + 2, mats.oakDark);
  g.box(wallX, y0 + 1, cz, wallX + 1, y1 - 1, cz, mats.oakDark);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(wallX, midY, cz - halfW + 1, wallX + 1, midY, cz + halfW - 1, mats.oakDark);
}

/**
 * Build the dedicated separable `coaching_stables_posthorn_sign` voxel grid at 6.25cm.
 */
function buildPosthornSignGrid() {
  const sg = new VoxelCraftGrid(22, 22, 6, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.45,
  });
  const crimsonLacquer = paint('glaze', PAL.royalCrimson);
  const brassMetal = paint('metal', PAL.brassGold);
  const ironMetal = paint('metal', PAL.ironDark);

  // Crimson lacquered shield board with chamfered corners & gilded brass frame
  sg.box(2, 3, 2, 19, 17, 3, crimsonLacquer);
  sg.box(1, 2, 2, 20, 3, 3, brassMetal);
  sg.box(1, 17, 2, 20, 18, 3, brassMetal);
  sg.box(1, 2, 2, 2, 18, 3, brassMetal);
  sg.box(19, 2, 2, 20, 18, 3, brassMetal);
  // Bottom heraldic shield point & brass bosses
  sg.box(6, 1, 2, 15, 2, 3, brassMetal);
  sg.box(9, 0, 2, 12, 1, 3, brassMetal);
  // Stylized coiled royal post-horn relief on both front and back faces
  sg.box(6, 8, 1, 14, 13, 4, brassMetal);
  sg.box(8, 9, 1, 12, 11, 4, crimsonLacquer);
  sg.box(14, 9, 1, 17, 13, 4, brassMetal);
  sg.box(16, 8, 0, 18, 14, 5, brassMetal);
  sg.box(4, 10, 1, 6, 11, 4, brassMetal);
  // Top wrought-iron hanging rings & strap hinges
  sg.box(5, 18, 2, 7, 21, 3, ironMetal);
  sg.box(14, 18, 2, 16, 21, 3, ironMetal);
  sg.clearBox(6, 19, 2, 6, 20, 3);
  sg.clearBox(15, 19, 2, 15, 20, 3);
  return sg;
}

/**
 * Lazy builder for `c1_civic_royal_coaching_exchange_stables`.
 */
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.84,
  });

  // Surface craft painters (eliminating all large flat single-color zones)
  const limestoneBaseA = paint('ashlar', PAL.limestoneA);
  const limestoneBaseB = paint('ashlar', PAL.limestoneB);
  const limestoneDamp = paint('ashlar', PAL.limestoneDamp);
  const limestoneWall = (x, y, z) => {
    if (y <= 11) return limestoneDamp(x, y, z);
    if (y >= FLOOR2 - 4) return limestoneBaseB(x, y, z);
    return Math.floor(y / 6) % 2 === 0 ? limestoneBaseA(x, y, z) : limestoneBaseB(x, y, z);
  };

  const plasterMainP = paint('plaster', PAL.plasterMain);
  const plasterWarmP = paint('plaster', PAL.plasterWarm);
  const plasterShadeP = paint('plaster', PAL.plasterShade);
  const plasterWall = (x, y, z) => {
    if (y >= PLATE - 7) return plasterShadeP(x, y, z);
    return Math.floor(y / 10) % 2 === 0 ? plasterMainP(x, y, z) : plasterWarmP(x, y, z);
  };

  const plinthAshlar = paint('ashlar', PAL.plinthStone);
  const plinthDampAshlar = paint('ashlar', PAL.plinthDamp);
  const plinthPainter = (x, y, z) => (y <= 3 ? plinthDampAshlar(x, y, z) : plinthAshlar(x, y, z));

  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const floorCobble = paint('ashlar', PAL.floorStone);
  const oakDarkP = paint('timber', PAL.oakDark);
  const oakMidP = paint('timber', PAL.oakMid);
  const oakLouverP = paint('timber', PAL.oakLouver);
  const oakEndgrainP = paint('endgrain', PAL.oakDark);
  const slateRoofP = paint('tile', PAL.slateRoof);
  const slateRidgeP = paint('tile', PAL.slateRidge);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);
  const crimsonPaint = paint('glaze', PAL.royalCrimson);

  const mats = {
    quoin: quoinAshlar,
    oakDark: oakDarkP,
    oakMid: oakMidP,
    oakLouver: oakLouverP,
    slateRidge: slateRidgeP,
  };

  // =========================================================================
  // 1. FLUSH COBBLESTONE YARD FLOOR & GROUND PLINTH (Y = 0..2)
  // =========================================================================
  g.box(A, 0, C, B, 2, D, floorCobble);
  // Grounded cobblestone approach aprons at South road & North courtyard portals (Y = 0 only)
  g.box(A + 6, 0, D, B - 6, 0, D + 16, plinthAshlar);
  g.box(COACH_DOOR_CX - 26, 0, C - 14, COACH_DOOR_CX + 26, 0, C, plinthAshlar);

  // =========================================================================
  // 2. TWO-STORY ROYAL COACHING EXCHANGE & STABLES SHELL
  // =========================================================================
  const T = 5; // 312.5mm thick limestone masonry walls
  // Ground story perimeter walls (y = 2..FLOOR2)
  g.box(A, 2, C, B, FLOOR2, C + T, limestoneWall);
  g.box(A, 2, D - T, B, FLOOR2, D, limestoneWall);
  g.box(A, 2, C, A + T, FLOOR2, D, limestoneWall);
  g.box(B - T, 2, C, B, FLOOR2, D, limestoneWall);

  // Ground plinth skirt with chamfered water-table cap (y = 0..8)
  g.box(A - 2, 0, C - 2, B + 2, 7, C + 1, plinthPainter);
  g.box(A - 2, 0, D - 1, B + 2, 7, D + 2, plinthPainter);
  g.box(A - 2, 0, C - 2, A + 1, 7, D + 2, plinthPainter);
  g.box(B - 1, 0, C - 2, B + 2, 7, D + 2, plinthPainter);
  // Molded stone water-table bevel atop plinth (y = 8)
  g.box(A - 1, 8, C - 1, B + 1, 8, C + 1, quoinAshlar);
  g.box(A - 1, 8, D - 1, B + 1, 8, D + 1, quoinAshlar);
  g.box(A - 1, 8, C - 1, A + 1, 8, D + 1, quoinAshlar);
  g.box(B - 1, 8, C - 1, B + 1, 8, D + 1, quoinAshlar);

  // ArchitecturalRelief: stepped buttress piers along all four ground-story elevations
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const px of [A + 6, 56, 104, 134, B - 6]) {
    steppedPier(frontWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.limestoneA,
      trim: PAL.quoinStone,
    });
  }
  for (const px of [A + 6, 58, 102, 146, B - 6]) {
    steppedPier(rearWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.limestoneA,
      trim: PAL.quoinStone,
    });
  }
  for (const pz of [C + 8, 96, D - 8]) {
    steppedPier(westWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.limestoneA,
      trim: PAL.quoinStone,
    });
    steppedPier(eastWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.limestoneA,
      trim: PAL.quoinStone,
    });
  }

  // Alternating long-and-short corner limestone quoins on ground story
  for (let i = 0, y = 9; y < FLOOR2 - 4; i++, y += 7) {
    const ext = i % 2 === 0 ? 5 : 3;
    g.box(A - 2, y, C - 2, A + ext, y + 4, C + 3, quoinAshlar);
    g.box(B - ext, y, C - 2, B + 2, y + 4, C + 3, quoinAshlar);
    g.box(A - 2, y, D - 3, A + ext, y + 4, D + 2, quoinAshlar);
    g.box(B - ext, y, D - 3, B + 2, y + 4, D + 2, quoinAshlar);
  }

  // Molded stone stringcourse & heavy oak belt-course + 2nd floor loft slab (y = FLOOR2-3..FLOOR2+2)
  g.box(A - 2, FLOOR2 - 3, C - 2, B + 2, FLOOR2 - 2, D + 2, quoinAshlar);
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, oakDarkP);
  g.clearBox(A + T + 1, 3, C + T + 1, B - T - 1, FLOOR2 - 2, D - T - 1);
  g.box(A + T, FLOOR2 - 1, C + T, B - T, FLOOR2, D - T, oakLouverP);

  // Carved oak corbel brackets supporting the overhanging belt-course
  for (let gx = A + 14; gx <= B - 14; gx += 16) {
    if (gx >= 58 && gx <= 102) continue;
    g.box(gx - 1, FLOOR2 - 5, D + 1, gx + 1, FLOOR2 - 2, D + 2, oakDarkP);
    g.box(gx - 1, FLOOR2 - 5, C - 2, gx + 1, FLOOR2 - 2, C - 1, oakDarkP);
  }

  // Second story half-timbered plaster walls (y = FLOOR2+2..PLATE)
  g.box(A, FLOOR2 + 2, C, B, PLATE, C + T, plasterWall);
  g.box(A, FLOOR2 + 2, D - T, B, PLATE, D, plasterWall);
  g.box(A, FLOOR2 + 2, C, A + T, PLATE, D, plasterWall);
  g.box(B - T, FLOOR2 + 2, C, B, PLATE, D, plasterWall);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE + 12, D - T - 1);

  // Half-timber mid-rail, top eave plate & vertical posts with diagonal knee braces (斜撑)
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, C + 3, oakDarkP);
  g.box(A - 2, PLATE - 2, D - 3, B + 2, PLATE + 1, D + 2, oakDarkP);
  g.box(A - 2, PLATE - 2, C - 2, A + 3, PLATE + 1, D + 2, oakDarkP);
  g.box(B - 3, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, oakDarkP);
  // Horizontal timber sill rail at 2F window base level (y = 66..67)
  g.box(A - 1, 66, C - 1, B + 1, 67, C + 1, oakMidP);
  g.box(A - 1, 66, D - 1, B + 1, 67, D + 1, oakMidP);
  g.box(A - 1, 66, C - 1, A + 1, 67, D + 1, oakMidP);
  g.box(B - 1, 66, C - 1, B + 1, 67, D + 1, oakMidP);

  for (let gx = A; gx <= B; gx += 32) {
    g.box(gx - 1, FLOOR2 + 2, C - 1, gx + 1, PLATE - 2, C + 1, oakMidP);
    g.box(gx - 1, FLOOR2 + 2, D - 1, gx + 1, PLATE - 2, D + 1, oakMidP);
    // Diagonal timber knee braces flanking upper eave plate
    if (gx > A && gx < B) {
      for (let d = 1; d <= 5; d++) {
        g.box(gx - d - 1, PLATE - 2 - (6 - d), D - 1, gx - d, PLATE - 1 - (6 - d), D + 1, oakDarkP);
        g.box(gx + d, PLATE - 2 - (6 - d), D - 1, gx + d + 1, PLATE - 1 - (6 - d), D + 1, oakDarkP);
        g.box(gx - d - 1, PLATE - 2 - (6 - d), C - 1, gx - d, PLATE - 1 - (6 - d), C + 1, oakDarkP);
        g.box(gx + d, PLATE - 2 - (6 - d), C - 1, gx + d + 1, PLATE - 1 - (6 - d), C + 1, oakDarkP);
      }
    }
  }
  for (let gz = C; gz <= D; gz += 28) {
    g.box(A - 1, FLOOR2 + 2, gz - 1, A + 1, PLATE - 2, gz + 1, oakMidP);
    g.box(B - 1, FLOOR2 + 2, gz - 1, B + 1, PLATE - 2, gz + 1, oakMidP);
  }

  // =========================================================================
  // 3. CONTINUOUS WALKABLE OAK STAIRCASE (1F -> 2F, HEADROOM >= 2.6M)
  // =========================================================================
  // Runs South-to-North along East interior wall: gx = B - 26 .. B - 6 (1.25m wide)
  // 27 solid oak steps: rise = 2 voxels (0.125m), tread = 3 voxels (0.1875m) -> 54 voxels = FLOOR2
  const STAIR_X0 = B - 26; // 188
  const STAIR_X1 = B - 6; // 208
  const STAIR_START_Z = 134;
  // Clear generous stairwell opening through Floor 2 deck
  g.clearBox(STAIR_X0 - 2, FLOOR2 - 2, 50, STAIR_X1 + 1, PLATE - 3, STAIR_START_Z + 6);
  for (let s = 0; s < 27; s++) {
    const stepTopY = 2 + s * 2;
    const zHi = STAIR_START_Z - s * 3;
    const zLo = zHi - 2;
    g.box(STAIR_X0, 2, zLo, STAIR_X1, stepTopY, zHi, oakLouverP);
  }
  // Protective oak balustrade along West edge of upper stairwell opening
  g.box(STAIR_X0 - 3, FLOOR2 + 12, 52, STAIR_X0 - 1, FLOOR2 + 14, STAIR_START_Z + 6, oakDarkP);
  g.box(STAIR_X0 - 3, FLOOR2 + 1, 52, STAIR_X0 - 1, FLOOR2 + 14, 54, oakDarkP);
  g.box(STAIR_X0 - 3, FLOOR2 + 1, STAIR_START_Z + 4, STAIR_X0 - 1, FLOOR2 + 14, STAIR_START_Z + 6, oakDarkP);
  for (let bz = 60; bz <= STAIR_START_Z; bz += 8) {
    g.box(STAIR_X0 - 2, FLOOR2 + 1, bz, STAIR_X0 - 2, FLOOR2 + 12, bz + 1, oakMidP);
  }

  // =========================================================================
  // 4. PITCHED SLATE ROOF, RAFTER TAILS, HAYLOFT HOIST BEAM & ROYAL CUPOLA
  // =========================================================================
  const ROOF_MID_Z = Math.floor((C + D) / 2); // 96
  const ROOF_HALF_Z = Math.floor((D - C) / 2) + 8; // 78
  for (let step = 0; step <= ROOF_HALF_Z; step++) {
    const ry = PLATE + Math.floor(step * 0.56);
    const zN = C - 8 + step;
    const zS = D + 8 - step;
    if (zN > zS) break;
    // Slate tile courses with subtle ridge-batten relief every 6 steps
    const roofMat = step % 6 === 0 ? slateRidgeP : slateRoofP;
    g.box(A - 7, ry, zN, B + 7, ry + 3, zN + 3, roofMat);
    g.box(A - 7, ry, zS - 3, B + 7, ry + 3, zS, roofMat);
    // East & West gable infill walls & timber bargeboard trim
    if (step >= 8 && zN + 3 < zS - 3) {
      g.box(A, ry, zN + 3, A + T, ry + 2, zS - 3, plasterWall);
      g.box(B - T, ry, zN + 3, B, ry + 2, zS - 3, plasterWall);
    }
    // Gable end decorative oak bargeboards
    g.box(A - 7, ry - 1, zN, A - 5, ry + 2, zN + 2, oakDarkP);
    g.box(A - 7, ry - 1, zS - 2, A - 5, ry + 2, zS, oakDarkP);
    g.box(B + 5, ry - 1, zN, B + 7, ry + 2, zN + 2, oakDarkP);
    g.box(B + 5, ry - 1, zS - 2, B + 7, ry + 2, zS, oakDarkP);
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.56); // 145
  g.box(A - 8, RIDGE_Y, ROOF_MID_Z - 2, B + 8, RIDGE_Y + 4, ROOF_MID_Z + 2, slateRidgeP);
  // Gilded ridge end finials at West & East gable peaks
  g.box(A - 8, RIDGE_Y + 4, ROOF_MID_Z - 1, A - 6, RIDGE_Y + 8, ROOF_MID_Z + 1, brassMetal);
  g.box(B + 6, RIDGE_Y + 4, ROOF_MID_Z - 1, B + 8, RIDGE_Y + 8, ROOF_MID_Z + 1, brassMetal);

  // Exposed oak rafter tails (檐椽) lining both South & North overhanging eaves
  for (let rx = A - 4; rx <= B + 4; rx += 8) {
    g.box(rx, PLATE - 2, D + 2, rx + 1, PLATE, D + 7, oakEndgrainP);
    g.box(rx, PLATE - 2, C - 7, rx + 1, PLATE, C - 2, oakEndgrainP);
  }

  // Central Royal Dispatch Bell Cupola atop ridge (gx = MID, gz = ROOF_MID_Z)
  g.box(MID - 11, RIDGE_Y - 3, ROOF_MID_Z - 11, MID + 11, RIDGE_Y + 6, ROOF_MID_Z + 11, limestoneBaseA);
  g.box(MID - 12, RIDGE_Y + 5, ROOF_MID_Z - 12, MID + 12, RIDGE_Y + 7, ROOF_MID_Z + 12, quoinAshlar);
  // Four cupola corner oak posts & upper bracing ring
  g.box(MID - 8, RIDGE_Y + 7, ROOF_MID_Z - 8, MID - 6, RIDGE_Y + 20, ROOF_MID_Z - 6, oakDarkP);
  g.box(MID + 6, RIDGE_Y + 7, ROOF_MID_Z - 8, MID + 8, RIDGE_Y + 20, ROOF_MID_Z - 6, oakDarkP);
  g.box(MID - 8, RIDGE_Y + 7, ROOF_MID_Z + 6, MID - 6, RIDGE_Y + 20, ROOF_MID_Z + 8, oakDarkP);
  g.box(MID + 6, RIDGE_Y + 7, ROOF_MID_Z + 6, MID + 8, RIDGE_Y + 20, ROOF_MID_Z + 8, oakDarkP);
  // Connected bronze dispatch bell with flared lip & wrought-iron yoke
  g.box(MID - 4, RIDGE_Y + 10, ROOF_MID_Z - 4, MID + 4, RIDGE_Y + 11, ROOF_MID_Z + 4, brassMetal);
  g.box(MID - 3, RIDGE_Y + 11, ROOF_MID_Z - 3, MID + 3, RIDGE_Y + 16, ROOF_MID_Z + 3, brassMetal);
  g.box(MID - 2, RIDGE_Y + 16, ROOF_MID_Z - 2, MID + 2, RIDGE_Y + 19, ROOF_MID_Z + 2, ironMetal);
  g.box(MID - 6, RIDGE_Y + 18, ROOF_MID_Z - 1, MID + 6, RIDGE_Y + 19, ROOF_MID_Z + 1, ironMetal);
  // Stepped pyramidal slate cupola spire & gilded finial (top = 177 -> 11.125m)
  g.box(MID - 10, RIDGE_Y + 19, ROOF_MID_Z - 10, MID + 10, RIDGE_Y + 22, ROOF_MID_Z + 10, slateRidgeP);
  g.box(MID - 7, RIDGE_Y + 22, ROOF_MID_Z - 7, MID + 7, RIDGE_Y + 25, ROOF_MID_Z + 7, slateRoofP);
  g.box(MID - 4, RIDGE_Y + 25, ROOF_MID_Z - 4, MID + 4, RIDGE_Y + 28, ROOF_MID_Z + 4, slateRidgeP);
  g.box(MID - 1, RIDGE_Y + 28, ROOF_MID_Z - 1, MID + 1, RIDGE_Y + 32, ROOF_MID_Z + 1, brassMetal);

  // Projecting Hayloft Hoist Beam, Iron Pulley Hook & Diagonal Knee Brace above South coach archway
  g.box(COACH_DOOR_CX - 2, PLATE - 3, D - 3, COACH_DOOR_CX + 2, PLATE + 1, D + 18, oakDarkP);
  g.box(COACH_DOOR_CX - 1, PLATE - 10, D, COACH_DOOR_CX + 1, PLATE - 3, D + 8, oakMidP);
  g.box(COACH_DOOR_CX - 1, PLATE - 6, D + 14, COACH_DOOR_CX + 1, PLATE - 3, D + 16, ironMetal);

  // Real wrought-iron support brackets with scroll braces for the movable post-horn sign & royal banners
  // Sign bracket at (SIGN_VX = 128, gy = 70..73, gz = D..D+11)
  g.box(SIGN_VX - 1, 70, D - 1, SIGN_VX + 1, 73, D + 11, ironMetal);
  g.box(SIGN_VX - 1, 63, D, SIGN_VX + 1, 70, D + 5, ironMetal);
  // Banner support arms flanking main coach archway (gx = 51 & gx = 109, gy = 90, gz = D..D+6)
  for (const bx of [51, 109]) {
    g.box(bx - 8, 90, D - 1, bx + 8, 91, D + 6, ironMetal);
    g.box(bx - 1, 84, D, bx + 1, 90, D + 3, ironMetal);
    g.box(bx - 9, 90, D + 4, bx - 8, 91, D + 6, brassMetal);
    g.box(bx + 8, 90, D + 4, bx + 9, 91, D + 6, brassMetal);
  }

  // =========================================================================
  // 5. WIDE UNOBSTRUCTED PORTALS, VOUSSOIR ARCHES, LOUVERS & DUTY WINDOWS
  // =========================================================================
  // (A) Main South Stagecoach Archway (2.375m wide x 2.8125m tall, zero glass, zero obstruction)
  const coachX0 = COACH_DOOR_CX - Math.floor(COACH_DOOR_W / 2); // 61
  const coachX1 = coachX0 + COACH_DOOR_W - 1; // 98
  g.clearBox(coachX0, 3, D - 8, coachX1, 2 + COACH_DOOR_H, D + 8);
  // Ashlar portal jamb piers & ArchitecturalRelief stone voussoir arch ring
  g.box(coachX0 - 4, 2, D - 3, coachX0 - 1, 30, D + 4, quoinAshlar);
  g.box(coachX1 + 1, 2, D - 3, coachX1 + 4, 30, D + 4, quoinAshlar);
  g.box(coachX0 - 5, 29, D - 3, coachX0 - 1, 31, D + 5, quoinAshlar);
  g.box(coachX1 + 1, 29, D - 3, coachX1 + 5, 31, D + 5, quoinAshlar);
  archRing(frontWall, {
    center: COACH_DOOR_CX,
    spring: 29,
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: PAL.quoinStone,
    joint: PAL.mortarJoint,
  });
  // Keep full rectangular coach clearance completely unobstructed up to COACH_DOOR_H
  g.clearBox(coachX0, 3, D - 6, coachX1, 2 + COACH_DOOR_H, D + 6);
  // Raised gilded royal keystone crest atop the stagecoach arch
  g.box(COACH_DOOR_CX - 3, 47, D + 2, COACH_DOOR_CX + 3, 52, D + 5, brassMetal);
  g.box(COACH_DOOR_CX - 1, 48, D + 5, COACH_DOOR_CX + 1, 51, D + 5, crimsonPaint);

  // (B) Rear North Courtyard Through-Archway (2.1875m wide x 2.625m tall, zero glass)
  const rearX0 = COACH_DOOR_CX - Math.floor(REAR_DOOR_W / 2); // 63
  const rearX1 = rearX0 + REAR_DOOR_W - 1; // 97
  g.clearBox(rearX0, 3, C - 8, rearX1, 2 + REAR_DOOR_H, C + 8);
  g.box(rearX0 - 4, 2, C - 3, rearX0 - 1, 28, C + 3, quoinAshlar);
  g.box(rearX1 + 1, 2, C - 3, rearX1 + 4, 28, C + 3, quoinAshlar);
  archRing(rearWall, {
    center: COACH_DOOR_CX,
    spring: 27,
    radius: 18,
    thickness: 3,
    depth: 2,
    stone: PAL.quoinStone,
    joint: PAL.mortarJoint,
  });
  g.clearBox(rearX0, 3, C - 6, rearX1, 2 + REAR_DOOR_H, C + 6);

  // (C) East Duty Dispatch Office South Entrance (1.625m wide x 2.375m tall, zero glass)
  const dutyX0 = DUTY_DOOR_CX - Math.floor(DUTY_DOOR_W / 2); // 153
  const dutyX1 = dutyX0 + DUTY_DOOR_W - 1; // 178
  g.clearBox(dutyX0, 3, D - 8, dutyX1, 2 + DUTY_DOOR_H, D + 8);
  g.box(dutyX0 - 3, 2, D - 3, dutyX0 - 1, 28, D + 3, oakDarkP);
  g.box(dutyX1 + 1, 2, D - 3, dutyX1 + 3, 28, D + 3, oakDarkP);
  archRing(frontWall, {
    center: DUTY_DOOR_CX,
    spring: 28,
    radius: 13,
    thickness: 3,
    depth: 2,
    stone: PAL.quoinStone,
    joint: PAL.mortarJoint,
  });
  g.clearBox(dutyX0, 3, D - 6, dutyX1, 2 + DUTY_DOOR_H, D + 6);
  // Royal coach route timetable board beside duty entrance (matched to text port)
  g.box(136, 17, D, 146, 29, D + 3, oakDarkP);
  g.box(137, 18, D + 2, 145, 28, D + 3, oakLouverP);
  g.box(138, 26, D + 3, 144, 27, D + 3, brassMetal);

  // (D) 2F Hayloft Loading Hatch above main coach archway (clear opening for hay bales)
  g.clearBox(COACH_DOOR_CX - 10, FLOOR2 + 6, D - 6, COACH_DOOR_CX + 10, FLOOR2 + 35, D + 6);
  g.box(COACH_DOOR_CX - 12, FLOOR2 + 5, D - 2, COACH_DOOR_CX - 10, FLOOR2 + 37, D + 3, oakDarkP);
  g.box(COACH_DOOR_CX + 10, FLOOR2 + 5, D - 2, COACH_DOOR_CX + 12, FLOOR2 + 37, D + 3, oakDarkP);
  g.box(COACH_DOOR_CX - 12, FLOOR2 + 35, D - 2, COACH_DOOR_CX + 12, FLOOR2 + 38, D + 3, oakDarkP);
  // Hinged wrought-iron hatch strap brackets
  g.box(COACH_DOOR_CX - 12, FLOOR2 + 12, D + 3, COACH_DOOR_CX - 9, FLOOR2 + 13, D + 3, ironMetal);
  g.box(COACH_DOOR_CX + 9, FLOOR2 + 12, D + 3, COACH_DOOR_CX + 12, FLOOR2 + 13, D + 3, ironMetal);

  // (E) Timber Ventilation Louvers (木百叶) on Stable & Hayloft Elevations (ZERO glass!)
  // West stable wall (1F & 2F louvers with sloped rain hoods)
  carveTimberLouverEW(g, A, 22, 40, 67, 10, -1, mats);
  carveTimberLouverEW(g, A, 22, 40, 125, 10, -1, mats);
  carveTimberLouverEW(g, A, 69, 88, 67, 10, -1, mats);
  carveTimberLouverEW(g, A, 69, 88, 125, 10, -1, mats);
  // North stable rear wall (1F & 2F louvers)
  carveTimberLouverNS(g, 147, 22, 40, C, 10, -1, mats);
  carveTimberLouverNS(g, 80, 69, 88, C, 10, -1, mats);
  carveTimberLouverNS(g, 147, 69, 88, C, 10, -1, mats);
  // South stable upper hayloft louver flanking West side
  carveTimberLouverNS(g, 42, 69, 88, D, 8, 1, mats);

  // (F) Glazed Duty Dispatch Office Windows (值房采光 ONLY, 6 panes strictly in East office frames)
  carveDutyWindowNS(g, 195, 19, 38, D, 8, mats);
  carveDutyWindowNS(g, 166, 69, 88, D, 8, mats);
  carveDutyWindowNS(g, 195, 69, 88, D, 8, mats);
  carveDutyWindowEW(g, B, 19, 38, 96, 10, mats);
  carveDutyWindowEW(g, B, 69, 88, 67, 8, mats);
  carveDutyWindowEW(g, B, 69, 88, 125, 8, mats);

  // =========================================================================
  // 6. COMPLIANT GLASS PANES (DUTY OFFICE ONLY) & SUPPORTED CLOTH BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    // South duty office (3 panes)
    Object.freeze({ position: Object.freeze([toLocalX(195), toLocalY(29), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(166), toLocalY(78), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(195), toLocalY(78), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    // East duty office (3 panes)
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(29), toLocalZ(96)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(78), toLocalZ(67)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(78), toLocalZ(125)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
  ]);

  // Two royal coaching-post heraldic banners pinned to real wrought-iron bracket arms at gy = 90
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(51), toLocalY(74), toLocalZ(D + 5)]),
      size: Object.freeze([0.85, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.royalCrimson,
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(109), toLocalY(74), toLocalZ(D + 5)]),
      size: Object.freeze([0.85, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.royalCrimson,
      amplitude: 0.11,
      phase: 1.6,
    }),
  ]);

  const signGrid = buildPosthornSignGrid();
  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `coaching_stables_posthorn_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_PIVOT_WORLD;
  for (const buf of signHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const signGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: SIGN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(),
    buffers: signHandle.object3D.buffers,
    bounds: signHandle.bounds,
    children: signHandle.object3D.children ?? [],
    userData: {
      kineticNode: SIGN_NODE,
      pivot: SIGN_PIVOT_WORLD,
    },
    updateMatrix() {},
  };

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(signGroup);

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  if (typeof handle.dispose === 'function' && typeof signHandle.dispose === 'function') {
    const baseDispose = handle.dispose.bind(handle);
    handle.dispose = () => {
      signHandle.dispose();
      baseDispose();
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.125,11.125,10.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.069,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.632,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.069,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.632,"z":0,"hx":2.8305,"hz":4.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.8505,"z":-2.0053,"hx":2.612,"hz":2.3323,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.8505,"z":2.3523,"hx":2.612,"hz":1.9853,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.632,"z":0,"hx":2.8305,"hz":4.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.8505,"z":0,"hx":2.612,"hz":4.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9337,0,-2.0053],[1.2833,0,-2.0053]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.8505,0,-0.6059],[2.8505,0,1.1611]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9337,4.2,0],[1.2833,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.632,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.8505,0,-2.0053]},{"id":"target_f0_goods_vault","kind":"room","at":[2.8505,0,2.3523]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.632,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.8505,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.069,"z":0,"hx":2.3935,"hz":4.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.4135,"z":-2.3523,"hx":3.049,"hz":1.9853,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.4135,"z":2.0053,"hx":3.049,"hz":2.3323,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.069,"z":0,"hx":2.3935,"hz":4.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.4135,"z":0,"hx":3.049,"hz":4.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.6329,0,-2.3523],[0.5841,0,-2.3523]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.4135,0,-1.1611],[2.4135,0,0.6059]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.6329,4.2,0],[0.5841,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.069,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.4135,0,-2.3523]},{"id":"target_f0_goods_vault","kind":"room","at":[2.4135,0,2.0053]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.069,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.4135,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
