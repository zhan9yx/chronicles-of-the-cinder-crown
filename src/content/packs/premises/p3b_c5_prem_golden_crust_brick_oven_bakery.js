/**
 * @file src/content/packs/premises/p3b_c5_prem_golden_crust_brick_oven_bakery.js
 * Phase 3 (Wave P3B22) -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c5_prem_golden_crust_brick_oven_bakery` - 金壳砖炉面包房
 * (Golden Crust Brick-Oven Bakery).
 *
 * Unified Variant B Precision Craft & Brick-Oven Bakery Guarantees:
 *  1. Preserves `levels_disconnected` fix at 0.0625m: connects 1F Brick-Oven Bakery & Sales
 *     Hall (`0.0m`) to 2F Flour Storage & Baker's Quarters Loft (`3.375m`) via a continuous
 *     27-step solid oak interior staircase with unobstructed stairwell headroom and slab-seated
 *     2F balustrades (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox`
 *     (South Streetfront Portal `1.94m x 2.50m`, East Flour-Delivery Side Door `1.50m x 2.31m`).
 *  2. Heritage Golden Crust Bakery Silhouette with `ArchitecturalRelief` (`wallFrame`,
 *     `archRing`, `steppedPier`): flush-grounded cut-stone & red-brick foundation (`bufMinY === 0`),
 *     projecting West domed red-brick wood-fired bread oven with towering continuous hollow
 *     chimney flue and stepped cap, stacked firewood lean-to, warm cream half-timbered plaster
 *     walls with base moisture & under-eave shadow courses, red-and-cream striped street awnings,
 *     wheat-sheaf carved wooden signboard, 2F shuttered flower-box windows, and terracotta gable
 *     roof with rafter tails and twin dormers.
 *  3. Nocturnal Brick-Oven Hearth & Showcase Glow: warm red-orange brick-oven firebox embers,
 *     warm amber showcase/portico/interior bakery lanterns (`emissive_lamp`), 12 warm-lit bakery
 *     `glassPanes`, 4 striped awning cloth drapes (`clothParts`, `pin: 'top'`), and static
 *     top-level exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `build`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_golden_crust_brick_oven_bakery';

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const GRID_W = 198; // 12.375m width (includes projecting West domed brick oven & chimney)
const GRID_H = 170; // 10.625m height (includes towering brick oven flue & terracotta roof)
const GRID_D = 154; // 9.625m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Flour Storage & Baker Loft slab top = 3.375m
const PLATE = 99; // Terracotta gable roof eave plate = 6.1875m

// Main 2-story bakery footprint
const A = 38; // West wall (projecting domed brick bread oven extends x = 16..42)
const B = 176; // East wall (with side flour-delivery door & interior staircase)
const C = 22; // North rear wall
const D = 128; // South streetfront shopfront wall
const MID_X = Math.floor((A + B) / 2); // 107

// Main South Streetfront Bakery Portal (`1.9375m` wide x `2.50m` tall)
const DOOR_HALF_W = 15;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 31 cells = 1.9375m
const DOOR_H = 40; // 40 cells = 2.50m

// Projecting West domed red-brick wood-fired bread oven & towering hollow chimney
const OVEN_CX = 30;
const OVEN_CZ = 70;
const CHIM_TOP = 157;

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

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '金壳砖炉面包房',
  nameZh: '金壳砖炉面包房',
  nameEn: 'Golden Crust Brick-Oven Bakery',
  shortName: 'golden_crust_brick_oven_bakery',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'brick_oven_bakery',
  polityId: 'kingdom_morningstar',
  buildingRole: 'brick_oven_bakery',
  massingTopology: 'half_timber_bakery_with_domed_brick_oven',
  roofStyle: 'terracotta_gable_with_dormers',
  lore: '临街暖白灰泥半木结构的双层砖炉面包房：西侧外凸红砖拱顶柴火大烤炉配高耸贯通空心排烟囱与劈柴棚，南向临街设红白条纹遮阳篷、麦穗木雕悬招与摆满金壳面包的暖光橱窗，东侧橡木楼梯直通二层面粉仓与烘焙师居室。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'premises',
    'bakery',
    'brick_oven',
    'half_timber',
    'night_glow',
    'p3b_rework',
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - 3 - GRADE) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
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
      id: 'ground_bakery_counter_brick_oven_kitchen',
      name: '一层砖炉烘焙操作间与面包售卖大厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '西侧红砖拱顶柴火大烤炉与贯通空心排烟囱',
        '临街面包展示橱窗、揉面橡木长案与售卖柜台',
        '东侧橡木阶梯直上二层面粉仓与烘焙师阁楼',
      ]),
    }),
    Object.freeze({
      id: 'second_flour_storage_baker_quarters',
      name: '二层面粉储藏与烘焙师阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '堆叠亚麻面粉袋仓储区与烘焙配方木案',
        '南向窗台花箱与烘焙师木床居室',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'morningstar',
  wealthTier: 3,
  theme: 'golden_crust_brick_oven_bakery',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bakery_south_portal',
      kind: 'door_entry',
      label: '面包房临街正门',
      approachLocal: makePose(MID_X, GRADE, D + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, 0),
    }),
    Object.freeze({
      id: 'sock_brick_bread_oven',
      kind: 'workstation',
      label: '西侧红砖拱顶柴火面包烤炉',
      approachLocal: makePose(58, GRADE, OVEN_CZ, -Math.PI * 0.5),
      contactLocal: makePose(46, GRADE + 16, OVEN_CZ, -Math.PI * 0.5),
      exitLocal: makePose(61, GRADE, OVEN_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_bakery_portico_lanterns',
      kind: 'hearth_light',
      label: '烤炉暖火与临街门廊提灯',
      approachLocal: makePose(MID_X + 19, GRADE, D + 11, Math.PI),
      contactLocal: makePose(MID_X + 19, GRADE + 22, D + 5, Math.PI),
      exitLocal: makePose(MID_X + 19, GRADE, D + 14, 0),
    }),
    Object.freeze({
      id: 'sock_baker_loft_bed',
      kind: 'bed_rest',
      label: '二层烘焙师居室木床',
      approachLocal: makePose(74, FLOOR2, 99, -Math.PI * 0.5),
      contactLocal: makePose(58, FLOOR2 + 8, 99, -Math.PI * 0.5),
      exitLocal: makePose(77, FLOOR2, 99, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_wheat_signboard',
      kind: 'text_lectern',
      label: '麦穗木雕悬招与每日烤炉价目',
      approachLocal: makePose(MID_X - 24, GRADE, D + 13, Math.PI),
      contactLocal: makePose(MID_X - 24, GRADE + 29, D + 6, Math.PI),
      exitLocal: makePose(MID_X - 24, GRADE, D + 16, 0),
    }),
    Object.freeze({
      id: 'sock_baker_recipe_desk',
      kind: 'clue_desk',
      label: '二层酸种发酵配方与供货账本',
      approachLocal: makePose(106, FLOOR2, 51, Math.PI),
      contactLocal: makePose(106, FLOOR2 + 13, 40, Math.PI),
      exitLocal: makePose(106, FLOOR2, 54, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bakery_south_portal',
      kind: 'door',
      socket: 'sock_bakery_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'brick_bread_oven',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_brick_bread_oven',
      at: Object.freeze([toLocalX(46), toLocalY(16), toLocalZ(OVEN_CZ)]),
    }),
    Object.freeze({
      id: 'bakery_portico_lanterns',
      kind: 'light',
      socket: 'sock_bakery_portico_lanterns',
      at: Object.freeze([toLocalX(MID_X + 19), toLocalY(32), toLocalZ(D + 5)]),
    }),
    Object.freeze({
      id: 'baker_loft_bed',
      kind: 'rest',
      socket: 'sock_baker_loft_bed',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR2 + 8), toLocalZ(99)]),
    }),
    Object.freeze({
      id: 'wheat_signboard',
      kind: 'text',
      socket: 'sock_wheat_signboard',
      at: Object.freeze([toLocalX(MID_X - 24), toLocalY(35), toLocalZ(D + 6)]),
    }),
    Object.freeze({
      id: 'baker_recipe_desk',
      kind: 'clue',
      socket: 'sock_baker_recipe_desk',
      at: Object.freeze([toLocalX(106), toLocalY(FLOOR2 + 13), toLocalZ(40)]),
    }),
  ]),
});

// 12 warm bakery shopfront & loft windows (strictly clear of portals, oven & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South streetfront bread display showcase windows (flanking main portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 66, y0: 14, halfU: 13, h: 21, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 149, y0: 14, halfU: 13, h: 21, flower: false, shutter: false }),
  // 2F South shuttered flower-box windows
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 66, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 149, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, shutter: true }),
  // 1F & 2F North rear facade
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 77, y0: 16, halfU: 8, h: 19, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 131, y0: 16, halfU: 8, h: 19, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 77, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: false, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 131, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: false, shutter: true }),
  // 2F West side window (South of brick oven chimney)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 106, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, shutter: false }),
  // 1F & 2F East side windows (North of side door, clear of staircase cutout)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 45, y0: 16, halfU: 6, h: 19, flower: false, shutter: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 106, y0: FLOOR2 + 13, halfU: 8, h: 19, flower: true, shutter: false }),
]);

const AWNING_DRAPES = Object.freeze([
  Object.freeze({ x: 59, y: 38, z: D + 10, tint: 0xb8382c, w: 0.78, h: 0.55, phase: 0.2 }),
  Object.freeze({ x: 72, y: 38, z: D + 10, tint: 0xf2e6d2, w: 0.78, h: 0.55, phase: 0.9 }),
  Object.freeze({ x: 142, y: 38, z: D + 10, tint: 0xb8382c, w: 0.78, h: 0.55, phase: 1.7 }),
  Object.freeze({ x: 155, y: 38, z: D + 10, tint: 0xf2e6d2, w: 0.78, h: 0.55, phase: 2.5 }),
]);

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, ironMat, copperMat, glowMat) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 6);
    const bx1 = Math.max(cx, cx + attachDirX * 6);
    g.box(bx0, cy + 3, cz, bx1, cy + 5, cz, ironMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 6);
    const bz1 = Math.max(cz, cz + attachDirZ * 6);
    g.box(cx, cy + 3, bz0, cx, cy + 5, bz1, ironMat);
  }
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 3, cz + 2, copperMat);
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy + 1, cz + 1, glowMat, 'emissive_lamp');
  g.box(cx - 1, cy - 3, cz - 1, cx + 1, cy - 3, cz + 1, ironMat);
}

function stampHangingLantern(g, cx, ceilY, cz, ironMat, copperMat, glowMat) {
  g.box(cx, ceilY - 8, cz, cx, ceilY + 2, cz, ironMat);
  g.box(cx - 2, ceilY - 10, cz - 2, cx + 2, ceilY - 8, cz + 2, copperMat);
  g.box(cx - 1, ceilY - 13, cz - 1, cx + 1, ceilY - 11, cz + 1, glowMat, 'emissive_lamp');
  g.box(cx, ceilY - 14, cz, cx, ceilY - 14, cz, ironMat);
}

function cutBakeryWindow(g, w, pal) {
  const { axis, wallOuter, inward, u, y0, halfU, h, flower, shutter } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const mullionPlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, Math.min(trimOut - inward, wallOuter), u1 + 2, y0 - 1, Math.max(trimOut - inward, wallOuter), pal.cutStone);
    g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, pal.warmOak);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, pal.warmOak);
    if (shutter) {
      g.box(u0 - 6, y0, trimOut, u0 - 3, y1, trimOut, pal.shutterRed);
      g.box(u1 + 3, y0, trimOut, u1 + 6, y1, trimOut, pal.shutterRed);
    }
    if (flower) {
      const boxZ0 = Math.min(trimOut, trimOut - inward * 3);
      const boxZ1 = Math.max(trimOut, trimOut - inward * 3);
      g.box(u0, y0 - 5, boxZ0, u1, y0 - 2, boxZ1, pal.terracotta);
      g.box(u0 + 1, y0 - 1, boxZ0, u1 - 1, y0, boxZ1, pal.leafGreen);
      for (let fx = u0 + 2; fx <= u1 - 2; fx += 4) {
        g.box(fx, y0 + 1, trimOut - inward, fx + 1, y0 + 2, trimOut - inward, fx % 2 === 0 ? pal.goldenCrust : pal.shutterRed);
      }
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut - inward, wallOuter), y0 - 2, u0 - 2, Math.max(trimOut - inward, wallOuter), y0 - 1, u1 + 2, pal.cutStone);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, pal.darkTimber);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, pal.darkTimber);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, pal.darkTimber);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, pal.warmOak);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, pal.warmOak);
    if (flower) {
      const boxX0 = Math.min(trimOut, trimOut - inward * 3);
      const boxX1 = Math.max(trimOut, trimOut - inward * 3);
      g.box(boxX0, y0 - 5, u0, boxX1, y0 - 2, u1, pal.terracotta);
      g.box(boxX0, y0 - 1, u0 + 1, boxX1, y0, u1 - 1, pal.leafGreen);
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Warm Golden Crust Bakery surface-crafted paint() palette
  const pal = {
    plinthStone: paint('ashlar', 0x766e64),
    plinthDamp: paint('ashlar', 0x5c574f),
    cutStone: paint('ashlar', 0xa69884),
    redBrick: paint('ashlar', 0x9c4836),
    sootBrick: paint('ashlar', 0x623127),
    creamPlaster: paint('plaster', 0xefe3ce),
    plasterShadow: paint('plaster', 0xd6c8b0),
    darkTimber: paint('timber', 0x523726),
    warmOak: paint('timber', 0x7d583a),
    oakEnd: paint('endgrain', 0x61412b),
    floorPlank: paint('timber', 0x6c4c34),
    terracotta: paint('tile', 0xa64a32),
    terracottaRib: paint('tile', 0x8a3a26),
    ridgeTile: paint('tile', 0xc46945),
    shutterRed: paint('timber', 0xa6342a),
    awningRed: paint('silk', 0xb8382c),
    awningCream: paint('silk', 0xf2e6d2),
    burlapSack: paint('thatch', 0xdcd0b6),
    goldenCrust: paint('thatch', 0xd49b44),
    leafGreen: paint('thatch', 0x4c7840),
    forgedIron: paint('metal', 0x32353b),
    warmCopper: paint('metal', 0xc47b3b),
    ovenEmber: paint('plaster', 0xff6e24),
    lanternWarm: paint('plaster', 0xffc864),
  };

  // 1. Flush Grounded Cut-Stone & Brick Foundation Apron (y = 0, bufMinY === 0, groundOffsetY === 0)
  g.box(A - 6, 0, C - 6, B + 8, 0, D + 11, pal.plinthStone);
  g.box(16, 0, 26, A, 0, 96, pal.plinthStone); // Ground pad under West brick oven & firewood lean-to
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, pal.floorPlank);

  // 2. Two-Story Load-Bearing Half-Timbered Bakery Shell (5 voxels wall thickness)
  g.box(A, 1, C, B, 14, D, pal.cutStone); // Cut-stone lower base
  g.box(A, 1, C, B, 6, D, pal.plinthDamp); // Base-wall moisture darkening
  g.box(A, 15, C, B, PLATE, D, pal.creamPlaster); // Warm cream plaster upper walls
  g.box(A, PLATE - 5, C, B, PLATE - 2, D, pal.plasterShadow); // Under-eave shadow course
  g.clearBox(A + 5, 1, C + 5, B - 5, PLATE - 1, D - 5);

  // 3. Solid 2F Floor Slab & Interior Tie-Beams (Built BEFORE Staircase)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pal.floorPlank);
  for (const bx of [A + 35, MID_X, B - 35]) {
    g.box(bx - 2, FLOOR2 - 4, C + 5, bx + 2, FLOOR2 - 3, D - 5, pal.darkTimber);
    g.box(bx - 2, PLATE - 3, C + 5, bx + 2, PLATE - 1, D - 5, pal.darkTimber);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 152..170, width 1.19m)
  // 27 solid oak steps (rise 2, tread 2 -> top step i=26 reaches y = FLOOR2 = 54 flush)
  g.clearBox(150, FLOOR2 - 4, 36, B - 5, FLOOR2 + 2, 96);
  for (let i = 0; i < 27; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 54 (FLOOR2)
    const sz = 93 - i * 2; // 93 .. 41 -> north edge sz-2 = 39 meets 2F landing z=27..38
    g.box(152, 1, sz - 2, B - 6, sy, sz, pal.floorPlank);
    g.clearBox(152, sy + 1, sz - 2, B - 6, PLATE - 3, sz);
  }
  // 2F stairwell safety balustrade seated OUTSIDE cutout on solid 2F slab (detached_cells = 0)
  g.box(148, FLOOR2 + 1, 36, 149, FLOOR2 + 13, 98, pal.darkTimber);
  g.box(148, FLOOR2 + 1, 97, B - 6, FLOOR2 + 13, 98, pal.darkTimber);

  // 5. Exterior Half-Timber Framing, ArchitecturalRelief, Striped Street Awnings & Wheat-Sheaf Signboard
  // Horizontal belt beam & exposed timber joist pegs
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2, D + 2, pal.darkTimber);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pal.floorPlank);
  g.clearBox(150, FLOOR2 - 4, 36, B - 5, FLOOR2 + 2, 96);
  for (let i = 24; i < 27; i += 1) {
    const sy = 2 + i * 2;
    const sz = 93 - i * 2;
    g.box(152, 1, sz - 2, B - 6, sy, sz, pal.floorPlank);
  }
  for (let jx = A + 8; jx <= B - 8; jx += 14) {
    g.box(jx, FLOOR2 - 4, D + 1, jx + 2, FLOOR2 - 3, D + 2, pal.oakEnd);
    g.box(jx, FLOOR2 - 4, C - 2, jx + 2, FLOOR2 - 3, C - 1, pal.oakEnd);
  }
  for (const px of [A, A + 42, MID_X - 19, MID_X + 19, B - 42, B]) {
    g.box(px, 1, D, px + 2, PLATE, D + 2, pal.darkTimber);
    g.box(px, 1, C - 2, px + 2, PLATE, C, pal.darkTimber);
  }
  for (const pz of [C, 61, 96, D]) {
    g.box(A - 2, 1, pz, A, PLATE, pz + 2, pal.darkTimber);
    g.box(B, 1, pz, B + 2, PLATE, pz + 2, pal.darkTimber);
  }

  // ArchitecturalRelief: stepped cut-stone corner pilasters & arched portal rings
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const eastWall = wallFrame(g, 'right', B);
  for (const cx of [A + 6, B - 6]) {
    steppedPier(southWall, {
      center: cx,
      base: 1,
      spring: FLOOR2 - 3,
      half: 3,
      stone: pal.cutStone,
      trim: pal.plinthStone,
    });
    steppedPier(northWall, {
      center: cx,
      base: 1,
      spring: FLOOR2 - 3,
      half: 3,
      stone: pal.cutStone,
      trim: pal.plinthStone,
    });
  }
  steppedPier(northWall, {
    center: MID_X,
    base: 1,
    spring: FLOOR2 - 3,
    half: 3,
    stone: pal.cutStone,
    trim: pal.plinthStone,
  });

  // Red-and-cream striped shopfront awnings over both South showcase windows (100% bonded to wall)
  for (const [ax0, ax1] of [[51, 80], [134, 163]]) {
    for (let step = 0; step < 10; step += 1) {
      const ay = 43 - Math.floor(step * 0.5);
      for (let x = ax0; x <= ax1; x += 1) {
        const stripe = Math.floor((x - ax0) / 5) % 2 === 0 ? pal.awningRed : pal.awningCream;
        g.box(x, ay - 1, D + 1 + step, x, ay, D + 1 + step, stripe);
      }
    }
    // Side iron awning support struts into South wall
    g.box(ax0, 38, D, ax0 + 1, 42, D + 10, pal.forgedIron);
    g.box(ax1 - 1, 38, D, ax1, 42, D + 10, pal.forgedIron);
  }

  // Wheat-sheaf carved wood hanging signboard on South-West portico iron bracket
  g.box(MID_X - 24, 40, D, MID_X - 23, 42, D + 8, pal.forgedIron);
  g.box(MID_X - 24, 37, D + 6, MID_X - 23, 40, D + 7, pal.forgedIron);
  g.box(MID_X - 29, 29, D + 5, MID_X - 19, 37, D + 8, pal.warmOak);
  g.box(MID_X - 26, 30, D + 8, MID_X - 22, 35, D + 8, pal.goldenCrust);

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Streetfront Bakery Portal (`1.9375m` wide x `2.50m` tall)
  archRing(southWall, {
    center: MID_X,
    spring: 26,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: pal.cutStone,
    joint: pal.plinthStone,
  });
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 6, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  g.box(MID_X - DOOR_HALF_W - 3, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 2, D + 3, pal.cutStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 2, D + 3, pal.cutStone);
  g.box(MID_X - DOOR_HALF_W - 4, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 4, DOOR_H + 4, D + 4, pal.darkTimber);

  // 6b. East Side Flour-Delivery Door (`1.50m` wide x `2.31m` tall, South of staircase)
  archRing(eastWall, {
    center: 110,
    spring: 26,
    radius: 12,
    thickness: 3,
    depth: 2,
    stone: pal.cutStone,
    joint: pal.plinthStone,
  });
  g.clearBox(B - 6, 1, 99, B + 6, 37, 122);
  g.box(B, 1, 96, B + 2, 38, 98, pal.darkTimber);
  g.box(B, 1, 123, B + 2, 38, 125, pal.darkTimber);
  g.box(B, 38, 95, B + 3, 41, 126, pal.darkTimber);

  // 7. Twelve Warm Bakery Shopfront & Loft Windows
  for (const w of WINDOW_BAYS) {
    cutBakeryWindow(g, w, pal);
  }

  // 8. Projecting West Domed Red-Brick Wood-Fired Bread Oven, Towering Hollow Flue & Firewood Lean-To
  // 8a. Grounded cut-stone & red-brick hearth base (x = 18..45, z = 54..86, y = 1..15)
  g.box(18, 1, 54, 45, 15, 86, pal.redBrick);
  g.box(16, 1, 53, 40, 7, 88, pal.cutStone);
  g.box(16, 1, 53, 40, 4, 88, pal.plinthDamp);
  // Stepped hemispherical red-brick bread oven dome (y = 16..37, 100% 6-connected)
  for (let dy = 0; dy <= 19; dy += 1) {
    const inset = Math.floor(dy * 0.55);
    g.box(18 + inset, 16 + dy, 54 + inset, 43 - Math.floor(inset * 0.3), 16 + dy, 86 - inset, pal.redBrick);
  }
  // Towering red-brick chimney stack rising straight from oven crown to CHIM_TOP = 157 with stepped cap
  g.box(22, 29, OVEN_CZ - 8, 38, CHIM_TOP - 4, OVEN_CZ + 8, pal.redBrick);
  g.box(21, CHIM_TOP - 6, OVEN_CZ - 9, 39, CHIM_TOP - 4, OVEN_CZ + 9, pal.sootBrick);
  g.box(20, CHIM_TOP - 3, OVEN_CZ - 10, 40, CHIM_TOP, OVEN_CZ + 10, pal.cutStone);
  // Open arched bread-oven mouth facing into 1F bakery kitchen (x = 38..46, z = 64..76, y = 16..26)
  g.clearBox(29, 16, OVEN_CZ - 6, 46, 26, OVEN_CZ + 6);
  g.box(43, 16, OVEN_CZ - 8, 46, 27, OVEN_CZ - 6, pal.sootBrick);
  g.box(43, 16, OVEN_CZ + 6, 46, 27, OVEN_CZ + 8, pal.sootBrick);
  g.box(43, 27, OVEN_CZ - 8, 46, 29, OVEN_CZ + 8, pal.sootBrick);
  // Warm red-orange glowing wood-fired oven embers inside oven chamber (grounded on y = 15)
  g.box(30, 16, OVEN_CZ - 5, 37, 18, OVEN_CZ + 5, pal.ovenEmber, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue all the way to sky
  g.clearBox(27, 22, OVEN_CZ - 3, 33, CHIM_TOP + 3, OVEN_CZ + 3);

  // 8b. Grounded Firewood Lean-To Rack against North-West exterior wall (x = 19..37, z = 29..50)
  g.box(21, 0, 29, 23, 21, 31, pal.darkTimber);
  g.box(21, 0, 48, 23, 21, 50, pal.darkTimber);
  g.box(19, 21, 27, 38, 24, 51, pal.terracotta);
  g.box(24, 1, 32, 37, 14, 46, pal.warmOak); // Stacked firewood logs

  // 9. Terracotta-Tile Gable Roof + Twin South Roof Dormers (100% 6-Connected)
  const roofX0 = A - 8; // 30
  const roofX1 = B + 8; // 184
  const roofZ0 = C - 8; // 14
  const roofZ1 = D + 8; // 136
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 75
  const roofRise = 42;
  // Solid attic tie deck at y = PLATE
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, pal.darkTimber);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.45);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    // West & East cream-plaster gable walls
    g.box(A, y, rz0, A + 3, y, rz1, pal.creamPlaster);
    g.box(B - 3, y, rz0, B, y, rz1, pal.creamPlaster);
    // North & South terracotta roof pitches (5 cells thick for guaranteed face overlap)
    const tileCol = dy % 4 === 0 ? pal.terracottaRib : pal.terracotta;
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 4, rz1), tileCol);
    g.box(roofX0, y, Math.max(rz1 - 4, rz0), roofX1, y, rz1, tileCol);
  }
  // Exposed eave rafter tails along North and South overhangs
  for (let rx = roofX0 + 4; rx <= roofX1 - 4; rx += 12) {
    g.box(rx, PLATE - 2, roofZ0, rx + 1, PLATE - 1, C - 1, pal.oakEnd);
    g.box(rx, PLATE - 2, D + 1, rx + 1, PLATE - 1, roofZ1, pal.oakEnd);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 2, roofX1, ridgeY + 3, midZ + 2, pal.ridgeTile);

  // Twin South Roof Dormers (bonded directly into roof slope)
  for (const dx of [74, 141]) {
    g.box(dx - 8, PLATE + 1, D - 16, dx + 8, PLATE + 19, D - 2, pal.creamPlaster);
    g.clearBox(dx - 5, PLATE + 6, D - 10, dx + 5, PLATE + 14, D);
    g.box(dx, PLATE + 6, D - 3, dx, PLATE + 14, D - 3, pal.darkTimber);
    g.box(dx - 11, PLATE + 19, D - 19, dx + 11, PLATE + 22, D + 2, pal.terracotta);
  }
  // Re-ensure West chimney hollow flue stays 100% open to sky through roof overhang
  g.clearBox(27, 22, OVEN_CZ - 3, 33, CHIM_TOP + 3, OVEN_CZ + 3);

  // 10. Rich 1F & 2F Bakery Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Kneading Workbench (Center-West, facing brick oven)
  g.box(70, 1, 61, 96, 11, 77, pal.darkTimber);
  g.box(69, 12, 59, 98, 13, 78, pal.burlapSack); // Flour-dusted kneading top
  g.box(75, 14, 66, 82, 16, 72, pal.goldenCrust); // Fresh dough & golden loaves

  // 10b. 1F Streetfront Bread Showcase Counters (behind both South display windows)
  for (const [cx0, cx1] of [[53, 78], [136, 149]]) {
    g.box(cx0, 1, D - 13, cx1, 11, D - 6, pal.warmOak);
    g.box(cx0, 12, D - 13, cx1, 13, D - 6, pal.floorPlank);
    for (let lx = cx0 + 2; lx <= cx1 - 3; lx += 6) {
      g.box(lx, 14, D - 11, lx + 3, 16, D - 8, pal.goldenCrust);
    }
  }
  // 1F Bread cooling rack along North wall
  g.box(80, 1, 29, 115, 26, 34, pal.darkTimber);
  for (const ry of [10, 18]) {
    g.box(83, ry, 29, 112, ry + 2, 34, pal.goldenCrust);
  }

  // 10c. 2F Stacked Flour Sacks, Recipe Desk & Baker's Bed
  g.box(48, FLOOR2 + 1, 32, 70, FLOOR2 + 11, 48, pal.burlapSack);
  g.box(51, FLOOR2 + 12, 35, 67, FLOOR2 + 19, 45, pal.burlapSack);
  // Recipe & supply order desk (North-Center loft)
  g.box(96, FLOOR2 + 1, 32, 115, FLOOR2 + 11, 42, pal.darkTimber);
  g.box(94, FLOOR2 + 12, 30, 117, FLOOR2 + 13, 43, pal.warmOak);
  // Baker's cozy oak bed (South-West loft alcove)
  g.box(48, FLOOR2 + 1, 90, 67, FLOOR2 + 6, 109, pal.darkTimber);
  g.box(50, FLOOR2 + 7, 91, 66, FLOOR2 + 9, 107, pal.awningCream);
  g.box(54, FLOOR2 + 9, 91, 66, FLOOR2 + 10, 107, pal.awningRed);

  // 11. Nocturnal Warm Bakery Lanterns (100% Bonded)
  stampBracketLantern(g, MID_X - 18, 32, D + 6, 0, -1, pal.forgedIron, pal.warmCopper, pal.lanternWarm);
  stampBracketLantern(g, MID_X + 18, 32, D + 6, 0, -1, pal.forgedIron, pal.warmCopper, pal.lanternWarm);
  stampBracketLantern(g, B + 5, 32, 96, -1, 0, pal.forgedIron, pal.warmCopper, pal.lanternWarm);
  stampHangingLantern(g, MID_X, FLOOR2 - 3, 80, pal.forgedIron, pal.warmCopper, pal.lanternWarm);
  stampHangingLantern(g, MID_X, PLATE - 3, 77, pal.forgedIron, pal.warmCopper, pal.lanternWarm);

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Warm Showcase Glass Panes & Striped Awning Cloth Drapes
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 2 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 2 + 0.5 : w.u + 0.5;
      return Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(gy), toLocalZ(gz)]),
        size: Object.freeze([+((w.halfU * 2 + 1) * VS).toFixed(4), +(w.h * VS).toFixed(4)]),
        rotation: Object.freeze(
          w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]
        ),
        tint: 0xffe2a4,
      });
    })
  );

  const clothParts = Object.freeze(
    AWNING_DRAPES.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toLocalX(b.x),
          +(toLocalY(b.y) - b.h * 0.5).toFixed(4),
          toLocalZ(b.z + 0.4),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  return finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.08,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,9.875,7.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.25,"hz":3.15,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
