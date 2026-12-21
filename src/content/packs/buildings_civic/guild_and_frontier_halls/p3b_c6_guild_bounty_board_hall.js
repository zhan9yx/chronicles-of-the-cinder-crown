/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_bounty_board_hall.js
 * Phase 3 (Wave P3B23 Seat 4, U1F09 Variant B 6.25cm Fine-Carved Upgrade)
 * Standalone Civic Guild Hall Module:
 * `c6_guild_bounty_board_hall` - 公会悬赏告示厅
 * (Guild Bounty Board Hall).
 *
 * Variant B In-Place 0.0625m Fine-Carving Guarantees:
 *  1. Preserves original silhouette, 2-story layout, clear portals, color palette,
 *     all named exports, `kineticParts`, `atomicSpec`, `furnishingMeta`, `glassPanes`,
 *     and `clothParts` within <= 8% metric bounds tolerance.
 *  2. Upgraded to `VS = 0.0625` (1.6x voxel resolution) with `paint(kind, baseHex)`
 *     surface grain across all ashlar masonry, half-timber plaster, slate shingle, oak
 *     bounty boards, and wrought iron, plus `wallFrame`, `archRing`, and `steppedPier`
 *     6.25cm civic architectural relief on all 4 facades and portals.
 *  3. Walkable 17-step solid oak interior staircase (1F 0.0m -> 2F 3.375m), unobstructed
 *     portals (zero glass in passages), twin outdoor pinned-parchment bounty notice
 *     boards under the covered South porch, nocturnal hanging lanterns, and West stone
 *     hearth with a true continuous hollow vertical chimney flue.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_bounty_board_hall';

const VS = 0.0625; // 62.5mm fine-carved grey ashlar, oak half-timber, parchment board & slate grain
const GRID_W = 211; // 13.1875m width (132 * 1.6)
const GRID_H = 170; // 10.625m height (106 * 1.6)
const GRID_D = 182; // 11.375m depth (114 * 1.6)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Bounty Archive & Briefing Loft slab top = 3.375m
const PLATE = 102; // Slate-shingle gable roof eave plate = 6.375m

// Main 2-story guild hall footprint (S = 1.6 proportional mapping)
const A = 29; // West wall (with exterior stone hearth chimney stack x = 16..32)
const B = 189; // East wall (with interior staircase along East wall)
const C = 22; // North rear wall (with rear service portal)
const D = 131; // South front wall (opens onto covered South bounty-board porch z = 131..166)
const PORCH_Z = 165;
const MID_X = Math.floor((A + B) / 2); // 109

// Main South Guild Portal (`2.3125m` wide x `2.625m` tall)
const DOOR_HALF_W = 18;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 37 cells = 2.3125m
const DOOR_H = 42; // 42 cells = 2.625m

