/**
 * @file src/content/packs/buildings_rural/p3b_c1_rural_ruined_watchpost_charred_cottage.js
 * Phase 3 (Wave P3B20 Seat 4) Standalone Rural Massing Module:
 * `c1_rural_ruined_watchpost_charred_cottage` - 焦黑哨卡残屋
 * (Battle-Scarred Charred Watchpost Ruined Cottage).
 *
 * Phase 3 P3B20 Engineering & Ruined Watchpost Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Battle-Scarred Watchpost Guardroom
 *     (`0.0m`) to the surviving 2F East Timber Watch-Loft (`2.80m`) via a continuous
 *     14-step solid charred-oak interior staircase (`1.20m` wide, rise `0.20m`,
 *     tread `0.30m`) with unobstructed stairwell headroom (`>= 2.60m`) and slab-seated
 *     2F balustrades (`detached_cells = 0`), plus wide clear portals carved via
 *     `g.clearBox` (South Watchpost Portal `2.10m x 2.50m`, North Rear Postern
 *     `1.50m x 2.20m`, zero glass in passages).
 *  2. Heritage Ruined Watchpost Silhouette (Zero Floating Debris): flush-grounded
 *     weathered stone & rubble plinth (`bufMinY === 0`, `groundOffsetY === 0`),
 *     jagged top-down breached West/SW soot-stained ashlar walls with grounded
 *     rubble talus heaps, intact East half-collapsed dark slate gable roof with
 *     cantilevered charred blackened roof rafters and snapped ridge purlin (100%
 *     6-connected to the intact East structure), towering North stone chimney stack
 *     with a continuous hollow vertical flue, and a grounded snapped banner pole.
 *  3. Nocturnal Residual Embers & Watch Lanterns: glowing hearth embers and a
 *     grounded iron watch-brazier (`emissive_lamp`), bracketed South portal lantern
 *     and 2F watch-loft post lantern, 4 surviving iron-barred guard windows
 *     (`glassPanes`), 2 tattered frontier pennants (`clothParts`, `pin: 'top'`),
 *     and static top-level exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_ruined_watchpost_charred_cottage';

const VS = 0.10; // 100mm weathered fieldstone, soot ashlar, charred timber & slate grain
const GRID_W = 120; // 12.00m width
const GRID_H = 96; // 9.60m height (chimney stack & half-collapsed gable ridge)
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 28; // Surviving 2F East timber watch-loft slab top = 2.80m
const PLATE = 54; // Surviving East roof eave plate = 5.40m

// Main ruined stone watchpost footprint
const A = 14; // West wall (breached jagged upper masonry)
const B = 106; // East wall (intact watchpost wall supporting 2F loft & half-roof)
const C = 16; // North wall (with towering stone chimney stack)
const D = 84; // South wall (stepped watchpost entry stoop & breached SW flank)
const MID_X = Math.floor((A + B) / 2); // 60

// Main South Watchpost Portal (`2.10m` wide x `2.50m` tall)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 25; // 25 cells = 2.50m

// Intact towering North stone chimney stack (continuous hollow flue to sky)
const CHIM_X0 = 42;
const CHIM_X1 = 56;
const CHIM_CX = 49;
const CHIM_Z0 = 8;
const CHIM_TOP = 88;

// Surviving East 2F timber watch-loft boundary
const LOFT_X0 = 68;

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
  lore: '饱经战火的边塞石砌哨卡残屋：西侧残壁呈锯齿状崩塌并留有黑烟熏痕与落石碎堆，东侧保留半边黛瓦坡顶、焦黑悬垂屋梁与二层木构哨台，经东侧十四级焦木阶梯可登临眺望，北墙石烟囱贯通空心烟道，入夜炉膛余烬与守夜提灯微光摇曳。',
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
      id: 'ruined_watchpost_guardroom',
      name: '战损边哨底层值守残厅',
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
        '北侧完整石砌壁炉与贯通空心竖向烟道',
        '西侧焦黑火盆余烬与倒塌石块残垣',
        '东侧十四级焦木实阶直通二层残留哨望阁台',
      ]),
    }),
    Object.freeze({
      id: 'east_surviving_watch_loft',
      name: '东侧残存木构哨望阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(LOFT_X0),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_hearth_ember_light',
      kind: 'hearth_light',
      label: '北墙石壁炉残炭余烬',
      approachLocal: makePose(CHIM_CX, GRADE, 28, Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + 5, 20, Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, 30, 0),
    }),
    Object.freeze({
      id: 'sock_west_brazier_camp',
      kind: 'workstation',
      label: '西厅铁箍残炭火盆',
      approachLocal: makePose(38, GRADE, 52, -Math.PI * 0.5),
      contactLocal: makePose(30, GRADE + 4, 52, -Math.PI * 0.5),
      exitLocal: makePose(40, GRADE, 52, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_loft_watch_cot',
      kind: 'bed_rest',
      label: '二层哨台守夜草铺',
      approachLocal: makePose(78, FLOOR2, 64, 0),
      contactLocal: makePose(78, FLOOR2 + 4, 72, 0),
      exitLocal: makePose(78, FLOOR2, 62, Math.PI),
    }),
    Object.freeze({
      id: 'sock_watchpost_tally_board',
      kind: 'text_lectern',
      label: '焦黑边哨巡防木牌',
      approachLocal: makePose(74, GRADE, 74, 0),
      contactLocal: makePose(74, GRADE + 12, 80, 0),
      exitLocal: makePose(74, GRADE, 72, Math.PI),
    }),
    Object.freeze({
      id: 'sock_loft_dispatch_box',
      kind: 'clue_desk',
      label: '二层残存焦痕军情木匣',
      approachLocal: makePose(78, FLOOR2, 44, -Math.PI * 0.5),
      contactLocal: makePose(73, FLOOR2 + 6, 44, -Math.PI * 0.5),
      exitLocal: makePose(80, FLOOR2, 44, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(5), toLocalZ(19)]),
    }),
    Object.freeze({
      id: 'west_brazier_camp',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_west_brazier_camp',
      at: Object.freeze([toLocalX(30), toLocalY(4), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'loft_watch_cot',
      kind: 'rest',
      socket: 'sock_loft_watch_cot',
      at: Object.freeze([toLocalX(78), toLocalY(FLOOR2 + 4), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'watchpost_tally_board',
      kind: 'text',
      socket: 'sock_watchpost_tally_board',
      at: Object.freeze([toLocalX(74), toLocalY(12), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'loft_dispatch_box',
      kind: 'clue',
      socket: 'sock_loft_dispatch_box',
      at: Object.freeze([toLocalX(73), toLocalY(FLOOR2 + 6), toLocalZ(44)]),
    }),
  ]),
});

// 4 surviving iron-barred watchpost windows on intact East & South-East bays (clear of doors & stairs)
const WINDOW_BAYS = Object.freeze([
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 86, y0: 9, halfU: 4, h: 11 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 86, y0: FLOOR2 + 7, halfU: 4, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 68, y0: 9, halfU: 4, h: 11 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 68, y0: FLOOR2 + 7, halfU: 4, h: 11 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: B + 5, y: 46, z: D + 2, tint: 0x6b2824, w: 0.7, h: 1.6, phase: 0.4 }),
  Object.freeze({ x: 86, y: PLATE - 3, z: D + 4, tint: 0x4b4238, w: 0.65, h: 1.45, phase: 1.9 }),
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
      // Always grounded from y = 0 so zero detached rubble cells!
      g.box(gx, 0, gz, gx, h, gz, mat);
    }
  }
}

function cutGuardWindow(g, w, jambMat, sillMat, ironMat, shutterMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward, wallOuter + inward * 4);
  const d1 = Math.max(wallOuter - inward, wallOuter + inward * 4);
  const barPlane = wallOuter + inward;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), jambMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), jambMat);
    g.box(u, y0, barPlane, u, y1, barPlane, ironMat);
    g.box(u0, y0 + Math.floor(h * 0.5), barPlane, u1, y0 + Math.floor(h * 0.5), barPlane, ironMat);
    // Single weathered shutter on right side
    g.box(u1 + 2, y0, trimOut, u1 + 4, y1, trimOut, shutterMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, jambMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, jambMat);
    g.box(barPlane, y0, u, barPlane, y1, u, ironMat);
    g.box(barPlane, y0 + Math.floor(h * 0.5), u0, barPlane, y0 + Math.floor(h * 0.5), u1, ironMat);
    g.box(trimOut, y0, u1 + 2, trimOut, y1, u1 + 4, shutterMat);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Battle-scarred charred watchpost palette (valid VoxelV3SurfaceCraft paint kinds)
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

  // 1. Flush Grounded Weathered Stone Foundation & Apron (y = 0, bufMinY === 0, groundOffsetY === 0)
  g.box(A - 4, 0, C - 4, B + 5, 0, D + 6, plinthStone);
  // Interior soot-dusted stone flagstone floor at y = 0
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, fieldStone);
  // Scorched ash patch in the burned West bay
  g.box(A + 4, 0, C + 12, 46, 0, D - 10, sootStone);

  // 2. Main Load-Bearing Stone Watchpost Walls (3 cells thick: y = 1 .. PLATE)
  g.box(A, 1, C, B, PLATE, D, fieldStone);
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE, D - 3);

  // Soot-stained ashlar band across burned West half of interior & exterior walls
  g.box(A, 12, C, 48, 34, C + 2, sootStone);
  g.box(A, 10, C, A + 2, 34, D, sootStone);
  g.box(A, 10, D - 2, 44, 30, D, sootStone);

  // Alternating rusticated corner quoins & stepped buttress piers
  for (const [qx, qz] of [[A - 1, C - 1], [B, C - 1], [A - 1, D], [B, D]]) {
    for (let y = 1; y <= 26; y += 4) {
      g.box(qx - 1, y, qz - 1, qx + 1, y + 2, qz + 1, (y >> 2) & 1 ? quoinStone : plinthStone);
    }
  }
  for (const bx of [A + 22, MID_X - 16, B - 20]) {
    g.box(bx - 1, 0, D + 1, bx + 1, 20, D + 2, plinthStone);
  }
  for (const bz of [C + 20, D - 20]) {
    g.box(B + 1, 0, bz - 1, B + 2, 28, bz + 1, plinthStone);
  }

  // 3. Battle-Scarred Jagged Breaches Along West & SW Upper Walls (Carved Strictly Top-Down -> 0 Detached!)
  // West wall breach (steps down from PLATE=54 to y=20..30 along z = C..D)
  const westCrest = [36, 30, 24, 20, 26, 22, 18, 28];
  for (let s = 0; s < westCrest.length; s += 1) {
    const z0 = C + s * 8;
    const z1 = Math.min(D, z0 + 8);
    g.clearBox(A - 2, westCrest[s], z0, A + 3, PLATE + 2, z1);
  }
  // North-West wall partial collapse (x = A..41)
  g.clearBox(A, 34, C - 1, 28, PLATE + 2, C + 3);
  g.clearBox(28, 42, C - 1, 41, PLATE + 2, C + 3);
  // South-West wall breach (x = A..46, sloping down toward SW corner)
  g.clearBox(A - 3, 22, D - 3, 28, PLATE + 2, D + 3);
  g.clearBox(28, 30, D - 3, 40, PLATE + 2, D + 3);
  g.clearBox(40, 38, D - 3, 47, PLATE + 2, D + 3);

  // Grounded fallen ashlar rubble talus heaps at breached West & SW flanks (grounded to y = 0)
  addGroundedRubbleHeap(g, A - 2, 54, 7, 12, 9, fieldStone, quoinStone, mossStone);
  addGroundedRubbleHeap(g, 24, D + 2, 9, 6, 8, fieldStone, sootStone, mossStone);
  addGroundedRubbleHeap(g, 22, 66, 6, 6, 5, sootStone, fieldStone, mossStone);

  // 4. Surviving East 2F Timber Watch-Loft (x = LOFT_X0..B-3, y = FLOOR2-1..FLOOR2)
  g.box(LOFT_X0, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, weatheredOak);
  // Heavy supporting charred-oak beams & grounded posts along West loft edge (x = LOFT_X0)
  g.box(LOFT_X0, FLOOR2 - 2, C + 3, LOFT_X0 + 1, FLOOR2 - 2, D - 3, charredBeam);
  for (const pz of [C + 10, 50, D - 10]) {
    g.box(LOFT_X0, 1, pz - 1, LOFT_X0 + 1, FLOOR2 - 1, pz + 1, charredBeam);
    g.box(LOFT_X0 - 1, 1, pz - 2, LOFT_X0 + 2, 2, pz + 2, plinthStone);
  }
  // West loft overlook safety balustrade (with a small watch-lantern post at center)
  g.box(LOFT_X0, FLOOR2 + 1, C + 3, LOFT_X0, FLOOR2 + 8, D - 3, weatheredOak);
  g.clearBox(LOFT_X0, FLOOR2 + 3, C + 8, LOFT_X0, FLOOR2 + 6, D - 8);
  for (let z = C + 8; z <= D - 8; z += 8) {
    g.box(LOFT_X0, FLOOR2 + 1, z, LOFT_X0, FLOOR2 + 8, z, charredBeam);
  }

  // 5. Continuous Walkable 1F -> 2F Charred-Oak Staircase (East Wall: x = 91..102, width 1.20m)
  // 14 solid steps (rise 0.20m, tread 0.30m), top step i=13 reaches y = FLOOR2 (28) flush!
  g.clearBox(90, FLOOR2 - 2, 26, B - 3, FLOOR2 + 1, 56);
  for (let i = 0; i < 14; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 28 (FLOOR2)
    const sz = 54 - i * 2; // 54, 52, ..., 28 -> north edge sz-2 = 26 meets 2F landing z=19..25!
    g.box(91, 1, sz - 2, B - 4, sy, sz, sootPlank);
    // Generous headroom >= 2.60m above every step
    g.clearBox(91, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrade seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(89, FLOOR2 + 1, 26, 89, FLOOR2 + 8, 57, charredBeam);
  g.box(89, FLOOR2 + 1, 57, B - 4, FLOOR2 + 8, 57, charredBeam);

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Watchpost Portal (`2.10m` wide x `2.50m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, quoinStone);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, quoinStone);
  g.box(MID_X - DOOR_HALF_W - 3, DOOR_H + 1, D - 1, MID_X + DOOR_HALF_W + 3, DOOR_H + 3, D + 2, charredBeam);

  // 6b. North Rear Postern (`1.50m` wide x `2.20m` tall)
  g.clearBox(74, 1, C - 4, 88, 22, C + 4);
  g.box(72, 1, C - 1, 73, 23, C, quoinStone);
  g.box(89, 1, C - 1, 90, 23, C, quoinStone);
  g.box(71, 23, C - 2, 91, 25, C, charredBeam);

  // 7. Four Surviving Iron-Barred Guard Windows (Intact East & South-East Bays)
  for (const w of WINDOW_BAYS) {
    cutGuardWindow(g, w, quoinStone, plinthStone, forgedIron, weatheredOak);
  }

  // 8. Half-Collapsed East Slate Gable Roof + Charred Cantilevered Rafters (100% 6-Connected!)
  const roofX0 = 64; // Intact East half starts at x = 64
  const roofX1 = B + 4; // 110
  const roofZ0 = C - 4; // 12
  const roofZ1 = D + 4; // 88
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 50
  const roofRise = 26; // Steep pitched roof up to y = 80 (54 + 26)
  // Solid attic tie deck over intact East half at y = PLATE
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, charredBeam);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    // 1.5:1 Z-inset with 3-cell horizontal shell overlap -> 100% 6-connected face contact & closed apex!
    const insetZ = Math.round(dy * 1.46);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    // Solid East stone gable end wall
    g.box(B - 2, y, rz0, B, y, rz1, fieldStone);
    // North & South dark-slate roof pitches (3 cells thick for guaranteed face overlap)
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 3, rz1), slateRoof);
    g.box(roofX0, y, Math.max(rz1 - 3, rz0), roofX1, y, rz1, slateRoof);
  }
  // Intact East ridge cap + snapped charred ridge purlin jutting west to x = 44 (100% bonded to roofX0!)
  g.box(roofX0, PLATE + roofRise, midZ - 1, roofX1, PLATE + roofRise + 2, midZ + 1, slateRidge);
  g.box(44, PLATE + roofRise, midZ - 1, roofX0, PLATE + roofRise + 1, midZ + 1, charredBeam);

  // Charred exposed roof rafters projecting west from the intact East roof break (x = 50..64)
  for (let dy = 2; dy <= roofRise - 2; dy += 4) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.46);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    const len = 6 + ((dy * 3) % 9);
    // Bonded directly into roofX0 (x = 64) on both North and South slopes
    g.box(roofX0 - len, y, rz0, roofX0 + 1, y + 1, rz0 + 1, charredBeam);
    g.box(roofX0 - len + 2, y, rz1 - 1, roofX0 + 1, y + 1, rz1, charredBeam);
  }

  // 9. Intact Towering North Stone Chimney Stack & Continuous Hollow Flue
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, 36, C + 3, fieldStone);
  g.box(CHIM_X0 + 1, 37, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP - 2, C + 2, sootStone);
  g.box(CHIM_X0, CHIM_TOP - 2, CHIM_Z0, CHIM_X1, CHIM_TOP, C + 2, quoinStone);
  // Open 1F hearth firebox + grounded charred logs & warm nocturnal ember glow
  g.clearBox(CHIM_CX - 4, 1, C - 2, CHIM_CX + 4, 11, C + 5);
  g.box(CHIM_CX - 5, 1, C + 2, CHIM_CX - 4, 12, C + 5, quoinStone);
  g.box(CHIM_CX + 4, 1, C + 2, CHIM_CX + 5, 12, C + 5, quoinStone);
  g.box(CHIM_CX - 6, 12, C + 2, CHIM_CX + 6, 13, C + 6, charredBeam);
  g.box(CHIM_CX - 3, 1, C - 1, CHIM_CX + 3, 1, C + 2, forgedIron);
  g.box(CHIM_CX - 2, 2, C, CHIM_CX + 2, 3, C + 1, 0xff7a24, 'emissive_lamp');
  // Continuous unobstructed hollow vertical chimney flue to sky
  g.clearBox(CHIM_CX - 2, 6, CHIM_Z0 + 3, CHIM_CX + 2, CHIM_TOP + 2, C - 1);

  // 10. Interior Ruined Watchpost Furnishing & Grounded Residual Brazier
  // 10a. Grounded iron ember brazier in burned West bay (x = 28..32, z = 50..54)
  g.box(28, 1, 50, 32, 3, 54, forgedIron);
  g.box(29, 4, 51, 31, 4, 53, 0xff8228, 'emissive_lamp');
  // 10b. Charred patrol tally board mounted on interior South-East wall
  g.box(71, 8, D - 3, 77, 16, D - 3, charredBeam);
  g.box(72, 10, D - 4, 76, 14, D - 4, weatheredOak);
  // 10c. Surviving 2F watch-loft guard cot & dispatch supply crates
  g.box(72, FLOOR2 + 1, 68, 84, FLOOR2 + 3, 76, weatheredOak);
  g.box(73, FLOOR2 + 4, 69, 83, FLOOR2 + 5, 75, strawBed);
  g.box(71, FLOOR2 + 1, 40, 77, FLOOR2 + 6, 48, weatheredOak);
  g.box(71, FLOOR2 + 4, 40, 77, FLOOR2 + 4, 48, forgedIron);

  // 11. Nocturnal Watch Lanterns (100% Bonded) & Snapped Grounded Watch-Banner Pole
  // 11a. South watchpost portal iron bracket lantern
  g.box(MID_X + 12, 20, D, MID_X + 12, 21, D + 4, forgedIron);
  g.box(MID_X + 11, 18, D + 3, MID_X + 13, 19, D + 5, 0xffc45a, 'emissive_lamp');
  g.box(MID_X + 12, 17, D + 4, MID_X + 12, 17, D + 4, forgedIron);

  // 11b. 2F East watch-loft parapet lantern post (bonded directly to loft rail at x = LOFT_X0, z = 50)
  g.box(LOFT_X0, FLOOR2 + 1, 50, LOFT_X0 + 1, FLOOR2 + 15, 51, charredBeam);
  g.box(LOFT_X0 - 1, FLOOR2 + 16, 49, LOFT_X0 + 1, FLOOR2 + 17, 51, 0xffc45a, 'emissive_lamp');
  g.box(LOFT_X0 - 1, FLOOR2 + 18, 49, LOFT_X0 + 1, FLOOR2 + 18, 51, forgedIron);

  // 11c. Grounded snapped frontier banner pole at SE corner (x = B + 4, z = D + 2)
  g.box(B + 3, 0, D + 1, B + 5, 4, D + 3, plinthStone);
  g.box(B + 4, 5, D + 2, B + 4, 47, D + 2, charredBeam);
  g.box(B + 2, 46, D + 2, B + 7, 47, D + 2, forgedIron);
  // Second banner crossbar anchored directly to intact SE eave wall
  g.box(83, PLATE - 3, D + 3, 89, PLATE - 2, D + 4, charredBeam);
  g.box(86, PLATE - 3, D, 86, PLATE - 2, D + 4, forgedIron);

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Glass Panes & Anchored Tattered Pennants using strict P3B schema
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
          toLocalZ(b.z + 0.25),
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
