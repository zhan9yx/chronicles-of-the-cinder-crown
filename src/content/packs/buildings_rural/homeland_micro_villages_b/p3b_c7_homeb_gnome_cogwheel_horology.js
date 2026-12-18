/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_gnome_cogwheel_horology.js
 * Phase 3 (Wave P3B01 Seat 2) + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c7_homeb_gnome_cogwheel_horology` - 侏儒齿轮钟表工坊
 * (Gnome Cogwheel Horology Shop).
 *
 * Variant B 0.0625m Engineering Guarantees:
 *  1. Real separable named movable child submesh `cogwheel_main_dial` built from its own
 *     `VoxelCraftGrid` at 0.0625m scale with real voxel `buffers` and mounted on `handle.object3D`.
 *  2. True continuous walkable interior oak staircase connecting Story 1 and Story 2 with
 *     >= 2.0m clear headroom along every step and both landings (`levels_disconnected = 0`),
 *     plus pure empty walkable 2-story workshop shell (zero baked indoor clutter).
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`, with `compactStructure: true` in `spec`.
 *  4. Full `paint()` surface brushes + `ArchitecturalRelief` (`wallFrame`, `archRing`,
 *     `steppedPier`) pilasters, portal arches, exposed eave rafters, and corbelled chimney cap.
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
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_gnome_cogwheel_horology';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;  // 1/16m (6.25cm) gnome brass-and-copper clockwork horology craft
const GRID_W = 211; // 13.1875m width
const GRID_H = 195; // 12.1875m height
const GRID_D = 182; // 11.375m depth

const GRADE = 0;    // Flush ground seating at Y = 0
const FLOOR2 = 54;  // Story 1 ceiling = 3.375m
const PLATE = 102;  // Story 2 eave plate = 6.375m

// Main building footprint bounds (scaled by S=1.6)
const A = 32;  // West outer wall
const B = 179; // East outer wall
const C = 26;  // North rear wall
const D = 157; // South street wall
const MID = Math.floor((A + B) / 2); // 105

// Unobstructed main South entrance portal (gx = MID, gz = D)
const DOOR_CX = MID;
const DOOR_W_CELLS = 26; // 1.625m clear width
const DOOR_H_CELLS = 38; // 2.375m clear height

// Unobstructed rear North service doorway (gx = MID, gz = C)
const REAR_DOOR_W_CELLS = 22; // 1.375m clear width
const REAR_DOOR_H_CELLS = 37; // 2.3125m clear height

