/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_three_story_banquet_grand_tavern.js
 * Phase 3 (Wave P3B18 Seat 2) Standalone Civic Landmark Module:
 * `c1_civic_three_story_banquet_grand_tavern` - 三层宴会大酒馆
 * (Three-Story Banquet Grand Tavern).
 *
 * Phase 3 P3B18 Engineering & Banquet Tavern Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Grand Tavern Hall (`0.0m`),
 *     2F Banquet Gallery (`3.50m`), and 3F Guest Quarters & VIP Overlook (`7.00m`)
 *     via two continuous 14-step solid oak interior staircases (`1.50m` wide,
 *     rise `0.25m`, tread `0.375m`, overlapping treads) with generous stairwell
 *     cutouts (`>= 3.00m` headroom everywhere), plus wide unobstructed portals
 *     carved via `g.clearBox` (South Grand Portal `2.625m x 2.75m`, Rear North
 *     Kitchen Delivery Door `1.875m x 2.50m`, 2F & 3F South Balcony Doors
 *     `1.875m x 2.625m`, zero glass in passages, `detached_cells = 0`).
 *  2. Heritage Three-Story Banquet Tavern Silhouette: flush-grounded ashlar
 *     foundation (`bufMinY === 0`, `groundOffsetY === 0`), 1F coursed limestone
 *     & stepped piers with South stone-arched portico and gilded signboard,
 *     2F & 3F warm cream half-timbered plaster walls with wrap-around projecting
 *     vermilion-railed balconies and sloped slate-teal flying eave skirts, rear
 *     stepped brick chimney with continuous hollow flue and sunken wine-cellar
 *     bulkhead, and hip-and-gable crown roof with gold finials and twin dormers.
 *  3. Nocturnal Warm Glow & Anchored Banners: 16 through-wall framed lattice
 *     windows with warm amber `glassPanes`, grounded portico/balcony/interior
 *     warm amber lanterns (`emissive_lamp`) and 1F hearth embers, 4 anchored
 *     crimson/gold banquet banners (`clothParts`, `pin: 'top'`), and static
 *     top-level exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_three_story_banquet_grand_tavern';

const VS = 0.125; // 125mm crisp civic ashlar, half-timber plaster & slate tile grain
const GRID_W = 144; // 18.00m total width (including wrap-around balconies & flying eaves)
const GRID_H = 128; // 16.00m total height (including crown roof finials & brick chimney)
const GRID_D = 124; // 15.50m total depth (including South portico, rear chimney & bulkhead)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 28; // 2F Banquet Gallery slab top = 3.50m (1F clear height = 3.25m)
const FLOOR3 = 56; // 3F Guest Quarters & VIP Overlook slab top = 7.00m (2F clear height = 3.25m)
const PLATE = 82; // 3F wall plate / crown roof eave = 10.25m (3F clear height = 3.125m)

// Main three-story load-bearing footprint (13.00m x 9.50m)
const A = 20; // West wall outer face
const B = 124; // East wall outer face
const C = 22; // North rear wall outer face
const D = 98; // South front wall outer face
const MID_X = Math.floor((A + B) / 2); // 72

// Main South Grand Banquet Portal (`2.625m` wide x `2.75m` tall)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.625m
const DOOR_H = 22; // 22 cells = 2.75m

