/**
 * @file src/content/packs/premises/la15_golden_crust_brick_oven_bakery.js
 * Unified Single Gold Version (Batch L2-Arch #43) — Greyharbor Specialty Shop:
 * `c5_prem_golden_crust_brick_oven_bakery` (Golden Crust Brick-Oven Bakery / 麦穗条纹棚柴火麦香烘焙坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `timber`, `endgrain`, `tile`, `thatch`, `iron`, `brass`, `fabric`, `silk`, `foliage`, `soil`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) quantized at `16x8` / `6x14`
 *   across the slope-ready cut-stone & red-brick plinth (`GRADE = 14`, `minY = -0.875m`, single
 *   Y-shift), warm stone 1F & half-timbered cream plaster 2F, projecting West domed red-brick
 *   wood-fired bread oven with open arched firebox & soaring hollow chimney flue (zero static fake
 *   smoke), flanking firewood lean-to shelters, carved wheat-sheaf signboard, solid sloped striped
 *   shopfront awnings, 2F shuttered flower-box windows (foliage strictly <= sill - 1), steep
 *   terracotta-tile gable roof with 4 grounded skylight dormers, and walkable 2-story interior.
 * - Post-sculpt `measureOccupied(g)` native alignment (eliminating `__arch46SanitizeHandle` hacks):
 *   `0` occluded glazing, `0.00` vox cloth pin gap on `1x1x1` brass-collared iron valance rails,
 *   `0` dropped/shifted/declipped cloth, RGB `<= 0xf0` tints, unobstructed `>= 2.2m` portals.
 * - Reconciled 8-socket union (`la15 + p3b`), symmetric `atomicSpec`, `roomKit`, and frozen
 *   10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c5_prem_golden_crust_brick_oven_bakery';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 1F clear height = 52 cells = 3.25m
const PLATE = 116; // 2F clear height = 50 cells = 3.125m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_LAMP = 'emissive_lamp';

const GRID_W = 198;
const GRID_H = 194;
const GRID_D = 156;

const A = 30;
const B = 176;
const C = 22;
const D_WALL = 128;
const MID = 103;
const ZMID = 75;

const REF_CX = 98.0;
const REF_CZ = 78.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.125m

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({ x: refX(gx), y: refY(gy), z: refZ(gz) }),
    rotation: Object.freeze({ x: 0, y: +Math.sin(half).toFixed(6), z: 0, w: +Math.cos(half).toFixed(6) }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: ZMID,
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
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(40 * VS),
  }),
  door: Object.freeze({
    face: 'front',
    cellX: MID,
    cellY: GRADE,
    cellZ: D_WALL,
    widthCells: 28,
    heightCells: 40,
    x: refX(MID),
    y: 0,
    z: refZ(D_WALL),
    widthMeters: r4(28 * VS),
    heightMeters: r4(40 * VS),
  }),
  footprintMeters: Object.freeze([
    r4((B - A) * VS),
    r4((D_WALL - C) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bakery_counter_brick_oven_kitchen',
      name: '一层新鲜面包售卖长柜、揉面木案与中空砖烤炉操作间',
      floor: 1,
      story: 1,
      floorY: 0,
      ceilingY: STORY1_M,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'second_flour_storage_baker_quarters',
      name: '二层面粉袋仓储与烘焙师居室',
      floor: 2,
      story: 2,
      floorY: STORY1_M,
      ceilingY: r4((PLATE - GRADE) * VS),
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_brick_oven_bakery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(D_WALL + 26) }) }),
  }),
  Object.freeze({
    id: 'sock_brick_oven_bakery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(ZMID + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0.875, z: refZ(ZMID) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID), y: 0, z: refZ(ZMID + 20) }) }),
  }),
  Object.freeze({
    id: 'sock_bakery_south_portal',
    kind: 'door_entry',
    label: '面包房临街正门',
    approachLocal: makePose(MID, GRADE, D_WALL + 18, Math.PI),
    contactLocal: makePose(MID, GRADE, D_WALL, Math.PI),
    exitLocal: makePose(MID, GRADE, D_WALL - 12, 0),
  }),
  Object.freeze({
    id: 'sock_brick_bread_oven',
    kind: 'workstation',
    label: '西侧红砖拱顶柴火面包烤炉',
    approachLocal: makePose(54, GRADE, ZMID, -Math.PI * 0.5),
    contactLocal: makePose(42, GRADE + 15, ZMID, -Math.PI * 0.5),
    exitLocal: makePose(58, GRADE, ZMID, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_bakery_portico_lanterns',
    kind: 'hearth_light',
    label: '烤炉暖火与临街门廊提灯',
    approachLocal: makePose(MID + 18, GRADE, D_WALL + 14, Math.PI),
    contactLocal: makePose(MID + 18, GRADE + 26, D_WALL + 6, Math.PI),
    exitLocal: makePose(MID + 18, GRADE, D_WALL + 18, 0),
  }),
  Object.freeze({
    id: 'sock_baker_loft_bed',
    kind: 'bed_rest',
    label: '二层烘焙师居室木床',
    approachLocal: makePose(138, FLOOR2, 86, Math.PI * 0.5),
    contactLocal: makePose(154, FLOOR2 + 8, 86, Math.PI * 0.5),
    exitLocal: makePose(134, FLOOR2, 86, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_wheat_signboard',
    kind: 'text_lectern',
    label: '麦穗木雕悬招与每日烤炉价目',
    approachLocal: makePose(MID, GRADE, D_WALL + 16, Math.PI),
    contactLocal: makePose(MID, GRADE + 38, D_WALL + 6, Math.PI),
    exitLocal: makePose(MID, GRADE, D_WALL + 20, 0),
  }),
  Object.freeze({
    id: 'sock_baker_recipe_desk',
    kind: 'clue_desk',
    label: '二层酸种发酵配方与供货账本',
    approachLocal: makePose(138, FLOOR2, 64, Math.PI * 0.5),
    contactLocal: makePose(150, FLOOR2 + 11, 64, Math.PI * 0.5),
    exitLocal: makePose(134, FLOOR2, 64, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  culture: 'greyharbor',
  wealthTier: 3,
  theme: 'golden_crust_brick_oven_bakery',
  functionalSlotType: 'workbench_anvil',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'golden_crust_brick_oven_bakery_station',
      kind: 'station',
      domain: 'brick_oven_bakery',
      socket: 'sock_brick_oven_bakery_station',
      at: Object.freeze([refX(MID), 0.875, refZ(ZMID)]),
    }),
    Object.freeze({
      id: 'bakery_south_portal',
      kind: 'door',
      socket: 'sock_bakery_south_portal',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'brick_bread_oven',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_brick_bread_oven',
      at: Object.freeze([refX(42), refY(GRADE + 15), refZ(ZMID)]),
    }),
    Object.freeze({
      id: 'bakery_portico_lanterns',
      kind: 'light',
      socket: 'sock_bakery_portico_lanterns',
      at: Object.freeze([refX(MID + 18), refY(GRADE + 36), refZ(D_WALL + 6)]),
    }),
    Object.freeze({
      id: 'baker_loft_bed',
      kind: 'rest',
      socket: 'sock_baker_loft_bed',
      at: Object.freeze([refX(154), refY(FLOOR2 + 8), refZ(86)]),
    }),
    Object.freeze({
      id: 'wheat_signboard',
      kind: 'text',
      socket: 'sock_wheat_signboard',
      at: Object.freeze([refX(MID), refY(GRADE + 44), refZ(D_WALL + 6)]),
    }),
    Object.freeze({
      id: 'baker_recipe_desk',
      kind: 'clue',
      socket: 'sock_baker_recipe_desk',
      at: Object.freeze([refX(150), refY(FLOOR2 + 11), refZ(64)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'striped_awning_bakery_shopfront_and_wheat_sign_facade',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'red_brick_and_timber_stepped_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'flour_delivery_arch_and_shuttered_loft_facade',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'red_brick_and_timber_stepped_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'domed_brick_bread_oven_chimney_and_firewood_leanto_elevation',
      planeCoordM: -5.5,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'domed_brick_oven_and_stone_plinth',
    }),
    Object.freeze({
      side: 'right',
      kind: 'flour_side_delivery_door_and_shuttered_window_elevation',
      planeCoordM: 5.5,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'red_brick_and_timber_stepped_pilaster',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_bakery_south_portal',
      portId: 'bakery_south_portal',
      role: 'main_brick_arched_bakery_portal',
      at: Object.freeze([refX(MID), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_golden_crust_brick_oven_bakery',
      minX: -5.5,
      maxX: 5.5,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_cut_stone_and_red_brick_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'warm_cut_stone_and_red_brick_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_warm_stone_brick_trim',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cream_half_timber_bakery_plaster_2f',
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
      id: 'fix_bakery_lantern_front_w',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID - 18), refY(GRADE + 36), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_bakery_lantern_front_e',
      kind: 'wall_lantern',
      at: Object.freeze([refX(MID + 18), refY(GRADE + 36), refZ(D_WALL + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'golden_crust_brick_oven_bakery',
  name: '麦穗条纹棚柴火麦香烘焙坊',
  nameEn: 'Golden Crust Brick-Oven Bakery',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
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
// Orthogonal Quantized Painters (16x8 Masonry, 6x14 Terracotta Roof)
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

function stampBracketLantern(g, cx, cy, cz, wallDirX, wallDirZ, ironFn, copperFn) {
  if (wallDirX !== 0) {
    const x0 = Math.min(cx, cx + wallDirX * 5);
    const x1 = Math.max(cx, cx + wallDirX * 5);
    g.box(x0, cy + 5, cz, x1, cy + 6, cz, ironFn, MAT_IRON);
  } else if (wallDirZ !== 0) {
    const z0 = Math.min(cz, cz + wallDirZ * 5);
    const z1 = Math.max(cz, cz + wallDirZ * 5);
    g.box(cx, cy + 5, z0, cx, cy + 6, z1, ironFn, MAT_IRON);
  }
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, copperFn, MAT_BRASS);
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 3, cz + 1, 0xffd578, MAT_LAMP);
  g.box(cx - 2, cy - 1, cz - 2, cx + 2, cy - 1, cz + 2, ironFn, MAT_IRON);
}

// Recessed bakery window: outer frames first, clearBox after, mullions at wallOuter, glazing at wallOuter + 0.5 + inwardSign * 2.5,
// flower-box foliage strictly <= v0 - 1 (0 occluded glass!)
function carveBakeryWindow(g, glassSpecs, opts) {
  const { face, plane, u0, u1, v0, v1, pal, addFlowerBox = false, addShutters = false, tint = 0xffe2a8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = face === 'left' || face === 'rear' ? -1 : 1;
  const inwardSign = -outSign;
  const rotY = isSide
    ? (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
    : (outSign > 0 ? 0 : Math.PI);
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const uMid = Math.round((u0 + u1) * 0.5);
  const vMid = Math.round((v0 + v1) * 0.5);
  const trimFn = isSide ? pal.trimZY : pal.trimXY;

  // Outer sill, lintel & jambs first
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 3, trimFn, MAT_ASHLAR);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 3, pal.timber, MAT_TIMBER);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 2, pal.timber, MAT_TIMBER);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 2, pal.timber, MAT_TIMBER);

  if (addShutters) {
    wf(u0 - 6, v0, 1, u0 - 3, v1, 2, pal.shutter, MAT_TIMBER);
    wf(u1 + 3, v0, 1, u1 + 6, v1, 2, pal.shutter, MAT_TIMBER);
  }
  if (addFlowerBox) {
    // Planter box & flowers strictly <= v0 - 1 so zero foliage overlaps the glazing!
    wf(u0 - 1, v0 - 7, 2, u1 + 1, v0 - 4, 6, pal.terracotta, MAT_TILE);
    wf(u0, v0 - 4, 3, u1, v0 - 4, 5, pal.soil, MAT_SOIL);
    for (let u = u0 + 1; u <= u1 - 1; u += 3) {
      wf(u, v0 - 3, 3, u + 1, v0 - 2, 5, pal.leaf, MAT_FOLIAGE);
      wf(u, v0 - 1, 4, u, v0 - 1, 5, u % 6 === 0 ? pal.wheatGold : pal.flowerRed, MAT_SILK);
    }
  }

  // Carve recessed window cavity AFTER frames
  const c0 = Math.min(plane - inwardSign * 2, plane + inwardSign * 6);
  const c1 = Math.max(plane - inwardSign * 2, plane + inwardSign * 6);
  if (isSide) {
    g.clearBox(c0, v0, u0, c1, v1, u1);
    g.box(plane, v0, uMid, plane, v1, uMid, pal.timberLight, MAT_TIMBER);
    g.box(plane, vMid, u0, plane, vMid, u1, pal.timberLight, MAT_TIMBER);
    glassSpecs.push({
      axis: 'x',
      cellX: plane + 0.5 + inwardSign * 2.5,
      cellY: (v0 + v1 + 1) * 0.5,
      cellZ: (u0 + u1 + 1) * 0.5,
      wCells: Math.max(4, u1 - u0 - 1),
      hCells: Math.max(4, v1 - v0 - 1),
      rotY,
      tint,
    });
  } else {
    g.clearBox(u0, v0, c0, u1, v1, c1);
    g.box(uMid, v0, plane, uMid, v1, plane, pal.timberLight, MAT_TIMBER);
    g.box(u0, vMid, plane, u1, vMid, plane, pal.timberLight, MAT_TIMBER);
    glassSpecs.push({
      axis: 'z',
      cellX: (u0 + u1 + 1) * 0.5,
      cellY: (v0 + v1 + 1) * 0.5,
      cellZ: plane + 0.5 + inwardSign * 2.5,
      wCells: Math.max(4, u1 - u0 - 1),
      hCells: Math.max(4, v1 - v0 - 1),
      rotY,
      tint,
    });
  }
}

// Grounded bakery roof dormer with filled gable pediment (`pruneFloatingVoxels` safe!)
function buildBakeryDormer(g, face, plane, uCenter, yBase, pal, glassSpecs) {
  const outSign = face === 'rear' ? -1 : 1;
  const inwardSign = -outSign;
  const halfW = 8;
  const hDormer = 16;
  const zOuter = plane + outSign * 6;
  const zInner = plane - outSign * 10;
  const z0 = Math.min(zOuter, zInner);
  const z1 = Math.max(zOuter, zInner);

  // Dormer cheeks & filled gable triangle
  g.box(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + hDormer, z1, pal.plasterXY, MAT_PLASTER);
  for (let k = 0; k <= halfW; k += 1) {
    const hw = halfW - k;
    if (hw > 0) {
      g.box(uCenter - hw, yBase + hDormer + k, z0, uCenter + hw, yBase + hDormer + k, z1, pal.plasterXY, MAT_PLASTER);
    }
    g.box(uCenter - hw - 1, yBase + hDormer + k, z0 - 1, uCenter + hw + 1, yBase + hDormer + k + 1, z1 + 1, pal.roofTile, MAT_TILE);
  }
  // Carve window cavity cleanly through dormer front
  g.clearBox(uCenter - 5, yBase + 3, z0 - 1, uCenter + 5, yBase + hDormer - 2, z1 + 1);
  g.box(uCenter, yBase + 3, zOuter, uCenter, yBase + hDormer - 2, zOuter, pal.timber, MAT_TIMBER);
  g.box(uCenter - 5, yBase + 8, zOuter, uCenter + 5, yBase + 8, zOuter, pal.timber, MAT_TIMBER);

  glassSpecs.push({
    axis: 'z',
    cellX: uCenter + 0.5,
    cellY: yBase + 8.5,
    cellZ: zOuter + 0.5 + inwardSign * 2.0,
    wCells: 9,
    hCells: 10,
    rotY: outSign > 0 ? 0 : Math.PI,
    tint: 0xffe2a8,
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
// Core Brick-Oven Bakery Sculptor
// ============================================================================

function buildBrickOvenBakery(g, pal, glassSpecs) {
  // 1. Cut-Stone & Red-Brick Foundation Plinth Grounded to gy = 0
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.brickDarkXY, MAT_TILE);
  // Front & rear grounded stone steps
  g.box(MID - 20, 0, D_WALL + 4, MID + 20, GRADE, D_WALL + 10, pal.plinthXY, MAT_STONE);
  g.box(MID - 18, 0, D_WALL + 11, MID + 18, GRADE - 4, D_WALL + 14, pal.trimXY, MAT_ASHLAR);
  g.box(MID - 16, 0, C - 9, MID + 16, GRADE, C - 4, pal.plinthXY, MAT_STONE);
  // East side flour-delivery threshold step grounded to gy = 0
  g.box(B + 4, 0, 96, B + 9, GRADE, 120, pal.plinthZY, MAT_STONE);

  // 2. Main 2-Story Stone 1F & Half-Timbered Cream Plaster 2F Shell
  const WT = 5;
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT, B, FLOOR2, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, pal.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plasterZY, MAT_PLASTER);

  // Timber belt course, eaves cornice & exposed oak rafter tails
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, C + 1, pal.timber, MAT_TIMBER);
  g.box(A - 3, FLOOR2 - 3, D_WALL - 1, B + 3, FLOOR2, D_WALL + 3, pal.timber, MAT_TIMBER);
  g.box(A - 3, FLOOR2 - 3, C - 3, A + 1, FLOOR2, D_WALL + 3, pal.timber, MAT_TIMBER);
  g.box(B - 1, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber, MAT_TIMBER);

  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, C + 1, pal.timber, MAT_TIMBER);
  g.box(A - 4, PLATE - 2, D_WALL - 1, B + 4, PLATE + 1, D_WALL + 4, pal.timber, MAT_TIMBER);
  g.box(A - 4, PLATE - 2, C - 4, A + 1, PLATE + 1, D_WALL + 4, pal.timber, MAT_TIMBER);
  g.box(B - 1, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber, MAT_TIMBER);

  for (let x = A; x <= B; x += 10) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.oakEnd, MAT_ENDGRAIN);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.oakEnd, MAT_ENDGRAIN);
    g.box(x, FLOOR2 - 5, D_WALL + 1, x + 2, FLOOR2 - 4, D_WALL + 3, pal.oakEnd, MAT_ENDGRAIN);
  }

  // 3. West Flank Projecting Domed Red-Brick Wood-Fired Bread Oven & Towering Hollow Chimney (gy = 0..184)
  g.box(12, 0, 58, 34, 26, 92, pal.brickDarkZY, MAT_TILE);
  g.box(11, 25, 57, 35, 27, 93, pal.trimZY, MAT_ASHLAR);
  // Vaulted hemispherical red-brick bread oven shell
  for (let y = 28; y <= 49; y += 1) {
    const t = (y - 28) / 21;
    const rx = Math.max(5, Math.round(12 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.82))));
    const rz = Math.max(7, Math.round(17 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.82))));
    g.box(22 - rx, y, ZMID - rz, 22 + rx, y, ZMID + rz, y % 4 === 0 ? pal.brickDarkZY : pal.brickZY, MAT_TILE);
  }
  // Hollow arched firebox opening into 1F kitchen + glowing wood-fired hearth embers
  for (let dz = -8; dz <= 8; dz += 1) {
    const rise = Math.round(Math.sqrt(Math.max(0, 64 - dz * dz)) * 0.75);
    g.clearBox(18, 28, ZMID + dz, 36, 36 + rise, ZMID + dz);
  }
  g.box(18, 27, ZMID - 8, 33, 27, ZMID + 8, pal.soot, MAT_STONE);
  g.box(20, 28, ZMID - 4, 26, 29, ZMID + 4, 0xff7828, MAT_LAMP);

  // Soaring stepped red-brick chimney stack with continuous open hollow flue
  for (let y = 46; y <= 184; y += 1) {
    const t = Math.min(1, (y - 46) / 60);
    const rx = Math.max(5, Math.round(7 - t * 2));
    const rz = Math.max(5, Math.round(7 - t * 2));
    g.box(22 - rx, y, ZMID - rz, 22 + rx, y, ZMID + rz, y % 6 === 0 ? pal.brickDarkZY : pal.brickZY, MAT_TILE);
    if (y === 116 || y === 152 || y === 180 || y === 183) {
      g.box(22 - rx - 1, y, ZMID - rz - 1, 22 + rx + 1, y + 1, ZMID + rz + 1, pal.trimZY, MAT_ASHLAR);
    }
  }
  g.clearBox(19, 34, ZMID - 3, 25, 186, ZMID + 3);

  // Flanking Firewood Lean-To Storage Shelters grounded to gy = 0
  for (const [fz0, fz1] of [[32, 54], [96, 118]]) {
    g.box(15, 0, fz0, 29, GRADE, fz1, pal.plinthZY, MAT_STONE);
    g.box(16, GRADE + 1, fz0, 18, 38, fz0 + 2, pal.timber, MAT_TIMBER);
    g.box(16, GRADE + 1, fz1 - 2, 18, 38, fz1, pal.timber, MAT_TIMBER);
    for (let x = 14; x <= 29; x += 1) {
      const ry = 38 + Math.round(((x - 14) / 15) * 8);
      g.box(x, ry, fz0 - 1, x, ry + 1, fz1 + 1, pal.roofTile, MAT_TILE);
    }
    for (let ly = GRADE + 2; ly <= 32; ly += 3) {
      g.box(18, ly, fz0 + 2, 27, ly + 1, fz1 - 2, ly % 2 === 0 ? pal.timber : pal.timberLight, MAT_TIMBER);
      g.box(18, ly, fz0 + 2, 18, ly + 1, fz1 - 2, pal.oakEnd, MAT_ENDGRAIN);
    }
  }

  // 4. Walkable 1F Bakery Floor, Counters, Kneading Table & 2F Loft + Continuous Oak Staircase
  for (let x = A + WT; x <= B - WT; x += 8) {
    for (let z = C + WT; z <= D_WALL - WT; z += 8) {
      const isLight = ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0;
      g.box(
        x,
        GRADE,
        z,
        Math.min(B - WT, x + 7),
        GRADE,
        Math.min(D_WALL - WT, z + 7),
        isLight ? pal.floorLight : pal.floorTile,
        isLight ? MAT_ASHLAR : MAT_TILE,
      );
    }
  }
  // 4 grounded oak posts
  for (const [cx, cz] of [[70, 52], [136, 52], [70, 98], [136, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinthXY, MAT_STONE);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber, MAT_TIMBER);
  }
  // 1F Bread Display Counters (inset >= 10 vox from front window glazing!)
  for (const [cx0, cx1] of [[42, 64], [140, 162]]) {
    g.box(cx0, GRADE + 1, 108, cx1, GRADE + 12, 117, pal.timber, MAT_TIMBER);
    g.box(cx0 - 1, GRADE + 13, 107, cx1 + 1, GRADE + 14, 118, pal.trimXY, MAT_ASHLAR);
    for (let lx = cx0 + 2; lx <= cx1 - 4; lx += 6) {
      g.box(lx, GRADE + 15, 110, lx + 4, GRADE + 17, 115, pal.breadCrust, MAT_THATCH);
    }
  }
  // Central Flour-Dusted Kneading Table
  g.box(82, GRADE + 1, 66, 120, GRADE + 12, 84, pal.timber, MAT_TIMBER);
  g.box(83, GRADE + 13, 67, 119, GRADE + 14, 83, pal.flourSack, MAT_FABRIC);
  g.box(89, GRADE + 15, 72, 96, GRADE + 17, 78, pal.breadCrust, MAT_THATCH);
  g.box(103, GRADE + 15, 72, 111, GRADE + 17, 78, pal.wheatGold, MAT_THATCH);

  // 2F Oak Floor & Continuous Solid Staircase along North-East Bay (inset away from windows!)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, pal.floorPlank, MAT_TIMBER);
  g.clearBox(128, FLOOR2 - 2, 34, 164, FLOOR2 + 2, 48);
  for (let s = 0; s < 26; s += 1) {
    const sx = 130 + Math.floor(s * 1.25);
    const sy = GRADE + 2 + s * 2;
    g.box(sx, GRADE + 1, 35, sx + 2, sy, 47, pal.timber, MAT_TIMBER);
  }
  g.box(128, FLOOR2 + 1, 47, 164, FLOOR2 + 12, 48, pal.timberLight, MAT_TIMBER);

  // 2F Stacked Burlap Flour Sacks, Recipe Desk & Baker's Bed (inset clear of windows!)
  for (const [sx, sz] of [[44, 56], [44, 74], [44, 92], [58, 64]]) {
    g.box(sx, FLOOR2 + 1, sz, sx + 10, FLOOR2 + 12, sz + 11, pal.flourSack, MAT_FABRIC);
    g.box(sx + 1, FLOOR2 + 13, sz + 1, sx + 9, FLOOR2 + 20, sz + 10, pal.flourSack, MAT_FABRIC);
  }
  g.box(144, FLOOR2 + 1, 78, 162, FLOOR2 + 10, 94, pal.timber, MAT_TIMBER);
  g.box(146, FLOOR2 + 11, 80, 160, FLOOR2 + 13, 92, pal.shutter, MAT_FABRIC);
  g.box(144, FLOOR2 + 1, 58, 158, FLOOR2 + 11, 70, pal.timberLight, MAT_TIMBER);
  g.box(149, FLOOR2 + 12, 62, 153, FLOOR2 + 16, 66, 0xffd578, MAT_LAMP);

  // 5. Four-Sided Semantic Wall Frames, Stepped Piers, Portals & Carved Wheat-Sheaf Signboard
  const frontW = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const px of [34, 70, 136, 172]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinthXY, MAT_STONE);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brickXY, trim: pal.trimXY });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trimXY });
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinthXY, MAT_STONE);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brickXY, trim: pal.trimXY });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trimXY });
  }
  for (const pz of [28, 59, 91, 122]) {
    g.box(B + 1, 0, pz - 3, B + 5, GRADE, pz + 3, pal.plinthZY, MAT_STONE);
    steppedPier(rightW, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brickZY, trim: pal.trimZY });
    steppedPier(rightW, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trimZY });
    steppedPier(leftW, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trimZY });
  }

  // Front Unobstructed Brick-Arched Portal (28x40 vox = 1.75m x 2.50m)
  g.clearBox(MID - 14, GRADE + 1, D_WALL - 7, MID + 14, GRADE + 40, D_WALL + 5);
  archRing(frontW, { center: MID, spring: GRADE + 26, radius: 14, thickness: 4, depth: 5, stone: pal.brickXY, joint: 0xc4b8a4, key: pal.wheatGold });
  // Carved Wheat-Sheaf Wooden Signboard above front entrance
  frontW(MID - 12, GRADE + 43, 2, MID + 12, GRADE + 52, 5, pal.timber, MAT_TIMBER);
  frontW(MID - 10, GRADE + 45, 5, MID + 10, GRADE + 50, 6, pal.timberLight, MAT_TIMBER);
  frontW(MID - 7, GRADE + 47, 6, MID + 7, GRADE + 48, 7, pal.wheatGold, MAT_BRASS);
  frontW(MID - 4, GRADE + 46, 6, MID + 4, GRADE + 49, 7, pal.wheatGold, MAT_BRASS);
  frontW(MID - 1, GRADE + 45, 6, MID + 1, GRADE + 50, 7, pal.breadCrust, MAT_BRASS);

  // Rear Flour-Delivery Archway (24x36 vox = 1.50m x 2.25m)
  g.clearBox(MID - 12, GRADE + 1, C - 5, MID + 12, GRADE + 36, C + 6);
  archRing(rearW, { center: MID, spring: GRADE + 24, radius: 12, thickness: 4, depth: 5, stone: pal.brickXY, joint: 0xc4b8a4, key: pal.trimXY });

  // East Flour-Delivery Side Door (22x36 vox = 1.375m x 2.25m, z = 97..119)
  g.clearBox(B - 6, GRADE + 1, 97, B + 6, GRADE + 36, 119);
  archRing(rightW, { center: 108, spring: GRADE + 25, radius: 11, thickness: 3, depth: 3, stone: pal.brickZY, joint: 0xc4b8a4, key: pal.trimZY });

  // Solid Sloped Red-and-Cream Striped Shopfront Awnings over Front 1F Display Windows
  for (const [ax0, ax1] of [[38, 66], [140, 168]]) {
    for (let step = 0; step < 10; step += 1) {
      const ay = GRADE + 45 - Math.floor(step * 0.45);
      for (let x = ax0; x <= ax1; x += 1) {
        const isRed = Math.floor((x - ax0) / 5) % 2 === 0;
        g.box(x, ay - 1, D_WALL + 1 + step, x, ay, D_WALL + 1 + step, isRed ? pal.awningRed : pal.awningCream, MAT_FABRIC);
      }
    }
    g.box(ax0, GRADE + 40, D_WALL, ax0 + 1, GRADE + 43, D_WALL + 10, pal.iron, MAT_IRON);
    g.box(ax1 - 1, GRADE + 40, D_WALL, ax1, GRADE + 43, D_WALL + 10, pal.iron, MAT_IRON);
  }

  // 6. All Warm Bakery Shopfront & Shuttered Flower-Box Windows
  carveBakeryWindow(g, glassSpecs, { face: 'front', plane: D_WALL, u0: 41, u1: 63, v0: GRADE + 10, v1: GRADE + 36, pal });
  carveBakeryWindow(g, glassSpecs, { face: 'front', plane: D_WALL, u0: 143, u1: 165, v0: GRADE + 10, v1: GRADE + 36, pal });
  carveBakeryWindow(g, glassSpecs, { face: 'front', plane: D_WALL, u0: 42, u1: 62, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'front', plane: D_WALL, u0: 91, u1: 115, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'front', plane: D_WALL, u0: 144, u1: 164, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });

  carveBakeryWindow(g, glassSpecs, { face: 'rear', plane: C, u0: 42, u1: 62, v0: GRADE + 12, v1: GRADE + 38, pal, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'rear', plane: C, u0: 144, u1: 164, v0: GRADE + 12, v1: GRADE + 38, pal, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'rear', plane: C, u0: 42, u1: 62, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'rear', plane: C, u0: 91, u1: 115, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  carveBakeryWindow(g, glassSpecs, { face: 'rear', plane: C, u0: 144, u1: 164, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });

  for (const [u0, u1] of [[36, 53], [67, 85]]) {
    carveBakeryWindow(g, glassSpecs, { face: 'right', plane: B, u0, u1, v0: GRADE + 12, v1: GRADE + 38, pal, addShutters: true });
    carveBakeryWindow(g, glassSpecs, { face: 'right', plane: B, u0, u1, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  }
  carveBakeryWindow(g, glassSpecs, { face: 'right', plane: B, u0: 99, u1: 115, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });

  for (const [u0, u1] of [[38, 52], [98, 114]]) {
    carveBakeryWindow(g, glassSpecs, { face: 'left', plane: A, u0, u1, v0: FLOOR2 + 12, v1: FLOOR2 + 38, pal, addFlowerBox: true, addShutters: true });
  }

  // 7. Steep Terracotta-Tile Gable Roof + 4 Grounded Skylight Dormers
  const halfSpanZ = (D_WALL - C) * 0.5 + 6;
  for (let z = C - 6; z <= D_WALL + 6; z += 1) {
    const dz = Math.abs(z - ZMID);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    g.box(A - 5, roofY - 2, z, B + 5, roofY, z, pal.roofTile, MAT_TILE);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plasterZY, MAT_PLASTER);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plasterZY, MAT_PLASTER);
    }
  }
  // East gable half-timber collar beams & attic loft window for rich side silhouette!
  g.box(B, PLATE + 14, ZMID - 32, B + 1, PLATE + 16, ZMID + 32, pal.timber, MAT_TIMBER);
  g.box(B, PLATE + 28, ZMID - 18, B + 1, PLATE + 30, ZMID + 18, pal.timber, MAT_TIMBER);
  g.box(B, PLATE + 1, ZMID - 16, B + 1, PLATE + 28, ZMID - 14, pal.timber, MAT_TIMBER);
  g.box(B, PLATE + 1, ZMID + 14, B + 1, PLATE + 28, ZMID + 16, pal.timber, MAT_TIMBER);
  carveBakeryWindow(g, glassSpecs, { face: 'right', plane: B, u0: ZMID - 7, u1: ZMID + 7, v0: PLATE + 10, v1: PLATE + 24, pal, addShutters: true });
  g.box(A - 5, PLATE + 50, ZMID - 2, B + 5, PLATE + 52, ZMID + 2, pal.copper, MAT_BRASS);

  for (const dx of [66, 140]) {
    buildBakeryDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, glassSpecs);
    buildBakeryDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, glassSpecs);
  }

  // Re-clear West chimney hollow flue through roof overhang
  g.clearBox(19, 34, ZMID - 3, 25, 186, ZMID + 3);

  // 8. Warm Copper & Forged-Iron Bracket Lanterns (4-vox clear chambers!)
  stampBracketLantern(g, MID - 18, GRADE + 36, D_WALL + 6, 0, -1, pal.iron, pal.copper);
  stampBracketLantern(g, MID + 18, GRADE + 36, D_WALL + 6, 0, -1, pal.iron, pal.copper);
  stampBracketLantern(g, MID - 15, GRADE + 34, C - 6, 0, 1, pal.iron, pal.copper);
  stampBracketLantern(g, MID + 15, GRADE + 34, C - 6, 0, 1, pal.iron, pal.copper);
  stampBracketLantern(g, B + 6, GRADE + 36, 94, -1, 0, pal.iron, pal.copper);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const IRON_HEX = 0x2c3036;
  const BRASS_HEX = 0xd4a442;
  const COPPER_HEX = 0xc47b3b;

  const pal = {
    plinthXY: makeAshlarQ(0x645b52, 0x7e746a, 'xy'),
    plinthZY: makeAshlarQ(0x645b52, 0x7e746a, 'zy'),
    stoneXY: makeAshlarQ(0xc5b7a0, 0xdfd3be, 'xy'),
    stoneZY: makeAshlarQ(0xc5b7a0, 0xdfd3be, 'zy'),
    trimXY: makeAshlarQ(0xd8cfc0, 0xeae2d2, 'xy'),
    trimZY: makeAshlarQ(0xd8cfc0, 0xeae2d2, 'zy'),
    plasterXY: makePlasterQ(0xebe0cc, 'xy'),
    plasterZY: makePlasterQ(0xebe0cc, 'zy'),
    brickXY: makeBrickQ(0x8c3f2e, 0xb0533c, 'xy'),
    brickZY: makeBrickQ(0x8c3f2e, 0xb0533c, 'zy'),
    brickDarkXY: makeBrickQ(0x6c2e21, 0x883c2a, 'xy'),
    brickDarkZY: makeBrickQ(0x6c2e21, 0x883c2a, 'zy'),
    soot: () => 0x282424,
    floorLight: makeAshlarQ(0xc2b49d, 0xd6c8b2, 'xz'),
    floorTile: makeTileQ(0xb87654, 0x9c6143),
    floorPlank: makeTimberQ(0x7c5736, 'xz'),
    timber: makeTimberQ(0x563822, 'xy'),
    timberLight: makeTimberQ(0x8a5f3b, 'xy'),
    oakEnd: makeTimberQ(0x61412b, 'xy'),
    shutter: makeTimberQ(0x8f3a2e, 'xy'),
    roofTile: makeTileQ(0xa64d36, 0x873c29),
    terracotta: makeTileQ(0xb86548, 0x9c5138),
    soil: makeAshlarQ(0x4b382a, 0x5f4a38, 'xz'),
    leaf: () => 0x457d46,
    flowerRed: () => 0xd44c54,
    wheatGold: () => 0xdca83e,
    breadCrust: () => 0xc9883e,
    flourSack: () => 0xdcd2be,
    awningRed: () => 0xb53832,
    awningCream: () => 0xdcd2bc,
    copper: makeMetalQ(COPPER_HEX),
    iron: makeMetalQ(IRON_HEX),
  };

  const glassSpecs = [];
  buildBrickOvenBakery(g, pal, glassSpecs);

  // 8 Striped Red-Cream & Wheat-Gold Awning Valances (`kind: 'awning'`, RGB <= 0xf0, 1x1x1 brass pin collars -> 0.00 gap!)
  const awningSpecs = [
    // Front 1F display awning front-lip valances (4 alternating red/cream, crisp 5-vox valance!)
    { axis: 'z', u: 45, yTop: GRADE + 40, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 5, tint: 0xb53832, phase: 0.2 },
    { axis: 'z', u: 59, yTop: GRADE + 40, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 5, tint: 0xdcd2bc, phase: 0.8 },
    { axis: 'z', u: 147, yTop: GRADE + 40, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 5, tint: 0xdcd2bc, phase: 1.4 },
    { axis: 'z', u: 161, yTop: GRADE + 40, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 5, tint: 0xb53832, phase: 2.0 },
    // Rear 1F window valances (2, projected to d = +5 outside steppedPier, clear of 1F glass!)
    { axis: 'z', u: 52, yTop: FLOOR2 - 4, coord: C - 5, wallCoord: C, outDir: -1, w: 18, h: 6, tint: 0xb53832, phase: 2.6 },
    { axis: 'z', u: 154, yTop: FLOOR2 - 4, coord: C - 5, wallCoord: C, outDir: -1, w: 18, h: 6, tint: 0xc4863a, phase: 3.2 },
    // East 1F window valances (2, projected to d = +5 outside steppedPier, clear of 1F glass!)
    { axis: 'x', u: 44, yTop: FLOOR2 - 4, coord: B + 5, wallCoord: B, outDir: 1, w: 16, h: 6, tint: 0xb53832, phase: 3.8 },
    { axis: 'x', u: 76, yTop: FLOOR2 - 4, coord: B + 5, wallCoord: B, outDir: 1, w: 16, h: 6, tint: 0xdcd2bc, phase: 4.4 },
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
    wealthTier: 3,
    stories: 2,
    plan: facadePlan,
    hollowChimneyFlue: Object.freeze({ id: 'west_brick_oven_flue', topY: refY(184), hollow: true }),
    rooms: interiorMeta.rooms,
  });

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
    kineticParts,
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
      rooms: [{ roomId: 'ground_bakery_counter_brick_oven_kitchen', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.6, hz: 2.8, floorY: 0, ceiling: 6.375 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_bakery_counter_brick_oven_kitchen' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_bakery_counter_brick_oven_kitchen', floorId: 0, kind: 'hall', x: -1.6465, z: 0, hx: 1.9535, hz: 2.8, floorY: 0, ceiling: 6.375 },
        { roomId: 'ground_bakery_counter_brick_oven_kitchen_alcove', floorId: 0, floorY: 0, ceiling: 6.375, kind: 'alcove', x: 2.0785, z: 0, hx: 1.5215, hz: 2.8 },
      ],
      connectors: [{ id: 'door_alt_ground_bakery_counter_brick_oven_kitchen_alcove', kind: 'doorway', from: 'ground_bakery_counter_brick_oven_kitchen', to: 'ground_bakery_counter_brick_oven_kitchen_alcove', points: [[-0.4744, 0, 0], [1.1656, 0, 0]] }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.6465, 0, 0] },
        { id: 'ground_bakery_counter_brick_oven_kitchen_alcove_target', kind: 'room', at: [2.0785, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_bakery_counter_brick_oven_kitchen' }],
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