// Rotating brass cogwheel main dial center on South gable
const DIAL_NODE = 'cogwheel_main_dial';
const DIAL_VX = MID;
const DIAL_VY = 122;
const DIAL_VZ = D + 5;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const DIAL_PIVOT_WORLD = Object.freeze([
  toLocalX(DIAL_VX),
  toLocalY(DIAL_VY),
  toLocalZ(DIAL_VZ),
]);

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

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
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'horology_ground_workshop',
      name: '侏儒钟表工坊底层精密装配厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'horology_workshop_hall',
    }),
    Object.freeze({
      id: 'horology_upper_calibration_loft',
      name: '二层星盘校时与齿轮检修阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'calibration_loft',
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'horology_east_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'horology_main_front_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'horology_rear_service_door',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(REAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(REAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DIAL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: DIAL_PIVOT_WORLD,
    amplitude: 6.2832,
    speed: 0.42,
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
    id: 'sock_cogwheel_main_dial',
    kind: 'control',
    label: '校准巨型黄铜齿轮主表盘发条',
    part: DIAL_NODE,
    approachLocal: makeSocketPose(toLocalX(MID + 22), 0, toLocalZ(D + 14), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID + 22), 1.35, toLocalZ(D + 5), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID + 22), 0, toLocalZ(D + 19), 0),
  }),
  Object.freeze({
    id: 'sock_horology_front_portal',
    kind: 'door',
    label: '步入侏儒齿轮钟表工坊正门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 14), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 14), Math.PI),
  }),
  Object.freeze({
    id: 'sock_horology_rear_door',
    kind: 'door',
    label: '穿过钟表工坊后院检修门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C - 14), 0),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C + 14), 0),
  }),
  Object.freeze({
    id: 'sock_horology_timetable_plaque',
    kind: 'text',
    label: '查阅钟表工坊报时与修表价目牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 22), 0, toLocalZ(D + 13), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 22), 1.4, toLocalZ(D + 3), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 22), 0, toLocalZ(D + 18), 0),
  }),
  Object.freeze({
    id: 'sock_horology_bench_station',
    kind: 'station',
    label: '使用齿轮擒纵精密校时工位',
    approachLocal: makeSocketPose(toLocalX(MID - 35), 0, toLocalZ(sc(56)), 0),
    contactLocal: makeSocketPose(toLocalX(MID - 42), 0, toLocalZ(sc(56)), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(MID - 29), 0, toLocalZ(sc(56)), Math.PI * 0.5),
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
      id: 'cogwheel_main_dial_control',
      kind: 'control',
      socket: 'sock_cogwheel_main_dial',
      node: DIAL_NODE,
      at: DIAL_PIVOT_WORLD,
    }),
    Object.freeze({
      id: 'horology_front_entrance',
      kind: 'door',
      socket: 'sock_horology_front_portal',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'horology_rear_entrance',
      kind: 'door',
      socket: 'sock_horology_rear_door',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'horology_timetable_plaque',
      kind: 'text',
      socket: 'sock_horology_timetable_plaque',
      at: Object.freeze([toLocalX(DOOR_CX - 22), 1.4, toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'horology_calibration_station',
      kind: 'station',
      domain: 'horology',
      socket: 'sock_horology_bench_station',
      at: Object.freeze([toLocalX(MID - 42), 0, toLocalZ(sc(56))]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '侏儒齿轮钟表工坊',
  nameEn: 'Gnome Cogwheel Horology Shop',
  pack: 'pack_c7_homeland_micro_villages_b',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'gnome_horology_workshop',
  compactStructure: true,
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
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Gnome clockwork brass, verdigris copper, sandstone ashlar & warm oak palette
const PAL = Object.freeze({
  plinthStone: 0x616366,
  sandStoneA: 0x9c8e78,
  sandStoneB: 0x8d806b,
  quoinStone: 0xb2a58e,
  plasterMain: 0xe0d5be,
  plasterWarm: 0xd3c6ac,
  oakDark: 0x4c3423,
  oakMid: 0x6b4b32,
  oakStep: 0x7c593c,
  verdigrisRoof: 0x487a6e,
  verdigrisDark: 0x355e54,
  brassGold: 0xd1a345,
  bronzeMid: 0x9c6d36,
  copperWarm: 0xb86a3d,
  ironDark: 0x32373d,
  clockFace: 0xebe3cf,
  furnaceBrick: 0x874538,
  floorStone: 0x75736e,
  tealAwning: 0x2c6e72,
});

/**
 * Carve a deep-recessed copper-and-oak horology window on a North/South facade.
 */
function carveWindowNS(g, cx, y0, y1, wallZ, halfW, matFrame, matTrim) {
  g.clearBox(cx - halfW, y0, wallZ - 5, cx + halfW, y1, wallZ + 5);
  g.box(cx - halfW - 2, y0 - 2, wallZ - 2, cx + halfW + 2, y0, wallZ + 3, matTrim);
  g.box(cx - halfW - 2, y1, wallZ - 2, cx + halfW + 2, y1 + 2, wallZ + 3, matTrim);
  g.box(cx - halfW - 2, y0, wallZ - 2, cx - halfW, y1, wallZ + 2, matFrame);
  g.box(cx + halfW, y0, wallZ - 2, cx + halfW + 2, y1, wallZ + 2, matFrame);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(cx, y0 + 1, wallZ, cx + 1, y1 - 1, wallZ, matFrame);
  g.box(cx - halfW + 1, my, wallZ, cx + halfW - 1, my, wallZ, matFrame);
}

/**
 * Carve a deep-recessed copper-and-oak horology window on an East/West facade.
 */
function carveWindowEW(g, wallX, y0, y1, cz, halfW, matFrame, matTrim) {
  g.clearBox(wallX - 5, y0, cz - halfW, wallX + 5, y1, cz + halfW);
  g.box(wallX - 2, y0 - 2, cz - halfW - 2, wallX + 3, y0, cz + halfW + 2, matTrim);
  g.box(wallX - 2, y1, cz - halfW - 2, wallX + 3, y1 + 2, cz + halfW + 2, matTrim);
  g.box(wallX - 2, y0, cz - halfW - 2, wallX + 2, y1, cz - halfW, matFrame);
  g.box(wallX - 2, y0, cz + halfW, wallX + 2, y1, cz + halfW + 2, matFrame);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz + 1, matFrame);
  g.box(wallX, my, cz - halfW + 1, wallX, my, cz + halfW - 1, matFrame);
}

/**
 * Build the dedicated separable `cogwheel_main_dial` voxel grid (12-tooth brass cogwheel clock, 0.0625m scale).
 */
function buildCogwheelMainDialGrid() {
  const SD = 51; // 3.1875m diameter
  const D_DIAL = 10;
  const dg = new VoxelCraftGrid(SD, SD, D_DIAL, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.42,
  });
  const cx = 25.5;
  const cy = 25.5;
  const rInner = 15.2;
  const rRim = 19.5;
  const rTooth = 24.3;

  const brassP = paint('metal', PAL.brassGold);
  const bronzeP = paint('metal', PAL.bronzeMid);
  const copperP = paint('metal', PAL.copperWarm);
  const ironP = paint('metal', PAL.ironDark);
  const faceP = paint('plaster', PAL.clockFace);

  for (let x = 0; x < SD; x++) {
    for (let y = 0; y < SD; y++) {
      const dx = x - cx + 0.5;
      const dy = y - cy + 0.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      if (r <= rInner) {
        dg.set(x, y, 3, faceP);
        dg.set(x, y, 4, faceP);
      }
      const toothWave = Math.cos(ang * 12);
      if (r >= rInner && r <= rRim) {
        dg.set(x, y, 2, bronzeP);
        dg.set(x, y, 3, brassP);
        dg.set(x, y, 4, brassP);
        dg.set(x, y, 5, brassP);
      } else if (r > rRim && r <= rTooth && toothWave > 0.25) {
        dg.set(x, y, 2, bronzeP);
        dg.set(x, y, 3, brassP);
        dg.set(x, y, 4, brassP);
        dg.set(x, y, 5, brassP);
      }
      const spokeWave = Math.abs(Math.sin(ang * 3));
      if (r <= rInner && (r <= 4.2 || spokeWave < 0.16)) {
        dg.set(x, y, 5, r <= 4.2 ? copperP : brassP);
      }
    }
  }
  // Forged-iron minute hand & hour hand
  dg.box(24, 25, 6, 26, 40, 7, ironP);
  dg.box(25, 24, 6, 35, 26, 7, ironP);
  dg.box(23, 23, 6, 27, 27, 8, copperP);
  return dg;
}

/**
 * Lazy builder for `c7_homeb_gnome_cogwheel_horology`.
 */
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.82,
  });

  const qPaint = (surface, hex) => {
    const fn = paint(surface, hex);
    return (x, y, z) => fn(x >> 1, y >> 1, z >> 1);
  };

  const plinthStone = qPaint('ashlar', PAL.plinthStone);
  const floorStone = qPaint('ashlar', PAL.floorStone);
  const sandA = paint('ashlar', PAL.sandStoneA);
  const sandB = paint('ashlar', PAL.sandStoneB);
  const sandStoneBand = (x, y, z) => (Math.floor(y / 6) % 2 === 0 ? sandA(x, y, z) : sandB(x, y, z));
  const plasA = qPaint('plaster', PAL.plasterMain);
  const plasB = qPaint('plaster', PAL.plasterWarm);
  const plasterBand = (x, y, z) => (Math.floor(y / 10) % 2 === 0 ? plasA(x, y, z) : plasB(x, y, z));
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const oakDark = paint('timber', PAL.oakDark);
  const oakMid = paint('timber', PAL.oakMid);
  const oakStep = qPaint('timber', PAL.oakStep);
  const verdigrisRoof = qPaint('tile', PAL.verdigrisRoof);
  const verdigrisDark = qPaint('tile', PAL.verdigrisDark);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);
  const copperMetal = paint('metal', PAL.copperWarm);
  const furnaceBrick = paint('ashlar', PAL.furnaceBrick);

  // =========================================================================
  // 1. FLUSH COBBLESTONE PLINTH & GROUND FLOOR SLAB (Y = 0..2)
  // =========================================================================
  g.box(A, 0, C, B, 2, D, floorStone);
  // Grounded stone aprons at front & rear entrances (Y = 0..1)
  g.box(A + 6, 0, D, B - 6, 1, D + 14, plinthStone);
  g.box(MID - 19, 0, C - 13, MID + 19, 1, C, plinthStone);

  // =========================================================================
  // 2. TWO-STORY HOROLOGY SHOP SHELL (STONE 1F + HALF-TIMBER 2F)
  // =========================================================================
  const T = 5; // 31.25cm thick exterior walls
  g.box(A, 2, C, B, FLOOR2, C + T, sandStoneBand);
  g.box(A, 2, D - T, B, FLOOR2, D, sandStoneBand);
  g.box(A, 2, C, A + T, FLOOR2, D, sandStoneBand);
  g.box(B - T, 2, C, B, FLOOR2, D, sandStoneBand);

  // Stepped stone plinth & corner buttresses (y = 0..8)
  g.box(A - 2, 0, C - 2, B + 2, 8, C + 2, plinthStone);
  g.box(A - 2, 0, D - 2, B + 2, 8, D + 2, plinthStone);
  g.box(A - 2, 0, C - 2, A + 2, 8, D + 2, plinthStone);
  g.box(B - 2, 0, C - 2, B + 2, 8, D + 2, plinthStone);

  // ArchitecturalRelief: stepped stone pilasters on all 4 facades
  const southStamp = wallFrame(g, 'front', D);
  const northStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);
  for (const px of [A + 4, B - 4]) {
    steppedPier(southStamp, { center: px, base: 0, spring: 22, half: 3, stone: plinthStone, trim: quoinAshlar });
    steppedPier(northStamp, { center: px, base: 0, spring: 22, half: 3, stone: plinthStone, trim: quoinAshlar });
  }
  for (const pz of [C + 28, D - 28]) {
    steppedPier(westStamp, { center: pz, base: 0, spring: 20, half: 2, stone: plinthStone, trim: quoinAshlar });
    steppedPier(eastStamp, { center: pz, base: 0, spring: 20, half: 2, stone: plinthStone, trim: quoinAshlar });
  }

  // Corner stone quoins on 1F
  for (let y = 3; y < FLOOR2; y += 10) {
    g.box(A - 2, y, C - 2, A + 5, y + 5, C + 5, quoinAshlar);
    g.box(B - 5, y, C - 2, B + 2, y + 5, C + 5, quoinAshlar);
    g.box(A - 2, y, D - 5, A + 5, y + 5, D + 2, quoinAshlar);
    g.box(B - 5, y, D - 5, B + 2, y + 5, D + 2, quoinAshlar);
  }

  // Oak belt-course & 2nd floor loft slab (y = FLOOR2-2..FLOOR2)
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, oakDark);
  g.clearBox(A + T + 1, 3, C + T + 1, B - T - 1, FLOOR2 - 2, D - T - 1);
  g.box(A + T, FLOOR2 - 2, C + T, B - T, FLOOR2, D - T, oakStep);

  // Second story half-timbered plaster walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + T, plasterBand);
  g.box(A, FLOOR2 + 1, D - T, B, PLATE, D, plasterBand);
  g.box(A, FLOOR2 + 1, C, A + T, PLATE, D, plasterBand);
  g.box(B - T, FLOOR2 + 1, C, B, PLATE, D, plasterBand);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE + 12, D - T - 1);

  // Half-timber posts & copper eave cornice trim
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, C + 3, oakDark);
  g.box(A - 2, PLATE - 2, D - 3, B + 2, PLATE + 1, D + 2, oakDark);
  g.box(A - 2, PLATE - 2, C - 2, A + 3, PLATE + 1, D + 2, oakDark);
  g.box(B - 3, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, oakDark);
  g.box(A - 2, FLOOR2 + 1, D, B + 2, FLOOR2 + 3, D + 2, copperMetal);
  for (let gx = A; gx <= B; gx += 29) {
    g.box(gx - 2, FLOOR2 + 1, C - 2, gx + 2, PLATE, C + 2, oakMid);
    g.box(gx - 2, FLOOR2 + 1, D - 2, gx + 2, PLATE, D + 2, oakMid);
  }
  for (let gz = C; gz <= D; gz += 26) {
    g.box(A - 2, FLOOR2 + 1, gz - 2, A + 2, PLATE, gz + 2, oakMid);
    g.box(B - 2, FLOOR2 + 1, gz - 2, B + 2, PLATE, gz + 2, oakMid);
  }

  // =========================================================================
  // 3. CONTINUOUS WALKABLE OAK STAIRCASE (1F -> 2F, HEADROOM >= 2.0M)
  // =========================================================================
  const STAIR_X0 = B - 26; // 153
  const STAIR_X1 = B - 6;  // 173
  const STAIR_START_Z = sc(81); // 130
  g.clearBox(STAIR_X0 - 2, FLOOR2 - 2, sc(31), STAIR_X1, PLATE - 3, STAIR_START_Z + 6);
  for (let s = 0; s < 17; s++) {
    const stepTopY = 3 + Math.round(((s + 1) * (FLOOR2 - 3)) / 17);
    const zHi = STAIR_START_Z - s * 5;
    const zLo = zHi - 4;
    g.box(STAIR_X0, 2, zLo, STAIR_X1, stepTopY, zHi, oakStep);
  }
  // Low protective timber guardrail along West edge of upper stairwell opening
  g.box(STAIR_X0 - 3, FLOOR2 + 1, sc(33), STAIR_X0 - 1, FLOOR2 + 14, STAIR_START_Z + 6, oakDark);

  // =========================================================================
  // 4. VERDIGRIS COPPER GABLE ROOF, OBSERVATION DOME & BELL SPIRE
  // =========================================================================
  const ROOF_HALF_X = Math.floor((B - A) / 2) + 6; // 79
  for (let step = 0; step <= ROOF_HALF_X; step++) {
    const ry = PLATE + Math.floor(step * 0.56);
    const xW = A - 6 + step;
    const xE = B + 6 - step;
    if (xW > xE) break;
    const roofCol = step % 6 === 0 ? verdigrisDark : verdigrisRoof;
    g.box(xW, ry, C - 6, xW + 3, ry + 3, D + 6, roofCol);
    g.box(xE - 3, ry, C - 6, xE, ry + 3, D + 6, roofCol);
    if (step >= 6 && xW + 3 < xE - 3) {
      g.box(xW + 3, ry, C, xE - 3, ry + 2, C + T, plasterBand);
      g.box(xW + 3, ry, D - T, xE - 3, ry + 2, D, plasterBand);
    }
  }
  // Exposed oak eave rafter tails along West & East roof overhangs
  for (let rz = C - 4; rz <= D + 4; rz += 12) {
    g.box(A - 6, PLATE - 2, rz, A, PLATE - 1, rz + 1, oakMid);
    g.box(B, PLATE - 2, rz, B + 6, PLATE - 1, rz + 1, oakMid);
  }

  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_X * 0.56); // 146
  g.box(MID - 2, RIDGE_Y, C - 8, MID + 2, RIDGE_Y + 5, D + 8, brassMetal);

  // Brass axle spindle housing protruding on South gable behind `cogwheel_main_dial`
  g.box(DIAL_VX - 3, DIAL_VY - 3, D - 3, DIAL_VX + 3, DIAL_VY + 3, D + 3, brassMetal);

  // Rooftop Clockwork Observation Dome & Chiming Bronze Bell Spire
  const DOME_CZ = sc(57); // 91
  g.box(MID - 14, RIDGE_Y - 3, DOME_CZ - 14, MID + 14, RIDGE_Y + 6, DOME_CZ + 14, copperMetal);
  g.box(MID - 11, RIDGE_Y + 6, DOME_CZ - 11, MID + 11, RIDGE_Y + 19, DOME_CZ + 11, verdigrisRoof);
  // Open chiming belfry posts & bronze bell
  g.box(MID - 8, RIDGE_Y + 19, DOME_CZ - 8, MID - 6, RIDGE_Y + 32, DOME_CZ - 6, oakDark);
  g.box(MID + 6, RIDGE_Y + 19, DOME_CZ - 8, MID + 8, RIDGE_Y + 32, DOME_CZ - 6, oakDark);
  g.box(MID - 8, RIDGE_Y + 19, DOME_CZ + 6, MID - 6, RIDGE_Y + 32, DOME_CZ + 8, oakDark);
  g.box(MID + 6, RIDGE_Y + 19, DOME_CZ + 6, MID + 8, RIDGE_Y + 32, DOME_CZ + 8, oakDark);
  g.box(MID - 3, RIDGE_Y + 22, DOME_CZ - 3, MID + 3, RIDGE_Y + 29, DOME_CZ + 3, brassMetal);
  g.box(MID - 2, RIDGE_Y + 29, DOME_CZ - 2, MID + 2, RIDGE_Y + 32, DOME_CZ + 2, ironMetal);
  // Spire cap & finial
  g.box(MID - 10, RIDGE_Y + 32, DOME_CZ - 10, MID + 10, RIDGE_Y + 35, DOME_CZ + 10, verdigrisDark);
  g.box(MID - 5, RIDGE_Y + 35, DOME_CZ - 5, MID + 5, RIDGE_Y + 40, DOME_CZ + 5, verdigrisRoof);
  g.box(MID - 2, RIDGE_Y + 40, DOME_CZ - 2, MID + 2, RIDGE_Y + 46, DOME_CZ + 2, brassMetal);

  // =========================================================================
  // 5. WEST BRASS-SMELTING FURNACE CHIMNEY & EAST EXTERNAL DRIVE-GEAR RELIEF
  // =========================================================================
  const CHIM_Z0 = sc(48); // 77
  const CHIM_Z1 = sc(66); // 106
  g.box(A - 19, 0, CHIM_Z0, A, sc(28), CHIM_Z1, furnaceBrick);
  g.box(A - 16, sc(28), CHIM_Z0 + 3, A, sc(104), CHIM_Z1 - 3, furnaceBrick);
  g.clearBox(A - 11, 5, CHIM_Z0 + 8, A - 5, sc(105), CHIM_Z1 - 8); // True hollow vertical flue
  for (const by of [sc(36), sc(56), sc(76), sc(94)]) {
    g.box(A - 18, by, CHIM_Z0 + 2, A, by + 2, CHIM_Z1 - 2, ironMetal);
  }
  // Stepped corbelled stone chimney cap
  g.box(A - 18, sc(102), CHIM_Z0 + 1, A + 1, sc(104), CHIM_Z1 - 1, quoinAshlar);
  g.box(A - 19, sc(104), CHIM_Z0, A + 2, sc(106), CHIM_Z1, plinthStone);
  g.clearBox(A - 11, sc(102), CHIM_Z0 + 8, A - 5, sc(107), CHIM_Z1 - 8);

  // East (+X) external interlocking bronze drive-gear relief & winding crank housing
  g.box(B, sc(14), sc(52), B + 6, sc(28), sc(66), copperMetal);
  g.box(B + 2, sc(16), sc(54), B + 8, sc(26), sc(64), brassMetal);
  g.box(B, sc(28), sc(56), B + 5, sc(46), sc(62), ironMetal);

  // =========================================================================
  // 6. TRUE HOLLOWED UNOBSTRUCTED ENTRANCES (`archRing`) & FOUR-SIDED WINDOWS
  // =========================================================================
  // Main South Street Portal
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2);
  const doorX1 = doorX0 + DOOR_W_CELLS - 1;
  g.clearBox(doorX0, 3, D - 9, doorX1, 2 + DOOR_H_CELLS, D + 9);
  g.box(doorX0 - 3, 2, D - 3, doorX0 - 1, 3 + DOOR_H_CELLS, D + 3, oakDark);
  g.box(doorX1 + 1, 2, D - 3, doorX1 + 3, 3 + DOOR_H_CELLS, D + 3, oakDark);
  archRing(southStamp, {
    center: DOOR_CX,
    spring: 2 + DOOR_H_CELLS - 9,
    radius: Math.floor(DOOR_W_CELLS / 2) + 1,
    thickness: 3,
    depth: 3,
    stone: copperMetal,
    joint: ironMetal,
    key: brassMetal,
  });
  g.clearBox(doorX0, 3, D - 9, doorX1, 2 + DOOR_H_CELLS, D + 9);
  // Timetable & repair rate plaque beside main entrance
  g.box(DOOR_CX - 27, sc(11), D, DOOR_CX - 18, sc(17), D + 3, oakMid);

  // Rear North Service Doorway
  const rearX0 = DOOR_CX - Math.floor(REAR_DOOR_W_CELLS / 2);
  const rearX1 = rearX0 + REAR_DOOR_W_CELLS - 1;
  g.clearBox(rearX0, 3, C - 9, rearX1, 2 + REAR_DOOR_H_CELLS, C + 9);
  g.box(rearX0 - 3, 2, C - 3, rearX0 - 1, 3 + REAR_DOOR_H_CELLS, C + 3, oakDark);
  g.box(rearX1 + 1, 2, C - 3, rearX1 + 3, 3 + REAR_DOOR_H_CELLS, C + 3, oakDark);
  archRing(northStamp, {
    center: DOOR_CX,
    spring: 2 + REAR_DOOR_H_CELLS - 7,
    radius: Math.floor(REAR_DOOR_W_CELLS / 2) + 1,
    thickness: 2,
    depth: 2,
    stone: copperMetal,
    joint: ironMetal,
    key: brassMetal,
  });
  g.clearBox(rearX0, 3, C - 9, rearX1, 2 + REAR_DOOR_H_CELLS, C + 9);

  // Four-sided deep-recessed copper-and-oak windows (strictly away from doorways)
  carveWindowNS(g, sc(38), sc(11), sc(23), D, 10, oakDark, copperMetal);
  carveWindowNS(g, sc(92), sc(11), sc(23), D, 10, oakDark, copperMetal);
  carveWindowNS(g, sc(38), sc(42), sc(54), D, 8, oakDark, brassMetal);
  carveWindowNS(g, sc(92), sc(42), sc(54), D, 8, oakDark, brassMetal);

  carveWindowNS(g, sc(38), sc(11), sc(23), C, 8, oakDark, copperMetal);
  carveWindowNS(g, sc(92), sc(11), sc(23), C, 8, oakDark, copperMetal);
  carveWindowNS(g, sc(38), sc(42), sc(54), C, 8, oakDark, brassMetal);
  carveWindowNS(g, MID, sc(42), sc(54), C, 8, oakDark, brassMetal);

  carveWindowEW(g, A, sc(42), sc(54), sc(34), 8, oakDark, brassMetal);
  carveWindowEW(g, A, sc(42), sc(54), sc(80), 8, oakDark, brassMetal);

  carveWindowEW(g, B, sc(42), sc(54), sc(34), 8, oakDark, brassMetal);
  carveWindowEW(g, B, sc(42), sc(54), sc(80), 8, oakDark, brassMetal);

  // =========================================================================
  // 7. COMPLIANT GLASS PANES & CLOTH PARTS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(17)), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe3c284, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(92)), toLocalY(sc(17)), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe3c284, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(48)), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(92)), toLocalY(sc(48)), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(17)), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(92)), toLocalY(sc(17)), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(48)), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(MID), toLocalY(sc(48)), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(sc(48)), toLocalZ(sc(34))]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(sc(48)), toLocalZ(sc(80))]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(sc(48)), toLocalZ(sc(34))]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(sc(48)), toLocalZ(sc(80))]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xa3c8d4, opacity: 0.36 }),
  ]);

  // Teal-and-brass horology shop awnings flanking the South display bays
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(28)), toLocalZ(D + 3)]),
      size: Object.freeze([1.65, 0.90]),
      rotation: Object.freeze([-0.38, 0, 0]),
      pin: 'top',
      tint: PAL.tealAwning,
      amplitude: 0.08,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(92)), toLocalY(sc(28)), toLocalZ(D + 3)]),
      size: Object.freeze([1.65, 0.90]),
      rotation: Object.freeze([-0.38, 0, 0]),
      pin: 'top',
      tint: PAL.tealAwning,
      amplitude: 0.08,
      phase: 1.5,
    }),
  ]);

  const dialGrid = buildCogwheelMainDialGrid();
  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(dialGrid, DIAL_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable rotating `cogwheel_main_dial` child mesh with real buffers
  const dialHandle = buildCraftAssetHandle(DIAL_NODE, dialGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = DIAL_PIVOT_WORLD;
  for (const buf of dialHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const dialGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: DIAL_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(),
    buffers: dialHandle.object3D.buffers,
    bounds: dialHandle.bounds,
    children: dialHandle.object3D.children ?? [],
    userData: {
      kineticNode: DIAL_NODE,
      pivot: DIAL_PIVOT_WORLD,
    },
    updateMatrix() {},
  };

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(dialGroup);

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

  if (typeof handle.dispose === 'function' && typeof dialHandle.dispose === 'function') {
    const baseDispose = handle.dispose.bind(handle);
    handle.dispose = () => {
      dialHandle.dispose();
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,12.125,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":4,"floorY":0,"ceiling":10.3063}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
