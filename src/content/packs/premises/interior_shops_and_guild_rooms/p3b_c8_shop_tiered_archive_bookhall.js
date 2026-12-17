/**
 * Phase 3 (S2_PHASE3) Wave P3B34 Seat 3 - Stepped Archive Bookhall
 * (c8_shop_tiered_archive_bookhall / 阶梯典籍书馆与卷宗藏书楼)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Classical Slate-Granite Plinth & Arched Scroll Portico (0.16m): Grounded
 *    ashlar stone plinth (minY = 0, groundOffsetY = 0), clearBox-excavated South
 *    main arched portico and East side archive doorway (zero glass in passages),
 *    warm oak parquet reading hall, flanking brass portico lanterns, and a
 *    cantilevered wrought-iron swinging feather-quill signboard (named child mesh
 *    bookhall_quill_signboard driven by kineticParts hinge).
 *  - Double-Height Bookhall, Tall Walnut Bookstacks & Reading Hearth: Floor-to-
 *    ceiling dark walnut bookshelves lined with crimson, navy, emerald, and gold
 *    tomes, central oak reading table with brass reading lamps, lending counter,
 *    and West-wall stone reading hearth with glowing embers and continuous hollow
 *    chimney flue rising cleanly past the navy-slate roofline.
 *  - Continuous 1:2 Switchback Walnut Staircase (0.16m -> 3.36m): Wide 0.96m
 *    switchback staircase in the NE stairwell climbing smoothly from Floor 1
 *    (0.16m) via a mid-landing (1.76m) to the Floor 2 wraparound mezzanine
 *    book gallery (3.36m, >= 2.0m headroom throughout).
 *  - Wraparound Mezzanine Gallery, Rare-Tome Lectern & Skylight Monitor (3.36m):
 *    Turned walnut balustrades overlooking the central double-height atrium,
 *    rare-tome lectern, 16-slot scroll archive chest, clearBox-excavated 2F South
 *    balcony doorway, navy-slate roof with bronze-framed clerestory skylight
 *    monitor, warm-gold arched windows (glassPanes), and navy-gold archive banners
 *    (clothParts).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_tiered_archive_bookhall';

const VS = 0.08;
const W = 152;
const H = 148;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 24;
const PLAN_B = 130;
const PLAN_C = 20;
const PLAN_D = 98;
const MID_X = 77;
const MID_Z = 59;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m ground reading & archive hall
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m 2F wraparound mezzanine gallery
const PLATE = 80;           // 6.40m cornice & roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SIGN = 'bookhall_quill_signboard';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯典籍书馆与卷宗藏书楼',
  nameEn: 'Stepped Archive Bookhall',
  districtId: 'interior_shops_and_guild_rooms',
  premisesCategory: 'street_general_shop',
  paletteKey: 'bookhall_walnut_parchment_gold_navy',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(25 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'bookhall_south_scroll_portico',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'bookhall_east_archive_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(82),
      clearWidthM: +(15 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_reading_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'archive_mezzanine_walnut_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(116), y: F1_M, z: toZ(82) }),
      end: Object.freeze({ x: toX(104), y: F2_M, z: toZ(82) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tiered_archive_hall',
      name: '一层典籍阅览与借阅柜台大厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_mezzanine_scroll_gallery',
      name: '二层环形藏书夹层与珍本阁',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: PLATE_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_archive_balcony',
      name: '二层南向观书石栏阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(56), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(98), y: PLATE_M, z: toZ(106) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_reading_long_table', role: 'reading_table', floor: 0, x: toX(72), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'lending_reception_counter', role: 'counter', floor: 0, x: toX(96), y: F1_M, z: toZ(86) }),
    Object.freeze({ id: 'mezzanine_rare_codex_lectern', role: 'lectern', floor: 1, x: toX(42), y: F2_M, z: toZ(58) }),
    Object.freeze({ id: 'mezzanine_scroll_vault', role: 'storage', floor: 1, x: toX(42), y: F2_M, z: toZ(82) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(99), toY(36), toZ(104)]),
    amplitude: 0.15,
    speed: 1.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'bookhall_south_portico_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 8) }) }),
    }),
    Object.freeze({
      id: 'bookhall_east_side_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B + 6), y: F1_M, z: toZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: F1_M, z: toZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 8), y: F1_M, z: toZ(82) }) }),
    }),
    Object.freeze({
      id: 'bookhall_quill_signboard_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: F1_M, z: toZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: toY(30), z: toZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: F1_M, z: toZ(112) }) }),
    }),
    Object.freeze({
      id: 'bookhall_lending_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(88), y: F1_M, z: toZ(86) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(94), y: F1_M, z: toZ(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(86), y: F1_M, z: toZ(86) }) }),
    }),
    Object.freeze({
      id: 'bookhall_rare_codex_lectern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(48), y: F2_M, z: toZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: F2_M, z: toZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: F2_M, z: toZ(58) }) }),
    }),
    Object.freeze({
      id: 'bookhall_scroll_archive_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: F2_M, z: toZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F2_M, z: toZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(52), y: F2_M, z: toZ(82) }) }),
    }),
    Object.freeze({
      id: 'bookhall_reading_lamps_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: F1_M, z: toZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: toY(16), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: F1_M, z: toZ(72) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bookhall_south_portico_door',
      kind: 'door',
      socket: 'bookhall_south_portico_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'bookhall_east_side_door',
      kind: 'door',
      socket: 'bookhall_east_side_door_socket',
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(82)]),
    }),
    Object.freeze({
      id: 'bookhall_quill_signboard',
      kind: 'control',
      socket: 'bookhall_quill_signboard_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(99), toY(30), toZ(104)]),
    }),
    Object.freeze({
      id: 'bookhall_lending_counter',
      kind: 'counter',
      socket: 'bookhall_lending_counter_socket',
      at: Object.freeze([toX(94), F1_M, toZ(86)]),
    }),
    Object.freeze({
      id: 'bookhall_rare_codex_lectern',
      kind: 'text',
      socket: 'bookhall_rare_codex_lectern_socket',
      at: Object.freeze([toX(42), F2_M, toZ(58)]),
    }),
    Object.freeze({
      id: 'bookhall_scroll_archive_vault',
      kind: 'storage',
      socket: 'bookhall_scroll_archive_vault_socket',
      accepts: Object.freeze(['book', 'scroll', 'document', 'parchment']),
      slots: 16,
      at: Object.freeze([toX(44), F2_M, toZ(82)]),
    }),
    Object.freeze({
      id: 'bookhall_reading_lamps',
      kind: 'light',
      socket: 'bookhall_reading_lamps_socket',
      at: Object.freeze([toX(72), toY(16), toZ(MID_Z)]),
    }),
  ]),
});

// Classical Archive Bookhall Palette (slate ashlar, parchment plaster, deep walnut, royal navy, warm brass gold)
const PAL = Object.freeze({
  foundDark: 0x3a3c47,
  foundMid: 0x4e505c,
  quoinStone: 0x7c8091,
  stoneTrim: 0xc2c6cf,
  wallCream: 0xe8dfd0,
  wallWarm: 0xcbbfac,
  walnutDark: 0x4f3524,
  walnutMid: 0x6b4a33,
  floorOakA: 0x9c7a56,
  floorOakB: 0x785c3f,
  shutterNavy: 0x364b69,
  awningNavy: 0x334d73,
  awningCream: 0xf2e3b6,
  roofNavy: 0x394963,
  roofAlt: 0x4a5e7d,
  brassGold: 0xb88f46,
  brassBright: 0xdea94b,
  tomeRed: 0x9c3d47,
  tomeGreen: 0x3b694a,
  tomeBlue: 0x344d73,
  ironDark: 0x2b2e38,
  lampGlow: 0xffcf5e,
  hearthFlame: 0xff8229,
});

function stoneTone(x, y, z) {
  return ((((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.foundMid : PAL.quoinStone;
}

function plasterTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3) === 0 ? PAL.wallWarm : PAL.wallCream;
}

function parquetTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.floorOakA : PAL.floorOakB;
}

function roofNavyTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.roofNavy : PAL.roofAlt;
}

function fillBookshelfBay(g, x0, y0, z0, x1, y1, z1, isLod1) {
  g.box(x0, y0, z0, x1, y1, z1, PAL.walnutDark);
  if (isLod1) return;
  const tones = [PAL.tomeRed, PAL.tomeBlue, PAL.tomeGreen, PAL.brassGold, PAL.awningCream];
  let row = 0;
  for (let sy = y0 + 3; sy <= y1 - 3; sy += 6) {
    const col = tones[row % tones.length];
    g.box(x0 + 1, sy, z0 + 1, x1 - 1, sy + 3, z1, col);
    row += 1;
  }
}

/**
 * 1. Classical Slate-Granite Plinth, 1F Reading Hall, Portico & Swinging Quill Signboard.
 */
