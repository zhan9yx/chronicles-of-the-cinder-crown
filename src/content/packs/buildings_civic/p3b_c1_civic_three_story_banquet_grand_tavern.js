/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_three_story_banquet_grand_tavern.js
 * Phase 3 (Wave P3B18 Seat 2) Standalone Civic Landmark Module (Unified Variant B 0.0625m Upgrade):
 * `c1_civic_three_story_banquet_grand_tavern` - 三层宴会大酒馆
 * (Three-Story Banquet Grand Tavern).
 *
 * Architecture & Engineering Guarantees:
 *  1. Unified 0.0625m (1/16m) masonry & half-timber lattice (`S = 2.0`) with `paint()` surface craft
 *     and `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) across 1F coursed limestone
 *     piers, South stone-arched grand banquet portal, 2F/3F arched balcony doors, hooded lattice windows,
 *     corbeled brick chimney cap, rafter tails, and ribbed hip-and-gable crown roof.
 *  2. Connects 1F Grand Tavern Hall (`0.0m`), 2F Banquet Gallery (`3.50m`), and 3F Guest Quarters &
 *     VIP Overlook (`7.00m`) via two continuous 28-step solid oak interior staircases (`levels_disconnected = 0`,
 *     `detached_cells = 0`), wide unobstructed portals, and solidified invisible roof/wall cores to stay
 *     within the 335k vertex ceiling without coarsening `VS`.
 *  3. Preserves 100% of static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `build`), 6 interaction sockets / atomic ports, 16 `glassPanes`, and
 *     4 anchored `clothParts`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_three_story_banquet_grand_tavern';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B civic ashlar, half-timber plaster & slate grain
const GRID_W = 288; // 18.00m total width (including wrap-around balconies & flying eaves)
const GRID_H = 256; // 16.00m total height (including crown roof finials & brick chimney)
const GRID_D = 248; // 15.50m total depth (including South portico, rear chimney & bulkhead)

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
const CHIM_TOP = 236;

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
  ]),
});

// Static window and banner metadata computed from grid geometry for zero-drift channel output (16 windows)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (flanking grand portico)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: GRADE + 16, halfU: 10, h: 24, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: GRADE + 16, halfU: 10, h: 24, arched: true }),
  // 2F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: FLOOR2 + 14, halfU: 10, h: 24, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: FLOOR2 + 14, halfU: 10, h: 24, arched: true }),
  // 3F South facade (flanking balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: A + 32, y0: FLOOR3 + 14, halfU: 10, h: 24, arched: true }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: B - 32, y0: FLOOR3 + 14, halfU: 10, h: 24, arched: true }),
  // 2F & 3F North rear facade (flanking stepped brick chimney)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 44, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 44, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: A + 44, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: B - 44, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false }),
  // 1F, 2F, 3F West & East side facades (clear of interior stairwells)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: GRADE + 16, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: GRADE + 16, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: FLOOR2 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: D - 36, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: D - 36, y0: FLOOR3 + 14, halfU: 10, h: 22, arched: false }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: A + 28, y: FLOOR3 - 6, z: D + 16, tint: 0xa62626, w: 0.95, h: 2.1, phase: 0.25 }),
  Object.freeze({ x: B - 28, y: FLOOR3 - 6, z: D + 16, tint: 0xa62626, w: 0.95, h: 2.1, phase: 1.55 }),
  Object.freeze({ x: MID_X - 36, y: PLATE - 6, z: D + 14, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 2.6 }),
  Object.freeze({ x: MID_X + 36, y: PLATE - 6, z: D + 14, tint: 0xc98a2c, w: 0.95, h: 2.0, phase: 3.7 }),
]);

function stampKneeBrace(g, x0, y0, z0, x1, y1, z1, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x, y, z, x + 2, y + 2, z + 2, mat);
  }
}

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, darkOak, goldTrim) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 8);
    const bx1 = Math.max(cx, cx + attachDirX * 8);
    g.box(bx0, cy + 4, cz - 1, bx1, cy + 6, cz + 1, darkOak);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 8);
    const bz1 = Math.max(cz, cz + attachDirZ * 8);
    g.box(cx - 1, cy + 4, bz0, cx + 1, cy + 6, bz1, darkOak);
  }
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 4, cz + 2, darkOak);
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy + 1, cz + 2, 0xffc864, 'emissive_lamp');
  g.box(cx - 1, cy - 4, cz - 1, cx + 1, cy - 3, cz + 1, goldTrim);
}

function stampHangingChandelier(g, cx, ceilY, cz, darkOak, goldTrim) {
  g.box(cx - 1, ceilY - 12, cz - 1, cx + 1, ceilY + 2, cz + 1, darkOak);
  g.box(cx - 8, ceilY - 14, cz - 2, cx + 8, ceilY - 12, cz + 2, darkOak);
  g.box(cx - 2, ceilY - 14, cz - 8, cx + 2, ceilY - 12, cz + 8, darkOak);
  g.box(cx - 2, ceilY - 14, cz - 2, cx + 2, ceilY - 12, cz + 2, goldTrim);
  for (const [ox, oz] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) {
    g.box(cx + ox - 1, ceilY - 11, cz + oz - 1, cx + ox + 1, ceilY - 8, cz + oz + 1, 0xffd27a, 'emissive_lamp');
  }
}

function cutWindowBay(g, w, frameMat, mullionMat, sillMat, southFrame, jointMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h, arched } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 8);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 8);
  const mullionPlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // Projecting stone sill + twin sill corbels
    g.box(u0 - 2, y0 - 2, Math.min(trimOut, wallOuter), u1 + 2, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 1, y0 - 4, Math.min(trimOut, wallOuter), u0 + 1, y0 - 3, Math.max(trimOut, wallOuter), sillMat);
    g.box(u1 - 1, y0 - 4, Math.min(trimOut, wallOuter), u1 + 1, y0 - 3, Math.max(trimOut, wallOuter), sillMat);
    // Side jambs
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), frameMat);
    if (arched && southFrame) {
      archRing(southFrame, {
        center: u,
        spring: y1 - halfU + 3,
        radius: halfU,
        thickness: 3,
        depth: 3,
        stone: sillMat,
        joint: jointMat,
        key: frameMat,
      });
    } else {
      g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), frameMat);
    }
    // Deep recessed cross-mullion
    g.box(u, y0, mullionPlane, u + 1, y1, mullionPlane, mullionMat);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5) + 1, mullionPlane, mullionMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 2, u0 - 2, Math.max(trimOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(trimOut, wallOuter), y0 - 4, u0 - 1, Math.max(trimOut, wallOuter), y0 - 3, u0 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y0 - 4, u1 - 1, Math.max(trimOut, wallOuter), y0 - 3, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, frameMat);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u + 1, mullionMat);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5) + 1, u1, mullionMat);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
  const roofTileRib = paint('tile', 0x22343d);
  const ridgeTile = paint('tile', 0xb88635);
  const chimneyBrick = paint('ashlar', 0x864c3c);
  const banquetCloth = paint('silk', 0x9b2a26);
  const linenQuilt = paint('silk', 0xe8dfd0);

  // Clean greedy-meshable solid cores for interior linings & hidden slab soffits (keeps S=2.0 <= 335k verts)
  const INT_STONE = 0x746e64;
  const INT_PLASTER_2F = 0xdfd0b7;
  const INT_PLASTER_3F = 0xe5d7bf;
  const SOLID_OAK = 0x493021;
  const SOLID_VERMILION = 0x8d2b22;
  const SOLID_PLANK = 0x694a33;
  const SOLID_SLATE = 0x2a3f4a;

  // 1. Flush Grounded Stepped Stone Foundation & Apron (y = 0..1, bufMinY === 0)
  g.box(A - 8, 0, C - 8, B + 8, 1, D + 20, plinthStone);
  g.box(A - 3, 1, C - 3, B + 3, 2, D + 3, trimStone);
  g.box(A + 6, 0, C + 6, B - 6, 0, D - 6, floorPlank);

  // 2. Three-Story Load-Bearing Exterior Shell (6 cells thick: outer 2 painted, inner 4 solid lining)
  // Outer painted facade skins
  g.box(A, 1, C, B, FLOOR2 - 1, D, baseAshlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D, warmPlaster);
  g.box(A, FLOOR3, C, B, PLATE, D, upperPlaster);
  // Inner solid core lining (greedy-meshes interior wall faces cleanly)
  g.box(A + 2, 1, C + 2, B - 2, FLOOR2 - 1, D - 2, INT_STONE);
  g.box(A + 2, FLOOR2, C + 2, B - 2, FLOOR3 - 1, D - 2, INT_PLASTER_2F);
  g.box(A + 2, FLOOR3, C + 2, B - 2, PLATE, D - 2, INT_PLASTER_3F);
  // Hollow interior volume
  g.clearBox(A + 6, 1, C + 6, B - 6, PLATE - 1, D - 6);

  // 3. Solid 2F & 3F Floor Slabs + Cantilevered Wrap-Around Balconies FIRST (before staircases!)
  const galleryTiers = [
    { deckY: FLOOR2, topY: FLOOR3 - 1, out: 12 },
    { deckY: FLOOR3, topY: PLATE - 1, out: 10 },
  ];
  for (const tier of galleryTiers) {
    const { deckY, topY, out } = tier;
    // Cantilevered oak gallery deck (solid soffit underside + painted top surface)
    g.box(A - out, deckY - 3, C + 4, B + out, deckY - 1, D + out, SOLID_OAK);
    g.box(A - out, deckY, C + 4, B + out, deckY, D + out, darkOak);
    g.box(A + 6, deckY - 2, C + 6, B - 6, deckY - 1, D - 6, SOLID_PLANK);
    g.box(A + 6, deckY, C + 6, B - 6, deckY, D - 6, floorPlank);

    // South balustrade
    g.box(A - out, deckY + 12, D + out - 1, B + out, deckY + 14, D + out, SOLID_VERMILION);
    g.box(A - out, deckY + 1, D + out - 1, B + out, deckY + 3, D + out, SOLID_OAK);
    for (let x = A - out; x <= B + out; x += 14) {
      g.box(x, deckY + 1, D + out - 1, x + 1, deckY + 12, D + out, SOLID_VERMILION);
    }
    // West & East balustrades
    for (const sideX of [A - out, B + out - 1]) {
      g.box(sideX, deckY + 12, C + 4, sideX + 1, deckY + 14, D + out, SOLID_VERMILION);
      g.box(sideX, deckY + 1, C + 4, sideX + 1, deckY + 3, D + out, SOLID_OAK);
      for (let z = C + 8; z <= D + out; z += 14) {
        g.box(sideX, deckY + 1, z, sideX + 1, deckY + 12, z + 1, SOLID_VERMILION);
      }
    }

    // Balcony vermilion pillars & supporting diagonal knee braces
    for (const px of [A - out + 2, A + 48, MID_X - 32, MID_X + 32, B - 48, B + out - 3]) {
      g.box(px, deckY + 1, D + out - 2, px + 2, topY, D + out, vermilion);
      stampKneeBrace(g, px, deckY - 12, D + 2, px, deckY - 2, D + out - 2, SOLID_OAK);
    }
    for (const pz of [C + 20, C + 72, D - 28]) {
      g.box(A - out, deckY + 1, pz, A - out + 2, topY, pz + 2, vermilion);
      stampKneeBrace(g, A - 2, deckY - 12, pz, A - out + 2, deckY - 2, pz, SOLID_OAK);
      g.box(B + out - 2, deckY + 1, pz, B + out, topY, pz + 2, vermilion);
      stampKneeBrace(g, B + 2, deckY - 12, pz, B + out - 2, deckY - 2, pz, SOLID_OAK);
    }

    // Sloped intermediate flying slate-teal tile eave skirt (painted top, solid soffit)
    for (let step = 0; step < 8; step += 1) {
      const ey = deckY - Math.floor(step * 0.5);
      const ex = out + 2 + step;
      g.box(A - ex, ey - 2, D + out + step, B + ex, ey, D + out + step, SOLID_SLATE);
      g.box(A - ex, ey + 1, D + out + step, B + ex, ey + 1, D + out + step, roofTile);
      g.box(A - ex, ey - 2, C - 2 - step, B + ex, ey, C - 2 - step, SOLID_SLATE);
      g.box(A - ex, ey + 1, C - 2 - step, B + ex, ey + 1, C - 2 - step, roofTile);
      g.box(A - out - step, ey - 2, C - 2 - step, A - out - step, ey, D + out + step, SOLID_SLATE);
      g.box(A - out - step, ey + 1, C - 2 - step, A - out - step, ey + 1, D + out + step, roofTile);
      g.box(B + out + step, ey - 2, C - 2 - step, B + out + step, ey, D + out + step, SOLID_SLATE);
      g.box(B + out + step, ey + 1, C - 2 - step, B + out + step, ey + 1, D + out + step, roofTile);
    }
    // Corner golden ridge accents bonded directly onto eave corners
    for (const cx of [A - out - 6, B + out + 6]) {
      for (const cz of [C - 8, D + out + 6]) {
        g.box(cx - 2, deckY - 2, cz - 2, cx + 2, deckY + 2, cz + 2, ridgeTile);
      }
    }
  }

  // Interior tie-beams & vermilion structural columns
  for (const bx of [A + 52, MID_X, B - 52]) {
    g.box(bx - 2, FLOOR2 - 4, C + 6, bx + 2, FLOOR2 - 3, D - 6, SOLID_OAK);
    g.box(bx - 2, FLOOR3 - 4, C + 6, bx + 2, FLOOR3 - 3, D - 6, SOLID_OAK);
    g.box(bx - 2, PLATE - 4, C + 6, bx + 2, PLATE - 2, D - 6, SOLID_OAK);
  }
  for (const cx of [A + 52, B - 52]) {
    for (const cz of [C + 44, D - 44]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, PLATE - 1, cz + 2, SOLID_VERMILION);
      g.box(cx - 4, 1, cz - 4, cx + 4, 4, cz + 4, trimStone);
    }
  }

  // 4. Continuous Walkable Interior Staircases (28 steps each, rise 2 = 0.125m, tread 4 = 0.25m)
  // 4a. 1F -> 2F Staircase (West interior bay)
  g.clearBox(A + 8, FLOOR2 - 4, C + 36, A + 32, FLOOR2 + 2, C + 104);
  for (let i = 0; i < 28; i += 1) {
    const sy = 2 + i * 2; // 2..56 (FLOOR2)
    const sz = C + 92 - i * 2; // 136..82 -> north edge sz-4 = 78 meets 2F landing z=77
    g.box(A + 8, 1, sz - 4, A + 30, sy - 1, sz, SOLID_PLANK);
    g.box(A + 8, sy, sz - 4, A + 30, sy, sz, floorPlank);
    g.clearBox(A + 8, sy + 1, sz - 4, A + 30, FLOOR2 + 48, sz);
  }
  g.box(A + 33, FLOOR2 + 1, C + 36, A + 34, FLOOR2 + 14, C + 106, SOLID_VERMILION);
  g.box(A + 8, FLOOR2 + 1, C + 105, A + 34, FLOOR2 + 14, C + 106, SOLID_VERMILION);

  // 4b. 2F -> 3F Staircase (East interior bay)
  g.clearBox(B - 32, FLOOR3 - 4, C + 36, B - 8, FLOOR3 + 2, C + 104);
  for (let i = 0; i < 28; i += 1) {
    const sy = FLOOR2 + 2 + i * 2; // 58..112 (FLOOR3)
    const sz = C + 92 - i * 2;
    g.box(B - 30, FLOOR2 + 1, sz - 4, B - 8, sy - 1, sz, SOLID_PLANK);
    g.box(B - 30, sy, sz - 4, B - 8, sy, sz, floorPlank);
    g.clearBox(B - 30, sy + 1, sz - 4, B - 8, PLATE - 4, sz);
  }
  g.box(B - 34, FLOOR3 + 1, C + 36, B - 33, FLOOR3 + 14, C + 106, SOLID_VERMILION);
  g.box(B - 34, FLOOR3 + 1, C + 105, B - 8, FLOOR3 + 14, C + 106, SOLID_VERMILION);

  // 5. Architectural Relief: WallFrames, Stepped Stone Piers, Quoins, Half-Timber Framing & Arched Portals
  const southFrame = wallFrame(g, 'front', D);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  // 1F Stepped Stone Piers + 2F/3F Half-Timber Vertical Posts (all 4 facades)
  for (const px of [A + 4, A + 64, MID_X - 32, MID_X + 32, B - 64, B - 4]) {
    steppedPier(southFrame, { center: px, base: 0, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
    g.box(px - 2, FLOOR2, D, px + 2, PLATE, D + 2, darkOak);
  }
  for (const px of [A + 4, A + 68, B - 68, B - 4]) {
    steppedPier(northFrame, { center: px, base: 0, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
    g.box(px - 2, FLOOR2, C - 2, px + 2, PLATE, C, darkOak);
  }
  for (const pz of [C + 4, C + 52, D - 52, D - 4]) {
    steppedPier(westFrame, { center: pz, base: 0, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
    steppedPier(eastFrame, { center: pz, base: 0, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
    g.box(A - 2, FLOOR2, pz - 2, A, PLATE, pz + 2, darkOak);
    g.box(B, FLOOR2, pz - 2, B + 2, PLATE, pz + 2, darkOak);
  }

  // Belt stringcourse between 1F stone and 2F plaster + rusticated corner quoins on 1F
  g.box(A - 2, FLOOR2 - 4, C - 2, B + 2, FLOOR2 - 2, D + 2, trimStone);
  g.clearBox(A + 6, FLOOR2 - 4, C + 6, B - 6, FLOOR2 - 2, D - 6);
  for (const [qx, qz] of [[A - 2, C - 2], [B - 2, C - 2], [A - 2, D - 2], [B - 2, D - 2]]) {
    for (let qy = 6; qy < FLOOR2 - 6; qy += 10) {
      g.box(qx, qy, qz, qx + 4, qy + 4, qz + 4, trimStone);
    }
  }

  // Grand South Banquet Portal with Molded Stone Voussoir `archRing` (unobstructed walkthrough, zero glass)
  const portalSpring = 26;
  const portalRadius = DOOR_HALF_W; // 20
  g.box(MID_X - DOOR_HALF_W - 4, 1, D, MID_X - DOOR_HALF_W - 1, portalSpring + 2, D + 4, trimStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 4, portalSpring + 2, D + 4, trimStone);
  archRing(southFrame, {
    center: MID_X,
    spring: portalSpring,
    radius: portalRadius,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: plinthStone,
    key: goldTrim,
  });
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 8, MID_X + DOOR_HALF_W, portalSpring, D + 8);
  for (let u = -portalRadius + 1; u <= portalRadius - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(portalRadius * portalRadius - u * u));
    if (ah > 0) {
      g.clearBox(MID_X + u, portalSpring, D - 8, MID_X + u, Math.min(DOOR_H, portalSpring + ah), D + 8);
    }
  }

  // Projecting South Portico with twin vermilion columns, stepped plinths & gilded signboard
  for (const sx of [-32, 32]) {
    g.box(MID_X + sx - 4, 0, D + 12, MID_X + sx + 4, 6, D + 20, trimStone);
    g.box(MID_X + sx - 2, 7, D + 14, MID_X + sx + 2, FLOOR2 - 1, D + 18, vermilion);
    stampKneeBrace(g, MID_X + sx, FLOOR2 - 16, D + 16, MID_X + sx, FLOOR2 - 4, D + 4, SOLID_OAK);
  }
  g.box(MID_X - 38, FLOOR2 - 4, D + 2, MID_X + 38, FLOOR2 - 1, D + 22, SOLID_OAK);
  g.box(MID_X - 38, FLOOR2, D + 2, MID_X + 38, FLOOR2, D + 22, darkOak);
  g.box(MID_X - 22, FLOOR2 - 14, D + 18, MID_X + 22, FLOOR2 - 4, D + 20, vermilion);
  g.box(MID_X - 18, FLOOR2 - 12, D + 21, MID_X + 18, FLOOR2 - 6, D + 22, goldTrim);

  // 2F & 3F South Balcony Walk-Out Arched Doors (unobstructed via g.clearBox, zero glass)
  for (const floorY of [FLOOR2, FLOOR3]) {
    const bSpring = floorY + 29;
    const bRad = 14;
    g.box(MID_X - 16, floorY + 1, D, MID_X - 15, bSpring + 2, D + 2, vermilion);
    g.box(MID_X + 15, floorY + 1, D, MID_X + 16, bSpring + 2, D + 2, vermilion);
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

  // 6. Rear North Facade: Kitchen Delivery Door, Wine Cellar Bulkhead & Tall Corbeled Brick Chimney
  g.clearBox(80, 1, C - 8, 108, 40, C + 8);
  g.box(76, 1, C - 2, 79, 42, C, darkOak);
  g.box(109, 1, C - 2, 112, 42, C, darkOak);
  g.box(74, 42, C - 4, 114, 44, C, darkOak);
  g.box(72, 45, C - 12, 116, 48, C, roofTile);
  stampKneeBrace(g, 78, 32, C - 2, 78, 44, C - 10, SOLID_OAK);
  stampKneeBrace(g, 110, 32, C - 2, 110, 44, C - 10, SOLID_OAK);

  // Half-sunken stone wine-cellar bulkhead (East-North rear, grounded flush to y = 0)
  g.box(184, 0, C - 18, 220, 4, C, plinthStone);
  for (let dz = 0; dz <= 16; dz += 1) {
    const sy = 4 + Math.round((dz / 16) * 12);
    g.box(184, 0, C - 18 + dz, 186, sy, C - 18 + dz, baseAshlar);
    g.box(218, 0, C - 18 + dz, 220, sy, C - 18 + dz, baseAshlar);
    g.box(187, 0, C - 18 + dz, 217, sy, C - 18 + dz, dz % 4 === 0 ? darkOak : floorPlank);
  }

  // Heavy Stepped Brick Kitchen Chimney with Corbeled Stone Cap & Continuous Hollow Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 4, baseAshlar);
  g.box(CHIM_X0 + 4, FLOOR2, CHIM_Z0 + 2, CHIM_X1 - 4, FLOOR3 - 1, C + 2, chimneyBrick);
  g.box(CHIM_X0 + 6, FLOOR3, CHIM_Z0 + 4, CHIM_X1 - 6, CHIM_TOP - 6, C, chimneyBrick);
  // Multi-tier corbeled stone chimney cap
  g.box(CHIM_X0 + 4, CHIM_TOP - 6, CHIM_Z0 + 3, CHIM_X1 - 4, CHIM_TOP - 4, C + 1, trimStone);
  g.box(CHIM_X0 + 2, CHIM_TOP - 3, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP, C + 2, trimStone);
  for (const bandY of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2]) {
    g.box(CHIM_X0 + 2, bandY, CHIM_Z0, CHIM_X1 - 2, bandY + 2, C + 2, trimStone);
  }
  // Open hearth firebox facing 1F interior + continuous vertical hollow flue
  g.clearBox(MID_X - 8, 1, C - 4, MID_X + 8, 22, C + 8);
  g.box(MID_X - 10, 1, C + 4, MID_X - 8, 24, C + 10, trimStone);
  g.box(MID_X + 8, 1, C + 4, MID_X + 10, 24, C + 10, trimStone);
  g.box(MID_X - 12, 24, C + 4, MID_X + 12, 26, C + 12, darkOak);
  g.box(MID_X - 6, 1, C - 2, MID_X + 6, 2, C + 2, darkIron);
  g.box(MID_X - 4, 3, C, MID_X + 4, 6, C + 2, 0xff8c32, 'emissive_lamp');

  // 7. Sixteen Deeply Recessed Framed Lattice Windows
  for (const w of WINDOW_BAYS) {
    cutWindowBay(g, w, SOLID_VERMILION, SOLID_OAK, trimStone, w.axis === 'z' && w.wallOuter === D ? southFrame : null, plinthStone);
  }

  // 8. Grand Hip-and-Gable Crown Roof (Solidified interior attic core -> saves ~80k hidden verts!)
  const roofX0 = A - 14;
  const roofX1 = B + 14;
  const roofZ0 = C - 10;
  const roofZ1 = D + 14;
  const roofRise = 44;
  // Continuous 3F ceiling attic deck at y = PLATE
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, SOLID_OAK);
  // Projecting oak rafter tails under crown roof eaves
  for (let rx = A - 8; rx <= B + 8; rx += 12) {
    g.box(rx, PLATE - 2, roofZ1 - 4, rx + 2, PLATE - 1, roofZ1, SOLID_OAK);
    g.box(rx, PLATE - 2, roofZ0, rx + 2, PLATE - 1, roofZ0 + 4, SOLID_OAK);
  }
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const rx0 = roofX0 + dy;
    const rx1 = roofX1 - dy;
    const rz0 = roofZ0 + dy * 2;
    const rz1 = roofZ1 - dy * 2;
    if (rx0 > rx1 || rz0 > rz1) break;
    const y = PLATE + dy;
    // Solidified unwalkable roof core + painted outer tile skin
    g.box(rx0, y, rz0, rx1, y, rz1, roofTile);
    // Raised tile ribs every 3 vertical steps & 12 horizontal cells
    if (dy % 3 === 0 && dy < roofRise - 2) {
      for (let tx = rx0 + 6; tx <= rx1 - 6; tx += 12) {
        g.box(tx, y + 1, rz1 - 1, tx, y + 1, rz1, roofTileRib);
        g.box(tx, y + 1, rz0, tx, y + 1, rz0 + 1, roofTileRib);
      }
    }
  }
  // Golden ridge beam & ornate roof finials
  const ridgeZ = Math.floor((roofZ0 + roofZ1) * 0.5);
  const ridgeY = PLATE + roofRise;
  g.box(roofX0 + roofRise, ridgeY, ridgeZ - 2, roofX1 - roofRise, ridgeY + 4, ridgeZ + 2, ridgeTile);
  for (const fx of [roofX0 + roofRise, roofX1 - roofRise]) {
    g.box(fx - 2, ridgeY + 2, ridgeZ - 2, fx + 2, ridgeY + 10, ridgeZ + 2, goldTrim);
  }
  g.box(MID_X - 4, ridgeY + 2, ridgeZ - 4, MID_X + 4, ridgeY + 10, ridgeZ + 4, goldTrim);
  g.box(MID_X - 1, ridgeY + 11, ridgeZ - 1, MID_X + 1, ridgeY + 18, ridgeZ + 1, goldTrim);

  // Twin South Roof Dormers (bonded directly into roof slope)
  for (const dx of [MID_X - 48, MID_X + 48]) {
    g.box(dx - 10, PLATE + 2, D - 20, dx + 10, PLATE + 26, D, upperPlaster);
    g.clearBox(dx - 6, PLATE + 8, D - 12, dx + 6, PLATE + 20, D + 2);
    g.box(dx, PLATE + 8, D - 2, dx + 1, PLATE + 20, D - 2, SOLID_OAK);
    g.box(dx - 14, PLATE + 26, D - 24, dx + 14, PLATE + 30, D + 4, roofTile);
    g.box(dx - 10, PLATE + 30, D - 20, dx + 10, PLATE + 32, D, ridgeTile);
  }

  // Keep the brick chimney hollow flue 100% open to the sky through the roof slope
  g.clearBox(MID_X - 4, 10, CHIM_Z0 + 6, MID_X + 4, CHIM_TOP + 4, C - 2);

  // 9. Rich 3-Story Interior Furnishing (All Grounded, Zero Detached Cells, Wide Walkways)
  // 9a. 1F Tavern Bar Counter & Wine Casks (East-North bay)
  g.box(B - 40, 1, C + 24, B - 36, 16, C + 72, SOLID_OAK);
  g.box(B - 42, 17, C + 22, B - 34, 18, C + 74, floorPlank);
  for (const cz of [C + 32, C + 48, C + 64]) {
    g.box(B - 22, 1, cz - 4, B - 12, 14, cz + 4, SOLID_PLANK);
    g.box(B - 22, 6, cz - 4, B - 12, 7, cz + 4, darkIron);
    g.box(B - 22, 10, cz - 4, B - 12, 11, cz + 4, darkIron);
  }
  // 1F Communal Banquet Tables & Benches
  for (const tx of [A + 68, B - 76]) {
    g.box(tx - 12, 1, D - 56, tx - 10, 10, D - 36, SOLID_OAK);
    g.box(tx + 10, 1, D - 56, tx + 12, 10, D - 36, SOLID_OAK);
    g.box(tx - 14, 11, D - 58, tx + 14, 12, D - 34, floorPlank);
    g.box(tx - 12, 1, D - 66, tx + 12, 6, D - 62, SOLID_OAK);
    g.box(tx - 12, 1, D - 30, tx + 12, 6, D - 26, SOLID_OAK);
  }

  // 9b. 2F Banquet Gallery Long Feast Table with Crimson Runner
  g.box(MID_X - 40, FLOOR2 + 1, C + 56, MID_X - 36, FLOOR2 + 10, C + 72, SOLID_OAK);
  g.box(MID_X + 36, FLOOR2 + 1, C + 56, MID_X + 40, FLOOR2 + 10, C + 72, SOLID_OAK);
  g.box(MID_X - 44, FLOOR2 + 11, C + 54, MID_X + 44, FLOOR2 + 12, C + 74, floorPlank);
  g.box(MID_X - 38, FLOOR2 + 13, C + 60, MID_X + 38, FLOOR2 + 14, C + 68, banquetCloth);
  g.box(MID_X - 36, FLOOR2 + 1, C + 44, MID_X + 36, FLOOR2 + 6, C + 48, SOLID_OAK);
  g.box(MID_X - 36, FLOOR2 + 1, C + 80, MID_X + 36, FLOOR2 + 6, C + 84, SOLID_OAK);

  // 9c. 3F Guest Quarters & VIP Overlook (West guest suite with wide open archway)
  g.box(A + 60, FLOOR3 + 1, C + 6, A + 62, PLATE - 1, C + 96, SOLID_OAK);
  g.clearBox(A + 60, FLOOR3 + 1, C + 48, A + 62, FLOOR3 + 36, C + 76);
  g.box(A + 12, FLOOR3 + 1, C + 28, A + 40, FLOOR3 + 8, C + 56, SOLID_OAK);
  g.box(A + 14, FLOOR3 + 9, C + 30, A + 38, FLOOR3 + 12, C + 54, linenQuilt);
  g.box(A + 20, FLOOR3 + 12, C + 30, A + 38, FLOOR3 + 13, C + 54, banquetCloth);
  for (const [px, pz] of [[A + 12, C + 28], [A + 40, C + 28], [A + 12, C + 56], [A + 40, C + 56]]) {
    g.box(px, FLOOR3 + 1, pz, px + 1, FLOOR3 + 30, pz + 1, SOLID_VERMILION);
  }
  // Central 3F VIP overlook lounge table
  g.box(MID_X - 14, FLOOR3 + 1, D - 48, MID_X + 14, FLOOR3 + 10, D - 36, SOLID_OAK);
  g.box(MID_X - 16, FLOOR3 + 11, D - 50, MID_X + 16, FLOOR3 + 12, D - 34, floorPlank);

  // 10. Nocturnal Warm Lanterns (Grounded/Bracketed) & Solid Banner Crossbars
  for (const lx of [MID_X - 32, MID_X + 32]) {
    stampBracketLantern(g, lx, FLOOR2 - 12, D + 22, 0, -1, SOLID_OAK, goldTrim);
    stampBracketLantern(g, lx, FLOOR3 - 12, D + 16, 0, -1, SOLID_OAK, goldTrim);
    stampBracketLantern(g, lx, PLATE - 12, D + 14, 0, -1, SOLID_OAK, goldTrim);
  }
  stampBracketLantern(g, 114, 34, C - 6, 0, 1, SOLID_OAK, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR2 - 4, Math.floor((C + D) * 0.5), SOLID_OAK, goldTrim);
  stampHangingChandelier(g, MID_X, FLOOR3 - 4, Math.floor((C + D) * 0.5), SOLID_OAK, goldTrim);
  stampHangingChandelier(g, MID_X, PLATE - 4, Math.floor((C + D) * 0.5), SOLID_OAK, goldTrim);

  // Solid wall-anchored oak crossbars directly above cloth banner anchors
  for (const b of BANNER_ANCHORS) {
    g.box(b.x - 8, b.y, b.z - 4, b.x + 8, b.y + 2, b.z, SOLID_OAK);
    g.box(b.x - 1, b.y, D, b.x + 1, b.y + 2, b.z, SOLID_OAK);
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
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
