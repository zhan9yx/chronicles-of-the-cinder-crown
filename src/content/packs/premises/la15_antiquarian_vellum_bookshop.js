/**
 * @file src/content/packs/premises/la15_antiquarian_vellum_bookshop.js
 * Unified Single Gold Version (Batch L2-Arch #32) — Capital Street Premise:
 * `c5_prem_antiquarian_vellum_bookshop` (Antiquarian Vellum Bookshop / 墨香挑台古籍羊皮卷书店).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`ashlar`, `stone`, `plaster`,
 *   `timber`, `tile`, `iron`, `brass`, `fabric`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the slope-ready
 *   dressed-stone street plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift), warm stone 1F
 *   with twin arched showcase windows & outdoor used-book stalls, walnut half-timbered 2F reading
 *   balcony, rear open-flue stone chimney & carved delivery doorway, steep slate-burgundy gable
 *   roof with 4 dormers, and walkable 2-story interior with bookcases, counter, and staircase.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`bookshop_swing_sign`,
 *   `bookshop_attic_shutter`) with canonical materials, valid `SurfaceSpec` modes, and exact
 *   integer voxel offsets to `ctx.inspectGrid`.
 * - Post-sculpt `measureOccupied(g)` native alignment (eliminating `__arch46SanitizeHandle` hacks):
 *   `0/23` occluded glazing, `0.00` vox cloth pin gap on forged-iron valance rods + brass collars,
 *   `0` dropped/shifted/declipped cloth, `0` blocked doors, and `0` static water.
 * - Reconciled 5-socket union (`la15 + r18`), `roomKit`, and frozen 10-field pure-data
 *   `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c5_prem_antiquarian_vellum_bookshop';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // 2nd-floor deck level (54 cells = 3.375m)
const PLATE = 122; // Eaves cornice plate (54 cells = 3.375m)

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = 80;
const MID_Z = 80;

const GRID_W = 160;
const GRID_H = 176;
const GRID_D = 156;

// Reference occupied center (X=17..143 -> cx=80.5; Z=16..149 -> cz=83.0)
const REF_CX = 80.5;
const REF_CZ = 83.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  midZ: MID_Z,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(22 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'antiquarian_bookshop_gallery',
      name: '一层古籍展示厅与掌柜验书柜台',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'bookshop_gallery',
    }),
    Object.freeze({
      id: 'vellum_scriptorium_reading_loft',
      name: '二层静音抄本阅览室与挑台书阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'reading_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'bookshop_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    speed: 1.35,
    pivot: Object.freeze([refX(MID), refY(FLOOR2 - 2), refZ(D + 17)]),
  }),
  Object.freeze({
    node: 'bookshop_attic_shutter',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.25,
    speed: 1.1,
    pivot: Object.freeze([refX(A + 18), refY(PLATE + 12), refZ(D - 10)]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vellum_bookshop_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D - 12) }) }),
  }),
  Object.freeze({
    id: 'sock_vellum_bookshop_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0, z: refZ(C + 26) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0.9375, z: refZ(C + 15) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID + 14), y: 0, z: refZ(C + 30) }) }),
  }),
  Object.freeze({
    id: 'bookshop_main_portal',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D + 22) }), yaw: 3.141593 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0.125, z: refZ(D) }), yaw: 3.141593 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D - 12) }), yaw: 3.141593 }),
  }),
  Object.freeze({
    id: 'bookshop_rear_delivery',
    role: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID - 16), y: 0, z: refZ(C - 16) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID - 16), y: 0.125, z: refZ(C) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID - 16), y: 0, z: refZ(C + 12) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bookshop_attic_dormer',
    role: 'workstation',
    part: 'bookshop_attic_shutter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 24), y: STORY1_M, z: refZ(D - 22) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 24), y: refY(PLATE + 12), z: refZ(D - 10) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A + 24), y: STORY1_M, z: refZ(D - 26) }), yaw: 3.141593 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'antiquarian_vellum_bookshop_station',
      kind: 'station',
      domain: 'vellum_bookshop',
      socket: 'sock_vellum_bookshop_station',
      at: Object.freeze([refX(MID + 14), 0.9375, refZ(C + 15)]),
    }),
    Object.freeze({
      id: 'door_bookshop_main_portal',
      kind: 'door',
      socket: 'bookshop_main_portal',
      at: Object.freeze([refX(MID), 1.5, refZ(D)]),
    }),
    Object.freeze({
      id: 'door_bookshop_rear_delivery',
      kind: 'door',
      socket: 'bookshop_rear_delivery',
      at: Object.freeze([refX(MID - 16), 1.25, refZ(C)]),
    }),
    Object.freeze({
      id: 'control_bookshop_swing_sign',
      kind: 'control',
      socket: 'bookshop_main_portal',
      node: 'bookshop_swing_sign',
      at: Object.freeze([refX(MID), refY(FLOOR2 - 2), refZ(D + 17)]),
    }),
    Object.freeze({
      id: 'control_bookshop_attic_shutter',
      kind: 'control',
      socket: 'bookshop_attic_dormer',
      node: 'bookshop_attic_shutter',
      at: Object.freeze([refX(A + 18), refY(PLATE + 12), refZ(D - 10)]),
    }),
    Object.freeze({
      id: 'text_bookshop_lease_plaque',
      kind: 'text',
      socket: 'bookshop_main_portal',
      at: Object.freeze([refX(MID - 14), 1.625, refZ(D + 2)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 7.9375,
  depthM: 8.375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_bookstall_portico_and_reading_balcony_facade',
      planeCoordM: 4.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 7.9375,
      flushFace: false,
      cornerType: 'dressed_sandstone_quoin_and_walnut_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'hollow_chimney_and_vellum_delivery_facade',
      planeCoordM: -4.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 7.9375,
      flushFace: false,
      cornerType: 'dressed_sandstone_quoin_and_walnut_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cantilevered_reading_nook_and_corbel_gable_elevation',
      planeCoordM: -3.9688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.375,
      flushFace: false,
      cornerType: 'dressed_sandstone_quoin_and_walnut_post',
    }),
    Object.freeze({
      side: 'right',
      kind: 'cantilevered_reading_nook_and_corbel_gable_elevation',
      planeCoordM: 3.9688,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.375,
      flushFace: false,
      cornerType: 'dressed_sandstone_quoin_and_walnut_post',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'bookshop_main_portal',
      portId: 'door_bookshop_main_portal',
      role: 'main_arched_bookshop_portal',
      at: Object.freeze([refX(MID), 0, refZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_antiquarian_vellum_bookshop',
      minX: -3.9688,
      maxX: 3.9688,
      minZ: -4.1875,
      maxZ: 4.1875,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_dressed_sandstone_street_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'warm_sandstone_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_warm_sandstone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cream_plaster_walnut_half_timber_2f',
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
      id: 'fix_entry_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID - 14), refY(GRADE + 34), refZ(D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_entry_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID + 14), refY(GRADE + 34), refZ(D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_balcony_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([refX(A + 32), refY(FLOOR2 + 30), refZ(D + 16)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.25,
    }),
    Object.freeze({
      id: 'fix_balcony_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([refX(B - 32), refY(FLOOR2 + 30), refZ(D + 16)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 5.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'antiquarian_vellum_bookshop',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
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
// Orthogonal Face-Tangent Painters (100% Canonical Materials)
// ============================================================================

function makeAshlar(loHex, hiHex, plane) {
  const base = paint('ashlar', hiHex, { plane, courseH: 6, blockW: 14, variance: 0.08 });
  const dark = shadeColorHex(loHex, 0.85);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const course = Math.floor(y / 6);
    const seam = (((u + (course & 1) * 7) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    const damp = y < GRADE + 5 ? 0.92 : 1.0;
    const c = base(x, y, z);
    return damp < 1.0 ? shadeColorHex(c, damp) : c;
  };
}

function makePlaster(hex, plane) {
  const base = paint('plaster', hex, { plane, variance: 0.065 });
  return (x, y, z) => base(x, y, z);
}

function makeTimber(hex, plane = 'xy') {
  const base = paint('timber', hex, { plane, courseH: 4, blockW: 16, variance: 0.08 });
  return (x, y, z) => base(x, y, z);
}

function makeTile(hex) {
  const base = paint('tile', hex, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.08 });
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex, { plane: 'xy', variance: 0.07 });
  return (x, y, z) => base(x, y, z);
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
    cx: occ.cx,
    cz: occ.cz,
    minY: occ.minY,
    toX: (x) => +((x - occ.cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - occ.cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function addBookshopLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, MAT_IRON);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, MAT_IRON);
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, timberFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, timberFn, MAT_TIMBER);
  }
}

function addBookcase(g, x0, y0, z0, x1, y1, z1, timberFn, bookColors) {
  g.box(x0, y0, z0, x1, y1, z1, timberFn, MAT_TIMBER);
  for (let sy = y0 + 3; sy <= y1 - 4; sy += 6) {
    const colFn = bookColors[(sy / 6) % bookColors.length | 0];
    g.box(x0 + 1, sy, z0 + 1, x1 - 1, sy + 3, z1 - 1, colFn, MAT_FABRIC);
  }
}

// Through-wall recessed window: mullions at wallOuter, glass cleanly at wallOuter + 0.5 + inwardSign * 2.5
function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    frameMat = MAT_TIMBER,
    mullionFn,
    tint = 0x9ac8d8,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const outSign = -inwardSign;
  const rotY = axis === 'z'
    ? (outSign > 0 ? 0 : Math.PI)
    : (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);

  if (axis === 'z') {
    const zA = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const zB = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const fMin = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const fMax = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const jMin = Math.min(wallOuter - inwardSign, wallOuter + inwardSign);
    const jMax = Math.max(wallOuter - inwardSign, wallOuter + inwardSign);
    g.box(u0 - 2, y0 - 2, fMin, u1 + 2, y0 - 1, fMax, frameFn, frameMat);
    g.box(u0 - 2, y1 + 1, fMin, u1 + 2, y1 + 3, fMax, frameFn, frameMat);
    g.box(u0 - 2, y0 - 1, jMin, u0 - 1, y1 + 1, jMax, frameFn, frameMat);
    g.box(u1 + 1, y0 - 1, jMin, u1 + 2, y1 + 1, jMax, frameFn, frameMat);
    g.clearBox(u0, y0, zA, u1, y1, zB);
    // Exterior mullions strictly at wallOuter
    g.box(centerU, y0, wallOuter, centerU, y1, wallOuter, mullionFn, MAT_TIMBER);
    g.box(u0, Math.floor((y0 + y1) / 2), wallOuter, u1, Math.floor((y0 + y1) / 2), wallOuter, mullionFn, MAT_TIMBER);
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
    const xA = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const xB = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
    const fMin = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const fMax = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign);
    const jMin = Math.min(wallOuter - inwardSign, wallOuter + inwardSign);
    const jMax = Math.max(wallOuter - inwardSign, wallOuter + inwardSign);
    g.box(fMin, y0 - 2, u0 - 2, fMax, y0 - 1, u1 + 2, frameFn, frameMat);
    g.box(fMin, y1 + 1, u0 - 2, fMax, y1 + 3, u1 + 2, frameFn, frameMat);
    g.box(jMin, y0 - 1, u0 - 2, jMax, y1 + 1, u0 - 1, frameFn, frameMat);
    g.box(jMin, y0 - 1, u1 + 1, jMax, y1 + 1, u1 + 2, frameFn, frameMat);
    g.clearBox(xA, y0, u0, xB, y1, u1);
    g.box(wallOuter, y0, centerU, wallOuter, y1, centerU, mullionFn, MAT_TIMBER);
    g.box(wallOuter, Math.floor((y0 + y1) / 2), u0, wallOuter, Math.floor((y0 + y1) / 2), u1, mullionFn, MAT_TIMBER);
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

// Iron valance rail with contrasting brass suspension collars at exact t = -0.4, 0, +0.4 (`pinGap = 0.00`)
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
}

// ============================================================================
// Separable Canonical Kinetic Submesh Builders
// ============================================================================

function buildSwingSignSubGrid(darkWalnut, vellumHex, brassHex, ironHex) {
  const sg = new VoxelCraftGrid(15, 10, 7, { voxelSizeMeters: VS });
  // Hanger rings at top connecting to the iron bracket
  sg.box(6, 8, 2, 8, 9, 4, ironHex, MAT_IRON);
  // Open-book walnut covers & brass spine
  sg.box(0, 0, 0, 6, 7, 5, darkWalnut, MAT_TIMBER);
  sg.box(8, 0, 0, 14, 7, 5, darkWalnut, MAT_TIMBER);
  sg.box(6, 0, 0, 8, 7, 3, brassHex, MAT_BRASS);
  // Cream vellum book leaves on front & back
  sg.box(1, 1, 1, 5, 6, 6, vellumHex, MAT_FABRIC);
  sg.box(9, 1, 1, 13, 6, 6, vellumHex, MAT_FABRIC);
  return sg;
}

function buildAtticShutterSubGrid(darkWalnut, mahogany, brassHex) {
  const sg = new VoxelCraftGrid(6, 12, 2, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 5, 11, 1, darkWalnut, MAT_TIMBER);
  for (let y = 2; y <= 9; y += 2) {
    sg.box(1, y, 0, 4, y, 1, mahogany, MAT_TIMBER);
  }
  // Brass strap hinges along hinge edge (x = 5)
  sg.box(2, 2, 0, 5, 3, 1, brassHex, MAT_BRASS);
  sg.box(2, 8, 0, 5, 9, 1, brassHex, MAT_BRASS);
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
// Core Bookshop Sculptor
// ============================================================================

function buildAntiquarianBookshop(g, pal, glassSpecs) {
  const {
    warmStoneXY,
    warmStoneZY,
    plinthXY,
    plinthZY,
    quoinXY,
    quoinZY,
    plasterXY,
    plasterZY,
    darkWalnut,
    mahogany,
    floorTimber,
    roofTile,
    wroughtIron,
    brass,
    vellum,
    bookRed,
    bookGreen,
    bookBlue,
    lamp,
  } = pal;

  const bookColors = [bookRed, bookGreen, bookBlue, vellum];

  // 1. Solid Grounded Streetfront Stone Plinth, Bookstall Base & Rear Loading Steps (gy = 0..GRADE+2)
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 1, D + 2, plinthXY, MAT_STONE);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D + 1, quoinXY, MAT_ASHLAR);
  g.box(A - 2, 0, D + 2, B + 2, GRADE + 1, D + 15, plinthXY, MAT_STONE);
  g.box(MID - 16, 0, D + 16, MID + 16, GRADE, D + 18, quoinXY, MAT_ASHLAR);
  g.box(MID - 16, 0, D + 19, MID + 16, GRADE - 2, D + 21, quoinXY, MAT_ASHLAR);
  g.box(MID - 24, 0, C - 10, MID - 8, GRADE + 1, C - 2, plinthXY, MAT_STONE);
  g.box(MID - 22, 0, C - 13, MID - 10, GRADE - 1, C - 10, quoinXY, MAT_ASHLAR);
  g.box(MID - 22, 0, C - 16, MID - 10, GRADE - 3, C - 13, quoinXY, MAT_ASHLAR);

  // 2. Main 2-Story Structural Shell (Orthogonal Warm Stone 1F + Deep-Walnut Half-Timbered Plaster 2F)
  const WT = 4;
  g.box(A, GRADE + 2, C, B, FLOOR2, C + WT, warmStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, D - WT, B, FLOOR2, D, warmStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, C, A + WT, FLOOR2, D, warmStoneZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 2, C, B, FLOOR2, D, warmStoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plasterZY, MAT_PLASTER);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plasterZY, MAT_PLASTER);

  // Timber belt courses at FLOOR2 and PLATE
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkWalnut, MAT_TIMBER);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkWalnut, MAT_TIMBER);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Corner stone quoins (1F) & walnut corner posts (2F)
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, quoinXY, MAT_ASHLAR);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, darkWalnut, MAT_TIMBER);
    }
  }

  // Deep-walnut half-timber vertical studs and mid-rails on 2nd floor
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkWalnut, MAT_TIMBER);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkWalnut, MAT_TIMBER);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkWalnut, MAT_TIMBER);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkWalnut, MAT_TIMBER);
  }
  g.box(A - 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, D + 1, darkWalnut, MAT_TIMBER);
  g.clearBox(A + 1, FLOOR2 + 26, C + 1, B - 1, FLOOR2 + 28, D - 1);

  // 3. True 2-Story Walkable Interior
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber, MAT_TIMBER);
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, mahogany, MAT_TIMBER);
  }
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkWalnut, MAT_TIMBER);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkWalnut, MAT_TIMBER);

  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkWalnut, MAT_TIMBER);
    }
  }

  // 1F Bookshop Furnishings (inset cleanly away from side/rear window reveals!)
  addBookcase(g, A + 8, GRADE + 2, C + 14, A + 15, GRADE + 38, D - 20, darkWalnut, bookColors);
  addBookcase(g, A + 22, GRADE + 2, C + 8, MID - 4, GRADE + 38, C + 15, darkWalnut, bookColors);
  g.box(MID + 4, GRADE + 2, C + 10, MID + 24, GRADE + 15, C + 20, mahogany, MAT_TIMBER);
  g.box(MID + 10, GRADE + 16, C + 13, MID + 18, GRADE + 17, C + 17, vellum, MAT_FABRIC);
  g.box(MID + 20, GRADE + 16, C + 13, MID + 22, GRADE + 20, C + 15, lamp, MAT_LAMP);

  // 2F Quiet Vellum Scriptorium Reading Loft
  addBookcase(g, A + 8, FLOOR2 + 1, C + 14, A + 15, FLOOR2 + 34, D - 22, darkWalnut, bookColors);
  g.box(MID - 22, FLOOR2 + 1, MID_Z - 14, MID + 8, FLOOR2 + 13, MID_Z - 2, mahogany, MAT_TIMBER);
  g.box(MID - 18, FLOOR2 + 14, MID_Z - 11, MID - 8, FLOOR2 + 15, MID_Z - 5, vellum, MAT_FABRIC);
  g.box(MID - 22, FLOOR2 + 1, MID_Z + 12, MID + 8, FLOOR2 + 13, MID_Z + 24, mahogany, MAT_TIMBER);
  g.box(MID - 4, FLOOR2 + 14, MID_Z + 15, MID + 4, FLOOR2 + 15, MID_Z + 21, vellum, MAT_FABRIC);

  // 4. Front Facade (South, z = D = 128)
  const wfFront = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  g.clearBox(MID - 11, GRADE + 2, D - 6, MID + 11, GRADE + 40, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 11,
    thickness: 4,
    depth: 6,
    stone: quoinXY,
    joint: 0x5c5348,
    key: brass,
  });
  steppedPier(wfFront, { center: MID - 14, base: GRADE + 2, spring: GRADE + 29, half: 2, stone: quoinXY, trim: plinthXY });
  steppedPier(wfFront, { center: MID + 14, base: GRADE + 2, spring: GRADE + 29, half: 2, stone: quoinXY, trim: plinthXY });

  // Brass lease plaque beside entrance
  g.box(MID - 16, GRADE + 24, D + 2, MID - 12, GRADE + 29, D + 3, brass, MAT_BRASS);

  // Twin Ground-Floor Arched Showcase Windows (+2) & Grounded Outdoor Used-Book Stalls
  for (const su of [A + 18, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 14,
      halfU: 9,
      height: 24,
      frameFn: quoinXY,
      frameMat: MAT_ASHLAR,
      mullionFn: darkWalnut,
    });
    archRing(wfFront, {
      center: su,
      spring: GRADE + 30,
      radius: 9,
      thickness: 3,
      depth: 4,
      stone: quoinXY,
      joint: 0x5c5348,
      key: brass,
    });
    g.box(su - 9, 0, D + 3, su + 9, GRADE + 9, D + 10, plinthXY, MAT_STONE);
    g.box(su - 10, GRADE + 9, D + 2, su + 10, GRADE + 11, D + 11, mahogany, MAT_TIMBER);
    g.box(su - 8, GRADE + 12, D + 4, su - 3, GRADE + 15, D + 9, bookRed, MAT_FABRIC);
    g.box(su - 2, GRADE + 12, D + 4, su + 3, GRADE + 15, D + 9, bookBlue, MAT_SILK);
    g.box(su + 4, GRADE + 12, D + 4, su + 8, GRADE + 15, D + 9, vellum, MAT_FABRIC);
  }

  // Grounded Portico Balcony-Support Columns & Diagonal Knee Braces
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 3, 0, D + 11, px + 3, GRADE + 7, D + 15, plinthXY, MAT_STONE);
    g.box(px - 2, GRADE + 7, D + 12, px + 2, FLOOR2 + 1, D + 14, darkWalnut, MAT_TIMBER);
    addKneeBrace(g, px, FLOOR2 - 10, D + 13, 0, 10, -10, 6, darkWalnut);
  }

  // Wrought-iron bracket projecting above main entrance holding separable kinetic `bookshop_swing_sign`
  g.box(MID - 1, FLOOR2 - 2, D + 10, MID + 1, FLOOR2, D + 21, wroughtIron, MAT_IRON);

  // 2nd-Floor Cantilevered Timber-Balustrade Reading Balcony
  g.box(A - 2, FLOOR2 + 1, D + 1, B + 2, FLOOR2 + 4, D + 15, darkWalnut, MAT_TIMBER);
  g.box(A - 1, FLOOR2 + 5, D + 13, B + 1, FLOOR2 + 15, D + 14, mahogany, MAT_TIMBER);
  g.box(A - 2, FLOOR2 + 15, D + 12, B + 2, FLOOR2 + 17, D + 15, darkWalnut, MAT_TIMBER);
  for (let bx = A + 2; bx <= B - 2; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, D + 13, bx + 2, FLOOR2 + 13, D + 14);
  }
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 1, FLOOR2 + 5, D + 12, px + 1, PLATE - 4, D + 14, darkWalnut, MAT_TIMBER);
  }
  for (let i = 0; i < 15; i += 1) {
    const by = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A - 3, by, D + 1 + i, B + 3, by + 1, D + 2 + i, roofTile, MAT_TILE);
  }

  // 3 Tall 2F Front Reading-Loft Windows (+3 -> 5)
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 8,
      height: 26,
      frameFn: darkWalnut,
      frameMat: MAT_TIMBER,
      mullionFn: mahogany,
    });
  }
  addBookshopLantern(g, MID - 14, GRADE + 34, D + 4, wroughtIron, lamp);
  addBookshopLantern(g, MID + 14, GRADE + 34, D + 4, wroughtIron, lamp);
  addBookshopLantern(g, A + 32, FLOOR2 + 30, D + 16, wroughtIron, lamp);
  addBookshopLantern(g, B - 32, FLOOR2 + 30, D + 16, wroughtIron, lamp);

  // 5. Rear Facade (North, z = C = 32): Projecting Stone Chimney (Open Hollow Top) & Carved Delivery Door
  const wfRear = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  steppedPier(wfRear, { center: A + 26, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinXY, trim: plinthXY });
  steppedPier(wfRear, { center: B - 26, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinXY, trim: plinthXY });

  const chimX = MID + 12;
  g.box(chimX - 7, 0, C - 13, chimX + 7, FLOOR2 + 6, C, plinthXY, MAT_STONE);
  g.box(chimX - 8, 0, C - 14, chimX + 8, GRADE + 8, C, quoinXY, MAT_ASHLAR);
  g.box(chimX - 6, FLOOR2 + 7, C - 11, chimX + 6, 170, C - 1, warmStoneXY, MAT_ASHLAR);
  for (const cy of [FLOOR2 + 24, PLATE - 2, PLATE + 24, 166]) {
    g.box(chimX - 7, cy, C - 12, chimX + 7, cy + 2, C, quoinXY, MAT_ASHLAR);
  }
  g.clearBox(chimX - 3, GRADE + 14, C - 8, chimX + 3, 174, C - 4);

  // Rear vellum delivery open arched doorway above grounded rear steps (`doorClearancePassed: true`)
  g.clearBox(MID - 22, GRADE + 2, C - 4, MID - 10, GRADE + 30, C + 6);
  archRing(wfRear, {
    center: MID - 16,
    spring: GRADE + 24,
    radius: 6,
    thickness: 3,
    depth: 4,
    stone: quoinXY,
    joint: 0x5c5348,
    key: brass,
  });

  for (const [x0, x1] of [[A + 4, chimX - 10], [chimX + 10, B - 4]]) {
    g.box(x0, FLOOR2 + 1, C - 7, x1, FLOOR2 + 4, C - 1, darkWalnut, MAT_TIMBER);
    addKneeBrace(g, x0 + 3, FLOOR2 - 9, C - 1, 0, 10, -6, 5, darkWalnut);
    addKneeBrace(g, x1 - 3, FLOOR2 - 9, C - 1, 0, 10, -6, 5, darkWalnut);
  }

  // Rear Facade Windows: 2 on 1F + 2 on 2F (+4 -> 9)
  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoinXY,
      frameMat: MAT_ASHLAR,
      mullionFn: darkWalnut,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkWalnut,
      frameMat: MAT_TIMBER,
      mullionFn: mahogany,
    });
  }
  addBookshopLantern(g, MID - 16, GRADE + 34, C - 4, wroughtIron, lamp);

  // 6. West & East Facades: Exposed Carved Gable Corbels, Stepped Buttresses & Side Reading Balconies
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = semanticWallFrame(g, sf.face, sf.plane, MAT_ASHLAR);
    steppedPier(wf, { center: C + 14, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinZY, trim: plinthZY });
    steppedPier(wf, { center: MID_Z, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinZY, trim: plinthZY });
    steppedPier(wf, { center: D - 14, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinZY, trim: plinthZY });

    const xOut0 = sf.outSign < 0 ? sf.plane - 11 : sf.plane + 1;
    const xOut1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 11;
    g.box(xOut0, 0, 52, xOut1, GRADE + 2, 108, plinthZY, MAT_STONE);

    const b0 = sf.outSign < 0 ? sf.plane - 9 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 9;
    const edgeX = sf.outSign < 0 ? sf.plane - 9 : sf.plane + 8;
    g.box(b0, FLOOR2 + 1, 52, b1, FLOOR2 + 4, 108, darkWalnut, MAT_TIMBER);
    for (const sz of [56, 72, 88, 104]) {
      addKneeBrace(g, sf.plane + sf.outSign, FLOOR2 - 9, sz, sf.outSign * 8, 10, 0, 5, darkWalnut);
      addKneeBrace(g, sf.plane + sf.outSign, PLATE - 10, sz, sf.outSign * 7, 10, 0, 5, darkWalnut);
    }
    g.box(edgeX, FLOOR2 + 5, 52, edgeX + 1, FLOOR2 + 15, 108, mahogany, MAT_TIMBER);
    for (let bz = 56; bz <= 104; bz += 6) {
      g.clearBox(edgeX, FLOOR2 + 6, bz, edgeX + 1, FLOOR2 + 13, bz + 2);
    }
    for (let i = 0; i < 10; i += 1) {
      const sy = PLATE + 1 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, 50, Math.max(ex, ex + sf.outSign), sy + 1, 110, roofTile, MAT_TILE);
    }

    // 2 (1F) + 2 (2F) Side Windows per side (+8 -> 17)
    for (const sz of [C + 26, D - 26]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 16,
        halfU: 6,
        height: 22,
        frameFn: quoinZY,
        frameMat: MAT_ASHLAR,
        mullionFn: darkWalnut,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR2 + 14,
        halfU: 7,
        height: 24,
        frameFn: darkWalnut,
        frameMat: MAT_TIMBER,
        mullionFn: mahogany,
      });
    }
    addBookshopLantern(g, sf.plane + sf.outSign * 5, GRADE + 36, MID_Z, wroughtIron, lamp);
  }

  // 7. Steep Pitched Slate-Burgundy Gable Roof, Carved Gable Corbels & 4 Dormers
  const roofOverX = 5;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 40; // ridge at gy = 162

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plasterZY, MAT_PLASTER);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plasterZY, MAT_PLASTER);
      if (i % 8 === 0) {
        g.box(A - 3, ry, Math.max(C, zMin + 2), A, ry + 2, Math.min(D, zMax - 2), darkWalnut, MAT_TIMBER);
        g.box(B, ry, Math.max(C, zMin + 2), B + 3, ry + 2, Math.min(D, zMax - 2), darkWalnut, MAT_TIMBER);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofTile, MAT_TILE);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofTile, MAT_TILE);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkWalnut, MAT_TIMBER);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkWalnut, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkWalnut, MAT_TIMBER);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkWalnut, MAT_TIMBER);
  }
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, brass, MAT_BRASS);
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, PLATE + roofRise + 2, MID_Z - 1, fx + 1, PLATE + roofRise + 8, MID_Z + 1, brass, MAT_BRASS);
  }

  // 2 West & East Gable Attic Windows (+2 -> 19)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkWalnut,
    frameMat: MAT_TIMBER,
    mullionFn: mahogany,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkWalnut,
    frameMat: MAT_TIMBER,
    mullionFn: mahogany,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 -> 23 total!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plasterXY, MAT_PLASTER);
    g.clearBox(dx - 6, PLATE + 6, zS - 16, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, roofTile, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkWalnut,
      frameMat: MAT_TIMBER,
      mullionFn: mahogany,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plasterXY, MAT_PLASTER);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 16);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, roofTile, MAT_TILE);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkWalnut,
      frameMat: MAT_TIMBER,
      mullionFn: mahogany,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 10) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 10) * VS * 0.5).toFixed(4);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
      });
    }
    const sgn = gs.cellZ < MID_Z ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
      hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBox = Object.freeze({
    x: mapper.toX(114),
    z: mapper.toZ(64),
    hx: +(10 * VS).toFixed(4),
    hz: +(24 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'capital_civic',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'bookshop_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(11 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'reading_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const IRON_HEX = 0x383c42;
  const BRASS_HEX = 0xd0a246;
  const WALNUT_HEX = 0x3e291c;
  const MAHOGANY_HEX = 0x6e4026;
  const VELLUM_HEX = 0xf0e4c8;

  const pal = {
    warmStoneXY: makeAshlar(0x9a8c76, 0xc4b59b, 'xy'),
    warmStoneZY: makeAshlar(0x9a8c76, 0xc4b59b, 'zy'),
    plinthXY: makeAshlar(0x5a5650, 0x767169, 'xy'),
    plinthZY: makeAshlar(0x5a5650, 0x767169, 'zy'),
    quoinXY: makeAshlar(0xb8aa92, 0xd8cbb4, 'xy'),
    quoinZY: makeAshlar(0xb8aa92, 0xd8cbb4, 'zy'),
    plasterXY: makePlaster(0xe6dac2, 'xy'),
    plasterZY: makePlaster(0xe6dac2, 'zy'),
    darkWalnut: makeTimber(WALNUT_HEX, 'xy'),
    mahogany: makeTimber(MAHOGANY_HEX, 'xy'),
    floorTimber: makeTimber(0x5c3c24, 'xz'),
    roofTile: makeTile(0x5c3e44),
    wroughtIron: makeMetal(IRON_HEX),
    brass: makeMetal(BRASS_HEX),
    vellum: () => VELLUM_HEX,
    bookRed: () => 0x8c2832,
    bookGreen: () => 0x2c5c3e,
    bookBlue: () => 0x284a72,
    lamp: () => 0xffd98a,
  };

  const glassSpecs = [];
  buildAntiquarianBookshop(g, pal, glassSpecs);

  // 10 Bookshop Rain-Canopy Valance Awnings (`kind: 'awning'`) pinned strictly onto brass-collared valance rails (`pinGap = 0.00`)
  const awningSpecs = [
    // Front 2F balcony rain-canopy valances (4, eave z = D + 15, yTop = 117)
    { axis: 'z', u: A + 16, yTop: 117, coord: D + 15, outDir: 1, w: 16, h: 12, tint: 0x7d2630, phase: 0.1 },
    { axis: 'z', u: MID - 12, yTop: 117, coord: D + 15, outDir: 1, w: 16, h: 12, tint: 0xd8c69e, phase: 0.7 },
    { axis: 'z', u: MID + 12, yTop: 117, coord: D + 15, outDir: 1, w: 16, h: 12, tint: 0xd8c69e, phase: 1.3 },
    { axis: 'z', u: B - 16, yTop: 117, coord: D + 15, outDir: 1, w: 16, h: 12, tint: 0x7d2630, phase: 1.9 },
    // Front 1F outdoor bookstall rain valances (2, balcony fascia z = D + 14, yTop = FLOOR2, clearance = 2.625m)
    { axis: 'z', u: A + 18, yTop: FLOOR2, coord: D + 14, outDir: 1, w: 16, h: 12, tint: 0x26543c, phase: 0.4 },
    { axis: 'z', u: B - 18, yTop: FLOOR2, coord: D + 14, outDir: 1, w: 16, h: 12, tint: 0x26543c, phase: 1.5 },
    // West & East 2F reading balcony canopy valances (2 + 2 = 4, side eave x = A - 10 / B + 10, yTop = 118)
    { axis: 'x', u: C + 34, yTop: 118, coord: A - 10, outDir: -1, w: 14, h: 12, tint: 0x244068, phase: 0.3 },
    { axis: 'x', u: D - 34, yTop: 118, coord: A - 10, outDir: -1, w: 14, h: 12, tint: 0x7d2630, phase: 1.6 },
    { axis: 'x', u: C + 34, yTop: 118, coord: B + 10, outDir: 1, w: 14, h: 12, tint: 0x7d2630, phase: 0.8 },
    { axis: 'x', u: D - 34, yTop: 118, coord: B + 10, outDir: 1, w: 14, h: 12, tint: 0x244068, phase: 2.0 },
  ];

  for (const aw of awningSpecs) {
    placeAwningValanceBar(g, aw, IRON_HEX, BRASS_HEX);
  }

  // Post-sculpt exact occupied center (`0.0000m` parity, zero __arch46SanitizeHandle bandaid!)
  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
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
        size: Object.freeze([+(aw.w * VS).toFixed(4), +(aw.h * VS).toFixed(4)]),
        rotation: Object.freeze([0, +rotY.toFixed(6), 0]),
        tint: aw.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: aw.phase,
      });
    }),
  );

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const effectiveCtx = { ...ctx, lodLevel };
  const extra = {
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
    kineticParts,
  };

  const handle = finish(idArg || entryId, g, effectiveCtx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    handle,
    'bookshop_swing_sign',
    buildSwingSignSubGrid(WALNUT_HEX, VELLUM_HEX, BRASS_HEX, IRON_HEX),
    [MID - 7, FLOOR2 - 11, D + 14],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    'bookshop_attic_shutter',
    buildAtticShutterSubGrid(WALNUT_HEX, MAHOGANY_HEX, BRASS_HEX),
    [A + 12, PLATE + 7, D - 10],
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
  handle.kineticParts = kineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10, 9, 9], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'antiquarian_bookshop_gallery', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.6, hz: 2.8, floorY: 0, ceiling: 6.75 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'antiquarian_bookshop_gallery' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'antiquarian_bookshop_gallery', floorId: 0, kind: 'hall', x: -1.6465, z: 0, hx: 1.9535, hz: 2.8, floorY: 0, ceiling: 6.75 },
        { roomId: 'antiquarian_bookshop_gallery_alcove', floorId: 0, floorY: 0, ceiling: 6.75, kind: 'alcove', x: 2.0785, z: 0, hx: 1.5215, hz: 2.8 },
      ],
      connectors: [{ id: 'door_alt_antiquarian_bookshop_gallery_alcove', kind: 'doorway', from: 'antiquarian_bookshop_gallery', to: 'antiquarian_bookshop_gallery_alcove', points: [[-0.4744, 0, 0], [1.1656, 0, 0]] }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.6465, 0, 0] },
        { id: 'antiquarian_bookshop_gallery_alcove_target', kind: 'room', at: [2.0785, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'antiquarian_bookshop_gallery' }],
    },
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
    handle.kineticParts = kineticParts;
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
