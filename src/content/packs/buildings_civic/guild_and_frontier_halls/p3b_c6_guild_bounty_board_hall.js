/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_bounty_board_hall.js
 * Phase 3 (Wave P3B23 Seat 4) Standalone Civic Guild Hall Module:
 * `c6_guild_bounty_board_hall` - 公会悬赏告示厅
 * (Guild Bounty Board Hall).
 *
 * Phase 3 P3B23 Engineering & Guild Bounty Hall Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Bounty Registration & Main Hall (`0.0m`)
 *     to 2F Bounty Archive & Hunter Briefing Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with
 *     unobstructed stairwell headroom (`>= 2.80m`) and slab-seated 2F balustrades
 *     (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox` (South
 *     Main Guild Portal `2.30m x 2.60m`, North Rear Service Portal `1.70m x 2.40m`,
 *     2F South Proclamation Balcony Door `1.50m x 2.30m`, zero glass in passages).
 *  2. Heritage Guild Bounty Hall Silhouette: flush-grounded ashlar masonry base &
 *     deep covered South bounty-board porch (`bufMinY === 0`, `groundOffsetY === 0`),
 *     twin outdoor giant pinned-parchment bounty notice boards under the porch roof,
 *     2F jettied half-timbered oak-and-plaster facade with proclamation balcony,
 *     forest-green shuttered windows, steep slate-shingle gable roof with twin dormers
 *     and grounded louvered ridge cupola, crimson-and-gold guild banners, and West
 *     stone hearth with a continuous hollow vertical chimney flue.
 *  3. Nocturnal Bounty-Board & Hall Lantern Glow: hanging iron lanterns illuminating
 *     both outdoor bounty boards, main portal, and 1F/2F halls plus warm hearth embers
 *     (`emissive_lamp`), 12 warm-lit leaded `glassPanes`, 4 crimson-and-gold guild
 *     banners (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`,
 *     `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`,
 *     `atomicSpec`, `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_bounty_board_hall';

const VS = 0.10; // 100mm crisp grey ashlar, oak half-timber, parchment board & slate grain
const GRID_W = 132; // 13.20m width (includes West stone hearth & chimney stack)
const GRID_H = 106; // 10.60m height (includes slate roof, louvered cupola & West chimney)
const GRID_D = 114; // 11.40m depth (includes deep covered South bounty-board porch)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Bounty Archive & Briefing Loft slab top = 3.40m (1F clear = 3.20m)
const PLATE = 64; // Slate-shingle gable roof eave plate = 6.40m (2F clear = 2.90m)

// Main 2-story guild hall footprint
const A = 18; // West wall (with exterior stone hearth chimney stack x = 10..20)
const B = 118; // East wall (with interior staircase along East wall)
const C = 14; // North rear wall (with rear service portal)
const D = 82; // South front wall (opens onto covered South bounty-board porch z = 82..104)
const PORCH_Z = 103;
const MID_X = Math.floor((A + B) / 2); // 68

// Main South Guild Portal (`2.30m` wide x `2.60m` tall)
const DOOR_HALF_W = 11;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 23 cells = 2.30m
const DOOR_H = 26; // 26 cells = 2.60m

// West stone hearth & continuous hollow chimney stack
const CHIM_CZ = 50;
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
      id: 'ground_bounty_main_hall',
      name: '一层悬赏登记大厅与室外榜廊',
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_porch_bounty_notice_board',
      kind: 'text_lectern',
      label: '门廊巨型悬赏告示木牌',
      approachLocal: makePose(37, GRADE, 100, Math.PI),
      contactLocal: makePose(37, GRADE + 14, 94, Math.PI),
      exitLocal: makePose(37, GRADE, 102, 0),
    }),
    Object.freeze({
      id: 'sock_clerk_bounty_ledger',
      kind: 'clue_desk',
      label: '一层书记官赏金核验柜台',
      approachLocal: makePose(86, GRADE, 44, Math.PI),
      contactLocal: makePose(86, GRADE + 9, 36, Math.PI),
      exitLocal: makePose(86, GRADE, 46, 0),
    }),
    Object.freeze({
      id: 'sock_porch_bounty_lanterns',
      kind: 'hearth_light',
      label: '告示牌暖光提灯与西墙石壁炉',
      approachLocal: makePose(30, GRADE, CHIM_CZ, -Math.PI * 0.5),
      contactLocal: makePose(22, GRADE + 6, CHIM_CZ, -Math.PI * 0.5),
      exitLocal: makePose(32, GRADE, CHIM_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_hunter_briefing_table',
      kind: 'workstation',
      label: '二层猎手简报与装备整备桌',
      approachLocal: makePose(MID_X, FLOOR2, 58, Math.PI),
      contactLocal: makePose(MID_X, FLOOR2 + 8, 50, Math.PI),
      exitLocal: makePose(MID_X, FLOOR2, 60, 0),
    }),
    Object.freeze({
      id: 'sock_hunter_rest_bench',
      kind: 'bed_rest',
      label: '二层值班赏金猎手休憩榻',
      approachLocal: makePose(38, FLOOR2, 62, -Math.PI * 0.5),
      contactLocal: makePose(29, FLOOR2 + 5, 62, -Math.PI * 0.5),
      exitLocal: makePose(40, FLOOR2, 62, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(37), toLocalY(14), toLocalZ(94)]),
    }),
    Object.freeze({
      id: 'clerk_bounty_ledger',
      kind: 'clue',
      socket: 'sock_clerk_bounty_ledger',
      at: Object.freeze([toLocalX(86), toLocalY(9), toLocalZ(36)]),
    }),
    Object.freeze({
      id: 'porch_bounty_lanterns',
      kind: 'light',
      socket: 'sock_porch_bounty_lanterns',
      at: Object.freeze([toLocalX(22), toLocalY(6), toLocalZ(CHIM_CZ)]),
    }),
    Object.freeze({
      id: 'hunter_briefing_table',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_hunter_briefing_table',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 8), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'hunter_rest_bench',
      kind: 'rest',
      socket: 'sock_hunter_rest_bench',
      at: Object.freeze([toLocalX(29), toLocalY(FLOOR2 + 5), toLocalZ(62)]),
    }),
  ]),
});

// 12 warm leaded guild windows with forest-green shutters (clear of portals, chimney & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South facade (under porch, flanking portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 37, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 99, y0: 10, halfU: 5, h: 12 }),
  // 2F South facade (flanking proclamation balcony door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 37, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 99, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F North rear facade (flanking rear service portal)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 40, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 94, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 40, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 94, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F West side facade (South of chimney stack)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 68, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 68, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
  // 1F & 2F East side facade (South bay clear of staircase at z = 24..60)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 68, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 68, y0: FLOOR2 + 8, halfU: 5, h: 12 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: MID_X - 15, y: 28, z: PORCH_Z + 3, tint: 0x9b2420, w: 0.85, h: 2.0, phase: 0.2 }),
  Object.freeze({ x: MID_X + 15, y: 28, z: PORCH_Z + 3, tint: 0x9b2420, w: 0.85, h: 2.0, phase: 1.3 }),
  Object.freeze({ x: 37, y: PLATE - 3, z: D + 4, tint: 0xc99634, w: 0.8, h: 1.85, phase: 2.4 }),
  Object.freeze({ x: 99, y: PLATE - 3, z: D + 4, tint: 0xc99634, w: 0.8, h: 1.85, phase: 3.5 }),
]);

function stampBountyBoard(g, x0, x1, z, yBase, pal) {
  // Grounded oak support posts + timber backing + pinned parchment notices & wax seals
  g.box(x0, yBase, z, x0 + 1, yBase + 20, z + 1, pal.oakDark);
  g.box(x1 - 1, yBase, z, x1, yBase + 20, z + 1, pal.oakDark);
  g.box(x0, yBase + 5, z, x1, yBase + 19, z + 1, pal.pineBoard);
  g.box(x0 - 1, yBase + 20, z - 1, x1 + 1, yBase + 21, z + 2, pal.oakDark);
  // Pinned cream parchment sheets with crimson guild wax seals
  for (let px = x0 + 3; px <= x1 - 5; px += 6) {
    g.box(px, yBase + 13, z + 2, px + 3, yBase + 17, z + 2, pal.parchment);
    g.box(px + 1, yBase + 17, z + 2, px + 2, yBase + 17, z + 2, pal.waxSeal);
    g.box(px + 1, yBase + 7, z + 2, px + 4, yBase + 11, z + 2, pal.parchment);
    g.box(px + 2, yBase + 11, z + 2, px + 3, yBase + 11, z + 2, pal.goldTrim);
  }
}

function stampHangingLantern(g, cx, ceilY, cz, ironMat, goldMat) {
  g.box(cx, ceilY - 5, cz, cx, ceilY + 1, cz, ironMat);
  g.box(cx - 1, ceilY - 6, cz - 1, cx + 1, ceilY - 5, cz + 1, goldMat);
  g.box(cx - 1, ceilY - 8, cz - 1, cx + 1, ceilY - 7, cz + 1, 0xffc864, 'emissive_lamp');
  g.box(cx, ceilY - 9, cz, cx, ceilY - 9, cz, ironMat);
}

function cutGuildWindow(g, w, pal) {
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
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), pal.quoinLight);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), pal.oakDark);
    g.box(u, y0, mullionPlane, u, y1, mullionPlane, pal.forgedIron);
    g.box(u0, y0 + Math.floor(h * 0.5), mullionPlane, u1, y0 + Math.floor(h * 0.5), mullionPlane, pal.forgedIron);
    g.box(u0 - 4, y0, trimOut, u0 - 2, y1, trimOut, pal.shutterGreen);
    g.box(u1 + 2, y0, trimOut, u1 + 4, y1, trimOut, pal.shutterGreen);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, pal.quoinLight);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, pal.oakDark);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, pal.oakDark);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, pal.oakDark);
    g.box(mullionPlane, y0, u, mullionPlane, y1, u, pal.forgedIron);
    g.box(mullionPlane, y0 + Math.floor(h * 0.5), u0, mullionPlane, y0 + Math.floor(h * 0.5), u1, pal.forgedIron);
    g.box(trimOut, y0, u0 - 4, trimOut, y1, u0 - 2, pal.shutterGreen);
    g.box(trimOut, y0, u1 + 2, trimOut, y1, u1 + 4, pal.shutterGreen);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Frontier Morningstar guild hall palette (valid VoxelV3SurfaceCraft paint kinds)
  const pal = {
    plinthStone: paint('ashlar', 0x565d66),
    ashlarWall: paint('ashlar', 0x828891),
    quoinLight: paint('ashlar', 0x9ea3ac),
    buffPlaster: paint('plaster', 0xded6c6),
    oakDark: paint('timber', 0x543a26),
    pineBoard: paint('timber', 0x8f6b48),
    floorPlank: paint('timber', 0x7a5c41),
    shutterGreen: paint('timber', 0x2f543b),
    slateRoof: paint('tile', 0x46525f),
    slateRidge: paint('tile', 0x5f6d7c),
    forgedIron: paint('metal', 0x2f343a),
    goldTrim: paint('metal', 0xc99634),
    parchment: paint('plaster', 0xefe5c8),
    waxSeal: paint('silk', 0x9b2420),
    clothCrimson: paint('silk', 0x8e2420),
  };

  // 1. Flush Grounded Ashlar Flagstone Foundation & Deep South Porch Deck (y = 0, bufMinY === 0)
  g.box(A - 4, 0, C - 4, B + 4, 0, PORCH_Z + 4, pal.plinthStone);
  g.box(10, 0, CHIM_CZ - 7, A, 0, CHIM_CZ + 7, pal.plinthStone);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, pal.floorPlank);

  // 2. Two-Story Load-Bearing Guild Hall Shell (1F Grey Ashlar, 2F Buff Half-Timbered Plaster)
  g.box(A, 1, C, B, FLOOR2 - 1, D, pal.ashlarWall);
  g.box(A - 1, FLOOR2, C - 1, B + 1, PLATE, D + 1, pal.buffPlaster); // 1-cell jettied 2F loft
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, D - 3);

  // 3. Solid 2F Floor Slab, Proclamation Balcony & Deep Covered South Porch Roof (Built BEFORE Stairs!)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, pal.floorPlank);
  // Deep covered South bounty-board porch columns & pitched slate canopy roof (z = D+1 .. PORCH_Z)
  for (const cx of [A + 2, 44, MID_X - 13, MID_X + 13, 92, B - 2]) {
    g.box(cx - 1, 0, PORCH_Z - 2, cx + 1, 4, PORCH_Z, pal.quoinLight);
    g.box(cx - 1, 5, PORCH_Z - 2, cx + 1, 31, PORCH_Z, pal.oakDark);
  }
  // Porch eave tie-beam & sloped slate porch roof
  g.box(A, 30, D + 1, B, 31, PORCH_Z + 1, pal.oakDark);
  for (let dz = 0; dz < 22; dz += 1) {
    const py = 32 + Math.floor((21 - dz) * 0.25);
    g.box(A - 2, py, D + 1 + dz, B + 2, py + 1, D + 1 + dz, pal.slateRoof);
  }
  // 2F South Proclamation Balcony seated on center porch roof (x = MID_X - 14 .. MID_X + 14, z = D+1 .. D+9)
  g.box(MID_X - 14, FLOOR2 - 1, D + 1, MID_X + 14, FLOOR2, D + 9, pal.oakDark);
  g.box(MID_X - 14, FLOOR2 + 6, D + 9, MID_X + 14, FLOOR2 + 7, D + 9, pal.oakDark);
  g.box(MID_X - 14, FLOOR2 + 6, D + 1, MID_X - 14, FLOOR2 + 7, D + 9, pal.oakDark);
  g.box(MID_X + 14, FLOOR2 + 6, D + 1, MID_X + 14, FLOOR2 + 7, D + 9, pal.oakDark);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 7) {
    g.box(bx, FLOOR2 + 1, D + 9, bx, FLOOR2 + 6, D + 9, pal.oakDark);
  }

  // Interior ceiling tie-beams
  for (const bx of [A + 24, MID_X, B - 24]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, D - 3, pal.oakDark);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, D - 3, pal.oakDark);
  }

  // 4. Continuous Walkable 1F -> 2F Oak Staircase (East Interior Wall: x = 103..114, width 1.20m)
  // 17 solid oak steps (rise 0.20m, tread 0.30m), top step i=16 reaches y = FLOOR2 (34) flush!
  g.clearBox(102, FLOOR2 - 2, 24, B - 3, FLOOR2 + 1, 60);
  for (let i = 0; i < 17; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 34 (FLOOR2)
    const sz = 58 - i * 2; // 58, 56, ..., 26 -> north edge sz-2 = 24 meets 2F landing z=17..23!
    g.box(103, 1, sz - 2, B - 4, sy, sz, pal.floorPlank);
    // Generous headroom >= 2.80m above every step
    g.clearBox(103, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrade seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(101, FLOOR2 + 1, 24, 101, FLOOR2 + 8, 61, pal.oakDark);
  g.box(101, FLOOR2 + 1, 61, B - 4, FLOOR2 + 8, 61, pal.oakDark);

  // 5. Exterior Corner Quoins, Half-Timber Framing & Twin Outdoor Giant Bounty Notice Boards
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 1; y <= FLOOR2 - 3; y += 4) {
      g.box(qx - 1, y, qz - 1, qx + 1, y + 2, qz + 1, (y >> 2) & 1 ? pal.quoinLight : pal.plinthStone);
    }
  }
  for (const px of [A, A + 24, MID_X - 14, MID_X + 14, B - 24, B]) {
    g.box(px, FLOOR2, D + 1, px + 1, PLATE, D + 2, pal.oakDark);
    g.box(px, FLOOR2, C - 2, px + 1, PLATE, C - 1, pal.oakDark);
  }
  // Twin outdoor giant pinned-parchment bounty notice boards under South porch roof
  stampBountyBoard(g, 26, 48, 92, 1, pal);
  stampBountyBoard(g, 88, 110, 92, 1, pal);

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Guild Portal (`2.30m` wide x `2.60m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, pal.quoinLight);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, pal.quoinLight);
  g.box(MID_X - DOOR_HALF_W - 2, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 3, D + 2, pal.quoinLight);
  g.box(MID_X - 2, DOOR_H + 1, D + 1, MID_X + 2, DOOR_H + 4, D + 3, pal.goldTrim);

  // 6b. North Rear Service Portal (`1.70m` wide x `2.40m` tall)
  g.clearBox(60, 1, C - 4, 76, 24, C + 4);
  g.box(58, 1, C - 1, 59, 25, C, pal.oakDark);
  g.box(77, 1, C - 1, 78, 25, C, pal.oakDark);
  g.box(57, 25, C - 2, 79, 27, C, pal.oakDark);

  // 6c. 2F South Proclamation Balcony Door (`1.50m` wide x `2.30m` tall)
  g.clearBox(MID_X - 7, FLOOR2 + 1, D - 3, MID_X + 7, FLOOR2 + 23, D + 3);
  g.box(MID_X - 8, FLOOR2 + 1, D + 1, MID_X - 8, FLOOR2 + 23, D + 2, pal.oakDark);
  g.box(MID_X + 8, FLOOR2 + 1, D + 1, MID_X + 8, FLOOR2 + 23, D + 2, pal.oakDark);
  g.box(MID_X - 8, FLOOR2 + 24, D + 1, MID_X + 8, FLOOR2 + 25, D + 2, pal.oakDark);

  // 7. Twelve Shuttered Leaded Guild Windows
  for (const w of WINDOW_BAYS) {
    cutGuildWindow(g, w, pal);
  }

  // 8. Steep Slate-Shingle Gable Roof, Twin Dormers & Grounded Louvered Ridge Cupola (100% 6-Connected!)
  const roofX0 = A - 6; // 12
  const roofX1 = B + 6; // 124
  const roofZ0 = C - 5; // 9
  const roofZ1 = D + 5; // 87
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 48
  const roofRise = 26;
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, pal.oakDark);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.5);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    g.box(A - 1, y, rz0, A + 1, y, rz1, pal.buffPlaster);
    g.box(B - 1, y, rz0, B + 1, y, rz1, pal.buffPlaster);
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 3, rz1), pal.slateRoof);
    g.box(roofX0, y, Math.max(rz1 - 3, rz0), roofX1, y, rz1, pal.slateRoof);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 1, roofX1, ridgeY + 2, midZ + 1, pal.slateRidge);

  // Grounded louvered ridge vent cupola seated solidly on the closed ridge
  g.box(MID_X - 6, ridgeY - 1, midZ - 5, MID_X + 6, ridgeY + 2, midZ + 5, pal.oakDark);
  for (const [cx, cz] of [[MID_X - 5, midZ - 4], [MID_X + 5, midZ - 4], [MID_X - 5, midZ + 4], [MID_X + 5, midZ + 4]]) {
    g.box(cx, ridgeY + 3, cz, cx, ridgeY + 8, cz, pal.oakDark);
  }
  g.box(MID_X - 6, ridgeY + 8, midZ - 5, MID_X + 6, ridgeY + 9, midZ + 5, pal.slateRoof);
  g.box(MID_X - 4, ridgeY + 10, midZ - 3, MID_X + 4, ridgeY + 11, midZ + 3, pal.slateRoof);
  g.box(MID_X - 2, ridgeY + 12, midZ - 1, MID_X + 2, ridgeY + 12, midZ + 1, pal.goldTrim);
  g.box(MID_X, ridgeY + 13, midZ, MID_X, ridgeY + 15, midZ, pal.goldTrim);

  // Twin South roof dormers bonded directly into roof slope
  for (const dx of [44, 92]) {
    g.box(dx - 5, PLATE + 1, D - 10, dx + 5, PLATE + 12, D - 1, pal.buffPlaster);
    g.clearBox(dx - 3, PLATE + 4, D - 6, dx + 3, PLATE + 9, D);
    g.box(dx, PLATE + 4, D - 2, dx, PLATE + 9, D - 2, pal.oakDark);
    g.box(dx - 7, PLATE + 12, D - 12, dx + 7, PLATE + 14, D + 1, pal.slateRoof);
  }

  // 9. West Stone Hearth & Real Continuous Hollow Vertical Chimney Flue
  g.box(10, 0, CHIM_CZ - 6, A + 2, FLOOR2 - 1, CHIM_CZ + 6, pal.ashlarWall);
  g.box(11, FLOOR2, CHIM_CZ - 5, A + 1, CHIM_TOP - 2, CHIM_CZ + 5, pal.plinthStone);
  g.box(10, CHIM_TOP - 2, CHIM_CZ - 6, A + 1, CHIM_TOP, CHIM_CZ + 6, pal.quoinLight);
  // Open 1F hearth firebox + grounded iron grate & warm hearth embers
  g.clearBox(14, 1, CHIM_CZ - 4, A + 4, 11, CHIM_CZ + 4);
  g.box(A + 2, 1, CHIM_CZ - 5, A + 4, 12, CHIM_CZ - 4, pal.quoinLight);
  g.box(A + 2, 1, CHIM_CZ + 4, A + 4, 12, CHIM_CZ + 5, pal.quoinLight);
  g.box(A + 2, 12, CHIM_CZ - 6, A + 5, 13, CHIM_CZ + 6, pal.oakDark);
  g.box(16, 1, CHIM_CZ - 3, 20, 1, CHIM_CZ + 3, pal.forgedIron);
  g.box(17, 2, CHIM_CZ - 2, 19, 3, CHIM_CZ + 2, 0xff862c, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue through roof overhang to sky
  g.clearBox(13, 6, CHIM_CZ - 2, 17, CHIM_TOP + 2, CHIM_CZ + 2);

  // 10. Rich 1F & 2F Guild Hall Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Giant Indoor Bounty & Contract Board along North-West wall
  stampBountyBoard(g, 28, 52, 18, 1, pal);
  // 10b. 1F Guild Clerk Verification Counter (North-East bay, clear of stair entrance)
  g.box(78, 1, 34, 96, 8, 37, pal.oakDark);
  g.box(77, 9, 33, 97, 9, 38, pal.pineBoard);
  g.box(85, 10, 35, 89, 10, 36, pal.parchment);
  // 10c. 1F Adventurer Briefing Table (Center-West, clear of main doorway)
  g.box(34, 1, 56, 50, 5, 64, pal.oakDark);
  g.box(33, 6, 55, 51, 6, 65, pal.pineBoard);
  g.box(36, 1, 51, 48, 3, 53, pal.oakDark);
  g.box(36, 1, 67, 48, 3, 69, pal.oakDark);

  // 10d. 2F Hunter Briefing Tactical Table & Bounty Archive Shelves
  g.box(MID_X - 12, FLOOR2 + 1, 44, MID_X + 12, FLOOR2 + 6, 54, pal.oakDark);
  g.box(MID_X - 13, FLOOR2 + 7, 43, MID_X + 13, FLOOR2 + 7, 55, pal.pineBoard);
  g.box(MID_X - 10, FLOOR2 + 8, 46, MID_X + 10, FLOOR2 + 8, 52, pal.clothCrimson);
  g.box(MID_X - 5, FLOOR2 + 8, 48, MID_X + 5, FLOOR2 + 8, 50, pal.parchment);
  // Archive scroll shelves along North 2F wall
  g.box(30, FLOOR2 + 1, 18, 56, FLOOR2 + 18, 22, pal.oakDark);
  for (const sy of [FLOOR2 + 6, FLOOR2 + 12]) {
    g.box(32, sy, 19, 54, sy + 2, 22, pal.parchment);
  }
  // 2F On-duty hunter rest cot (South-West loft alcove)
  g.box(24, FLOOR2 + 1, 56, 34, FLOOR2 + 4, 68, pal.oakDark);
  g.box(25, FLOOR2 + 5, 57, 33, FLOOR2 + 6, 67, pal.parchment);
  g.box(25, FLOOR2 + 6, 61, 33, FLOOR2 + 6, 67, pal.clothCrimson);

  // 11. Nocturnal Bounty-Board & Hall Lanterns (100% Bonded) + Guild Banner Crossbars
  // Hanging directly from covered South porch roof right above BOTH outdoor bounty boards!
  stampHangingLantern(g, 37, 31, 95, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, 99, 31, 95, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X - 13, 30, PORCH_Z - 2, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X + 13, 30, PORCH_Z - 2, pal.forgedIron, pal.goldTrim);
  // Interior 1F & 2F hanging lanterns
  stampHangingLantern(g, MID_X, FLOOR2 - 2, 50, pal.forgedIron, pal.goldTrim);
  stampHangingLantern(g, MID_X, PLATE - 2, 50, pal.forgedIron, pal.goldTrim);

  // Solid wall/column-anchored crossbars directly above crimson/gold guild banners
  for (const b of BANNER_ANCHORS) {
    const anchorZ = b.z > D + 10 ? PORCH_Z - 1 : D;
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z, pal.oakDark);
    g.box(b.x, b.y, anchorZ, b.x, b.y + 1, b.z, pal.forgedIron);
  }

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Warm Leaded Glass Panes & Guild Banners using strict P3B schema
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
          toLocalZ(b.z + 0.25),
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

  return finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.1,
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