function buildGroundReadingHall(g, isLod1) {
  // Grounded slate-granite plinth & warm oak parquet floor (`y = 0..1`, minY = 0)
  g.box(PLAN_A - 8, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 12, PAL.foundDark);
  g.box(PLAN_A - 6, 1, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 10, stoneTone);
  g.box(PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, parquetTone);

  // 1F Arched Ashlar & Parchment-Plaster Perimeter Walls (`y = 2..39`)
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, 14, PLAN_D, stoneTone);
  g.box(PLAN_A, 15, PLAN_D - WALL_T + 1, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 14, PLAN_C + WALL_T - 1, stoneTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_B, 16, PLAN_C + WALL_T - 1, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, 14, PLAN_D, stoneTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_A + WALL_T - 1, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, 14, PLAN_D, stoneTone);
  g.box(PLAN_B - WALL_T + 1, 15, PLAN_C, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_B - WALL_T + 1, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Rusticated corner stone quoins
  for (const qx of [PLAN_A, PLAN_B - 4]) {
    for (const qz of [PLAN_C, PLAN_D - 4]) {
      g.box(qx, 2, qz, qx + 4, FLOOR2_SLAB_Y0 - 1, qz + 4, PAL.stoneTrim);
    }
  }

  // Clear South Classical Arched Portico Entrance (`x = 65..89, y = 2..31`, 25v = 2.00m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 12, 31, PLAN_D + 4);
  // Projecting stone portico piers, scroll pediment & brass entrance lanterns
  g.box(MID_X - 15, 2, PLAN_D - 1, MID_X - 13, 34, PLAN_D + 4, PAL.stoneTrim);
  g.box(MID_X + 13, 2, PLAN_D - 1, MID_X + 15, 34, PLAN_D + 4, PAL.stoneTrim);
  g.box(MID_X - 16, 33, PLAN_D - 1, MID_X + 16, 36, PLAN_D + 4, PAL.stoneTrim);
  // Carved bronze scroll-and-quill emblem over portico lintel
  g.box(MID_X - 6, 36, PLAN_D + 3, MID_X + 6, 39, PLAN_D + 4, PAL.brassGold, MAT_METAL);
  // Flanking brass portico reading lanterns (`x = 60, 94`)
  for (const lx of [60, 94]) {
    g.box(lx, 27, PLAN_D, lx + 2, 28, PLAN_D + 4, PAL.ironDark, MAT_METAL);
    g.box(lx, 22, PLAN_D + 2, lx + 2, 27, PLAN_D + 4, PAL.brassGold, MAT_METAL);
    g.box(lx + 1, 23, PLAN_D + 3, lx + 1, 25, PLAN_D + 3, PAL.lampGlow, MAT_LAMP);
  }

  // Cantilevered Wrought-Iron Swinging Feather-Quill Signboard (`MAT_SIGN`, kinetic hinge)
  g.box(92, 35, PLAN_D + 3, 92, 37, PLAN_D + 6, PAL.ironDark, MAT_METAL);
  g.box(92, 36, PLAN_D + 5, 102, 37, PLAN_D + 6, PAL.ironDark, MAT_METAL);
  g.box(98, 33, PLAN_D + 5, 100, 36, PLAN_D + 6, PAL.ironDark, MAT_SIGN);
  g.box(96, 26, PLAN_D + 5, 102, 32, PLAN_D + 6, PAL.shutterNavy, MAT_SIGN);
  g.box(97, 27, PLAN_D + 5, 101, 31, PLAN_D + 7, PAL.brassBright, MAT_SIGN);

  // Clear East Archive Side Delivery Doorway (`z = 75..89, y = 2..29`, 15v = 1.20m wide, 28v = 2.24m tall)
  g.clearBox(PLAN_B - WALL_T - 1, FLOOR1_TOP, 75, PLAN_B + 2, 29, 89);
  g.box(PLAN_B - 1, 30, 74, PLAN_B + 1, 32, 90, PAL.stoneTrim);

  // 1F Tall Floor-to-Ceiling Arched Stained Windows (South flanking portico, North & East)
  for (const wx of [34, 108]) {
    g.clearBox(wx, 14, PLAN_D - WALL_T, wx + 12, 32, PLAN_D + 1);
    g.box(wx - 1, 13, PLAN_D - 1, wx + 13, 13, PLAN_D + 2, PAL.stoneTrim);
    g.box(wx - 1, 33, PLAN_D - 1, wx + 13, 34, PLAN_D + 2, PAL.stoneTrim);
  }
  for (const wx of [40, 102]) {
    g.clearBox(wx, 18, PLAN_C - 1, wx + 10, 32, PLAN_C + WALL_T);
    g.box(wx - 1, 17, PLAN_C - 1, wx + 11, 17, PLAN_C + 2, PAL.stoneTrim);
  }
  g.clearBox(PLAN_B - WALL_T, 16, 40, PLAN_B + 1, 32, 52);

  // 1F Interior Furnishings (Clear of NE stairwell `x = 98..122, z = 26..82`)
  // Tall North Wall Walnut Bookstacks (`x = 32..92, z = 24..28, y = 2..38`)
  fillBookshelfBay(g, 32, 2, 24, 60, 38, 28, isLod1);
  fillBookshelfBay(g, 64, 2, 24, 92, 38, 28, isLod1);
  // Central Oak Reading Long Table with Brass Reading Lamps (`x = 58..86, z = 54..64`)
  g.box(60, 2, 56, 62, 10, 62, PAL.walnutDark);
  g.box(82, 2, 56, 84, 10, 62, PAL.walnutDark);
  g.box(58, 11, 54, 86, 12, 64, PAL.walnutMid);
  // Open parchment folios & dual brass reading table lamps
  g.box(63, 13, 57, 68, 13, 61, PAL.awningCream);
  g.box(76, 13, 57, 81, 13, 61, PAL.awningCream);
  for (const lx of [70, 74]) {
    g.box(lx, 13, 58, lx + 1, 16, 60, PAL.brassGold, MAT_METAL);
    g.box(lx, 17, 58, lx + 1, 18, 60, PAL.lampGlow, MAT_LAMP);
  }
  // Lending & Archivist Counter near SE entrance (`x = 94..106, z = 84..91`)
  g.box(94, 2, 84, 106, 11, 91, PAL.walnutDark);
  g.box(93, 12, 83, 107, 13, 92, PAL.walnutMid);
  g.box(98, 14, 86, 102, 14, 89, PAL.awningCream);
}

