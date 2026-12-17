/**
 * @file src/content/packs/premises/p3b_c5_prem_golden_crust_brick_oven_bakery.js
 * Phase 3 (Wave P3B22 Seat 4) Standalone Leasable Premises Module:
 * `c5_prem_golden_crust_brick_oven_bakery` - 金壳砖炉面包房
 * (Golden Crust Brick-Oven Bakery).
 *
 * Phase 3 P3B22 Engineering & Brick-Oven Bakery Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Brick-Oven Bakery & Sales Hall (`0.0m`)
 *     to 2F Flour Storage & Baker's Quarters Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with
 *     unobstructed stairwell headroom (`>= 2.60m`) and slab-seated 2F balustrades
 *     (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox` (South
 *     Streetfront Portal `1.90m x 2.50m`, East Flour-Delivery Side Door `1.50m x 2.30m`,
 *     zero glass in passages).
 *  2. Heritage Golden Crust Bakery Silhouette: flush-grounded cut-stone & red-brick
 *     foundation (`bufMinY === 0`, `groundOffsetY === 0`), projecting West domed
 *     red-brick wood-fired bread oven with towering continuous hollow chimney flue
 *     and stacked firewood lean-to, warm cream half-timbered plaster walls, red-and-cream
 *     striped street awnings with hanging cloth valances, wheat-sheaf carved wooden
 *     signboard, 2F shuttered flower-box windows, and terracotta gable roof with dormers.
 *  3. Nocturnal Brick-Oven Hearth & Showcase Glow: warm red-orange brick-oven firebox
 *     embers (`0xff6e24`), warm amber showcase/portico/interior bakery lanterns
 *     (`0xffc864`, all `emissive_lamp`), 12 warm-lit bakery `glassPanes`, 4 striped
 *     awning cloth drapes (`clothParts`, `pin: 'top'`), and static top-level exports
 *     (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`,
 *     `atomicSpec`, `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_prem_golden_crust_brick_oven_bakery';

const VS = 0.10; // 100mm warm red-brick, cream plaster, oak beam & terracotta roof grain
const GRID_W = 124; // 12.40m width (includes projecting West domed brick oven & chimney)
const GRID_H = 106; // 10.60m height (includes towering brick oven flue & terracotta roof)
const GRID_D = 96; // 9.60m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Flour Storage & Baker Loft slab top = 3.40m (1F clear height = 3.20m)
const PLATE = 62; // Terracotta gable roof eave plate = 6.20m (2F clear height = 2.70m)

// Main 2-story bakery footprint
const A = 24; // West wall (projecting domed brick bread oven extends x = 10..26)
const B = 110; // East wall (with side flour-delivery door & interior staircase)
const C = 14; // North rear wall
const D = 80; // South streetfront shopfront wall
const MID_X = Math.floor((A + B) / 2); // 67

// Main South Streetfront Bakery Portal (`1.90m` wide x `2.50m` tall)
const DOOR_HALF_W = 9;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 19 cells = 1.90m
const DOOR_H = 25; // 25 cells = 2.50m

// Projecting West domed red-brick wood-fired bread oven & towering hollow chimney
const OVEN_CX = 19;
const OVEN_CZ = 44;
const CHIM_TOP = 98;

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
  lore: '临街暖白灰泥半木结构的双层砖炉面包房：西侧外凸红砖拱顶柴火大烤炉配高耸贯通空心排烟囱与劈柴棚，南向临街设红白条纹遮阳篷、麦穗木雕悬招与摆满金壳面包的暖光橱窗，东侧十七级橡木楼梯直通二层面粉仓与烘焙师居室。',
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
    +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '西侧红砖拱顶柴火大烤炉与贯通空心排烟囱',
        '临街面包展示橱窗、揉面橡木长案与售卖柜台',
        '东侧十七级橡木阶梯直上二层面粉仓与烘焙师阁楼',
      ]),
    }),
    Object.freeze({
      id: 'second_flour_storage_baker_quarters',
      name: '二层面粉储藏与烘焙师阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_brick_bread_oven',
      kind: 'workstation',
      label: '西侧红砖拱顶柴火面包烤炉',
      approachLocal: makePose(36, GRADE, OVEN_CZ, -Math.PI * 0.5),
      contactLocal: makePose(29, GRADE + 10, OVEN_CZ, -Math.PI * 0.5),
      exitLocal: makePose(38, GRADE, OVEN_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_bakery_portico_lanterns',
      kind: 'hearth_light',
      label: '烤炉暖火与临街门廊提灯',
      approachLocal: makePose(MID_X + 12, GRADE, D + 7, Math.PI),
      contactLocal: makePose(MID_X + 12, GRADE + 14, D + 3, Math.PI),
      exitLocal: makePose(MID_X + 12, GRADE, D + 9, 0),
    }),
    Object.freeze({
      id: 'sock_baker_loft_bed',
      kind: 'bed_rest',
      label: '二层烘焙师居室木床',
      approachLocal: makePose(46, FLOOR2, 62, -Math.PI * 0.5),
      contactLocal: makePose(36, FLOOR2 + 5, 62, -Math.PI * 0.5),
      exitLocal: makePose(48, FLOOR2, 62, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_wheat_signboard',
      kind: 'text_lectern',
      label: '麦穗木雕悬招与每日烤炉价目',
      approachLocal: makePose(MID_X - 15, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X - 15, GRADE + 18, D + 4, Math.PI),
      exitLocal: makePose(MID_X - 15, GRADE, D + 10, 0),
    }),
    Object.freeze({
      id: 'sock_baker_recipe_desk',
      kind: 'clue_desk',
      label: '二层酸种发酵配方与供货账本',
      approachLocal: makePose(66, FLOOR2, 32, Math.PI),
      contactLocal: makePose(66, FLOOR2 + 8, 25, Math.PI),
      exitLocal: makePose(66, FLOOR2, 34, 0),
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
      at: Object.freeze([toLocalX(29), toLocalY(10), toLocalZ(OVEN_CZ)]),
    }),
    Object.freeze({
      id: 'bakery_portico_lanterns',
      kind: 'light',
      socket: 'sock_bakery_portico_lanterns',
      at: Object.freeze([toLocalX(MID_X + 12), toLocalY(20), toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'baker_loft_bed',
      kind: 'rest',
      socket: 'sock_baker_loft_bed',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR2 + 5), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'wheat_signboard',
      kind: 'text',
      socket: 'sock_wheat_signboard',
      at: Object.freeze([toLocalX(MID_X - 15), toLocalY(22), toLocalZ(D + 4)]),
    }),
    Object.freeze({
      id: 'baker_recipe_desk',
      kind: 'clue',
      socket: 'sock_baker_recipe_desk',
      at: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 8), toLocalZ(25)]),
    }),
  ]),
});

// 12 warm bakery shopfront & loft windows (strictly clear of portals, oven & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South streetfront bread display showcase windows (flanking main portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 41, y0: 9, halfU: 8, h: 13, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 93, y0: 9, halfU: 8, h: 13, flower: false, shutter: false }),
  // 2F South shuttered flower-box windows
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 41, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 93, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true, shutter: true }),
  // 1F & 2F North rear facade
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 48, y0: 10, halfU: 5, h: 12, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 82, y0: 10, halfU: 5, h: 12, flower: false, shutter: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 48, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: false, shutter: true }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 82, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: false, shutter: true }),
  // 2F West side window (South of brick oven chimney)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 66, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true, shutter: false }),
  // 1F & 2F East side windows (North of side door, clear of staircase cutout)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 28, y0: 10, halfU: 4, h: 12, flower: false, shutter: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 66, y0: FLOOR2 + 8, halfU: 5, h: 12, flower: true, shutter: false }),
]);

const AWNING_DRAPES = Object.freeze([
  Object.freeze({ x: 37, y: 24, z: D + 6, tint: 0xb8382c, w: 0.78, h: 0.55, phase: 0.2 }),
  Object.freeze({ x: 45, y: 24, z: D + 6, tint: 0xf2e6d2, w: 0.78, h: 0.55, phase: 0.9 }),
  Object.freeze({ x: 89, y: 24, z: D + 6, tint: 0xb8382c, w: 0.78, h: 0.55, phase: 1.7 }),
  Object.freeze({ x: 97, y: 24, z: D + 6, tint: 0xf2e6d2, w: 0.78, h: 0.55, phase: 2.5 }),
]);

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, ironMat, copperMat) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 4);
    const bx1 = Math.max(cx, cx + attachDirX * 4);
    g.box(bx0, cy + 2, cz, bx1, cy + 3, cz, ironMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 4);
    const bz1 = Math.max(cz, cz + attachDirZ * 4);
    g.box(cx, cy + 2, bz0, cx, cy + 3, bz1, ironMat);
  }
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 2, cz + 1, copperMat);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy, cz + 1, 0xffc864, 'emissive_lamp');
  g.box(cx, cy - 2, cz, cx, cy - 2, cz, ironMat);
}

function stampHangingLantern(g, cx, ceilY, cz, ironMat, copperMat) {
  g.box(cx, ceilY - 5, cz, cx, ceilY + 1, cz, ironMat);
  g.box(cx - 1, ceilY - 6, cz - 1, cx + 1, ceilY - 5, cz + 1, copperMat);
  g.box(cx - 1, ceilY - 8, cz - 1, cx + 1, ceilY - 7, cz + 1, 0xffcc6a, 'emissive_lamp');
  g.box(cx, ceilY - 9, cz, cx, ceilY - 9, cz, ironMat);
}

function cutBakeryWindow(g, w, pal) {
  const { axis, wallOuter, inward, u, y0, halfU, h, flower, shutter } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward, wallOuter + inward * 4);
  const d1 = Math.max(wallOuter - inward, wallOuter + inward * 4);
  const mullionPlane = wallOuter + inward;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), pal.cutStone);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), pal.darkTimber);
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, pal.warmOak);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, pal.warmOak);
    if (shutter) {
      g.box(u0 - 4, y0, trimOut, u0 - 2, y1, trimOut, pal.shutterRed);
      g.box(u1 + 2, y0, trimOut, u1 + 4, y1, trimOut, pal.shutterRed);
    }
    if (flower) {
      const boxZ0 = Math.min(trimOut, trimOut - inward * 2);
      const boxZ1 = Math.max(trimOut, trimOut - inward * 2);
      g.box(u0, y0 - 3, boxZ0, u1, y0 - 1, boxZ1, pal.terracotta);
      g.box(u0 + 1, y0, boxZ0, u1 - 1, y0, boxZ1, pal.leafGreen);
      for (let fx = u0 + 1; fx <= u1 - 1; fx += 3) {
        g.box(fx, y0 + 1, trimOut - inward, fx, y0 + 1, trimOut - inward, fx % 2 === 0 ? pal.goldenCrust : pal.shutterRed);
      }
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, pal.cutStone);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, pal.darkTimber);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, pal.darkTimber);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, pal.darkTimber);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, pal.warmOak);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, pal.warmOak);
    if (flower) {
      const boxX0 = Math.min(trimOut, trimOut - inward * 2);
      const boxX1 = Math.max(trimOut, trimOut - inward * 2);
      g.box(boxX0, y0 - 3, u0, boxX1, y0 - 1, u1, pal.terracotta);
      g.box(boxX0, y0, u0 + 1, boxX1, y0, u1 - 1, pal.leafGreen);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Warm Golden Crust Bakery palette (valid VoxelV3SurfaceCraft paint kinds)
  const pal = {
    plinthStone: paint('ashlar', 0x766e64),
    cutStone: paint('ashlar', 0xa69884),
    redBrick: paint('ashlar', 0x9c4836),
    sootBrick: paint('ashlar', 0x623127),
    creamPlaster: paint('plaster', 0xefe3ce),
    darkTimber: paint('timber', 0x523726),
    warmOak: paint('timber', 0x7d583a),
    floorPlank: paint('timber', 0x6c4c34),
    terracotta: paint('tile', 0xa64a32),
    ridgeTile: paint('tile', 0xc46945),
    shutterRed: paint('timber', 0xa6342a),
    awningRed: paint('silk', 0xb8382c),
    awningCream: paint('silk', 0xf2e6d2),
    burlapSack: paint('thatch', 0xdcd0b6),
    goldenCrust: paint('thatch', 0xd49b44),
    leafGreen: paint('thatch', 0x4c7840),
    forgedIron: paint('metal', 0x32353b),
    warmCopper: paint('metal', 0xc47b3b),
  };

  // 1. Flush Grounded Cut-Stone & Brick Foundation Apron (y = 0, bufMinY === 0, groundOffsetY === 0)
  g.box(A - 4, 0, C - 4, B + 5, 0, D + 7, pal.plinthStone);
  g.box(10, 0, 16, A, 0, 60, pal.plinthStone); // Ground pad under West brick oven & firewood lean-to
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, pal.floorPlank);

  // 2. Two-Story Load-Bearing Half-Timbered Bakery Shell
  g.box(A, 1, C, B, 9, D, pal.cutStone); // Cut-stone lower base
  g.box(A, 10, C, B, PLATE, D, pal.creamPlaster); // Warm cream plaster upper walls
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, D - 3);

  // 3. Solid 2F Floor Slab & Interior Tie-Beams (Built BEFORE Staircase!)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, pal.floorPlank);
  for (const bx of [A + 22, MID_X, B - 22]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, D - 3, pal.darkTimber);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, D - 3, pal.darkTimber);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 95..106, width 1.20m)
  // 17 solid oak steps (rise 0.20m, tread 0.30m), top step i=16 reaches y = FLOOR2 (34) flush!
  g.clearBox(94, FLOOR2 - 2, 24, B - 3, FLOOR2 + 1, 60);
  for (let i = 0; i < 17; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 34 (FLOOR2)
    const sz = 58 - i * 2; // 58, 56, ..., 26 -> north edge sz-2 = 24 meets 2F landing z=17..23!
    g.box(95, 1, sz - 2, B - 4, sy, sz, pal.floorPlank);
    // Generous headroom >= 2.60m above every step
    g.clearBox(95, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrade seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(93, FLOOR2 + 1, 24, 93, FLOOR2 + 8, 61, pal.darkTimber);
  g.box(93, FLOOR2 + 1, 61, B - 4, FLOOR2 + 8, 61, pal.darkTimber);

  // 5. Exterior Half-Timber Framing, Striped Street Awnings & Wheat-Sheaf Signboard
  // Horizontal belt beam & vertical half-timber posts
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2, D + 1, pal.darkTimber);
  g.clearBox(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3);
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, pal.floorPlank);
  g.clearBox(94, FLOOR2 - 2, 24, B - 3, FLOOR2 + 1, 60);
  for (let i = 15; i < 17; i += 1) {
    const sy = 2 + i * 2;
    const sz = 58 - i * 2;
    g.box(95, 1, sz - 2, B - 4, sy, sz, pal.floorPlank);
  }
  for (const px of [A, A + 26, MID_X - 12, MID_X + 12, B - 26, B]) {
    g.box(px, 1, D, px + 1, PLATE, D + 1, pal.darkTimber);
    g.box(px, 1, C - 1, px + 1, PLATE, C, pal.darkTimber);
  }
  for (const pz of [C, 38, 60, D]) {
    g.box(A - 1, 1, pz, A, PLATE, pz + 1, pal.darkTimber);
    g.box(B, 1, pz, B + 1, PLATE, pz + 1, pal.darkTimber);
  }

  // Red-and-cream striped shopfront awnings over both South showcase windows (100% bonded to wall!)
  for (const [ax0, ax1] of [[32, 50], [84, 102]]) {
    for (let step = 0; step < 6; step += 1) {
      const ay = 27 - Math.floor(step * 0.5);
      for (let x = ax0; x <= ax1; x += 1) {
        const stripe = Math.floor((x - ax0) / 3) % 2 === 0 ? pal.awningRed : pal.awningCream;
        g.box(x, ay - 1, D + 1 + step, x, ay, D + 1 + step, stripe);
      }
    }
    // Side iron awning support struts into South wall
    g.box(ax0, 24, D, ax0, 26, D + 6, pal.forgedIron);
    g.box(ax1, 24, D, ax1, 26, D + 6, pal.forgedIron);
  }

  // Wheat-sheaf carved wood hanging signboard on South-West portico iron bracket
  g.box(MID_X - 15, 25, D, MID_X - 15, 26, D + 5, pal.forgedIron);
  g.box(MID_X - 15, 23, D + 4, MID_X - 15, 25, D + 4, pal.forgedIron);
  g.box(MID_X - 18, 18, D + 3, MID_X - 12, 23, D + 5, pal.warmOak);
  g.box(MID_X - 16, 19, D + 5, MID_X - 14, 22, D + 5, pal.goldenCrust);

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Streetfront Bakery Portal (`1.90m` wide x `2.50m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, pal.cutStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, pal.cutStone);
  g.box(MID_X - DOOR_HALF_W - 3, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 3, D + 3, pal.darkTimber);

  // 6b. East Side Flour-Delivery Door (`1.50m` wide x `2.30m` tall, South of staircase)
  g.clearBox(B - 4, 1, 62, B + 4, 23, 76);
  g.box(B, 1, 60, B + 1, 24, 61, pal.darkTimber);
  g.box(B, 1, 77, B + 1, 24, 78, pal.darkTimber);
  g.box(B, 24, 59, B + 2, 26, 79, pal.darkTimber);

  // 7. Twelve Warm Bakery Shopfront & Loft Windows
  for (const w of WINDOW_BAYS) {
    cutBakeryWindow(g, w, pal);
  }

  // 8. Projecting West Domed Red-Brick Wood-Fired Bread Oven, Towering Hollow Flue & Firewood Lean-To
  // 8a. Grounded cut-stone & red-brick hearth base (x = 11..28, z = 34..54, y = 1..10)
  g.box(11, 1, 34, 28, 9, 54, pal.redBrick);
  g.box(10, 1, 33, 25, 4, 55, pal.cutStone);
  // Stepped hemispherical red-brick bread oven dome (y = 10..23, 100% 6-connected)
  for (let dy = 0; dy <= 12; dy += 1) {
    const inset = Math.floor(dy * 0.55);
    g.box(11 + inset, 10 + dy, 34 + inset, 27 - Math.floor(inset * 0.3), 10 + dy, 54 - inset, pal.redBrick);
  }
  // Towering red-brick chimney stack rising straight from oven crown to CHIM_TOP = 98
  g.box(14, 18, OVEN_CZ - 5, 24, CHIM_TOP - 2, OVEN_CZ + 5, pal.redBrick);
  g.box(13, CHIM_TOP - 2, OVEN_CZ - 6, 25, CHIM_TOP, OVEN_CZ + 6, pal.cutStone);
  // Open arched bread-oven mouth facing into 1F bakery kitchen (x = 24..29, z = 40..48, y = 10..16)
  g.clearBox(18, 10, OVEN_CZ - 4, 29, 16, OVEN_CZ + 4);
  g.box(27, 10, OVEN_CZ - 5, 29, 17, OVEN_CZ - 4, pal.sootBrick);
  g.box(27, 10, OVEN_CZ + 4, 29, 17, OVEN_CZ + 5, pal.sootBrick);
  g.box(27, 17, OVEN_CZ - 5, 29, 18, OVEN_CZ + 5, pal.sootBrick);
  // Warm red-orange glowing wood-fired oven embers inside oven chamber (grounded on y = 9)
  g.box(19, 10, OVEN_CZ - 3, 23, 11, OVEN_CZ + 3, 0xff6e24, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue all the way to sky
  g.clearBox(17, 14, OVEN_CZ - 2, 21, CHIM_TOP + 2, OVEN_CZ + 2);

  // 8b. Grounded Firewood Lean-To Rack against North-West exterior wall (x = 12..23, z = 18..31)
  g.box(13, 0, 18, 14, 13, 19, pal.darkTimber);
  g.box(13, 0, 30, 14, 13, 31, pal.darkTimber);
  g.box(12, 13, 17, 24, 15, 32, pal.terracotta);
  g.box(15, 1, 20, 23, 9, 29, pal.warmOak); // Stacked firewood logs

  // 9. Terracotta-Tile Gable Roof + Twin South Roof Dormers (100% 6-Connected!)
  const roofX0 = A - 5; // 19
  const roofX1 = B + 5; // 115
  const roofZ0 = C - 5; // 9
  const roofZ1 = D + 5; // 85
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 47
  const roofRise = 26;
  // Solid attic tie deck at y = PLATE
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, pal.darkTimber);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.46);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    // West & East cream-plaster gable walls
    g.box(A, y, rz0, A + 2, y, rz1, pal.creamPlaster);
    g.box(B - 2, y, rz0, B, y, rz1, pal.creamPlaster);
    // North & South terracotta roof pitches (4 cells thick for guaranteed face overlap)
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 3, rz1), pal.terracotta);
    g.box(roofX0, y, Math.max(rz1 - 3, rz0), roofX1, y, rz1, pal.terracotta);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 1, roofX1, ridgeY + 2, midZ + 1, pal.ridgeTile);

  // Twin South Roof Dormers (bonded directly into roof slope)
  for (const dx of [46, 88]) {
    g.box(dx - 5, PLATE + 1, D - 10, dx + 5, PLATE + 12, D - 1, pal.creamPlaster);
    g.clearBox(dx - 3, PLATE + 4, D - 6, dx + 3, PLATE + 9, D);
    g.box(dx, PLATE + 4, D - 2, dx, PLATE + 9, D - 2, pal.darkTimber);
    g.box(dx - 7, PLATE + 12, D - 12, dx + 7, PLATE + 14, D + 1, pal.terracotta);
  }
  // Re-ensure West chimney hollow flue stays 100% open to sky through roof overhang
  g.clearBox(17, 14, OVEN_CZ - 2, 21, CHIM_TOP + 2, OVEN_CZ + 2);

  // 10. Rich 1F & 2F Bakery Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Kneading Workbench (Center-West, facing brick oven)
  g.box(44, 1, 38, 60, 7, 48, pal.darkTimber);
  g.box(43, 8, 37, 61, 8, 49, pal.burlapSack); // Flour-dusted kneading top
  g.box(47, 9, 41, 51, 10, 45, pal.goldenCrust); // Fresh dough & golden loaves

  // 10b. 1F Streetfront Bread Showcase Counters (behind both South display windows)
  for (const [cx0, cx1] of [[33, 49], [85, 93]]) {
    g.box(cx0, 1, D - 8, cx1, 7, D - 4, pal.warmOak);
    g.box(cx0, 8, D - 8, cx1, 8, D - 4, pal.floorPlank);
    for (let lx = cx0 + 1; lx <= cx1 - 2; lx += 4) {
      g.box(lx, 9, D - 7, lx + 2, 10, D - 5, pal.goldenCrust);
    }
  }
  // 1F Bread cooling rack along North wall
  g.box(50, 1, 18, 72, 16, 21, pal.darkTimber);
  for (const ry of [6, 11]) {
    g.box(52, ry, 18, 70, ry + 1, 21, pal.goldenCrust);
  }

  // 10c. 2F Stacked Flour Sacks, Recipe Desk & Baker's Bed
  g.box(30, FLOOR2 + 1, 20, 44, FLOOR2 + 7, 30, pal.burlapSack);
  g.box(32, FLOOR2 + 8, 22, 42, FLOOR2 + 12, 28, pal.burlapSack);
  // Recipe & supply order desk (North-Center loft)
  g.box(60, FLOOR2 + 1, 20, 72, FLOOR2 + 7, 26, pal.darkTimber);
  g.box(59, FLOOR2 + 8, 19, 73, FLOOR2 + 8, 27, pal.warmOak);
  // Baker's cozy oak bed (South-West loft alcove)
  g.box(30, FLOOR2 + 1, 56, 42, FLOOR2 + 4, 68, pal.darkTimber);
  g.box(31, FLOOR2 + 5, 57, 41, FLOOR2 + 6, 67, pal.awningCream);
  g.box(34, FLOOR2 + 6, 57, 41, FLOOR2 + 6, 67, pal.awningRed);

  // 11. Nocturnal Warm Bakery Lanterns (100% Bonded)
  stampBracketLantern(g, MID_X - 11, 20, D + 4, 0, -1, pal.forgedIron, pal.warmCopper);
  stampBracketLantern(g, MID_X + 11, 20, D + 4, 0, -1, pal.forgedIron, pal.warmCopper);
  stampBracketLantern(g, B + 3, 20, 60, -1, 0, pal.forgedIron, pal.warmCopper);
  stampHangingLantern(g, MID_X, FLOOR2 - 2, 50, pal.forgedIron, pal.warmCopper);
  stampHangingLantern(g, MID_X, PLATE - 2, 48, pal.forgedIron, pal.warmCopper);

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Warm Showcase Glass Panes & Striped Awning Cloth Drapes
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 1.5 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 1.5 + 0.5 : w.u + 0.5;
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
          toLocalZ(b.z + 0.25),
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
