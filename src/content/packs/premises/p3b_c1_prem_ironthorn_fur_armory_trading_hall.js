/**
 * @file src/content/packs/premises/p3b_c1_prem_ironthorn_fur_armory_trading_hall.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c1_prem_ironthorn_fur_armory_trading_hall` - 铁荆毛皮军械商行
 * (Ironthorn Fur Armory Trading Hall).
 *
 * Upgraded Guarantees:
 *  1. 62.5mm micro-voxel resolution (`VS = 0.0625`, 1.6x scaled from 0.10m) preserving the
 *     T-wing silhouette, 17-step walkable pine interior staircase, unobstructed South/North
 *     portals, and hollow NW stone chimney flue.
 *  2. Full `VoxelV3SurfaceCraft.paint()` surface craft with base moisture/course weathering
 *     across basalt dado, red-pine timber walls, slate gable roofs, furs, and iron fittings.
 *  3. `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) sculpting the South T-stem
 *     main trading portal piers & arch, Rear North cargo arch, and stepped basalt bay piers.
 *  4. Preserves all static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`), 12 `glassPanes`, and 4 `clothParts`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_ironthorn_fur_armory_trading_hall';

const VS = 0.0625; // 1/16m (62.5mm) crisp basalt, red-pine timber, fur rack & slate roof grain
const GRID_W = 218; // ~13.625m width
const GRID_H = 170; // ~10.625m height
const GRID_D = 160; // 10.00m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 54; // 2F Merchant Loft slab top = 3.375m
const PLATE = 102; // 2F wall plate / steep gable eave = 6.375m

// T-wing footprint (1.6x scaled from 0.10m baseline):
const A = 19;
const B = 198;
const C = 22;
const D = 138;
const MAIN_Z1 = 99;
const STEM_X0 = 70;
const STEM_X1 = 147;
const MID_X = Math.floor((A + B) / 2); // 108

// Main South Trading Portal (`2.0625m` wide x `2.625m` tall)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 42; // 42 cells = 2.625m

// North-West stone hearth & continuous hollow chimney flue
const CHIM_X0 = 42;
const CHIM_X1 = 64;
const CHIM_CX = 53;
const CHIM_Z0 = 11;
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
      id: 'ground_fur_armory_showroom',
      name: '一楼皮毛与军械交易正厅',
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
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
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
      approachLocal: makePose(MID_X, GRADE, D + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, 0),
    }),
    Object.freeze({
      id: 'sock_armory_repair_bench',
      kind: 'workstation',
      label: '一楼军械整备与皮甲台',
      approachLocal: makePose(122, GRADE, 77, Math.PI),
      contactLocal: makePose(122, GRADE + 14, 66, Math.PI),
      exitLocal: makePose(122, GRADE, 80, 0),
    }),
    Object.freeze({
      id: 'sock_north_hearth_light',
      kind: 'hearth_light',
      label: '西北厚石壁炉与炉火',
      approachLocal: makePose(CHIM_CX, GRADE, 45, Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + 10, 32, Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, 48, 0),
    }),
    Object.freeze({
      id: 'sock_halberd_signboard',
      kind: 'text_lectern',
      label: '交叉锻铁戟商行招牌',
      approachLocal: makePose(STEM_X0 - 6, GRADE, D + 10, Math.PI),
      contactLocal: makePose(STEM_X0 - 3, GRADE + 26, D + 3, Math.PI),
      exitLocal: makePose(STEM_X0 - 6, GRADE, D + 13, 0),
    }),
    Object.freeze({
      id: 'sock_merchant_accounting_ledger',
      kind: 'clue_desk',
      label: '二楼掌柜账房货单名册',
      approachLocal: makePose(MID_X, FLOOR2, 109, 0),
      contactLocal: makePose(MID_X, FLOOR2 + 13, 120, 0),
      exitLocal: makePose(MID_X, FLOOR2, 106, Math.PI),
    }),
    Object.freeze({
      id: 'sock_loft_guard_cot',
      kind: 'bed_rest',
      label: '二楼守夜掌柜行军木榻',
      approachLocal: makePose(54, FLOOR2, 67, -Math.PI * 0.5),
      contactLocal: makePose(38, FLOOR2 + 8, 67, -Math.PI * 0.5),
      exitLocal: makePose(58, FLOOR2, 67, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(122), toLocalY(14), toLocalZ(66)]),
    }),
    Object.freeze({
      id: 'north_hearth_light',
      kind: 'light',
      socket: 'sock_north_hearth_light',
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(10), toLocalZ(29)]),
    }),
    Object.freeze({
      id: 'halberd_signboard',
      kind: 'text',
      socket: 'sock_halberd_signboard',
      at: Object.freeze([toLocalX(STEM_X0 - 3), toLocalY(38), toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'merchant_accounting_ledger',
      kind: 'clue',
      socket: 'sock_merchant_accounting_ledger',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 13), toLocalZ(120)]),
    }),
    Object.freeze({
      id: 'loft_guard_cot',
      kind: 'rest',
      socket: 'sock_loft_guard_cot',
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 8), toLocalZ(67)]),
    }),
  ]),
});

// 12 narrow windproof deeply recessed iron-mullioned windows (strictly clear of portals & stairs)
const WINDOW_BAYS = Object.freeze([
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 45, y0: 16, halfU: 8, h: 21 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 45, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 166, y0: 16, halfU: 8, h: 21 }),
  Object.freeze({ axis: 'z', wallOuter: MAIN_Z1, inward: -1, u: 166, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X - 18, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: MID_X + 18, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 99, y0: 16, halfU: 8, h: 21 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 99, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 61, y0: 16, halfU: 8, h: 21 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 61, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: STEM_X0, inward: 1, u: 118, y0: FLOOR2 + 13, halfU: 6, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: STEM_X1, inward: -1, u: 118, y0: FLOOR2 + 13, halfU: 6, h: 19 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 26, y: FLOOR2 - 3, z: D + 6, tint: 0x7a2420, w: 0.75, h: 1.75, phase: 0.3 }),
  Object.freeze({ x: MID_X + 26, y: FLOOR2 - 3, z: D + 6, tint: 0x7a2420, w: 0.75, h: 1.75, phase: 1.4 }),
  Object.freeze({ x: 45, y: PLATE - 6, z: MAIN_Z1 + 6, tint: 0x3b4956, w: 0.75, h: 1.7, phase: 2.5 }),
  Object.freeze({ x: 166, y: PLATE - 6, z: MAIN_Z1 + 6, tint: 0x3b4956, w: 0.75, h: 1.7, phase: 3.6 }),
]);

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, ironMat, bronzeMat) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 6);
    const bx1 = Math.max(cx, cx + attachDirX * 6);
    g.box(bx0, cy + 3, cz, bx1, cy + 5, cz + 1, ironMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 6);
    const bz1 = Math.max(cz, cz + attachDirZ * 6);
    g.box(cx, cy + 3, bz0, cx + 1, cy + 5, bz1, ironMat);
  }
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 3, cz + 2, bronzeMat);
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy + 1, cz + 1, 0xffc660, 'emissive_lamp');
  g.box(cx - 1, cy - 3, cz - 1, cx + 1, cy - 3, cz + 1, ironMat);
}

function stampHangingIronLantern(g, cx, ceilY, cz, ironMat, bronzeMat) {
  g.box(cx, ceilY - 8, cz, cx + 1, ceilY + 1, cz + 1, ironMat);
  g.box(cx - 3, ceilY - 10, cz - 3, cx + 3, ceilY - 8, cz + 3, bronzeMat);
  g.box(cx - 2, ceilY - 13, cz - 2, cx + 2, ceilY - 11, cz + 2, 0xffca68, 'emissive_lamp');
  g.box(cx - 3, ceilY - 14, cz - 3, cx + 3, ceilY - 14, cz + 3, ironMat);
}

function cutWindproofWindow(g, w, frameMat, ironMat, sillMat, shutterMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const mullionPlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, Math.min(trimOut, wallOuter), u1 + 2, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), frameMat);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, ironMat);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, ironMat);
    g.box(u0 - 6, y0, trimOut, u0 - 3, y1, trimOut, shutterMat);
    g.box(u1 + 3, y0, trimOut, u1 + 6, y1, trimOut, shutterMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 2, u0 - 2, Math.max(trimOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, frameMat);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, ironMat);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, ironMat);
    g.box(trimOut, y0, u0 - 6, trimOut, y1, u0 - 3, shutterMat);
    g.box(trimOut, y0, u1 + 3, trimOut, y1, u1 + 6, shutterMat);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltDarkBase = paint('ashlar', 0x3b3f46);
  const basaltMidBase = paint('ashlar', 0x4f545c);
  const basaltDark = (x, y, z) => tintHex(basaltDarkBase(x, y, z), y < 8 ? -8 : 0);
  const basaltMid = (x, y, z) => tintHex(basaltMidBase(x, y, z), (y < 14 ? Math.round((y - 14) * 0.7) : 0) + (y % 6 === 0 ? -7 : 0));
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

  // 1. Flush Grounded Black-Basalt Foundation Apron (y = 0..1)
  g.box(A - 6, 0, C - 6, B + 6, 1, MAIN_Z1 + 6, basaltDark);
  g.box(STEM_X0 - 6, 0, MAIN_Z1, STEM_X1 + 6, 1, D + 10, basaltDark);
  g.box(A + 5, 0, C + 5, B - 5, 1, MAIN_Z1 - 5, floorPlank);
  g.box(STEM_X0 + 5, 0, MAIN_Z1 - 5, STEM_X1 - 5, 1, D - 5, floorPlank);

  // 2. T-Wing Two-Story Load-Bearing Shell (1F Basalt Dado + Red-Pine Logs, 2F Corbelled Spruce Loft)
  g.box(A, 2, C, B, 21, MAIN_Z1, basaltMid);
  g.box(A, 22, C, B, FLOOR2 - 1, MAIN_Z1, redPineWall);
  g.box(A - 2, FLOOR2, C - 2, B + 2, PLATE, MAIN_Z1 + 2, redPineRich);

  g.box(STEM_X0, 2, MAIN_Z1 - 3, STEM_X1, 21, D, basaltMid);
  g.box(STEM_X0, 22, MAIN_Z1 - 3, STEM_X1, FLOOR2 - 1, D, redPineWall);
  g.box(STEM_X0 - 2, FLOOR2, MAIN_Z1 - 3, STEM_X1 + 2, PLATE, D + 2, redPineRich);

  // Carve hollow 2-story interior across BOTH wings seamlessly
  g.clearBox(A + 5, 2, C + 5, B - 5, PLATE - 2, MAIN_Z1 - 5);
  g.clearBox(STEM_X0 + 5, 2, MAIN_Z1 - 6, STEM_X1 - 5, PLATE - 2, D - 5);

  // 3. Solid 2F Floor Slab + Interior Heavy Timber Tie-Beams & Columns
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, MAIN_Z1 - 5, floorPlank);
  g.box(STEM_X0 + 5, FLOOR2 - 2, MAIN_Z1 - 6, STEM_X1 - 5, FLOOR2, D - 5, floorPlank);

  for (const bx of [A + 45, STEM_X0 + 3, STEM_X1 - 3, B - 45]) {
    g.box(bx - 1, FLOOR2 - 3, C + 5, bx + 1, FLOOR2 - 3, MAIN_Z1 - 5, spruceDark);
    g.box(bx - 1, PLATE - 3, C + 5, bx + 1, PLATE - 2, MAIN_Z1 - 5, spruceDark);
  }
  for (const px of [STEM_X0 + 3, STEM_X1 - 3]) {
    g.box(px - 2, 2, MAIN_Z1 - 6, px + 2, PLATE - 2, MAIN_Z1 - 3, spruceDark);
    g.box(px - 3, 2, MAIN_Z1 - 8, px + 3, 5, MAIN_Z1 - 2, basaltQuoin);
    g.box(px - 2, FLOOR2 - 6, MAIN_Z1 - 8, px + 2, FLOOR2 - 3, MAIN_Z1 - 2, forgedIron);
  }

  // 4. Continuous Walkable 1F -> 2F Pine Staircase (East Bay: 17 steps flush to FLOOR2 = 54)
  g.clearBox(B - 27, FLOOR2 - 3, C + 16, B - 5, FLOOR2 + 2, MAIN_Z1 - 6);
  for (let i = 0; i < 17; i += 1) {
    const sy = 3 + Math.round((i + 1) * 3.0); // 6 .. 54
    const sz = 90 - i * 3; // 90 .. 42 -> meets landing z = 27..39
    g.box(B - 26, 2, sz - 3, B - 6, sy, sz, floorPlank);
    g.clearBox(B - 26, sy + 1, sz - 3, B - 6, PLATE - 3, sz);
  }
  g.box(B - 29, FLOOR2 + 1, C + 16, B - 28, FLOOR2 + 14, MAIN_Z1 - 5, spruceDark);
  g.box(B - 29, FLOOR2 + 14, C + 16, B - 28, FLOOR2 + 16, MAIN_Z1 - 5, forgedIron);

  // 5. Exterior Architectural Relief: Basalt Corner Quoins, Stepped Piers & Jetty Corbels
  const corners = [
    [A - 1, C - 1],
    [B, C - 1],
    [A - 1, MAIN_Z1],
    [B, MAIN_Z1],
    [STEM_X0 - 1, D],
    [STEM_X1, D],
  ];
  for (const [cx, cz] of corners) {
    for (let y = 2; y <= FLOOR2 - 3; y += 6) {
      g.box(cx - 2, y, cz - 2, cx + 2, y + 3, cz + 2, (Math.floor(y / 6) & 1) ? basaltQuoin : basaltDark);
    }
  }
  // Horizontal iron-riveted spruce belt course under 2F overhang
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2, MAIN_Z1 + 3, spruceDark);
  g.box(STEM_X0 - 3, FLOOR2 - 2, MAIN_Z1 - 2, STEM_X1 + 3, FLOOR2, D + 3, spruceDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, MAIN_Z1 - 5);
  g.clearBox(STEM_X0 + 5, FLOOR2 - 2, MAIN_Z1 - 6, STEM_X1 - 5, FLOOR2, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, MAIN_Z1 - 5, floorPlank);
  g.box(STEM_X0 + 5, FLOOR2 - 2, MAIN_Z1 - 6, STEM_X1 - 5, FLOOR2, D - 5, floorPlank);
  g.clearBox(B - 27, FLOOR2 - 3, C + 16, B - 5, FLOOR2 + 2, MAIN_Z1 - 6);
  for (let i = 15; i < 17; i += 1) {
    const sy = 3 + Math.round((i + 1) * 3.0);
    const sz = 90 - i * 3;
    g.box(B - 26, 2, sz - 3, B - 6, sy, sz, floorPlank);
  }

  // Vertical 2F dark-spruce timber posts & forged-iron tie plates around exterior
  for (const px of [A + 2, A + 38, STEM_X0, MID_X, STEM_X1, B - 38, B - 2]) {
    g.box(px, FLOOR2, C - 3, px + 2, PLATE, C - 2, spruceDark);
    g.box(px, FLOOR2 + 19, C - 3, px + 2, FLOOR2 + 22, C - 3, forgedIron);
  }
  for (const px of [STEM_X0, MID_X - 29, MID_X, MID_X + 29, STEM_X1]) {
    g.box(px, FLOOR2, D + 2, px + 2, PLATE, D + 3, spruceDark);
    g.box(px, FLOOR2 + 19, D + 3, px + 2, FLOOR2 + 22, D + 3, forgedIron);
  }

  // 6. Unobstructed Portals with ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`)
  const stemFrontStamp = wallFrame(g, 'front', D);
  const mainFrontStamp = wallFrame(g, 'front', MAIN_Z1);
  const rearStamp = wallFrame(g, 'rear', C);

  steppedPier(stemFrontStamp, {
    center: MID_X - DOOR_HALF_W - 4, base: 2, spring: DOOR_H + 2, half: 3,
    stone: basaltMid, trim: basaltQuoin,
  });
  steppedPier(stemFrontStamp, {
    center: MID_X + DOOR_HALF_W + 4, base: 2, spring: DOOR_H + 2, half: 3,
    stone: basaltMid, trim: basaltQuoin,
  });
  archRing(stemFrontStamp, {
    center: MID_X, spring: 36, radius: 17, thickness: 3, depth: 4,
    stone: basaltQuoin, joint: basaltDark, key: agedBronze,
  });
  steppedPier(mainFrontStamp, {
    center: 26, base: 2, spring: 26, half: 3,
    stone: basaltMid, trim: basaltQuoin,
  });
  steppedPier(mainFrontStamp, {
    center: 190, base: 2, spring: 26, half: 3,
    stone: basaltMid, trim: basaltQuoin,
  });

  // 6a. Main South Trading Portal (clear passage, zero glass)
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  g.box(MID_X - DOOR_HALF_W - 5, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 5, DOOR_H + 4, D + 6, spruceDark);
  g.box(MID_X - 3, DOOR_H + 1, D + 3, MID_X + 3, DOOR_H + 6, D + 8, forgedIron);
  for (let s = 0; s < 8; s += 1) {
    g.box(MID_X - 24, DOOR_H + 9 - Math.floor(s * 0.5), D + 2 + s, MID_X + 24, DOOR_H + 11 - Math.floor(s * 0.5), D + 3 + s, slateRoof);
  }

  // 6b. Rear North Cargo Loading Door + ArchitecturalRelief Arch
  g.clearBox(138, 2, C - 6, 166, 38, C + 6);
  archRing(rearStamp, {
    center: 152, spring: 28, radius: 15, thickness: 3, depth: 3,
    stone: basaltQuoin, joint: basaltDark, key: forgedIron,
  });
  g.box(134, 2, C - 3, 137, 40, C, spruceDark);
  g.box(167, 2, C - 3, 170, 40, C, spruceDark);
  g.box(132, 40, C - 5, 172, 43, C, spruceDark);
  g.box(131, 44, C - 9, 173, 46, C, slateRoof);

  // 7. Crossed Forged-Iron Halberd Hanging Signboard (South-West T-stem corner, 100% bonded)
  g.box(STEM_X0 - 14, 45, D + 2, STEM_X0, 47, D + 3, forgedIron);
  g.box(STEM_X0 - 3, 38, D + 2, STEM_X0, 45, D + 3, forgedIron);
  g.box(STEM_X0 - 11, 32, D + 2, STEM_X0 - 9, 45, D + 3, forgedIron);
  g.box(STEM_X0 - 14, 27, D + 2, STEM_X0 - 6, 37, D + 3, spruceDark);
  for (let k = 0; k < 8; k += 1) {
    g.box(STEM_X0 - 14 + k, 29 + k, D + 3, STEM_X0 - 13 + k, 29 + k, D + 3, steelBlade);
    g.box(STEM_X0 - 7 - k, 29 + k, D + 3, STEM_X0 - 6 - k, 29 + k, D + 3, steelBlade);
  }

  // 8. Twelve Narrow Windproof Deeply Recessed Mullion Windows
  for (const w of WINDOW_BAYS) {
    cutWindproofWindow(g, w, spruceDark, forgedIron, basaltQuoin, shutterPine);
  }

  // 9. Intersecting Steep Snow-Shedding T-Wing Slate Gable Roofs
  const mainZ0 = C - 8; // 14
  const mainZ1 = MAIN_Z1 + 8; // 107
  const mainMidZ = Math.floor((mainZ0 + mainZ1) * 0.5); // 60
  const mainRise = mainMidZ - mainZ0; // 46 (reaches y = 148)
  g.box(A - 6, PLATE, mainZ0, B + 6, PLATE, mainZ1, spruceDark);
  for (let dy = 1; dy <= mainRise; dy += 1) {
    const y = PLATE + dy;
    const rz0 = mainZ0 + dy;
    const rz1 = mainZ1 - dy;
    if (rz0 > rz1) break;
    g.box(A - 2, y, rz0, A + 2, y, rz1, redPineRich);
    g.box(B - 2, y, rz0, B + 2, y, rz1, redPineRich);
    g.box(A - 6, y, rz0, B + 6, y, Math.min(rz0 + 3, rz1), slateRoof);
    g.box(A - 6, y, Math.max(rz1 - 3, rz0), B + 6, y, rz1, slateRoof);
  }
  g.box(A - 6, PLATE + mainRise, mainMidZ - 2, B + 6, PLATE + mainRise + 3, mainMidZ + 2, slateRidge);
  for (const fx of [A - 5, B + 5]) {
    g.box(fx, PLATE + mainRise + 3, mainMidZ, fx + 1, PLATE + mainRise + 10, mainMidZ + 1, forgedIron);
  }

  const stemX0 = STEM_X0 - 8; // 62
  const stemX1 = STEM_X1 + 8; // 155
  const stemRise = MID_X - stemX0; // 46
  g.box(stemX0, PLATE, mainMidZ, stemX1, PLATE, D + 8, spruceDark);
  for (let dy = 1; dy <= stemRise; dy += 1) {
    const y = PLATE + dy;
    const rx0 = stemX0 + dy;
    const rx1 = stemX1 - dy;
    if (rx0 > rx1) break;
    g.box(rx0, y, D - 2, rx1, y, D + 2, redPineRich);
    g.box(rx0, y, mainMidZ, Math.min(rx0 + 3, rx1), y, D + 8, slateRoof);
    g.box(Math.max(rx1 - 3, rx0), y, mainMidZ, rx1, y, D + 8, slateRoof);
  }
  g.box(MID_X - 2, PLATE + stemRise, mainMidZ, MID_X + 2, PLATE + stemRise + 3, D + 8, slateRidge);
  g.box(MID_X, PLATE + stemRise + 3, D + 6, MID_X + 1, PLATE + stemRise + 11, D + 7, forgedIron);

  // 10. North-West Stone Hearth & Real Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 5, basaltMid);
  g.box(CHIM_X0 + 2, FLOOR2, CHIM_Z0 + 2, CHIM_X1 - 2, PLATE + 22, C + 3, basaltDark);
  g.box(CHIM_X0 + 3, PLATE + 23, CHIM_Z0 + 3, CHIM_X1 - 3, CHIM_TOP - 3, C + 2, basaltMid);
  g.box(CHIM_X0 + 2, CHIM_TOP - 3, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP, C + 3, basaltQuoin);
  g.clearBox(CHIM_CX - 6, 2, C - 3, CHIM_CX + 6, 19, C + 8);
  g.box(CHIM_CX - 8, 2, C + 3, CHIM_CX - 6, 21, C + 8, basaltQuoin);
  g.box(CHIM_CX + 6, 2, C + 3, CHIM_CX + 8, 21, C + 8, basaltQuoin);
  g.box(CHIM_CX - 10, 21, C + 3, CHIM_CX + 10, 23, C + 10, spruceDark);
  g.box(CHIM_CX - 5, 2, C - 2, CHIM_CX + 5, 2, C + 3, forgedIron);
  g.box(CHIM_CX - 3, 3, C, CHIM_CX + 3, 5, C + 2, 0xff8b2e, 'emissive_lamp');
  g.clearBox(CHIM_CX - 3, 10, CHIM_Z0 + 5, CHIM_CX + 3, CHIM_TOP + 3, C - 2);

  // 11. Rich 1F & 2F Fur & Armory Interior Furnishing
  g.box(102, 2, 58, 144, 13, 62, spruceDark);
  g.box(101, 14, 56, 146, 15, 64, redPineRich);
  g.box(118, 2, 45, 125, 8, 50, spruceDark);
  g.box(117, 9, 45, 126, 13, 50, forgedIron);

  for (const rz of [48, 70]) {
    g.box(32, 2, rz, 34, 26, rz + 2, spruceDark);
    g.box(61, 2, rz, 63, 26, rz + 2, spruceDark);
    g.box(32, 24, rz, 63, 26, rz + 2, spruceDark);
    g.box(35, 10, rz - 2, 43, 24, rz + 3, wolfFur);
    g.box(45, 8, rz - 2, 53, 24, rz + 3, bearFur);
    g.box(54, 11, rz - 2, 59, 24, rz + 3, silverFur);
  }

  for (const wx of [STEM_X0 + 8, STEM_X1 - 11]) {
    g.box(wx, 2, 106, wx + 3, 26, 125, spruceDark);
    for (const wz of [109, 115, 122]) {
      g.box(wx + 1, 5, wz, wx + 2, 24, wz + 1, steelBlade);
    }
    g.box(wx, 13, 112, wx + 3, 19, 118, forgedIron);
  }

  g.box(MID_X - 13, FLOOR2 + 1, 117, MID_X + 13, FLOOR2 + 11, 125, spruceDark);
  g.box(MID_X - 14, FLOOR2 + 12, 115, MID_X + 14, FLOOR2 + 13, 126, redPineRich);
  g.box(MID_X - 3, FLOOR2 + 14, 118, MID_X + 3, FLOOR2 + 15, 123, crimsonWool);

  g.box(29, FLOOR2 + 1, 61, 48, FLOOR2 + 6, 74, spruceDark);
  g.box(30, FLOOR2 + 7, 62, 46, FLOOR2 + 10, 72, wolfFur);
  g.box(30, FLOOR2 + 7, 62, 35, FLOOR2 + 11, 72, crimsonWool);
  g.box(80, FLOOR2 + 1, 30, 102, FLOOR2 + 11, 43, bearFur);
  g.box(83, FLOOR2 + 12, 32, 99, FLOOR2 + 19, 42, wolfFur);
  g.box(109, FLOOR2 + 1, 30, 131, FLOOR2 + 13, 43, spruceDark);
  g.box(109, FLOOR2 + 6, 30, 131, FLOOR2 + 7, 43, forgedIron);

  // 12. Nocturnal Iron Lanterns & Solid Banner Crossbars
  stampBracketLantern(g, MID_X - 21, 35, D + 6, 0, -1, forgedIron, agedBronze);
  stampBracketLantern(g, MID_X + 21, 35, D + 6, 0, -1, forgedIron, agedBronze);
  stampBracketLantern(g, 133, 34, C - 5, 0, 1, forgedIron, agedBronze);
  stampHangingIronLantern(g, MID_X, FLOOR2 - 3, 74, forgedIron, agedBronze);
  stampHangingIronLantern(g, MID_X, PLATE - 3, 74, forgedIron, agedBronze);

  for (const b of BANNER_ANCHORS) {
    const wallZ = b.z > MAIN_Z1 + 16 ? D : MAIN_Z1;
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 2, b.z, spruceDark);
    g.box(b.x, b.y, wallZ, b.x + 1, b.y + 2, b.z, forgedIron);
  }

  ctx.inspectGrid?.(g, 'root');

  // 13. Build Glass Panes & Anchored Wool Pennants
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 2.5 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 2.5 + 0.5 : w.u + 0.5;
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
          toLocalZ(b.z + 0.4),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,10,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.85,"hz":3.5,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