/**
 * 2. West Reading Hearth Fireplace & Continuous Hollow Chimney Flue.
 */
function buildWestReadingHearth(g) {
  const cz0 = MID_Z - 7;
  const cz1 = MID_Z + 7;
  g.box(16, 2, cz0, PLAN_A, 46, cz1, stoneTone);
  g.box(15, 15, cz0 - 1, PLAN_A + 1, 16, cz1 + 1, PAL.stoneTrim);
  g.box(17, 47, cz0 + 2, PLAN_A - 1, 130, cz1 - 2, stoneTone);
  g.box(16, 131, cz0 + 1, PLAN_A, 133, cz1 - 1, PAL.stoneTrim);
  // Continuous hollow smoke flue (`x = 19..21, z = MID_Z - 2..MID_Z + 2, y = 6..133`)
  g.clearBox(19, 6, MID_Z - 2, 21, 133, MID_Z + 2);
  // 1F Reading hearth firebox opening East (`x = 20..27, z = MID_Z - 3..MID_Z + 3, y = 3..14`)
  g.clearBox(20, 3, MID_Z - 3, PLAN_A + 3, 14, MID_Z + 3);
  g.box(19, 3, MID_Z - 2, 22, 4, MID_Z + 2, PAL.hearthFlame, MAT_LAMP);
}