// Rear stepped brick chimney (North-Center, continuous hollow flue from hearth to sky)
const CHIM_X0 = 64;
const CHIM_X1 = 80;
const CHIM_Z0 = 13;
const CHIM_TOP = 118;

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
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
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
  lore: '三层石基半木宴会大酒馆：一层灰岩拱门迎宾大酒堂配暖火壁炉与橡木酒柜，二层环廊雅宴厅与三层观景客房由双跑实木楼梯贯通，外挑朱漆环廊、飞檐黛瓦与入夜暖窗灯火映照长街。',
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
    +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
    +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4),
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '石拱正门廊与橡木宴会大桌',
        '北侧暖炉烤膛与贯穿屋顶空心砖砌烟道',
        '西侧十四级实木阶梯直上二楼环廊雅宴厅',
      ]),
    }),
    Object.freeze({
      id: 'banquet_second_gallery',
      name: '二楼环廊雅宴厅',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '中央红绸长宴席与南向环廊观景门',
        '东侧十四级实木阶梯直上三楼观景客房层',
      ]),
    }),
    Object.freeze({
      id: 'banquet_third_guest_suites',
      name: '三楼观景客房主厅',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_tavern_hearth_kitchen',
      kind: 'workstation',
      label: '酒馆后厨炙烤壁炉',
      approachLocal: makePose(MID_X, GRADE, C + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 6, C + 6, Math.PI),
      exitLocal: makePose(MID_X, GRADE, C + 16, 0),
    }),
    Object.freeze({
      id: 'sock_upper_guest_bed',
      kind: 'bed_rest',
      label: '三楼雅间客房软榻',
      approachLocal: makePose(A + 24, FLOOR3, C + 21, -Math.PI * 0.5),
      contactLocal: makePose(A + 13, FLOOR3 + 5, C + 21, -Math.PI * 0.5),
      exitLocal: makePose(A + 25, FLOOR3, C + 21, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_portico_banquet_lanterns',
      kind: 'hearth_light',
      label: '门廊与环廊灯火',
      approachLocal: makePose(MID_X + 16, GRADE, D + 13, Math.PI),
      contactLocal: makePose(MID_X + 16, GRADE + 8, D + 10, Math.PI),
      exitLocal: makePose(MID_X + 16, GRADE, D + 15, 0),
    }),
    Object.freeze({
      id: 'sock_banquet_tavern_signboard',
      kind: 'text_lectern',
      label: '金漆宴会酒馆招牌与告示',
      approachLocal: makePose(MID_X, GRADE, D + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 10, D + 11, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D + 16, 0),
    }),
    Object.freeze({
      id: 'sock_banquet_guest_ledger',
      kind: 'clue_desk',
      label: '酒馆吧台宾客登记名册',
      approachLocal: makePose(B - 24, GRADE, C + 24, Math.PI * 0.5),
      contactLocal: makePose(B - 19, GRADE + 9, C + 24, Math.PI * 0.5),
      exitLocal: makePose(B - 26, GRADE, C + 24, -Math.PI * 0.5),
    }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(6), toLocalZ(C + 5)]),
    }),
    Object.freeze({
      id: 'upper_guest_bed',
      kind: 'rest',
      socket: 'sock_upper_guest_bed',
      at: Object.freeze([toLocalX(A + 13), toLocalY(FLOOR3 + 5), toLocalZ(C + 21)]),
    }),
    Object.freeze({
      id: 'portico_banquet_lanterns',
      kind: 'light',
      socket: 'sock_portico_banquet_lanterns',
      at: Object.freeze([toLocalX(MID_X + 16), toLocalY(FLOOR2 - 6), toLocalZ(D + 11)]),
    }),
    Object.freeze({
      id: 'banquet_tavern_signboard',
      kind: 'text',
      socket: 'sock_banquet_tavern_signboard',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 - 5), toLocalZ(D + 11)]),
    }),
    Object.freeze({
      id: 'banquet_guest_ledger',
      kind: 'clue',
      socket: 'sock_banquet_guest_ledger',
      at: Object.freeze([toLocalX(B - 19), toLocalY(9), toLocalZ(C + 24)]),
    }),
  ]),
});

// Static window and banner metadata computed from grid geometry for zero-drift channel output
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (flanking grand portico)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 16, y0: GRADE + 8, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 16, y0: GRADE + 8, halfU: 5, h: 12 }),
  // 2F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 16, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 16, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
  // 3F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 16, y0: FLOOR3 + 7, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 16, y0: FLOOR3 + 7, halfU: 5, h: 12 }),
  // 2F & 3F North rear facade (flanking stepped brick chimney)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 22, y0: FLOOR2 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 22, y0: FLOOR2 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 22, y0: FLOOR3 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 22, y0: FLOOR3 + 7, halfU: 5, h: 11 }),
  // 1F, 2F, 3F West & East side facades (clear of interior stairwells)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 18, y0: GRADE + 8, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 18, y0: GRADE + 8, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 18, y0: FLOOR2 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 18, y0: FLOOR2 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 18, y0: FLOOR3 + 7, halfU: 5, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 18, y0: FLOOR3 + 7, halfU: 5, h: 11 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: A + 14, y: FLOOR3 - 3, z: D + 8, tint: 0xa62626, w: 0.95, h: 2.1, phase: 0.25 }),
  Object.freeze({ x: B - 14, y: FLOOR3 - 3, z: D + 8, tint: 0xa62626, w: 0.95, h: 2.1, phase: 1.55 }),
  Object.freeze({ x: MID_X - 18, y: PLATE - 3, z: D + 7, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 2.6 }),
  Object.freeze({ x: MID_X + 18, y: PLATE - 3, z: D + 7, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 3.7 }),
]);