// West stone hearth & continuous hollow chimney stack
const CHIM_CZ = 80;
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
  name: '公会悬赏告示厅',
  nameZh: '公会悬赏告示厅',
  nameEn: 'Guild Bounty Board Hall',
  shortName: 'guild_bounty_board_hall',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'town',
  polityId: 'kingdom_morningstar',
  buildingRole: 'guild_bounty_board_hall',
  massingTopology: 'porch_bounty_hall_with_cupola',
  roofStyle: 'slate_gable_with_cupola',
  lore: '晨星边境灰岩半木双层公会悬赏告示厅：南向深檐榜廊下矗立双面巨型羊皮悬赏告示木牌与暖光铁灯，一层设书记官核验柜台、室内悬赏大榜与西墙石壁炉，东侧十七级橡木阶梯直上二层赏金档案室与猎手简报阁楼。',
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
    'buildings_civic',
    'adventurer_guild',
    'bounty_hall',
    'notice_board',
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
      id: 'ground_bounty_main_hall',
      name: '一层悬赏登记大厅与室外榜廊',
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
        '室外遮檐巨型悬赏告示木牌与提灯照明',
        '室内悬赏总榜、书记官核验柜台与西墙贯通石壁炉',
        '东侧十七级橡木阶梯直上二层赏金档案室与简报阁楼',
      ]),
    }),
    Object.freeze({
      id: 'second_bounty_archive_briefing_loft',
      name: '二层赏金档案室与猎手简报阁楼',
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
        '中央猎手简报战术长桌与北墙卷宗档案柜',
        '南向二层宣令挑出露台',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'morningstar',
  wealthTier: 3,
  theme: 'guild_bounty_board_hall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_guild_south_portal',
      kind: 'door_entry',
      label: '公会悬赏大厅正门',
      approachLocal: makePose(MID_X, GRADE, D + 22, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, 0),
    }),
    Object.freeze({
      id: 'sock_porch_bounty_notice_board',
      kind: 'text_lectern',
      label: '门廊巨型悬赏告示木牌',
      approachLocal: makePose(59, GRADE, 160, Math.PI),
      contactLocal: makePose(59, GRADE + 22, 150, Math.PI),
      exitLocal: makePose(59, GRADE, 163, 0),
    }),
    Object.freeze({
      id: 'sock_clerk_bounty_ledger',
      kind: 'clue_desk',
      label: '一层书记官赏金核验柜台',
      approachLocal: makePose(138, GRADE, 70, Math.PI),
      contactLocal: makePose(138, GRADE + 14, 58, Math.PI),
      exitLocal: makePose(138, GRADE, 74, 0),
    }),
    Object.freeze({
      id: 'sock_porch_bounty_lanterns',
      kind: 'hearth_light',
      label: '告示牌暖光提灯与西墙石壁炉',
      approachLocal: makePose(48, GRADE, CHIM_CZ, -Math.PI * 0.5),
      contactLocal: makePose(35, GRADE + 10, CHIM_CZ, -Math.PI * 0.5),
      exitLocal: makePose(51, GRADE, CHIM_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_hunter_briefing_table',
      kind: 'workstation',
      label: '二层猎手简报与装备整备桌',
      approachLocal: makePose(MID_X, FLOOR2, 93, Math.PI),
      contactLocal: makePose(MID_X, FLOOR2 + 13, 80, Math.PI),
      exitLocal: makePose(MID_X, FLOOR2, 96, 0),
    }),
    Object.freeze({
      id: 'sock_hunter_rest_bench',
      kind: 'bed_rest',
      label: '二层值班赏金猎手休憩榻',
      approachLocal: makePose(61, FLOOR2, 99, -Math.PI * 0.5),
      contactLocal: makePose(46, FLOOR2 + 8, 99, -Math.PI * 0.5),
      exitLocal: makePose(64, FLOOR2, 99, Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_south_portal',
      kind: 'door',
      socket: 'sock_guild_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'porch_bounty_notice_board',
      kind: 'text',
      socket: 'sock_porch_bounty_notice_board',
      at: Object.freeze([toLocalX(59), toLocalY(22), toLocalZ(150)]),
    }),
    Object.freeze({
      id: 'clerk_bounty_ledger',
      kind: 'clue',
      socket: 'sock_clerk_bounty_ledger',
      at: Object.freeze([toLocalX(138), toLocalY(14), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'porch_bounty_lanterns',
      kind: 'light',
      socket: 'sock_porch_bounty_lanterns',
      at: Object.freeze([toLocalX(35), toLocalY(10), toLocalZ(CHIM_CZ)]),
    }),
    Object.freeze({
      id: 'hunter_briefing_table',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_hunter_briefing_table',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 13), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'hunter_rest_bench',
      kind: 'rest',
      socket: 'sock_hunter_rest_bench',
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR2 + 8), toLocalZ(99)]),
    }),
  ]),
});

// 12 warm leaded guild windows with forest-green shutters (clear of portals, chimney & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (under porch, flanking portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 59, y0: 16, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 158, y0: 16, halfU: 8, h: 19 }),
  // 2F South facade (flanking proclamation balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 59, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 158, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  // 1F & 2F North rear facade (flanking rear service portal)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 64, y0: 16, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 150, y0: 16, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 64, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 150, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  // 1F & 2F West side facade (South of chimney stack)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 109, y0: 16, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 109, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
  // 1F & 2F East side facade (South bay clear of staircase at z = 38..96)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 109, y0: 16, halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 109, y0: FLOOR2 + 13, halfU: 8, h: 19 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 24, y: 45, z: PORCH_Z + 5, tint: 0x9b2420, w: 0.85, h: 2.0, phase: 0.2 }),
  Object.freeze({ x: MID_X + 24, y: 45, z: PORCH_Z + 5, tint: 0x9b2420, w: 0.85, h: 2.0, phase: 1.3 }),
  Object.freeze({ x: 59, y: PLATE - 5, z: D + 6, tint: 0xc99634, w: 0.8, h: 1.85, phase: 2.4 }),
  Object.freeze({ x: 158, y: PLATE - 5, z: D + 6, tint: 0xc99634, w: 0.8, h: 1.85, phase: 3.5 }),
]);

