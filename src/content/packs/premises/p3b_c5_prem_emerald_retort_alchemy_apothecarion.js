/**
 * @file src/content/packs/premises/p3b_c5_prem_emerald_retort_alchemy_apothecarion.js
 * Phase 3B / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Leasable Premises Module:
 * `c5_prem_emerald_retort_alchemy_apothecarion` - 翠瓶橱窗炼金百草魔药铺
 * (Emerald Retort Alchemy and Herb Apothecarion).
 *
 * Engineering & Craft Guarantees:
 *  1. 6.25cm (0.0625m) micro-voxel shell with `paint()` stonework/mossy plinth/timber/
 *     emerald-copper/herb/potion glaze surface craft and `ArchitecturalRelief` (`wallFrame`,
 *     `steppedPier`, `archRing`) buttress piers, portal voussoir arch, and arched window hoods.
 *  2. Physically bracketed banners (`flag_normal` & `pin_contact`): all 6 banners on Front (+Z),
 *     East (+X), and West (-X) declare signed 3-tuple `rotation` and `pin: 'top'`, resting on
 *     full-width cantilevered wrought-iron crossbars with dual wall brackets.
 *  3. Continuous walkable 30-step oak staircase connecting Story 1 (Floor 0, 0.0m) and Story 2
 *     (Floor 1, 3.75m) with generous stairwell clearance (`>= 2.60m` headroom, open landings).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`: `apothecary_retort_sign` and `apothecary_flue_cowl`.
 *  5. True hollowed unobstructed South arched portal (`2.00m x 2.8125m`), twin grounded
 *     multi-faceted bay showcase windows (24 compliant `glassPanes`), and flush ground seating.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_emerald_retort_alchemy_apothecarion';

const VS = 0.0625; // 62.5mm unified Variant B apothecary timber, stone & copper craft
const GRID_W = 212; // 13.25m width (West chimney + main hall + East herb planters)
const GRID_H = 186; // 11.625m height (2 stories + steep emerald roof + chimney cowl)
const GRID_D = 192; // 12.00m depth (Rear + main hall + projecting bay showcases)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 60; // Story 2 alchemy lab floor elevation at 3.75m
const PLATE = 115; // Upper eaves wall plate at 7.1875m (3.4375m Story 2 height)
const RIDGE_Y = 157; // Steep emerald-copper roof ridge at 9.8125m

// Main 2-story apothecary rectangular footprint (9.25m x 7.25m, scaled x1.6)
const A = 32;
const B = 180;
const C = 38;
const D = 154;
const MID = 106;
const MID_Z = 96;

// Unobstructed South arched shop entrance (gx = MID = 106, gz = D = 154)
const DOOR_W = 32; // 2.00m clear width
const DOOR_H = 45; // 2.8125m clear height

// Continuous walkable interior oak staircase along West-Rear bay (ascending South->North)
const STAIR_X = A + 6; // 38
const STAIR_W = 19; // 1.1875m clear stair width
const STAIR_Z_START = 118; // South bottom step
const STAIR_TREADS = 30; // 30 risers of 0.125m (2 voxels) = 3.75m rise
const STAIR_RUN = 2;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'apothecary_retort_sign';
const COWL_KEY = 'apothecary_flue_cowl';
const SIGN_X = MID; // 106
const SIGN_Y = 54; // 3.375m above ground (well clear of 2.8125m door)
const SIGN_Z = D + 13; // 167
const CHIM_X = A - 6; // 26
const CHIM_Z = MID_Z; // 96
const CHIM_TOP = 173; // 10.8125m chimney crown

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.75m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.4375m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'apothecary_lab',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_potion_shop_and_herb_cabinets',
      name: '一层魔药展售柜台与百草抽屉药柜大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'apothecary_shop',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_alchemy_distillation_lab',
      name: '二层炼金蒸馏实验台与玻璃器皿工坊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'alchemy_lab',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'apothecary_lab',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apothecary_entrance',
      role: 'apothecary_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 29) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_potion_counter',
      role: 'apothecary_dispensary_counter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 22), y: 0, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_distillation_bench',
      role: 'alchemy_distillation_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: STORY1_M, z: toLocalZ(MID_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: STORY1_M, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: STORY1_M, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_retort_sign',
      role: 'apothecary_retort_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_flue_cowl',
      role: 'alchemy_flue_cowl_control',
      part: COWL_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 19), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 14), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 24), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 5), toLocalZ(SIGN_Z)]),
    amplitude: 0.14,
    speed: 0.9,
  }),
  Object.freeze({
    node: COWL_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CHIM_X), toLocalY(CHIM_TOP + 2), toLocalZ(CHIM_Z)]),
    amplitude: 3.1416,
    speed: 0.45,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_apothecary_main',
      kind: 'door',
      socket: 'sock_apothecary_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(22), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_alchemy_dispensary',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_distillation_bench',
      at: Object.freeze([toLocalX(MID + 13), +(STORY1_M + 0.9).toFixed(4), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_retort_sign',
      kind: 'control',
      socket: 'sock_retort_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'control_flue_cowl',
      kind: 'control',
      socket: 'sock_flue_cowl',
      at: Object.freeze([toLocalX(CHIM_X), toLocalY(CHIM_TOP + 5), toLocalZ(CHIM_Z)]),
      node: COWL_KEY,
    }),
    Object.freeze({
      id: 'text_apothecary_plaque',
      kind: 'text',
      socket: 'sock_apothecary_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 6), toLocalZ(D + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'emerald_retort_alchemy_apothecarion',
  name: '翠瓶橱窗炼金百草魔药铺',
  nameEn: 'Emerald Retort Alchemy and Herb Apothecarion',
  lore: '双层苍苔青石与深橡木骨架炼金百草魔药铺，正面设双座落地多面翠色魔药展示凸窗、贯通拱门与可摆动曲颈翠瓶锻铁悬招，西侧立中空砖石炼金排烟囱与回转铜制风帽，内设连续通达二层蒸馏实验工坊的橡木楼梯。',
  category: 'building',
  domain: 'premises_leasable_blueprints',
  polityId: 'neutral_mistfen_apothecary_coven',
  buildingRole: 'apothecary_lab',
  massingTopology: 'two_story_bay_apothecary',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'premises',
    'alchemy',
    'apothecary',
    'p3b04',
  ]),
});

function carveArchWindowZ(g, cx, y0, wallZ, halfW, totalH, trimCol, woodCol, outDir, wallStamp) {
  const straightH = Math.max(6, totalH - halfW);
  const archR = halfW;
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(cx - span, y0 + dy, zMin, cx + span, y0 + dy, zMax);
  }
  // Projecting stone sill + dark oak corbels
  const sillZ0 = outDir > 0 ? wallZ - 2 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 2;
  g.box(cx - halfW - 2, y0 - 2, sillZ0, cx + halfW + 2, y0, sillZ1, trimCol);
  g.box(cx - halfW - 2, y0 - 4, outDir > 0 ? wallZ + 1 : wallZ - 3, cx - halfW, y0 - 2, outDir > 0 ? wallZ + 3 : wallZ - 1, woodCol);
  g.box(cx + halfW, y0 - 4, outDir > 0 ? wallZ + 1 : wallZ - 3, cx + halfW + 2, y0 - 2, outDir > 0 ? wallZ + 3 : wallZ - 1, woodCol);
  // Dark timber jambs & recessed mullion
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW - 1, y0 + straightH, wallZ + 1, woodCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 2, y0 + straightH, wallZ + 1, woodCol);
  // ArchitecturalRelief stone arch hood when wallStamp is provided
  if (wallStamp && archR >= 5) {
    archRing(wallStamp, {
      center: cx,
      spring: y0 + straightH,
      radius: archR,
      thickness: 2,
      depth: 2,
      stone: 0xd6cfc0,
      joint: 0x4a5751,
    });
  } else {
    for (let dx = -halfW - 2; dx <= halfW + 2; dx += 1) {
      const ay = Math.round(Math.sqrt(Math.max(0, (archR + 2) * (archR + 2) - dx * dx)));
      g.box(cx + dx, y0 + straightH + ay, sillZ0, cx + dx, y0 + straightH + ay + 1, sillZ1, trimCol);
    }
  }
}

function carveArchWindowX(g, cz, y0, wallX, halfW, totalH, trimCol, woodCol, outDir, wallStamp) {
  const straightH = Math.max(6, totalH - halfW);
  const archR = halfW;
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(xMin, y0 + dy, cz - span, xMax, y0 + dy, cz + span);
  }
  const sillX0 = outDir > 0 ? wallX - 2 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 2;
  g.box(sillX0, y0 - 2, cz - halfW - 2, sillX1, y0, cz + halfW + 2, trimCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 3, y0 - 4, cz - halfW - 2, outDir > 0 ? wallX + 3 : wallX - 1, y0 - 2, cz - halfW, woodCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 3, y0 - 4, cz + halfW, outDir > 0 ? wallX + 3 : wallX - 1, y0 - 2, cz + halfW + 2, woodCol);
  g.box(wallX - 1, y0, cz - halfW - 2, wallX + 1, y0 + straightH, cz - halfW - 1, woodCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + straightH, cz + halfW + 2, woodCol);
  if (wallStamp && archR >= 5) {
    archRing(wallStamp, {
      center: cz,
      spring: y0 + straightH,
      radius: archR,
      thickness: 2,
      depth: 2,
      stone: 0xd6cfc0,
      joint: 0x4a5751,
    });
  } else {
    for (let dz = -halfW - 2; dz <= halfW + 2; dz += 1) {
      const ay = Math.round(Math.sqrt(Math.max(0, (archR + 2) * (archR + 2) - dz * dz)));
      g.box(sillX0, y0 + straightH + ay, cz + dz, sillX1, y0 + straightH + ay + 1, cz + dz, trimCol);
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Rich apothecary paint() palette: mossy bluestone, warm dressed limestone, plaster upper gables,
  // dark oak timber/endgrain, verdigris emerald-copper roof, copper piping, herbs & potion glazes
  const plinthStone = paint('ashlar', 0x4a5751);
  const mossPlinth = paint('ashlar', 0x466b4c);
  const wallStoneA = paint('ashlar', 0xb5aea0);
  const wallStoneWarm = paint('ashlar', 0xc2bba9);
  const wallStoneDamp = paint('ashlar', 0x8d887d);
  const wallStoneAlt = paint('ashlar', 0x9e988c);
  const wallStone = (x, y, z) => {
    if (y <= 14) return wallStoneDamp(x, y, z);
    return Math.floor(y / 10) % 2 === 0 ? wallStoneA(x, y, z) : wallStoneWarm(x, y, z);
  };
  const plasterGable = paint('plaster', 0xc8bfb0);
  const ivoryTrim = paint('ashlar', 0xd6cfc0);
  const brickRed = paint('ashlar', 0x884c3f);
  const brickDark = paint('ashlar', 0x63352b);
  const oakWood = paint('timber', 0x764f2f);
  const oakDark = paint('timber', 0x3e2718);
  const oakEnd = paint('endgrain', 0x4e321e);
  const emeraldRoof = paint('tile', 0x2c7864);
  const emeraldDark = paint('tile', 0x1f5748);
  const copperPatina = paint('metal', 0x498a74);
  const emeraldGlassCol = paint('glaze', 0x2ea67a);
  const potionViolet = paint('glaze', 0x7c4ba8);
  const potionAmber = paint('glaze', 0xd98a34);
  const herbGreen = paint('thatch', 0x4b7d42);
  const herbSage = paint('thatch', 0x6c9157);
  const herbBlossom = paint('thatch', 0x8da860);
  const copperPipe = paint('metal', 0xb86d3b);
  const ironDark = paint('metal', 0x2d3238);
  const brassGold = paint('metal', 0xd4a640);
  const warmLamp = 0xffd27a;

  // =========================================================================
  // 1. GROUND FLOOR SLAB (y = 0) & TWO-STORY MASONRY + TIMBER SHELL
  // =========================================================================
  // Flush ground floor slab strictly at gy = 0 (bufMinY === 0, Story 1 open at gy >= 1)
  g.box(A - 3, 0, C - 3, B + 3, 0, D + 3, plinthStone);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, ivoryTrim);

  // Perimeter masonry walls (6 voxels = 0.375m thick) from gy = 1..PLATE
  const T = 5;
  g.box(A, 1, C, B, PLATE, C + T, wallStone);
  g.box(A, 1, D - T, B, PLATE, D, wallStone);
  g.box(A, 1, C, A + T, PLATE, D, wallStone);
  g.box(B - T, 1, C, B, PLATE, D, wallStone);

  // Mossy bluestone lower dado / plinth band (gy = 1..9) around all four exterior faces
  g.box(A - 2, 1, C - 2, B + 2, 9, C, plinthStone);
  g.box(A - 2, 1, D, B + 2, 9, D + 2, plinthStone);
  g.box(A - 2, 1, C - 2, A, 9, D + 2, plinthStone);
  g.box(B, 1, C - 2, B + 2, 9, D + 2, plinthStone);
  // Subtle moss stone accent band at base + stone water-table bevel
  g.box(A - 2, 1, D + 2, B + 2, 3, D + 2, mossPlinth);
  g.box(B + 2, 1, C, B + 2, 3, D, mossPlinth);
  g.box(A - 2, 1, C, A - 2, 3, D, mossPlinth);
  g.box(A - 1, 10, C - 1, B + 1, 10, C, ivoryTrim);
  g.box(A - 1, 10, D, B + 1, 10, D + 1, ivoryTrim);
  g.box(A - 1, 10, C - 1, A, 10, D + 1, ivoryTrim);
  g.box(B, 10, C - 1, B + 1, 10, D + 1, ivoryTrim);

  // Clear Story 1 & Story 2 interiors cleanly
  g.clearBox(A + T + 1, 1, C + T + 1, B - T - 1, FLOOR2 - 3, D - T - 1);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE - 2, D - T - 1);

  // Story 2 timber floor slab at gy = FLOOR2 - 2..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + T, FLOOR2 - 2, C + T, B - T, FLOOR2, D - T, oakWood);

  // ArchitecturalRelief: stepped masonry pilasters on all four ground-story elevations
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const eastWall = wallFrame(g, 'right', B);
  const westWall = wallFrame(g, 'left', A);

  for (const px of [A + 4, 83, 129, B - 4]) {
    steppedPier(frontWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 3,
      half: 3,
      stone: 0x9e988c,
      trim: 0xd6cfc0,
    });
    steppedPier(rearWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 3,
      half: 3,
      stone: 0x9e988c,
      trim: 0xd6cfc0,
    });
    // Story 2 half-timber posts continuing upward
    g.box(px - 2, FLOOR2 + 2, D, px + 2, PLATE - 3, D + 2, oakDark);
    g.box(px - 2, FLOOR2 + 2, C - 2, px + 2, PLATE - 3, C, oakDark);
  }
  for (const pz of [C + 4, 78, 114, D - 4]) {
    steppedPier(eastWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 3,
      half: 3,
      stone: 0x9e988c,
      trim: 0xd6cfc0,
    });
    steppedPier(westWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 3,
      half: 3,
      stone: 0x9e988c,
      trim: 0xd6cfc0,
    });
    g.box(B, FLOOR2 + 2, pz - 2, B + 2, PLATE - 3, pz + 2, oakDark);
    g.box(A - 2, FLOOR2 + 2, pz - 2, A, PLATE - 3, pz + 2, oakDark);
  }

  // Molded timber belt course at Story 2 & eaves cornice at PLATE
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, C, oakDark);
  g.box(A - 3, FLOOR2 - 2, D, B + 3, FLOOR2 + 1, D + 3, oakDark);
  g.box(A - 3, FLOOR2 - 2, C - 3, A, FLOOR2 + 1, D + 3, oakDark);
  g.box(B, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, D + 3, oakDark);

  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, C + 1, oakDark);
  g.box(A - 4, PLATE - 2, D - 1, B + 4, PLATE + 1, D + 4, oakDark);
  g.box(A - 4, PLATE - 2, C - 4, A + 1, PLATE + 1, D + 4, oakDark);
  g.box(B - 1, PLATE - 2, C - 4, B + 4, PLATE + 1, D + 4, oakDark);

  // Exposed oak eaves corbel brackets / rafter tails
  for (let gx = A; gx <= B; gx += 12) {
    g.box(gx, PLATE - 6, D + 1, gx + 2, PLATE - 2, D + 4, oakEnd);
    g.box(gx, PLATE - 6, C - 4, gx + 2, PLATE - 2, C - 1, oakEnd);
  }
  for (let gz = C; gz <= D; gz += 12) {
    g.box(A - 4, PLATE - 6, gz, A - 1, PLATE - 2, gz + 2, oakEnd);
    g.box(B + 1, PLATE - 6, gz, B + 4, PLATE - 2, gz + 2, oakEnd);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 30-STEP OAK STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  // Carve generous stairwell opening through Story 2 floor slab + headroom clearance
  g.clearBox(STAIR_X - 2, FLOOR2 - 3, 56, STAIR_X + STAIR_W + 2, FLOOR2 + 3, STAIR_Z_START + 6);

  // Build solid continuous 30-step oak staircase ascending South->North (rise=2, run=2)
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 2 + s * 2; // 2..60 (top tread flush with FLOOR2 = 60)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 118 down to 60
    const treadCol = s % 2 === 0 ? oakWood : shadeColorHex(0x764f2f, 0.92);
    g.box(STAIR_X, 1, sz - 1, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  // Ensure clear >= 2.60m headroom above every stair step and both landings
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 2 + s * 2;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz - 1, STAIR_X + STAIR_W - 1, Math.min(PLATE - 3, sy + 44), sz);
  }
  // Story 2 stairwell safety balustrade along East & South edges (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 1, FLOOR2 + 1, 60, STAIR_X + STAIR_W + 2, FLOOR2 + 14, STAIR_Z_START + 3, oakDark);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 4, STAIR_X + STAIR_W + 2, FLOOR2 + 14, STAIR_Z_START + 5, oakDark);

  // =========================================================================
  // 3. FRONT FACADE (+Z = D): ARCHED PORTAL, TWIN BAY SHOWCASES & SIGNBOARD
  // =========================================================================
  // Unobstructed South arched entrance (2.00m wide x 2.8125m tall, zero glass in passage)
  const doorHalf = Math.floor(DOOR_W / 2); // 16
  const doorStraight = 29;
  const doorArchR = doorHalf; // 16 -> 29 + 16 = 45
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 6, MID + dx, ah, D + 5);
  }
  // Molded stone portal jambs & ArchitecturalRelief stone voussoir arch ring with gilded keystone
  g.box(MID - doorHalf - 3, 1, D - 2, MID - doorHalf - 1, doorStraight, D + 3, ivoryTrim);
  g.box(MID + doorHalf + 1, 1, D - 2, MID + doorHalf + 3, doorStraight, D + 3, ivoryTrim);
  archRing(frontWall, {
    center: MID,
    spring: doorStraight,
    radius: doorArchR,
    thickness: 4,
    depth: 3,
    stone: 0xd6cfc0,
    joint: 0x4a5751,
  });
  // Gilded alchemy keystone & re-clear arched portal cleanly
  g.box(MID - 2, doorStraight + doorArchR, D + 1, MID + 2, doorStraight + doorArchR + 4, D + 4, brassGold, 'metal');
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 6, MID + dx, ah, D + 5);
  }
  // Warm flanking brass shop lanterns
  for (const lx of [83, 129]) {
    g.box(lx - 1, 38, D + 3, lx + 1, 43, D + 5, warmLamp, 'emissive_lamp');
    g.box(lx - 2, 44, D + 2, lx + 2, 45, D + 6, brassGold, 'metal');
    g.box(lx - 1, 36, D + 2, lx + 1, 37, D + 5, ironDark, 'metal');
  }

  // Twin Projecting Multi-Faceted Emerald Apothecary Bay Showcase Windows (6 glassPanes)
  for (const bayCx of [58, 154]) {
    const bayHalfW = 14;
    const bayProj = 10;
    const ySill = 13;
    const yTop = 46;

    // Grounded mossy bluestone bay plinth (gy = 0..ySill)
    g.box(bayCx - bayHalfW, 0, D, bayCx + bayHalfW, ySill - 2, D + bayProj, plinthStone);
    g.box(bayCx - bayHalfW, 1, D + bayProj, bayCx + bayHalfW, 3, D + bayProj, mossPlinth);
    g.box(bayCx - bayHalfW - 2, ySill - 1, D, bayCx + bayHalfW + 2, ySill, D + bayProj + 2, ivoryTrim);

    // Hollow display showcase cavity
    g.clearBox(bayCx - bayHalfW + 2, ySill + 1, D - 5, bayCx + bayHalfW - 2, yTop - 1, D + bayProj - 2);

    // Dark oak vertical corner mullions & transom bar
    for (const mx of [bayCx - bayHalfW, bayCx - 5, bayCx + 5, bayCx + bayHalfW]) {
      g.box(mx, ySill + 1, D + bayProj - 1, mx + 1, yTop, D + bayProj, oakDark);
    }
    g.box(bayCx - bayHalfW, ySill + 1, D + 1, bayCx - bayHalfW + 1, yTop, D + 3, oakDark);
    g.box(bayCx + bayHalfW - 1, ySill + 1, D + 1, bayCx + bayHalfW, yTop, D + 3, oakDark);

    // Sloped emerald-copper miniature hood roof over bay window
    for (let i = 0; i <= bayProj + 2; i += 1) {
      const hy = yTop + 8 - Math.floor(i * 0.65);
      const col = i % 3 === 0 ? emeraldDark : (i % 5 === 0 ? copperPatina : emeraldRoof);
      g.box(bayCx - bayHalfW - 2, hy, D + i, bayCx + bayHalfW + 2, hy + 1, D + i + 1, col, 'metal');
    }

    // Interior wooden shelves & multi-hued potion bottles visible through glass
    const bottleMats = [emeraldGlassCol, brassGold, potionViolet, potionAmber];
    for (const sy of [ySill + 3, ySill + 18]) {
      g.box(bayCx - bayHalfW + 3, sy, D + 2, bayCx + bayHalfW - 3, sy + 1, D + bayProj - 3, oakWood);
      for (let bi = 0, bx = bayCx - 10; bx <= bayCx + 10; bi += 1, bx += 6) {
        const bCol = bottleMats[(bi + (sy > ySill + 10 ? 2 : 0)) % bottleMats.length];
        g.box(bx - 1, sy + 2, D + 3, bx + 1, sy + 7, D + 5, bCol);
        g.box(bx, sy + 8, D + 4, bx, sy + 9, D + 4, ivoryTrim);
      }
    }

    // 3 multi-faceted glass panes per bay (front +0, west cheek -PI/2, east cheek +PI/2)
    const paneH = +((yTop - ySill - 3) * VS).toFixed(4);
    const paneY = toLocalY((ySill + yTop) * 0.5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx), paneY, toLocalZ(D + bayProj - 1)]),
      size: Object.freeze([+((bayHalfW * 2 - 3) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx - bayHalfW + 1), paneY, toLocalZ(D + bayProj * 0.5)]),
      size: Object.freeze([+((bayProj - 2) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx + bayHalfW - 1), paneY, toLocalZ(D + bayProj * 0.5)]),
      size: Object.freeze([+((bayProj - 2) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
  }

  // Front Story 2 Arched Windows (3 panes)
  for (const wx of [58, MID, 154]) {
    carveArchWindowZ(g, wx, FLOOR2 + 13, D, 8, 27, ivoryTrim, oakDark, 1, frontWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 26), toLocalZ(D - 2)]),
      size: Object.freeze([+(14.4 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 4. WEST FACADE (-X = A): HOLLOW ALCHEMY CHIMNEY, COPPER PIPES & WINDOWS
  // =========================================================================
  // Grounded brick-and-stone alchemy exhaust chimney (gy = 0..CHIM_TOP = 173)
  g.box(A - 13, 0, CHIM_Z - 11, A + 3, FLOOR2 + 6, CHIM_Z + 11, brickRed);
  g.box(A - 11, FLOOR2 + 7, CHIM_Z - 10, A + 2, PLATE + 13, CHIM_Z + 10, brickDark);
  g.box(A - 10, PLATE + 14, CHIM_Z - 8, A, CHIM_TOP - 3, CHIM_Z + 8, brickRed);
  // Stepped stone shoulders & crown cap
  g.box(A - 14, FLOOR2 + 5, CHIM_Z - 13, A + 3, FLOOR2 + 8, CHIM_Z + 13, ivoryTrim);
  g.box(A - 13, PLATE + 11, CHIM_Z - 11, A + 2, PLATE + 14, CHIM_Z + 11, ivoryTrim);
  g.box(A - 11, CHIM_TOP - 3, CHIM_Z - 10, A + 2, CHIM_TOP, CHIM_Z + 10, ivoryTrim);
  // Genuine hollow vertical exhaust flue from hearth to chimney top (100% open air)
  g.clearBox(A - 8, 10, CHIM_Z - 3, A - 3, CHIM_TOP + 3, CHIM_Z + 3);

  // External stepped copper distillation condenser pipes & emerald cooling drums
  for (const pz of [CHIM_Z - 16, CHIM_Z + 16]) {
    g.box(A - 6, 29, pz - 1, A - 1, 31, pz + 1, copperPipe, 'metal');
    g.box(A - 6, 29, pz - 1, A - 5, FLOOR2 + 26, pz + 1, copperPipe, 'metal');
    g.box(A - 6, FLOOR2 + 24, pz - 1, A - 1, FLOOR2 + 26, pz + 1, copperPipe, 'metal');
    // Emerald-copper cooling drum mid-pipe with brass bands
    g.box(A - 8, 45, pz - 2, A - 3, 54, pz + 2, emeraldRoof, 'metal');
    g.box(A - 8, 43, pz - 2, A - 3, 44, pz + 2, brassGold, 'metal');
    g.box(A - 8, 55, pz - 2, A - 3, 56, pz + 2, brassGold, 'metal');
  }

  // West Wall Flanking Arched Windows (Story 1 & Story 2 = 4 panes, facing -X)
  for (const wz of [61, 131]) {
    carveArchWindowX(g, wz, 18, A, 8, 26, ivoryTrim, oakDark, -1, westWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(30), toLocalZ(wz)]),
      size: Object.freeze([+(14.4 * VS).toFixed(4), +(22.4 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
    carveArchWindowX(g, wz, FLOOR2 + 13, A, 8, 26, ivoryTrim, oakDark, -1, westWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 25), toLocalZ(wz)]),
      size: Object.freeze([+(14.4 * VS).toFixed(4), +(22.4 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 5. EAST FACADE (+X = B): GROUNDED HERB PLANTER TROUGHS & WINDOWS
  // =========================================================================
  for (const [tz0, tz1] of [[48, 74], [83, 109], [118, 144]]) {
    g.box(B + 1, 0, tz0, B + 11, 11, tz1, plinthStone);
    g.box(B + 1, 12, tz0 - 2, B + 13, 13, tz1 + 2, ivoryTrim);
    for (let gz = tz0 + 3; gz <= tz1 - 3; gz += 5) {
      const hCol = gz % 3 === 0 ? herbGreen : (gz % 3 === 1 ? herbSage : herbBlossom);
      g.box(B + 3, 14, gz - 2, B + 10, 18 + (gz % 3), gz + 1, hCol);
    }
  }

  // East Wall Arched Windows (Story 1 & Story 2 = 6 panes, facing +X)
  for (const wz of [61, MID_Z, 131]) {
    carveArchWindowX(g, wz, 21, B, 6, 24, ivoryTrim, oakDark, 1, eastWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(32), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21.6 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
    carveArchWindowX(g, wz, FLOOR2 + 13, B, 6, 26, ivoryTrim, oakDark, 1, eastWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + 25), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(23.2 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 6. REAR FACADE (-Z = C): STORY 2 ARCHED WINDOWS (3 PANES, FACING -Z)
  // =========================================================================
  for (const wx of [70, MID, 147]) {
    carveArchWindowZ(g, wx, FLOOR2 + 13, C, 8, 26, ivoryTrim, oakDark, -1, rearWall);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 25), toLocalZ(C + 2)]),
      size: Object.freeze([+(14.4 * VS).toFixed(4), +(23.2 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 7. STEEP EMERALD-COPPER PITCHED ROOF, GABLE WINDOWS & FINIALS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 42
  const halfX = Math.floor((B - A) / 2); // 74
  for (let dy = 0; dy <= roofH; dy += 1) {
    const halfSpan = Math.max(3, halfX + 6 - Math.round((dy / roofH) * (halfX + 3)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 2;
    const col = isRidge ? brassGold : (dy % 6 === 0 ? emeraldDark : (dy % 9 === 0 ? copperPatina : emeraldRoof));
    // East & West roof slopes (solid 3-voxel shell)
    g.box(MID - halfSpan, gy, C - 5, MID - halfSpan + 3, gy, D + 5, col, 'metal');
    g.box(MID + halfSpan - 3, gy, C - 5, MID + halfSpan, gy, D + 5, col, 'metal');
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 5, MID + halfSpan, gy, D + 5, col, 'metal');
    }
    // Front & Rear masonry/plaster gable triangles + dark oak verge boards
    const gableW = Math.max(0, halfSpan - 5);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 3, MID + gableW, gy, D, plasterGable);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 3, plasterGable);
      g.box(MID - gableW - 2, gy, D, MID - gableW, gy, D + 2, oakDark);
      g.box(MID + gableW, gy, D, MID + gableW + 2, gy, D + 2, oakDark);
      g.box(MID - gableW - 2, gy, C - 2, MID - gableW, gy, C, oakDark);
      g.box(MID + gableW, gy, C - 2, MID + gableW + 2, gy, C, oakDark);
    }
  }
  // Gilded alchemy ridge finials
  for (const fz of [C + 13, MID_Z, D - 13]) {
    g.box(MID - 2, RIDGE_Y + 2, fz - 2, MID + 2, RIDGE_Y + 11, fz + 2, brassGold, 'metal');
  }

  // Front & Rear Gable Attic Arched Windows (2 panes)
  carveArchWindowZ(g, MID, PLATE + 10, D, 6, 18, ivoryTrim, oakDark, 1, frontWall);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + 18), toLocalZ(D - 2)]),
    size: Object.freeze([+(12 * VS).toFixed(4), +(15.2 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x9fd8c8,
    opacity: 0.38,
  }));
  carveArchWindowZ(g, MID, PLATE + 10, C, 6, 18, ivoryTrim, oakDark, -1, rearWall);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + 18), toLocalZ(C + 2)]),
    size: Object.freeze([+(12 * VS).toFixed(4), +(15.2 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
    tint: 0x9fd8c8,
    opacity: 0.38,
  }));

  // Re-clear West hollow chimney flue cleanly through roof slope
  g.box(A - 10, PLATE + 14, CHIM_Z - 8, A, CHIM_TOP - 3, CHIM_Z + 8, brickRed);
  g.box(A - 11, CHIM_TOP - 3, CHIM_Z - 10, A + 2, CHIM_TOP, CHIM_Z + 10, ivoryTrim);
  g.clearBox(A - 8, 10, CHIM_Z - 3, A - 3, CHIM_TOP + 3, CHIM_Z + 3);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `COWL_KEY`)
  // =========================================================================
  // Submesh 1: `apothecary_retort_sign` (braced iron bracket + swinging gilded emerald-retort sign)
  g.box(SIGN_X - 1, SIGN_Y + 5, D, SIGN_X + 1, SIGN_Y + 7, SIGN_Z + 5, ironDark, 'metal');
  g.box(SIGN_X - 1, SIGN_Y + 1, D, SIGN_X + 1, SIGN_Y + 5, D + 3, ironDark, 'metal');
  // Movable gilded emerald-retort signboard (`SIGN_KEY`)
  g.box(SIGN_X - 1, SIGN_Y - 2, SIGN_Z - 3, SIGN_X + 1, SIGN_Y + 5, SIGN_Z - 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 2, SIGN_Z + 2, SIGN_X + 1, SIGN_Y + 5, SIGN_Z + 3, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 6, SIGN_Z - 5, SIGN_X + 1, SIGN_Y, SIGN_Z + 5, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 5, SIGN_Z - 3, SIGN_X + 1, SIGN_Y - 1, SIGN_Z + 2, emeraldGlassCol, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 3, SIGN_Z + 2, SIGN_X + 1, SIGN_Y - 1, SIGN_Z + 5, copperPipe, SIGN_KEY);

  // Submesh 2: `apothecary_flue_cowl` (rotating copper alchemy exhaust wind-cowl atop West chimney)
  g.box(CHIM_X - 2, CHIM_TOP, CHIM_Z - 2, CHIM_X + 2, CHIM_TOP + 3, CHIM_Z + 2, ironDark, COWL_KEY);
  g.box(CHIM_X - 5, CHIM_TOP + 3, CHIM_Z - 5, CHIM_X + 5, CHIM_TOP + 7, CHIM_Z + 5, copperPipe, COWL_KEY);
  g.box(CHIM_X - 3, CHIM_TOP + 8, CHIM_Z - 3, CHIM_X + 3, CHIM_TOP + 10, CHIM_Z + 3, brassGold, COWL_KEY);
  g.box(CHIM_X - 10, CHIM_TOP + 6, CHIM_Z - 1, CHIM_X - 5, CHIM_TOP + 8, CHIM_Z + 1, brassGold, COWL_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED BANNERS (`flag_normal` & `pin_contact`)
  // =========================================================================
  // Front (+Z = D + 6) iron crossbars & dual brackets at piers gx = 83, 129
  for (const bx of [83, 129]) {
    g.box(bx - 6, PLATE - 6, D + 6, bx + 6, PLATE - 5, D + 7, ironDark, 'metal');
    g.box(bx - 5, PLATE - 6, D, bx - 4, PLATE - 5, D + 6, ironDark, 'metal');
    g.box(bx + 4, PLATE - 6, D, bx + 5, PLATE - 5, D + 6, ironDark, 'metal');
  }
  // East (+X = B + 6) iron crossbars & dual brackets at piers gz = 78, 114
  for (const bz of [78, 114]) {
    g.box(B + 6, PLATE - 6, bz - 6, B + 7, PLATE - 5, bz + 6, ironDark, 'metal');
    g.box(B, PLATE - 6, bz - 5, B + 6, PLATE - 5, bz - 4, ironDark, 'metal');
    g.box(B, PLATE - 6, bz + 4, B + 6, PLATE - 5, bz + 5, ironDark, 'metal');
  }
  // West (-X = A - 6) iron crossbars & dual brackets at piers gz = 78, 114
  for (const bz of [78, 114]) {
    g.box(A - 7, PLATE - 6, bz - 6, A - 6, PLATE - 5, bz + 6, ironDark, 'metal');
    g.box(A - 6, PLATE - 6, bz - 5, A, PLATE - 5, bz - 4, ironDark, 'metal');
    g.box(A - 6, PLATE - 6, bz + 4, A, PLATE - 5, bz + 5, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    // Front (+Z) banners: rotation [0, 0, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(83), toLocalY(PLATE - 6), toLocalZ(D + 6)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c7864,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(129), toLocalY(PLATE - 6), toLocalZ(D + 6)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.1,
    }),
    // East (+X) side banners: signed rotation [0, +1.5708, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(B + 6), toLocalY(PLATE - 6), toLocalZ(78)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x2c7864,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 6), toLocalY(PLATE - 6), toLocalZ(114)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.7,
    }),
    // West (-X) side banners: signed rotation [0, -1.5708, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(A - 6), toLocalY(PLATE - 6), toLocalZ(78)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 6), toLocalY(PLATE - 6), toLocalZ(114)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x2c7864,
      pin: 'top',
      amplitude: 0.08,
      phase: 4.2,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGN_KEY || buf.materialKey === COWL_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.75]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,11.5,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.45,"hz":3.55,"floorY":0,"ceiling":9.775}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