/**
 * 3. Wraparound Mezzanine Book Gallery, Central Atrium Void, Balcony & Skylight Monitor Roof.
 */
function buildMezzanineAndSkylightRoof(g, isLod1) {
  // Floor 2 Oak Mezzanine Slab (`y = 40..41`) + South Reading Balcony (`x = 56..98, z = 98..106`)
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, parquetTone);
  g.box(56, FLOOR2_SLAB_Y0, PLAN_D, 98, FLOOR2_SLAB_Y1, 106, PAL.stoneTrim);

  // Carve Central Double-Height Reading Atrium Void (`x = 56..92, z = 44..72, y = 40..41`)
  g.clearBox(56, FLOOR2_SLAB_Y0, 44, 92, FLOOR2_SLAB_Y1, 72);
  // Turned dark walnut balustrades around central atrium void (`y = 42..52`)
  g.box(55, 51, 43, 93, 52, 44, PAL.walnutDark);
  g.box(55, 51, 72, 93, 52, 73, PAL.walnutDark);
  g.box(55, 51, 43, 56, 52, 73, PAL.walnutDark);
  g.box(92, 51, 43, 93, 52, 73, PAL.walnutDark);
  for (let bx = 56; bx <= 92; bx += 6) {
    g.box(bx, FLOOR2_TOP, 43, bx + 1, 51, 44, PAL.walnutMid);
    g.box(bx, FLOOR2_TOP, 72, bx + 1, 51, 73, PAL.walnutMid);
  }
  for (let bz = 44; bz <= 72; bz += 7) {
    g.box(55, FLOOR2_TOP, bz, 56, 51, bz + 1, PAL.walnutMid);
    g.box(92, FLOOR2_TOP, bz, 93, 51, bz + 1, PAL.walnutMid);
  }

  // 2F Jettied Walnut Half-Timbered Cream Plaster Walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Dark walnut half-timbering bands & corner studs on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.walnutDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.walnutDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.walnutDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.walnutDark);
  for (const tx of [PLAN_A, 46, 62, 92, 108, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.walnutDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.walnutDark);
  }

  // Clear 2F South Reading Balcony Doorway (`x = 69..85, y = 42..69`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 8, 69, PLAN_D + 2);
  g.box(MID_X - 10, FLOOR2_TOP, PLAN_D - 1, MID_X - 9, 70, PLAN_D + 1, PAL.walnutDark);
  g.box(MID_X + 9, FLOOR2_TOP, PLAN_D - 1, MID_X + 10, 70, PLAN_D + 1, PAL.walnutDark);
  g.box(MID_X - 10, 70, PLAN_D - 1, MID_X + 10, 72, PLAN_D + 1, PAL.walnutDark);

  // 2F South Reading Balcony Balustrade & Night Brass Lamps (`x = 56..98, z = 105..106`)
  g.box(56, 51, 105, 98, 53, 106, PAL.walnutDark);
  g.box(56, 51, PLAN_D, 57, 53, 106, PAL.walnutDark);
  g.box(97, 51, PLAN_D, 98, 53, 106, PAL.walnutDark);
  for (let px = 56; px <= 98; px += 6) {
    g.box(px, FLOOR2_TOP, 105, px + 1, 51, 106, PAL.stoneTrim);
  }
  for (const lx of [64, 90]) {
    g.box(lx, 54, 105, lx + 1, 59, 106, PAL.brassGold, MAT_METAL);
    g.box(lx, 56, 105, lx + 1, 58, 106, PAL.lampGlow, MAT_LAMP);
  }

  // 2F Recessed Arched Gallery Windows with Navy Shutters
  for (const wx of [34, 108]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 10, 66, PLAN_D + 1);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 10, 66, PLAN_C + WALL_T);
    if (!isLod1) {
      g.box(wx - 3, 52, PLAN_D + 1, wx - 1, 66, PLAN_D + 1, PAL.shutterNavy);
      g.box(wx + 11, 52, PLAN_D + 1, wx + 13, 66, PLAN_D + 1, PAL.shutterNavy);
    }
  }
  for (const wz of [36, 74]) {
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 66, wz + 9);
  }

  // 2F Mezzanine Bookstacks, Brass Ladder Rail, Rare-Tome Lectern & Scroll Vault Chest
  fillBookshelfBay(g, 32, FLOOR2_TOP, 24, 90, 74, 28, isLod1);
  // Brass sliding-ladder rail running across North upper bookstacks
  g.box(32, 68, 29, 90, 69, 29, PAL.brassBright, MAT_METAL);
  // Rare-Tome Reading Lectern on West mezzanine (`x = 38..44, z = 55..61`)
  g.box(40, FLOOR2_TOP, 57, 42, 52, 59, PAL.walnutDark);
  g.box(38, 53, 55, 44, 54, 61, PAL.walnutMid);
  g.box(39, 55, 56, 43, 55, 60, PAL.awningCream);
  g.box(41, 55, 55, 41, 57, 55, PAL.lampGlow, MAT_LAMP);
  // 16-slot Rare Scroll Archive Vault Chest (`x = 34..44, z = 78..86`)
  g.box(34, FLOOR2_TOP, 78, 44, 50, 86, PAL.walnutDark);
  g.box(34, 46, 78, 44, 47, 86, PAL.brassGold, MAT_METAL);

  // Navy-Slate Steep Gable Roof (`z = 15..103`, ridge along `z = 59`, thick = 3)
  const roofHalfZ = 44;
  const roofRise = 35;
  const roofMidZ = 59;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, roofNavyTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, roofNavyTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 2, ry, zN, plasterTone);
      g.box(PLAN_B - 2, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 2, ry, zS, plasterTone);
      g.box(PLAN_B - 2, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 5, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.walnutDark);
      g.box(PLAN_A - 5, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.walnutDark);
      g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 5, ry + 3, zN, PAL.walnutDark);
      g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 5, ry + 3, zS, PAL.walnutDark);
    }
  }
  // Raised Bronze-Framed Clerestory Skylight Monitor above central atrium (`x = 54..100, z = 51..67, y = 110..126`)
  g.box(54, 110, 51, 100, 121, 67, PAL.walnutDark);
  g.clearBox(58, 112, 51, 96, 119, 67);
  g.box(52, 121, 49, 102, 123, 69, PAL.roofNavy);
  g.box(54, 124, 52, 100, 125, 66, PAL.roofAlt);
  g.box(52, 126, 58, 102, 127, 60, PAL.brassBright, MAT_METAL);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Walnut Staircase in NE Stairwell (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 98..122, z = 26..81, y = 40..41`) for >= 2.0m headroom
  g.clearBox(98, FLOOR2_SLAB_Y0, 26, 122, FLOOR2_SLAB_Y1, 81);

  // Flight 1: East run ascending South-to-North (`x = 111..122`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z1 = 82 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(2, sy - 3);
    g.box(111, baseY, z0, 122, Math.max(baseY, sy - 1), z1, PAL.walnutDark);
    g.box(111, sy, z0, 122, sy, z1, PAL.floorOakA);
  }

  // Mid-Landing (`x = 98..122, z = 26..42, y = 20..21`, top = 22 = 1.76m)
  g.box(98, 19, 26, 122, 20, 42, PAL.walnutDark);
  g.box(98, 21, 26, 122, 21, 42, PAL.floorOakA);
  for (const [px, pz] of [[98, 26], [120, 26], [98, 40], [120, 40]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.walnutDark);
  }

  // Flight 2: West run ascending North-to-South (`x = 98..109`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z0 = 42 + s * 2;
    const z1 = z0 + 2;
    const sy = 22 + s;
    const baseY = Math.max(20, sy - 3);
    g.box(98, baseY, z0, 109, Math.max(baseY, sy - 1), z1, PAL.walnutDark);
    g.box(98, sy, z0, 109, sy, z1, PAL.floorOakA);
  }

  // Divider newel post & 2F stairwell safety balustrades (leaving top landing `x = 98..109, z = 82` open)
  g.box(110, 2, 42, 110, 52, 43, PAL.walnutDark);
  g.box(97, FLOOR2_TOP, 26, 97, 52, 81, PAL.walnutDark);
  g.box(110, FLOOR2_TOP, 82, 122, 52, 82, PAL.walnutDark);
  g.box(96, 51, 26, 97, 52, 82, PAL.walnutMid);
  g.box(110, 51, 82, 122, 52, 83, PAL.walnutMid);
}

function buildGlassPanes() {
  const panes = [];
  // 1F Tall Arched South Reading Windows
  for (const wx of [40, 114]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(23), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(12.5 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xffd782,
      })
    );
  }
  // 1F North & East arched windows
  for (const wx of [45, 107]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(25), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffd782,
      })
    );
  }
  panes.push(
    Object.freeze({
      position: Object.freeze([toX(PLAN_B - 1.5), toY(24), toZ(46)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(12.5 * VS).toFixed(4), +(16.5 * VS).toFixed(4)]),
      tint: 0xffd782,
    })
  );
  // 2F South, North & East gallery windows
  for (const wx of [39, 113]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe094,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe094,
      })
    );
  }
  for (const wz of [40.5, 78.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(59), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe094,
      })
    );
  }
  // Clerestory skylight monitor panes (South & North sides)
  panes.push(
    Object.freeze({
      position: Object.freeze([toX(MID_X), toY(115.5), toZ(66.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(36 * VS).toFixed(4), +(7 * VS).toFixed(4)]),
      tint: 0xaad4eb,
    }),
    Object.freeze({
      position: Object.freeze([toX(MID_X), toY(115.5), toZ(51.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(36 * VS).toFixed(4), +(7 * VS).toFixed(4)]),
      tint: 0xaad4eb,
    })
  );
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'bookhall_archive_banner_south_west',
      position: Object.freeze([toX(58), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.38]),
      tint: PAL.awningNavy,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'bookhall_archive_banner_south_east',
      position: Object.freeze([toX(96), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.38]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 1.8,
    }),
    Object.freeze({
      name: 'bookhall_window_awning_west',
      position: Object.freeze([toX(40), toY(33), toZ(PLAN_D + 1.4)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.15, 0.52]),
      tint: PAL.awningNavy,
      pin: 'top',
      amplitude: 0.04,
      frequency: 1.2,
      phase: 0.9,
    }),
    Object.freeze({
      name: 'bookhall_window_awning_east',
      position: Object.freeze([toX(114), toY(33), toZ(PLAN_D + 1.4)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.15, 0.52]),
      tint: PAL.awningNavy,
      pin: 'top',
      amplitude: 0.04,
      frequency: 1.2,
      phase: 2.2,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundReadingHall(g, isLod1);
  buildWestReadingHearth(g);
  buildMezzanineAndSkylightRoof(g, isLod1);
  buildSwitchbackStaircase(g);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.brassGold, 1.0);

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
