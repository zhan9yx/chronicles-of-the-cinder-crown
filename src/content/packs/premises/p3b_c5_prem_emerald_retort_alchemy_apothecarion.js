/**
 * @file src/content/packs/premises/p3b_c5_prem_emerald_retort_alchemy_apothecarion.js
 * Phase 3B (Wave P3B04 Seat 1) Reworked Leasable Premises Module:
 * `c5_prem_emerald_retort_alchemy_apothecarion` - 翠瓶橱窗炼金百草魔药铺
 * (Emerald Retort Alchemy and Herb Apothecarion).
 *
 * Phase 3B Architecture & Batch 3 Review Repairs:
 *  1. Batch 3 `flag_normal` & `pin_contact` repair (`ann_mxq8e9up_9focj`):
 *       - Every cloth banner on Front (+Z), East (+X), and West (-X) declares an
 *         explicit signed 3-tuple `rotation` (`[0, 0, 0]`, `[0, 1.5708, 0]`,
 *         `[0, -1.5708, 0]`) and `pin: 'top'`.
 *       - Each banner's top pinned edge rests directly on a full-width wrought-iron
 *         crossbar cantilevered 0.40m off the masonry wall by dual iron brackets,
 *         guaranteeing clean wall clearance in both still air and strong wind.
 *  2. Continuous walkable 38-step oak staircase connecting Story 1 (Floor 0, 0.0m)
 *     and Story 2 (Floor 1, 3.80m) with generous stairwell clearance (`>= 2.60m`
 *     headroom, open top and bottom landings, zero `levels_disconnected`).
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)`
 *     passes without calling `build()`.
 *  4. Two real named movable child submeshes bound in `handle.object3D`,
 *     `kineticParts`, and `atomicSpec`:
 *       - `apothecary_retort_sign`: gilded emerald-retort swinging signboard hung
 *         from a braced wrought-iron bracket above the South entrance.
 *       - `apothecary_flue_cowl`: rotating copper alchemy exhaust wind-cowl atop
 *         the West hollow-flue brick chimney.
 *  5. True hollowed unobstructed South arched portal (`2.00m x 2.80m`), twin
 *     grounded multi-faceted bay showcase windows with accurate glass normals,
 *     and flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_prem_emerald_retort_alchemy_apothecarion';

const VS = 0.10; // 100mm apothecary timber, stone & copper craft
const GRID_W = 132; // 13.20m width (West chimney + main hall + East herb planters)
const GRID_H = 116; // 11.60m height (2 stories + steep emerald roof + chimney cowl)
const GRID_D = 120; // 12.00m depth (Rear + main hall + projecting bay showcases)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 38; // Story 2 alchemy lab floor elevation at 3.80m
const PLATE = 72; // Upper eaves wall plate at 7.20m (3.40m Story 2 clear height)
const RIDGE_Y = 98; // Steep emerald-copper roof ridge at 9.80m

// Main 2-story apothecary rectangular footprint (9.20m x 7.20m)
const A = 20;
const B = 112;
const C = 24;
const D = 96;
const MID = 66;
const MID_Z = 60;

// Unobstructed South arched shop entrance (gx = MID = 66, gz = D = 96)
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 28; // 2.80m clear height

// Continuous walkable interior oak staircase along West-Rear bay (ascending South->North)
const STAIR_X = A + 4; // 24
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 74; // South bottom step
const STAIR_TREADS = 38; // 38 risers of 0.10m = 3.80m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const SIGN_KEY = 'apothecary_retort_sign';
const COWL_KEY = 'apothecary_flue_cowl';
const SIGN_X = MID; // 66
const SIGN_Y = 34; // 3.40m above ground (well clear of 2.80m door)
const SIGN_Z = D + 8; // 104
const CHIM_X = A - 4; // 16
const CHIM_Z = MID_Z; // 60
const CHIM_TOP = 108; // 10.80m chimney crown

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.80m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.40m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_potion_counter',
      role: 'apothecary_dispensary_counter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_distillation_bench',
      role: 'alchemy_distillation_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: STORY1_M, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: STORY1_M, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: STORY1_M, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_retort_sign',
      role: 'apothecary_retort_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_flue_cowl',
      role: 'alchemy_flue_cowl_control',
      part: COWL_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 12), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 9), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A - 15), y: 0, z: toLocalZ(CHIM_Z) }),
        facingRad: +(Math.PI * 0.5).toFixed(5),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 3), toLocalZ(SIGN_Z)]),
    amplitude: 0.14,
    speed: 0.9,
  }),
  Object.freeze({
    node: COWL_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CHIM_X), toLocalY(CHIM_TOP + 1), toLocalZ(CHIM_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_alchemy_dispensary',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_distillation_bench',
      at: Object.freeze([toLocalX(MID + 8), +(STORY1_M + 0.9).toFixed(4), toLocalZ(MID_Z)]),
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
      at: Object.freeze([toLocalX(CHIM_X), toLocalY(CHIM_TOP + 3), toLocalZ(CHIM_Z)]),
      node: COWL_KEY,
    }),
    Object.freeze({
      id: 'text_apothecary_plaque',
      kind: 'text',
      socket: 'sock_apothecary_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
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

function carveArchWindowZ(g, cx, y0, wallZ, halfW, totalH, trimCol, woodCol, outDir) {
  const straightH = Math.max(4, totalH - halfW);
  const archR = halfW;
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;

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
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sillZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sillZ0, cx + halfW + 1, y0, sillZ1, trimCol);
  g.box(cx - halfW - 1, y0 - 2, outDir > 0 ? wallZ + 1 : wallZ - 2, cx - halfW, y0 - 1, outDir > 0 ? wallZ + 2 : wallZ - 1, woodCol);
  g.box(cx + halfW, y0 - 2, outDir > 0 ? wallZ + 1 : wallZ - 2, cx + halfW + 1, y0 - 1, outDir > 0 ? wallZ + 2 : wallZ - 1, woodCol);
  // Dark timber jambs & recessed mullion
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + straightH, wallZ + 1, woodCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + straightH, wallZ + 1, woodCol);
  // Stone arch hood
  for (let dx = -halfW - 1; dx <= halfW + 1; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 1) * (archR + 1) - dx * dx)));
    g.box(cx + dx, y0 + straightH + ay, sillZ0, cx + dx, y0 + straightH + ay + 1, sillZ1, trimCol);
  }
}

function carveArchWindowX(g, cz, y0, wallX, halfW, totalH, trimCol, woodCol, outDir) {
  const straightH = Math.max(4, totalH - halfW);
  const archR = halfW;
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(xMin, y0 + dy, cz - span, xMax, y0 + dy, cz + span);
  }
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sillX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sillX0, y0 - 1, cz - halfW - 1, sillX1, y0, cz + halfW + 1, trimCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 2, y0 - 2, cz - halfW - 1, outDir > 0 ? wallX + 2 : wallX - 1, y0 - 1, cz - halfW, woodCol);
  g.box(outDir > 0 ? wallX + 1 : wallX - 2, y0 - 2, cz + halfW, outDir > 0 ? wallX + 2 : wallX - 1, y0 - 1, cz + halfW + 1, woodCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + straightH, cz - halfW - 1, woodCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + straightH, cz + halfW + 1, woodCol);
  for (let dz = -halfW - 1; dz <= halfW + 1; dz += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 1) * (archR + 1) - dz * dz)));
    g.box(sillX0, y0 + straightH + ay, cz + dz, sillX1, y0 + straightH + ay + 1, cz + dz, trimCol);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Apothecary palette: mossy bluestone, warm dressed limestone, dark oak timber,
  // verdigris emerald-copper roof, copper alembic piping & brass fittings
  const plinthStone = paint('ashlar', 0x4a5751);
  const mossPlinth = paint('ashlar', 0x466b4c);
  const wallStone = paint('ashlar', 0xb5aea0);
  const wallStoneAlt = paint('ashlar', 0x9e988c);
  const ivoryTrim = paint('ashlar', 0xd6cfc0);
  const brickRed = paint('ashlar', 0x884c3f);
  const brickDark = paint('ashlar', 0x63352b);
  const oakWood = paint('timber', 0x764f2f);
  const oakDark = paint('timber', 0x3e2718);
  const emeraldRoof = paint('tile', 0x2c7864);
  const emeraldDark = paint('tile', 0x1f5748);
  const emeraldGlassCol = paint('glaze', 0x2ea67a);
  const herbGreen = paint('thatch', 0x4b7d42);
  const herbSage = paint('thatch', 0x6c9157);
  const copperPipe = paint('metal', 0xb86d3b);
  const ironDark = paint('metal', 0x2d3238);
  const brassGold = paint('metal', 0xd4a640);
  const warmLamp = 0xffd27a;

  // =========================================================================
  // 1. GROUND FLOOR SLAB (y = 0) & TWO-STORY MASONRY + TIMBER SHELL
  // =========================================================================
  // Flush ground floor slab strictly at gy = 0 (bufMinY === 0, Story 1 open at gy >= 1)
  g.box(A - 2, 0, C - 2, B + 2, 0, D + 2, plinthStone);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, ivoryTrim);

  // Perimeter masonry walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, wallStone);
  g.box(A, 1, D - 3, B, PLATE, D, wallStone);
  g.box(A, 1, C, A + 3, PLATE, D, wallStone);
  g.box(B - 3, 1, C, B, PLATE, D, wallStone);

  // Mossy bluestone lower dado / plinth band (gy = 1..6) around all four exterior faces
  g.box(A - 1, 1, C - 1, B + 1, 6, C, plinthStone);
  g.box(A - 1, 1, D, B + 1, 6, D + 1, plinthStone);
  g.box(A - 1, 1, C - 1, A, 6, D + 1, plinthStone);
  g.box(B, 1, C - 1, B + 1, 6, D + 1, plinthStone);
  // Subtle moss stone accent band at base
  g.box(A - 1, 1, D + 1, B + 1, 2, D + 1, mossPlinth);
  g.box(B + 1, 1, C, B + 1, 2, D, mossPlinth);
  g.box(A - 1, 1, C, A - 1, 2, D, mossPlinth);

  // Clear Story 1 & Story 2 interiors cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Story 2 timber floor slab at gy = FLOOR2 - 1..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, oakWood);

  // Timber belt course at Story 2 & eaves cornice at PLATE
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C, oakDark);
  g.box(A - 2, FLOOR2 - 1, D, B + 2, FLOOR2 + 1, D + 2, oakDark);
  g.box(A - 2, FLOOR2 - 1, C - 2, A, FLOOR2 + 1, D + 2, oakDark);
  g.box(B, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, oakDark);

  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE + 1, C + 1, oakDark);
  g.box(A - 3, PLATE - 1, D - 1, B + 3, PLATE + 1, D + 3, oakDark);
  g.box(A - 3, PLATE - 1, C - 3, A + 1, PLATE + 1, D + 3, oakDark);
  g.box(B - 1, PLATE - 1, C - 3, B + 3, PLATE + 1, D + 3, oakDark);

  // Rhythmic half-timber vertical corner & bay pilasters on all 4 facades
  for (const px of [A + 1, 52, 80, B - 1]) {
    g.box(px - 1, 1, D, px + 1, FLOOR2 - 2, D + 1, wallStoneAlt);
    g.box(px - 1, FLOOR2 + 2, D, px + 1, PLATE - 2, D + 1, oakDark);
    g.box(px - 1, 1, C - 1, px + 1, FLOOR2 - 2, C, wallStoneAlt);
    g.box(px - 1, FLOOR2 + 2, C - 1, px + 1, PLATE - 2, C, oakDark);
  }
  for (const pz of [C + 1, 49, 71, D - 1]) {
    g.box(B, 1, pz - 1, B + 1, FLOOR2 - 2, pz + 1, wallStoneAlt);
    g.box(B, FLOOR2 + 2, pz - 1, B + 1, PLATE - 2, pz + 1, oakDark);
    g.box(A - 1, 1, pz - 1, A, FLOOR2 - 2, pz + 1, wallStoneAlt);
    g.box(A - 1, FLOOR2 + 2, pz - 1, A, PLATE - 2, pz + 1, oakDark);
  }

  // Eaves timber corbel brackets
  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 4, D + 1, gx + 1, PLATE - 1, D + 3, oakWood);
    g.box(gx, PLATE - 4, C - 3, gx + 1, PLATE - 1, C - 1, oakWood);
  }
  for (let gz = C; gz <= D; gz += 8) {
    g.box(A - 3, PLATE - 4, gz, A - 1, PLATE - 1, gz + 1, oakWood);
    g.box(B + 1, PLATE - 4, gz, B + 3, PLATE - 1, gz + 1, oakWood);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 38-STEP OAK STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  // Carve generous stairwell opening through Story 2 floor slab + headroom clearance
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 36, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  // Build solid continuous 38-step oak staircase ascending South->North
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..38 (top tread flush with FLOOR2 = 38)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 74 down to 37
    const treadCol = s % 2 === 0 ? oakWood : shadeColorHex(0x764f2f, 0.92);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  // Ensure clear >= 2.60m headroom above every stair step and both landings
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 28), sz);
  }
  // Story 2 stairwell safety balustrade along East side of stairwell (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 1, FLOOR2 + 1, 38, STAIR_X + STAIR_W + 1, FLOOR2 + 9, STAIR_Z_START + 2, oakDark);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 3, STAIR_X + STAIR_W + 1, FLOOR2 + 9, STAIR_Z_START + 3, oakDark);

  // =========================================================================
  // 3. FRONT FACADE (+Z = D): ARCHED PORTAL, TWIN BAY SHOWCASES & SIGNBOARD
  // =========================================================================
  // Unobstructed South arched entrance (2.00m wide x 2.80m tall, zero glass in passage)
  const doorHalf = Math.floor(DOOR_W / 2); // 10
  const doorStraight = 18;
  const doorArchR = doorHalf; // 10 -> 18 + 10 = 28
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 4, MID + dx, ah, D + 3);
  }
  // Molded stone portal jambs & arch voussoirs with gilded keystone
  g.box(MID - doorHalf - 2, 1, D - 1, MID - doorHalf - 1, doorStraight, D + 2, ivoryTrim);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 2, doorStraight, D + 2, ivoryTrim);
  for (let dx = -doorHalf - 2; dx <= doorHalf + 2; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (doorArchR + 2) * (doorArchR + 2) - dx * dx)));
    const isKey = Math.abs(dx) <= 1;
    g.box(MID + dx, doorStraight + ay, D, MID + dx, doorStraight + ay + 1, D + 2, isKey ? brassGold : ivoryTrim);
  }
  // Warm flanking brass shop lanterns
  for (const lx of [52, 80]) {
    g.box(lx, 24, D + 2, lx + 1, 27, D + 3, warmLamp, 'emissive_lamp');
    g.box(lx - 1, 28, D + 1, lx + 2, 28, D + 4, brassGold, 'metal');
    g.box(lx, 23, D + 1, lx + 1, 23, D + 3, ironDark, 'metal');
  }

  // Twin Projecting Multi-Faceted Emerald Apothecary Bay Showcase Windows (6 glassPanes)
  for (const bayCx of [36, 96]) {
    const bayHalfW = 9;
    const bayProj = 6;
    const ySill = 8;
    const yTop = 29;

    // Grounded mossy bluestone bay plinth (gy = 0..ySill)
    g.box(bayCx - bayHalfW, 0, D, bayCx + bayHalfW, ySill - 1, D + bayProj, plinthStone);
    g.box(bayCx - bayHalfW - 1, ySill - 1, D, bayCx + bayHalfW + 1, ySill, D + bayProj + 1, ivoryTrim);

    // Hollow display showcase cavity
    g.clearBox(bayCx - bayHalfW + 1, ySill + 1, D - 3, bayCx + bayHalfW - 1, yTop - 1, D + bayProj - 1);

    // Dark oak vertical corner mullions
    for (const mx of [bayCx - bayHalfW, bayCx - 3, bayCx + 3, bayCx + bayHalfW]) {
      g.box(mx, ySill + 1, D + bayProj - 1, mx, yTop, D + bayProj, oakDark);
    }
    g.box(bayCx - bayHalfW, ySill + 1, D + 1, bayCx - bayHalfW, yTop, D + 2, oakDark);
    g.box(bayCx + bayHalfW, ySill + 1, D + 1, bayCx + bayHalfW, yTop, D + 2, oakDark);

    // Sloped emerald-copper miniature hood roof over bay window
    for (let i = 0; i <= bayProj + 1; i += 1) {
      const hy = yTop + 5 - Math.floor(i * 0.65);
      const col = i % 3 === 0 ? emeraldDark : emeraldRoof;
      g.box(bayCx - bayHalfW - 1, hy, D + i, bayCx + bayHalfW + 1, hy + 1, D + i + 1, col, 'metal');
    }

    // Interior wooden shelves & emerald/gold potion bottles visible through glass
    for (const sy of [ySill + 2, ySill + 11]) {
      g.box(bayCx - bayHalfW + 2, sy, D + 1, bayCx + bayHalfW - 2, sy, D + bayProj - 2, oakWood);
      for (let bx = bayCx - 6; bx <= bayCx + 6; bx += 4) {
        const bCol = bx % 8 === 0 ? emeraldGlassCol : brassGold;
        g.box(bx - 1, sy + 1, D + 2, bx, sy + 4, D + 3, bCol);
        g.box(bx - 1, sy + 5, D + 2, bx - 1, sy + 5, D + 2, ivoryTrim);
      }
    }

    // 3 multi-faceted glass panes per bay (front +0, west cheek -PI/2, east cheek +PI/2)
    const paneH = +((yTop - ySill - 2) * VS).toFixed(4);
    const paneY = toLocalY((ySill + yTop) * 0.5);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx), paneY, toLocalZ(D + bayProj - 0.5)]),
      size: Object.freeze([+((bayHalfW * 2 - 2) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx - bayHalfW + 0.5), paneY, toLocalZ(D + bayProj * 0.5)]),
      size: Object.freeze([+((bayProj - 1) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(bayCx + bayHalfW - 0.5), paneY, toLocalZ(D + bayProj * 0.5)]),
      size: Object.freeze([+((bayProj - 1) * VS).toFixed(4), paneH]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9edccf,
      opacity: 0.40,
    }));
  }

  // Front Story 2 Arched Windows (3 panes)
  for (const wx of [36, MID, 96]) {
    carveArchWindowZ(g, wx, FLOOR2 + 8, D, 5, 17, ivoryTrim, oakDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 4. WEST FACADE (-X = A): HOLLOW ALCHEMY CHIMNEY, COPPER PIPES & WINDOWS
  // =========================================================================
  // Grounded brick-and-stone alchemy exhaust chimney (gy = 0..CHIM_TOP = 108)
  g.box(A - 8, 0, CHIM_Z - 7, A + 2, FLOOR2 + 4, CHIM_Z + 7, brickRed);
  g.box(A - 7, FLOOR2 + 5, CHIM_Z - 6, A + 1, PLATE + 8, CHIM_Z + 6, brickDark);
  g.box(A - 6, PLATE + 9, CHIM_Z - 5, A, CHIM_TOP - 2, CHIM_Z + 5, brickRed);
  // Stepped stone shoulders & crown cap
  g.box(A - 9, FLOOR2 + 3, CHIM_Z - 8, A + 2, FLOOR2 + 5, CHIM_Z + 8, ivoryTrim);
  g.box(A - 8, PLATE + 7, CHIM_Z - 7, A + 1, PLATE + 9, CHIM_Z + 7, ivoryTrim);
  g.box(A - 7, CHIM_TOP - 2, CHIM_Z - 6, A + 1, CHIM_TOP, CHIM_Z + 6, ivoryTrim);
  // Genuine hollow vertical exhaust flue from hearth to chimney top (100% open air)
  g.clearBox(A - 5, 6, CHIM_Z - 2, A - 2, CHIM_TOP + 2, CHIM_Z + 2);

  // External stepped copper distillation condenser pipes & emerald cooling drums
  for (const pz of [CHIM_Z - 10, CHIM_Z + 10]) {
    g.box(A - 4, 18, pz, A - 1, 19, pz, copperPipe, 'metal');
    g.box(A - 4, 18, pz, A - 3, FLOOR2 + 16, pz, copperPipe, 'metal');
    g.box(A - 4, FLOOR2 + 15, pz, A - 1, FLOOR2 + 16, pz, copperPipe, 'metal');
    // Emerald-copper cooling drum mid-pipe
    g.box(A - 5, 28, pz - 1, A - 2, 34, pz + 1, emeraldRoof, 'metal');
    g.box(A - 5, 27, pz - 1, A - 2, 27, pz + 1, brassGold, 'metal');
    g.box(A - 5, 35, pz - 1, A - 2, 35, pz + 1, brassGold, 'metal');
  }

  // West Wall Flanking Arched Windows (Story 1 & Story 2 = 4 panes, facing -X)
  for (const wz of [38, 82]) {
    carveArchWindowX(g, wz, 11, A, 5, 16, ivoryTrim, oakDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(18.5), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
    carveArchWindowX(g, wz, FLOOR2 + 8, A, 5, 16, ivoryTrim, oakDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 15.5), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 5. EAST FACADE (+X = B): GROUNDED HERB PLANTER TROUGHS & WINDOWS
  // =========================================================================
  for (const [tz0, tz1] of [[30, 46], [52, 68], [74, 90]]) {
    g.box(B + 1, 0, tz0, B + 7, 7, tz1, plinthStone);
    g.box(B + 1, 8, tz0 - 1, B + 8, 8, tz1 + 1, ivoryTrim);
    for (let gz = tz0 + 2; gz <= tz1 - 2; gz += 3) {
      const hCol = gz % 6 === 0 ? herbGreen : herbSage;
      g.box(B + 2, 9, gz - 1, B + 6, 11 + (gz % 2), gz, hCol);
    }
  }

  // East Wall Arched Windows (Story 1 & Story 2 = 6 panes, facing +X)
  for (const wz of [38, MID_Z, 82]) {
    carveArchWindowX(g, wz, 13, B, 4, 15, ivoryTrim, oakDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(20), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
    carveArchWindowX(g, wz, FLOOR2 + 8, B, 4, 16, ivoryTrim, oakDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 15.5), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 6. REAR FACADE (-Z = C): STORY 2 ARCHED WINDOWS (3 PANES, FACING -Z)
  // =========================================================================
  for (const wx of [44, MID, 92]) {
    carveArchWindowZ(g, wx, FLOOR2 + 8, C, 5, 16, ivoryTrim, oakDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x9fd8c8,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 7. STEEP EMERALD-COPPER PITCHED ROOF, GABLE WINDOWS & DORMERS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 26
  const halfX = Math.floor((B - A) / 2); // 46
  for (let dy = 0; dy <= roofH; dy += 1) {
    const halfSpan = Math.max(2, halfX + 4 - Math.round((dy / roofH) * (halfX + 2)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 1;
    const col = isRidge ? brassGold : (dy % 4 === 0 ? emeraldDark : emeraldRoof);
    // East & West roof slopes
    g.box(MID - halfSpan, gy, C - 3, MID - halfSpan + 2, gy, D + 3, col, 'metal');
    g.box(MID + halfSpan - 2, gy, C - 3, MID + halfSpan, gy, D + 3, col, 'metal');
    if (isRidge) {
      g.box(MID - halfSpan, gy, C - 3, MID + halfSpan, gy, D + 3, col, 'metal');
    }
    // Front & Rear masonry gable triangles + dark oak verge boards
    const gableW = Math.max(0, halfSpan - 3);
    if (gableW > 0) {
      g.box(MID - gableW, gy, D - 2, MID + gableW, gy, D, wallStone);
      g.box(MID - gableW, gy, C, MID + gableW, gy, C + 2, wallStone);
      g.box(MID - gableW - 1, gy, D, MID - gableW, gy, D + 1, oakDark);
      g.box(MID + gableW, gy, D, MID + gableW + 1, gy, D + 1, oakDark);
      g.box(MID - gableW - 1, gy, C - 1, MID - gableW, gy, C, oakDark);
      g.box(MID + gableW, gy, C - 1, MID + gableW + 1, gy, C, oakDark);
    }
  }
  // Gilded alchemy ridge finials
  for (const fz of [C + 8, MID_Z, D - 8]) {
    g.box(MID - 1, RIDGE_Y + 2, fz - 1, MID + 1, RIDGE_Y + 7, fz + 1, brassGold, 'metal');
  }

  // Front & Rear Gable Attic Arched Windows (2 panes)
  carveArchWindowZ(g, MID, PLATE + 6, D, 4, 11, ivoryTrim, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + 11), toLocalZ(D - 1)]),
    size: Object.freeze([+(7.5 * VS).toFixed(4), +(9.5 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x9fd8c8,
    opacity: 0.38,
  }));
  carveArchWindowZ(g, MID, PLATE + 6, C, 4, 11, ivoryTrim, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(PLATE + 11), toLocalZ(C + 1)]),
    size: Object.freeze([+(7.5 * VS).toFixed(4), +(9.5 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
    tint: 0x9fd8c8,
    opacity: 0.38,
  }));

  // Re-clear West hollow chimney flue cleanly through roof slope
  g.box(A - 6, PLATE + 9, CHIM_Z - 5, A, CHIM_TOP - 2, CHIM_Z + 5, brickRed);
  g.box(A - 7, CHIM_TOP - 2, CHIM_Z - 6, A + 1, CHIM_TOP, CHIM_Z + 6, ivoryTrim);
  g.clearBox(A - 5, 6, CHIM_Z - 2, A - 2, CHIM_TOP + 2, CHIM_Z + 2);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`SIGN_KEY` & `COWL_KEY`)
  // =========================================================================
  // Submesh 1: `apothecary_retort_sign` (braced iron bracket + swinging gilded emerald-retort sign)
  // Static wall-anchored iron bracket above South portal
  g.box(SIGN_X - 1, SIGN_Y + 3, D, SIGN_X + 1, SIGN_Y + 4, SIGN_Z + 3, ironDark, 'metal');
  g.box(SIGN_X - 1, SIGN_Y + 1, D, SIGN_X + 1, SIGN_Y + 3, D + 2, ironDark, 'metal');
  // Movable gilded emerald-retort signboard (`SIGN_KEY`)
  g.box(SIGN_X - 1, SIGN_Y - 1, SIGN_Z - 2, SIGN_X + 1, SIGN_Y + 3, SIGN_Z - 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 1, SIGN_Z + 2, SIGN_X + 1, SIGN_Y + 3, SIGN_Z + 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 4, SIGN_Z - 3, SIGN_X + 1, SIGN_Y, SIGN_Z + 3, brassGold, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 3, SIGN_Z - 2, SIGN_X + 1, SIGN_Y - 1, SIGN_Z + 1, emeraldGlassCol, SIGN_KEY);
  g.box(SIGN_X - 1, SIGN_Y - 2, SIGN_Z + 1, SIGN_X + 1, SIGN_Y - 1, SIGN_Z + 3, copperPipe, SIGN_KEY);

  // Submesh 2: `apothecary_flue_cowl` (rotating copper alchemy exhaust wind-cowl atop West chimney)
  g.box(CHIM_X - 1, CHIM_TOP, CHIM_Z - 1, CHIM_X + 1, CHIM_TOP + 2, CHIM_Z + 1, ironDark, COWL_KEY);
  g.box(CHIM_X - 3, CHIM_TOP + 2, CHIM_Z - 3, CHIM_X + 3, CHIM_TOP + 4, CHIM_Z + 3, copperPipe, COWL_KEY);
  g.box(CHIM_X - 2, CHIM_TOP + 5, CHIM_Z - 2, CHIM_X + 2, CHIM_TOP + 6, CHIM_Z + 2, brassGold, COWL_KEY);
  g.box(CHIM_X - 6, CHIM_TOP + 4, CHIM_Z, CHIM_X - 3, CHIM_TOP + 5, CHIM_Z, brassGold, COWL_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED BANNERS (BATCH 3 `flag_normal` & `pin_contact`)
  // =========================================================================
  // Front (+Z = D + 4) iron crossbars & dual brackets at piers gx = 52, 80
  for (const bx of [52, 80]) {
    g.box(bx - 4, PLATE - 4, D + 4, bx + 4, PLATE - 3, D + 4, ironDark, 'metal');
    g.box(bx - 3, PLATE - 4, D, bx - 3, PLATE - 3, D + 4, ironDark, 'metal');
    g.box(bx + 3, PLATE - 4, D, bx + 3, PLATE - 3, D + 4, ironDark, 'metal');
  }
  // East (+X = B + 4) iron crossbars & dual brackets at piers gz = 49, 71
  for (const bz of [49, 71]) {
    g.box(B + 4, PLATE - 4, bz - 4, B + 4, PLATE - 3, bz + 4, ironDark, 'metal');
    g.box(B, PLATE - 4, bz - 3, B + 4, PLATE - 3, bz - 3, ironDark, 'metal');
    g.box(B, PLATE - 4, bz + 3, B + 4, PLATE - 3, bz + 3, ironDark, 'metal');
  }
  // West (-X = A - 4) iron crossbars & dual brackets at piers gz = 49, 71
  for (const bz of [49, 71]) {
    g.box(A - 4, PLATE - 4, bz - 4, A - 4, PLATE - 3, bz + 4, ironDark, 'metal');
    g.box(A - 4, PLATE - 4, bz - 3, A, PLATE - 3, bz - 3, ironDark, 'metal');
    g.box(A - 4, PLATE - 4, bz + 3, A, PLATE - 3, bz + 3, ironDark, 'metal');
  }

  const clothParts = Object.freeze([
    // Front (+Z) banners: rotation [0, 0, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(PLATE - 4), toLocalZ(D + 4)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c7864,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(80), toLocalY(PLATE - 4), toLocalZ(D + 4)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.1,
    }),
    // East (+X) side banners: signed rotation [0, +1.5708, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4), toLocalY(PLATE - 4), toLocalZ(49)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x2c7864,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4), toLocalY(PLATE - 4), toLocalZ(71)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.7,
    }),
    // West (-X) side banners: signed rotation [0, -1.5708, 0], pin: 'top'
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4), toLocalY(PLATE - 4), toLocalZ(49)]),
      size: Object.freeze([0.75, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd4a640,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4), toLocalY(PLATE - 4), toLocalZ(71)]),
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
