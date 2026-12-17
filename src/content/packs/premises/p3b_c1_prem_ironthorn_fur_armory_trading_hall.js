/**
 * @file src/content/packs/premises/p3b_c1_prem_ironthorn_fur_armory_trading_hall.js
 * Phase 3 (Wave P3B19 Seat 4) Standalone Leasable Premises Module:
 * `c1_prem_ironthorn_fur_armory_trading_hall` - 铁荆毛皮军械商行
 * (Ironthorn Fur Armory Trading Hall).
 *
 * Phase 3 P3B19 Engineering & Ironthorn Trading Hall Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Fur & Armory Trading Hall (`0.0m`)
 *     to 2F Merchant Accounting & Fur Storage Loft (`3.40m`) via a continuous 17-step
 *     solid pine interior staircase (`1.30m` wide, rise `0.20m`, tread `0.30m`) with
 *     an unobstructed stairwell (`>= 2.80m` headroom at every step and landing) and
 *     slab-seated 2F safety balustrades (`detached_cells = 0`), plus wide clear portals
 *     carved via `g.clearBox` (South T-Stem Main Portal `2.10m x 2.60m`, Rear North
 *     Cargo Loading Door `1.90m x 2.40m`, zero glass in passages).
 *  2. Heritage Ironthorn T-Wing Silhouette: flush-grounded black-basalt foundation
 *     (`bufMinY === 0`, `groundOffsetY === 0`), dressed dark-grey basalt lower dado &
 *     alternating corner quoins, iron-riveted red-pine/spruce log courses, corbelled
 *     2F heavy timber-framed loft, steep snow-shedding intersecting T-wing dark slate
 *     gable roofs with iron ridge finials, crossed forged-iron halberd hanging signboard,
 *     and NW stone hearth with a continuous hollow vertical chimney flue.
 *  3. Nocturnal Hearth & Iron-Lantern Glow: warm hearth embers, iron-caged porch/loft
 *     lanterns (`emissive_lamp`), 12 deeply recessed iron-mullioned warm `glassPanes`,
 *     4 anchored northern wool pennants (`clothParts`, `pin: 'top'`), and static top-level
 *     exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()` without calling
 *     `build()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_ironthorn_fur_armory_trading_hall';

const VS = 0.10; // 100mm crisp basalt, red-pine timber, fur rack & slate roof grain
const GRID_W = 136; // 13.60m width
const GRID_H = 106; // 10.60m height (including steep slate gable ridges & stone chimney)
const GRID_D = 100; // 10.00m depth (T-wing bar + projecting South vestibule)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Merchant Loft slab top = 3.40m (1F clear height = 3.20m)
const PLATE = 64; // 2F wall plate / steep gable eave = 6.40m (2F clear height = 2.90m)

// T-wing footprint:
// Main East-West bar: x = A..B (12..124), z = C..MAIN_Z1 (14..62)
// Projecting South central T-stem: x = STEM_X0..STEM_X1 (44..92), z = MAIN_Z1..D (62..86)
const A = 12;
const B = 124;
const C = 14;
const D = 86;
const MAIN_Z1 = 62;
const STEM_X0 = 44;
const STEM_X1 = 92;
const MID_X = Math.floor((A + B) / 2); // 68

// Main South Trading Portal (`2.10m` wide x `2.60m` tall)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

// North-West stone hearth & continuous hollow chimney flue
const CHIM_X0 = 26;
const CHIM_X1 = 40;
const CHIM_CX = 33;
const CHIM_Z0 = 7;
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
  name: '铁荆毛皮军械商行',
  nameZh: '铁荆毛皮军械商行',
  nameEn: 'Ironthorn Fur Armory Trading Hall',
  shortName: 'ironthorn_fur_armory_trading_hall',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'fur_armory_trading_hall',
  polityId: 'ironthorn_march',
  buildingRole: 'fur_armory_trading_hall',
  massingTopology: 'T_wing',
  roofStyle: 'intersecting_steep_gable',
  lore: '坐落于北境商道的T翼双层深灰岩与铁铆冷杉木皮毛军械商行：一层展陈北境兽皮架、军械兵器架与石砌暖火壁炉，东侧十七级实木阶梯贯通二层掌柜账房与皮毛库房，门楣悬交叉锻铁戟招牌，防雪陡坡深色瓦顶抵御严寒。',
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
    'trading_hall',
    'armory',
    'fur_trade',
    'ironthorn',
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
      id: 'ground_fur_armory_showroom',
      name: '一楼皮毛与军械交易正厅',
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
        '北境厚石壁炉与贯通陡坡瓦顶的空心石烟囱',
        '西侧毛皮挂架、南翼前厅军械陈列架与实木柜台',
        '东侧十七级实木阶梯直通二层账房与库房',
      ]),
    }),
    Object.freeze({
      id: 'second_merchant_loft',
      name: '二楼商行账房与皮毛库房',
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
        '南翼掌柜账房书案与北境商路卷宗',
        '捆扎毛皮垛与铁箍军械补给箱',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'ironthorn',
  wealthTier: 3,
  theme: 'ironthorn_fur_armory_trading_hall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_trading_portal',
      kind: 'door_entry',
      label: '铁荆商行南翼正门',
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_armory_repair_bench',
      kind: 'workstation',
      label: '一楼军械整备与皮甲台',
      approachLocal: makePose(76, GRADE, 48, Math.PI),
      contactLocal: makePose(76, GRADE + 9, 41, Math.PI),
      exitLocal: makePose(76, GRADE, 50, 0),
    }),
    Object.freeze({
      id: 'sock_north_hearth_light',
      kind: 'hearth_light',
      label: '西北厚石壁炉与炉火',
      approachLocal: makePose(CHIM_CX, GRADE, 28, Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + 6, 20, Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, 30, 0),
    }),
    Object.freeze({
      id: 'sock_halberd_signboard',
      kind: 'text_lectern',
      label: '交叉锻铁戟商行招牌',
      approachLocal: makePose(STEM_X0 - 4, GRADE, D + 6, Math.PI),
      contactLocal: makePose(STEM_X0 - 2, GRADE + 16, D + 2, Math.PI),
      exitLocal: makePose(STEM_X0 - 4, GRADE, D + 8, 0),
    }),
    Object.freeze({
      id: 'sock_merchant_accounting_ledger',
      kind: 'clue_desk',
      label: '二楼掌柜账房货单名册',
      approachLocal: makePose(MID_X, FLOOR2, 68, 0),
      contactLocal: makePose(MID_X, FLOOR2 + 8, 75, 0),
      exitLocal: makePose(MID_X, FLOOR2, 66, Math.PI),
    }),
    Object.freeze({
      id: 'sock_loft_guard_cot',
      kind: 'bed_rest',
      label: '二楼守夜掌柜行军木榻',
      approachLocal: makePose(34, FLOOR2, 42, -Math.PI * 0.5),
      contactLocal: makePose(24, FLOOR2 + 5, 42, -Math.PI * 0.5),
      exitLocal: makePose(36, FLOOR2, 42, Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_trading_portal',
      kind: 'door',
      socket: 'sock_main_trading_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'armory_repair_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_armory_repair_bench',
      at: Object.freeze([toLocalX(76), toLocalY(9), toLocalZ(41)]),
    }),
    Object.freeze({
      id: 'north_hearth_light',
      kind: 'light',
      socket: 'sock_north_hearth_light',
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(6), toLocalZ(18)]),
    }),
    Object.freeze({
      id: 'halberd_signboard',
      kind: 'text',
      socket: 'sock_halberd_signboard',
      at: Object.freeze([toLocalX(STEM_X0 - 2), toLocalY(24), toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'merchant_accounting_ledger',
      kind: 'clue',
      socket: 'sock_merchant_accounting_ledger',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 8), toLocalZ(75)]),
    }),
    Object.freeze({
      id: 'loft_guard_cot',
      kind: 'rest',
      socket: 'sock_loft_guard_cot',
      at: Object.freeze([toLocalX(24), toLocalY(FLOOR2 + 5), toLocalZ(42)]),
    }),
  ]),
});

// 12 narrow windproof deeply recessed iron-mullioned windows (strictly clear of portals & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F & 2F South T-wing side bays (Main bar South wall flanking T-stem)
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 28, y0: 10, halfU: 5, h: 13 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 28, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 104, y0: 10, halfU: 5, h: 13 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 104, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 2F South T-stem front loft windows (flanking center gable timber)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X - 11, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X + 11, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F North rear facade (clear of NW chimney & NE cargo door)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 62, y0: 10, halfU: 5, h: 13 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 62, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F West gable wall
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 38, y0: 10, halfU: 5, h: 13 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 38, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F South T-stem West & East side walls
  Object.freeze({ axis: 'x', wallOuter: STEM_X0, inward: 1, u: 74, y0: FLOOR2 + 8, halfU: 4, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: STEM_X1, inward: -1, u: 74, y0: FLOOR2 + 8, halfU: 4, h: 12 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 16, y: FLOOR2 - 2, z: D + 4, tint: 0x7a2420, w: 0.75, h: 1.75, phase: 0.3 }),
  Object.freeze({ x: MID_X + 16, y: FLOOR2 - 2, z: D + 4, tint: 0x7a2420, w: 0.75, h: 1.75, phase: 1.4 }),
  Object.freeze({ x: 28, y: PLATE - 4, z: MAIN_Z1 + 4, tint: 0x3b4956, w: 0.75, h: 1.7, phase: 2.5 }),
  Object.freeze({ x: 104, y: PLATE - 4, z: MAIN_Z1 + 4, tint: 0x3b4956, w: 0.75, h: 1.7, phase: 3.6 }),
]);

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, ironMat, bronzeMat) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 4);
    const bx1 = Math.max(cx, cx + attachDirX * 4);
    g.box(bx0, cy + 2, cz, bx1, cy + 3, cz, ironMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 4);
    const bz1 = Math.max(cz, cz + attachDirZ * 4);
    g.box(cx, cy + 2, bz0, cx, cy + 3, bz1, ironMat);
  }
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 2, cz + 1, bronzeMat);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy, cz + 1, 0xffc660, 'emissive_lamp');
  g.box(cx, cy - 2, cz, cx, cy - 2, cz, ironMat);
}

function stampHangingIronLantern(g, cx, ceilY, cz, ironMat, bronzeMat) {
  g.box(cx, ceilY - 5, cz, cx, ceilY + 1, cz, ironMat);
  g.box(cx - 2, ceilY - 6, cz - 2, cx + 2, ceilY - 5, cz + 2, bronzeMat);
  g.box(cx - 1, ceilY - 8, cz - 1, cx + 1, ceilY - 7, cz + 1, 0xffca68, 'emissive_lamp');
  g.box(cx - 2, ceilY - 9, cz - 2, cx + 2, ceilY - 9, cz + 2, ironMat);
}

function cutWindproofWindow(g, w, frameMat, ironMat, sillMat, shutterMat) {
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
    // Iron cross-mullions
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, ironMat);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, ironMat);
    // Storm shutters folded open beside jambs
    g.box(u0 - 4, y0, trimOut, u0 - 2, y1, trimOut, shutterMat);
    g.box(u1 + 2, y0, trimOut, u1 + 4, y1, trimOut, shutterMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, frameMat);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, ironMat);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, ironMat);
    g.box(trimOut, y0, u0 - 4, trimOut, y1, u0 - 2, shutterMat);
    g.box(trimOut, y0, u1 + 2, trimOut, y1, u1 + 4, shutterMat);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Northern Ironthorn material palette (valid VoxelV3SurfaceCraft paint kinds)
  const basaltDark = paint('ashlar', 0x3b3f46);
  const basaltMid = paint('ashlar', 0x4f545c);
  const basaltQuoin = paint('ashlar', 0x676d76);
  const spruceDark = paint('timber', 0x432b1c);
  const redPineWall = paint('timber', 0x6d452c);
  const redPineRich = paint('timber', 0x7b4f33);
  const floorPlank = paint('timber', 0x5c3c27);
  const shutterPine = paint('timber', 0x4d3221);
  const slateRoof = paint('tile', 0x2b343d);
  const slateRidge = paint('tile', 0x3f4b56);
  const forgedIron = paint('metal', 0x2f3339);
  const agedBronze = paint('metal', 0x8e7242);
  const steelBlade = paint('metal', 0xa6aeb8);
  const wolfFur = paint('fur', 0x7e7a72);
  const bearFur = paint('fur', 0x563928);
  const silverFur = paint('fur', 0xc4bfb4);
  const crimsonWool = paint('silk', 0x7d2622);

  // 1. Flush Grounded Black-Basalt Foundation Apron (y = 0, bufMinY === 0, groundOffsetY === 0)
  g.box(A - 4, 0, C - 4, B + 4, 0, MAIN_Z1 + 4, basaltDark);
  g.box(STEM_X0 - 4, 0, MAIN_Z1, STEM_X1 + 4, 0, D + 6, basaltDark);
  // Interior timber plank floor at y = 0
  g.box(A + 3, 0, C + 3, B - 3, 0, MAIN_Z1 - 3, floorPlank);
  g.box(STEM_X0 + 3, 0, MAIN_Z1 - 3, STEM_X1 - 3, 0, D - 3, floorPlank);

  // 2. T-Wing Two-Story Load-Bearing Shell (1F Basalt Dado + Red-Pine Logs, 2F Corbelled Spruce Loft)
  // 2a. Main East-West bar (x = A..B, z = C..MAIN_Z1)
  g.box(A, 1, C, B, 13, MAIN_Z1, basaltMid); // Heavy dressed basalt dado (1.3m)
  g.box(A, 14, C, B, FLOOR2 - 1, MAIN_Z1, redPineWall); // Horizontal red-pine log courses
  g.box(A - 1, FLOOR2, C - 1, B + 1, PLATE, MAIN_Z1 + 1, redPineRich); // 1-cell jetty-corbelled 2F loft

  // 2b. Projecting South central T-stem vestibule (x = STEM_X0..STEM_X1, z = MAIN_Z1..D)
  g.box(STEM_X0, 1, MAIN_Z1 - 2, STEM_X1, 13, D, basaltMid);
  g.box(STEM_X0, 14, MAIN_Z1 - 2, STEM_X1, FLOOR2 - 1, D, redPineWall);
  g.box(STEM_X0 - 1, FLOOR2, MAIN_Z1 - 2, STEM_X1 + 1, PLATE, D + 1, redPineRich);

  // Carve hollow 2-story interior across BOTH wings seamlessly (T-shaped open hall!)
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, MAIN_Z1 - 3);
  g.clearBox(STEM_X0 + 3, 1, MAIN_Z1 - 4, STEM_X1 - 3, PLATE - 1, D - 3);

  // 3. Solid 2F Floor Slab + Interior Heavy Timber Tie-Beams & Columns
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, MAIN_Z1 - 3, floorPlank);
  g.box(STEM_X0 + 3, FLOOR2 - 1, MAIN_Z1 - 4, STEM_X1 - 3, FLOOR2, D - 3, floorPlank);

  // Heavy iron-riveted spruce ceiling tie-beams & interior structural posts
  for (const bx of [A + 28, STEM_X0 + 2, STEM_X1 - 2, B - 28]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, MAIN_Z1 - 3, spruceDark);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, MAIN_Z1 - 3, spruceDark);
  }
  for (const px of [STEM_X0 + 2, STEM_X1 - 2]) {
    g.box(px - 1, 1, MAIN_Z1 - 4, px + 1, PLATE - 1, MAIN_Z1 - 2, spruceDark);
    g.box(px - 2, 1, MAIN_Z1 - 5, px + 2, 3, MAIN_Z1 - 1, basaltQuoin);
    g.box(px - 1, FLOOR2 - 4, MAIN_Z1 - 5, px + 1, FLOOR2 - 2, MAIN_Z1 - 1, forgedIron);
  }

  // 4. Continuous Walkable 1F -> 2F Pine Staircase (East Bay: x = 108..120, width 1.30m)
  // Built AFTER 2F floor slab! 17 steps (rise 0.20m, tread 0.30m), top step flush at y = FLOOR2 (34)
  g.clearBox(B - 17, FLOOR2 - 2, C + 10, B - 3, FLOOR2 + 1, MAIN_Z1 - 4);
  for (let i = 0; i < 17; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 34 (FLOOR2)
    const sz = 56 - i * 2; // 56, 54, ..., 24 -> north edge sz-2 = 22 meets 2F landing z=17..23!
    g.box(B - 16, 1, sz - 2, B - 4, sy, sz, floorPlank);
    // Generous headroom >= 2.80m above every step
    g.clearBox(B - 16, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrades seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(B - 18, FLOOR2 + 1, C + 10, B - 18, FLOOR2 + 9, MAIN_Z1 - 3, spruceDark);
  g.box(B - 18, FLOOR2 + 9, C + 10, B - 18, FLOOR2 + 10, MAIN_Z1 - 3, forgedIron);

  // 5. Exterior Architectural Relief: Basalt Corner Quoins, Iron-Riveted Log Framing & Jetty Corbels
  // Alternating basalt corner quoins on all outer 1F corners
  const corners = [
    [A - 1, C - 1],
    [B, C - 1],
    [A - 1, MAIN_Z1],
    [B, MAIN_Z1],
    [STEM_X0 - 1, D],
    [STEM_X1, D],
  ];
  for (const [cx, cz] of corners) {
    for (let y = 1; y <= FLOOR2 - 2; y += 4) {
      g.box(cx - 1, y, cz - 1, cx + 1, y + 2, cz + 1, (y >> 2) & 1 ? basaltQuoin : basaltDark);
    }
  }
  // Horizontal iron-riveted spruce belt course & jetty corbels under 2F overhang
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2, MAIN_Z1 + 2, spruceDark);
  g.box(STEM_X0 - 2, FLOOR2 - 1, MAIN_Z1 - 1, STEM_X1 + 2, FLOOR2, D + 2, spruceDark);
  g.clearBox(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, MAIN_Z1 - 3);
  g.clearBox(STEM_X0 + 3, FLOOR2 - 1, MAIN_Z1 - 4, STEM_X1 - 3, FLOOR2, D - 3);
  // Restore 2F interior floor slab & stairwell cutout cleanly
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, MAIN_Z1 - 3, floorPlank);
  g.box(STEM_X0 + 3, FLOOR2 - 1, MAIN_Z1 - 4, STEM_X1 - 3, FLOOR2, D - 3, floorPlank);
  g.clearBox(B - 17, FLOOR2 - 2, C + 10, B - 3, FLOOR2 + 1, MAIN_Z1 - 4);
  // Restore top two steps inside stairwell cutout
  for (let i = 15; i < 17; i += 1) {
    const sy = 2 + i * 2;
    const sz = 56 - i * 2;
    g.box(B - 16, 1, sz - 2, B - 4, sy, sz, floorPlank);
  }

  // Vertical 2F dark-spruce timber posts & forged-iron tie plates around exterior
  for (const px of [A + 1, A + 24, STEM_X0, MID_X, STEM_X1, B - 24, B - 1]) {
    g.box(px, FLOOR2, C - 2, px + 1, PLATE, C - 1, spruceDark);
    g.box(px, FLOOR2 + 12, C - 2, px + 1, FLOOR2 + 14, C - 2, forgedIron);
  }
  for (const px of [STEM_X0, MID_X - 18, MID_X, MID_X + 18, STEM_X1]) {
    g.box(px, FLOOR2, D + 1, px + 1, PLATE, D + 2, spruceDark);
    g.box(px, FLOOR2 + 12, D + 2, px + 1, FLOOR2 + 14, D + 2, forgedIron);
  }

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Trading Portal (T-stem front: 2.10m wide x 2.60m tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  // Heavy basalt arch piers, iron-strapped pine lintel & storm porch hood
  g.box(MID_X - DOOR_HALF_W - 3, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 3, basaltQuoin);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 1, D + 3, basaltQuoin);
  g.box(MID_X - DOOR_HALF_W - 3, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 3, D + 4, spruceDark);
  g.box(MID_X - 2, DOOR_H + 1, D + 2, MID_X + 2, DOOR_H + 4, D + 5, forgedIron);
  // Projecting snow-shedding porch canopy over main portal
  for (let s = 0; s < 5; s += 1) {
    g.box(MID_X - 15, DOOR_H + 6 - Math.floor(s * 0.5), D + 1 + s, MID_X + 15, DOOR_H + 7 - Math.floor(s * 0.5), D + 2 + s, slateRoof);
  }

  // 6b. Rear North Cargo Loading Door (`1.90m` wide x `2.40m` tall)
  g.clearBox(86, 1, C - 4, 104, 24, C + 4);
  g.box(84, 1, C - 2, 85, 25, C, spruceDark);
  g.box(105, 1, C - 2, 106, 25, C, spruceDark);
  g.box(83, 25, C - 3, 107, 27, C, spruceDark);
  g.box(82, 28, C - 6, 108, 29, C, slateRoof);

  // 7. Crossed Forged-Iron Halberd Hanging Signboard (South-West T-stem corner, 100% bonded)
  g.box(STEM_X0 - 9, 28, D + 1, STEM_X0, 29, D + 2, forgedIron); // Horizontal iron scroll bracket
  g.box(STEM_X0 - 2, 24, D + 1, STEM_X0, 28, D + 2, forgedIron); // Diagonal wall brace
  g.box(STEM_X0 - 7, 20, D + 1, STEM_X0 - 6, 28, D + 2, forgedIron); // Vertical hanger rod
  g.box(STEM_X0 - 9, 17, D + 1, STEM_X0 - 4, 23, D + 2, spruceDark); // Timber sign plaque
  // Crossed forged-iron halberd emblem relief on plaque
  for (let k = 0; k < 5; k += 1) {
    g.box(STEM_X0 - 9 + k, 18 + k, D + 2, STEM_X0 - 8 + k, 18 + k, D + 2, steelBlade);
    g.box(STEM_X0 - 5 - k, 18 + k, D + 2, STEM_X0 - 4 - k, 18 + k, D + 2, steelBlade);
  }

  // 8. Twelve Narrow Windproof Deeply Recessed Mullion Windows
  for (const w of WINDOW_BAYS) {
    cutWindproofWindow(g, w, spruceDark, forgedIron, basaltQuoin, shutterPine);
  }

  // 9. Intersecting Steep Snow-Shedding T-Wing Slate Gable Roofs (1:1 slope, 3-cell bonded shell -> 0 detached!)
  // 9a. Main East-West gable roof (spanning z = C - 5 .. MAIN_Z1 + 5 -> half-span = 29, rise = 29)
  const mainZ0 = C - 5; // 9
  const mainZ1 = MAIN_Z1 + 5; // 67
  const mainMidZ = Math.floor((mainZ0 + mainZ1) * 0.5); // 38
  const mainRise = mainMidZ - mainZ0; // 29 (reaches y = PLATE + 29 = 93)
  // Solid attic floor tie deck at y = PLATE
  g.box(A - 4, PLATE, mainZ0, B + 4, PLATE, mainZ1, spruceDark);
  for (let dy = 1; dy <= mainRise; dy += 1) {
    const y = PLATE + dy;
    const rz0 = mainZ0 + dy;
    const rz1 = mainZ1 - dy;
    if (rz0 > rz1) break;
    // West & East timber gable infill walls
    g.box(A - 1, y, rz0, A + 1, y, rz1, redPineRich);
    g.box(B - 1, y, rz0, B + 1, y, rz1, redPineRich);
    // North & South sloped dark slate roof pitches (3 cells thick for guaranteed 6-connectivity)
    g.box(A - 4, y, rz0, B + 4, y, Math.min(rz0 + 2, rz1), slateRoof);
    g.box(A - 4, y, Math.max(rz1 - 2, rz0), B + 4, y, rz1, slateRoof);
  }
  // Forged-iron ridge beam & gable end finials on main East-West roof
  g.box(A - 4, PLATE + mainRise, mainMidZ - 1, B + 4, PLATE + mainRise + 2, mainMidZ + 1, slateRidge);
  for (const fx of [A - 3, B + 3]) {
    g.box(fx, PLATE + mainRise + 2, mainMidZ, fx, PLATE + mainRise + 6, mainMidZ, forgedIron);
  }

  // 9b. Intersecting South T-stem steep gable roof (spanning x = STEM_X0 - 5 .. STEM_X1 + 5 -> half-span = 29)
  const stemX0 = STEM_X0 - 5; // 39
  const stemX1 = STEM_X1 + 5; // 97
  const stemRise = MID_X - stemX0; // 29 (meets main ridge cleanly at y = PLATE + 29 = 93!)
  g.box(stemX0, PLATE, mainMidZ, stemX1, PLATE, D + 5, spruceDark);
  for (let dy = 1; dy <= stemRise; dy += 1) {
    const y = PLATE + dy;
    const rx0 = stemX0 + dy;
    const rx1 = stemX1 - dy;
    if (rx0 > rx1) break;
    // South gable end timber wall
    g.box(rx0, y, D - 1, rx1, y, D + 1, redPineRich);
    // West & East sloped dark slate roof pitches running back to mainMidZ
    g.box(rx0, y, mainMidZ, Math.min(rx0 + 2, rx1), y, D + 5, slateRoof);
    g.box(Math.max(rx1 - 2, rx0), y, mainMidZ, rx1, y, D + 5, slateRoof);
  }
  // T-stem ridge beam & South iron finial
  g.box(MID_X - 1, PLATE + stemRise, mainMidZ, MID_X + 1, PLATE + stemRise + 2, D + 5, slateRidge);
  g.box(MID_X, PLATE + stemRise + 2, D + 4, MID_X, PLATE + stemRise + 7, D + 4, forgedIron);

  // 10. North-West Stone Hearth & Real Continuous Hollow Chimney Flue (Through Steep Roof to Sky!)
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 3, basaltMid);
  g.box(CHIM_X0 + 1, FLOOR2, CHIM_Z0 + 1, CHIM_X1 - 1, PLATE + 14, C + 2, basaltDark);
  g.box(CHIM_X0 + 2, PLATE + 15, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP - 2, C + 1, basaltMid);
  g.box(CHIM_X0 + 1, CHIM_TOP - 2, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP, C + 2, basaltQuoin);
  // Open 1F stone hearth firebox + continuous unobstructed hollow flue all the way to sky
  g.clearBox(CHIM_CX - 4, 1, C - 2, CHIM_CX + 4, 12, C + 5);
  g.box(CHIM_CX - 5, 1, C + 2, CHIM_CX - 4, 13, C + 5, basaltQuoin);
  g.box(CHIM_CX + 4, 1, C + 2, CHIM_CX + 5, 13, C + 5, basaltQuoin);
  g.box(CHIM_CX - 6, 13, C + 2, CHIM_CX + 6, 14, C + 6, spruceDark);
  // Grounded iron grate & glowing ember bed inside firebox
  g.box(CHIM_CX - 3, 1, C - 1, CHIM_CX + 3, 1, C + 2, forgedIron);
  g.box(CHIM_CX - 2, 2, C, CHIM_CX + 2, 3, C + 1, 0xff8b2e, 'emissive_lamp');
  // Carve hollow vertical flue straight through roof slope to CHIM_TOP + 2
  g.clearBox(CHIM_CX - 2, 6, CHIM_Z0 + 3, CHIM_CX + 2, CHIM_TOP + 2, C - 1);

  // 11. Rich 1F & 2F Fur & Armory Interior Furnishing (All Grounded, Wide Walkways)
  // 11a. 1F Heavy Trading & Armory Counter (Center-East, clear of stair entrance)
  g.box(64, 1, 36, 90, 8, 39, spruceDark);
  g.box(63, 9, 35, 91, 9, 40, redPineRich);
  // Forged-iron anvil & armory inspection block behind counter
  g.box(74, 1, 28, 78, 5, 31, spruceDark);
  g.box(73, 6, 28, 79, 8, 31, forgedIron);

  // 11b. 1F Draped Fur Pelt Racks (West showroom bay)
  for (const rz of [30, 44]) {
    g.box(20, 1, rz, 21, 16, rz + 1, spruceDark);
    g.box(38, 1, rz, 39, 16, rz + 1, spruceDark);
    g.box(20, 15, rz, 39, 16, rz + 1, spruceDark);
    g.box(22, 6, rz - 1, 27, 15, rz + 2, wolfFur);
    g.box(28, 5, rz - 1, 33, 15, rz + 2, bearFur);
    g.box(34, 7, rz - 1, 37, 15, rz + 2, silverFur);
  }

  // 11c. 1F Armory Weapon & Shield Racks (South T-stem vestibule wings, clear of portal)
  for (const wx of [STEM_X0 + 5, STEM_X1 - 7]) {
    g.box(wx, 1, 66, wx + 2, 16, 78, spruceDark);
    for (const wz of [68, 72, 76]) {
      g.box(wx + 1, 3, wz, wx + 1, 15, wz, steelBlade);
    }
    g.box(wx, 8, 70, wx + 2, 12, 74, forgedIron);
  }

  // 11d. 2F Merchant Accounting Desk (South T-stem loft bay)
  g.box(MID_X - 8, FLOOR2 + 1, 73, MID_X + 8, FLOOR2 + 7, 78, spruceDark);
  g.box(MID_X - 9, FLOOR2 + 8, 72, MID_X + 9, FLOOR2 + 8, 79, redPineRich);
  g.box(MID_X - 2, FLOOR2 + 9, 74, MID_X + 2, FLOOR2 + 9, 77, crimsonWool);

  // 11e. 2F Stacked Fur Bales, Iron-Bound Crates & Guard Cot (West loft bay)
  g.box(18, FLOOR2 + 1, 38, 30, FLOOR2 + 4, 46, spruceDark);
  g.box(19, FLOOR2 + 5, 39, 29, FLOOR2 + 6, 45, wolfFur);
  g.box(19, FLOOR2 + 5, 39, 22, FLOOR2 + 7, 45, crimsonWool);
  // Fur bales & armory supply crates along North loft wall
  g.box(50, FLOOR2 + 1, 19, 64, FLOOR2 + 7, 27, bearFur);
  g.box(52, FLOOR2 + 8, 20, 62, FLOOR2 + 12, 26, wolfFur);
  g.box(68, FLOOR2 + 1, 19, 82, FLOOR2 + 8, 27, spruceDark);
  g.box(68, FLOOR2 + 4, 19, 82, FLOOR2 + 4, 27, forgedIron);

  // 12. Nocturnal Iron Lanterns (100% Wall/Beam Bonded) & Solid Banner Crossbars
  stampBracketLantern(g, MID_X - 13, 22, D + 4, 0, -1, forgedIron, agedBronze);
  stampBracketLantern(g, MID_X + 13, 22, D + 4, 0, -1, forgedIron, agedBronze);
  stampBracketLantern(g, 83, 21, C - 3, 0, 1, forgedIron, agedBronze);
  stampHangingIronLantern(g, MID_X, FLOOR2 - 2, 46, forgedIron, agedBronze);
  stampHangingIronLantern(g, MID_X, PLATE - 2, 46, forgedIron, agedBronze);

  // Solid wall-anchored spruce crossbars directly above wool banner anchors
  for (const b of BANNER_ANCHORS) {
    const wallZ = b.z > MAIN_Z1 + 10 ? D : MAIN_Z1;
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z, spruceDark);
    g.box(b.x, b.y, wallZ, b.x, b.y + 1, b.z, forgedIron);
  }

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 13. Build Glass Panes & Anchored Wool Pennants using strict P3B schema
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
        tint: 0xffd996,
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
    roughness: 0.86,
    metalness: 0.12,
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
