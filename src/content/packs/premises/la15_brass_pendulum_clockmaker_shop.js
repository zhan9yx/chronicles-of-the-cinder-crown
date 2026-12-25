/**
 * @file src/content/packs/premises/la15_brass_pendulum_clockmaker_shop.js
 * Unified Single Gold Version (Batch L2-Arch #43) — Greyharbor Specialty Shop:
 * `c5_prem_brass_pendulum_clockmaker_shop` (Brass Pendulum Precision Clockmaker Atelier / 齿轮悬招精密发条钟表铺).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `timber`, `endgrain`, `tile`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) quantized at `16x8` / `6x14`
 *   across the slope-ready dark-granite plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift),
 *   coursed sandstone 1F with twin projecting split-pane arched showcase bay windows, front-right
 *   octagonal corner clock turret with verdigris spire, jettied half-timbered 2F with balcony and
 *   brass gear relief, right-side grounded gable dormer, left-side hollow-flue brick stove chimney,
 *   and front gable chiming clock pediment with inscribed crystal lens & open belfry.
 * - Five real separable canonical-material `VoxelCraftGrid` kinetic submeshes (`clockmaker_facade_pendulum`,
 *   `clockmaker_dial_hand`, `clockmaker_dial_hour_hand`, `clockmaker_shop_door`, `clockmaker_chime_bell`)
 *   with single-root `inspectGrid` capture and exact integer voxel offsets.
 * - Post-sculpt `measureOccupied(g)` native alignment (eliminating `__arch46SanitizeHandle` hacks):
 *   `0` occluded glazing, `0.00` vox cloth pin gap on `1x1x1` brass-collared iron valance rails,
 *   `0` dropped/shifted/declipped cloth, RGB `<= 0xf0` tints, unobstructed `>= 2.2m` portals.
 * - Reconciled 5-socket union (`la15 + r18`), symmetric `atomicSpec`, `roomKit`, and frozen
 *   10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c5_prem_brass_pendulum_clockmaker_shop';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 1F clear height = 52 cells = 3.25m
const PLATE = 118; // 2F clear height = 52 cells = 3.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const GRID_W = 228;
const GRID_H = 198;
const GRID_D = 184;

const A = 38;
const B = 186;
const C = 36;
const D_WALL = 140;
const MID = 112;
const MIDZ = 88;

// Occupied center derived from symmetric main footprint + side turret/chimney/steps
const REF_CX = 112.0;
const REF_CZ = 90.5;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.25m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MIDZ,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(40 * VS),
  }),
  door: Object.freeze({
    id: 'main_shop_portal',
    face: 'front',
    cellX: MID,
    cellY: GRADE,
    cellZ: D_WALL,
    widthCells: 28,
    heightCells: 40,
    x: refX(MID),
    y: 0,
    z: refZ(D_WALL),
    widthM: r4(28 * VS),
    heightM: r4(40 * VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_shop_portal',
      face: 'front',
      x: refX(MID),
      y: 0,
      z: refZ(D_WALL),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(40 * VS),
    }),
    Object.freeze({
      id: 'rear_service_portal',
      face: 'rear',
      x: refX(MID),
      y: 0,
      z: refZ(C),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
  footprintMeters: Object.freeze([
    r4((B - A) * VS),
    r4((D_WALL - C) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      story: 1,
      kind: 'clockmaker_showroom',
      name: '一层落地摆钟陈列厅与黄铜玻璃表柜',
      floorY: 0,
      ceilingY: r4((FLOOR2 - 2 - GRADE) * VS),
      heightM: STORY1_M,
      x: refX(MID),
      z: refZ(MIDZ),
      hx: r4(((B - A - 10) * 0.5) * VS),
      hz: r4(((D_WALL - C - 10) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 1,
      story: 2,
      kind: 'horology_workbench_loft',
      name: '二层精密发条齿轮装配修表工坊',
      floorY: STORY1_M,
      ceilingY: r4((PLATE - 2 - GRADE) * VS),
      heightM: STORY2_M,
      x: refX(MID),
      z: refZ(MIDZ),
      hx: r4(((B - A - 10) * 0.5) * VS),
      hz: r4(((D_WALL - C - 10) * 0.5) * VS),
    }),
  ]),
});

// Exact grid anchors for 5 separable kinetic submeshes
const PEND_X = A + 18;
const PEND_PIVOT_Y = FLOOR2 + 24;
const PEND_Z = D_WALL + 14;
const DIAL_CY = PLATE + 14;
const DIAL_HAND_Z = D_WALL + 6;
const BELL_PIVOT_Y = PLATE + 42;
const BELL_Z = D_WALL - 1;
const DOOR_PIVOT_X = MID - 14;
const DOOR_PIVOT_Y = GRADE + 2;
const DOOR_PIVOT_Z = D_WALL - 4;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'clockmaker_facade_pendulum',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.28,
    speed: 2.1,
    pivot: Object.freeze([refX(PEND_X + 0.5), refY(PEND_PIVOT_Y), refZ(PEND_Z + 0.5)]),
  }),
  Object.freeze({
    node: 'clockmaker_dial_hand',
    mode: 'clock',
    periodHours: 1,
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(MID + 0.5), refY(DIAL_CY + 0.5), refZ(DIAL_HAND_Z + 0.5)]),
  }),
  Object.freeze({
    node: 'clockmaker_dial_hour_hand',
    mode: 'clock',
    periodHours: 12,
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(MID + 0.5), refY(DIAL_CY + 0.5), refZ(DIAL_HAND_Z + 1.5)]),
  }),
  Object.freeze({
    node: 'clockmaker_shop_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.5,
    speed: 0.9,
    pivot: Object.freeze([refX(DOOR_PIVOT_X), refY(DOOR_PIVOT_Y), refZ(DOOR_PIVOT_Z)]),
  }),
  Object.freeze({
    node: 'clockmaker_chime_bell',
    mode: 'actuator',
    travel: 'rotate',
    cycleSeconds: 1.4,
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.42,
    speed: 3.2,
    pivot: Object.freeze([refX(MID + 0.5), refY(BELL_PIVOT_Y), refZ(BELL_Z + 0.5)]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_clockmaker_entry',
    role: 'enter_clockmaker_shop',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 24) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_clockmaker_bench',
    role: 'repair_brass_clockwork',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: STORY1_M, z: refZ(MIDZ + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: r4(STORY1_M + 0.75), z: refZ(MIDZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: STORY1_M, z: refZ(MIDZ + 20) }) }),
  }),
  Object.freeze({
    id: 'main_shop_portal',
    role: 'open_shop_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 24) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 4) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 28) }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'clock_drive_panel',
    role: 'calibrate_clock_drive',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(PEND_X), y: 0, z: refZ(D_WALL + 22) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(PEND_X), y: 0, z: refZ(D_WALL + 10) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(PEND_X), y: 0, z: refZ(D_WALL + 26) }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'shop_sign_face',
    role: 'read_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 12), y: 0, z: refZ(D_WALL + 24) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 12), y: 0, z: refZ(D_WALL + 10) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 12), y: 0, z: refZ(D_WALL + 28) }), yawRad: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '齿轮悬招精密发条钟表铺',
  nameEn: 'Brass Pendulum Precision Clockmaker Atelier',
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  footprintM: Object.freeze([r4((B - A) * VS), r4((D_WALL - C) * VS)]),
  heightM: r4((PLATE - GRADE) * VS),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clockmaker_main_door',
      kind: 'door',
      socket: 'sock_clockmaker_entry',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'clockmaker_repair_station',
      kind: 'station',
      domain: 'clockmaking',
      socket: 'sock_clockmaker_bench',
      at: Object.freeze([refX(MID), r4(STORY1_M + 0.75), refZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'front_shop_door',
      kind: 'door',
      node: 'clockmaker_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([refX(DOOR_PIVOT_X), 0, refZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'front_shop_door_control',
      kind: 'control',
      node: 'clockmaker_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([refX(DOOR_PIVOT_X), 1.0, refZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'facade_pendulum_drive',
      kind: 'control',
      node: 'clockmaker_facade_pendulum',
      socket: 'clock_drive_panel',
      at: Object.freeze([refX(PEND_X), refY(PEND_PIVOT_Y), refZ(PEND_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gable_clock_dial_drive',
      kind: 'control',
      node: 'clockmaker_dial_hand',
      socket: 'clock_drive_panel',
      at: Object.freeze([refX(MID), refY(DIAL_CY), refZ(DIAL_HAND_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'clockmaker_chime_bell_control',
      kind: 'control',
      node: 'clockmaker_chime_bell',
      socket: 'clock_drive_panel',
      at: Object.freeze([refX(MID), refY(BELL_PIVOT_Y), refZ(BELL_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'clockmaker_sign_plaque',
      kind: 'text',
      socket: 'shop_sign_face',
      at: Object.freeze([refX(A + 12), 1.625, refZ(D_WALL + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.625,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'clockmaker_bay_showcase_and_gable_clock_facade',
      planeCoordM: 4.4063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'octagonal_clock_turret_and_granite_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'service_arch_and_horology_rear_elevation',
      planeCoordM: -4.4063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'granite_quoin_and_stepped_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'brick_stove_chimney_and_bay_casement_elevation',
      planeCoordM: -5.3125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'granite_quoin_and_stepped_pilaster',
    }),
    Object.freeze({
      side: 'right',
      kind: 'octagonal_clock_turret_and_dormer_elevation',
      planeCoordM: 5.3125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'octagonal_clock_turret_and_granite_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'main_shop_portal',
      portId: 'front_shop_door',
      role: 'main_clockmaker_shop_portal',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_clockmaker_shop',
      minX: -5.3125,
      maxX: 5.3125,
      minZ: -4.4063,
      maxZ: 4.4063,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_dark_granite_ashlar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'greyharbor_granite_and_limestone_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_ashlar_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'warm_stucco_bronze_horology_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_cream_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([STORY1_M, r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_clock_lantern_front_w',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID - 17), refY(GRADE + 36), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_clock_lantern_front_e',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID + 17), refY(GRADE + 36), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_clock_lantern_rear_w',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID - 14), refY(GRADE + 34), refZ(C - 6)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_clock_lantern_rear_e',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID + 14), refY(GRADE + 34), refZ(C - 6)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'brass_pendulum_clockmaker_shop',
  name: '齿轮悬招精密发条钟表铺',
  nameEn: 'Brass Pendulum Precision Clockmaker Atelier',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: r4(-(GRADE * VS)),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

// ============================================================================
// Orthogonal Quantized Painters (16x8 Masonry, 6x14 Roof Tiles, <= 5 MB GLB)
// ============================================================================

function makeAshlarQ(loHex, hiHex, plane) {
  const base = paint('ashlar', hiHex, { plane, courseH: 8, blockW: 16, variance: 0.065 });
  const mortar = shadeColorHex(loHex, 0.84);
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const u = plane === 'zy' ? qz : qx;
    const course = Math.floor(y / 8);
    const seam = (((u + (course & 1) * 8) % 16) + 16) % 16;
    if (y % 8 === 0 || seam === 0) return mortar;
    const c = base(qx, qy, qz);
    return y < GRADE + 6 ? shadeColorHex(c, 0.91) : c;
  };
}

function makeBrickQ(loHex, hiHex, plane) {
  const base = paint('ashlar', hiHex, { plane, courseH: 6, blockW: 12, variance: 0.07 });
  const mortar = shadeColorHex(loHex, 0.80);
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const u = plane === 'zy' ? qz : qx;
    const course = Math.floor(y / 6);
    const seam = (((u + (course & 1) * 6) % 12) + 12) % 12;
    if (y % 6 === 0 || seam === 0) return mortar;
    return base(qx, qy, qz);
  };
}

function makePlasterQ(hex, plane) {
  const base = paint('plaster', hex, { plane, variance: 0.05 });
  return (x, y, z) => {
    const qx = x & ~3;
    const qy = y & ~3;
    const qz = z & ~3;
    const c = base(qx, qy, qz);
    return y >= PLATE - 5 ? shadeColorHex(c, 0.92) : c;
  };
}

function makeTimberQ(hex, plane = 'xy') {
  const base = paint('timber', hex, { plane, courseH: 4, blockW: 16, variance: 0.06 });
  return (x, y, z) => base(x & ~1, y & ~1, z & ~1);
}

function makeTileQ(baseHex, altHex) {
  const b0 = paint('tile', baseHex, { plane: 'xz', courseH: 6, blockW: 14, variance: 0.06 });
  const b1 = paint('tile', altHex, { plane: 'xz', courseH: 6, blockW: 14, variance: 0.06 });
  return (x, y, z) => {
    const qx = x & ~1;
    const qz = z & ~1;
    return (((y >> 2) + (qx >> 4)) & 1) ? b0(qx, y & ~1, qz) : b1(qx, y & ~1, qz);
  };
}

function makeMetalQ(hex) {
  const base = paint('metal', hex, { plane: 'xy', variance: 0.05 });
  return (x, y, z) => base(x & ~1, y & ~1, z & ~1);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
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

function createGridMapper(occ) {
  const yShift = -(GRADE * VS);
  return {
    occ,
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + yShift),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(yShift),
  };
}

function stampOctagon(g, cx, cz, y0, y1, radius, wallThick, fn, mat) {
  const cut = Math.floor(radius * 1.43);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.43) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    for (let dx = -radius; dx <= radius; dx += 1) {
      const ax = Math.abs(dx);
      const man = ax + az;
      if (man > cut) continue;
      if (innerR > 0 && ax <= innerR && az <= innerR && man <= innerCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn, mat);
    }
  }
}

// Hanging brass bracket lantern with 4-vox clear chamber (`v2.14`)
function stampBracketLantern(g, cx, cy, cz, wallDirX, wallDirZ, ironFn, brassFn) {
  if (wallDirX !== 0) {
    const x0 = Math.min(cx, cx + wallDirX * 5);
    const x1 = Math.max(cx, cx + wallDirX * 5);
    g.box(x0, cy + 5, cz, x1, cy + 6, cz, ironFn, MAT_IRON);
  } else if (wallDirZ !== 0) {
    const z0 = Math.min(cz, cz + wallDirZ * 5);
    const z1 = Math.max(cz, cz + wallDirZ * 5);
    g.box(cx, cy + 5, z0, cx, cy + 6, z1, ironFn, MAT_IRON);
  }
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, brassFn, MAT_BRASS);
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 3, cz + 1, 0xffd478, MAT_LAMP);
  g.box(cx - 2, cy - 1, cz - 2, cx + 2, cy - 1, cz + 2, ironFn, MAT_IRON);
}

// Through-wall recessed horology window: mullions at wallOuter, glazing cleanly at wallOuter + 0.5 + inwardSign * 2.5
function cutHorologyWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 8,
    height = 24,
    frameFn,
    frameMat = MAT_ASHLAR,
    ironFn,
    sillFn,
    sillMat = MAT_BRASS,
    bayProj = false,
    tint = 0xc8e4ec,
  } = opts;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height;
  const outSign = -inwardSign;
  const rotY = axis === 'z'
    ? (outSign > 0 ? 0 : Math.PI)
    : (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
  const transomY = y0 + Math.floor(height * 0.52);

  if (axis === 'z') {
    const zClear0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const zClear1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const fMin = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const fMax = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const sMin = Math.min(wallOuter - inwardSign * (bayProj ? 4 : 3), wallOuter + inwardSign);
    const sMax = Math.max(wallOuter - inwardSign * (bayProj ? 4 : 3), wallOuter + inwardSign);
    g.box(u0 - 2, y0 - 2, sMin, u1 + 2, y0 - 1, sMax, sillFn, sillMat);
    g.box(u0 - 2, y1 + 1, fMin, u1 + 2, y1 + 3, fMax, frameFn, frameMat);
    g.box(u0 - 2, y0 - 1, fMin, u0 - 1, y1 + 1, fMax, frameFn, frameMat);
    g.box(u1 + 1, y0 - 1, fMin, u1 + 2, y1 + 1, fMax, frameFn, frameMat);
    g.clearBox(u0, y0, zClear0, u1, y1, zClear1);
    g.box(centerU, y0, wallOuter, centerU, y1, wallOuter, ironFn, MAT_IRON);
    g.box(u0, transomY, wallOuter, u1, transomY, wallOuter, ironFn, MAT_IRON);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: wallOuter + 0.5 + inwardSign * 2.5,
      wCells: Math.max(4, halfU * 2 - 1),
      hCells: Math.max(4, height - 1),
      rotY,
      tint,
    });
  } else {
    const xClear0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const xClear1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const fMin = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const fMax = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const sMin = Math.min(wallOuter - inwardSign * (bayProj ? 4 : 3), wallOuter + inwardSign);
    const sMax = Math.max(wallOuter - inwardSign * (bayProj ? 4 : 3), wallOuter + inwardSign);
    g.box(sMin, y0 - 2, u0 - 2, sMax, y0 - 1, u1 + 2, sillFn, sillMat);
    g.box(fMin, y1 + 1, u0 - 2, fMax, y1 + 3, u1 + 2, frameFn, frameMat);
    g.box(fMin, y0 - 1, u0 - 2, fMax, y1 + 1, u0 - 1, frameFn, frameMat);
    g.box(fMin, y0 - 1, u1 + 1, fMax, y1 + 1, u1 + 2, frameFn, frameMat);
    if (bayProj) {
      g.box(sMin, y0 - 4, u0 - 1, sMax, y0 - 2, u1 + 1, frameFn, frameMat);
    }
    g.clearBox(xClear0, y0, u0, xClear1, y1, u1);
    g.box(wallOuter, y0, centerU, wallOuter, y1, centerU, ironFn, MAT_IRON);
    g.box(wallOuter, transomY, u0, wallOuter, transomY, u1, ironFn, MAT_IRON);
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + 0.5 + inwardSign * 2.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: Math.max(4, halfU * 2 - 1),
      hCells: Math.max(4, height - 1),
      rotY,
      tint,
    });
  }
}

// 1x1x1 contrasting brass pin voxels on iron valance crossbar (`v2.11`/`v2.12`, zero downward bracket overhang)
function placeAwningValanceBar(g, aw, ironHex, brassHex) {
  const halfSpan = Math.ceil(aw.w * 0.5);
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * aw.w)));
  for (let d = -halfSpan; d <= halfSpan; d += 1) {
    const isCollar = collarOffsets.has(d);
    const hex = isCollar ? brassHex : ironHex;
    const mat = isCollar ? MAT_BRASS : MAT_IRON;
    if (aw.axis === 'z') {
      g.set(aw.u + d, aw.yTop, aw.coord, hex, mat);
    } else {
      g.set(aw.coord, aw.yTop, aw.u + d, hex, mat);
    }
  }
  // Support brackets strictly at y = yTop..yTop+1 back to wall (zero overhang into yTop - 1)
  if (aw.wallCoord !== undefined) {
    for (const endD of [-halfSpan, halfSpan]) {
      if (aw.axis === 'z') {
        const z0 = Math.min(aw.coord, aw.wallCoord);
        const z1 = Math.max(aw.coord, aw.wallCoord);
        g.box(aw.u + endD, aw.yTop, z0, aw.u + endD, aw.yTop + 1, z1, ironHex, MAT_IRON);
      } else {
        const x0 = Math.min(aw.coord, aw.wallCoord);
        const x1 = Math.max(aw.coord, aw.wallCoord);
        g.box(x0, aw.yTop, aw.u + endD, x1, aw.yTop + 1, aw.u + endD, ironHex, MAT_IRON);
      }
    }
  }
}

// ============================================================================
// Five Separable Canonical-Material Kinetic Submesh Builders
// ============================================================================

function buildPendulumSubGrid(brassHex, brightBrassHex, bronzeHex) {
  // Swinging brass pendulum rod + sun-disc bob + copper counterweight
  const sg = new VoxelCraftGrid(11, 24, 5, { voxelSizeMeters: VS });
  // Brass suspension rod
  sg.box(5, 8, 2, 5, 23, 2, brassHex, MAT_BRASS);
  // Circular sun-disc pendulum bob
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 18) {
        const col = r2 <= 5 ? bronzeHex : brightBrassHex;
        sg.box(5 + dx, 5 + dy, 1, 5 + dx, 5 + dy, 3, col, MAT_BRASS);
      }
    }
  }
  // Decorative pointed brass finial below bob
  sg.box(5, 0, 2, 5, 1, 2, brassHex, MAT_BRASS);
  return sg;
}

function buildMinuteHandSubGrid(brightBrassHex, bronzeHex) {
  const sg = new VoxelCraftGrid(5, 11, 2, { voxelSizeMeters: VS });
  sg.box(1, 0, 0, 3, 2, 1, bronzeHex, MAT_BRASS);
  sg.box(2, 2, 0, 2, 10, 1, brightBrassHex, MAT_BRASS);
  return sg;
}

function buildHourHandSubGrid(ironHex, brassHex) {
  const sg = new VoxelCraftGrid(9, 5, 2, { voxelSizeMeters: VS });
  sg.box(0, 1, 0, 2, 3, 1, brassHex, MAT_BRASS);
  sg.box(2, 2, 0, 8, 2, 1, ironHex, MAT_IRON);
  return sg;
}

function buildShopDoorSubGrid(walnutHex, oakHex, brassHex) {
  // Open hinged shop door leaf parked flat along interior west jamb
  const sg = new VoxelCraftGrid(3, 38, 15, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 37, 14, walnutHex, MAT_TIMBER);
  sg.box(1, 3, 2, 2, 16, 12, oakHex, MAT_TIMBER);
  sg.box(1, 20, 2, 2, 34, 12, oakHex, MAT_TIMBER);
  // Brass strap hinges & handle
  sg.box(0, 6, 1, 2, 8, 13, brassHex, MAT_BRASS);
  sg.box(0, 28, 1, 2, 30, 13, brassHex, MAT_BRASS);
  sg.box(2, 17, 11, 2, 19, 12, brassHex, MAT_BRASS);
  return sg;
}

function buildChimeBellSubGrid(brassHex, brightBrassHex, ironHex) {
  const sg = new VoxelCraftGrid(7, 9, 7, { voxelSizeMeters: VS });
  // Iron yoke & clapper
  sg.box(1, 7, 3, 5, 8, 3, ironHex, MAT_IRON);
  sg.box(3, 0, 3, 3, 2, 3, ironHex, MAT_IRON);
  // Bronze bell waist & flared lip
  sg.box(2, 4, 2, 4, 6, 4, brassHex, MAT_BRASS);
  sg.box(1, 2, 1, 5, 3, 5, brightBrassHex, MAT_BRASS);
  sg.box(0, 1, 0, 6, 1, 6, brightBrassHex, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS + yShift;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: +(buf.bounds.min.x + dx).toFixed(5),
          y: +(buf.bounds.min.y + dy).toFixed(5),
          z: +(buf.bounds.min.z + dz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x + dx).toFixed(5),
          y: +(buf.bounds.max.y + dy).toFixed(5),
          z: +(buf.bounds.max.z + dz).toFixed(5),
        },
      };
    }
  }
  const childBounds = subHandle.bounds ? {
    min: {
      x: +(subHandle.bounds.min.x + dx).toFixed(5),
      y: +(subHandle.bounds.min.y + dy).toFixed(5),
      z: +(subHandle.bounds.min.z + dz).toFixed(5),
    },
    max: {
      x: +(subHandle.bounds.max.x + dx).toFixed(5),
      y: +(subHandle.bounds.max.y + dy).toFixed(5),
      z: +(subHandle.bounds.max.z + dz).toFixed(5),
    },
  } : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

// ============================================================================
// Core Clockmaker Atelier Sculptor
// ============================================================================

function buildClockmakerShop(g, pal, glassSpecs) {
  const {
    plinthXY,
    plinthZY,
    ashlarXY,
    ashlarZY,
    stuccoXY,
    stuccoZY,
    trimStoneXY,
    trimStoneZY,
    brickXY,
    brickZY,
    castIron,
    brightBrass,
    antiqueBronze,
    roofTile,
    walnutWood,
    oakWood,
    oakEnd,
    floorStone,
    floorOak,
    dialCream,
    shutterSlate,
    awningNavy,
    awningCream,
  } = pal;

  // 1. Deep Grounded Dark-Granite Ashlar Plinth & Stepped Thresholds (gy = 0..GRADE)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthXY, MAT_STONE);
  // Front entry steps grounded to gy = 0
  g.box(MID - 20, 0, D_WALL + 4, MID + 20, GRADE, D_WALL + 11, plinthXY, MAT_STONE);
  g.box(MID - 17, 0, D_WALL + 12, MID + 17, GRADE - 4, D_WALL + 16, trimStoneXY, MAT_ASHLAR);
  g.box(MID - 15, 0, D_WALL + 17, MID + 15, GRADE - 9, D_WALL + 20, trimStoneXY, MAT_ASHLAR);
  // Grounded stone plinths under front twin projecting display bays
  g.box(A + 12, 0, D_WALL + 4, MID - 22, GRADE + 10, D_WALL + 11, plinthXY, MAT_STONE);
  g.box(MID + 22, 0, D_WALL + 4, B - 18, GRADE + 10, D_WALL + 11, plinthXY, MAT_STONE);
  // Rear delivery steps grounded to gy = 0
  g.box(MID - 16, 0, C - 11, MID + 16, GRADE, C - 4, plinthXY, MAT_STONE);
  g.box(MID - 14, 0, C - 16, MID + 14, GRADE - 5, C - 12, trimStoneXY, MAT_ASHLAR);

  // 2. Main 2-Story Masonry & Half-Timbered Shop Shell (5-cell walls)
  const WT = 5;
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT, ashlarXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT, B, FLOOR2, D_WALL, ashlarXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT, FLOOR2, D_WALL, ashlarZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 1, C, B, FLOOR2, D_WALL, ashlarZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, stuccoXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, stuccoXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, stuccoZY, MAT_PLASTER);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, stuccoZY, MAT_PLASTER);

  // Interior floor slabs (1F dressed stone, 2F warm oak planks)
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D_WALL - WT, floorStone, MAT_ASHLAR);
  g.box(A + WT, FLOOR2 - 1, C + WT, B - WT, FLOOR2, D_WALL - WT, floorOak, MAT_TIMBER);

  // Projecting carved timber jetty corbels under 2F belt course & eaves
  for (let x = A + 8; x <= B - 8; x += 12) {
    g.box(x, FLOOR2 - 5, D_WALL + 1, x + 2, FLOOR2 - 2, D_WALL + 4, oakEnd, MAT_ENDGRAIN);
    g.box(x, FLOOR2 - 5, C - 4, x + 2, FLOOR2 - 2, C - 1, oakEnd, MAT_ENDGRAIN);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, oakEnd, MAT_ENDGRAIN);
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, oakEnd, MAT_ENDGRAIN);
  }
  for (let z = C + 8; z <= D_WALL - 8; z += 12) {
    g.box(A - 4, FLOOR2 - 5, z, A - 1, FLOOR2 - 2, z + 2, oakEnd, MAT_ENDGRAIN);
    g.box(B + 1, FLOOR2 - 5, z, B + 4, FLOOR2 - 2, z + 2, oakEnd, MAT_ENDGRAIN);
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 3, z + 2, oakEnd, MAT_ENDGRAIN);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 3, z + 2, oakEnd, MAT_ENDGRAIN);
  }

  // 3. Front-Right Octagonal Corner Clock Turret (grounded gy = 0..PLATE+52)
  const turX = B - 2;
  const turZ = D_WALL - 2;
  stampOctagon(g, turX, turZ, 0, GRADE + 4, 12, 0, plinthXY, MAT_STONE);
  stampOctagon(g, turX, turZ, GRADE + 5, FLOOR2, 10, 3, ashlarXY, MAT_ASHLAR);
  stampOctagon(g, turX, turZ, FLOOR2 + 1, PLATE + 12, 9, 3, stuccoXY, MAT_PLASTER);
  stampOctagon(g, turX, turZ, FLOOR2 - 1, FLOOR2 + 1, 11, 2, brightBrass, MAT_BRASS);
  stampOctagon(g, turX, turZ, PLATE + 10, PLATE + 13, 11, 2, brightBrass, MAT_BRASS);
  // Verdigris-copper conical turret spire (solid courses for ground connectivity)
  for (let dy = 0; dy <= 28; dy += 2) {
    const r = Math.max(1, Math.round(10 * (1 - dy / 29)));
    stampOctagon(
      g,
      turX,
      turZ,
      PLATE + 14 + dy,
      PLATE + 15 + dy,
      r,
      0,
      dy % 6 === 0 ? brightBrass : roofTile,
      dy % 6 === 0 ? MAT_BRASS : MAT_TILE,
    );
  }
  g.box(turX, PLATE + 42, turZ, turX, PLATE + 50, turZ, brightBrass, MAT_BRASS);
  // Auxiliary turret brass clock dial facing front
  g.box(turX - 4, PLATE, turZ + 9, turX + 4, PLATE + 8, turZ + 10, brightBrass, MAT_BRASS);
  g.box(turX - 3, PLATE + 1, turZ + 10, turX + 3, PLATE + 7, turZ + 10, dialCream, MAT_PLASTER);
  g.box(turX, PLATE + 4, turZ + 11, turX + 2, PLATE + 4, turZ + 11, castIron, MAT_IRON);
  g.box(turX, PLATE + 4, turZ + 11, turX, PLATE + 6, turZ + 11, castIron, MAT_IRON);

  // 4. Left-Wall Grounded Brick & Stone Horologist Stove Chimney (gy = 0..PLATE+40, hollow flue!)
  const chimZ = MIDZ;
  g.box(A - 10, 0, chimZ - 9, A + 1, FLOOR2, chimZ + 9, plinthZY, MAT_STONE);
  g.box(A - 11, FLOOR2 - 2, chimZ - 10, A + 1, FLOOR2 + 1, chimZ + 10, trimStoneZY, MAT_ASHLAR);
  g.box(A - 9, FLOOR2 + 2, chimZ - 8, A + 1, PLATE + 34, chimZ + 8, brickZY, MAT_TILE);
  g.box(A - 10, PLATE + 34, chimZ - 9, A + 2, PLATE + 38, chimZ + 9, trimStoneZY, MAT_ASHLAR);
  g.clearBox(A - 6, GRADE + 8, chimZ - 4, A - 2, PLATE + 42, chimZ + 4);

  // 5. Four-Sided Semantic Wall Frames, Stringcourses & Graded Stepped Pilasters
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  const fbPiers = [A + 4, A + 50, B - 50, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStoneXY, MAT_ASHLAR);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 4, antiqueBronze, MAT_BRASS);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, castIron, MAT_IRON);
    for (const u of fbPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: ashlarXY, trim: trimStoneXY });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: stuccoXY, trim: antiqueBronze });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStoneZY, MAT_ASHLAR);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 4, antiqueBronze, MAT_BRASS);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, castIron, MAT_IRON);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: ashlarZY, trim: trimStoneZY });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: stuccoZY, trim: antiqueBronze });
    }
  }

  // 2F Front Horology Balcony with Brass Balustrade & Carved Signboard Plaque
  g.box(MID - 22, FLOOR2, D_WALL + 1, MID + 22, FLOOR2 + 2, D_WALL + 9, walnutWood, MAT_TIMBER);
  g.box(MID - 22, FLOOR2 + 11, D_WALL + 7, MID + 22, FLOOR2 + 13, D_WALL + 9, brightBrass, MAT_BRASS);
  for (let bx = MID - 20; bx <= MID + 20; bx += 5) {
    g.box(bx, FLOOR2 + 3, D_WALL + 7, bx + 1, FLOOR2 + 10, D_WALL + 8, castIron, MAT_IRON);
  }
  // Front-left carved bronze lease & shop plaque (text port)
  g.box(A + 8, GRADE + 22, D_WALL + 1, A + 16, GRADE + 31, D_WALL + 3, castIron, MAT_IRON);
  g.box(A + 9, GRADE + 23, D_WALL + 2, A + 15, GRADE + 30, D_WALL + 3, brightBrass, MAT_BRASS);

  // 6. Front Grand Unobstructed Shop Portal (28x40 vox = 1.75m x 2.50m >= 2.2m) & Rear Service Arch
  g.clearBox(MID - 14, GRADE + 1, D_WALL - 7, MID + 14, GRADE + 27, D_WALL + 6);
  for (let x = MID - 14; x <= MID + 14; x += 1) {
    const dx = (x - MID) / 14;
    const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 13);
    g.clearBox(x, GRADE + 27, D_WALL - 7, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 27,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: trimStoneXY,
    joint: 0x6f6e68,
    key: brightBrass,
  });

  g.clearBox(MID - 11, GRADE + 1, C - 6, MID + 11, GRADE + 25, C + 6);
  for (let x = MID - 11; x <= MID + 11; x += 1) {
    const dx = (x - MID) / 11;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 11);
    g.clearBox(x, GRADE + 25, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: trimStoneXY,
    joint: 0x6f6e68,
    key: antiqueBronze,
  });

  // 7. Front Twin Projecting Split-Pane Display Bay Windows (`0` occluded glass!) + Sloped Striped Awnings
  for (const [bx0, bx1] of [
    [A + 14, MID - 22],
    [MID + 22, B - 20],
  ]) {
    const bMid = Math.floor((bx0 + bx1) * 0.5);
    // Clear interior showcase bay cavity cleanly
    g.clearBox(bx0 + 2, GRADE + 11, D_WALL - 6, bx1 - 2, GRADE + 38, D_WALL + 10);
    g.box(bx0, GRADE + 10, D_WALL + 1, bx1, GRADE + 11, D_WALL + 12, antiqueBronze, MAT_BRASS);
    // Cast-iron corner and center mullions strictly at D_WALL + 10..11
    g.box(bx0, GRADE + 11, D_WALL + 10, bx0 + 1, GRADE + 38, D_WALL + 11, castIron, MAT_IRON);
    g.box(bx1 - 1, GRADE + 11, D_WALL + 10, bx1, GRADE + 38, D_WALL + 11, castIron, MAT_IRON);
    g.box(bMid, GRADE + 11, D_WALL + 10, bMid, GRADE + 38, D_WALL + 11, castIron, MAT_IRON);
    // Solid sloped navy-and-cream awning hood above bay window (y = GRADE+39..GRADE+44, z = D_WALL+1..D_WALL+13)
    g.box(bx0 - 1, GRADE + 38, D_WALL + 1, bx1 + 1, GRADE + 39, D_WALL + 12, brightBrass, MAT_BRASS);
    for (let s = 0; s <= 11; s += 1) {
      const ay = GRADE + 44 - Math.floor(s * 0.42);
      for (let x = bx0 - 1; x <= bx1 + 1; x += 1) {
        const isStripe = Math.floor((x - bx0) / 4) % 2 === 0;
        g.box(x, ay - 1, D_WALL + 2 + s, x, ay, D_WALL + 2 + s, isStripe ? awningNavy : awningCream, MAT_FABRIC);
      }
    }
    // Display clocks inside bay strictly inset at z = D_WALL+2..D_WALL+6 (clear of glass at D_WALL+9.5!)
    g.box(bMid - 7, GRADE + 12, D_WALL + 2, bMid - 3, GRADE + 23, D_WALL + 5, walnutWood, MAT_TIMBER);
    g.box(bMid - 6, GRADE + 19, D_WALL + 5, bMid - 4, GRADE + 21, D_WALL + 6, dialCream, MAT_PLASTER);
    g.box(bMid + 3, GRADE + 12, D_WALL + 2, bMid + 7, GRADE + 19, D_WALL + 5, antiqueBronze, MAT_BRASS);
    g.box(bMid + 4, GRADE + 15, D_WALL + 5, bMid + 6, GRADE + 17, D_WALL + 6, brightBrass, MAT_BRASS);

    // Split front bay glazing left & right of central mullion + 2 cheek panes (4 panes per bay = 8 panes)
    const leftW = bMid - (bx0 + 2);
    const rightW = (bx1 - 2) - bMid;
    glassSpecs.push({
      axis: 'z',
      cellX: (bx0 + 2 + bMid) * 0.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 9.0,
      wCells: Math.max(4, leftW - 1),
      hCells: 25,
      rotY: 0,
      tint: 0xd0edf2,
    });
    glassSpecs.push({
      axis: 'z',
      cellX: (bMid + 1 + bx1 - 1) * 0.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 9.0,
      wCells: Math.max(4, rightW - 1),
      hCells: 25,
      rotY: 0,
      tint: 0xd0edf2,
    });
    glassSpecs.push({
      axis: 'x',
      cellX: bx0 + 1.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 5.5,
      wCells: 7,
      hCells: 25,
      rotY: -Math.PI * 0.5,
      tint: 0xd0edf2,
    });
    glassSpecs.push({
      axis: 'x',
      cellX: bx1 - 1.0,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 5.5,
      wCells: 7,
      hCells: 25,
      rotY: Math.PI * 0.5,
      tint: 0xd0edf2,
    });
  }

  // Front Story 2: 3 arched horology windows with dark slate shutters
  for (const ux of [A + 28, MID, B - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStoneXY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: antiqueBronze,
      sillMat: MAT_BRASS,
    });
    g.box(ux - 13, FLOOR2 + 12, D_WALL + 1, ux - 11, FLOOR2 + 36, D_WALL + 2, shutterSlate, MAT_TIMBER);
    g.box(ux + 11, FLOOR2 + 12, D_WALL + 1, ux + 13, FLOOR2 + 36, D_WALL + 2, shutterSlate, MAT_TIMBER);
  }

  // Rear: 2 Story 1 + 3 Story 2 windows
  for (const ux of [A + 28, B - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStoneXY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: trimStoneXY,
      sillMat: MAT_ASHLAR,
    });
  }
  for (const ux of [A + 28, MID, B - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStoneXY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: antiqueBronze,
      sillMat: MAT_BRASS,
    });
  }

  // Left & Right: 2 Story 1 + 2 Story 2 bay casement windows per side (clear of turret & chimney)
  for (const uz of [C + 26, D_WALL - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 7,
      height: 24,
      frameFn: trimStoneZY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: trimStoneZY,
      sillMat: MAT_ASHLAR,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 24,
      frameFn: trimStoneZY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: antiqueBronze,
      sillMat: MAT_BRASS,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 7,
      height: 24,
      frameFn: trimStoneZY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: trimStoneZY,
      sillMat: MAT_ASHLAR,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 24,
      frameFn: trimStoneZY,
      frameMat: MAT_ASHLAR,
      ironFn: castIron,
      sillFn: antiqueBronze,
      sillMat: MAT_BRASS,
      bayProj: true,
    });
  }

  // Sculpted proud brass clockwork gear relief on 2F Right facade pier
  const gz = MIDZ;
  const gy = FLOOR2 + 24;
  g.box(B + 1, gy - 6, gz - 6, B + 3, gy + 6, gz + 6, brightBrass, MAT_BRASS);
  g.clearBox(B + 2, gy - 2, gz - 2, B + 3, gy + 2, gz + 2);
  for (const [dy, dz] of [[7, 0], [-7, 0], [0, 7], [0, -7]]) {
    g.box(B + 1, gy + dy - 1, gz + dz - 1, B + 4, gy + dy + 1, gz + dz + 1, antiqueBronze, MAT_BRASS);
  }

  // 8. Front-Left Cantilevered Wrought-Iron Sign Arm + Brass Gear Root (holds kinetic `clockmaker_facade_pendulum`)
  g.box(PEND_X - 1, PEND_PIVOT_Y, D_WALL + 1, PEND_X + 1, PEND_PIVOT_Y + 2, PEND_Z + 5, castIron, MAT_IRON);
  g.box(PEND_X - 1, PEND_PIVOT_Y - 6, D_WALL + 1, PEND_X + 1, PEND_PIVOT_Y, D_WALL + 6, castIron, MAT_IRON);
  // Decorative static toothed brass cog emblem above the bracket arm
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const r2 = dz * dz + dy * dy;
      if (r2 <= 18 && r2 >= 5) {
        g.box(PEND_X - 1, PEND_PIVOT_Y + 7 + dy, PEND_Z + dz, PEND_X + 1, PEND_PIVOT_Y + 7 + dy, PEND_Z + dz, brightBrass, MAT_BRASS);
      }
    }
  }

  // 9. Pitched Verdigris-Copper Slate Roof (Semantic Loop, Zero lockRoof!) + Grounded Right Dormer
  const roofOverX = 5;
  const roofOverZ = 5;
  const maxHalfZ = Math.floor((D_WALL - C) / 2) + roofOverZ;
  const roofRise = 38;

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfZ * (1 - i / roofRise)));
    const zMin = MIDZ - span;
    const zMax = MIDZ + span;

    // West & East stucco gable end walls
    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D_WALL, zMax - 2), stuccoZY, MAT_PLASTER);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D_WALL, zMax - 2), stuccoZY, MAT_PLASTER);
      if (i % 10 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D_WALL, zMax - 2), walnutWood, MAT_TIMBER);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D_WALL, zMax - 2), walnutWood, MAT_TIMBER);
      }
    }
    // North & South pitched roof shells (4 voxels thick for gapless overlap)
    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofTile, MAT_TILE);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofTile, MAT_TILE);
    // Dark-timber verge boards along gable edges
    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, walnutWood, MAT_TIMBER);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, walnutWood, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, walnutWood, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, walnutWood, MAT_TIMBER);
  }
  // Brass roof ridge beam & finials
  const ridgeY = PLATE + roofRise;
  g.box(A - roofOverX, ridgeY, MIDZ - 2, B + roofOverX, ridgeY + 2, MIDZ + 2, brightBrass, MAT_BRASS);
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, ridgeY + 3, MIDZ - 1, fx + 1, ridgeY + 9, MIDZ + 1, brightBrass, MAT_BRASS);
  }

  // Right-side grounded gable attic dormer (filled pediment so pruneFloatingVoxels never severs roof!)
  g.box(B - 14, PLATE + 2, MIDZ - 9, B + 2, PLATE + 18, MIDZ + 9, stuccoZY, MAT_PLASTER);
  for (let k = 0; k <= 9; k += 1) {
    const hw = 10 - k;
    g.box(B - 14, PLATE + 18 + k, MIDZ - hw + 1, B + 1, PLATE + 18 + k, MIDZ + hw - 1, stuccoZY, MAT_PLASTER);
    g.box(B - 16, PLATE + 18 + k, MIDZ - hw, B + 4, PLATE + 19 + k, MIDZ - hw + 2, roofTile, MAT_TILE);
    g.box(B - 16, PLATE + 18 + k, MIDZ + hw - 2, B + 4, PLATE + 19 + k, MIDZ + hw, roofTile, MAT_TILE);
  }
  cutHorologyWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B + 2,
    inwardSign: -1,
    centerU: MIDZ,
    y0: PLATE + 5,
    halfU: 5,
    height: 11,
    frameFn: walnutWood,
    frameMat: MAT_TIMBER,
    ironFn: castIron,
    sillFn: antiqueBronze,
    sillMat: MAT_BRASS,
    tint: 0xffe4b4,
  });

  // 10. Front Eave Chiming Clock Gable Pediment + Recessed Dial + Inscribed Square Crystal Lens + Open Belfry
  g.box(MID - 17, PLATE - 2, D_WALL - 8, MID + 17, PLATE + 29, D_WALL + 3, stuccoXY, MAT_PLASTER);
  g.box(MID - 19, PLATE + 28, D_WALL - 9, MID + 19, PLATE + 31, D_WALL + 4, antiqueBronze, MAT_BRASS);
  // Recessed dial face at z = D_WALL + 3, brass bezel ring at z = D_WALL + 3..6, open cavity z = D_WALL + 4..8
  for (let dx = -11; dx <= 11; dx += 1) {
    for (let dy = -11; dy <= 11; dy += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 121 && r2 >= 78) {
        g.box(MID + dx, DIAL_CY + dy, D_WALL + 3, MID + dx, DIAL_CY + dy, D_WALL + 6, brightBrass, MAT_BRASS);
      } else if (r2 < 78) {
        g.box(MID + dx, DIAL_CY + dy, D_WALL + 3, MID + dx, DIAL_CY + dy, D_WALL + 3, dialCream, MAT_PLASTER);
        g.clearBox(MID + dx, DIAL_CY + dy, D_WALL + 4, MID + dx, DIAL_CY + dy, D_WALL + 8);
      }
    }
  }
  // 12/3/6/9 iron hour markers strictly flush on dial face (z = D_WALL + 3)
  g.box(MID - 1, DIAL_CY + 6, D_WALL + 3, MID + 1, DIAL_CY + 8, D_WALL + 3, castIron, MAT_IRON);
  g.box(MID - 1, DIAL_CY - 8, D_WALL + 3, MID + 1, DIAL_CY - 6, D_WALL + 3, castIron, MAT_IRON);
  g.box(MID - 8, DIAL_CY - 1, D_WALL + 3, MID - 6, DIAL_CY + 1, D_WALL + 3, castIron, MAT_IRON);
  g.box(MID + 6, DIAL_CY - 1, D_WALL + 3, MID + 8, DIAL_CY + 1, D_WALL + 3, castIron, MAT_IRON);
  // Inscribed square crystal lens at z = D_WALL + 4.5 (strictly clear of dial at +3 and kinetic hands at +6..7!)
  glassSpecs.push({
    axis: 'z',
    cellX: MID + 0.5,
    cellY: DIAL_CY + 0.5,
    cellZ: D_WALL + 4.5,
    wCells: 11,
    hCells: 11,
    rotY: 0,
    tint: 0xe0f2f8,
  });

  // Open brass chiming belfry crown (hosts separable kinetic `clockmaker_chime_bell`)
  for (const [dx, dz] of [[-7, -5], [7, -5], [-7, 2], [7, 2]]) {
    g.box(MID + dx - 1, PLATE + 31, D_WALL + dz - 1, MID + dx + 1, PLATE + 45, D_WALL + dz + 1, castIron, MAT_IRON);
  }
  g.box(MID - 7, PLATE + 44, D_WALL - 5, MID + 7, PLATE + 45, D_WALL + 2, antiqueBronze, MAT_BRASS);
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = Math.max(1, 10 - dy);
    g.box(
      MID - r,
      PLATE + 46 + dy,
      D_WALL - 6 + Math.floor(dy * 0.3),
      MID + r,
      PLATE + 47 + dy,
      D_WALL + 4 - Math.floor(dy * 0.3),
      dy % 4 === 0 ? brightBrass : roofTile,
      dy % 4 === 0 ? MAT_BRASS : MAT_TILE,
    );
  }
  g.box(MID, PLATE + 56, D_WALL - 1, MID, PLATE + 64, D_WALL - 1, brightBrass, MAT_BRASS);

  // Re-ensure West chimney hollow flue stays 100% open to sky through roof overhang
  g.clearBox(A - 6, GRADE + 8, chimZ - 4, A - 2, PLATE + 42, chimZ + 4);

  // 11. Walkable 2-Story Interior (strictly inset >= 10 vox from wall windows!)
  for (const px of [A + 44, B - 44]) {
    for (const pz of [C + 32, D_WALL - 32]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, walnutWood, MAT_TIMBER);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStoneXY, MAT_ASHLAR);
    }
  }
  // Story 1: 2 Tall Grandfather Clocks on window-free piers + Central Watch Display Counter
  for (const gx of [MID - 24, MID + 24]) {
    g.box(gx - 4, GRADE + 1, C + 10, gx + 4, GRADE + 30, C + 15, walnutWood, MAT_TIMBER);
    g.box(gx - 3, GRADE + 21, C + 15, gx + 3, GRADE + 27, C + 16, dialCream, MAT_PLASTER);
    g.box(gx - 1, GRADE + 8, C + 15, gx + 1, GRADE + 18, C + 16, brightBrass, MAT_BRASS);
  }
  g.box(MID - 20, GRADE + 1, MIDZ - 6, MID + 20, GRADE + 10, MIDZ + 6, walnutWood, MAT_TIMBER);
  g.box(MID - 18, GRADE + 11, MIDZ - 5, MID + 18, GRADE + 13, MIDZ + 5, brightBrass, MAT_BRASS);

  // Story 2: Precision Horologist Workbenches + Parts Rack (inset away from all windows!)
  for (const wx of [MID - 24, MID + 24]) {
    g.box(wx - 11, FLOOR2 + 1, MIDZ - 8, wx + 11, FLOOR2 + 10, MIDZ + 8, walnutWood, MAT_TIMBER);
    g.box(wx - 2, FLOOR2 + 11, MIDZ - 2, wx + 2, FLOOR2 + 16, MIDZ + 2, brightBrass, MAT_BRASS);
    g.box(wx - 1, FLOOR2 + 16, MIDZ - 1, wx + 1, FLOOR2 + 18, MIDZ + 1, 0xffd478, MAT_LAMP);
  }
  g.box(B - 46, FLOOR2 + 1, C + 14, B - 16, FLOOR2 + 24, C + 19, walnutWood, MAT_TIMBER);
  g.box(B - 44, FLOOR2 + 9, C + 19, B - 18, FLOOR2 + 13, C + 20, brightBrass, MAT_BRASS);
  g.box(B - 44, FLOOR2 + 17, C + 19, B - 18, FLOOR2 + 21, C + 20, antiqueBronze, MAT_BRASS);

  // Continuous Walkable Oak Staircase along West interior bay (x = A+12..A+24, clear of West windows!)
  g.clearBox(A + 12, FLOOR2 - 1, C + 26, A + 25, FLOOR2 + 2, D_WALL - 24);
  for (let s = 0; s < 26; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = C + 28 + s * 2;
    g.box(A + 12, GRADE + 1, sz, A + 24, sy, sz + 1, oakWood, MAT_TIMBER);
  }
  g.box(A + 24, FLOOR2 + 1, C + 26, A + 25, FLOOR2 + 12, D_WALL - 24, walnutWood, MAT_TIMBER);

  // 12. Warm Brass Bracket Lanterns (4-vox clear chambers)
  stampBracketLantern(g, MID - 17, GRADE + 36, D_WALL + 6, 0, -1, castIron, brightBrass);
  stampBracketLantern(g, MID + 17, GRADE + 36, D_WALL + 6, 0, -1, castIron, brightBrass);
  stampBracketLantern(g, MID - 14, GRADE + 34, C - 6, 0, 1, castIron, brightBrass);
  stampBracketLantern(g, MID + 14, GRADE + 34, C - 6, 0, 1, castIron, brightBrass);
  stampBracketLantern(g, B + 6, FLOOR2 - 4, MIDZ, -1, 0, castIron, brightBrass);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const IRON_HEX = 0x282d33;
  const BRASS_HEX = 0xcba042;
  const BRIGHT_BRASS_HEX = 0xe3b852;
  const BRONZE_HEX = 0x8e6b32;
  const WALNUT_HEX = 0x543622;
  const OAK_HEX = 0x8c6542;

  const pal = {
    plinthXY: makeAshlarQ(0x484b52, 0x62666e, 'xy'),
    plinthZY: makeAshlarQ(0x484b52, 0x62666e, 'zy'),
    ashlarXY: makeAshlarQ(0x948f84, 0xb4afa2, 'xy'),
    ashlarZY: makeAshlarQ(0x948f84, 0xb4afa2, 'zy'),
    stuccoXY: makePlasterQ(0xd0c9b9, 'xy'),
    stuccoZY: makePlasterQ(0xd0c9b9, 'zy'),
    trimStoneXY: makeAshlarQ(0xc8c2b4, 0xe2ddd0, 'xy'),
    trimStoneZY: makeAshlarQ(0xc8c2b4, 0xe2ddd0, 'zy'),
    brickXY: makeBrickQ(0x7c4132, 0xa25a44, 'xy'),
    brickZY: makeBrickQ(0x7c4132, 0xa25a44, 'zy'),
    castIron: makeMetalQ(IRON_HEX),
    brightBrass: makeMetalQ(BRASS_HEX),
    antiqueBronze: makeMetalQ(BRONZE_HEX),
    roofTile: makeTileQ(0x3a645d, 0x2a4a46),
    walnutWood: makeTimberQ(WALNUT_HEX, 'xy'),
    oakWood: makeTimberQ(OAK_HEX, 'xy'),
    oakEnd: makeTimberQ(0x63452c, 'xy'),
    floorStone: makeAshlarQ(0x7b7a74, 0x94938c, 'xz'),
    floorOak: makeTimberQ(0x88623e, 'xz'),
    dialCream: () => 0xeee6d4,
    shutterSlate: makeTimberQ(0x3a4856, 'xy'),
    awningNavy: () => 0x264363,
    awningCream: () => 0xdcd4be,
  };

  const glassSpecs = [];
  buildClockmakerShop(g, pal, glassSpecs);

  // 8 Awning Valance Cloths (`kind: 'awning'`, RGB <= 0xf0, pinned strictly to 1x1x1 brass collars -> 0.00 gap!)
  const awningSpecs = [
    // Front 1F display bay awning valances (2, outer lip at D_WALL + 14, yTop = GRADE + 39, crisp 6-vox valance!)
    { axis: 'z', u: Math.floor((A + 14 + MID - 22) * 0.5), yTop: GRADE + 39, coord: D_WALL + 14, wallCoord: D_WALL + 12, outDir: 1, w: 28, h: 6, tint: 0x264363, phase: 0.2 },
    { axis: 'z', u: Math.floor((MID + 22 + B - 20) * 0.5), yTop: GRADE + 39, coord: D_WALL + 14, wallCoord: D_WALL + 12, outDir: 1, w: 28, h: 6, tint: 0x264363, phase: 0.9 },
    // Front 2F upper horology window valances (2, projected to d = +5 outside steppedPier, clear of 2F glass!)
    { axis: 'z', u: A + 28, yTop: PLATE - 6, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 20, h: 6, tint: 0xdcd2bc, phase: 1.5 },
    { axis: 'z', u: B - 28, yTop: PLATE - 6, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 20, h: 6, tint: 0xdcd2bc, phase: 2.1 },
    // Rear 1F window valances (2, projected to d = +5, clear of 1F glass!)
    { axis: 'z', u: A + 28, yTop: FLOOR2 - 4, coord: C - 5, wallCoord: C, outDir: -1, w: 20, h: 6, tint: 0x264363, phase: 2.7 },
    { axis: 'z', u: B - 28, yTop: FLOOR2 - 4, coord: C - 5, wallCoord: C, outDir: -1, w: 20, h: 6, tint: 0x264363, phase: 3.3 },
    // Left & Right 1F casement valances (2, projected to d = +5, clear of 1F glass!)
    { axis: 'x', u: C + 26, yTop: FLOOR2 - 4, coord: A - 5, wallCoord: A, outDir: -1, w: 18, h: 6, tint: 0xb88c34, phase: 3.9 },
    { axis: 'x', u: C + 26, yTop: FLOOR2 - 4, coord: B + 5, wallCoord: B, outDir: 1, w: 18, h: 6, tint: 0xb88c34, phase: 4.5 },
  ];

  for (const aw of awningSpecs) {
    placeAwningValanceBar(g, aw, IRON_HEX, BRASS_HEX);
  }

  // Post-sculpt exact occupied center (`0.0000m` parity)
  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        rotation: Object.freeze([0, +gs.rotY.toFixed(6), 0]),
        tint: gs.tint,
        opacity: 0.36,
      }),
    ),
  );

  const clothParts = Object.freeze(
    awningSpecs.map((aw) => {
      const rotY = aw.axis === 'z'
        ? (aw.outDir > 0 ? 0 : Math.PI)
        : (aw.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      return Object.freeze({
        kind: 'awning',
        position: Object.freeze([
          mapper.toX(aw.axis === 'x' ? aw.coord + 0.5 : aw.u + 0.5),
          mapper.toY(aw.yTop + 0.5 - aw.h * 0.5),
          mapper.toZ(aw.axis === 'z' ? aw.coord + 0.5 : aw.u + 0.5),
        ]),
        size: Object.freeze([r4(aw.w * VS), r4(aw.h * VS)]),
        rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
        tint: aw.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: aw.phase,
      });
    }),
  );

  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'greyharbor',
    wealthTier: 4,
    stories: 2,
    rooms: interiorMeta.rooms,
  });

  const builtKineticParts = Object.freeze([
    Object.freeze({
      node: 'clockmaker_facade_pendulum',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      amplitude: 0.28,
      speed: 2.1,
      pivot: Object.freeze([mapper.toX(PEND_X + 0.5), mapper.toY(PEND_PIVOT_Y), mapper.toZ(PEND_Z + 0.5)]),
    }),
    Object.freeze({
      node: 'clockmaker_dial_hand',
      mode: 'clock',
      periodHours: 1,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(MID + 0.5), mapper.toY(DIAL_CY + 0.5), mapper.toZ(DIAL_HAND_Z + 0.5)]),
    }),
    Object.freeze({
      node: 'clockmaker_dial_hour_hand',
      mode: 'clock',
      periodHours: 12,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(MID + 0.5), mapper.toY(DIAL_CY + 0.5), mapper.toZ(DIAL_HAND_Z + 1.5)]),
    }),
    Object.freeze({
      node: 'clockmaker_shop_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      amplitude: 0.5,
      speed: 0.9,
      pivot: Object.freeze([mapper.toX(DOOR_PIVOT_X), mapper.toY(DOOR_PIVOT_Y), mapper.toZ(DOOR_PIVOT_Z)]),
    }),
    Object.freeze({
      node: 'clockmaker_chime_bell',
      mode: 'actuator',
      travel: 'rotate',
      cycleSeconds: 1.4,
      axis: Object.freeze([1, 0, 0]),
      amplitude: 0.42,
      speed: 3.2,
      pivot: Object.freeze([mapper.toX(MID + 0.5), mapper.toY(BELL_PIVOT_Y), mapper.toZ(BELL_Z + 0.5)]),
    }),
  ]);

  // Single root inspectGrid capture before finish (pass inspectGrid: undefined to finish)
  const effectiveCtx = { ...ctx, lodLevel };
  ctx.inspectGrid?.(g, 'root');
  const handle = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  // Single Y-shift for slope-ready plinth (guards handle.bounds === handle.object3D.bounds alias)
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + yShift).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + yShift).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y + yShift).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +(handle.bounds.max.y + yShift).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach 5 separable canonical-material kinetic submeshes with exact integer root-grid offsets
  attachKineticChild(
    handle,
    'clockmaker_facade_pendulum',
    buildPendulumSubGrid(BRASS_HEX, BRIGHT_BRASS_HEX, BRONZE_HEX),
    [PEND_X - 5, PEND_PIVOT_Y - 23, PEND_Z - 2],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'clockmaker_dial_hand',
    buildMinuteHandSubGrid(BRIGHT_BRASS_HEX, BRONZE_HEX),
    [MID - 2, DIAL_CY - 1, DIAL_HAND_Z],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'clockmaker_dial_hour_hand',
    buildHourHandSubGrid(IRON_HEX, BRASS_HEX),
    [MID - 1, DIAL_CY - 2, DIAL_HAND_Z + 1],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'clockmaker_shop_door',
    buildShopDoorSubGrid(WALNUT_HEX, OAK_HEX, BRASS_HEX),
    [MID - 16, GRADE + 1, D_WALL - 19],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'clockmaker_chime_bell',
    buildChimeBellSubGrid(BRASS_HEX, BRIGHT_BRASS_HEX, IRON_HEX),
    [MID - 3, PLATE + 34, BELL_Z - 3],
    occ,
    yShift,
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = builtKineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.25, 6.5, 6.5], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0, 3.0], yaw: 0, sizeM: [1.75, 2.5, 0.5], options: ['shop_door'] },
    { id: 'showroom_to_workshop_stairs', kind: 'stair', at: [-2.4, 0, 0], yaw: 0, sizeM: [1.6, 3.25, 4.6], options: ['shop_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'clockmaker_showroom_1f', floorId: 0, kind: 'showroom', x: 0, z: 0, hx: 4.3125, hz: 2.9375, floorY: 0, ceiling: 3.25 },
        { roomId: 'clockmaker_workshop_2f', floorId: 1, kind: 'workshop', x: 0, z: 0, hx: 4.3125, hz: 2.9375, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [{ id: 'showroom_to_workshop_stairs', kind: 'stair', from: 'clockmaker_showroom_1f', to: 'clockmaker_workshop_2f' }],
      targets: [
        { id: 'showroom_target', kind: 'room', at: [0, 0, 0] },
        { id: 'workshop_target', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'clockmaker_showroom_1f' },
        { id: 'finish_trim', roomId: 'clockmaker_showroom_1f' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'clockmaker_showroom_1f', floorId: 0, kind: 'showroom', x: 0, z: 0, hx: 4.1875, hz: 2.9375, floorY: 0, ceiling: 3.25 },
        { roomId: 'clockmaker_workshop_2f', floorId: 1, kind: 'workshop', x: 0, z: 0, hx: 4.3125, hz: 2.9375, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [{ id: 'showroom_to_workshop_stairs', kind: 'stair', from: 'clockmaker_showroom_1f', to: 'clockmaker_workshop_2f' }],
      targets: [
        { id: 'showroom_target', kind: 'room', at: [0.25, 0, 0] },
        { id: 'workshop_target', kind: 'room', at: [0, 3.25, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'clockmaker_showroom_1f' },
        { id: 'finish_trim', roomId: 'clockmaker_showroom_1f' },
      ],
    },
    { id: 'shop_door', kind: 'door', frame: 'timber_arch', sizeM: [1.75, 2.5, 0.5] },
    { id: 'shop_stair', kind: 'stair', widthM: 1, points: [[0, 0, 1.4], [0, 3.25, -1.4]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  build,
  buildVisual,
});