function stampKneeBrace(g, x0, y0, z0, x1, y1, z1, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x, y, z, x + 1, y + 1, z + 1, mat);
  }
}

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, darkOak, goldTrim) {
  // Solidly connect lantern bracket arm to adjacent pillar/wall so detached_cells === 0
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 4);
    const bx1 = Math.max(cx, cx + attachDirX * 4);
    g.box(bx0, cy + 2, cz, bx1, cy + 3, cz, darkOak);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 4);
    const bz1 = Math.max(cz, cz + attachDirZ * 4);
    g.box(cx, cy + 2, bz0, cx, cy + 3, bz1, darkOak);
  }
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 2, cz + 1, darkOak);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy, cz + 1, 0xffc864, 'emissive_lamp');
  g.box(cx, cy - 2, cz, cx, cy - 2, cz, goldTrim);
}

function stampHangingChandelier(g, cx, ceilY, cz, darkOak, goldTrim) {
  // Continuous solid drop rod from ceiling beam down to chandelier ring
  g.box(cx, ceilY - 6, cz, cx, ceilY + 1, cz, darkOak);
  g.box(cx - 4, ceilY - 7, cz - 1, cx + 4, ceilY - 6, cz + 1, darkOak);
  g.box(cx - 1, ceilY - 7, cz - 4, cx + 1, ceilY - 6, cz + 4, darkOak);
  g.box(cx - 1, ceilY - 7, cz - 1, cx + 1, ceilY - 6, cz + 1, goldTrim);
  for (const [ox, oz] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
    g.box(cx + ox, ceilY - 5, cz + oz, cx + ox, ceilY - 4, cz + oz, 0xffd27a, 'emissive_lamp');
  }
}