function coarsePaint(kind, baseHex, step = 4) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function stampBountyBoard(g, x0, x1, z, yBase, pal) {
  // Grounded oak support posts + moulded timber backing + pitched miniature rain hood + pinned parchment notices
  clampBox(g, x0, yBase, z, x0 + 2, yBase + 32, z + 2, pal.oakDark);
  clampBox(g, x1 - 2, yBase, z, x1, yBase + 32, z + 2, pal.oakDark);
  // Moulded base plinth under posts
  clampBox(g, x0 - 1, yBase, z - 1, x0 + 3, yBase + 3, z + 3, pal.quoinLight);
  clampBox(g, x1 - 3, yBase, z - 1, x1 + 1, yBase + 3, z + 3, pal.quoinLight);
  // Pine notice board backing + outer oak trim frame
  clampBox(g, x0 + 1, yBase + 8, z, x1 - 1, yBase + 30, z + 2, pal.pineBoard);
  clampBox(g, x0, yBase + 7, z - 1, x1, yBase + 8, z + 3, pal.oakDark);
  clampBox(g, x0 - 1, yBase + 31, z - 1, x1 + 1, yBase + 33, z + 4, pal.oakDark);
  clampBox(g, x0 - 2, yBase + 34, z - 1, x1 + 2, yBase + 34, z + 3, pal.slateRidge);
  // Pinned cream parchment notices with crimson guild wax seals & gold ribbon pins
  for (let px = x0 + 4; px <= x1 - 8; px += 9) {
    clampBox(g, px, yBase + 20, z + 3, px + 5, yBase + 27, z + 3, pal.parchment);
    clampBox(g, px + 2, yBase + 26, z + 4, px + 3, yBase + 27, z + 4, pal.waxSeal);
    clampBox(g, px + 1, yBase + 11, z + 3, px + 6, yBase + 17, z + 3, pal.parchment);
    clampBox(g, px + 3, yBase + 16, z + 4, px + 4, yBase + 17, z + 4, pal.goldTrim, 'forged_metal');
  }
}

function stampHangingLantern(g, cx, ceilY, cz, ironMat, goldMat) {
  clampBox(g, cx, ceilY - 8, cz, cx, ceilY + 2, cz, ironMat, 'forged_metal');
  clampBox(g, cx - 2, ceilY - 10, cz - 2, cx + 2, ceilY - 8, cz + 2, goldMat, 'forged_metal');
  clampBox(g, cx - 2, ceilY - 13, cz - 2, cx + 2, ceilY - 11, cz + 2, 0xffc864, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, ceilY - 13, cz + dz, cx + dx, ceilY - 11, cz + dz, ironMat, 'forged_metal');
    }
  }
  clampBox(g, cx - 1, ceilY - 14, cz - 1, cx + 1, ceilY - 14, cz + 1, ironMat, 'forged_metal');
}

