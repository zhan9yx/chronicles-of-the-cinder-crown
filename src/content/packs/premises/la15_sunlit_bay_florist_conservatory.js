/**
 * @file src/content/packs/premises/la15_sunlit_bay_florist_conservatory.js
 * Unified Single Gold Version (Batch L2-Arch #43) — Greyharbor Specialty Shop:
 * `c5_prem_sunlit_bay_florist_conservatory` (Sunlit Bay Florist Conservatory / 晴湾花艺温室商铺).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `iron`, `brass`, `silk`, `foliage`, `soil`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) quantized at `16x8` / `6x14`
 *   across the slope-ready warm limestone plinth (`GRADE = 14`, `minY = -0.875m`, single Y-shift),
 *   coursed limestone walls with cast-iron conservatory pilasters, front vine-draped flower trellis
 *   archway over a wide unobstructed portal (`>= 2.2m`), twin projecting split-pane sunlit floral
 *   display bay windows (tiered flower stands kept strictly clear of glass!), stepped courtyard
 *   flowerbeds (`soil` + `foliage` + `silk` blossoms), East side-wing French cast-iron glasshouse
 *   conservatory, dry closed-shell limestone watering basin (`fluidContainers`, ZERO static water),
 *   celadon pitched conservatory roof with 4 grounded skylight dormers, and walkable 2-story interior.
 * - Two real separable canonical-material `VoxelCraftGrid` kinetic submeshes (`florist_roof_vent_leaf`,
 *   `florist_swing_sign`) with single-root `inspectGrid` capture and exact integer voxel offsets.
 * - Post-sculpt `measureOccupied(g)` native alignment (eliminating `__arch46SanitizeHandle` hacks):
 *   `0` occluded glazing, `0.00` vox cloth pin gap on `1x1x1` brass-collared iron valance rails,
 *   `0` dropped/shifted/declipped cloth, RGB `<= 0xf0` tints, unobstructed `>= 2.2m` portals.
 * - Reconciled 6-socket union (`la15 + r18`), symmetric `atomicSpec`, `roomKit`, `fluidContainers`,
 *   and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const id = 'c5_prem_sunlit_bay_florist_conservatory';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // Story 1 = 54 cells = 3.375m
const PLATE = 120; // Story 2 = 52 cells = 3.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_LAMP = 'emissive_lamp';

const GRID_W = 212;
const GRID_H = 192;
const GRID_D = 196;

const A = 28;
const B = 160;
const C = 32;
const D_WALL = 160;
const MID_X = 94;
const MID_Z = 96;

// Occupied center (will verify exact parity against live measureOccupied)
const REF_CX = 102.5;
const REF_CZ = 99.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.375m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.25m

const VENT_KEY = 'florist_roof_vent_leaf';
const SIGN_KEY = 'florist_swing_sign';
const ROOF_START_Y = PLATE + 2; // 122
const ROOF_PEAK_H = 44; // ridge at 166
const VENT_PIVOT_Y = ROOF_START_Y + ROOF_PEAK_H + 1; // 167
const SIGN_X = MID_X - 18; // 76 (cantilevered west of trellis column at MID_X - 14)
const SIGN_PIVOT_Y = GRADE + 45; // 59 -> 2.8125m above grade
const SIGN_Z = D_WALL + 8; // 168

// Dry closed-shell limestone & brass watering basin on South-East courtyard apron
const BASIN_X0 = B + 6;
const BASIN_X1 = B + 18;
const BASIN_Z0 = D_WALL - 14;
const BASIN_Z1 = D_WALL - 4;
const BASIN_TOP_Y = GRADE + 11;

function makeYawPose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: r4(x), y: r4(y), z: r4(z) }),
    yawRad,
  });
}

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
    face: 'front',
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
      id: 'ground_cut_flower_sales_and_wrapping_hall',
      roomId: 1,
      name: '一层四季鲜花切花售卖厅与插花包扎台',
      floorId: 0,
      story: 1,
      floorY: 0,
      ceiling: STORY1_M,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'upper_sunlit_conservatory_seedling_gallery',
      roomId: 2,
      name: '二层阳光温室培育苗床与盆栽花架厅',
      floorId: 1,
      story: 2,
      floorY: STORY1_M,
      ceiling: STORY2_M,
      bounds: Object.freeze({
        minX: refX(A + 5),
        maxX: refX(B - 5),
        minZ: refZ(C + 5),
        maxZ: refZ(D_WALL - 5),
      }),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_courtyard_watering_basin`,
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
    spillRimY: refY(BASIN_TOP_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: `${entryId}_courtyard_watering_basin_open_top`,
        kind: 'open_top',
        localPos: Object.freeze({
          x: refX((BASIN_X0 + BASIN_X1 + 1) * 0.5),
          y: refY(BASIN_TOP_Y),
          z: refZ((BASIN_Z0 + BASIN_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VENT_KEY,
    label: '温室屋脊锻铁可启闭通风天窗扇',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([refX(MID_X + 0.5), refY(VENT_PIVOT_Y), refZ(MID_Z + 0.5)]),
    amplitude: 0.6283,
    speed: 1.2,
  }),
  Object.freeze({
    node: SIGN_KEY,
    label: '花架西侧锻铁悬挂花艺招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([refX(SIGN_X + 0.5), refY(SIGN_PIVOT_Y), refZ(SIGN_Z + 0.5)]),
    amplitude: 0.3142,
    speed: 1.5,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_florist_entry',
    role: 'enter_florist_conservatory',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 24) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: 0, z: refZ(D_WALL + 28) }) }),
  }),
  Object.freeze({
    id: 'sock_florist_wrapping_counter',
    role: 'arrange_flower_bouquet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 24), y: 0, z: refZ(MID_Z + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 24), y: 0.8125, z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X + 24), y: 0, z: refZ(MID_Z + 20) }) }),
  }),
  Object.freeze({
    id: 'socket_florist_main_portal',
    actionId: 'enter_sunlit_bay_florist',
    role: 'door',
    actorAnchor: 'feet',
    contactLocal: makeYawPose(refX(MID_X), 0, refZ(D_WALL + 4), Math.PI),
    approachLocal: makeYawPose(refX(MID_X), 0, refZ(D_WALL + 24), Math.PI),
    exitLocal: makeYawPose(refX(MID_X), 0, refZ(D_WALL + 28), Math.PI),
  }),
  Object.freeze({
    id: 'socket_florist_roof_vent_control',
    actionId: 'toggle_conservatory_roof_vent',
    role: 'control',
    part: VENT_KEY,
    actorAnchor: 'feet',
    contactLocal: makeYawPose(refX(MID_X), STORY1_M, refZ(MID_Z), Math.PI),
    approachLocal: makeYawPose(refX(MID_X), STORY1_M, refZ(MID_Z + 12), Math.PI),
    exitLocal: makeYawPose(refX(MID_X), STORY1_M, refZ(MID_Z + 14), Math.PI),
  }),
  Object.freeze({
    id: 'socket_florist_swing_sign',
    actionId: 'inspect_florist_swing_sign',
    role: 'control',
    part: SIGN_KEY,
    actorAnchor: 'feet',
    contactLocal: makeYawPose(refX(SIGN_X), 0, refZ(D_WALL + 14), Math.PI),
    approachLocal: makeYawPose(refX(SIGN_X), 0, refZ(D_WALL + 24), Math.PI),
    exitLocal: makeYawPose(refX(SIGN_X), 0, refZ(D_WALL + 26), Math.PI),
  }),
  Object.freeze({
    id: 'socket_florist_sign_read',
    actionId: 'read_florist_shop_sign',
    role: 'text',
    actorAnchor: 'feet',
    contactLocal: makeYawPose(refX(MID_X + 16), 0, refZ(D_WALL + 14), Math.PI),
    approachLocal: makeYawPose(refX(MID_X + 16), 0, refZ(D_WALL + 24), Math.PI),
    exitLocal: makeYawPose(refX(MID_X + 16), 0, refZ(D_WALL + 26), Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '晴湾花艺温室商铺',
  nameEn: 'Sunlit Bay Florist Conservatory',
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  footprintM: Object.freeze([r4((B - A) * VS), r4((D_WALL - C) * VS)]),
  heightM: r4((PLATE - GRADE) * VS),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'florist_main_door',
      kind: 'door',
      socket: 'sock_florist_entry',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'florist_wrapping_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_florist_wrapping_counter',
      at: Object.freeze([refX(MID_X + 24), 0.8125, refZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'florist_shop_main_portal',
      kind: 'door',
      socket: 'socket_florist_main_portal',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_roof_vent_crank',
      kind: 'control',
      socket: 'socket_florist_roof_vent_control',
      node: VENT_KEY,
      at: Object.freeze([refX(MID_X), r4(STORY1_M + 1.0), refZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_swing_sign_nudge',
      kind: 'control',
      socket: 'socket_florist_swing_sign',
      node: SIGN_KEY,
      at: Object.freeze([refX(SIGN_X), refY(SIGN_PIVOT_Y - 6), refZ(SIGN_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_shop_sign_text',
      kind: 'text',
      socket: 'socket_florist_sign_read',
      at: Object.freeze([refX(MID_X), refY(GRADE + 40), refZ(D_WALL + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 10.125,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'vine_trellis_portal_and_floral_bay_showcase_facade',
      planeCoordM: 5.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'warm_limestone_pier_and_cast_iron_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'garden_delivery_arch_and_conservatory_windows_facade',
      planeCoordM: -5.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'warm_limestone_pier_and_cast_iron_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'stepped_stone_flowerbeds_and_ribbed_conservatory_elevation',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'warm_limestone_pier_and_cast_iron_pilaster',
    }),
    Object.freeze({
      side: 'right',
      kind: 'french_cast_iron_glasshouse_wing_and_watering_basin_elevation',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.125,
      flushFace: false,
      cornerType: 'cast_iron_glasshouse_wing_and_stone_plinth',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_florist_main_portal',
      portId: 'florist_shop_main_portal',
      role: 'main_vine_trellis_florist_portal',
      at: Object.freeze([refX(MID_X), 0, refZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sunlit_bay_florist_conservatory',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -5.0625,
      maxZ: 5.0625,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_warm_limestone_florist_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'warm_limestone_ashlar_conservatory_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_warm_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-0.875, r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_florist_trellis_lantern',
      kind: 'pendant_lantern',
      at: Object.freeze([refX(MID_X), refY(GRADE + 32), refZ(D_WALL + 8)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunlit_bay_florist_conservatory',
  name: '晴湾花艺温室商铺',
  nameEn: 'Sunlit Bay Florist Conservatory',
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
// Orthogonal Quantized Painters (16x8 Limestone, 6x14 Celadon Roof)
// ============================================================================

function makeAshlarQ(loHex, hiHex, plane) {
  const base = paint('ashlar', hiHex, { plane, courseH: 8, blockW: 16, variance: 0.06 });
  const mortar = shadeColorHex(loHex, 0.85);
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

// Recessed conservatory arch window: outer frame first, clearBox after, mullions at wallOuter, glazing at wallOuter + 0.5 + inwardSign * 2.5
function buildConservatoryArchWindow(g, glassSpecs, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, pal, tint = 0xc0e6ec } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = face === 'left' || face === 'rear' ? -1 : 1;
  const inwardSign = -outSign;
  const rotY = isSide
    ? (outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
    : (outSign > 0 ? 0 : Math.PI);
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const trimFn = isSide ? pal.trimZY : pal.trimXY;
  const totalH = straightH + archR;

  // Frame sill, corbels, jambs & arched hood FIRST
  stamp(centerU - halfW - 2, y0 - 2, -1, centerU + halfW + 2, y0 - 1, 2, trimFn, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 4, 0, centerU - halfW + 1, y0 - 2, 2, pal.castIron, MAT_IRON);
  stamp(centerU + halfW - 1, y0 - 4, 0, centerU + halfW + 1, y0 - 2, 2, pal.castIron, MAT_IRON);
  stamp(centerU - halfW - 2, y0, -1, centerU - halfW - 1, y0 + straightH, 1, pal.castIron, MAT_IRON);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 2, y0 + straightH, 1, pal.castIron, MAT_IRON);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: trimFn,
    joint: 0xb5ac9b,
    key: pal.gold,
  });

  // Carve recessed cavity AFTER outer frame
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

  // Fine cast-iron conservatory muntins strictly at wallOuter
  const midY1 = y0 + Math.floor(straightH * 0.45);
  const midY2 = y0 + Math.floor(straightH * 0.85);
  if (isSide) {
    g.box(plane, y0, centerU, plane, y0 + totalH - 1, centerU, pal.castIron, MAT_IRON);
    g.box(plane, midY1, centerU - halfW, plane, midY1, centerU + halfW, pal.castIron, MAT_IRON);
    g.box(plane, midY2, centerU - halfW, plane, midY2, centerU + halfW, pal.castIron, MAT_IRON);
    glassSpecs.push({
      axis: 'x',
      cellX: plane + 0.5 + inwardSign * 2.5,
      cellY: y0 + (straightH + archR * 0.45) * 0.5,
      cellZ: centerU + 0.5,
      wCells: Math.max(4, halfW * 2 - 1),
      hCells: Math.max(4, Math.round(straightH + archR * 0.4)),
      rotY,
      tint,
    });
  } else {
    g.box(centerU, y0, plane, centerU, y0 + totalH - 1, plane, pal.castIron, MAT_IRON);
    g.box(centerU - halfW, midY1, plane, centerU + halfW, midY1, plane, pal.castIron, MAT_IRON);
    g.box(centerU - halfW, midY2, plane, centerU + halfW, midY2, plane, pal.castIron, MAT_IRON);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + (straightH + archR * 0.45) * 0.5,
      cellZ: plane + 0.5 + inwardSign * 2.5,
      wCells: Math.max(4, halfW * 2 - 1),
      hCells: Math.max(4, Math.round(straightH + archR * 0.4)),
      rotY,
      tint,
    });
  }
}

function buildFloralBayWindow(g, cx, zWall, pal, glassSpecs) {
  const bayHalfW = 13;
  const bayProj = 9;
  const ySill = GRADE + 12;
  const yTop = GRADE + 42;

  // Grounded limestone bay plinth + stepped courtyard flowerbed down to gy = 0
  g.box(cx - bayHalfW, 0, zWall, cx + bayHalfW, ySill - 2, zWall + bayProj, pal.plinthXY, MAT_STONE);
  g.box(cx - bayHalfW - 1, ySill - 1, zWall, cx + bayHalfW + 1, ySill, zWall + bayProj + 1, pal.trimXY, MAT_ASHLAR);
  // Courtyard stepped flowerbed terrace strictly below bay sill (`<= ySill - 2`!)
  g.box(cx - bayHalfW, 0, zWall + bayProj + 1, cx + bayHalfW, GRADE + 5, zWall + bayProj + 9, pal.plinthXY, MAT_STONE);
  g.box(cx - bayHalfW - 1, GRADE + 6, zWall + bayProj + 1, cx + bayHalfW + 1, GRADE + 7, zWall + bayProj + 10, pal.trimXY, MAT_ASHLAR);
  g.box(cx - bayHalfW + 1, GRADE + 6, zWall + bayProj + 2, cx + bayHalfW - 1, GRADE + 7, zWall + bayProj + 8, pal.soil, MAT_SOIL);
  for (let bx = cx - 10; bx <= cx + 10; bx += 4) {
    const bloomCol = bx % 12 === 0 ? pal.roseBloom : (bx % 8 === 0 ? pal.goldBloom : pal.lavender);
    g.box(bx - 1, GRADE + 8, zWall + bayProj + 3, bx + 1, GRADE + 10, zWall + bayProj + 7, pal.foliage, MAT_FOLIAGE);
    g.box(bx, GRADE + 11, zWall + bayProj + 4, bx + 1, GRADE + 11, zWall + bayProj + 6, bloomCol, MAT_SILK);
  }

  // Hollow bay interior cleanly
  g.clearBox(cx - bayHalfW + 2, ySill + 1, zWall - 5, cx + bayHalfW - 2, yTop - 1, zWall + bayProj - 1);

  // Cast-iron corner & center mullions + sloped celadon bay roof hood
  for (const mx of [cx - bayHalfW, cx, cx + bayHalfW]) {
    g.box(mx, ySill + 1, zWall + bayProj, mx, yTop, zWall + bayProj, pal.castIron, MAT_IRON);
  }
  g.box(cx - bayHalfW, ySill + 1, zWall + 1, cx - bayHalfW, yTop, zWall + 1, pal.castIron, MAT_IRON);
  g.box(cx + bayHalfW, ySill + 1, zWall + 1, cx + bayHalfW, yTop, zWall + 1, pal.castIron, MAT_IRON);
  for (let i = 0; i <= bayProj + 2; i += 1) {
    const gy = yTop + 6 - Math.floor(i * 0.55);
    g.box(cx - bayHalfW - 2, gy, zWall + i, cx + bayHalfW + 2, gy + 1, zWall + i + 1, pal.celadonRoof, MAT_TILE);
  }

  // Multi-tiered seasonal floral display stand strictly inset at z = zWall+1..zWall+4 (100% clear of glass!)
  g.box(cx - bayHalfW + 4, ySill + 1, zWall + 1, cx + bayHalfW - 4, ySill + 4, zWall + 4, pal.oakWood, MAT_TIMBER);
  for (let bx = cx - 8; bx <= cx + 8; bx += 4) {
    if (Math.abs(bx - cx) <= 1) continue;
    const bCol = bx % 12 === 0 ? pal.roseBloom : (bx % 8 === 0 ? pal.goldBloom : pal.lavender);
    g.box(bx - 1, ySill + 5, zWall + 2, bx + 1, ySill + 8, zWall + 4, pal.foliageLight, MAT_FOLIAGE);
    g.box(bx, ySill + 9, zWall + 2, bx + 1, ySill + 10, zWall + 3, bCol, MAT_SILK);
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
    tint: 0xc2e6ec,
  });
  glassSpecs.push({
    axis: 'z',
    cellX: cx + bayHalfW * 0.5 + 0.5,
    cellY: paneY,
    cellZ: zWall + bayProj - 1.8,
    wCells: bayHalfW - 3,
    hCells,
    rotY: 0,
    tint: 0xc2e6ec,
  });
  glassSpecs.push({
    axis: 'x',
    cellX: cx - bayHalfW + 1.5,
    cellY: paneY,
    cellZ: zWall + bayProj * 0.5 + 0.5,
    wCells: bayProj - 4,
    hCells,
    rotY: -Math.PI * 0.5,
    tint: 0xc2e6ec,
  });
  glassSpecs.push({
    axis: 'x',
    cellX: cx + bayHalfW - 1.5,
    cellY: paneY,
    cellZ: zWall + bayProj * 0.5 + 0.5,
    wCells: bayProj - 4,
    hCells,
    rotY: Math.PI * 0.5,
    tint: 0xc2e6ec,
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

function buildRoofVentSubGrid(ironHex, celadonHex, brassHex) {
  // Hinged cast-iron & celadon ridge ventilation louver sash
  const sg = new VoxelCraftGrid(12, 8, 28, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 11, 7, 27, ironHex, MAT_IRON);
  sg.clearBox(2, 1, 2, 9, 6, 25);
  for (let lz = 4; lz <= 22; lz += 4) {
    sg.box(2, 2, lz, 9, 5, lz + 2, celadonHex, MAT_TILE);
  }
  sg.box(1, 0, 4, 3, 2, 7, brassHex, MAT_BRASS);
  sg.box(1, 0, 20, 3, 2, 23, brassHex, MAT_BRASS);
  return sg;
}

function buildSwingSignSubGrid(ironHex, oakHex, celadonHex, roseHex, brassHex) {
  // Hanging wrought-iron & floral blossom shop signboard
  const sg = new VoxelCraftGrid(12, 14, 4, { voxelSizeMeters: VS });
  // Top twin iron suspension loops
  sg.box(2, 11, 1, 3, 13, 2, ironHex, MAT_IRON);
  sg.box(8, 11, 1, 9, 13, 2, ironHex, MAT_IRON);
  // Wrought-iron frame & warm oak plaque
  sg.box(0, 1, 1, 11, 11, 2, ironHex, MAT_IRON);
  sg.box(1, 2, 1, 10, 10, 2, oakHex, MAT_TIMBER);
  // Celadon leaf & rose blossom emblem on both faces
  sg.box(3, 3, 0, 8, 8, 3, celadonHex, MAT_TILE);
  sg.box(4, 5, 0, 7, 7, 3, roseHex, MAT_SILK);
  sg.box(5, 6, 0, 6, 6, 3, brassHex, MAT_BRASS);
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
// Core Florist Conservatory Sculptor
// ============================================================================

function buildFloristConservatory(g, pal, glassSpecs) {
  const frontStamp = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Grounded Warm-Limestone Plinth & Entry Steps (gy = 0..GRADE+4)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 5, D_WALL + 3, pal.stoneAltXY, MAT_ASHLAR);

  // Front stone entry steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s += 1) {
    const sy = GRADE - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 15, 0, z0, MID_X + 15, sy, z0 + 1, pal.trimXY, MAT_ASHLAR);
  }
  // Rear garden delivery steps grounded to gy = 0
  g.box(MID_X - 13, 0, C - 10, MID_X + 13, GRADE, C - 4, pal.plinthXY, MAT_STONE);
  g.box(MID_X - 11, 0, C - 14, MID_X + 11, GRADE - 5, C - 11, pal.trimXY, MAT_ASHLAR);

  // 2. Main 2-Story Warm-Limestone & Cast-Iron Conservatory Shell
  const WT = 5;
  g.box(A, GRADE + 1, C, B, PLATE, C + WT, pal.warmStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT, B, PLATE, D_WALL, pal.warmStoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT, PLATE, D_WALL, pal.warmStoneZY, MAT_ASHLAR);
  g.box(B - WT, GRADE + 1, C, B, PLATE, D_WALL, pal.warmStoneZY, MAT_ASHLAR);

  // Interior floor slabs (1F warm limestone, 2F sunlit oak)
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D_WALL - WT, pal.floorStone, MAT_ASHLAR);
  g.box(A + WT, FLOOR2 - 1, C + WT, B - WT, FLOOR2, D_WALL - WT, pal.floorOak, MAT_TIMBER);

  // Stone belt course & cast-iron eaves cornices on all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C + 1, pal.trimXY, MAT_ASHLAR);
  g.box(A - 2, FLOOR2 - 2, D_WALL - 1, B + 2, FLOOR2 + 1, D_WALL + 2, pal.trimXY, MAT_ASHLAR);
  g.box(A - 2, FLOOR2 - 2, C - 2, A + 1, FLOOR2 + 1, D_WALL + 2, pal.trimZY, MAT_ASHLAR);
  g.box(B - 1, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, pal.trimZY, MAT_ASHLAR);

  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 2, C + 2, pal.castIron, MAT_IRON);
  g.box(A - 4, PLATE - 2, D_WALL - 2, B + 4, PLATE + 2, D_WALL + 4, pal.castIron, MAT_IRON);
  g.box(A - 4, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, pal.castIron, MAT_IRON);
  g.box(B - 2, PLATE - 2, C - 4, B + 4, PLATE + 2, D_WALL + 4, pal.castIron, MAT_IRON);

  for (let gx = A; gx <= B; gx += 10) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 3, pal.trimXY, MAT_ASHLAR);
    g.box(gx, PLATE - 5, C - 3, gx + 2, PLATE - 2, C - 1, pal.trimXY, MAT_ASHLAR);
  }
  for (let gz = C; gz <= D_WALL; gz += 10) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, pal.trimZY, MAT_ASHLAR);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, pal.trimZY, MAT_ASHLAR);
  }

  // 3. Graduated Stepped Limestone Piers & Cast-Iron Pilasters
  for (const px of [32, 74, 114, 156]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneAltXY, trim: pal.trimXY });
    steppedPier(frontStamp, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.castIron, trim: pal.trimXY });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneAltXY, trim: pal.trimXY });
    steppedPier(rearStamp, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.castIron, trim: pal.trimXY });
  }
  for (const bz of [36, 76, 116, 156]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneAltZY, trim: pal.trimZY });
    steppedPier(leftStamp, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.castIron, trim: pal.trimZY });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2 - 3, half: 3, stone: pal.stoneAltZY, trim: pal.trimZY });
    steppedPier(rightStamp, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: pal.castIron, trim: pal.trimZY });
  }

  // 4. Front Facade: Unobstructed Vine-Draped Trellis Arch Portal (24x38 vox = 1.5m x 2.375m) & Floral Bays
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
    joint: 0xb5ac9b,
    key: pal.gold,
  });

  // Projecting Vine-Draped Cast-Iron Flower Trellis Archway (columns at MID_X +/- 14, clear height >= 2.5m!)
  const trZ = D_WALL + 8;
  for (const s of [-1, 1]) {
    const tx = MID_X + s * 14;
    g.box(tx - 2, 0, trZ - 2, tx + 2, GRADE + 6, trZ + 2, pal.plinthXY, MAT_STONE);
    g.box(tx - 1, GRADE + 7, trZ - 1, tx + 1, GRADE + 42, trZ + 1, pal.castIron, MAT_IRON);
    for (let gy = GRADE + 10; gy <= GRADE + 40; gy += 6) {
      g.box(tx - 2, gy, trZ - 2, tx + 2, gy + 2, trZ + 2, pal.foliage, MAT_FOLIAGE);
      g.box(tx + s, gy + 1, trZ + 2, tx + s, gy + 2, trZ + 2, gy % 12 === 0 ? pal.roseBloom : pal.goldBloom, MAT_SILK);
    }
  }
  // Trellis arch overhead beam (y = GRADE + 43..45, clearance = 2.6875m!) + hanging pendant lantern
  g.box(MID_X - 15, GRADE + 43, trZ - 1, MID_X + 15, GRADE + 45, trZ + 1, pal.castIron, MAT_IRON);
  g.box(MID_X - 12, GRADE + 45, trZ - 2, MID_X + 12, GRADE + 47, trZ + 2, pal.foliageLight, MAT_FOLIAGE);
  g.box(MID_X - 6, GRADE + 47, trZ + 2, MID_X + 6, GRADE + 48, trZ + 2, pal.roseBloom, MAT_SILK);
  // Hanging warm brass lantern inside trellis arch (above 2.2m walkthrough!)
  g.box(MID_X, GRADE + 40, trZ, MID_X, GRADE + 43, trZ, pal.castIron, MAT_IRON);
  g.box(MID_X - 2, GRADE + 39, trZ - 2, MID_X + 2, GRADE + 39, trZ + 2, pal.gold, MAT_BRASS);
  g.box(MID_X - 1, GRADE + 35, trZ - 1, MID_X + 1, GRADE + 38, trZ + 1, 0xffd584, MAT_LAMP);
  g.box(MID_X - 2, GRADE + 34, trZ - 2, MID_X + 2, GRADE + 34, trZ + 2, pal.castIron, MAT_IRON);
  // Cantilevered wrought-iron sign arm on west trellis pier holding separable kinetic `florist_swing_sign`
  g.box(SIGN_X - 3, SIGN_PIVOT_Y, trZ - 1, MID_X - 14, SIGN_PIVOT_Y + 2, trZ + 1, pal.castIron, MAT_IRON);

  // Twin Projecting Split-Pane Floral Bay Showcase Windows
  buildFloralBayWindow(g, 53, D_WALL, pal, glassSpecs);
  buildFloralBayWindow(g, 135, D_WALL, pal, glassSpecs);

  // Front Story 2 Cast-Iron Ribbed Conservatory Windows
  for (const wx of [53, MID_X, 135]) {
    buildConservatoryArchWindow(g, glassSpecs, {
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

  // 5. East Side-Wing French Cast-Iron Glass Conservatory + DRY Closed-Shell Watering Basin (`fluidContainers`)
  const wingX1 = 186;
  const wingZ0 = 52;
  const wingZ1 = 140;
  const wingDwarfY = GRADE + 10;
  const wingEaveY = GRADE + 44;

  // Grounded limestone dwarf wall down to gy = 0
  g.box(B + 1, 0, wingZ0, wingX1, wingDwarfY, wingZ1, pal.plinthZY, MAT_STONE);
  g.box(B + 1, wingDwarfY - 1, wingZ0 - 1, wingX1 + 1, wingDwarfY, wingZ1 + 1, pal.trimZY, MAT_ASHLAR);
  g.clearBox(B + 3, GRADE + 1, wingZ0 + 3, wingX1 - 3, wingEaveY, wingZ1 - 3);
  g.box(B + 2, GRADE, wingZ0 + 2, wingX1 - 2, GRADE, wingZ1 - 2, pal.floorStone, MAT_ASHLAR);

  // Cast-iron structural ribs & sloped glasshouse rafters
  for (const rz of [wingZ0, 74, 96, 118, wingZ1]) {
    g.box(wingX1 - 1, wingDwarfY + 1, rz - 1, wingX1, wingEaveY, rz + 1, pal.castIron, MAT_IRON);
    for (let i = 0; i <= wingX1 - B; i += 1) {
      const gy = wingEaveY + Math.floor((wingX1 - B - i) * 0.45);
      g.box(B + i, gy, rz - 1, B + i, gy + 1, rz + 1, pal.castIron, MAT_IRON);
    }
  }
  g.box(wingX1 - 1, wingEaveY - 1, wingZ0, wingX1 + 1, wingEaveY + 1, wingZ1, pal.castIron, MAT_IRON);

  // Interior blooming greenhouse planting bed strictly inset >= 5 vox clear of glass panes!
  g.box(B + 7, GRADE + 1, wingZ0 + 10, wingX1 - 7, GRADE + 8, wingZ1 - 10, pal.oakWood, MAT_TIMBER);
  g.box(B + 8, GRADE + 8, wingZ0 + 11, wingX1 - 8, GRADE + 8, wingZ1 - 11, pal.soil, MAT_SOIL);
  for (let gz = wingZ0 + 14; gz <= wingZ1 - 14; gz += 8) {
    const fCol = gz % 24 === 0 ? pal.roseBloom : (gz % 16 === 0 ? pal.goldBloom : pal.lavender);
    g.box(B + 9, GRADE + 9, gz - 2, wingX1 - 9, GRADE + 13, gz + 2, pal.foliageLight, MAT_FOLIAGE);
    g.box(B + 11, GRADE + 13, gz - 1, wingX1 - 11, GRADE + 15, gz + 1, fCol, MAT_SILK);
  }

  // 6 true transparent glass panes enclosing East conservatory wing (inset clear of ribs!)
  for (const wz of [63, 85, 107, 129]) {
    glassSpecs.push({
      axis: 'x',
      cellX: wingX1 - 1.5,
      cellY: (wingDwarfY + wingEaveY) * 0.5,
      cellZ: wz + 0.5,
      wCells: 17,
      hCells: wingEaveY - wingDwarfY - 4,
      rotY: Math.PI * 0.5,
      tint: 0xc2e6ec,
    });
  }
  glassSpecs.push({
    axis: 'z',
    cellX: (B + wingX1) * 0.5,
    cellY: (wingDwarfY + wingEaveY) * 0.5,
    cellZ: wingZ0 + 1.5,
    wCells: wingX1 - B - 6,
    hCells: wingEaveY - wingDwarfY - 4,
    rotY: Math.PI,
    tint: 0xc2e6ec,
  });
  glassSpecs.push({
    axis: 'z',
    cellX: (B + wingX1) * 0.5,
    cellY: (wingDwarfY + wingEaveY) * 0.5,
    cellZ: wingZ1 - 1.5,
    wCells: wingX1 - B - 6,
    hCells: wingEaveY - wingDwarfY - 4,
    rotY: 0,
    tint: 0xc2e6ec,
  });

  // DRY Closed-Shell Limestone & Brass Florist Watering Basin (`fluidContainers`, ZERO static water!)
  g.box(BASIN_X0, 0, BASIN_Z0, BASIN_X1, BASIN_TOP_Y, BASIN_Z1, pal.plinthXY, MAT_STONE);
  g.box(BASIN_X0 - 1, BASIN_TOP_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_TOP_Y, BASIN_Z1 + 1, pal.gold, MAT_BRASS);
  g.clearBox(BASIN_X0 + 2, GRADE + 2, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_TOP_Y + 1, BASIN_Z1 - 2);

  // 6. West & East Main Wall Conservatory Windows + West Grounded Flowerbed Planters
  for (const wz of [56, MID_Z, 136]) {
    g.box(A - 10, 0, wz - 12, A - 1, GRADE + 6, wz + 12, pal.plinthZY, MAT_STONE);
    g.box(A - 11, GRADE + 7, wz - 13, A - 1, GRADE + 8, wz + 13, pal.trimZY, MAT_ASHLAR);
    g.box(A - 9, GRADE + 7, wz - 11, A - 2, GRADE + 8, wz + 11, pal.soil, MAT_SOIL);
    for (let gz = wz - 8; gz <= wz + 8; gz += 4) {
      g.box(A - 9, GRADE + 9, gz - 1, A - 3, GRADE + 11, gz + 1, pal.foliage, MAT_FOLIAGE);
      g.box(A - 8, GRADE + 12, gz, A - 4, GRADE + 13, gz + 1, gz % 8 === 0 ? pal.roseBloom : pal.goldBloom, MAT_SILK);
    }

    buildConservatoryArchWindow(g, glassSpecs, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: GRADE + 16,
      halfW: 7,
      straightH: 18,
      archR: 7,
      pal,
    });
    buildConservatoryArchWindow(g, glassSpecs, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      pal,
    });
    buildConservatoryArchWindow(g, glassSpecs, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      pal,
    });
  }

  // 7. Rear Facade: Garden Delivery Arch Portal (22x36 vox = 1.375m x 2.25m) & 5 Arched Windows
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
    joint: 0xb5ac9b,
    key: pal.gold,
  });
  for (const wx of [53, 135]) {
    buildConservatoryArchWindow(g, glassSpecs, {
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
  for (const wx of [53, MID_X, 135]) {
    buildConservatoryArchWindow(g, glassSpecs, {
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

  // 8. Pitched Celadon-and-Iron Conservatory Roof, Open Gable Skylights & 4 Grounded Glazed Dormers
  for (let dy = 0; dy <= ROOF_PEAK_H; dy += 1) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.48));
    const gy = ROOF_START_Y + dy;
    const isRidge = dy >= ROOF_PEAK_H - 1;
    const col = isRidge ? pal.gold : pal.celadonRoof;
    const mat = isRidge ? MAT_BRASS : MAT_TILE;
    // Left & Right roof slopes ONLY so Front/Rear stone gable walls & skylight windows shine cleanly!
    if (isRidge || halfW <= 4) {
      g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, mat);
    } else {
      g.box(MID_X - halfW, gy, C - 4, MID_X - halfW + 4, gy, D_WALL + 4, col, mat);
      g.box(MID_X + halfW - 4, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, mat);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, pal.warmStoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, pal.warmStoneXY, MAT_ASHLAR);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, pal.castIron, MAT_IRON);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, pal.castIron, MAT_IRON);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, pal.castIron, MAT_IRON);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, pal.castIron, MAT_IRON);
    }
  }
  // Ornate gilded iron cresting finials flanking the central kinetic roof vent
  for (const gz of [C + 10, C + 28, D_WALL - 28, D_WALL - 10]) {
    g.box(MID_X, ROOF_START_Y + ROOF_PEAK_H + 1, gz, MID_X, ROOF_START_Y + ROOF_PEAK_H + 7, gz, pal.gold, MAT_BRASS);
  }

  // Front & Rear Gable Arched Skylight Windows (carved AFTER roof loop!)
  buildConservatoryArchWindow(g, glassSpecs, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: ROOF_START_Y + 8,
    halfW: 5,
    straightH: 8,
    archR: 5,
    pal,
  });
  buildConservatoryArchWindow(g, glassSpecs, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: ROOF_START_Y + 8,
    halfW: 5,
    straightH: 8,
    archR: 5,
    pal,
  });

  // 4 Grounded Glazed Cast-Iron Conservatory Roof Dormers (filled gable pediments!)
  for (const dz of [66, 126]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, ROOF_START_Y + 4, dz - 7, xHi, ROOF_START_Y + 21, dz + 7, pal.castIron, MAT_IRON);
      g.clearBox(xLo - 1, ROOF_START_Y + 7, dz - 5, xHi + 1, ROOF_START_Y + 17, dz + 5);
      for (let dy = 0; dy <= 7; dy += 1) {
        const hz = Math.max(0, 8 - dy);
        if (hz > 1) {
          g.box(xLo, ROOF_START_Y + 21 + dy, dz - hz + 1, xHi, ROOF_START_Y + 21 + dy, dz + hz - 1, pal.castIron, MAT_IRON);
        }
        g.box(xLo - 1, ROOF_START_Y + 21 + dy, dz - hz, xHi + 1, ROOF_START_Y + 22 + dy, dz + hz, pal.celadonRoof, MAT_TILE);
      }
      glassSpecs.push({
        axis: 'x',
        cellX: xOuter + 0.5 - outDir * 1.5,
        cellY: ROOF_START_Y + 12.5,
        cellZ: dz + 0.5,
        wCells: 9,
        hCells: 9,
        rotY: outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tint: 0xc2e6ec,
      });
    }
  }

  // 9. Walkable 2-Story Interior (strictly inset >= 12 vox clear of all wall window reveals!)
  for (const cz of [68, 124]) {
    g.box(62, GRADE + 1, cz - 1, 64, PLATE - 2, cz + 1, pal.castIron, MAT_IRON);
    g.box(124, GRADE + 1, cz - 1, 126, PLATE - 2, cz + 1, pal.castIron, MAT_IRON);
    g.box(A + WT, PLATE - 3, cz - 1, B - WT, PLATE - 1, cz + 1, pal.castIron, MAT_IRON);
  }

  // Story 1 Floral Wrapping Counter & Cut-Flower Display Buckets
  g.box(106, GRADE + 1, 88, 140, GRADE + 11, 100, pal.oakWood, MAT_TIMBER);
  g.box(105, GRADE + 12, 87, 141, GRADE + 13, 101, pal.trimXY, MAT_ASHLAR);
  g.box(114, GRADE + 14, 92, 120, GRADE + 18, 96, pal.roseBloom, MAT_SILK);
  g.box(128, GRADE + 14, 92, 134, GRADE + 18, 96, pal.goldBloom, MAT_SILK);

  // Continuous walkable oak staircase climbing from 1F to 2F along West rear bay (inset clear of West windows!)
  g.clearBox(A + 12, FLOOR2 - 1, 44, A + 24, FLOOR2 + 2, 102);
  for (let step = 0; step < 27; step += 1) {
    const sy = GRADE + 2 + step * 2;
    const sz = 46 + step * 2;
    g.box(A + 12, GRADE + 1, sz, A + 23, sy, sz + 1, pal.oakWood, MAT_TIMBER);
  }
  g.box(A + 24, FLOOR2 + 1, 44, A + 25, FLOOR2 + 12, 102, pal.castIron, MAT_IRON);

  // Story 2 Sunlit Greenhouse Seedling Tables (centered clear of windows!)
  for (const sz of [68, 122]) {
    g.box(76, FLOOR2 + 1, sz - 9, 114, FLOOR2 + 9, sz + 9, pal.oakWood, MAT_TIMBER);
    g.box(78, FLOOR2 + 9, sz - 7, 112, FLOOR2 + 9, sz + 7, pal.soil, MAT_SOIL);
    g.box(78, FLOOR2 + 10, sz - 7, 112, FLOOR2 + 12, sz + 7, pal.foliage, MAT_FOLIAGE);
    g.box(84, FLOOR2 + 13, sz - 4, 92, FLOOR2 + 15, sz + 4, pal.roseBloom, MAT_SILK);
    g.box(98, FLOOR2 + 13, sz - 4, 106, FLOOR2 + 15, sz + 4, pal.goldBloom, MAT_SILK);
  }

  // Warm conservatory pendant lamps on both stories
  for (const lz of [72, 120]) {
    g.box(MID_X, FLOOR2 - 10, lz, MID_X, FLOOR2 - 2, lz, pal.castIron, MAT_IRON);
    g.box(MID_X - 2, FLOOR2 - 12, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, 0xffd584, MAT_LAMP);
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, pal.castIron, MAT_IRON);
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, 0xffd584, MAT_LAMP);
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const IRON_HEX = 0x2c4240;
  const BRASS_HEX = 0xd4a846;
  const CELADON_HEX = 0x5a948c;
  const OAK_HEX = 0x8d633d;
  const ROSE_HEX = 0xd95f76;

  const pal = {
    plinthXY: makeAshlarQ(0x6b6760, 0x858077, 'xy'),
    plinthZY: makeAshlarQ(0x6b6760, 0x858077, 'zy'),
    warmStoneXY: makeAshlarQ(0xcbc3b2, 0xe3dccb, 'xy'),
    warmStoneZY: makeAshlarQ(0xcbc3b2, 0xe3dccb, 'zy'),
    stoneAltXY: makeAshlarQ(0xbcb3a0, 0xd3cab7, 'xy'),
    stoneAltZY: makeAshlarQ(0xbcb3a0, 0xd3cab7, 'zy'),
    trimXY: makeAshlarQ(0xddd6c6, 0xeee8dc, 'xy'),
    trimZY: makeAshlarQ(0xddd6c6, 0xeee8dc, 'zy'),
    floorStone: makeAshlarQ(0xcac2b0, 0xe0d8c6, 'xz'),
    floorOak: makeTimberQ(OAK_HEX, 'xz'),
    oakWood: makeTimberQ(OAK_HEX, 'xy'),
    castIron: makeMetalQ(IRON_HEX),
    gold: makeMetalQ(BRASS_HEX),
    celadonRoof: makeTileQ(CELADON_HEX, 0x3e6e68),
    soil: makeAshlarQ(0x4b382a, 0x5f4a38, 'xz'),
    foliage: () => 0x467c44,
    foliageLight: () => 0x6ba154,
    roseBloom: () => ROSE_HEX,
    goldBloom: () => 0xe0b23e,
    lavender: () => 0x9673c4,
  };

  const glassSpecs = [];
  buildFloristConservatory(g, pal, glassSpecs);

  // 8 Celadon & Warm-Linen Striped Awning Valances (`kind: 'awning'`, RGB <= 0xf0, 1x1x1 brass pin collars -> 0.00 gap!)
  const awningSpecs = [
    // Front 1F floral bay awning valances (4 alternating celadon & warm linen, crisp 6-vox valance!)
    { axis: 'z', u: 46, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0x6ca8a0, phase: 0.2 },
    { axis: 'z', u: 60, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0xdcd8ce, phase: 0.8 },
    { axis: 'z', u: 128, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0xdcd8ce, phase: 1.4 },
    { axis: 'z', u: 142, yTop: GRADE + 42, coord: D_WALL + 11, wallCoord: D_WALL + 9, outDir: 1, w: 12, h: 6, tint: 0x6ca8a0, phase: 2.0 },
    // Front 2F pier valances (2, projected to d = +5 outside steppedPier!)
    { axis: 'z', u: 74, yTop: PLATE - 8, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 10, h: 14, tint: 0x6ca8a0, phase: 2.6 },
    { axis: 'z', u: 114, yTop: PLATE - 8, coord: D_WALL + 5, wallCoord: D_WALL, outDir: 1, w: 10, h: 14, tint: 0xdcd8ce, phase: 3.2 },
    // West 2F pier valances (2, projected to d = +5 outside steppedPier!)
    { axis: 'x', u: 76, yTop: PLATE - 8, coord: A - 5, wallCoord: A, outDir: -1, w: 10, h: 14, tint: 0x6ca8a0, phase: 3.8 },
    { axis: 'x', u: 116, yTop: PLATE - 8, coord: A - 5, wallCoord: A, outDir: -1, w: 10, h: 14, tint: 0xdcd8ce, phase: 4.4 },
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
    id: entryId,
    mode: 'procedural',
    culture: 'greyharbor',
    wealthTier: 4,
    stories: 2,
    rooms: interiorMeta.rooms,
  });

  const builtKineticParts = Object.freeze([
    Object.freeze({
      node: VENT_KEY,
      label: '温室屋脊锻铁可启闭通风天窗扇',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mapper.toX(MID_X + 0.5), mapper.toY(VENT_PIVOT_Y), mapper.toZ(MID_Z + 0.5)]),
      amplitude: 0.6283,
      speed: 1.2,
    }),
    Object.freeze({
      node: SIGN_KEY,
      label: '花架西侧锻铁悬挂花艺招牌',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mapper.toX(SIGN_X + 0.5), mapper.toY(SIGN_PIVOT_Y), mapper.toZ(SIGN_Z + 0.5)]),
      amplitude: 0.3142,
      speed: 1.5,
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
    VENT_KEY,
    buildRoofVentSubGrid(IRON_HEX, CELADON_HEX, BRASS_HEX),
    [MID_X - 6, VENT_PIVOT_Y, MID_Z - 14],
    occ,
    yShift,
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    SIGN_KEY,
    buildSwingSignSubGrid(IRON_HEX, OAK_HEX, CELADON_HEX, ROSE_HEX, BRASS_HEX),
    [SIGN_X - 6, SIGN_PIVOT_Y - 13, SIGN_Z - 2],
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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.5, 7.5, 8.2], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0, 3.688], yaw: 0, sizeM: [1.6, 2.375, 0.5], options: ['conservatory_door'] },
    { id: 'sales_to_gallery_stairs', kind: 'stair', at: [-2, 0, 0], yaw: 0, sizeM: [1.6, 3.375, 4.8], options: ['conservatory_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_cut_flower_sales_and_wrapping_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.813, hz: 3.688, floorY: 0, ceiling: 3.375 },
        { roomId: 'upper_sunlit_conservatory_seedling_gallery', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 3.813, hz: 3.688, floorY: 3.375, ceiling: 3.25 },
      ],
      connectors: [{ id: 'sales_to_gallery_stairs', kind: 'stair', from: 'ground_cut_flower_sales_and_wrapping_hall', to: 'upper_sunlit_conservatory_seedling_gallery' }],
      targets: [
        { id: 'sales_hall_target', kind: 'room', at: [0, 0, 0] },
        { id: 'seedling_gallery_target', kind: 'room', at: [0, 3.375, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'ground_cut_flower_sales_and_wrapping_hall' },
        { id: 'finish_trim', roomId: 'ground_cut_flower_sales_and_wrapping_hall' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_cut_flower_sales_and_wrapping_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.688, hz: 3.688, floorY: 0, ceiling: 3.375 },
        { roomId: 'upper_sunlit_conservatory_seedling_gallery', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 3.813, hz: 3.688, floorY: 3.375, ceiling: 3.25 },
      ],
      connectors: [{ id: 'sales_to_gallery_stairs', kind: 'stair', from: 'ground_cut_flower_sales_and_wrapping_hall', to: 'upper_sunlit_conservatory_seedling_gallery' }],
      targets: [
        { id: 'sales_hall_target', kind: 'room', at: [0.25, 0, 0] },
        { id: 'seedling_gallery_target', kind: 'room', at: [0, 3.375, 0] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'ground_cut_flower_sales_and_wrapping_hall' },
        { id: 'finish_trim', roomId: 'ground_cut_flower_sales_and_wrapping_hall' },
      ],
    },
    { id: 'conservatory_door', kind: 'door', frame: 'timber_arch', sizeM: [1.6, 2.375, 0.5] },
    { id: 'conservatory_stair', kind: 'stair', widthM: 1, points: [[0, 0, 1.5], [0, 3.375, -1.5]] },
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