function cutWindowBay(g, w, frameMat, mullionMat, sillMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward, wallOuter + inward * 4);
  const d1 = Math.max(wallOuter - inward, wallOuter + inward * 4);
  const mullionPlane = wallOuter + inward;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), frameMat);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, mullionMat);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, mullionMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, frameMat);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, mullionMat);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, mullionMat);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Heritage three-story banquet tavern palette (valid VoxelV3SurfaceCraft paint kinds)
  const plinthStone = paint('ashlar', 0x524e49);
  const baseAshlar = paint('ashlar', 0x787268);
  const trimStone = paint('ashlar', 0xa69b89);
  const warmPlaster = paint('plaster', 0xe4d5bc);
  const upperPlaster = paint('plaster', 0xeadcc4);
  const vermilion = paint('timber', 0x8e2b22);
  const darkOak = paint('timber', 0x4a3122);
  const floorPlank = paint('timber', 0x6c4c34);
  const goldTrim = paint('metal', 0xc9963b);
  const darkIron = paint('metal', 0x3b3d42);
  const roofTile = paint('tile', 0x2d434e);
  const ridgeTile = paint('tile', 0xb88635);
  const chimneyBrick = paint('ashlar', 0x864c3c);
  const banquetCloth = paint('silk', 0x9b2a26);
  const linenQuilt = paint('silk', 0xe8dfd0);

  // 1. Flush Grounded Stone Foundation & Apron (y = 0, bufMinY === 0, groundOffsetY === 0)
  g.box(A - 4, 0, C - 4, B + 4, 0, D + 10, plinthStone);
  g.box(A - 1, 0, C - 1, B + 1, 0, D + 1, trimStone);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, floorPlank);

  // 2. Three-Story Load-Bearing Exterior Shell (3 cells thick: A..A+2, B-2..B, C..C+2, D-2..D)
  g.box(A, 1, C, B, FLOOR2 - 1, D, baseAshlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D, warmPlaster);
  g.box(A, FLOOR3, C, B, PLATE, D, upperPlaster);
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, D - 3);

  // 3. Solid 2F & 3F Floor Slabs + Cantilevered Wrap-Around Balconies FIRST (before staircases!)
  const galleryTiers = [
    { deckY: FLOOR2, topY: FLOOR3 - 1, out: 6 },
    { deckY: FLOOR3, topY: PLATE - 1, out: 5 },
  ];
  for (const tier of galleryTiers) {
    const { deckY, topY, out } = tier;
    // Cantilevered oak gallery deck (South, West, East) + continuous interior slab
    g.box(A - out, deckY - 1, C + 2, B + out, deckY, D + out, darkOak);
    g.box(A + 3, deckY - 1, C + 3, B - 3, deckY, D - 3, floorPlank);

    // South balustrade (spaced every 8 cells for crisp silhouette & clean vertex budget)
    g.box(A - out, deckY + 6, D + out, B + out, deckY + 7, D + out, vermilion);
    g.box(A - out, deckY + 1, D + out, B + out, deckY + 2, D + out, darkOak);
    for (let x = A - out; x <= B + out; x += 8) {
      g.box(x, deckY + 1, D + out, x, deckY + 6, D + out, vermilion);
    }
    // West & East balustrades
    for (const sideX of [A - out, B + out]) {
      g.box(sideX, deckY + 6, C + 2, sideX, deckY + 7, D + out, vermilion);
      g.box(sideX, deckY + 1, C + 2, sideX, deckY + 2, D + out, darkOak);
      for (let z = C + 4; z <= D + out; z += 8) {
        g.box(sideX, deckY + 1, z, sideX, deckY + 6, z, vermilion);
      }
    }

    // Balcony vermilion pillars & supporting knee braces
    for (const px of [A - out + 1, A + 24, MID_X - 16, MID_X + 16, B - 24, B + out - 1]) {
      g.box(px, deckY + 1, D + out - 1, px + 1, topY, D + out, vermilion);
      stampKneeBrace(g, px, deckY - 6, D + 1, px, deckY - 1, D + out - 1, darkOak);
    }
    for (const pz of [C + 10, C + 36, D - 14]) {
      g.box(A - out, deckY + 1, pz, A - out + 1, topY, pz + 1, vermilion);
      stampKneeBrace(g, A - 1, deckY - 6, pz, A - out + 1, deckY - 1, pz, darkOak);
      g.box(B + out - 1, deckY + 1, pz, B + out, topY, pz + 1, vermilion);
      stampKneeBrace(g, B + 1, deckY - 6, pz, B + out - 1, deckY - 1, pz, darkOak);
    }

    // Sloped intermediate flying slate-teal tile eave skirt (3-cell vertical overlap -> 100% 6-connected)
    for (let step = 0; step < 4; step += 1) {
      const ey = deckY - Math.floor(step * 0.5);
      const ex = out + 1 + step;
      g.box(A - ex, ey - 1, D + out + step, B + ex, ey + 1, D + out + step, roofTile);
      g.box(A - ex, ey - 1, C - 1 - step, B + ex, ey + 1, C - 1 - step, roofTile);
      g.box(A - out - step, ey - 1, C - 1 - step, A - out - step, ey + 1, D + out + step, roofTile);
      g.box(B + out + step, ey - 1, C - 1 - step, B + out + step, ey + 1, D + out + step, roofTile);
    }
    // Corner golden ridge accents bonded directly onto eave corners
    for (const cx of [A - out - 3, B + out + 3]) {
      for (const cz of [C - 4, D + out + 3]) {
        g.box(cx - 1, deckY - 1, cz - 1, cx + 1, deckY + 1, cz + 1, ridgeTile);
      }
    }
  }

  // Interior tie-beams & vermilion structural columns
  for (const bx of [A + 26, MID_X, B - 26]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, D - 3, darkOak);
    g.box(bx - 1, FLOOR3 - 2, C + 3, bx + 1, FLOOR3 - 2, D - 3, darkOak);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, D - 3, darkOak);
  }
  for (const cx of [A + 26, B - 26]) {
    for (const cz of [C + 22, D - 22]) {
      g.box(cx - 1, 1, cz - 1, cx + 1, PLATE - 1, cz + 1, vermilion);
      g.box(cx - 2, 1, cz - 2, cx + 2, 2, cz + 2, trimStone);
    }
  }

  // 4. Continuous Walkable Interior Staircases (Built AFTER Floor Slabs & Galleries!)
  // 4a. 1F -> 2F Staircase (West interior bay: x = 24..35, 1.50m wide, 14 steps climbing north from z=68 to z=40)
  // Step rise = 2 cells (0.25m), tread = 3 cells (0.375m), top step i=13 reaches y=FLOOR2 (28) flush with 2F!
  g.clearBox(A + 4, FLOOR2 - 2, C + 18, A + 16, FLOOR2 + 1, C + 52);
  for (let i = 0; i < 14; i += 1) {
    const sy = 2 + i * 2; // top voxel y = 2, 4, 6, ..., 28 (FLOOR2)
    const sz = C + 46 - i * 2; // 68, 66, ..., 42 -> north edge sz-2 = 40 meets 2F landing z=39!
    g.box(A + 4, 1, sz - 2, A + 15, sy, sz, floorPlank);
    // Clear generous headroom (>= 3.0m) above every step
    g.clearBox(A + 4, sy + 1, sz - 2, A + 15, FLOOR2 + 24, sz);
  }
  // 2F stairwell safety balustrades (East & South edges; North top entry z=25..39 wide open)
  g.box(A + 17, FLOOR2 + 1, C + 18, A + 17, FLOOR2 + 7, C + 53, vermilion);
  g.box(A + 4, FLOOR2 + 1, C + 53, A + 17, FLOOR2 + 7, C + 53, vermilion);

  // 4b. 2F -> 3F Staircase (East interior bay: x = 109..120, 1.50m wide, 14 steps climbing north from z=68 to z=40)
  // Step rise = 2 cells (0.25m), tread = 3 cells (0.375m), top step i=13 reaches y=FLOOR3 (56) flush with 3F!
  g.clearBox(B - 16, FLOOR3 - 2, C + 18, B - 4, FLOOR3 + 1, C + 52);
  for (let i = 0; i < 14; i += 1) {
    const sy = FLOOR2 + 2 + i * 2; // top voxel y = 30, 32, ..., 56 (FLOOR3)
    const sz = C + 46 - i * 2; // 68, 66, ..., 42 -> north edge sz-2 = 40 meets 3F landing z=39!
    g.box(B - 15, FLOOR2 + 1, sz - 2, B - 4, sy, sz, floorPlank);
    // Clear generous headroom (>= 3.0m) above every step
    g.clearBox(B - 15, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 3F stairwell safety balustrades (West & South edges; North top entry z=25..39 wide open)
  g.box(B - 17, FLOOR3 + 1, C + 18, B - 17, FLOOR3 + 7, C + 53, vermilion);
  g.box(B - 17, FLOOR3 + 1, C + 53, B - 4, FLOOR3 + 7, C + 53, vermilion);

  // 5. Exterior Stepped Stone Piers, Half-Timber Framing & Grand South Portico
  for (const px of [A + 2, A + 32, MID_X - 16, MID_X + 16, B - 32, B - 2]) {
    g.box(px - 1, 0, D + 1, px + 1, FLOOR2 - 1, D + 2, baseAshlar);
    g.box(px - 2, 0, D + 1, px + 2, 4, D + 2, trimStone);
    g.box(px - 1, FLOOR2, D, px + 1, PLATE, D + 1, darkOak);
  }
  for (const px of [A + 2, A + 34, B - 34, B - 2]) {
    g.box(px - 1, 0, C - 2, px + 1, FLOOR2 - 1, C - 1, baseAshlar);
    g.box(px - 1, FLOOR2, C - 1, px + 1, PLATE, C, darkOak);
  }
  for (const pz of [C + 2, C + 26, D - 26, D - 2]) {
    g.box(A - 2, 0, pz - 1, A - 1, FLOOR2 - 1, pz + 1, baseAshlar);
    g.box(B + 1, 0, pz - 1, B + 2, FLOOR2 - 1, pz + 1, baseAshlar);
    g.box(A - 1, FLOOR2, pz - 1, A, PLATE, pz + 1, darkOak);
    g.box(B, FLOOR2, pz - 1, B + 1, PLATE, pz + 1, darkOak);
  }

  // Grand South Banquet Portal (unobstructed walkthrough via g.clearBox, zero glass)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, trimStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, trimStone);
  g.box(MID_X - DOOR_HALF_W - 2, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 3, D + 2, trimStone);
  g.box(MID_X - 2, DOOR_H + 1, D + 1, MID_X + 2, DOOR_H + 4, D + 3, goldTrim);

  // Projecting South Portico with twin vermilion columns & gilded signboard
  for (const sx of [-16, 16]) {
    g.box(MID_X + sx - 2, 0, D + 6, MID_X + sx + 2, 3, D + 10, trimStone);
    g.box(MID_X + sx - 1, 4, D + 7, MID_X + sx + 1, FLOOR2 - 1, D + 9, vermilion);
    stampKneeBrace(g, MID_X + sx, FLOOR2 - 8, D + 8, MID_X + sx, FLOOR2 - 2, D + 2, darkOak);
  }
  g.box(MID_X - 19, FLOOR2 - 2, D + 1, MID_X + 19, FLOOR2, D + 11, darkOak);
  g.box(MID_X - 11, FLOOR2 - 7, D + 9, MID_X + 11, FLOOR2 - 2, D + 10, vermilion);
  g.box(MID_X - 9, FLOOR2 - 6, D + 11, MID_X + 9, FLOOR2 - 3, D + 11, goldTrim);

  // 2F & 3F South Balcony Walk-Out Doors (unobstructed via g.clearBox, zero glass)
  for (const floorY of [FLOOR2, FLOOR3]) {
    g.clearBox(MID_X - 7, floorY + 1, D - 3, MID_X + 7, floorY + 21, D + 3);
    g.box(MID_X - 8, floorY + 1, D, MID_X - 8, floorY + 21, D + 1, vermilion);
    g.box(MID_X + 8, floorY + 1, D, MID_X + 8, floorY + 21, D + 1, vermilion);
    g.box(MID_X - 8, floorY + 22, D, MID_X + 8, floorY + 23, D + 1, darkOak);
  }

  // 6. Rear North Facade: Kitchen Delivery Door, Wine Cellar Bulkhead & Tall Hollow Brick Chimney
  g.clearBox(40, 1, C - 4, 54, 20, C + 4);
  g.box(38, 1, C - 1, 39, 21, C, darkOak);
  g.box(55, 1, C - 1, 56, 21, C, darkOak);
  g.box(37, 21, C - 2, 57, 22, C, darkOak);
  g.box(36, 23, C - 6, 58, 24, C, roofTile);
  stampKneeBrace(g, 39, 16, C - 1, 39, 22, C - 5, darkOak);
  stampKneeBrace(g, 55, 16, C - 1, 55, 22, C - 5, darkOak);

  // Half-sunken stone wine-cellar bulkhead (East-North rear, grounded flush to y = 0)
  g.box(92, 0, C - 9, 110, 2, C, plinthStone);
  for (let dz = 0; dz <= 8; dz += 1) {
    const sy = 2 + Math.round((dz / 8) * 6);
    g.box(92, 0, C - 9 + dz, 93, sy, C - 9 + dz, baseAshlar);
    g.box(109, 0, C - 9 + dz, 110, sy, C - 9 + dz, baseAshlar);
    g.box(94, 0, C - 9 + dz, 108, sy, C - 9 + dz, dz % 3 === 0 ? darkOak : floorPlank);
  }

  // Heavy Stepped Brick Kitchen Chimney with Real Continuous Hollow Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 2, baseAshlar);
  g.box(CHIM_X0 + 2, FLOOR2, CHIM_Z0 + 1, CHIM_X1 - 2, FLOOR3 - 1, C + 1, chimneyBrick);
  g.box(CHIM_X0 + 3, FLOOR3, CHIM_Z0 + 2, CHIM_X1 - 3, CHIM_TOP - 2, C, chimneyBrick);
  g.box(CHIM_X0 + 1, CHIM_TOP - 2, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP, C + 1, trimStone);
  for (const bandY of [FLOOR2 - 1, FLOOR3 - 1, PLATE - 1]) {
    g.box(CHIM_X0 + 1, bandY, CHIM_Z0, CHIM_X1 - 1, bandY + 1, C + 1, trimStone);
  }
  // Open hearth firebox facing 1F interior + continuous vertical hollow flue
  g.clearBox(MID_X - 4, 1, C - 2, MID_X + 4, 11, C + 4);
  g.box(MID_X - 5, 1, C + 2, MID_X - 4, 12, C + 5, trimStone);
  g.box(MID_X + 4, 1, C + 2, MID_X + 5, 12, C + 5, trimStone);
  g.box(MID_X - 6, 12, C + 2, MID_X + 6, 13, C + 6, darkOak);
  g.box(MID_X - 3, 1, C - 1, MID_X + 3, 1, C + 1, darkIron);
  g.box(MID_X - 2, 2, C, MID_X + 2, 3, C + 1, 0xff8c32, 'emissive_lamp');

  // 7. Sixteen Through-Wall Framed Lattice Windows
  for (const w of WINDOW_BAYS) {
    cutWindowBay(g, w, vermilion, darkOak, trimStone);
  }

  // 8. Grand Hip-and-Gable Crown Roof (2:1 Z-inset with 3-cell shell overlap -> closed ridge, 0 detached_cells!)
  const roofX0 = A - 7;
  const roofX1 = B + 7;
  const roofZ0 = C - 5;
  const roofZ1 = D + 7;
  const roofRise = 22;
  // Continuous 3F ceiling attic deck at y = PLATE so crown roof sits 100% bonded on main shell
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, darkOak);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const rx0 = roofX0 + dy;
    const rx1 = roofX1 - dy;
    const rz0 = roofZ0 + dy * 2;
    const rz1 = roofZ1 - dy * 2;
    if (rx0 > rx1 || rz0 > rz1) break;
    const y = PLATE + dy;
    g.box(rx0, y, rz0, rx1, y, rz1, roofTile);
    if (rx1 - rx0 > 6 && rz1 - rz0 > 6) {
      g.clearBox(rx0 + 3, y, rz0 + 3, rx1 - 3, y, rz1 - 3);
    }
  }
  // Golden ridge beam & ornate roof finials
  const ridgeZ = Math.floor((roofZ0 + roofZ1) * 0.5);
  const ridgeY = PLATE + roofRise;
  g.box(roofX0 + roofRise, ridgeY, ridgeZ - 1, roofX1 - roofRise, ridgeY + 2, ridgeZ + 1, ridgeTile);
  for (const fx of [roofX0 + roofRise, roofX1 - roofRise]) {
    g.box(fx - 1, ridgeY + 1, ridgeZ - 1, fx + 1, ridgeY + 5, ridgeZ + 1, goldTrim);
  }
  g.box(MID_X - 2, ridgeY + 1, ridgeZ - 2, MID_X + 2, ridgeY + 5, ridgeZ + 2, goldTrim);
  g.box(MID_X, ridgeY + 6, ridgeZ, MID_X, ridgeY + 9, ridgeZ, goldTrim);

  // Twin South Roof Dormers (bonded directly into the 1:1 roof slope)
  for (const dx of [MID_X - 24, MID_X + 24]) {
    g.box(dx - 5, PLATE + 1, D - 10, dx + 5, PLATE + 13, D, upperPlaster);
    g.clearBox(dx - 3, PLATE + 4, D - 6, dx + 3, PLATE + 10, D + 1);
    g.box(dx, PLATE + 4, D - 1, dx, PLATE + 10, D - 1, darkOak);
    g.box(dx - 7, PLATE + 13, D - 12, dx + 7, PLATE + 15, D + 2, roofTile);
    g.box(dx - 5, PLATE + 15, D - 10, dx + 5, PLATE + 16, D, ridgeTile);
  }

  // Keep the brick chimney hollow flue 100% open to the sky through the roof slope
  g.clearBox(MID_X - 2, 5, CHIM_Z0 + 3, MID_X + 2, CHIM_TOP + 2, C - 1);

  // 9. Rich 3-Story Interior Furnishing (All Grounded, Zero Detached Cells, Wide Walkways)
  // 9a. 1F Tavern Bar Counter & Wine Casks (East-North bay)
  g.box(B - 20, 1, C + 12, B - 18, 8, C + 36, darkOak);
  g.box(B - 21, 9, C + 11, B - 17, 9, C + 37, floorPlank);
  for (const cz of [C + 16, C + 24, C + 32]) {
    g.box(B - 11, 1, cz - 2, B - 6, 7, cz + 2, floorPlank);
    g.box(B - 11, 3, cz - 2, B - 6, 3, cz + 2, darkIron);
    g.box(B - 11, 5, cz - 2, B - 6, 5, cz + 2, darkIron);
  }
  // 1F Communal Banquet Tables & Benches (clear of main doorway)
  for (const tx of [A + 34, B - 38]) {
    g.box(tx - 6, 1, D - 28, tx - 5, 5, D - 18, darkOak);
    g.box(tx + 5, 1, D - 28, tx + 6, 5, D - 18, darkOak);
    g.box(tx - 7, 6, D - 29, tx + 7, 6, D - 17, floorPlank);
    g.box(tx - 6, 1, D - 33, tx + 6, 3, D - 31, darkOak);
    g.box(tx - 6, 1, D - 15, tx + 6, 3, D - 13, darkOak);
  }

  // 9b. 2F Banquet Gallery Long Feast Table with Crimson Runner
  g.box(MID_X - 20, FLOOR2 + 1, C + 28, MID_X - 18, FLOOR2 + 5, C + 36, darkOak);
  g.box(MID_X + 18, FLOOR2 + 1, C + 28, MID_X + 20, FLOOR2 + 5, C + 36, darkOak);
  g.box(MID_X - 22, FLOOR2 + 6, C + 27, MID_X + 22, FLOOR2 + 6, C + 37, floorPlank);
  g.box(MID_X - 19, FLOOR2 + 7, C + 30, MID_X + 19, FLOOR2 + 7, C + 34, banquetCloth);
  g.box(MID_X - 18, FLOOR2 + 1, C + 22, MID_X + 18, FLOOR2 + 3, C + 24, darkOak);
  g.box(MID_X - 18, FLOOR2 + 1, C + 40, MID_X + 18, FLOOR2 + 3, C + 42, darkOak);

  // 9c. 3F Guest Quarters & VIP Overlook (West guest suite with wide open archway)
  g.box(A + 30, FLOOR3 + 1, C + 3, A + 31, PLATE - 1, C + 48, darkOak);
  g.clearBox(A + 30, FLOOR3 + 1, C + 24, A + 31, FLOOR3 + 18, C + 38);
  g.box(A + 6, FLOOR3 + 1, C + 14, A + 20, FLOOR3 + 4, C + 28, darkOak);
  g.box(A + 7, FLOOR3 + 5, C + 15, A + 19, FLOOR3 + 6, C + 27, linenQuilt);
  g.box(A + 10, FLOOR3 + 6, C + 15, A + 19, FLOOR3 + 6, C + 27, banquetCloth);
  for (const [px, pz] of [[A + 6, C + 14], [A + 20, C + 14], [A + 6, C + 28], [A + 20, C + 28]]) {
    g.box(px, FLOOR3 + 1, pz, px, FLOOR3 + 15, pz, vermilion);
  }
  // Central 3F VIP overlook lounge table
  g.box(MID_X - 7, FLOOR3 + 1, D - 24, MID_X + 7, FLOOR3 + 5, D - 18, darkOak);
  g.box(MID_X - 8, FLOOR3 + 6, D - 25, MID_X + 8, FLOOR3 + 6, D - 17, floorPlank);

  // 10. Nocturnal Warm Lanterns (Grounded/Bracketed) & Solid Banner Crossbars
  for (const lx of [MID_X - 16, MID_X + 16]) {
    stampBracketLantern(g, lx, FLOOR2 - 6, D + 11, 0, -1, darkOak, goldTrim);
    stampBracketLantern(g, lx, FLOOR3 - 6, D + 8, 0, -1, darkOak, goldTrim);
    stampBracketLantern(g, lx, PLATE - 6, D + 7, 0, -1, darkOak, goldTrim);
  }
  stampBracketLantern(g, 57, 17, C - 3, 0, 1, darkOak, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR2 - 2, Math.floor((C + D) * 0.5), darkOak, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR3 - 2, Math.floor((C + D) * 0.5), darkOak, goldTrim);
  stampHangingChandelier(g, MID_X, PLATE - 2, Math.floor((C + D) * 0.5), darkOak, goldTrim);

  // Solid wall-anchored oak crossbars directly above cloth banner anchors
  for (const b of BANNER_ANCHORS) {
    g.box(b.x - 4, b.y, b.z - 2, b.x + 4, b.y + 1, b.z, darkOak);
    g.box(b.x, b.y, D, b.x, b.y + 1, b.z, darkOak);
  }

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 11. Build Glass Panes & Anchored Cloth Banners using strict P3B schema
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
          toLocalZ(b.z + 0.25),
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

  return finish(id, g, effectiveCtx, {
    roughness: 0.84,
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
