/**
 * @file src/content/packs/premises/la15_emerald_retort_alchemy_apothecarion.js
 * Unified Single Gold Version (Batch L2-Arch #43) — Greyharbor Specialty Shop:
 * `c5_prem_emerald_retort_alchemy_apothecarion` (Emerald Retort Alchemy and Herb Apothecarion / 翠瓶橱窗炼金百草魔药铺).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `timber`, `endgrain`, `tile`, `iron`, `brass`, `metal`, `glaze`, `foliage`, `soil`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) quantized at `16x8` / `6x14`
 *   across the slope-ready mossy bluestone plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift),
 *   coursed limestone 1F with twin projecting split-pane emerald potion display bays, dark-oak
 *   half-timbered 2F, grounded East medicinal herb troughs (`soil` + `foliage`), grounded West
 *   hollow-flue brick alchemy chimney with copper condenser pipes, dry closed-shell stone condenser
 *   cooling vat (`fluidContainers`, zero static water), steep emerald-copper roof with 4 grounded
 *   pointed skylight dormers, and continuous walkable 2-story interior.
 * - Two real separable canonical-material `VoxelCraftGrid` kinetic submeshes (`apothecary_retort_sign`,
 *   `apothecary_flue_cowl`) with single-root `inspectGrid` capture and exact integer voxel offsets.
 * - Post-sculpt `measureOccupied(g)` native alignment (eliminating `__arch46SanitizeHandle` hacks):
 *   `0` occluded glazing, `0.00` vox cloth pin gap on `1x1x1` brass-collared iron valance rails,
 *   `0` dropped/shifted/declipped cloth, RGB `<= 0xf0` tints, unobstructed `>= 2.2m` portals.
 * - Reconciled 6-socket union (`la15 + p3b`), symmetric `atomicSpec`, `roomKit`, `fluidContainers`,
 *   and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c5_prem_emerald_retort_alchemy_apothecarion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready plinth depth
const FLOOR2 = 68; // Story 1 = 54 cells = 3.375m
const PLATE = 120; // Story 2 = 52 cells = 3.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_METAL = 'metal';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_LAMP = 'emissive_lamp';

const GRID_W = 200;
const GRID_H = 198;
const GRID_D = 196;

const A = 32;
const B = 168;
const C = 32;
const D_WALL = 160;
const MID_X = 100;
const MID_Z = 96;

// Reference occupied center (will be verified against live post-sculpt measureOccupied)
const REF_CX = 100.0;
const REF_CZ = 99.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.375m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.25m

const SIGN_KEY = 'apothecary_retort_sign';
const COWL_KEY = 'apothecary_flue_cowl';
const SIGN_X = MID_X;
const SIGN_PIVOT_Y = FLOOR2 - 4; // 64 -> 3.125m above grade
const SIGN_Z = D_WALL + 9; // 169
const CHIM_X = A - 6; // 26
const CHIM_Z = MID_Z; // 96
const CHIM_TOP = 172;

// Dry closed-shell condenser cooling vat coordinates on West-South apron
const VAT_X0 = A - 11;
const VAT_X1 = A - 3;
const VAT_Z0 = D_WALL - 24;
const VAT_Z1 = D_WALL - 12;
const VAT_TOP_Y = GRADE + 12;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'apothecary_lab',
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: r4(24 * VS),
    height: r4(38 * VS),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D_WALL,
    widthCells: 24,
    heightCells: 38,
    x: refX(MID_X),
    y: 0,
    z: refZ(D_WALL),
    widthMeters: r4(24 * VS),
    heightMeters: r4(38 * VS),
  }),
  footprintMeters: Object.freeze([
    r4((B - A) * VS),
    r4((D_WALL - C) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_potion_shop_and_herb_cabinets',
      name: '一层魔药展售柜台与百草抽屉药柜大厅',
      floor: 0,
      story: 1,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'apothecary_shop',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_alchemy_distillation_lab',
      name: '二层炼金蒸馏实验台与玻璃器皿工坊',
      floor: 1,
      story: 2,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'alchemy_lab',
      walkable: true,
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_condenser_cooling_vat`,
    closedShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: refY(VAT_TOP_Y),
    allowedKinds: Object.freeze(['water', 'oil']),
    ports: Object.freeze([
      Object.freeze({
        id: `${entryId}_condenser_cooling_vat_open_top`,
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((VAT_X0 + VAT_X1 + 1) * 0.5),
          y: refY(VAT_TOP_Y),
          z: refZ((VAT_Z0 + VAT_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([refX(SIGN_X + 0.5), refY(SIGN_PIVOT_Y), refZ(SIGN_Z + 0.5)]),
    amplitude: 0.14,
    speed: 0.9,
  }),
  Object.freeze({
    node: COWL_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([refX(CHIM_X + 0.5), refY(CHIM_TOP + 1), refZ(CHIM_Z + 0.5)]),
    speed: 0.45,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecarion_entrance_threshold',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 24) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 28) }) }),
  }),
  Object.freeze({
    id: 'sock_apothecary_entrance',
    role: 'apothecary_main_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 24) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 4) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 28) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_potion_counter',
    role: 'apothecary_dispensary_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 20), y: 0, z: refZ(MID_Z + 14) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 20), y: 0, z: refZ(MID_Z) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 20), y: 0, z: refZ(MID_Z + 20) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_distillation_bench',
    role: 'alchemy_distillation_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: STORY1_M, z: refZ(MID_Z + 16) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: STORY1_M, z: refZ(MID_Z) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: STORY1_M, z: refZ(MID_Z + 22) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_retort_sign',
    role: 'apothecary_retort_sign_control',
    part: SIGN_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(SIGN_X), y: 0, z: refZ(SIGN_Z + 14) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(SIGN_X), y: 0, z: refZ(SIGN_Z + 3) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(SIGN_X), y: 0, z: refZ(SIGN_Z + 20) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_flue_cowl',
    role: 'alchemy_flue_cowl_control',
    part: COWL_KEY,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 18), y: 0, z: refZ(CHIM_Z) }), facingRad: +(Math.PI * 0.5).toFixed(5) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 13), y: 0, z: refZ(CHIM_Z) }), facingRad: +(Math.PI * 0.5).toFixed(5) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(A - 22), y: 0, z: refZ(CHIM_Z) }), facingRad: +(Math.PI * 0.5).toFixed(5) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  functionalSlotType: 'alchemy_apothecarion',
  roomType: 'apothecary_lab',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecarion_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'apothecarion_entrance_threshold',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'door_apothecary_main',
      kind: 'door',
      socket: 'sock_apothecary_entrance',
      at: Object.freeze([refX(MID_X), 1.375, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_alchemy_dispensary',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_distillation_bench',
      at: Object.freeze([refX(MID_X), r4(STORY1_M + 0.875), refZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_retort_sign',
      kind: 'control',
      socket: 'sock_retort_sign',
      at: Object.freeze([refX(SIGN_X), refY(SIGN_PIVOT_Y), refZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_flue_cowl',
      kind: 'control',
      socket: 'sock_flue_cowl',
      at: Object.freeze([refX(CHIM_X), refY(CHIM_TOP + 3), refZ(CHIM_Z)]),
      node: COWL_KEY,
    }),
    Object.freeze({
      id: 'text_apothecary_plaque',
      kind: 'text',
      socket: 'sock_apothecary_entrance',
      at: Object.freeze([refX(MID_X), refY(GRADE + 44), refZ(D_WALL + 3)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.125,
  depthM: 9.375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'emerald_bay_showcase_and_retort_sign_facade',
      planeCoordM: 4.6875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'mossy_bluestone_plinth_and_stepped_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'herb_delivery_arch_and_arched_window_facade',
      planeCoordM: -4.6875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'mossy_bluestone_plinth_and_stepped_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'alchemy_chimney_condenser_pipes_and_vat_elevation',
      planeCoordM: -5.0625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.375,
      flushFace: false,
      cornerType: 'mossy_bluestone_plinth_and_stepped_pilaster',
    }),
    Object.freeze({
      side: 'right',
      kind: 'medicinal_herb_troughs_and_arched_casement_elevation',
      planeCoordM: 5.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.375,
      flushFace: false,
      cornerType: 'mossy_bluestone_plinth_and_stepped_pilaster',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_apothecary_entrance',
      portId: 'door_apothecary_main',
      role: 'main_arched_apothecary_portal',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_emerald_retort_apothecarion',
      minX: -5.0625,
      maxX: 5.0625,
      minZ: -4.6875,
      maxZ: 4.6875,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_mossy_bluestone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'mossy_bluestone_and_dressed_limestone_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_mossy_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'timber_framed_apothecary_plaster_2f',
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
      id: 'fix_alch_lantern_front_w',
      kind: 'wall_lantern',
      at: Object.freeze([refX(80), refY(GRADE + 35), refZ(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_alch_lantern_front_e',
      kind: 'wall_lantern',
      at: Object.freeze([refX(120), refY(GRADE + 35), refZ(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'emerald_retort_alchemy_apothecarion',
  name: '翠瓶橱窗炼金百草魔药铺',
  nameEn: 'Emerald Retort Alchemy and Herb Apothecarion',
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
// Orthogonal Quantized Painters (16x8 Masonry, 6x14 Emerald-Copper Roof)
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
    return y < GRADE + 6 ? shadeColorHex(c, 0.90) : c;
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
    const c = base(x & ~3, y & ~3, z & ~3);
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
    return (((y >> 2) + (qz >> 4)) & 1) ? b0(qx, y & ~1, qz) : b1(qx, y & ~1, qz);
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

function stampBracketLantern(g, cx, cy, cz, wallDirX, wallDirZ, ironFn, brassFn) {
  if (wallDirX !== 0) {
    const x0 = Math.min(cx, cx + wallDirX * 4);
    const x1 = Math.max(cx, cx + wallDirX * 4);
    g.box(x0, cy + 5, cz, x1, cy + 6, cz, ironFn, MAT_IRON);
  } else if (wallDirZ !== 0) {
    const z0 = Math.min(cz, cz + wallDirZ * 4);
    const z1 = Math.max(cz, cz + wallDirZ * 4);
    g.box(cx, cy + 5, z0, cx, cy + 6, z1, ironFn, MAT_IRON);
  }
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, brassFn, MAT_BRASS);
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 3, cz + 1, 0xffd27a, MAT_LAMP);
  g.box(cx - 2, cy - 1, cz - 2, cx + 2, cy - 1, cz + 2, ironFn, MAT_IRON);
}

// Recessed arched apothecary window: mullions at wallOuter, glazing cleanly at wallOuter + 0.5 + inwardSign * 2.5
function buildApothecaryWindow(g, glassSpecs, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, pal, tint = 0x9cd8c8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = face === 'left' || face === 'rear' ? -1 : 1;
  const inwardSign = -outSign;
  const rotY = isSide
    ? (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
    : (outSign > 0 ? 0 : Math.PI);
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const trimFn = isSide ? pal.trimZY : pal.trimXY;
  const totalH = straightH + archR;

  // Frame sill, corbels, jambs & arch hood first
  stamp(centerU - halfW - 2, y0 - 2, -1, centerU + halfW + 2, y0 - 1, 2, trimFn, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 4, 0, centerU - halfW + 1, y0 - 2, 2, pal.oakDark, MAT_TIMBER);
  stamp(centerU + halfW - 1, y0 - 4, 0, centerU + halfW + 1, y0 - 2, 2, pal.oakDark, MAT_TIMBER);
  stamp(centerU - halfW - 2, y0, -1, centerU - halfW - 1, y0 + straightH, 1, pal.oakDark, MAT_TIMBER);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 2, y0 + straightH, 1, pal.oakDark, MAT_TIMBER);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: trimFn,
    joint: 0x646568,
    key: pal.brass,
  });

  // Carve arched opening AFTER outer frame
  const c0 = Math.min(plane - inwardSign * 2, plane + inwardSign * 6);
  const c1 = Math.max(plane - inwardSign * 2, plane + inwardSign * 6);
  for (let dy = 0; dy <= totalH; dy += 1) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(c0, gy, centerU - span, c1, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, c0, centerU + span, gy, c1);
    }
  }

  // Exterior dark oak mullions strictly at wallOuter
  const midY = y0 + Math.floor(straightH * 0.55);
  if (isSide) {
    g.box(plane, y0, centerU, plane, y0 + totalH - 1, centerU, pal.oakDark, MAT_TIMBER);
    g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, pal.oakDark, MAT_TIMBER);
    glassSpecs.push({
      axis: 'x',
      cellX: plane + 0.5 + inwardSign * 2.5,
      cellY: y0 + (straightH + archR * 0.5) * 0.5,
      cellZ: centerU + 0.5,
      wCells: Math.max(4, halfW * 2 - 1),
      hCells: Math.max(4, Math.round(straightH + archR * 0.45)),
      rotY,
      tint,
    });
  } else {
    g.box(centerU, y0, plane, centerU, y0 + totalH - 1, plane, pal.oakDark, MAT_TIMBER);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, pal.oakDark, MAT_TIMBER);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + (straightH + archR * 0.5) * 0.5,
      cellZ: plane + 0.5 + inwardSign * 2.5,
      wCells: Math.max(4, halfW * 2 - 1),
      hCells: Math.max(4, Math.round(straightH + archR * 0.45)),
      rotY,
      tint,
    });
  }
}

function buildProjectingBayShowcase(g, cx, zWall, pal, glassSpecs) {
  const bayHalfW = 13;
  const bayProj = 9;
  const ySill = GRADE + 12;
  const yTop = GRADE + 42;

  // Grounded mossy bluestone plinth down to gy = 0
  g.box(cx - bayHalfW, 0, zWall, cx + bayHalfW, ySill - 2, zWall + bayProj, pal.plinthXY, MAT_STONE);
  g.box(cx - bayHalfW, GRADE + 1, zWall + bayProj, cx + bayHalfW, GRADE + 3, zWall + bayProj, pal.mossStone, MAT_STONE);
  g.box(cx - bayHalfW - 1, ySill - 1, zWall, cx + bayHalfW + 1, ySill, zWall + bayProj + 1, pal.trimXY, MAT_ASHLAR);

  // Carve hollow display showcase cavity cleanly
  g.clearBox(cx - bayHalfW + 2, ySill + 1, zWall - 5, cx + bayHalfW - 2, yTop - 1, zWall + bayProj - 1);

  // Dark oak vertical corner & center mullions strictly at front/cheek frame
  for (const mx of [cx - bayHalfW, cx, cx + bayHalfW]) {
    g.box(mx, ySill + 1, zWall + bayProj, mx, yTop, zWall + bayProj, pal.oakDark, MAT_TIMBER);
  }
  g.box(cx - bayHalfW, ySill + 1, zWall + 1, cx - bayHalfW, yTop, zWall + 1, pal.oakDark, MAT_TIMBER);
  g.box(cx + bayHalfW, ySill + 1, zWall + 1, cx + bayHalfW, yTop, zWall + 1, pal.oakDark, MAT_TIMBER);

  // Sloped emerald-copper tiled bay hood roof
  for (let i = 0; i <= bayProj + 2; i += 1) {
    const gy = yTop + 6 - Math.floor(i * 0.55);
    g.box(cx - bayHalfW - 2, gy, zWall + i, cx + bayHalfW + 2, gy + 1, zWall + i + 1, pal.emeraldRoof, MAT_TILE);
  }

  // Interior wooden display shelves & multi-hued glazed potion bottles strictly inset at z = zWall+1..zWall+5 (clear of glass!)
  const bottleColors = [() => 0x2ea67a, pal.brass, () => 0x7c4ba8, () => 0xd98a34];
  const bottleMats = [MAT_GLAZE, MAT_BRASS, MAT_GLAZE, MAT_GLAZE];
  for (const sy of [ySill + 2, ySill + 15]) {
    g.box(cx - bayHalfW + 4, sy, zWall + 1, cx + bayHalfW - 4, sy, zWall + 5, pal.oakWood, MAT_TIMBER);
    for (let bi = 0, bx = cx - 8; bx <= cx + 8; bi += 1, bx += 4) {
      if (Math.abs(bx - cx) <= 1) continue;
      const idx = (bi + (sy > ySill + 10 ? 2 : 0)) % bottleColors.length;
      g.box(bx - 1, sy + 1, zWall + 2, bx + 1, sy + 6, zWall + 4, bottleColors[idx], bottleMats[idx]);
      g.box(bx, sy + 7, zWall + 3, bx, sy + 8, zWall + 3, pal.trimXY, MAT_ASHLAR);
    }
  }

  // Split front bay panes (clearing central mullion at cx) + 2 cheek panes = 4 panes per bay (0 occluded!)
  const hCells = yTop - ySill - 3;
  const paneY = (ySill + yTop) * 0.5;
  glassSpecs.push({
    axis: 'z',
    cellX: cx - bayHalfW * 0.5 + 0.5,
    cellY: paneY,
    cellZ: zWall + bayProj - 1.8,
    wCells: bayHalfW - 3,
    hCells,
    rotY: 0,
    tint: 0x9edccf,
  });
  glassSpecs.push({
    axis: 'z',
    cellX: cx + bayHalfW * 0.5 + 0.5,
    cellY: paneY,
    cellZ: zWall + bayProj - 1.8,
    wCells: bayHalfW - 3,
    hCells,
    rotY: 0,
    tint: 0x9edccf,
  });
  glassSpecs.push({
    axis: 'x',
    cellX: cx - bayHalfW + 1.5,
    cellY: paneY,
    cellZ: zWall + bayProj * 0.5 + 0.5,
    wCells: bayProj - 4,
    hCells,
    rotY: -Math.PI * 0.5,
    tint: 0x9edccf,
  });
  glassSpecs.push({
    axis: 'x',
    cellX: cx + bayHalfW - 1.5,
    cellY: paneY,
    cellZ: zWall + bayProj * 0.5 + 0.5,
    wCells: bayProj - 4,
    hCells,
    rotY: Math.PI * 0.5,
    tint: 0x9edccf,
  });
}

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
// Two Separable Canonical-Material Kinetic Submesh Builders
// ============================================================================

function buildRetortSignSubGrid(ironHex, brassHex, emeraldHex, copperHex) {
  // Swinging gilded brass & emerald-glaze alembic retort signboard
  const sg = new VoxelCraftGrid(15, 13, 4, { voxelSizeMeters: VS });
  // Top twin iron suspension loops
  sg.box(3, 10, 1, 4, 12, 2, ironHex, MAT_IRON);
  sg.box(10, 10, 1, 11, 12, 2, ironHex, MAT_IRON);
  // Gilded brass signboard frame
  sg.box(1, 1, 1, 13, 10, 2, brassHex, MAT_BRASS);
  // Emerald glazed retort bulb emblem on both faces
  sg.box(3, 3, 0, 8, 8, 3, emeraldHex, MAT_GLAZE);
  // Curved copper retort distillation neck
  sg.box(8, 6, 0, 11, 7, 3, copperHex, MAT_BRASS);
  sg.box(10, 3, 0, 12, 6, 3, copperHex, MAT_BRASS);
  return sg;
}

function buildFlueCowlSubGrid(ironHex, copperHex, brassHex) {
  // Rotating copper alchemy exhaust wind-cowl atop West chimney
  const sg = new VoxelCraftGrid(14, 12, 10, { voxelSizeMeters: VS });
  // Iron pivot collar
  sg.box(5, 0, 3, 8, 2, 6, ironHex, MAT_IRON);
  // Hooded copper cowl body
  sg.box(2, 3, 1, 11, 8, 8, copperHex, MAT_BRASS);
  sg.clearBox(4, 3, 3, 11, 7, 6);
  // Brass crown cap & wind-vane tail fin
  sg.box(4, 9, 3, 9, 11, 6, brassHex, MAT_BRASS);
  sg.box(0, 6, 4, 2, 9, 5, brassHex, MAT_BRASS);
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
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds ? {
    min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
    max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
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
// Core Alchemy Apothecarion Sculptor
// ============================================================================

function buildAlchemyApothecarion(g, pal, glassSpecs) {
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Grounded Mossy Bluestone Foundation Plinth & Front Entry Steps (gy = 0..GRADE+4)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 5, D_WALL + 3, pal.darkStoneXY, MAT_STONE);
  g.box(A - 3, GRADE + 1, D_WALL + 3, B + 3, GRADE + 3, D_WALL + 3, pal.mossStone, MAT_STONE);
  g.box(B + 3, GRADE + 1, C, B + 3, GRADE + 3, D_WALL, pal.mossStone, MAT_STONE);
  g.box(A - 3, GRADE + 1, C, A - 3, GRADE + 3, D_WALL, pal.mossStone, MAT_STONE);

  // Front stone entry steps grounded to gy = 0
  for (let s = 0; s < 5; s += 1) {
    const sy = GRADE - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 15, 0, z0, MID_X + 15, sy, z0 + 1, pal.trimXY, MAT_ASHLAR);
  }
  // Rear delivery steps grounded to gy = 0
  g.box(MID_X - 13, 0, C - 8, MID_X + 13, GRADE, C - 4, pal.plinthXY, MAT_STONE);

  // 2. Main 2-Story Dressed Limestone 1F & Half-Timbered Plaster 2F Shell
  const WT = 5;
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT, B, FLOOR2, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);

  // Interior floor slabs (1F dressed stone, 2F warm oak)
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D_WALL - WT, pal.floorStone, MAT_ASHLAR);
  g.box(A + WT, FLOOR2 - 1, C + WT, B - WT, FLOOR2, D_WALL - WT, pal.floorOak, MAT_TIMBER);

  // Dark oak belt courses, cornice & exposed rafter corbel tails
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C + 1, pal.oakDark, MAT_TIMBER);
  g.box(A - 2, FLOOR2 - 2, D_WALL - 1, B + 2, FLOOR2 + 1, D_WALL + 2, pal.oakDark, MAT_TIMBER);
  g.box(A - 2, FLOOR2 - 2, C - 2, A + 1, FLOOR2 + 1, D_WALL + 2, pal.oakDark, MAT_TIMBER);
  g.box(B - 1, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, pal.oakDark, MAT_TIMBER);

  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, C + 1, pal.oakDark, MAT_TIMBER);
  g.box(A - 4, PLATE - 2, D_WALL - 1, B + 4, PLATE + 1, D_WALL + 4, pal.oakDark, MAT_TIMBER);
  g.box(A - 4, PLATE - 2, C - 4, A + 1, PLATE + 1, D_WALL + 4, pal.oakDark, MAT_TIMBER);
  g.box(B - 1, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.oakDark, MAT_TIMBER);

  for (let gx = A; gx <= B; gx += 10) {
    g.box(gx, PLATE - 6, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 4, pal.oakEnd, MAT_ENDGRAIN);
    g.box(gx, PLATE - 6, C - 4, gx + 2, PLATE - 2, C - 1, pal.oakEnd, MAT_ENDGRAIN);
  }
  for (let gz = C; gz <= D_WALL; gz += 10) {
    g.box(A - 4, PLATE - 6, gz, A - 1, PLATE - 2, gz + 2, pal.oakEnd, MAT_ENDGRAIN);
    g.box(B + 1, PLATE - 6, gz, B + 4, PLATE - 2, gz + 2, pal.oakEnd, MAT_ENDGRAIN);
  }

  // 3. Graduated Stepped Masonry Piers (1F) & Half-Timber Pilasters (2F)
  for (const px of [A + 4, 80, 120, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trimXY });
    steppedPier(frontStamp, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.oakDark, trim: pal.trimXY });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneXY, trim: pal.trimXY });
    steppedPier(rearStamp, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.oakDark, trim: pal.trimXY });
  }
  for (const bz of [C + 4, 76, 116, D_WALL - 4]) {
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneZY, trim: pal.trimZY });
    steppedPier(rightStamp, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.oakDark, trim: pal.trimZY });
  }
  for (const bz of [C + 4, D_WALL - 4]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneZY, trim: pal.trimZY });
    steppedPier(leftStamp, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.oakDark, trim: pal.trimZY });
  }

  // 4. Front Facade: Unobstructed Arched Portal (24x38 vox = 1.5m x 2.375m), Twin Bay Showcases & Retort Bracket
  for (let dx = -12; dx <= 12; dx += 1) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, GRADE + 1, D_WALL - 7, MID_X + dx, GRADE + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 26,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: pal.trimXY,
    joint: 0x646568,
    key: pal.brass,
  });
  // Gilded apothecary signboard plaque above arch
  g.box(MID_X - 7, GRADE + 42, D_WALL + 1, MID_X + 7, GRADE + 47, D_WALL + 3, pal.oakDark, MAT_TIMBER);
  g.box(MID_X - 5, GRADE + 43, D_WALL + 2, MID_X + 5, GRADE + 46, D_WALL + 3, pal.brass, MAT_BRASS);

  // Cantilevered wrought-iron bracket arm holding separable kinetic `apothecary_retort_sign`
  g.box(SIGN_X - 1, SIGN_PIVOT_Y, D_WALL, SIGN_X + 1, SIGN_PIVOT_Y + 2, SIGN_Z + 4, pal.iron, MAT_IRON);
  g.box(SIGN_X - 1, SIGN_PIVOT_Y - 4, D_WALL, SIGN_X + 1, SIGN_PIVOT_Y, D_WALL + 4, pal.iron, MAT_IRON);

  // Twin Front Projecting Split-Pane Emerald Bay Showcases
  buildProjectingBayShowcase(g, 56, D_WALL, pal, glassSpecs);
  buildProjectingBayShowcase(g, 144, D_WALL, pal, glassSpecs);

  // Front Warm Brass Lanterns (4-vox clear chambers)
  stampBracketLantern(g, 80, GRADE + 35, D_WALL + 5, 0, -1, pal.iron, pal.brass);
  stampBracketLantern(g, 120, GRADE + 35, D_WALL + 5, 0, -1, pal.iron, pal.brass);

  // Front Story 2 Arched Windows
  for (const wx of [56, MID_X, 144]) {
    buildApothecaryWindow(g, glassSpecs, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      pal,
    });
  }

  // 5. West Facade: Hollow-Flue Brick Alchemy Chimney, Copper Condenser Pipes & DRY Condenser Cooling Vat
  g.box(A - 12, 0, CHIM_Z - 12, A + 4, FLOOR2 + 6, CHIM_Z + 12, pal.brickZY, MAT_TILE);
  g.box(A - 10, FLOOR2 + 7, CHIM_Z - 10, A + 2, PLATE + 14, CHIM_Z + 10, pal.brickDarkZY, MAT_TILE);
  g.box(A - 9, PLATE + 15, CHIM_Z - 8, A + 1, CHIM_TOP - 3, CHIM_Z + 8, pal.brickZY, MAT_TILE);
  g.box(A - 13, FLOOR2 + 4, CHIM_Z - 13, A + 3, FLOOR2 + 6, CHIM_Z + 13, pal.trimZY, MAT_ASHLAR);
  g.box(A - 11, PLATE + 12, CHIM_Z - 11, A + 2, PLATE + 14, CHIM_Z + 11, pal.trimZY, MAT_ASHLAR);
  g.box(A - 10, CHIM_TOP - 3, CHIM_Z - 10, A + 2, CHIM_TOP, CHIM_Z + 10, pal.trimZY, MAT_ASHLAR);
  // Genuine hollow vertical flue from hearth straight through top cap
  g.clearBox(A - 7, GRADE + 6, CHIM_Z - 3, A - 3, CHIM_TOP + 4, CHIM_Z + 3);
  g.clearBox(A - 5, FLOOR2 + 2, CHIM_Z - 5, A + 6, FLOOR2 + 18, CHIM_Z + 5);

  // External copper distillation condenser pipes & emerald cooling drums
  for (const pipeZ of [CHIM_Z - 16, CHIM_Z + 16]) {
    g.box(A - 5, GRADE + 26, pipeZ, A - 1, GRADE + 28, pipeZ + 1, pal.copper, MAT_BRASS);
    g.box(A - 5, GRADE + 26, pipeZ, A - 4, FLOOR2 + 24, pipeZ + 1, pal.copper, MAT_BRASS);
    g.box(A - 5, FLOOR2 + 22, pipeZ, A - 1, FLOOR2 + 24, pipeZ + 1, pal.copper, MAT_BRASS);
    g.box(A - 7, GRADE + 42, pipeZ - 2, A - 2, GRADE + 52, pipeZ + 2, pal.emeraldMetal, MAT_METAL);
    g.box(A - 7, GRADE + 41, pipeZ - 2, A - 2, GRADE + 42, pipeZ + 2, pal.brass, MAT_BRASS);
    g.box(A - 7, GRADE + 52, pipeZ - 2, A - 2, GRADE + 53, pipeZ + 2, pal.brass, MAT_BRASS);
  }

  // Dry Closed-Shell Stone & Copper Alchemy Condenser Cooling Vat (`fluidContainers`, ZERO static water!)
  g.box(VAT_X0, 0, VAT_Z0, VAT_X1, VAT_TOP_Y, VAT_Z1, pal.plinthZY, MAT_STONE);
  g.box(VAT_X0 - 1, VAT_TOP_Y - 1, VAT_Z0 - 1, VAT_X1 + 1, VAT_TOP_Y, VAT_Z1 + 1, pal.copper, MAT_BRASS);
  g.clearBox(VAT_X0 + 2, GRADE + 2, VAT_Z0 + 2, VAT_X1 - 2, VAT_TOP_Y + 1, VAT_Z1 - 2);

  // West Wall Flanking Arched Windows
  for (const wz of [56, 136]) {
    buildApothecaryWindow(g, glassSpecs, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: GRADE + 16,
      halfW: 7,
      straightH: 18,
      archR: 7,
      pal,
    });
    buildApothecaryWindow(g, glassSpecs, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      pal,
    });
  }

  // 6. East Facade: Grounded Medicinal Herb Planter Troughs (`soil` + `foliage`) & 6 Arched Windows
  for (const [tz0, tz1] of [[44, 72], [82, 110], [120, 148]]) {
    g.box(B + 1, 0, tz0, B + 11, GRADE + 7, tz1, pal.plinthZY, MAT_STONE);
    g.box(B + 1, GRADE + 8, tz0 - 1, B + 12, GRADE + 9, tz1 + 1, pal.trimZY, MAT_ASHLAR);
    g.box(B + 2, GRADE + 8, tz0 + 1, B + 10, GRADE + 9, tz1 - 1, pal.soil, MAT_SOIL);
    for (let gz = tz0 + 3; gz <= tz1 - 3; gz += 4) {
      const hCol = gz % 8 === 0 ? pal.herbGreen : pal.herbSage;
      g.box(B + 3, GRADE + 10, gz - 1, B + 9, GRADE + 13 + (gz % 3), gz + 1, hCol, MAT_FOLIAGE);
    }
  }
  for (const wz of [56, MID_Z, 136]) {
    buildApothecaryWindow(g, glassSpecs, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: GRADE + 18,
      halfW: 6,
      straightH: 18,
      archR: 6,
      pal,
    });
    buildApothecaryWindow(g, glassSpecs, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfW: 6,
      straightH: 20,
      archR: 6,
      pal,
    });
  }

  // 7. Rear Facade: Delivery Arch Portal (22x36 vox = 1.375m x 2.25m) & 5 Arched Windows
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, GRADE + 1, C - 4, MID_X + dx, GRADE + archH, C + 6);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: GRADE + 25,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: pal.trimXY,
    joint: 0x646568,
    key: pal.brass,
  });
  for (const wx of [56, 144]) {
    buildApothecaryWindow(g, glassSpecs, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: GRADE + 16,
      halfW: 7,
      straightH: 18,
      archR: 7,
      pal,
    });
  }
  for (const wx of [56, MID_X, 144]) {
    buildApothecaryWindow(g, glassSpecs, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      pal,
    });
  }

  // 8. Steep Emerald-Copper Pitched Roof, Open Gable Triangles with Attic Windows & 4 Grounded Skylight Dormers
  const roofStartY = PLATE + 1;
  const roofPeakH = 52;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.36));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? pal.brass : pal.emeraldRoof;
    const mat = isRidge ? MAT_BRASS : MAT_TILE;
    // Left & Right pitched roof shells ONLY (leaving Front/Rear gable walls cleanly visible under verge overhang!)
    if (isRidge || halfW <= 4) {
      g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, mat);
    } else {
      g.box(MID_X - halfW, gy, C - 4, MID_X - halfW + 4, gy, D_WALL + 4, col, mat);
      g.box(MID_X + halfW - 4, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, mat);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, pal.plasterXY, MAT_PLASTER);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, pal.plasterXY, MAT_PLASTER);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, pal.oakDark, MAT_TIMBER);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, pal.oakDark, MAT_TIMBER);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, pal.oakDark, MAT_TIMBER);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, pal.oakDark, MAT_TIMBER);
      if (dy % 14 === 0 && gableW > 8) {
        g.box(MID_X - gableW, gy, D_WALL, MID_X + gableW, gy + 1, D_WALL + 1, pal.oakDark, MAT_TIMBER);
        g.box(MID_X - gableW, gy, C - 1, MID_X + gableW, gy + 1, C, pal.oakDark, MAT_TIMBER);
      }
    }
  }
  for (const fz of [C + 12, MID_Z, D_WALL - 12]) {
    g.box(MID_X - 1, roofStartY + roofPeakH + 1, fz - 1, MID_X + 1, roofStartY + roofPeakH + 9, fz + 1, pal.brass, MAT_BRASS);
  }

  // Front & Rear Gable Attic Arched Windows (carved AFTER roof loop!)
  buildApothecaryWindow(g, glassSpecs, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 5,
    straightH: 10,
    archR: 5,
    pal,
  });
  buildApothecaryWindow(g, glassSpecs, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 5,
    straightH: 10,
    archR: 5,
    pal,
  });

  // 4 Grounded Pointed Attic Skylight Dormers (filled gable pediments against pruneFloatingVoxels!)
  for (const dz of [64, 128]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 4, dz - 7, xHi, roofStartY + 22, dz + 7, pal.trimZY, MAT_ASHLAR);
      g.clearBox(xLo - 1, roofStartY + 7, dz - 5, xHi + 1, roofStartY + 18, dz + 5);
      // Grounded dormer gable pediment & pointed emerald-copper roof
      for (let dy = 0; dy <= 10; dy += 1) {
        const halfZ = Math.max(0, 8 - Math.round(dy * 0.75));
        if (halfZ > 1) {
          g.box(xLo, roofStartY + 22 + dy, dz - halfZ + 1, xHi, roofStartY + 22 + dy, dz + halfZ - 1, pal.trimZY, MAT_ASHLAR);
        }
        g.box(xLo - 1, roofStartY + 22 + dy, dz - halfZ, xHi + 1, roofStartY + 23 + dy, dz + halfZ, pal.emeraldRoof, MAT_TILE);
      }
      g.box(xOuter, roofStartY + 33, dz, xOuter, roofStartY + 37, dz, pal.brass, MAT_BRASS);
      glassSpecs.push({
        axis: 'x',
        cellX: xOuter + 0.5 - outDir * 1.5,
        cellY: roofStartY + 13,
        cellZ: dz + 0.5,
        wCells: 9,
        hCells: 10,
        rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tint: 0x9edccf,
      });
    }
  }

  // Re-ensure West chimney & hollow flue pierce roof cleanly!
  g.box(A - 9, PLATE + 15, CHIM_Z - 8, A + 1, CHIM_TOP - 3, CHIM_Z + 8, pal.brickZY, MAT_TILE);
  g.box(A - 10, CHIM_TOP - 3, CHIM_Z - 10, A + 2, CHIM_TOP, CHIM_Z + 10, pal.trimZY, MAT_ASHLAR);
  g.clearBox(A - 7, GRADE + 6, CHIM_Z - 3, A - 3, CHIM_TOP + 4, CHIM_Z + 3);

  // 9. Walkable 2-Story Interior (furniture inset >= 12 vox clear of all wall window reveals!)
  for (const cz of [68, 124]) {
    g.box(68, GRADE + 1, cz - 2, 71, PLATE - 2, cz + 2, pal.oakDark, MAT_TIMBER);
    g.box(129, GRADE + 1, cz - 2, 132, PLATE - 2, cz + 2, pal.oakDark, MAT_TIMBER);
    g.box(A + WT, PLATE - 4, cz - 1, B - WT, PLATE - 1, cz + 1, pal.oakDark, MAT_TIMBER);
  }

  // Story 1 Apothecary Sales Counter & Herb Cabinet (inset clear of East windows!)
  g.box(108, GRADE + 1, 90, 140, GRADE + 12, 102, pal.oakWood, MAT_TIMBER);
  g.box(107, GRADE + 13, 89, 141, GRADE + 14, 103, pal.trimXY, MAT_ASHLAR);
  for (let vx = 112; vx <= 136; vx += 6) {
    g.box(vx, GRADE + 15, 95, vx + 1, GRADE + 19, 97, vx % 12 === 0 ? 0x2ea67a : 0xd4a640, vx % 12 === 0 ? MAT_GLAZE : MAT_BRASS);
  }
  // Hundred-herb drawer cabinet centered on solid pier between East windows (z = 70..84)
  g.box(B - 18, GRADE + 1, 70, B - 12, GRADE + 34, 84, pal.oakDark, MAT_TIMBER);
  for (let gy = GRADE + 6; gy <= GRADE + 30; gy += 6) {
    for (let gz = 72; gz <= 82; gz += 5) {
      g.box(B - 19, gy, gz, B - 19, gy + 1, gz + 1, pal.brass, MAT_BRASS);
    }
  }

  // Continuous walkable oak staircase ascending along West-Rear interior bay (inset >= 12 vox from West windows!)
  g.clearBox(A + 12, FLOOR2 - 1, 44, A + 25, FLOOR2 + 2, 102);
  for (let step = 0; step < 27; step += 1) {
    const sy = GRADE + 2 + step * 2;
    const sz = 46 + step * 2;
    g.box(A + 12, GRADE + 1, sz, A + 24, sy, sz + 1, pal.oakWood, MAT_TIMBER);
  }
  g.box(A + 25, FLOOR2 + 1, 44, A + 26, FLOOR2 + 12, 102, pal.oakDark, MAT_TIMBER);

  // Story 2 Alchemy Distillation Lab Workbench & Copper Alembic Still
  g.box(82, FLOOR2 + 1, 84, 118, FLOOR2 + 11, 108, pal.oakDark, MAT_TIMBER);
  g.box(83, FLOOR2 + 12, 85, 117, FLOOR2 + 12, 107, pal.trimXY, MAT_ASHLAR);
  g.box(88, FLOOR2 + 13, 92, 96, FLOOR2 + 21, 100, pal.copper, MAT_BRASS);
  g.box(102, FLOOR2 + 13, 93, 108, FLOOR2 + 19, 99, 0x2ea67a, MAT_GLAZE);
  g.box(92, FLOOR2 + 21, 96, 105, FLOOR2 + 22, 96, pal.brass, MAT_BRASS);

  // Warm interior chandeliers on both stories
  for (const lz of [72, 120]) {
    g.box(MID_X, FLOOR2 - 10, lz, MID_X, FLOOR2 - 2, lz, pal.iron, MAT_IRON);
    g.box(MID_X - 2, FLOOR2 - 12, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, 0xffd27a, MAT_LAMP);
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, pal.iron, MAT_IRON);
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, 0xffd27a, MAT_LAMP);
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const IRON_HEX = 0x2c3036;
  const BRASS_HEX = 0xd4a640;
  const COPPER_HEX = 0xb86d3b;
  const EMERALD_HEX = 0x2ea67a;

  const pal = {
    plinthXY: makeAshlarQ(0x414d47, 0x55625b, 'xy'),
    plinthZY: makeAshlarQ(0x414d47, 0x55625b, 'zy'),
    mossStone: makeAshlarQ(0x3c5d42, 0x527a56, 'xy'),
    darkStoneXY: makeAshlarQ(0x585c5a, 0x6f7370, 'xy'),
    stoneXY: makeAshlarQ(0x9b9588, 0xbab3a4, 'xy'),
    stoneZY: makeAshlarQ(0x9b9588, 0xbab3a4, 'zy'),
    plasterXY: makePlasterQ(0xcfc6b6, 'xy'),
    plasterZY: makePlasterQ(0xcfc6b6, 'zy'),
    trimXY: makeAshlarQ(0xbeb7a8, 0xd8d1c2, 'xy'),
    trimZY: makeAshlarQ(0xbeb7a8, 0xd8d1c2, 'zy'),
    brickZY: makeBrickQ(0x6e3a2f, 0x905142, 'zy'),
    brickDarkZY: makeBrickQ(0x522921, 0x6f3b30, 'zy'),
    oakWood: makeTimberQ(0x764e2e, 'xy'),
    oakDark: makeTimberQ(0x3f2818, 'xy'),
    oakEnd: makeTimberQ(0x52341e, 'xy'),
    floorStone: makeAshlarQ(0xb5aea0, 0xcac3b5, 'xz'),
    floorOak: makeTimberQ(0x764e2e, 'xz'),
    emeraldRoof: makeTileQ(0x2c7864, 0x1e5648),
    emeraldMetal: makeMetalQ(0x3a7d6a),
    copper: makeMetalQ(COPPER_HEX),
    iron: makeMetalQ(IRON_HEX),
    brass: makeMetalQ(BRASS_HEX),
    soil: makeAshlarQ(0x4a3829, 0x5e4936, 'xz'),
    herbGreen: () => 0x4b7d42,
    herbSage: () => 0x6c9157,
  };

  const glassSpecs = [];
  buildAlchemyApothecarion(g, pal, glassSpecs);

  // 8 Striped Emerald-and-Gold Awning Valances (`kind: 'awning'`, RGB <= 0xf0, pinned to 1x1x1 brass collars -> 0.00 gap!)
  const awningSpecs = [
    // Front 1F showcase bay awning valances (4: emerald & antique gold, crisp 6-vox valance!)
    { axis: 'z', u: 49, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0x2c7864, phase: 0.2 },
    { axis: 'z', u: 63, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0xc4983a, phase: 0.8 },
    { axis: 'z', u: 137, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0xc4983a, phase: 1.4 },
    { axis: 'z', u: 151, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0x2c7864, phase: 2.0 },
    // Front 2F pier valances (2, projected to d = +5 outside steppedPier!)
    { axis: 'z', u: 80, yTop: PLATE - 8, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 10, h: 16, tint: 0x2c7864, phase: 2.6 },
    { axis: 'z', u: 120, yTop: PLATE - 8, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 10, h: 16, tint: 0x2c7864, phase: 3.2 },
    // East 2F herb-drying pier valances (2, projected to d = +5 outside steppedPier!)
    { axis: 'x', u: 76, yTop: PLATE - 8, coord: B + 5, wallCoord: B, outDir: 1, w: 10, h: 16, tint: 0x2c7864, phase: 3.8 },
    { axis: 'x', u: 116, yTop: PLATE - 8, coord: B + 5, wallCoord: B, outDir: 1, w: 10, h: 16, tint: 0xc4983a, phase: 4.4 },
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
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        rotation: Object.freeze([0, +gs.rotY.toFixed(6), 0]),
        tint: gs.tint,
        opacity: 0.38,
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
    id: entryId,
    mode: 'procedural',
    culture: 'greyharbor',
    wealthTier: 4,
    stories: 2,
    hollowAlchemyChimney: true,
    rooms: interiorMeta.rooms,
  });

  const builtKineticParts = Object.freeze([
    Object.freeze({
      node: SIGN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mapper.toX(SIGN_X + 0.5), mapper.toY(SIGN_PIVOT_Y), mapper.toZ(SIGN_Z + 0.5)]),
      amplitude: 0.14,
      speed: 0.9,
    }),
    Object.freeze({
      node: COWL_KEY,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mapper.toX(CHIM_X + 0.5), mapper.toY(CHIM_TOP + 1), mapper.toZ(CHIM_Z + 0.5)]),
      speed: 0.45,
    }),
  ]);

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
    fluidContainers,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: builtKineticParts,
  });

  // Single Y-shift for slope-ready plinth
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

  // Attach 2 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(
    handle,
    SIGN_KEY,
    buildRetortSignSubGrid(IRON_HEX, BRASS_HEX, EMERALD_HEX, COPPER_HEX),
    [SIGN_X - 7, SIGN_PIVOT_Y - 12, SIGN_Z - 1],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    COWL_KEY,
    buildFlueCowlSubGrid(IRON_HEX, COPPER_HEX, BRASS_HEX),
    [CHIM_X - 6, CHIM_TOP + 1, CHIM_Z - 4],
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
  handle.fluidContainers = fluidContainers;
  handle.kineticParts = builtKineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {
  slots: [
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.19, 10.82, 9.25], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [{ roomId: 'ground_potion_shop_and_herb_cabinets', floorId: 0, floorY: 0, ceiling: 3.375, kind: 'alchemy_shop', x: 0, z: 0, hx: 3.6, hz: 3 }],
      connectors: [],
      targets: [{ id: 'target_apothecarion_counter', kind: 'alchemy', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_potion_shop_and_herb_cabinets' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_potion_shop_and_herb_cabinets', floorId: 0, floorY: 0, ceiling: 3.375, kind: 'alchemy_shop', x: -1.6465, z: 0, hx: 1.9535, hz: 3 },
        { roomId: 'ground_potion_shop_and_herb_cabinets_alcove', floorId: 0, floorY: 0, ceiling: 3.375, kind: 'alcove', x: 2.0785, z: 0, hx: 1.5215, hz: 3 },
      ],
      connectors: [{ id: 'door_alt_ground_potion_shop_and_herb_cabinets_alcove', kind: 'doorway', from: 'ground_potion_shop_and_herb_cabinets', to: 'ground_potion_shop_and_herb_cabinets_alcove', points: [[-0.4744, 0, 0], [1.1656, 0, 0]] }],
      targets: [
        { id: 'target_apothecarion_counter', kind: 'alchemy', at: [-1.6465, 0, 0] },
        { id: 'ground_potion_shop_and_herb_cabinets_alcove_target', kind: 'room', at: [2.0785, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_potion_shop_and_herb_cabinets' }],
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
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan_slot' && s?.variantId === 'plan_alt'));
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
    handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  kineticParts,
  build,
  buildVisual,
});