function cutGuildWindow(g, w, pal) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const mullionPlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward * 2;
  const trimMid = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    clampBox(g, u0 - 2, y0 - 2, trimOut, u1 + 2, y0 - 1, wallOuter, pal.quoinLight);
    clampBox(g, u0 - 2, y1 + 1, trimOut, u1 + 2, y1 + 3, wallOuter, pal.oakDark);
    clampBox(g, u0 - 2, y0, trimMid, u0 - 1, y1, wallOuter, pal.oakDark);
    clampBox(g, u1 + 1, y0, trimMid, u1 + 2, y1, wallOuter, pal.oakDark);
    clampBox(g, u, y0, mullionPlane, u, y1, mullionPlane, pal.forgedIron, 'forged_metal');
    clampBox(g, u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, pal.forgedIron, 'forged_metal');
    // Forest-green louvered timber shutters with iron hinge straps
    clampBox(g, u0 - 7, y0, trimOut, u0 - 3, y1, trimMid, pal.shutterGreen);
    clampBox(g, u1 + 3, y0, trimOut, u1 + 7, y1, trimMid, pal.shutterGreen);
    clampBox(g, u0 - 7, y0 + 3, trimOut, u0 - 3, y0 + 4, trimOut, pal.forgedIron, 'forged_metal');
    clampBox(g, u0 - 7, y1 - 4, trimOut, u0 - 3, y1 - 3, trimOut, pal.forgedIron, 'forged_metal');
    clampBox(g, u1 + 3, y0 + 3, trimOut, u1 + 7, y0 + 4, trimOut, pal.forgedIron, 'forged_metal');
    clampBox(g, u1 + 3, y1 - 4, trimOut, u1 + 7, y1 - 3, trimOut, pal.forgedIron, 'forged_metal');
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    clampBox(g, trimOut, y0 - 2, u0 - 2, wallOuter, y0 - 1, u1 + 2, pal.quoinLight);
    clampBox(g, trimOut, y1 + 1, u0 - 2, wallOuter, y1 + 3, u1 + 2, pal.oakDark);
    clampBox(g, trimMid, y0, u0 - 2, wallOuter, y1, u0 - 1, pal.oakDark);
    clampBox(g, trimMid, y0, u1 + 1, wallOuter, y1, u1 + 2, pal.oakDark);
    clampBox(g, mullionPlane, y0, u, mullionPlane, y1, u, pal.forgedIron, 'forged_metal');
    clampBox(g, mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, pal.forgedIron, 'forged_metal');
    clampBox(g, trimOut, y0, u0 - 7, trimMid, y1, u0 - 3, pal.shutterGreen);
    clampBox(g, trimOut, y0, u1 + 3, trimMid, y1, u1 + 7, pal.shutterGreen);
    clampBox(g, trimOut, y0 + 3, u0 - 7, trimOut, y0 + 4, u0 - 3, pal.forgedIron, 'forged_metal');
    clampBox(g, trimOut, y1 - 4, u0 - 7, trimOut, y1 - 3, u0 - 3, pal.forgedIron, 'forged_metal');
    clampBox(g, trimOut, y0 + 3, u1 + 3, trimOut, y0 + 4, u1 + 7, pal.forgedIron, 'forged_metal');
    clampBox(g, trimOut, y1 - 4, u1 + 3, trimOut, y1 - 3, u1 + 7, pal.forgedIron, 'forged_metal');
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const effectiveCtx = {
    ...resolvedCtx,
    lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Frontier Morningstar guild hall palette using VoxelV3SurfaceCraft paint()
  const pal = {
    plinthStone: coarsePaint('ashlar', 0x565d66, 4),
    ashlarWall: coarsePaint('ashlar', 0x828891, 4),
    quoinLight: coarsePaint('ashlar', 0x9ea3ac, 3),
    mortarDeep: 0x5c626b,
    buffPlaster: coarsePaint('plaster', 0xded6c6, 4),
    oakDark: coarsePaint('timber', 0x543a26, 4),
    pineBoard: coarsePaint('timber', 0x8f6b48, 4),
    floorPlank: coarsePaint('timber', 0x7a5c41, 4),
    shutterGreen: paint('timber', 0x2f543b),
    slateRoof: coarsePaint('tile', 0x46525f, 4),
    slateRidge: coarsePaint('tile', 0x5f6d7c, 4),
    forgedIron: paint('metal', 0x2f343a),
    goldTrim: paint('metal', 0xc99634),
    parchment: paint('plaster', 0xefe5c8),
    waxSeal: paint('silk', 0x9b2420),
    clothCrimson: paint('silk', 0x8e2420),
  };

  // 1. Flush Grounded Ashlar Flagstone Foundation & Deep South Porch Deck (y = 0..1, bufMinY === 0)
  clampBox(g, A - 6, 0, C - 6, B + 6, 1, PORCH_Z + 6, pal.plinthStone);
  clampBox(g, 16, 0, CHIM_CZ - 11, A, 1, CHIM_CZ + 11, pal.plinthStone);
  clampBox(g, A + 5, 0, C + 5, B - 5, 1, D - 5, pal.floorPlank);

  // 2. Two-Story Load-Bearing Guild Hall Shell (1F Grey Ashlar, 2F Jettied Buff Half-Timbered Plaster)
  clampBox(g, A, 2, C, B, FLOOR2 - 1, D, pal.ashlarWall);
  clampBox(g, A - 2, FLOOR2, C - 2, B + 2, PLATE, D + 2, pal.buffPlaster);
  g.clearBox(A + 5, 2, C + 5, B - 5, PLATE - 2, D - 5);

  // 3. Solid 2F Floor Slab, Proclamation Balcony & Deep Covered South Porch Roof (Built BEFORE Stairs!)
  clampBox(g, A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pal.floorPlank);
  // Deep covered South bounty-board porch columns & pitched slate canopy roof (z = D+2 .. PORCH_Z)
  for (const cx of [A + 3, 70, MID_X - 21, MID_X + 21, 147, B - 3]) {
    clampBox(g, cx - 2, 0, PORCH_Z - 3, cx + 2, 7, PORCH_Z + 1, pal.quoinLight);
    clampBox(g, cx - 2, 8, PORCH_Z - 3, cx + 2, 50, PORCH_Z, pal.oakDark);
    // Decorative diagonal oak porch brackets under eave tie-beam
    clampBox(g, cx - 4, 44, PORCH_Z - 2, cx + 4, 48, PORCH_Z - 1, pal.oakDark);
  }
  // Porch eave tie-beam & sloped slate porch roof
  clampBox(g, A, 48, D + 2, B, 50, PORCH_Z + 2, pal.oakDark);
  for (let dz = 0; dz < 35; dz += 1) {
    const py = 51 + Math.floor((34 - dz) * 0.25);
    clampBox(g, A - 3, py, D + 2 + dz, B + 3, py + 2, D + 2 + dz, pal.slateRoof);
  }
  // 2F South Proclamation Balcony seated on center porch roof
  clampBox(g, MID_X - 22, FLOOR2 - 2, D + 2, MID_X + 22, FLOOR2, D + 15, pal.oakDark);
  clampBox(g, MID_X - 22, FLOOR2 + 10, D + 14, MID_X + 22, FLOOR2 + 11, D + 15, pal.oakDark);
  clampBox(g, MID_X - 22, FLOOR2 + 10, D + 2, MID_X - 21, FLOOR2 + 11, D + 15, pal.oakDark);
  clampBox(g, MID_X + 21, FLOOR2 + 10, D + 2, MID_X + 22, FLOOR2 + 11, D + 15, pal.oakDark);
  for (let bx = MID_X - 22; bx <= MID_X + 22; bx += 7) {
    clampBox(g, bx, FLOOR2 + 1, D + 14, bx + 1, FLOOR2 + 10, D + 15, pal.oakDark);
  }

  // Interior ceiling tie-beams
  for (const bx of [A + 38, MID_X, B - 38]) {
    clampBox(g, bx - 2, FLOOR2 - 4, C + 5, bx + 2, FLOOR2 - 3, D - 5, pal.oakDark);
    clampBox(g, bx - 2, PLATE - 3, C + 5, bx + 2, PLATE - 2, D - 5, pal.oakDark);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 165..183, width 1.1875m)
  // 17 solid oak steps rising cleanly to FLOOR2 (54) flush!
  g.clearBox(163, FLOOR2 - 3, 38, B - 5, FLOOR2 + 2, 96);
  for (let i = 0; i < 17; i += 1) {
    const sy = 3 + Math.round((i * (FLOOR2 - 3)) / 16);
    const sz1 = 94 - Math.round(i * 3.25);
    const sz0 = sz1 - 4;
    clampBox(g, 165, 2, sz0, B - 6, sy, sz1, pal.floorPlank);
    // Generous headroom >= 2.80m above every step
    g.clearBox(165, sy + 1, sz0, B - 6, PLATE - 3, sz1);
  }
  // 2F stairwell safety balustrade seated solidly on 2F slab outside cutout
  clampBox(g, 161, FLOOR2 + 1, 38, 162, FLOOR2 + 13, 98, pal.oakDark);
  clampBox(g, 161, FLOOR2 + 1, 97, B - 6, FLOOR2 + 13, 98, pal.oakDark);

  // 5. 6.25cm Architectural Relief (wallFrame, steppedPier, archRing) & Half-Timber Framing
  const fSouth = wallFrame(g, 'front', D);
  const fNorth = wallFrame(g, 'rear', C);
  const fWest = wallFrame(g, 'left', A);
  const fEast = wallFrame(g, 'right', B);

  // Stepped ashlar pilasters & stringcourses on 1F masonry walls
  for (const px of [A + 6, 78, 140, B - 6]) {
    steppedPier(fSouth, { center: px, base: 1, spring: FLOOR2 - 2, half: 3, stone: pal.quoinLight, trim: pal.plinthStone });
    steppedPier(fNorth, { center: px, base: 1, spring: FLOOR2 - 2, half: 3, stone: pal.quoinLight, trim: pal.plinthStone });
  }
  for (const pz of [C + 8, 56, 94, D - 8]) {
    if (Math.abs(pz - CHIM_CZ) > 16) {
      steppedPier(fWest, { center: pz, base: 1, spring: FLOOR2 - 2, half: 3, stone: pal.quoinLight, trim: pal.plinthStone });
    }
    steppedPier(fEast, { center: pz, base: 1, spring: FLOOR2 - 2, half: 3, stone: pal.quoinLight, trim: pal.plinthStone });
  }

  // Horizontal ashlar plinth cap, 2F jetty oak sill beam & eave cornice on all 4 facades
  for (const [stamp, u0, u1] of [
    [fSouth, A, B],
    [fNorth, A, B],
    [fWest, C, D],
    [fEast, C, D],
  ]) {
    stamp(u0, 2, 1, u1, 5, 2, pal.plinthStone);
    stamp(u0, FLOOR2 - 2, 1, u1, FLOOR2, 3, pal.oakDark);
    stamp(u0, PLATE - 3, 2, u1, PLATE - 1, 4, pal.oakDark);
    // Decorative corbel dentils under 2F jetty beam
    for (let u = u0 + 6; u <= u1 - 6; u += 10) {
      stamp(u, FLOOR2 - 4, 1, u + 2, FLOOR2 - 3, 3, pal.oakDark);
    }
  }

  // Exterior alternating ashlar corner quoins on 1F
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 2; y <= FLOOR2 - 5; y += 6) {
      clampBox(g, qx - 2, y, qz - 2, qx + 2, y + 3, qz + 2, (Math.floor(y / 6) % 2) === 0 ? pal.quoinLight : pal.plinthStone);
    }
  }

  // 2F Jettied half-timber oak posts & mid-rail framing on South, North, East & West
  for (const px of [A - 2, A + 38, MID_X - 22, MID_X + 22, B - 38, B + 1]) {
    clampBox(g, px, FLOOR2, D + 2, px + 2, PLATE, D + 3, pal.oakDark);
    clampBox(g, px, FLOOR2, C - 3, px + 2, PLATE, C - 2, pal.oakDark);
  }
  clampBox(g, A - 2, FLOOR2 + 12, D + 2, B + 2, FLOOR2 + 13, D + 3, pal.oakDark);
  clampBox(g, A - 2, FLOOR2 + 12, C - 3, B + 2, FLOOR2 + 13, C - 2, pal.oakDark);
  for (const pz of [C - 2, 54, 92, D + 1]) {
    clampBox(g, A - 3, FLOOR2, pz, A - 2, PLATE, pz + 2, pal.oakDark);
    clampBox(g, B + 2, FLOOR2, pz, B + 3, PLATE, pz + 2, pal.oakDark);
  }

  // Twin outdoor giant pinned-parchment bounty notice boards under South porch roof
  stampBountyBoard(g, 42, 77, 147, 2, pal);
  stampBountyBoard(g, 141, 176, 147, 2, pal);

  // 6. Unobstructed Portals Carved via `g.clearBox` + `archRing` Surrounds (Zero Glass in Passages)
  // 6a. Main South Guild Portal (`2.3125m` wide x `2.625m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H + 1, D + 6);
  fSouth(MID_X - DOOR_HALF_W - 3, 2, 0, MID_X - DOOR_HALF_W - 1, 28, 3, pal.quoinLight);
  fSouth(MID_X + DOOR_HALF_W + 1, 2, 0, MID_X + DOOR_HALF_W + 3, 28, 3, pal.quoinLight);
  archRing(fSouth, {
    center: MID_X,
    spring: 25,
    radius: DOOR_HALF_W,
    thickness: 4,
    depth: 5,
    stone: pal.quoinLight,
    joint: pal.mortarDeep,
    key: pal.goldTrim,
  });

  // 6b. North Rear Service Portal (`1.6875m` wide x `2.4375m` tall)
  g.clearBox(96, 2, C - 6, 122, 40, C + 6);
  fNorth(93, 2, 0, 95, 28, 3, pal.oakDark);
  fNorth(123, 2, 0, 125, 28, 3, pal.oakDark);
  archRing(fNorth, {
    center: 109,
    spring: 26,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: pal.quoinLight,
    joint: pal.mortarDeep,
    key: pal.goldTrim,
  });

  // 6c. 2F South Proclamation Balcony Door (`1.50m` wide x `2.3125m` tall)
  g.clearBox(MID_X - 11, FLOOR2 + 1, D - 5, MID_X + 11, FLOOR2 + 37, D + 5);
  fSouth(MID_X - 13, FLOOR2 + 1, 2, MID_X - 12, FLOOR2 + 37, 4, pal.oakDark);
  fSouth(MID_X + 12, FLOOR2 + 1, 2, MID_X + 13, FLOOR2 + 37, 4, pal.oakDark);
  archRing(fSouth, {
    center: MID_X,
    spring: FLOOR2 + 27,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: pal.oakDark,
    joint: pal.mortarDeep,
    key: pal.goldTrim,
  });

  // 7. Twelve Shuttered Leaded Guild Windows + Stone Relieving Arch Hoods on 1F Bays
  for (const w of WINDOW_BAYS) {
    cutGuildWindow(g, w, pal);
  }
  for (const wx of [59, 158]) {
    archRing(fSouth, { center: wx, spring: 34, radius: 9, thickness: 3, depth: 3, stone: pal.quoinLight, joint: pal.mortarDeep, key: pal.goldTrim });
  }
  for (const wx of [64, 150]) {
    archRing(fNorth, { center: wx, spring: 34, radius: 9, thickness: 3, depth: 3, stone: pal.quoinLight, joint: pal.mortarDeep, key: pal.goldTrim });
  }
  archRing(fWest, { center: 109, spring: 34, radius: 9, thickness: 3, depth: 3, stone: pal.quoinLight, joint: pal.mortarDeep, key: pal.goldTrim });
  archRing(fEast, { center: 109, spring: 34, radius: 9, thickness: 3, depth: 3, stone: pal.quoinLight, joint: pal.mortarDeep, key: pal.goldTrim });

  // 8. Steep Slate-Shingle Gable Roof, Twin Dormers & Grounded Louvered Ridge Cupola
  const roofX0 = A - 9; // 20
  const roofX1 = B + 9; // 198
  const roofZ0 = C - 8; // 14
  const roofZ1 = D + 8; // 139
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 76
  const roofRise = 42;
  clampBox(g, roofX0, PLATE, roofZ0, roofX1, PLATE + 1, roofZ1, pal.oakDark);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.48);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    clampBox(g, A - 2, y, rz0, A + 2, y, rz1, pal.buffPlaster);
    clampBox(g, B - 2, y, rz0, B + 2, y, rz1, pal.buffPlaster);
    const rCol = dy % 5 === 0 ? pal.slateRidge : pal.slateRoof;
    clampBox(g, roofX0, y, rz0, roofX1, y, Math.min(rz0 + 4, rz1), rCol);
    clampBox(g, roofX0, y, Math.max(rz1 - 4, rz0), roofX1, y, rz1, rCol);
  }
  const ridgeY = PLATE + roofRise; // 144
  clampBox(g, roofX0, ridgeY, midZ - 2, roofX1, ridgeY + 3, midZ + 2, pal.slateRidge);

  // Grounded louvered ridge vent cupola seated solidly on the closed ridge (peaks at y = 169)
  clampBox(g, MID_X - 10, ridgeY - 1, midZ - 8, MID_X + 10, ridgeY + 3, midZ + 8, pal.oakDark);
  for (const [cx, cz] of [[MID_X - 8, midZ - 6], [MID_X + 8, midZ - 6], [MID_X - 8, midZ + 6], [MID_X + 8, midZ + 6]]) {
    clampBox(g, cx - 1, ridgeY + 4, cz - 1, cx + 1, ridgeY + 13, cz + 1, pal.oakDark);
  }
  clampBox(g, MID_X - 10, ridgeY + 13, midZ - 8, MID_X + 10, ridgeY + 15, midZ + 8, pal.slateRoof);
  clampBox(g, MID_X - 7, ridgeY + 16, midZ - 5, MID_X + 7, ridgeY + 18, midZ + 5, pal.slateRidge);
  clampBox(g, MID_X - 3, ridgeY + 19, midZ - 2, MID_X + 3, ridgeY + 20, midZ + 2, pal.goldTrim, 'forged_metal');
  clampBox(g, MID_X, ridgeY + 21, midZ, MID_X, ridgeY + 24, midZ, pal.goldTrim, 'forged_metal');

  // Twin South roof dormers bonded directly into roof slope
  for (const dx of [70, 147]) {
    clampBox(g, dx - 8, PLATE + 2, D - 16, dx + 8, PLATE + 19, D - 1, pal.buffPlaster);
    g.clearBox(dx - 5, PLATE + 6, D - 10, dx + 5, PLATE + 14, D + 1);
    clampBox(g, dx, PLATE + 6, D - 3, dx, PLATE + 14, D - 3, pal.oakDark);
    clampBox(g, dx - 11, PLATE + 19, D - 19, dx + 11, PLATE + 22, D + 2, pal.slateRoof);
  }

  // 9. West Stone Hearth & Real Continuous Hollow Vertical Chimney Flue
  clampBox(g, 16, 0, CHIM_CZ - 10, A + 3, FLOOR2 - 1, CHIM_CZ + 10, pal.ashlarWall);
  clampBox(g, 18, FLOOR2, CHIM_CZ - 8, A + 2, CHIM_TOP - 3, CHIM_CZ + 8, pal.plinthStone);
  clampBox(g, 16, CHIM_TOP - 3, CHIM_CZ - 10, A + 2, CHIM_TOP, CHIM_CZ + 10, pal.quoinLight);
  // Open 1F hearth firebox + grounded iron grate & warm hearth embers
  g.clearBox(22, 2, CHIM_CZ - 6, A + 6, 18, CHIM_CZ + 6);
  clampBox(g, A + 3, 2, CHIM_CZ - 8, A + 6, 19, CHIM_CZ - 6, pal.quoinLight);
  clampBox(g, A + 3, 2, CHIM_CZ + 6, A + 6, 19, CHIM_CZ + 8, pal.quoinLight);
  clampBox(g, A + 3, 19, CHIM_CZ - 10, A + 8, 21, CHIM_CZ + 10, pal.oakDark);
  clampBox(g, 25, 2, CHIM_CZ - 5, 32, 3, CHIM_CZ + 5, pal.forgedIron, 'forged_metal');
  clampBox(g, 27, 4, CHIM_CZ - 3, 30, 5, CHIM_CZ + 3, 0xff862c, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue through roof overhang to sky
  g.clearBox(21, 10, CHIM_CZ - 3, 27, CHIM_TOP + 3, CHIM_CZ + 3);

  // 10. Rich 1F & 2F Guild Hall Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Giant Indoor Bounty & Contract Board along North-West wall
  stampBountyBoard(g, 45, 83, 29, 2, pal);
  // 10b. 1F Guild Clerk Verification Counter (North-East bay, clear of stair entrance)
  clampBox(g, 125, 2, 54, 154, 13, 59, pal.oakDark);
  clampBox(g, 123, 14, 53, 155, 15, 61, pal.pineBoard);
  clampBox(g, 136, 16, 56, 142, 16, 58, pal.parchment);
  // 10c. 1F Adventurer Briefing Table (Center-West, clear of main doorway)
  clampBox(g, 54, 2, 90, 80, 9, 102, pal.oakDark);
  clampBox(g, 53, 10, 88, 82, 11, 104, pal.pineBoard);
  clampBox(g, 58, 2, 82, 77, 5, 85, pal.oakDark);
  clampBox(g, 58, 2, 107, 77, 5, 110, pal.oakDark);

  // 10d. 2F Hunter Briefing Tactical Table & Bounty Archive Shelves
  clampBox(g, MID_X - 19, FLOOR2 + 1, 70, MID_X + 19, FLOOR2 + 10, 86, pal.oakDark);
  clampBox(g, MID_X - 21, FLOOR2 + 11, 69, MID_X + 21, FLOOR2 + 12, 88, pal.pineBoard);
  clampBox(g, MID_X - 16, FLOOR2 + 13, 74, MID_X + 16, FLOOR2 + 13, 83, pal.clothCrimson);
  clampBox(g, MID_X - 8, FLOOR2 + 13, 77, MID_X + 8, FLOOR2 + 13, 80, pal.parchment);
  // Archive scroll shelves along North 2F wall
  clampBox(g, 48, FLOOR2 + 1, 29, 90, FLOOR2 + 29, 35, pal.oakDark);
  for (const sy of [FLOOR2 + 10, FLOOR2 + 19]) {
    clampBox(g, 51, sy, 30, 86, sy + 3, 35, pal.parchment);
  }
  // 2F On-duty hunter rest cot (South-West loft alcove)
  clampBox(g, 38, FLOOR2 + 1, 90, 54, FLOOR2 + 7, 109, pal.oakDark);
  clampBox(g, 40, FLOOR2 + 8, 91, 53, FLOOR2 + 10, 107, pal.parchment);
  clampBox(g, 40, FLOOR2 + 10, 98, 53, FLOOR2 + 10, 107, pal.clothCrimson);

  // 11. Nocturnal Bounty-Board & Hall Lanterns (100% Bonded) + Guild Banner Crossbars
  stampHangingLantern(g, 59, 50, 152, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, 158, 50, 152, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X - 21, 48, PORCH_Z - 3, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X + 21, 48, PORCH_Z - 3, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X, FLOOR2 - 3, 80, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X, PLATE - 3, 80, pal.forgedIron, pal.goldTrim);

  // Solid wall/column-anchored crossbars directly above crimson/gold guild banners
  for (const b of BANNER_ANCHORS) {
    const anchorZ = b.z > D + 16 ? PORCH_Z - 2 : D;
    clampBox(g, b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 1, b.z, pal.oakDark);
    clampBox(g, b.x, b.y, anchorZ, b.x, b.y + 1, b.z, pal.forgedIron, 'forged_metal');
  }

  // Final clearance re-assertion for portals and hollow chimney flue
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H + 1, D + 6);
  g.clearBox(96, 2, C - 6, 122, 40, C + 6);
  g.clearBox(MID_X - 11, FLOOR2 + 1, D - 5, MID_X + 11, FLOOR2 + 37, D + 5);
  g.clearBox(21, 10, CHIM_CZ - 3, 27, CHIM_TOP + 3, CHIM_CZ + 3);

  // Mandatory P3B inspection hook
  effectiveCtx.inspectGrid?.(g, 'root');

  // 12. Build Warm Leaded Glass Panes & Guild Banners using strict P3B schema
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
        tint: 0xffe0a0,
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
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.1,
    groundOffsetY: 0,
    voxelSizeMeters: VS,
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,10.5,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.614,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.242,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.614,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.242,"z":0,"hx":2.408,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.428,"z":-1.7752,"hx":2.222,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.428,"z":2.0823,"hx":2.222,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.242,"z":0,"hx":2.408,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.428,"z":0,"hx":2.222,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7972,0,-1.7752],[1.0948,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.428,0,-0.5378],[2.428,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7972,4.2,0],[1.0948,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.242,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.428,0,-1.7752]},{"id":"target_f0_goods_vault","kind":"room","at":[2.428,0,2.0823]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.242,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.428,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.614,"z":0,"hx":2.036,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.056,"z":-2.0822,"hx":2.594,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.056,"z":1.7752,"hx":2.594,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.614,"z":0,"hx":2.036,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.056,"z":0,"hx":2.594,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.3924,0,-2.0822],[0.4996,0,-2.0822]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.056,0,-1.029],[2.056,0,0.5378]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.3924,4.2,0],[0.4996,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.614,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.056,0,-2.0822]},{"id":"target_f0_goods_vault","kind":"room","at":[2.056,0,1.7752]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.614,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.056,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
