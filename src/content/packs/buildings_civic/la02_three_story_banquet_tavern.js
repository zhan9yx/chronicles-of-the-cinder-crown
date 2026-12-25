/**
 * @file src/content/packs/buildings_civic/la02_three_story_banquet_tavern.js
 * Batch L2-Arch #6 Flagship Single-Gold-Version Deep-Polish (`0.0625m`):
 * `c1_civic_three_story_banquet_grand_tavern` - 三层宴会大酒馆
 * (Three-Story Banquet Grand Tavern).
 *
 * Architecture & Engineering Guarantees:
 *  1. Unified 0.0625m (1/16m) masonry & half-timber lattice with orthogonal face-tangent
 *     `paint()` (`xy` / `zy` / `xz`) and `ArchitecturalRelief` (`wallFrame`, `steppedPier`,
 *     `archRing`) wrapped with explicit semantic materials (0 `matte_voxel`).
 *  2. Deep street-facing storytelling: recessed arched banquet portal (`2.56m x 2.75m` clear),
 *     striped crimson-and-gold window awnings (`>= 2.50m` headroom), wrought-iron goblet
 *     tavern signboard, feast menu board, louvered shutters, herb flower boxes, diagonal
 *     half-timber bracing, 2-vox luminous amber windows behind 2-vox mullions, pitched gable
 *     slate dormers, corner iron downspouts, side-alley ale casks & firewood, and rear
 *     kitchen porch + cellar bulkhead + twin terracotta chimney pots.
 *  3. Continuous 3-story walkable oak staircases (1F -> 2F -> 3F), flush ground seating
 *     (`minY === 0`, `groundOffsetY === 0`), preserved 6 interaction sockets / `atomicSpec.ports`
 *     (clean 3-key whitelist), plus frozen pure-data `frontageSpec` exported across all 5 sites.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_three_story_banquet_grand_tavern';

const VS = 0.0625; // 62.5mm (1/16m) single gold version architectural relief lattice
const GRID_W = 288; // 18.00m grid width
const GRID_H = 256; // 16.00m grid height
const GRID_D = 248; // 15.50m grid depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 56; // 2F Banquet Gallery slab top = 3.50m
const FLOOR3 = 112; // 3F Guest Quarters & VIP Overlook slab top = 7.00m
const PLATE = 164; // 3F wall plate / crown roof eave = 10.25m

// Main three-story load-bearing footprint (13.00m x 9.50m)
const A = 40; // West wall outer face
const B = 248; // East wall outer face
const C = 44; // North rear wall outer face
const D = 196; // South front wall outer face
const MID_X = Math.floor((A + B) / 2); // 144

// Main South Grand Banquet Portal (`2.5625m` wide x `2.75m` tall)
const DOOR_HALF_W = 20;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 41 cells = 2.5625m
const DOOR_H = 44; // 44 cells = 2.75m

// Rear stepped brick chimney (North-Center, continuous hollow flue from hearth to sky)
const CHIM_X0 = 128;
const CHIM_X1 = 160;
const CHIM_Z0 = 26;
const CHIM_TOP = 234;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.875,
  depthM: 12.25,
  storeyHeightsM: Object.freeze([3.5, 3.5, 3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: toLocalZ(D),
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.0,
      flushFace: false,
      cornerType: 'gallery_portico_streetfront',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: toLocalZ(C),
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.0,
      flushFace: false,
      cornerType: 'kitchen_chimney_courtyard',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: toLocalX(A),
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.5,
      flushFace: false,
      cornerType: 'wrap_gallery_return',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: toLocalX(B),
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.5,
      flushFace: false,
      cornerType: 'wrap_gallery_return',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_banquet_portal',
      portId: 'main_banquet_portal',
      role: 'primary_tavern_portal',
      at: Object.freeze([toLocalX(MID_X), 0.0, toLocalZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_tavern_rear_kitchen_door',
      portId: null,
      role: 'rear_service_delivery',
      at: Object.freeze([toLocalX(94), 0.0, toLocalZ(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
      thresholdY: 0.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_banquet_tavern_main',
      minX: toLocalX(A - 8),
      maxX: toLocalX(B + 8),
      minZ: toLocalZ(C - 8),
      maxZ: toLocalZ(D + 20),
      baseY: 0.0,
      topY: 0.125,
      profile: 'stepped_limestone_tavern_apron',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ground_tavern_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.625, 3.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_half_timber_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.5, 10.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'crown_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([10.25, 13.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_tavern_fascia_signboard',
      kind: 'sign_bracket',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 - 10), toLocalZ(D + 22)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_tavern_hanging_goblet_sign',
      kind: 'sign_bracket',
      at: Object.freeze([toLocalX(MID_X + 44), toLocalY(44), toLocalZ(D + 16)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_tavern_portico_lantern_west',
      kind: 'lantern',
      at: Object.freeze([toLocalX(MID_X - 32), toLocalY(FLOOR2 - 12), toLocalZ(D + 22)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_tavern_portico_lantern_east',
      kind: 'lantern',
      at: Object.freeze([toLocalX(MID_X + 32), toLocalY(FLOOR2 - 12), toLocalZ(D + 22)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_tavern_kitchen_rear_lantern',
      kind: 'lantern',
      at: Object.freeze([toLocalX(114), toLocalY(34), toLocalZ(C - 6)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 1.875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '三层宴会大酒馆',
  nameZh: '三层宴会大酒馆',
  nameEn: 'Three-Story Banquet Grand Tavern',
  shortName: 'three_story_banquet_tavern',
  category: 'complex',
  polityId: 'kingdom_morningstar',
  buildingRole: 'banquet_grand_tavern',
  massingTopology: 'three_story_wrap_gallery_tavern',
  lore: '三层石基半木宴会大酒馆：一层灰岩拱门迎宾大酒堂配暖火壁炉、红金彩棚与铁艺酒杯悬牌，二层环廊雅宴厅与三层观景客房由双跑实木楼梯贯通，外挑朱漆环廊、坡顶老虎窗与入夜暖窗灯火映照王都长街。',
  stories: 3,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  plan: Object.freeze([A, B, C, D]),
  frontageSpec,
  tags: Object.freeze([
    'tavern',
    'banquet',
    'civic',
    'three_story',
    'night_glow',
    'p3b_rework',
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - 4 - GRADE) * VS).toFixed(4),
    +((FLOOR3 - 4 - FLOOR2) * VS).toFixed(4),
    +((PLATE - FLOOR3) * VS).toFixed(4),
  ]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'banquet_ground_hall',
      name: '一楼迎宾大酒堂',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 6),
        maxX: toLocalX(B - 6),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 6),
        maxZ: toLocalZ(D - 6),
      }),
      features: Object.freeze([
        '石拱正门廊与橡木宴会大桌',
        '北侧暖炉烤膛与贯穿屋顶空心砖砌烟道',
        '西侧实木阶梯直上二楼环廊雅宴厅',
      ]),
    }),
    Object.freeze({
      id: 'banquet_second_gallery',
      name: '二楼环廊雅宴厅',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 6),
        maxX: toLocalX(B - 6),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3),
        minZ: toLocalZ(C + 6),
        maxZ: toLocalZ(D - 6),
      }),
      features: Object.freeze([
        '中央红绸长宴席与南向环廊观景门',
        '东侧实木阶梯直上三楼观景客房层',
      ]),
    }),
    Object.freeze({
      id: 'banquet_third_guest_suites',
      name: '三楼观景客房主厅',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 6),
        maxX: toLocalX(B - 6),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 6),
        maxZ: toLocalZ(D - 6),
      }),
      features: Object.freeze([
        '西侧四柱雅间软榻与中央观景雅座',
        '南向三层环廊露台俯瞰街区',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'morningstar',
  wealthTier: 4,
  theme: 'civic_three_story_banquet_grand_tavern',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_banquet_portal',
      kind: 'door_entry',
      label: '酒馆正门拱廊',
      approachLocal: makePose(MID_X, GRADE, D + 18, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 14, 0),
    }),
    Object.freeze({
      id: 'sock_tavern_hearth_kitchen',
      kind: 'workstation',
      label: '酒馆后厨炙烤壁炉',
      approachLocal: makePose(MID_X, GRADE, C + 28, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 12, C + 12, Math.PI),
      exitLocal: makePose(MID_X, GRADE, C + 32, 0),
    }),
    Object.freeze({
      id: 'sock_upper_guest_bed',
      kind: 'bed_rest',
      label: '三楼雅间客房软榻',
      approachLocal: makePose(A + 48, FLOOR3, C + 42, -Math.PI * 0.5),
      contactLocal: makePose(A + 26, FLOOR3 + 10, C + 42, -Math.PI * 0.5),
      exitLocal: makePose(A + 50, FLOOR3, C + 42, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_portico_banquet_lanterns',
      kind: 'hearth_light',
      label: '门廊与环廊灯火',
      approachLocal: makePose(MID_X + 32, GRADE, D + 26, Math.PI),
      contactLocal: makePose(MID_X + 32, GRADE + 16, D + 20, Math.PI),
      exitLocal: makePose(MID_X + 32, GRADE, D + 30, 0),
    }),
    Object.freeze({
      id: 'sock_banquet_tavern_signboard',
      kind: 'text_lectern',
      label: '金漆宴会酒馆招牌与告示',
      approachLocal: makePose(MID_X, GRADE, D + 28, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 20, D + 22, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D + 32, 0),
    }),
    Object.freeze({
      id: 'sock_banquet_guest_ledger',
      kind: 'clue_desk',
      label: '酒馆吧台宾客登记名册',
      approachLocal: makePose(B - 48, GRADE, C + 48, Math.PI * 0.5),
      contactLocal: makePose(B - 38, GRADE + 18, C + 48, Math.PI * 0.5),
      exitLocal: makePose(B - 52, GRADE, C + 48, -Math.PI * 0.5),
    }),
    // Preserved canonical v1 sockets
    Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.8438 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9438 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.8438 }), yaw: 3.1416 }) }),
    Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.7344, y: 0, z: -0.9063 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.7344, y: 0, z: -1.6563 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.7344, y: 0, z: -0.9063 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: 0.3937 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: -0.3563 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: 0.3937 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: -1.1188 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: -1.8188 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5468, y: 0, z: -1.1188 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0938, y: 1.4, z: -0.1938 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0938, y: 1.4, z: -0.8438 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0938, y: 1.4, z: -0.1938 }), yaw: 3.1416 }) }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_banquet_portal',
      kind: 'door',
      socket: 'sock_main_banquet_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'tavern_hearth_kitchen',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_tavern_hearth_kitchen',
      at: Object.freeze([toLocalX(MID_X), toLocalY(12), toLocalZ(C + 10)]),
    }),
    Object.freeze({
      id: 'upper_guest_bed',
      kind: 'rest',
      socket: 'sock_upper_guest_bed',
      at: Object.freeze([toLocalX(A + 26), toLocalY(FLOOR3 + 10), toLocalZ(C + 42)]),
    }),
    Object.freeze({
      id: 'portico_banquet_lanterns',
      kind: 'light',
      socket: 'sock_portico_banquet_lanterns',
      at: Object.freeze([toLocalX(MID_X + 32), toLocalY(FLOOR2 - 12), toLocalZ(D + 22)]),
    }),
    Object.freeze({
      id: 'banquet_tavern_signboard',
      kind: 'text',
      socket: 'sock_banquet_tavern_signboard',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 - 10), toLocalZ(D + 22)]),
    }),
    Object.freeze({
      id: 'banquet_guest_ledger',
      kind: 'clue',
      socket: 'sock_banquet_guest_ledger',
      at: Object.freeze([toLocalX(B - 38), toLocalY(18), toLocalZ(C + 48)]),
    }),
    // Preserved canonical v1 atomic ports
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.9438]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-2.7344, 0, -1.6563]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.5468, 0, -0.3563]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.5468, 0, -1.8188]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([-1.0938, 1.4, -0.8438]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: spec.nameZh,
  nameEn: spec.nameEn,
  voxelSizeMeters: VS,
  stories: 3,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  frontageSpec,
});

// Static window and banner metadata computed from grid geometry (21 windows)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (flanking grand portico)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: GRADE + 14, halfU: 10, h: 24, arched: true, shutters: false, flowerBox: false }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: GRADE + 14, halfU: 10, h: 24, arched: true, shutters: false, flowerBox: false }),
  // 2F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: FLOOR2 + 14, halfU: 10, h: 24, arched: true, shutters: true, flowerBox: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: FLOOR2 + 14, halfU: 10, h: 24, arched: true, shutters: true, flowerBox: true }),
  // 3F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: FLOOR3 + 14, halfU: 10, h: 24, arched: true, shutters: true, flowerBox: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: FLOOR3 + 14, halfU: 10, h: 24, arched: true, shutters: true, flowerBox: true }),
  // 2F & 3F North rear facade (flanking stepped brick chimney)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 44, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 44, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 44, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 44, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: false }),
  // 1F, 2F, 3F West & East side facades (front bay)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: GRADE + 16, halfU: 10, h: 22, arched: false, shutters: false, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: GRADE + 16, halfU: 10, h: 22, arched: false, shutters: false, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: true }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: true }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: true }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false, shutters: true, flowerBox: true }),
  // Additional side bays breaking rear-half side blankness (clear of interior stair flights)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: C + 32, y0: GRADE + 16, halfU: 9, h: 22, arched: true, shutters: false, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: C + 26, y0: FLOOR2 + 14, halfU: 9, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: C + 26, y0: FLOOR2 + 14, halfU: 9, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: C + 26, y0: FLOOR3 + 14, halfU: 9, h: 22, arched: false, shutters: true, flowerBox: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: C + 26, y0: FLOOR3 + 14, halfU: 9, h: 22, arched: false, shutters: true, flowerBox: false }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: A + 28, y: FLOOR3 - 6, z: D + 16, tint: 0xa62626, w: 0.95, h: 2.1, phase: 0.25 }),
  Object.freeze({ x: B - 28, y: FLOOR3 - 6, z: D + 16, tint: 0xa62626, w: 0.95, h: 2.1, phase: 1.55 }),
  Object.freeze({ x: MID_X - 36, y: PLATE - 6, z: D + 14, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 2.6 }),
  Object.freeze({ x: MID_X + 36, y: PLATE - 6, z: D + 14, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 3.7 }),
]);

function stampKneeBrace(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x, y, z, x + 2, y + 2, z + 2, col, mat);
  }
}

function stampDiagonalTimberBrace(g, face, plane, u0, v0, u1, v1, col) {
  const wf = typedWallFrame(g, face, plane, 'timber');
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    wf(u - 1, v - 1, 0, u + 1, v + 1, 1, col, 'timber');
  }
}

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, darkIron, goldTrim) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 8);
    const bx1 = Math.max(cx, cx + attachDirX * 8);
    g.box(bx0, cy + 4, cz - 1, bx1, cy + 6, cz + 1, darkIron, 'iron');
    g.box(cx + attachDirX * 7, cy + 1, cz - 1, cx + attachDirX * 8, cy + 4, cz + 1, darkIron, 'iron');
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 8);
    const bz1 = Math.max(cz, cz + attachDirZ * 8);
    g.box(cx - 1, cy + 4, bz0, cx + 1, cy + 6, bz1, darkIron, 'iron');
    g.box(cx - 1, cy + 1, cz + attachDirZ * 7, cx + 1, cy + 4, cz + attachDirZ * 8, darkIron, 'iron');
  }
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 4, cz + 2, darkIron, 'iron');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy + 1, cz + 2, 0xffca68, 'emissive_lamp');
  g.box(cx - 1, cy - 4, cz - 1, cx + 1, cy - 3, cz + 1, goldTrim, 'brass');
}

function stampHangingChandelier(g, cx, ceilY, cz, darkIron, goldTrim) {
  g.box(cx - 1, ceilY - 12, cz - 1, cx + 1, ceilY + 2, cz + 1, darkIron, 'iron');
  g.box(cx - 8, ceilY - 14, cz - 2, cx + 8, ceilY - 12, cz + 2, darkIron, 'iron');
  g.box(cx - 2, ceilY - 14, cz - 8, cx + 2, ceilY - 12, cz + 8, darkIron, 'iron');
  g.box(cx - 2, ceilY - 14, cz - 2, cx + 2, ceilY - 12, cz + 2, goldTrim, 'brass');
  for (const [ox, oz] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) {
    g.box(cx + ox - 1, ceilY - 11, cz + oz - 1, cx + ox + 1, ceilY - 8, cz + oz + 1, 0xffd27a, 'emissive_lamp');
  }
}

function stampOakBarrel(g, cx, baseY, cz, oakCol, ironCol) {
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 13, cz + 4, oakCol, 'timber');
  g.box(cx - 5, baseY + 2, cz - 4, cx + 5, baseY + 11, cz + 4, oakCol, 'timber');
  g.box(cx - 4, baseY + 2, cz - 5, cx + 4, baseY + 11, cz + 5, oakCol, 'timber');
  g.box(cx - 5, baseY + 3, cz - 5, cx + 5, baseY + 4, cz + 5, ironCol, 'iron');
  g.box(cx - 5, baseY + 9, cz - 5, cx + 5, baseY + 10, cz + 5, ironCol, 'iron');
}

function stampSupplyCrate(g, x0, y0, z0, x1, y1, z1, plankCol, frameCol, ironCol) {
  g.box(x0, y0, z0, x1, y1, z1, plankCol, 'timber');
  g.box(x0, y0, z0, x1, y0 + 1, z1, frameCol, 'timber');
  g.box(x0, y1 - 1, z0, x1, y1, z1, frameCol, 'timber');
  g.box(x0, y0, z0, x0 + 1, y1, z0 + 1, ironCol, 'iron');
  g.box(x1 - 1, y0, z0, x1, y1, z0 + 1, ironCol, 'iron');
  g.box(x0, y0, z1 - 1, x0 + 1, y1, z1, ironCol, 'iron');
  g.box(x1 - 1, y0, z1 - 1, x1, y1, z1, ironCol, 'iron');
}

function stampCornerDownspout(g, gx, gz, y0, y1, ironCol, brassCol, splashCol) {
  g.box(gx - 2, y0, gz - 2, gx + 2, y0 + 2, gz + 2, splashCol, 'stone');
  g.box(gx, y0 + 3, gz, gx + 1, y1, gz + 1, ironCol, 'iron');
  for (let cy = y0 + 14; cy < y1 - 6; cy += 24) {
    g.box(gx - 1, cy, gz - 1, gx + 2, cy + 1, gz + 2, brassCol, 'brass');
  }
  // Rainwater collector hopper under eaves
  g.box(gx - 2, y1 - 4, gz - 2, gx + 3, y1, gz + 3, ironCol, 'iron');
}

function cutWindowBay(g, w, pal, frameMat, mullionMat, sillMat, archFrame, jointMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h, arched, shutters, flowerBox } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 8);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 8);
  const mullion0 = wallOuter + inward * 2;
  const mullion1 = wallOuter + inward * 3;
  const glow0 = wallOuter + inward * 4;
  const glow1 = wallOuter + inward * 5;
  const trimOut = wallOuter - inward * 2;
  const warmGlow = (x, y) => (y < y0 + Math.floor(h * 0.45) ? 0xffc666 : 0xeaa246);

  if (axis === 'z') {
    const tA = Math.min(trimOut, wallOuter);
    const tB = Math.max(trimOut, wallOuter);
    // 1. Outer stone sill + twin corbels, side jambs & arch/lintel FIRST
    g.box(u0 - 2, y0 - 2, tA, u1 + 2, y0 - 1, tB, sillMat, 'ashlar');
    g.box(u0 - 1, y0 - 4, tA, u0 + 1, y0 - 3, tB, sillMat, 'ashlar');
    g.box(u1 - 1, y0 - 4, tA, u1 + 1, y0 - 3, tB, sillMat, 'ashlar');
    g.box(u0 - 2, y0, tA, u0 - 1, y1, tB, frameMat, 'timber');
    g.box(u1 + 1, y0, tA, u1 + 2, y1, tB, frameMat, 'timber');
    if (arched && archFrame) {
      archRing(archFrame, {
        center: u,
        spring: y1 - halfU + 3,
        radius: halfU,
        thickness: 3,
        depth: 3,
        stone: sillMat,
        joint: jointMat,
        key: pal.goldTrim,
      });
    } else {
      g.box(u0 - 2, y1 + 1, tA, u1 + 2, y1 + 3, tB, frameMat, 'timber');
    }
    // 2. Carve aperture AFTER outer frame (Skill 24 §4.3)
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // 3. 2-vox luminous amber interior pane behind 2-vox dark oak cross-mullions
    const gA = Math.min(glow0, glow1);
    const gB = Math.max(glow0, glow1);
    g.box(u0 + 1, y0 + 1, gA, u1 - 1, y1 - 1, gB, warmGlow, 'emissive_lamp');
    const mA = Math.min(mullion0, mullion1);
    const mB = Math.max(mullion0, mullion1);
    g.box(u, y0, mA, u + 1, y1, mB, mullionMat, 'timber');
    g.box(u0, y0 + Math.floor(h * 0.5), mA, u1, y0 + Math.floor(h * 0.5) + 1, mB, mullionMat, 'timber');

    // Carved louvered shutters flanking 2F/3F windows
    if (shutters) {
      const sz = wallOuter - inward;
      const sz2 = wallOuter - inward * 2;
      const sA = Math.min(sz, sz2);
      const sB = Math.max(sz, sz2);
      for (const [su0, su1] of [[u0 - 8, u0 - 3], [u1 + 3, u1 + 8]]) {
        g.box(su0, y0, sA, su1, y1, sB, pal.shutterCol, 'timber');
        for (let ly = y0 + 3; ly <= y1 - 3; ly += 4) {
          g.box(su0 + 1, ly, sA, su1 - 1, ly, sB, pal.darkOak, 'timber');
        }
      }
    }
    // Timber window flower boxes with herb foliage
    if (flowerBox) {
      const fA = Math.min(wallOuter - inward, wallOuter - inward * 5);
      const fB = Math.max(wallOuter - inward, wallOuter - inward * 5);
      g.box(u0 - 1, y0 - 4, fA, u1 + 1, y0 - 1, fB, pal.darkOak, 'timber');
      g.box(u0, y0, fA, u1, y0 + 2, fB, pal.herbFoliage, 'foliage');
    }
  } else {
    const tA = Math.min(trimOut, wallOuter);
    const tB = Math.max(trimOut, wallOuter);
    g.box(tA, y0 - 2, u0 - 2, tB, y0 - 1, u1 + 2, sillMat, 'ashlar');
    g.box(tA, y0 - 4, u0 - 1, tB, y0 - 3, u0 + 1, sillMat, 'ashlar');
    g.box(tA, y0 - 4, u1 - 1, tB, y0 - 3, u1 + 1, sillMat, 'ashlar');
    g.box(tA, y0, u0 - 2, tB, y1, u0 - 1, frameMat, 'timber');
    g.box(tA, y0, u1 + 1, tB, y1, u1 + 2, frameMat, 'timber');
    if (arched && archFrame) {
      archRing(archFrame, {
        center: u,
        spring: y1 - halfU + 3,
        radius: halfU,
        thickness: 3,
        depth: 3,
        stone: sillMat,
        joint: jointMat,
        key: pal.goldTrim,
      });
    } else {
      g.box(tA, y1 + 1, u0 - 2, tB, y1 + 3, u1 + 2, frameMat, 'timber');
    }
    g.clearBox(d0, y0, u0, d1, y1, u1);
    const gA = Math.min(glow0, glow1);
    const gB = Math.max(glow0, glow1);
    g.box(gA, y0 + 1, u0 + 1, gB, y1 - 1, u1 - 1, warmGlow, 'emissive_lamp');
    const mA = Math.min(mullion0, mullion1);
    const mB = Math.max(mullion0, mullion1);
    g.box(mA, y0, u, mB, y1, u + 1, mullionMat, 'timber');
    g.box(mA, y0 + Math.floor(h * 0.5), u0, mB, y0 + Math.floor(h * 0.5) + 1, u1, mullionMat, 'timber');

    if (shutters) {
      const sA = Math.min(wallOuter - inward, wallOuter - inward * 2);
      const sB = Math.max(wallOuter - inward, wallOuter - inward * 2);
      for (const [su0, su1] of [[u0 - 8, u0 - 3], [u1 + 3, u1 + 8]]) {
        g.box(sA, y0, su0, sB, y1, su1, pal.shutterCol, 'timber');
        for (let ly = y0 + 3; ly <= y1 - 3; ly += 4) {
          g.box(sA, ly, su0 + 1, sB, ly, su1 - 1, pal.darkOak, 'timber');
        }
      }
    }
    if (flowerBox) {
      const fA = Math.min(wallOuter - inward, wallOuter - inward * 5);
      const fB = Math.max(wallOuter - inward, wallOuter - inward * 5);
      g.box(fA, y0 - 4, u0 - 1, fB, y0 - 1, u1 + 1, pal.darkOak, 'timber');
      g.box(fA, y0, u0, fB, y0 + 2, u1, pal.herbFoliage, 'foliage');
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Orthogonal face-tangent surface-craft brushes (Skill 24 §4.3, tuned for <= 325k greedy-meshed verts)
  const plinthXZ = paint('ashlar', 0x524e49, { plane: 'xz', blockW: 16, blockD: 12, variance: 0.08 });
  const plinthXY = paint('ashlar', 0x524e49, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.08 });
  const ashlarXY = paint('ashlar', 0x7b746a, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.08 });
  const ashlarZY = paint('ashlar', 0x7b746a, { plane: 'zy', courseH: 8, blockW: 20, variance: 0.08 });
  const dampSockleXY = paint('ashlar', 0x59554d, { plane: 'xy', courseH: 6, blockW: 18, variance: 0.08 });
  const dampSockleZY = paint('ashlar', 0x59554d, { plane: 'zy', courseH: 6, blockW: 18, variance: 0.08 });
  const trimStone = paint('ashlar', 0xaa9e8c, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.06 });
  const warmPlasterXY = paint('plaster', 0xe5d6bc, { plane: 'xy', variance: 0.065 });
  const warmPlasterZY = paint('plaster', 0xe5d6bc, { plane: 'zy', variance: 0.065 });
  const upperPlasterXY = paint('plaster', 0xecdec6, { plane: 'xy', variance: 0.065 });
  const upperPlasterZY = paint('plaster', 0xecdec6, { plane: 'zy', variance: 0.065 });
  const eaveShadowPlaster = paint('plaster', shadeColorHex(0xe5d6bc, 0.9), { plane: 'xy', variance: 0.05 });
  const vermilion = paint('timber', 0x8e2b22, { plane: 'xy', plankW: 8, plankLen: 40, variance: 0.07 });
  const darkOak = paint('timber', 0x4a3122, { plane: 'xy', plankW: 8, plankLen: 40, variance: 0.07 });
  const rafterEnd = paint('endgrain', 0x62422d);
  const floorPlank = paint('timber', 0x6e4e35, { plane: 'xz', plankW: 10, plankLen: 48, variance: 0.075 });
  const goldTrim = paint('metal', 0xcf9b3e);
  const darkIron = paint('metal', 0x383b41);
  const roofTile = paint('tile', 0x2c424e, { plane: 'xz', courseH: 8, blockW: 16, variance: 0.075 });
  const roofTileRib = paint('tile', 0x1f313b);
  const ridgeTile = paint('tile', 0xbe8b36);
  const chimneyBrick = paint('ashlar', 0x8a4d3c, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.085 });
  const terracottaPot = paint('tile', 0xa4543d);
  const banquetCloth = paint('silk', 0x9e2926);
  const awningCrimson = paint('silk', 0x992622);
  const awningGold = paint('silk', 0xd6a642);
  const linenQuilt = paint('silk', 0xe8dfd0);
  const shutterCol = paint('timber', 0x6e2720, { plane: 'xy', plankW: 6, variance: 0.06 });
  const herbFoliage = paint('fur', 0x4c7838);

  const pal = {
    darkOak,
    goldTrim,
    shutterCol,
    herbFoliage,
  };

  // Clean greedy-meshable interior cores (100% semantically tagged — ZERO matte_voxel!)
  const INT_STONE = 0x746e64;
  const INT_PLASTER_2F = 0xdfd0b7;
  const INT_PLASTER_3F = 0xe5d7bf;
  const SOLID_OAK = 0x493021;
  const SOLID_VERMILION = 0x8d2b22;
  const SOLID_PLANK = 0x694a33;
  const SOLID_SLATE = 0x2a3f4a;
  const SOLID_CHALK = 0x282b30;

  // 1. Flush Grounded Stepped Stone Foundation & Apron (y = 0..1, bufMinY === 0)
  g.box(A - 8, 0, C - 8, B + 8, 1, D + 20, plinthXZ, 'stone');
  g.box(A - 3, 1, C - 3, B + 3, 2, D + 3, trimStone, 'ashlar');
  g.box(A + 6, 0, C + 6, B - 6, 0, D - 6, floorPlank, 'timber');
  // Recessed dressed flagstone threshold mat before South portal
  g.box(MID_X - DOOR_HALF_W - 6, 0, D + 1, MID_X + DOOR_HALF_W + 6, 1, D + 18, trimStone, 'ashlar');

  // 2. Three-Story Load-Bearing Exterior Shell (6 cells thick: outer 2 orthogonal painted, inner 4 solid semantic core)
  // Inner solid core lining (greedy-meshes interior wall faces cleanly)
  g.box(A + 2, 1, C + 2, B - 2, FLOOR2 - 1, D - 2, INT_STONE, 'ashlar');
  g.box(A + 2, FLOOR2, C + 2, B - 2, FLOOR3 - 1, D - 2, INT_PLASTER_2F, 'plaster');
  g.box(A + 2, FLOOR3, C + 2, B - 2, PLATE, D - 2, INT_PLASTER_3F, 'plaster');

  // Outer orthogonal skins: North/South (`xy`) & West/East (`zy`), with rising damp sockle (`y = 1..9`)
  const wall1FXY = (x, y, z) => (y <= 9 ? dampSockleXY(x, y, z) : ashlarXY(x, y, z));
  const wall1FZY = (x, y, z) => (y <= 9 ? dampSockleZY(x, y, z) : ashlarZY(x, y, z));
  const wall2FXY = (x, y, z) => (y >= FLOOR3 - 6 ? eaveShadowPlaster(x, y, z) : warmPlasterXY(x, y, z));
  const wall2FZY = (x, y, z) => (y >= FLOOR3 - 6 ? eaveShadowPlaster(x, y, z) : warmPlasterZY(x, y, z));
  const wall3FXY = (x, y, z) => (y >= PLATE - 7 ? eaveShadowPlaster(x, y, z) : upperPlasterXY(x, y, z));
  const wall3FZY = (x, y, z) => (y >= PLATE - 7 ? eaveShadowPlaster(x, y, z) : upperPlasterZY(x, y, z));

  // South & North outer skins
  g.box(A, 1, D - 1, B, FLOOR2 - 1, D, wall1FXY, 'ashlar');
  g.box(A, 1, C, B, FLOOR2 - 1, C + 1, wall1FXY, 'ashlar');
  g.box(A, FLOOR2, D - 1, B, FLOOR3 - 1, D, wall2FXY, 'plaster');
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, C + 1, wall2FXY, 'plaster');
  g.box(A, FLOOR3, D - 1, B, PLATE, D, wall3FXY, 'plaster');
  g.box(A, FLOOR3, C, B, PLATE, C + 1, wall3FXY, 'plaster');
  // West & East outer skins
  g.box(A, 1, C + 2, A + 1, FLOOR2 - 1, D - 2, wall1FZY, 'ashlar');
  g.box(B - 1, 1, C + 2, B, FLOOR2 - 1, D - 2, wall1FZY, 'ashlar');
  g.box(A, FLOOR2, C + 2, A + 1, FLOOR3 - 1, D - 2, wall2FZY, 'plaster');
  g.box(B - 1, FLOOR2, C + 2, B, FLOOR3 - 1, D - 2, wall2FZY, 'plaster');
  g.box(A, FLOOR3, C + 2, A + 1, PLATE, D - 2, wall3FZY, 'plaster');
  g.box(B - 1, FLOOR3, C + 2, B, PLATE, D - 2, wall3FZY, 'plaster');

  // Hollow interior volume
  g.clearBox(A + 6, 1, C + 6, B - 6, PLATE - 1, D - 6);

  // 3. Solid 2F & 3F Floor Slabs + Cantilevered Wrap-Around Balconies FIRST (before staircases!)
  const galleryTiers = [
    { deckY: FLOOR2, topY: FLOOR3 - 1, out: 12 },
    { deckY: FLOOR3, topY: PLATE - 1, out: 10 },
  ];
  for (const tier of galleryTiers) {
    const { deckY, topY, out } = tier;
    g.box(A - out, deckY - 3, C + 4, B + out, deckY - 1, D + out, SOLID_OAK, 'timber');
    g.box(A - out, deckY, C + 4, B + out, deckY, D + out, darkOak, 'timber');
    g.box(A + 6, deckY - 2, C + 6, B - 6, deckY - 1, D - 6, SOLID_PLANK, 'timber');
    g.box(A + 6, deckY, C + 6, B - 6, deckY, D - 6, floorPlank, 'timber');

    // South balustrade with carved timber rail & vermilion balusters
    g.box(A - out, deckY + 12, D + out - 1, B + out, deckY + 14, D + out, SOLID_VERMILION, 'timber');
    g.box(A - out, deckY + 1, D + out - 1, B + out, deckY + 3, D + out, SOLID_OAK, 'timber');
    for (let x = A - out; x <= B + out; x += 12) {
      g.box(x, deckY + 1, D + out - 1, x + 1, deckY + 12, D + out, SOLID_VERMILION, 'timber');
    }
    // West & East balustrades
    for (const sideX of [A - out, B + out - 1]) {
      g.box(sideX, deckY + 12, C + 4, sideX + 1, deckY + 14, D + out, SOLID_VERMILION, 'timber');
      g.box(sideX, deckY + 1, C + 4, sideX + 1, deckY + 3, D + out, SOLID_OAK, 'timber');
      for (let z = C + 8; z <= D + out; z += 12) {
        g.box(sideX, deckY + 1, z, sideX + 1, deckY + 12, z + 1, SOLID_VERMILION, 'timber');
      }
    }

    // Balcony vermilion pillars & supporting diagonal knee braces
    for (const px of [A - out + 2, A + 48, MID_X - 32, MID_X + 32, B - 48, B + out - 3]) {
      g.box(px, deckY + 1, D + out - 2, px + 2, topY, D + out, vermilion, 'timber');
      g.box(px - 1, deckY + 1, D + out - 3, px + 3, deckY + 3, D + out + 1, goldTrim, 'brass');
      stampKneeBrace(g, px, deckY - 12, D + 2, px, deckY - 2, D + out - 2, SOLID_OAK, 'timber');
    }
    for (const pz of [C + 20, C + 72, D - 28]) {
      g.box(A - out, deckY + 1, pz, A - out + 2, topY, pz + 2, vermilion, 'timber');
      stampKneeBrace(g, A - 2, deckY - 12, pz, A - out + 2, deckY - 2, pz, SOLID_OAK, 'timber');
      g.box(B + out - 2, deckY + 1, pz, B + out, topY, pz + 2, vermilion, 'timber');
      stampKneeBrace(g, B + 2, deckY - 12, pz, B + out - 2, deckY - 2, pz, SOLID_OAK, 'timber');
    }

    // Sloped intermediate flying slate-teal tile eave skirt
    for (let step = 0; step < 8; step += 1) {
      const ey = deckY - Math.floor(step * 0.5);
      const ex = out + 2 + step;
      g.box(A - ex, ey - 2, D + out + step, B + ex, ey, D + out + step, SOLID_SLATE, 'tile');
      g.box(A - ex, ey + 1, D + out + step, B + ex, ey + 1, D + out + step, roofTile, 'tile');
      g.box(A - ex, ey - 2, C - 2 - step, B + ex, ey, C - 2 - step, SOLID_SLATE, 'tile');
      g.box(A - ex, ey + 1, C - 2 - step, B + ex, ey + 1, C - 2 - step, roofTile, 'tile');
      g.box(A - out - step, ey - 2, C - 2 - step, A - out - step, ey, D + out + step, SOLID_SLATE, 'tile');
      g.box(A - out - step, ey + 1, C - 2 - step, A - out - step, ey + 1, D + out + step, roofTile, 'tile');
      g.box(B + out + step, ey - 2, C - 2 - step, B + out + step, ey, D + out + step, SOLID_SLATE, 'tile');
      g.box(B + out + step, ey + 1, C - 2 - step, B + out + step, ey + 1, D + out + step, roofTile, 'tile');
    }
    // Corner golden ridge accents bonded directly onto eave corners
    for (const cx of [A - out - 6, B + out + 6]) {
      for (const cz of [C - 8, D + out + 6]) {
        g.box(cx - 2, deckY - 2, cz - 2, cx + 2, deckY + 2, cz + 2, ridgeTile, 'tile');
      }
    }
  }

  // Interior tie-beams & vermilion structural columns
  for (const bx of [A + 52, MID_X, B - 52]) {
    g.box(bx - 2, FLOOR2 - 4, C + 6, bx + 2, FLOOR2 - 3, D - 6, SOLID_OAK, 'timber');
    g.box(bx - 2, FLOOR3 - 4, C + 6, bx + 2, FLOOR3 - 3, D - 6, SOLID_OAK, 'timber');
    g.box(bx - 2, PLATE - 4, C + 6, bx + 2, PLATE - 2, D - 6, SOLID_OAK, 'timber');
  }
  for (const cx of [A + 52, B - 52]) {
    for (const cz of [C + 44, D - 44]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, PLATE - 1, cz + 2, SOLID_VERMILION, 'timber');
      g.box(cx - 4, 1, cz - 4, cx + 4, 4, cz + 4, trimStone, 'ashlar');
    }
  }

  // 4. Continuous Walkable Interior Staircases (28 steps each, rise 2 = 0.125m, tread 4 = 0.25m)
  g.clearBox(A + 8, FLOOR2 - 4, C + 36, A + 32, FLOOR2 + 2, C + 104);
  for (let i = 0; i < 28; i += 1) {
    const sy = 2 + i * 2;
    const sz = C + 92 - i * 2;
    g.box(A + 8, 1, sz - 4, A + 30, sy - 1, sz, SOLID_PLANK, 'timber');
    g.box(A + 8, sy, sz - 4, A + 30, sy, sz, floorPlank, 'timber');
    g.clearBox(A + 8, sy + 1, sz - 4, A + 30, FLOOR2 + 48, sz);
  }
  g.box(A + 33, FLOOR2 + 1, C + 36, A + 34, FLOOR2 + 14, C + 106, SOLID_VERMILION, 'timber');
  g.box(A + 8, FLOOR2 + 1, C + 105, A + 34, FLOOR2 + 14, C + 106, SOLID_VERMILION, 'timber');

  g.clearBox(B - 32, FLOOR3 - 4, C + 36, B - 8, FLOOR3 + 2, C + 104);
  for (let i = 0; i < 28; i += 1) {
    const sy = FLOOR2 + 2 + i * 2;
    const sz = C + 92 - i * 2;
    g.box(B - 30, FLOOR2 + 1, sz - 4, B - 8, sy - 1, sz, SOLID_PLANK, 'timber');
    g.box(B - 30, sy, sz - 4, B - 8, sy, sz, floorPlank, 'timber');
    g.clearBox(B - 30, sy + 1, sz - 4, B - 8, PLATE - 4, sz);
  }
  g.box(B - 34, FLOOR3 + 1, C + 36, B - 33, FLOOR3 + 14, C + 106, SOLID_VERMILION, 'timber');
  g.box(B - 34, FLOOR3 + 1, C + 105, B - 8, FLOOR3 + 14, C + 106, SOLID_VERMILION, 'timber');

  // 5. Architectural Relief: Typed WallFrames, Stepped Stone Piers, Alternating Quoins, Half-Timber Bracing
  const southFrame = typedWallFrame(g, 'front', D, 'ashlar');
  const northFrame = typedWallFrame(g, 'rear', C, 'ashlar');
  const westFrame = typedWallFrame(g, 'left', A, 'ashlar');
  const eastFrame = typedWallFrame(g, 'right', B, 'ashlar');

  // 1F Stepped Stone Piers + 2F/3F Half-Timber Vertical Posts (all 4 facades)
  for (const px of [A + 4, A + 64, MID_X - 32, MID_X + 32, B - 64, B - 4]) {
    steppedPier(southFrame, { center: px, base: 0, spring: FLOOR2 - 4, half: 3, stone: ashlarXY, trim: trimStone });
    g.box(px - 2, FLOOR2, D, px + 2, PLATE, D + 2, darkOak, 'timber');
  }
  for (const px of [A + 4, A + 68, B - 68, B - 4]) {
    steppedPier(northFrame, { center: px, base: 0, spring: FLOOR2 - 4, half: 3, stone: ashlarXY, trim: trimStone });
    g.box(px - 2, FLOOR2, C - 2, px + 2, PLATE, C, darkOak, 'timber');
  }
  for (const pz of [C + 4, C + 52, D - 52, D - 4]) {
    steppedPier(westFrame, { center: pz, base: 0, spring: FLOOR2 - 4, half: 3, stone: ashlarZY, trim: trimStone });
    steppedPier(eastFrame, { center: pz, base: 0, spring: FLOOR2 - 4, half: 3, stone: ashlarZY, trim: trimStone });
    g.box(A - 2, FLOOR2, pz - 2, A, PLATE, pz + 2, darkOak, 'timber');
    g.box(B, FLOOR2, pz - 2, B + 2, PLATE, pz + 2, darkOak, 'timber');
  }

  // Horizontal half-timber mid-rails & diagonal corner bracing across 2F & 3F plaster bays
  for (const fy of [FLOOR2, FLOOR3]) {
    const midY = fy + 10;
    const topY = fy === FLOOR2 ? FLOOR3 - 4 : PLATE - 4;
    // South & North horizontal breastsummer rails
    g.box(A, midY, D, B, midY + 2, D + 1, SOLID_OAK, 'timber');
    g.box(A, midY, C - 1, B, midY + 2, C, SOLID_OAK, 'timber');
    g.box(A - 1, midY, C, A, midY + 2, D, SOLID_OAK, 'timber');
    g.box(B, midY, C, B + 1, midY + 2, D, SOLID_OAK, 'timber');
    // Diagonal half-timber wind-braces on outer bays of South, North, East & West
    stampDiagonalTimberBrace(g, 'front', D, A + 6, fy + 2, A + 22, midY + 1, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'front', D, B - 6, fy + 2, B - 22, midY + 1, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'front', D, A + 6, topY, A + 20, topY - 12, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'front', D, B - 6, topY, B - 20, topY - 12, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'rear', C, A + 6, fy + 2, A + 24, midY + 1, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'rear', C, B - 6, fy + 2, B - 24, midY + 1, SOLID_OAK);
    // Side central timber X-bracing between windows (`C+52 .. D-52`)
    stampDiagonalTimberBrace(g, 'left', A, C + 54, fy + 14, D - 54, topY - 2, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'left', A, D - 54, fy + 14, C + 54, topY - 2, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'right', B, C + 54, fy + 14, D - 54, topY - 2, SOLID_OAK);
    stampDiagonalTimberBrace(g, 'right', B, D - 54, fy + 14, C + 54, topY - 2, SOLID_OAK);
  }

  // Belt stringcourse between 1F stone and 2F plaster + alternating long-short rusticated corner quoins on 1F
  g.box(A - 2, FLOOR2 - 4, C - 2, B + 2, FLOOR2 - 2, D + 2, trimStone, 'ashlar');
  g.clearBox(A + 6, FLOOR2 - 4, C + 6, B - 6, FLOOR2 - 2, D - 6);
  for (const [isWest, isNorth] of [[true, true], [false, true], [true, false], [false, false]]) {
    for (let qy = 4, idx = 0; qy < FLOOR2 - 6; qy += 8, idx += 1) {
      const longX = (idx & 1) === 0;
      const x0 = isWest ? A - 2 : (longX ? B - 6 : B - 3);
      const x1 = isWest ? (longX ? A + 6 : A + 3) : B + 2;
      const z0 = isNorth ? C - 2 : (longX ? D - 3 : D - 6);
      const z1 = isNorth ? (longX ? C + 3 : C + 6) : D + 2;
      g.box(x0, qy, z0, x1, Math.min(FLOOR2 - 5, qy + 5), z1, trimStone, 'ashlar');
    }
  }

  // Grand South Banquet Portal with Molded Stone Voussoir `archRing` (unobstructed walkthrough, zero glass)
  const portalSpring = 26;
  const portalRadius = DOOR_HALF_W; // 20
  g.box(MID_X - DOOR_HALF_W - 4, 1, D, MID_X - DOOR_HALF_W - 1, portalSpring + 2, D + 4, trimStone, 'ashlar');
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 4, portalSpring + 2, D + 4, trimStone, 'ashlar');
  archRing(southFrame, {
    center: MID_X,
    spring: portalSpring,
    radius: portalRadius,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: plinthXY,
    key: goldTrim,
  });
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 8, MID_X + DOOR_HALF_W, portalSpring, D + 8);
  for (let u = -portalRadius + 1; u <= portalRadius - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(portalRadius * portalRadius - u * u));
    if (ah > 0) {
      g.clearBox(MID_X + u, portalSpring, D - 8, MID_X + u, Math.min(DOOR_H, portalSpring + ah), D + 8);
    }
  }

  // Projecting South Portico with twin vermilion columns, stepped plinths, gilded fascia signboard & hanging goblet tavern sign
  for (const sx of [-32, 32]) {
    g.box(MID_X + sx - 4, 0, D + 12, MID_X + sx + 4, 6, D + 20, trimStone, 'ashlar');
    g.box(MID_X + sx - 3, 6, D + 13, MID_X + sx + 3, 8, D + 19, plinthXY, 'stone');
    g.box(MID_X + sx - 2, 9, D + 14, MID_X + sx + 2, FLOOR2 - 1, D + 18, vermilion, 'timber');
    g.box(MID_X + sx - 3, FLOOR2 - 5, D + 13, MID_X + sx + 3, FLOOR2 - 3, D + 19, goldTrim, 'brass');
    stampKneeBrace(g, MID_X + sx, FLOOR2 - 16, D + 16, MID_X + sx, FLOOR2 - 4, D + 4, SOLID_OAK, 'timber');
  }
  g.box(MID_X - 38, FLOOR2 - 4, D + 2, MID_X + 38, FLOOR2 - 1, D + 22, SOLID_OAK, 'timber');
  g.box(MID_X - 38, FLOOR2, D + 2, MID_X + 38, FLOOR2, D + 22, darkOak, 'timber');
  // Ornate gilded banquet fascia signboard (`y = 42..52`, headroom `2.625m`)
  g.box(MID_X - 24, FLOOR2 - 14, D + 18, MID_X + 24, FLOOR2 - 4, D + 20, vermilion, 'timber');
  g.box(MID_X - 22, FLOOR2 - 13, D + 21, MID_X + 22, FLOOR2 - 5, D + 22, darkOak, 'timber');
  g.box(MID_X - 20, FLOOR2 - 12, D + 22, MID_X + 20, FLOOR2 - 6, D + 22, goldTrim, 'brass');
  g.box(MID_X - 16, FLOOR2 - 10, D + 23, MID_X + 16, FLOOR2 - 8, D + 23, vermilion, 'timber');

  // Wrought-iron projecting hanging goblet tavern sign on East portico pillar (`headroom = 2.50m`)
  g.box(MID_X + 34, 49, D + 15, MID_X + 52, 51, D + 17, darkIron, 'iron');
  g.box(MID_X + 34, 44, D + 15, MID_X + 37, 49, D + 17, darkIron, 'iron');
  g.box(MID_X + 39, 47, D + 16, MID_X + 40, 49, D + 16, darkIron, 'iron');
  g.box(MID_X + 48, 47, D + 16, MID_X + 49, 49, D + 16, darkIron, 'iron');
  g.box(MID_X + 38, 40, D + 15, MID_X + 50, 47, D + 17, darkOak, 'timber');
  g.box(MID_X + 40, 41, D + 14, MID_X + 48, 46, D + 18, goldTrim, 'brass');
  // Chalk-slate tavern daily banquet menu board on West portico pier (`y = 14..34`)
  g.box(MID_X - 38, 14, D + 15, MID_X - 34, 34, D + 19, darkOak, 'timber');
  g.box(MID_X - 39, 16, D + 16, MID_X - 38, 32, D + 18, SOLID_CHALK, 'stone');

  // Striped crimson-and-gold projecting fabric awnings over flanking 1F South windows (`headroom = 2.50m` at y=40)
  for (const uCenter of [A + 32, B - 32]) {
    const ax0 = uCenter - 14;
    const ax1 = uCenter + 14;
    for (let s = 1; s <= 10; s += 1) {
      const ay = 47 - Math.floor(s * 0.5);
      for (let ax = ax0; ax <= ax1; ax += 1) {
        const stripe = Math.floor((ax - ax0) / 4) % 2 === 0 ? awningCrimson : awningGold;
        g.box(ax, ay, D + s, ax, ay + 1, D + s, stripe, 'fabric');
      }
    }
    // Scalloped valance down to y = 40 (`2.50m` clear headroom)
    for (let ax = ax0; ax <= ax1; ax += 2) {
      const stripe = Math.floor((ax - ax0) / 4) % 2 === 0 ? awningCrimson : awningGold;
      g.box(ax, 40, D + 10, ax, 41, D + 10, stripe, 'fabric');
    }
    // Forged-iron diagonal awning struts
    for (const sx of [ax0 + 1, ax1 - 1]) {
      stampKneeBrace(g, sx, 34, D + 1, sx, 42, D + 9, darkIron, 'iron');
    }
  }

  // 1F Streetfront Wine Barrels & Side-Alley Storytelling Props (zero blank walls!)
  stampOakBarrel(g, A + 11, 2, D + 8, floorPlank, darkIron);
  stampOakBarrel(g, B - 11, 2, D + 8, floorPlank, darkIron);
  // West 1F rear-half blind arched wine-cellar alcove + stacked ale casks & firewood rack
  archRing(westFrame, {
    center: C + 32,
    spring: 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: trimStone,
    joint: plinthXY,
    key: goldTrim,
  });
  g.box(A - 1, 2, C + 22, A + 1, 26, C + 42, plinthXY, 'stone');
  stampOakBarrel(g, A - 6, 2, C + 26, floorPlank, darkIron);
  stampOakBarrel(g, A - 6, 2, C + 38, floorPlank, darkIron);
  // Stacked firewood shelter rack along West 1F wall
  g.box(A - 8, 2, C + 54, A - 1, 14, C + 74, darkOak, 'timber');
  for (let fy = 4; fy <= 12; fy += 3) {
    g.box(A - 7, fy, C + 56, A - 2, fy + 1, C + 72, rafterEnd, 'endgrain');
  }
  g.box(A - 9, 15, C + 53, A, 16, C + 75, roofTile, 'tile');
  // East 1F side-alley supply crates & ale cask
  stampSupplyCrate(g, B + 2, 2, C + 54, B + 12, 13, C + 66, floorPlank, SOLID_OAK, darkIron);
  stampSupplyCrate(g, B + 3, 14, C + 56, B + 10, 22, C + 64, floorPlank, SOLID_OAK, darkIron);
  stampOakBarrel(g, B + 7, 2, C + 74, floorPlank, darkIron);

  // 2F & 3F South Balcony Walk-Out Arched Doors (unobstructed via g.clearBox, zero glass)
  for (const floorY of [FLOOR2, FLOOR3]) {
    const bSpring = floorY + 29;
    const bRad = 14;
    g.box(MID_X - 16, floorY + 1, D, MID_X - 15, bSpring + 2, D + 2, vermilion, 'timber');
    g.box(MID_X + 15, floorY + 1, D, MID_X + 16, bSpring + 2, D + 2, vermilion, 'timber');
    archRing(southFrame, {
      center: MID_X,
      spring: bSpring,
      radius: bRad,
      thickness: 3,
      depth: 3,
      stone: darkOak,
      joint: vermilion,
      key: goldTrim,
    });
    g.clearBox(MID_X - 14, floorY + 1, D - 7, MID_X + 14, bSpring, D + 7);
    for (let u = -bRad + 1; u <= bRad - 1; u += 1) {
      const ah = Math.floor(Math.sqrt(bRad * bRad - u * u));
      if (ah > 0) {
        g.clearBox(MID_X + u, bSpring, D - 7, MID_X + u, Math.min(floorY + 42, bSpring + ah), D + 7);
      }
    }
  }

  // 6. Rear North Facade: Kitchen Delivery Porch, Wine Cellar Bulkhead & Tall Corbeled Brick Chimney
  g.clearBox(80, 1, C - 8, 108, 40, C + 8);
  g.box(76, 1, C - 2, 79, 42, C, darkOak, 'timber');
  g.box(109, 1, C - 2, 112, 42, C, darkOak, 'timber');
  g.box(74, 42, C - 4, 114, 44, C, darkOak, 'timber');
  for (let s = 0; s < 6; s += 1) {
    g.box(72, 45 + Math.floor((5 - s) * 0.6), C - 12 + s * 2, 116, 47 + Math.floor((5 - s) * 0.6), C - 10 + s * 2, roofTile, 'tile');
  }
  stampKneeBrace(g, 78, 32, C - 2, 78, 44, C - 10, SOLID_OAK, 'timber');
  stampKneeBrace(g, 110, 32, C - 2, 110, 44, C - 10, SOLID_OAK, 'timber');
  // Rear kitchen supply crates & spice barrel
  stampSupplyCrate(g, 52, 2, C - 12, 64, 14, C - 2, floorPlank, SOLID_OAK, darkIron);
  stampOakBarrel(g, 69, 2, C - 7, floorPlank, darkIron);

  // Half-sunken stone wine-cellar bulkhead (East-North rear, grounded flush to y = 0) + iron strap hinges
  g.box(184, 0, C - 18, 220, 4, C, plinthXZ, 'stone');
  for (let dz = 0; dz <= 16; dz += 1) {
    const sy = 4 + Math.round((dz / 16) * 12);
    g.box(184, 0, C - 18 + dz, 186, sy, C - 18 + dz, ashlarXY, 'ashlar');
    g.box(218, 0, C - 18 + dz, 220, sy, C - 18 + dz, ashlarXY, 'ashlar');
    g.box(187, 0, C - 18 + dz, 217, sy, C - 18 + dz, dz % 4 === 0 ? darkOak : floorPlank, 'timber');
    if (dz === 5 || dz === 12) {
      g.box(188, sy + 1, C - 18 + dz, 198, sy + 1, C - 18 + dz, darkIron, 'iron');
      g.box(206, sy + 1, C - 18 + dz, 216, sy + 1, C - 18 + dz, darkIron, 'iron');
    }
  }
  stampOakBarrel(g, 228, 2, C - 8, floorPlank, darkIron);

  // Heavy Stepped Brick Kitchen Chimney with Corbeled Stone Cap, Twin Terracotta Pots & Continuous Hollow Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 4, ashlarXY, 'ashlar');
  g.box(CHIM_X0 + 4, FLOOR2, CHIM_Z0 + 2, CHIM_X1 - 4, FLOOR3 - 1, C + 2, chimneyBrick, 'ashlar');
  g.box(CHIM_X0 + 6, FLOOR3, CHIM_Z0 + 4, CHIM_X1 - 6, CHIM_TOP - 6, C, chimneyBrick, 'ashlar');
  g.box(CHIM_X0 + 4, CHIM_TOP - 6, CHIM_Z0 + 3, CHIM_X1 - 4, CHIM_TOP - 4, C + 1, trimStone, 'ashlar');
  g.box(CHIM_X0 + 2, CHIM_TOP - 3, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP, C + 2, trimStone, 'ashlar');
  for (const bandY of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(CHIM_X0 + 2, bandY, CHIM_Z0, CHIM_X1 - 2, bandY + 2, C + 2, trimStone, 'ashlar');
  }
  // Twin terracotta chimney pots atop chimney cap (peak y = 240 -> 15.0m)
  for (const potX of [MID_X - 5, MID_X + 5]) {
    g.box(potX - 2, CHIM_TOP + 1, CHIM_Z0 + 7, potX + 2, CHIM_TOP + 6, C - 3, terracottaPot, 'tile');
    g.clearBox(potX - 1, CHIM_TOP + 1, CHIM_Z0 + 8, potX + 1, CHIM_TOP + 6, C - 4);
  }
  // Open hearth firebox facing 1F interior
  g.clearBox(MID_X - 8, 1, C - 4, MID_X + 8, 22, C + 8);
  g.box(MID_X - 10, 1, C + 4, MID_X - 8, 24, C + 10, trimStone, 'ashlar');
  g.box(MID_X + 8, 1, C + 4, MID_X + 10, 24, C + 10, trimStone, 'ashlar');
  g.box(MID_X - 12, 24, C + 4, MID_X + 12, 26, C + 12, darkOak, 'timber');
  g.box(MID_X - 6, 1, C - 2, MID_X + 6, 2, C + 2, darkIron, 'iron');
  g.box(MID_X - 4, 3, C, MID_X + 4, 6, C + 2, 0xff8c32, 'emissive_lamp');

  // Four corner forged-iron rain downspouts with brass wall collars
  stampCornerDownspout(g, A - 3, C - 3, 1, PLATE - 1, darkIron, goldTrim, plinthXY);
  stampCornerDownspout(g, B + 2, C - 3, 1, PLATE - 1, darkIron, goldTrim, plinthXY);
  stampCornerDownspout(g, A - 3, D + 2, 1, FLOOR2 - 4, darkIron, goldTrim, plinthXY);
  stampCornerDownspout(g, B + 2, D + 2, 1, FLOOR2 - 4, darkIron, goldTrim, plinthXY);

  // 7. Twenty-One Deeply Recessed Luminous Framed Lattice Windows (carved after outer frames!)
  for (const w of WINDOW_BAYS) {
    const aFrame = w.arched
      ? (w.axis === 'z' && w.wallOuter === D ? southFrame : (w.axis === 'x' && w.wallOuter === B ? eastFrame : null))
      : null;
    cutWindowBay(g, w, pal, SOLID_VERMILION, SOLID_OAK, trimStone, aFrame, plinthXY);
  }

  // 8. Grand Hip-and-Gable Crown Roof (Solidified interior attic core, exposed rafter tail endgrain)
  const roofX0 = A - 14;
  const roofX1 = B + 14;
  const roofZ0 = C - 10;
  const roofZ1 = D + 14;
  const roofRise = 44;
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, SOLID_OAK, 'timber');
  // Projecting oak rafter tails with end-grain caps under crown roof eaves
  for (let rx = A - 8; rx <= B + 8; rx += 10) {
    g.box(rx, PLATE - 2, roofZ1 - 5, rx + 2, PLATE - 1, roofZ1 - 1, SOLID_OAK, 'timber');
    g.box(rx, PLATE - 2, roofZ1, rx + 2, PLATE - 1, roofZ1, rafterEnd, 'endgrain');
    g.box(rx, PLATE - 2, roofZ0 + 1, rx + 2, PLATE - 1, roofZ0 + 5, SOLID_OAK, 'timber');
    g.box(rx, PLATE - 2, roofZ0, rx + 2, PLATE - 1, roofZ0, rafterEnd, 'endgrain');
  }
  for (let rz = C - 4; rz <= D + 8; rz += 10) {
    g.box(roofX0 + 1, PLATE - 2, rz, roofX0 + 5, PLATE - 1, rz + 2, SOLID_OAK, 'timber');
    g.box(roofX0, PLATE - 2, rz, roofX0, PLATE - 1, rz + 2, rafterEnd, 'endgrain');
    g.box(roofX1 - 5, PLATE - 2, rz, roofX1 - 1, PLATE - 1, rz + 2, SOLID_OAK, 'timber');
    g.box(roofX1, PLATE - 2, rz, roofX1, PLATE - 1, rz + 2, rafterEnd, 'endgrain');
  }
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const rx0 = roofX0 + dy;
    const rx1 = roofX1 - dy;
    const rz0 = roofZ0 + dy * 2;
    const rz1 = roofZ1 - dy * 2;
    if (rx0 > rx1 || rz0 > rz1) break;
    const y = PLATE + dy;
    g.box(rx0, y, rz0, rx1, y, rz1, SOLID_SLATE, 'tile');
    // Painted outer perimeter tile skin (keeps greedy meshing lean!)
    g.box(rx0, y, rz1 - 2, rx1, y, rz1, roofTile, 'tile');
    g.box(rx0, y, rz0, rx1, y, rz0 + 2, roofTile, 'tile');
    g.box(rx0, y, rz0, rx0 + 2, y, rz1, roofTile, 'tile');
    g.box(rx1 - 2, y, rz0, rx1, y, rz1, roofTile, 'tile');
    if (dy % 3 === 0 && dy < roofRise - 2) {
      for (let tx = rx0 + 6; tx <= rx1 - 6; tx += 12) {
        g.box(tx, y + 1, rz1 - 1, tx, y + 1, rz1, roofTileRib, 'tile');
        g.box(tx, y + 1, rz0, tx, y + 1, rz0 + 1, roofTileRib, 'tile');
      }
    }
  }
  // Golden ridge beam & ornate brass roof finials
  const ridgeZ = Math.floor((roofZ0 + roofZ1) * 0.5);
  const ridgeY = PLATE + roofRise;
  g.box(roofX0 + roofRise, ridgeY, ridgeZ - 2, roofX1 - roofRise, ridgeY + 4, ridgeZ + 2, ridgeTile, 'tile');
  for (const fx of [roofX0 + roofRise, roofX1 - roofRise]) {
    g.box(fx - 2, ridgeY + 2, ridgeZ - 2, fx + 2, ridgeY + 10, ridgeZ + 2, goldTrim, 'brass');
    g.box(fx - 1, ridgeY + 11, ridgeZ - 1, fx + 1, ridgeY + 14, ridgeZ + 1, goldTrim, 'brass');
  }
  g.box(MID_X - 4, ridgeY + 2, ridgeZ - 4, MID_X + 4, ridgeY + 10, ridgeZ + 4, goldTrim, 'brass');
  g.box(MID_X - 1, ridgeY + 11, ridgeZ - 1, MID_X + 1, ridgeY + 18, ridgeZ + 1, goldTrim, 'brass');

  // Twin Pitched Gabled Slate South Roof Dormers with bargeboards, 2-vox mullions & luminous panes
  for (const dx of [MID_X - 48, MID_X + 48]) {
    g.box(dx - 11, PLATE + 2, D - 24, dx + 11, PLATE + 23, D, upperPlasterXY, 'plaster');
    // Timber corner posts & sill
    g.box(dx - 11, PLATE + 2, D - 1, dx - 9, PLATE + 23, D + 1, darkOak, 'timber');
    g.box(dx + 9, PLATE + 2, D - 1, dx + 11, PLATE + 23, D + 1, darkOak, 'timber');
    g.box(dx - 9, PLATE + 5, D - 1, dx + 9, PLATE + 7, D + 2, trimStone, 'ashlar');
    // Carve dormer window opening + 2-vox glow + 2-vox mullions
    g.clearBox(dx - 6, PLATE + 8, D - 10, dx + 6, PLATE + 20, D + 2);
    g.box(dx - 5, PLATE + 9, D - 5, dx + 5, PLATE + 19, D - 4, 0xffc666, 'emissive_lamp');
    g.box(dx, PLATE + 8, D - 3, dx + 1, PLATE + 20, D - 2, SOLID_OAK, 'timber');
    g.box(dx - 6, PLATE + 14, D - 3, dx + 6, PLATE + 15, D - 2, SOLID_OAK, 'timber');
    // True pitched triangular slate gable dormer roof + overhanging oak bargeboards + brass finial
    for (let gy = 0; gy <= 12; gy += 1) {
      const hw = Math.max(0, 14 - gy);
      g.box(dx - hw, PLATE + 24 + gy, D - 28, dx + hw, PLATE + 24 + gy, D + 4, roofTile, 'tile');
      if (hw >= 2) {
        g.box(dx - hw, PLATE + 24 + gy, D + 3, dx - hw + 1, PLATE + 24 + gy, D + 5, darkOak, 'timber');
        g.box(dx + hw - 1, PLATE + 24 + gy, D + 3, dx + hw, PLATE + 24 + gy, D + 5, darkOak, 'timber');
      }
      if (gy < 10) {
        g.box(dx - hw + 2, PLATE + 24 + gy, D - 2, dx + hw - 2, PLATE + 24 + gy, D, upperPlasterXY, 'plaster');
      }
    }
    g.box(dx - 1, PLATE + 36, D - 24, dx + 1, PLATE + 38, D + 4, ridgeTile, 'tile');
    g.box(dx - 1, PLATE + 38, D + 2, dx + 1, PLATE + 43, D + 4, goldTrim, 'brass');
  }

  // Keep the brick chimney hollow flue 100% open to the sky through the roof slope
  g.clearBox(MID_X - 4, 10, CHIM_Z0 + 6, MID_X + 4, CHIM_TOP + 2, C - 2);

  // 9. Rich 3-Story Interior Furnishing (All Grounded, Zero Detached Cells, Wide Walkways)
  g.box(B - 40, 1, C + 24, B - 36, 16, C + 72, SOLID_OAK, 'timber');
  g.box(B - 42, 17, C + 22, B - 34, 18, C + 74, floorPlank, 'timber');
  for (const cz of [C + 32, C + 48, C + 64]) {
    g.box(B - 22, 1, cz - 4, B - 12, 14, cz + 4, SOLID_PLANK, 'timber');
    g.box(B - 22, 6, cz - 4, B - 12, 7, cz + 4, darkIron, 'iron');
    g.box(B - 22, 10, cz - 4, B - 12, 11, cz + 4, darkIron, 'iron');
  }
  for (const tx of [A + 68, B - 76]) {
    g.box(tx - 12, 1, D - 56, tx - 10, 10, D - 36, SOLID_OAK, 'timber');
    g.box(tx + 10, 1, D - 56, tx + 12, 10, D - 36, SOLID_OAK, 'timber');
    g.box(tx - 14, 11, D - 58, tx + 14, 12, D - 34, floorPlank, 'timber');
    g.box(tx - 12, 1, D - 66, tx + 12, 6, D - 62, SOLID_OAK, 'timber');
    g.box(tx - 12, 1, D - 30, tx + 12, 6, D - 26, SOLID_OAK, 'timber');
  }

  g.box(MID_X - 40, FLOOR2 + 1, C + 56, MID_X - 36, FLOOR2 + 10, C + 72, SOLID_OAK, 'timber');
  g.box(MID_X + 36, FLOOR2 + 1, C + 56, MID_X + 40, FLOOR2 + 10, C + 72, SOLID_OAK, 'timber');
  g.box(MID_X - 44, FLOOR2 + 11, C + 54, MID_X + 44, FLOOR2 + 12, C + 74, floorPlank, 'timber');
  g.box(MID_X - 38, FLOOR2 + 13, C + 60, MID_X + 38, FLOOR2 + 14, C + 68, banquetCloth, 'silk');
  g.box(MID_X - 36, FLOOR2 + 1, C + 44, MID_X + 36, FLOOR2 + 6, C + 48, SOLID_OAK, 'timber');
  g.box(MID_X - 36, FLOOR2 + 1, C + 80, MID_X + 36, FLOOR2 + 6, C + 84, SOLID_OAK, 'timber');

  g.box(A + 60, FLOOR3 + 1, C + 6, A + 62, PLATE - 1, C + 96, SOLID_OAK, 'timber');
  g.clearBox(A + 60, FLOOR3 + 1, C + 48, A + 62, FLOOR3 + 36, C + 76);
  g.box(A + 12, FLOOR3 + 1, C + 28, A + 40, FLOOR3 + 8, C + 56, SOLID_OAK, 'timber');
  g.box(A + 14, FLOOR3 + 9, C + 30, A + 38, FLOOR3 + 12, C + 54, linenQuilt, 'silk');
  g.box(A + 20, FLOOR3 + 12, C + 30, A + 38, FLOOR3 + 13, C + 54, banquetCloth, 'silk');
  for (const [px, pz] of [[A + 12, C + 28], [A + 40, C + 28], [A + 12, C + 56], [A + 40, C + 56]]) {
    g.box(px, FLOOR3 + 1, pz, px + 1, FLOOR3 + 30, pz + 1, SOLID_VERMILION, 'timber');
  }
  g.box(MID_X - 14, FLOOR3 + 1, D - 48, MID_X + 14, FLOOR3 + 10, D - 36, SOLID_OAK, 'timber');
  g.box(MID_X - 16, FLOOR3 + 11, D - 50, MID_X + 16, FLOOR3 + 12, D - 34, floorPlank, 'timber');

  // 10. Nocturnal Warm Lanterns (Bracketed Iron) & Solid Banner Crossbars
  for (const lx of [MID_X - 32, MID_X + 32]) {
    stampBracketLantern(g, lx, FLOOR2 - 12, D + 22, 0, -1, darkIron, goldTrim);
    stampBracketLantern(g, lx, FLOOR3 - 12, D + 16, 0, -1, darkIron, goldTrim);
    stampBracketLantern(g, lx, PLATE - 12, D + 14, 0, -1, darkIron, goldTrim);
  }
  stampBracketLantern(g, 114, 34, C - 6, 0, 1, darkIron, goldTrim);
  stampBracketLantern(g, A - 6, 36, C + 32, 1, 0, darkIron, goldTrim);
  stampBracketLantern(g, B + 6, 36, C + 68, -1, 0, darkIron, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR2 - 4, Math.floor((C + D) * 0.5), darkIron, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR3 - 4, Math.floor((C + D) * 0.5), darkIron, goldTrim);
  stampHangingChandelier(g, MID_X, PLATE - 4, Math.floor((C + D) * 0.5), darkIron, goldTrim);

  // Solid wall-anchored iron crossbars directly above cloth banner anchors
  for (const b of BANNER_ANCHORS) {
    g.box(b.x - 8, b.y, b.z - 4, b.x + 8, b.y + 2, b.z, darkIron, 'iron');
    g.box(b.x - 1, b.y, D, b.x + 1, b.y + 2, b.z, darkIron, 'iron');
  }

  // Mandatory inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 11. Build Glass Panes & Anchored Cloth Banners using strict schema
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 3 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 3 + 0.5 : w.u + 0.5;
      return Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(gy), toLocalZ(gz)]),
        size: Object.freeze([+((w.halfU * 2 + 1) * VS).toFixed(4), +(w.h * VS).toFixed(4)]),
        rotation: Object.freeze(
          w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]
        ),
        tint: 0xffe2a8,
      });
    })
  );

  const clothParts = Object.freeze(
    BANNER_ANCHORS.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toLocalX(b.x),
          +(toLocalY(b.y) - b.h * 0.5).toFixed(4),
          toLocalZ(b.z + 0.5),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.1,
        phase: b.phase,
      })
    )
  );

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.08,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    spec,
    glassPanes,
    clothParts,
    kineticParts,
  });

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  if (handle.object3D) {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.875,14.875,12.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.559,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.052,0,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.052,3.9667,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.559,0,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.559,3.9667,0],"yaw":0,"sizeM":[0.99,4.1667,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.052,"z":0,"hx":3.2855,"hz":5.025,"floorY":0,"ceiling":3.7867},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":3.3055,"z":-2.3215,"hx":3.032,"hz":2.7035,"floorY":0,"ceiling":3.7867},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":3.3055,"z":2.7235,"hx":3.032,"hz":2.3015,"floorY":0,"ceiling":3.7867},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.052,"z":0,"hx":3.2855,"hz":5.025,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":3.3055,"z":0,"hx":3.032,"hz":5.025,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-3.052,"z":0,"hx":3.2855,"hz":5.025,"floorY":7.9334,"ceiling":3.7867},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":3.3055,"z":0,"hx":3.032,"hz":5.025,"floorY":7.9334,"ceiling":3.7867}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.0807,0,-2.3215],[1.4863,0,-2.3215]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[3.3055,0,-0.6994],[3.3055,0,1.3426]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.0807,3.9667,0],[1.4863,3.9667,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-1.0807,7.9334,0],[1.4863,7.9334,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.052,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[3.3055,0,-2.3215]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[3.3055,0,2.7235]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.052,3.9667,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[3.3055,3.9667,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-3.052,7.9334,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[3.3055,7.9334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9667,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.559,"z":0,"hx":2.7785,"hz":5.025,"floorY":0,"ceiling":3.7867},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.7985,"z":-2.7235,"hx":3.539,"hz":2.3015,"floorY":0,"ceiling":3.7867},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.7985,"z":2.3215,"hx":3.539,"hz":2.7035,"floorY":0,"ceiling":3.7867},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.559,"z":0,"hx":2.7785,"hz":5.025,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.7985,"z":0,"hx":3.539,"hz":5.025,"floorY":3.9667,"ceiling":3.7867},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-3.559,"z":0,"hx":2.7785,"hz":5.025,"floorY":7.9334,"ceiling":3.7867},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":2.7985,"z":0,"hx":3.539,"hz":5.025,"floorY":7.9334,"ceiling":3.7867}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.8919,0,-2.7235],[0.6751,0,-2.7235]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.7985,0,-1.3426],[2.7985,0,0.6994]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.8919,3.9667,0],[0.6751,3.9667,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-1.8919,7.9334,0],[0.6751,7.9334,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.559,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.7985,0,-2.7235]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.7985,0,2.3215]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.559,3.9667,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.7985,3.9667,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-3.559,7.9334,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[2.7985,7.9334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
export const interactionSockets = furnishingMeta.interactionSockets;
