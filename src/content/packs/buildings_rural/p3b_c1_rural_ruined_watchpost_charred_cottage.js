/**
 * @file src/content/packs/buildings_rural/p3b_c1_rural_ruined_watchpost_charred_cottage.js
 * Unified Variant B (0.0625m) In-Place Architectural Relief Upgrade:
 * `c1_rural_ruined_watchpost_charred_cottage` - 焦黑哨卡残屋
 * (Battle-Scarred Charred Watchpost Ruined Cottage).
 *
 * Preserves original silhouette, 2-story interior layout, 14-step/15-step walkable staircase,
 * jagged West/SW breaches, North hollow chimney stack, 4 glassPanes, 2 clothParts, and all
 * top-level exports & interaction sockets while upgrading to 6.25cm (1/16m) resolution with
 * ArchitecturalRelief.js (`wallFrame`, `archRing`, `steppedPier`) and VoxelV3SurfaceCraft `paint()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_ruined_watchpost_charred_cottage';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B weathered stone, charred timber & slate grain
const S = 1.6; // Scale factor from oldVS = 0.10m to 0.0625m
const sc = (n) => Math.round(n * S);

const GRID_W = sc(120); // 192 -> 12.00m width
const GRID_H = sc(96); // 154 -> 9.625m height
const GRID_D = sc(104); // 166 -> 10.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(28); // 45 -> 2.8125m
const PLATE = sc(54); // 86 -> 5.375m

// Main ruined stone watchpost footprint
const A = sc(14); // 22 West wall
const B = sc(106); // 170 East wall
const C = sc(16); // 26 North wall
const D = sc(84); // 134 South wall
const MID_X = Math.floor((A + B) / 2); // 96

// Main South Watchpost Portal (`2.06m` wide x `2.50m` tall)
const DOOR_HALF_W = sc(10); // 16
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = sc(25); // 40 cells = 2.50m

// Intact towering North stone chimney stack (continuous hollow flue to sky)
const CHIM_X0 = sc(42); // 67
const CHIM_X1 = sc(56); // 90
const CHIM_CX = sc(49); // 78
const CHIM_Z0 = sc(8); // 13
const CHIM_TOP = sc(88); // 141

// Surviving East 2F timber watch-loft boundary
const LOFT_X0 = sc(68); // 109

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
  name: '焦黑哨卡残屋',
  nameZh: '焦黑哨卡残屋',
  nameEn: 'Battle-Scarred Charred Watchpost Ruined Cottage',
  shortName: 'ruined_watchpost_charred_cottage',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'ruined_watchpost',
  massingTopology: 'battle_scarred_ruined_watchpost',
  roofStyle: 'half_collapsed_charred_gable',
  lore: '饱经战火的边塞石砌哨卡残屋：西侧残壁呈锯齿状崩塌并留有黑烟熏痕与落石碎堆，东侧保留半边黛瓦坡顶、焦黑悬垂屋梁与二层木构哨台，经东侧焦木阶梯可登临眺望，北墙石烟囱贯通空心烟道，入夜炉膛余烬与守夜提灯微光摇曳。',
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
    'rural',
    'ruined',
    'watchpost',
    'battle_scarred',
    'charred',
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
      id: 'ruined_watchpost_guardroom',
      name: '战损边哨底层值守残厅',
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
        '北侧完整石砌壁炉与贯通空心竖向烟道',
        '西侧焦黑火盆余烬与倒塌石块残垣',
        '东侧焦木实阶直通二层残留哨望阁台',
      ]),
    }),
    Object.freeze({
      id: 'east_surviving_watch_loft',
      name: '东侧残存木构哨望阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(LOFT_X0),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '半塌黛瓦坡顶掩护下的哨兵瞭望护栏与守夜木灯柱',
        '残存军械补给木箱与简陋行军草铺',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'greyharbor',
  wealthTier: 1,
  theme: 'ruined_watchpost_charred_cottage',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_watchpost_portal',
      kind: 'door_entry',
      label: '边哨残屋南向石拱门洞',
      approachLocal: makePose(MID_X, GRADE, D + sc(9), Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - sc(8), 0),
    }),
    Object.freeze({
      id: 'sock_hearth_ember_light',
      kind: 'hearth_light',
      label: '北墙石壁炉残炭余烬',
      approachLocal: makePose(CHIM_CX, GRADE, sc(28), Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + sc(5), sc(20), Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, sc(30), 0),
    }),
    Object.freeze({
      id: 'sock_west_brazier_camp',
      kind: 'workstation',
      label: '西厅铁箍残炭火盆',
      approachLocal: makePose(sc(38), GRADE, sc(52), -Math.PI * 0.5),
      contactLocal: makePose(sc(30), GRADE + sc(4), sc(52), -Math.PI * 0.5),
      exitLocal: makePose(sc(40), GRADE, sc(52), Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_loft_watch_cot',
      kind: 'bed_rest',
      label: '二层哨台守夜草铺',
      approachLocal: makePose(sc(78), FLOOR2, sc(64), 0),
      contactLocal: makePose(sc(78), FLOOR2 + sc(4), sc(72), 0),
      exitLocal: makePose(sc(78), FLOOR2, sc(62), Math.PI),
    }),
    Object.freeze({
      id: 'sock_watchpost_tally_board',
      kind: 'text_lectern',
      label: '焦黑边哨巡防木牌',
      approachLocal: makePose(sc(74), GRADE, sc(74), 0),
      contactLocal: makePose(sc(74), GRADE + sc(12), sc(80), 0),
      exitLocal: makePose(sc(74), GRADE, sc(72), Math.PI),
    }),
    Object.freeze({
      id: 'sock_loft_dispatch_box',
      kind: 'clue_desk',
      label: '二层残存焦痕军情木匣',
      approachLocal: makePose(sc(78), FLOOR2, sc(44), -Math.PI * 0.5),
      contactLocal: makePose(sc(73), FLOOR2 + sc(6), sc(44), -Math.PI * 0.5),
      exitLocal: makePose(sc(80), FLOOR2, sc(44), Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_watchpost_portal',
      kind: 'door',
      socket: 'sock_south_watchpost_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'hearth_ember_light',
      kind: 'light',
      socket: 'sock_hearth_ember_light',
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(sc(5)), toLocalZ(sc(19))]),
    }),
    Object.freeze({
      id: 'west_brazier_camp',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_west_brazier_camp',
      at: Object.freeze([toLocalX(sc(30)), toLocalY(sc(4)), toLocalZ(sc(52))]),
    }),
    Object.freeze({
      id: 'loft_watch_cot',
      kind: 'rest',
      socket: 'sock_loft_watch_cot',
      at: Object.freeze([toLocalX(sc(78)), toLocalY(FLOOR2 + sc(4)), toLocalZ(sc(72))]),
    }),
    Object.freeze({
      id: 'watchpost_tally_board',
      kind: 'text',
      socket: 'sock_watchpost_tally_board',
      at: Object.freeze([toLocalX(sc(74)), toLocalY(sc(12)), toLocalZ(sc(80))]),
    }),
    Object.freeze({
      id: 'loft_dispatch_box',
      kind: 'clue',
      socket: 'sock_loft_dispatch_box',
      at: Object.freeze([toLocalX(sc(73)), toLocalY(FLOOR2 + sc(6)), toLocalZ(sc(44))]),
    }),
  ]),
});

// 4 surviving iron-barred watchpost windows on intact East & South-East bays (scaled to 6.25cm)
const WINDOW_BAYS = Object.freeze([
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(86), y0: sc(9), halfU: sc(4), h: sc(11) }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(86), y0: FLOOR2 + sc(7), halfU: sc(4), h: sc(11) }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: sc(68), y0: sc(9), halfU: sc(4), h: sc(11) }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: sc(68), y0: FLOOR2 + sc(7), halfU: sc(4), h: sc(11) }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: B + sc(5), y: sc(46), z: D + sc(2), tint: 0x6b2824, w: 0.7, h: 1.6, phase: 0.4 }),
  Object.freeze({ x: sc(86), y: PLATE - sc(3), z: D + sc(4), tint: 0x4b4238, w: 0.65, h: 1.45, phase: 1.9 }),
]);

function addGroundedRubbleHeap(g, cx, cz, rx, rz, maxH, stoneA, stoneB, mossMat) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const dist = Math.hypot(dx / rx, dz / rz);
      if (dist > 1.0) continue;
      const gx = cx + dx;
      const gz = cz + dz;
      if (gx < 1 || gx >= GRID_W - 1 || gz < 1 || gz >= GRID_D - 1) continue;
      const ripple = ((Math.abs(dx * 5 + dz * 9) % 5) - 2) * 0.12;
      const h = Math.max(1, Math.round(maxH * Math.max(0.15, 1 - dist * dist + ripple)));
      const mat = (dx + dz) % 3 === 0 ? stoneB : (dx * dz) % 5 === 0 ? mossMat : stoneA;
      g.box(gx, 0, gz, gx, h, gz, mat);
    }
  }
}

function cutGuardWindow(g, w, jambMat, sillMat, ironMat, shutterMat, trimDark) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const barPlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward;
  const sillOut = wallOuter - inward * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // Deep corbeled sill & stepped stone lintel hood
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 2, y1 + 1, Math.min(sillOut, wallOuter), u1 + 2, y1 + 3, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 1, y1 + 3, sillOut, u1 + 1, y1 + 4, sillOut, trimDark);
    // Chamfered stone jambs
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), jambMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), jambMat);
    // Recessed wrought-iron mullion lattice
    g.box(u, y0, barPlane, u, y1, barPlane, ironMat);
    g.box(u - 3, y0, barPlane, u - 3, y1, barPlane, ironMat);
    g.box(u + 3, y0, barPlane, u + 3, y1, barPlane, ironMat);
    g.box(u0, y0 + Math.floor(h * 0.5), barPlane, u1, y0 + Math.floor(h * 0.5), barPlane, ironMat);
    // Single weathered louvered shutter with iron strap hinges on right side
    g.box(u1 + 3, y0, trimOut, u1 + 7, y1, trimOut, shutterMat);
    g.box(u1 + 3, y0 + 3, sillOut, u1 + 6, y0 + 3, sillOut, ironMat);
    g.box(u1 + 3, y1 - 3, sillOut, u1 + 6, y1 - 3, sillOut, ironMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(sillOut, wallOuter), y1 + 1, u0 - 2, Math.max(sillOut, wallOuter), y1 + 3, u1 + 2, sillMat);
    g.box(sillOut, y1 + 3, u0 - 1, sillOut, y1 + 4, u1 + 1, trimDark);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, jambMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, jambMat);
    g.box(barPlane, y0, u, barPlane, y1, u, ironMat);
    g.box(barPlane, y0, u - 3, barPlane, y1, u - 3, ironMat);
    g.box(barPlane, y0, u + 3, barPlane, y1, u + 3, ironMat);
    g.box(barPlane, y0 + Math.floor(h * 0.5), u0, barPlane, y0 + Math.floor(h * 0.5), u1, ironMat);
    g.box(trimOut, y0, u1 + 3, trimOut, y1, u1 + 7, shutterMat);
    g.box(sillOut, y0 + 3, u1 + 3, sillOut, y0 + 3, u1 + 6, ironMat);
    g.box(sillOut, y1 - 3, u1 + 3, sillOut, y1 - 3, u1 + 6, ironMat);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Battle-scarred charred watchpost palette (all large surfaces use paint())
  const plinthStone = paint('ashlar', 0x504e49);
  const fieldStone = paint('ashlar', 0x6f6c64);
  const quoinStone = paint('ashlar', 0x878379);
  const sootStone = paint('ashlar', 0x3b3835);
  const mossStone = paint('ashlar', 0x545d48);
  const weatheredOak = paint('timber', 0x5d4632);
  const charredBeam = paint('timber', 0x261f1b);
  const sootPlank = paint('timber', 0x3d3026);
  const slateRoof = paint('tile', 0x343d45);
  const slateRidge = paint('tile', 0x4c555d);
  const forgedIron = paint('metal', 0x2f3237);
  const strawBed = paint('thatch', 0x9b8654);

  // 1. Flush Grounded Weathered Stone Foundation & Apron (y = 0..1)
  g.box(A - 6, 0, C - 6, B + 8, 1, D + 9, plinthStone);
  g.box(A + 5, 0, C + 5, B - 5, 1, D - 5, fieldStone);
  // Scorched ash patch in the burned West bay
  g.box(A + 6, 1, C + sc(12), sc(46), 1, D - sc(10), sootStone);

  // 2. Main Load-Bearing Stone Watchpost Walls (5 cells = 31.25cm thick: y = 2 .. PLATE)
  g.box(A, 2, C, B, PLATE, D, fieldStone);
  g.clearBox(A + 5, 2, C + 5, B - 5, PLATE, D - 5);

  // Stepped stone plinth base course & belt-course stringcourse on surviving walls
  g.box(A - 1, 1, C - 1, B + 1, 5, D + 1, plinthStone);
  g.clearBox(A + 5, 2, C + 5, B - 5, 5, D - 5);
  // 2F exterior stone belt-course & eave cornice on intact East & South-East facades
  g.box(sc(52), FLOOR2 - 1, D + 1, B + 1, FLOOR2 + 1, D + 1, quoinStone);
  g.box(B + 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, quoinStone);
  g.box(sc(58), PLATE - 2, D + 1, B + 1, PLATE, D + 2, quoinStone);
  g.box(B + 1, PLATE - 2, C - 1, B + 2, PLATE, D + 1, quoinStone);

  // Soot-stained ashlar band across burned West half of interior & exterior walls
  g.box(A, sc(12), C, sc(48), sc(34), C + 4, sootStone);
  g.box(A, sc(10), C, A + 4, sc(34), D, sootStone);
  g.box(A, sc(10), D - 4, sc(44), sc(30), D, sootStone);

  // Alternating rusticated corner quoins
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 2; y <= sc(26); y += 6) {
      g.box(qx - 1, y, qz - 1, qx + 2, y + 3, qz + 2, ((y / 6) | 0) & 1 ? quoinStone : plinthStone);
    }
  }

  // ArchitecturalRelief.js: Stepped Buttress Piers on South & East facades
  const wfFront = wallFrame(g, 'front', D);
  const wfRear = wallFrame(g, 'rear', C);
  const wfRight = wallFrame(g, 'right', B);
  steppedPier(wfFront, { center: sc(MID_X / S - 16), base: 1, spring: sc(22), half: 2, stone: fieldStone, trim: quoinStone });
  steppedPier(wfFront, { center: sc(B / S - 20), base: 1, spring: sc(24), half: 2, stone: fieldStone, trim: quoinStone });
  steppedPier(wfRight, { center: sc(C / S + 20), base: 1, spring: sc(28), half: 2, stone: fieldStone, trim: quoinStone });
  steppedPier(wfRight, { center: sc(D / S - 20), base: 1, spring: sc(28), half: 2, stone: fieldStone, trim: quoinStone });

  // 3. Battle-Scarred Jagged Breaches Along West & SW Upper Walls (Carved Strictly Top-Down)
  const westCrest = [36, 30, 24, 20, 26, 22, 18, 28];
  for (let s = 0; s < westCrest.length; s += 1) {
    const z0 = C + sc(s * 8);
    const z1 = Math.min(D, z0 + sc(8));
    g.clearBox(A - 3, sc(westCrest[s]), z0, A + 5, PLATE + 3, z1);
  }
  // North-West wall partial collapse
  g.clearBox(A, sc(34), C - 2, sc(28), PLATE + 3, C + 5);
  g.clearBox(sc(28), sc(42), C - 2, sc(41), PLATE + 3, C + 5);
  // South-West wall breach sloping down toward SW corner
  g.clearBox(A - 4, sc(22), D - 5, sc(28), PLATE + 3, D + 5);
  g.clearBox(sc(28), sc(30), D - 5, sc(40), PLATE + 3, D + 5);
  g.clearBox(sc(40), sc(38), D - 5, sc(47), PLATE + 3, D + 5);

  // Grounded fallen ashlar rubble talus heaps at breached West & SW flanks
  addGroundedRubbleHeap(g, A - 3, sc(54), sc(7), sc(12), sc(9), fieldStone, quoinStone, mossStone);
  addGroundedRubbleHeap(g, sc(24), D + 3, sc(9), sc(6), sc(8), fieldStone, sootStone, mossStone);
  addGroundedRubbleHeap(g, sc(22), sc(66), sc(6), sc(6), sc(5), sootStone, fieldStone, mossStone);

  // 4. Surviving East 2F Timber Watch-Loft (x = LOFT_X0..B-5, y = FLOOR2-2..FLOOR2)
  g.box(LOFT_X0, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, weatheredOak);
  // Heavy supporting charred-oak beams, diagonal knee braces & grounded posts along West loft edge
  g.box(LOFT_X0, FLOOR2 - 4, C + 5, LOFT_X0 + 2, FLOOR2 - 2, D - 5, charredBeam);
  for (const pz of [C + sc(10), sc(50), D - sc(10)]) {
    g.box(LOFT_X0, 2, pz - 1, LOFT_X0 + 2, FLOOR2 - 2, pz + 1, charredBeam);
    g.box(LOFT_X0 - 1, 2, pz - 2, LOFT_X0 + 3, 4, pz + 2, plinthStone);
    // Iron post collar & diagonal oak knee braces
    g.box(LOFT_X0 - 1, FLOOR2 - 5, pz - 2, LOFT_X0 + 3, FLOOR2 - 4, pz + 2, forgedIron);
    for (let k = 1; k <= 5; k += 1) {
      g.box(LOFT_X0, FLOOR2 - 4 - k, pz - 1 - k, LOFT_X0 + 1, FLOOR2 - 3 - k, pz - k, weatheredOak);
      g.box(LOFT_X0, FLOOR2 - 4 - k, pz + 1 + k, LOFT_X0 + 1, FLOOR2 - 3 - k, pz + k, weatheredOak);
    }
  }
  // West loft overlook safety balustrade
  g.box(LOFT_X0, FLOOR2 + 1, C + 5, LOFT_X0 + 1, FLOOR2 + 13, D - 5, weatheredOak);
  g.clearBox(LOFT_X0, FLOOR2 + 4, C + 12, LOFT_X0 + 1, FLOOR2 + 10, D - 12);
  for (let z = C + 12; z <= D - 12; z += 12) {
    g.box(LOFT_X0, FLOOR2 + 1, z, LOFT_X0 + 1, FLOOR2 + 13, z + 1, charredBeam);
  }

  // 5. Continuous Walkable 1F -> 2F Charred-Oak Staircase (East Wall: x = 146..164, width 1.19m)
  // 15 solid steps (rise 3 cells = 0.1875m, tread 3 cells = 0.1875m), top step i=14 reaches y = 45 (FLOOR2) flush
  g.clearBox(144, FLOOR2 - 3, 40, B - 5, FLOOR2 + 2, 92);
  for (let i = 0; i < 15; i += 1) {
    const sy = 3 + i * 3; // 3, 6, ..., 45 (FLOOR2)
    const sz = 88 - i * 3; // 88, 85, ..., 46 -> north edge sz-3 = 43 meets 2F landing z=31..42
    g.box(146, 2, sz - 3, B - 6, sy, sz, sootPlank);
    g.clearBox(146, sy + 1, sz - 3, B - 6, PLATE - 3, sz);
  }
  // 2F stairwell safety balustrade seated outside cutout on solid 2F slab
  g.box(142, FLOOR2 + 1, 40, 143, FLOOR2 + 13, 93, charredBeam);
  g.box(142, FLOOR2 + 1, 92, B - 6, FLOOR2 + 13, 93, charredBeam);

  // 6. Unobstructed Arched Portals Carved via `g.clearBox` + `archRing` Masonry Surrounds
  // 6a. Main South Watchpost Portal (`2.06m` wide x `2.50m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 2, D - 6, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  archRing(wfFront, {
    center: MID_X,
    spring: DOOR_H - 12,
    radius: DOOR_HALF_W,
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: sootStone,
    key: plinthStone,
  });
  g.box(MID_X - DOOR_HALF_W - 3, 2, D, MID_X - DOOR_HALF_W - 1, DOOR_H - 11, D + 2, quoinStone);
  g.box(MID_X + DOOR_HALF_W + 1, 2, D, MID_X + DOOR_HALF_W + 3, DOOR_H - 11, D + 2, quoinStone);
  g.clearBox(MID_X - DOOR_HALF_W + 1, 2, D - 6, MID_X + DOOR_HALF_W - 1, DOOR_H - 12, D + 6);

  // 6b. North Rear Postern (`1.50m` wide x `2.20m` tall)
  const postCX = sc(81); // 130
  const postHalf = sc(7); // 11
  const postH = sc(22); // 35
  g.clearBox(postCX - postHalf, 2, C - 6, postCX + postHalf, postH, C + 6);
  archRing(wfRear, {
    center: postCX,
    spring: postH - 9,
    radius: postHalf,
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: sootStone,
    key: plinthStone,
  });
  g.box(postCX - postHalf - 3, 2, C - 2, postCX - postHalf - 1, postH - 8, C, quoinStone);
  g.box(postCX + postHalf + 1, 2, C - 2, postCX + postHalf + 3, postH - 8, C, quoinStone);
  g.clearBox(postCX - postHalf + 1, 2, C - 6, postCX + postHalf - 1, postH - 9, C + 6);

  // 7. Four Surviving Iron-Barred Guard Windows (Intact East & South-East Bays)
  for (const w of WINDOW_BAYS) {
    cutGuardWindow(g, w, quoinStone, plinthStone, forgedIron, weatheredOak, sootStone);
  }

  // 8. Half-Collapsed East Slate Gable Roof + Ribbed Courses + Charred Rafters
  const roofX0 = sc(64); // 102
  const roofX1 = B + 6; // 176
  const roofZ0 = C - 6; // 20
  const roofZ1 = D + 6; // 140
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 80
  const roofRise = sc(26); // 42
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE + 1, roofZ1, charredBeam);
  // Projecting timber eave rafter tails along North & South eaves
  for (let x = roofX0 + 2; x <= roofX1 - 2; x += 6) {
    g.box(x, PLATE - 2, roofZ0 - 2, x + 1, PLATE - 1, roofZ0 + 2, weatheredOak);
    g.box(x, PLATE - 2, roofZ1 - 2, x + 1, PLATE - 1, roofZ1 + 2, weatheredOak);
  }
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.43);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    // Solid East stone gable end wall
    g.box(B - 4, y, rz0, B, y, rz1, fieldStone);
    // North & South dark-slate roof pitches with subtle tile-course ribbing
    const tileMat = dy % 4 === 0 ? slateRidge : slateRoof;
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 4, rz1), tileMat);
    g.box(roofX0, y, Math.max(rz1 - 4, rz0), roofX1, y, rz1, tileMat);
  }
  // Intact East ridge cap + snapped charred ridge purlin jutting west
  g.box(roofX0, PLATE + roofRise, midZ - 2, roofX1, PLATE + roofRise + 3, midZ + 2, slateRidge);
  g.box(sc(44), PLATE + roofRise, midZ - 1, roofX0, PLATE + roofRise + 2, midZ + 1, charredBeam);

  // Charred exposed roof rafters projecting west from intact East roof break
  for (let dy = 3; dy <= roofRise - 3; dy += 6) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.43);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    const len = 10 + ((dy * 5) % 14);
    g.box(roofX0 - len, y, rz0, roofX0 + 2, y + 1, rz0 + 2, charredBeam);
    g.box(roofX0 - len + 3, y, rz1 - 2, roofX0 + 2, y + 1, rz1, charredBeam);
  }

  // 9. Intact Towering North Stone Chimney Stack, Corbeled Crown & Continuous Hollow Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, sc(36), C + 5, fieldStone);
  g.box(CHIM_X0 + 2, sc(36) + 1, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP - 5, C + 3, sootStone);
  // Multi-tier corbeled stone chimney cap
  g.box(CHIM_X0 + 1, CHIM_TOP - 5, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP - 3, C + 3, plinthStone);
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, C + 4, quoinStone);
  // Open 1F hearth firebox + grounded charred logs & warm nocturnal ember glow
  g.clearBox(CHIM_CX - 6, 2, C - 3, CHIM_CX + 6, 18, C + 8);
  g.box(CHIM_CX - 8, 2, C + 3, CHIM_CX - 6, 19, C + 8, quoinStone);
  g.box(CHIM_CX + 6, 2, C + 3, CHIM_CX + 8, 19, C + 8, quoinStone);
  g.box(CHIM_CX - 10, 19, C + 3, CHIM_CX + 10, 21, C + 10, charredBeam);
  g.box(CHIM_CX - 5, 2, C - 2, CHIM_CX + 5, 3, C + 3, forgedIron);
  g.box(CHIM_CX - 3, 4, C, CHIM_CX + 3, 5, C + 2, 0xff7a24, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue to sky
  g.clearBox(CHIM_CX - 3, 10, CHIM_Z0 + 5, CHIM_CX + 3, CHIM_TOP + 3, C - 1);

  // 10. Interior Ruined Watchpost Furnishing & Grounded Residual Brazier
  g.box(sc(28), 2, sc(50), sc(32), 6, sc(54), forgedIron);
  g.box(sc(29), 7, sc(51), sc(31), 8, sc(53), 0xff8228, 'emissive_lamp');
  // Charred patrol tally board mounted on interior South-East wall
  g.box(sc(71), sc(8), D - 5, sc(77), sc(16), D - 5, charredBeam);
  g.box(sc(72), sc(10), D - 6, sc(76), sc(14), D - 6, weatheredOak);
  // Surviving 2F watch-loft guard cot & dispatch supply crates
  g.box(sc(72), FLOOR2 + 1, sc(68), sc(84), FLOOR2 + 5, sc(76), weatheredOak);
  g.box(sc(73), FLOOR2 + 6, sc(69), sc(83), FLOOR2 + 8, sc(75), strawBed);
  g.box(sc(71), FLOOR2 + 1, sc(40), sc(77), FLOOR2 + 10, sc(48), weatheredOak);
  g.box(sc(71), FLOOR2 + 6, sc(40), sc(77), FLOOR2 + 7, sc(48), forgedIron);

  // 11. Nocturnal Watch Lanterns & Snapped Grounded Watch-Banner Pole
  g.box(MID_X + sc(12), sc(20), D, MID_X + sc(12) + 1, sc(21), D + 6, forgedIron);
  g.box(MID_X + sc(11), sc(18), D + 5, MID_X + sc(13), sc(19) + 1, D + 8, 0xffc45a, 'emissive_lamp');
  g.box(MID_X + sc(12), sc(17), D + 6, MID_X + sc(12) + 1, sc(17), D + 7, forgedIron);

  // 2F East watch-loft parapet lantern post
  g.box(LOFT_X0, FLOOR2 + 1, sc(50), LOFT_X0 + 2, FLOOR2 + sc(15), sc(50) + 2, charredBeam);
  g.box(LOFT_X0 - 1, FLOOR2 + sc(16), sc(49), LOFT_X0 + 2, FLOOR2 + sc(17) + 1, sc(51) + 1, 0xffc45a, 'emissive_lamp');
  g.box(LOFT_X0 - 1, FLOOR2 + sc(18), sc(49), LOFT_X0 + 2, FLOOR2 + sc(18) + 1, sc(51) + 1, forgedIron);

  // Grounded snapped frontier banner pole at SE corner
  g.box(B + sc(3), 0, D + sc(1), B + sc(5), sc(4), D + sc(3), plinthStone);
  g.box(B + sc(4), sc(4) + 1, D + sc(2), B + sc(4) + 1, sc(47), D + sc(2) + 1, charredBeam);
  g.box(B + sc(2), sc(46), D + sc(2), B + sc(7), sc(47), D + sc(2) + 1, forgedIron);
  // Second banner crossbar anchored directly to intact SE eave wall
  g.box(sc(83), PLATE - sc(3), D + sc(3), sc(89), PLATE - sc(2), D + sc(4), charredBeam);
  g.box(sc(86), PLATE - sc(3), D, sc(86) + 1, PLATE - sc(2), D + sc(4), forgedIron);

  ctx.inspectGrid?.(g, 'root');

  // 12. Build Glass Panes & Anchored Tattered Pennants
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
        tint: 0xd9c298,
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
        amplitude: 0.14,
        phase: b.phase,
      })
    )
  );

  return finish(id, g, effectiveCtx, {
    roughness: 0.9,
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
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,8.875,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.35,"hz":3.4,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
