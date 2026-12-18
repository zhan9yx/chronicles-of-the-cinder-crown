/**
 * Phase 3 (S2_PHASE3) -> Wave U1F16 Variant B In-Place Fine-Carving Upgrade:
 * Stepped Archive Bookhall (`c8_shop_tiered_archive_bookhall` / 阶梯典籍书馆与卷宗藏书楼)
 *
 * Independent standalone Voxel V3 architecture module (0.0625m fine voxel craft):
 *  - Classical Slate-Granite Plinth & Arched Scroll Portico (0.1875m): Grounded
 *    ashlar stone plinth (minY = 0, groundOffsetY = 0), clearBox-excavated South
 *    main arched portico and East side archive doorway (zero glass in passages),
 *    warm oak parquet reading hall, flanking brass portico lanterns, and a
 *    cantilevered wrought-iron swinging feather-quill signboard (named child mesh
 *    bookhall_quill_signboard driven by kineticParts hinge).
 *  - 6.25cm Architectural Relief & Surface Craft: All major stone, plaster,
 *    walnut, slate, and metal planes painted via `VoxelV3SurfaceCraft.js` `paint()`,
 *    with `wallFrame`, `steppedPier`, and `archRing` relief across all 4 elevations.
 *  - Double-Height Bookhall, Tall Walnut Bookstacks & Reading Hearth: Floor-to-
 *    ceiling dark walnut bookshelves lined with crimson, navy, emerald, and gold
 *    tomes, central oak reading table with brass reading lamps, lending counter,
 *    and West-wall stone reading hearth with glowing embers and continuous hollow
 *    chimney flue rising cleanly past the navy-slate roofline.
 *  - Continuous 1:2 Switchback Walnut Staircase (0.1875m -> 3.3125m): Wide
 *    switchback staircase in the NE stairwell climbing smoothly from Floor 1
 *    via a mid-landing to the Floor 2 wraparound mezzanine book gallery.
 *  - Wraparound Mezzanine Gallery, Rare-Tome Lectern & Skylight Monitor:
 *    Turned walnut balustrades overlooking the central double-height atrium,
 *    rare-tome lectern, 16-slot scroll archive chest, clearBox-excavated 2F South
 *    balcony doorway, navy-slate roof with bronze-framed clerestory skylight
 *    monitor, warm-gold arched windows (`glassPanes`), and navy-gold archive banners
 *    (`clothParts`).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_tiered_archive_bookhall';

const VS = 0.0625; // 6.25cm per voxel (S = 1.28x from 0.08m)
const W = 195;
const H = 190;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 31;
const PLAN_B = 166;
const PLAN_C = 26;
const PLAN_D = 125;
const MID_X = 99;
const MID_Z = 76;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3;       // 0.1875m ground reading & archive hall
const FLOOR2_SLAB_Y0 = 51;
const FLOOR2_SLAB_Y1 = 52;
const FLOOR2_TOP = 53;      // 3.3125m 2F wraparound mezzanine gallery
const PLATE = 102;          // 6.375m cornice & roof eave plate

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
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(31 * VS).toFixed(4),
  doorH: +(38 * VS).toFixed(4),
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
      clearWidthM: +(31 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'bookhall_east_archive_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(105),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_reading_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'archive_mezzanine_walnut_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(149), y: F1_M, z: toZ(105) }),
      end: Object.freeze({ x: toX(132), y: F2_M, z: toZ(105) }),
      widthM: +(15 * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(72), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(125), y: PLATE_M, z: toZ(136) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_reading_long_table', role: 'reading_table', floor: 0, x: toX(92), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'lending_reception_counter', role: 'counter', floor: 0, x: toX(123), y: F1_M, z: toZ(110) }),
    Object.freeze({ id: 'mezzanine_rare_codex_lectern', role: 'lectern', floor: 1, x: toX(54), y: F2_M, z: toZ(74) }),
    Object.freeze({ id: 'mezzanine_scroll_vault', role: 'storage', floor: 1, x: toX(54), y: F2_M, z: toZ(105) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(127), toY(46), toZ(133)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 10) }) }),
    }),
    Object.freeze({
      id: 'bookhall_east_side_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B + 8), y: F1_M, z: toZ(105) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: F1_M, z: toZ(105) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 10), y: F1_M, z: toZ(105) }) }),
    }),
    Object.freeze({
      id: 'bookhall_quill_signboard_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: F1_M, z: toZ(141) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: toY(38), z: toZ(133) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: F1_M, z: toZ(143) }) }),
    }),
    Object.freeze({
      id: 'bookhall_lending_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(113), y: F1_M, z: toZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(120), y: F1_M, z: toZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(110), y: F1_M, z: toZ(110) }) }),
    }),
    Object.freeze({
      id: 'bookhall_rare_codex_lectern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(61), y: F2_M, z: toZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: F2_M, z: toZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: F2_M, z: toZ(74) }) }),
    }),
    Object.freeze({
      id: 'bookhall_scroll_archive_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: F2_M, z: toZ(105) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F2_M, z: toZ(105) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(67), y: F2_M, z: toZ(105) }) }),
    }),
    Object.freeze({
      id: 'bookhall_reading_lamps_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: toY(20), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(92) }) }),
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
      at: Object.freeze([toX(PLAN_B), F1_M, toZ(105)]),
    }),
    Object.freeze({
      id: 'bookhall_quill_signboard',
      kind: 'control',
      socket: 'bookhall_quill_signboard_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(127), toY(38), toZ(133)]),
    }),
    Object.freeze({
      id: 'bookhall_lending_counter',
      kind: 'counter',
      socket: 'bookhall_lending_counter_socket',
      at: Object.freeze([toX(120), F1_M, toZ(110)]),
    }),
    Object.freeze({
      id: 'bookhall_rare_codex_lectern',
      kind: 'text',
      socket: 'bookhall_rare_codex_lectern_socket',
      at: Object.freeze([toX(54), F2_M, toZ(74)]),
    }),
    Object.freeze({
      id: 'bookhall_scroll_archive_vault',
      kind: 'storage',
      socket: 'bookhall_scroll_archive_vault_socket',
      accepts: Object.freeze(['book', 'scroll', 'document', 'parchment']),
      slots: 16,
      at: Object.freeze([toX(56), F2_M, toZ(105)]),
    }),
    Object.freeze({
      id: 'bookhall_reading_lamps',
      kind: 'light',
      socket: 'bookhall_reading_lamps_socket',
      at: Object.freeze([toX(92), toY(20), toZ(MID_Z)]),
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

const painterCache = new Map();
function getPainter(kind, hex) {
  const key = `${kind}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(kind, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function makeBrushes() {
  const wrap2 = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
  const foundDark = getPainter('ashlar', PAL.foundDark);
  const foundMid = getPainter('ashlar', PAL.foundMid);
  const quoinStone = getPainter('ashlar', PAL.quoinStone);
  const stoneTrim = getPainter('ashlar', PAL.stoneTrim);
  const wallCream = getPainter('plaster', PAL.wallCream);
  const wallWarm = getPainter('plaster', PAL.wallWarm);
  const walnutDark = getPainter('timber', PAL.walnutDark);
  const walnutMid = getPainter('timber', PAL.walnutMid);
  const floorOakA = getPainter('timber', PAL.floorOakA);
  const floorOakB = getPainter('timber', PAL.floorOakB);
  const shutterNavy = getPainter('timber', PAL.shutterNavy);
  const roofNavy = getPainter('tile', PAL.roofNavy);
  const roofAlt = getPainter('tile', PAL.roofAlt);
  const brassGold = getPainter('metal', PAL.brassGold);
  const brassBright = getPainter('metal', PAL.brassBright);
  const ironDark = getPainter('metal', PAL.ironDark);
  const awningCream = getPainter('silk', PAL.awningCream);
  const tomeRed = getPainter('silk', PAL.tomeRed);
  const tomeGreen = getPainter('silk', PAL.tomeGreen);
  const tomeBlue = getPainter('silk', PAL.tomeBlue);

  const stoneTone = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return ((((bx / 8) | 0) + ((by / 5) | 0) + ((bz / 8) | 0)) & 1) === 0
      ? foundMid(bx, by, bz)
      : quoinStone(bx, by, bz);
  };

  const plasterTone = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return ((((bx / 10) | 0) + ((by / 8) | 0) + ((bz / 10) | 0)) % 3) === 0
      ? wallWarm(bx, by, bz)
      : wallCream(bx, by, bz);
  };

  const parquetTone = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return ((((bx / 8) | 0) + ((bz / 8) | 0)) & 1) === 0
      ? floorOakA(bx, by, bz)
      : floorOakB(bx, by, bz);
  };

  const roofNavyTone = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return ((((bx / 8) | 0) + ((by / 3) | 0)) & 1) === 0
      ? roofNavy(bx, by, bz)
      : roofAlt(bx, by, bz);
  };

  return {
    foundDark: wrap2(foundDark),
    foundMid: wrap2(foundMid),
    quoinStone: wrap2(quoinStone),
    stoneTrim: wrap2(stoneTrim),
    walnutDark: wrap2(walnutDark),
    walnutMid: wrap2(walnutMid),
    floorOakA: wrap2(floorOakA),
    shutterNavy: wrap2(shutterNavy),
    roofNavy: wrap2(roofNavy),
    roofAlt: wrap2(roofAlt),
    brassGold: wrap2(brassGold),
    brassBright: wrap2(brassBright),
    ironDark: wrap2(ironDark),
    awningCream: wrap2(awningCream),
    tomeBrushes: [wrap2(tomeRed), wrap2(tomeBlue), wrap2(tomeGreen), wrap2(brassGold), wrap2(awningCream)],
    stoneTone,
    plasterTone,
    parquetTone,
    roofNavyTone,
  };
}

function fillFn(g, x0, y0, z0, x1, y1, z1, fn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, fn(x, y, z), mat);
      }
    }
  }
}

function fillBookshelfBay(g, B, x0, y0, z0, x1, y1, z1, isLod1) {
  fillFn(g, x0, y0, z0, x1, y1, z1, B.walnutDark);
  if (isLod1) return;
  let row = 0;
  for (let sy = y0 + 4; sy <= y1 - 4; sy += 8) {
    const brush = B.tomeBrushes[row % B.tomeBrushes.length];
    fillFn(g, x0 + 1, sy, z0 + 1, x1 - 1, sy + 4, z1, brush);
    row += 1;
  }
}

/**
 * 1. Classical Slate-Granite Plinth, 1F Reading Hall, Portico & Swinging Quill Signboard.
 */
function buildGroundReadingHall(g, frames, B, isLod1) {
  // Grounded slate-granite plinth & warm oak parquet floor (`y = 0..2`, minY = 0)
  fillFn(g, PLAN_A - 10, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_D + 15, B.foundDark);
  fillFn(g, PLAN_A - 8, 2, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 13, B.stoneTone);
  fillFn(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, B.parquetTone);

  // 1F Arched Ashlar & Parchment-Plaster Perimeter Walls (`y = FLOOR1_TOP..FLOOR2_SLAB_Y0 - 1`)
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_D - WALL_T + 1, PLAN_B, 18, PLAN_D, B.stoneTone);
  fillFn(g, PLAN_A, 19, PLAN_D - WALL_T + 1, PLAN_B, 21, PLAN_D, B.stoneTrim);
  fillFn(g, PLAN_A, 22, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, B.plasterTone);

  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, 18, PLAN_C + WALL_T - 1, B.stoneTone);
  fillFn(g, PLAN_A, 19, PLAN_C, PLAN_B, 21, PLAN_C + WALL_T - 1, B.stoneTrim);
  fillFn(g, PLAN_A, 22, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, B.plasterTone);

  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + WALL_T - 1, 18, PLAN_D, B.stoneTone);
  fillFn(g, PLAN_A, 19, PLAN_C, PLAN_A + WALL_T - 1, 21, PLAN_D, B.stoneTrim);
  fillFn(g, PLAN_A, 22, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, B.plasterTone);

  fillFn(g, PLAN_B - WALL_T + 1, FLOOR1_TOP, PLAN_C, PLAN_B, 18, PLAN_D, B.stoneTone);
  fillFn(g, PLAN_B - WALL_T + 1, 19, PLAN_C, PLAN_B, 21, PLAN_D, B.stoneTrim);
  fillFn(g, PLAN_B - WALL_T + 1, 22, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, B.plasterTone);

  // 6.25cm ArchitecturalRelief: steppedPier corner quoins & bay pilasters on all 4 facades
  for (const px of [PLAN_A + 2, 74, 124, PLAN_B - 2]) {
    steppedPier(frames.front, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 3, stone: B.stoneTrim, trim: B.quoinStone });
    steppedPier(frames.rear, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 3, stone: B.stoneTrim, trim: B.quoinStone });
  }
  for (const pz of [PLAN_C + 2, PLAN_D - 2]) {
    steppedPier(frames.left, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 3, stone: B.stoneTrim, trim: B.quoinStone });
    steppedPier(frames.right, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 3, stone: B.stoneTrim, trim: B.quoinStone });
  }

  // Horizontal stone dado stringcourse & frieze via wallFrame
  for (const [st, u0, u1] of [
    [frames.front, PLAN_A, PLAN_B],
    [frames.rear, PLAN_A, PLAN_B],
    [frames.left, PLAN_C, PLAN_D],
    [frames.right, PLAN_C, PLAN_D],
  ]) {
    st(u0, 19, 1, u1, 21, 2, B.stoneTrim);
    st(u0, FLOOR2_SLAB_Y0 - 2, 1, u1, FLOOR2_SLAB_Y0, 2, B.stoneTrim);
  }

  // Clear South Classical Arched Portico Entrance (`x = 84..114, y = 3..40`, 31v = 1.9375m wide, 38v = 2.375m tall)
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 15, 40, PLAN_D + 5);
  // Projecting stone portico piers, scroll pediment, archRing & brass entrance lanterns
  fillFn(g, MID_X - 19, FLOOR1_TOP, PLAN_D - 1, MID_X - 16, 44, PLAN_D + 5, B.stoneTrim);
  fillFn(g, MID_X + 16, FLOOR1_TOP, PLAN_D - 1, MID_X + 19, 44, PLAN_D + 5, B.stoneTrim);
  fillFn(g, MID_X - 20, 42, PLAN_D - 1, MID_X + 20, 46, PLAN_D + 5, B.stoneTrim);
  archRing(frames.front, {
    center: MID_X,
    spring: 28,
    radius: 15,
    thickness: 3,
    depth: 4,
    stone: B.stoneTrim,
    joint: B.quoinStone,
    key: B.brassGold,
  });
  // Carved bronze scroll-and-quill emblem over portico lintel
  fillFn(g, MID_X - 8, 46, PLAN_D + 4, MID_X + 8, 50, PLAN_D + 5, B.brassGold, MAT_METAL);
  // Flanking brass portico reading lanterns (`x = 77, 120`)
  for (const lx of [77, 120]) {
    fillFn(g, lx, 35, PLAN_D, lx + 2, 36, PLAN_D + 5, B.ironDark, MAT_METAL);
    fillFn(g, lx, 28, PLAN_D + 3, lx + 2, 35, PLAN_D + 5, B.brassGold, MAT_METAL);
    g.box(lx + 1, 29, PLAN_D + 4, lx + 1, 32, PLAN_D + 4, PAL.lampGlow, MAT_LAMP);
  }

  // Cantilevered Wrought-Iron Swinging Feather-Quill Signboard (`MAT_SIGN`, kinetic hinge)
  fillFn(g, 118, 45, PLAN_D + 4, 118, 47, PLAN_D + 8, B.ironDark, MAT_METAL);
  fillFn(g, 118, 46, PLAN_D + 6, 131, 47, PLAN_D + 8, B.ironDark, MAT_METAL);
  fillFn(g, 125, 42, PLAN_D + 6, 128, 46, PLAN_D + 8, B.ironDark, MAT_SIGN);
  fillFn(g, 123, 33, PLAN_D + 6, 131, 41, PLAN_D + 8, B.shutterNavy, MAT_SIGN);
  fillFn(g, 124, 35, PLAN_D + 6, 129, 40, PLAN_D + 9, B.brassBright, MAT_SIGN);

  // Clear East Archive Side Delivery Doorway (`z = 96..114, y = 3..37`, 19v = 1.1875m wide, 35v = 2.1875m tall)
  g.clearBox(PLAN_B - WALL_T - 2, FLOOR1_TOP, 96, PLAN_B + 3, 37, 114);
  fillFn(g, PLAN_B - 1, 38, 95, PLAN_B + 2, 41, 115, B.stoneTrim);
  archRing(frames.right, {
    center: 105,
    spring: 30,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: B.stoneTrim,
    joint: B.quoinStone,
    key: B.brassGold,
  });

  // 1F Tall Floor-to-Ceiling Arched Stained Windows (South flanking portico, North & East)
  for (const wx of [44, 138]) {
    g.clearBox(wx, 18, PLAN_D - WALL_T, wx + 15, 41, PLAN_D + 2);
    fillFn(g, wx - 1, 17, PLAN_D - 1, wx + 16, 17, PLAN_D + 3, B.stoneTrim);
    fillFn(g, wx - 1, 42, PLAN_D - 1, wx + 16, 44, PLAN_D + 3, B.stoneTrim);
    archRing(frames.front, { center: wx + 7, spring: 36, radius: 8, thickness: 2, depth: 3, stone: B.stoneTrim, joint: B.quoinStone, key: B.brassGold });
  }
  for (const wx of [51, 131]) {
    g.clearBox(wx, 23, PLAN_C - 2, wx + 13, 41, PLAN_C + WALL_T);
    fillFn(g, wx - 1, 22, PLAN_C - 2, wx + 14, 22, PLAN_C + 3, B.stoneTrim);
    archRing(frames.rear, { center: wx + 6, spring: 36, radius: 7, thickness: 2, depth: 3, stone: B.stoneTrim, joint: B.quoinStone, key: B.brassGold });
  }
  g.clearBox(PLAN_B - WALL_T, 20, 51, PLAN_B + 2, 41, 67);
  archRing(frames.right, { center: 59, spring: 35, radius: 8, thickness: 2, depth: 3, stone: B.stoneTrim, joint: B.quoinStone, key: B.brassGold });

  // 1F Interior Furnishings (Clear of NE stairwell `x = 125..156, z = 33..105`)
  // Tall North Wall Walnut Bookstacks (`x = 41..118, z = 31..36, y = 3..49`)
  fillBookshelfBay(g, B, 41, FLOOR1_TOP, 31, 77, 49, 36, isLod1);
  fillBookshelfBay(g, B, 82, FLOOR1_TOP, 31, 118, 49, 36, isLod1);
  // Central Oak Reading Long Table with Brass Reading Lamps (`x = 74..110, z = 69..82`)
  fillFn(g, 77, FLOOR1_TOP, 72, 79, 13, 79, B.walnutDark);
  fillFn(g, 105, FLOOR1_TOP, 72, 107, 13, 79, B.walnutDark);
  fillFn(g, 74, 14, 69, 110, 15, 82, B.walnutMid);
  // Open parchment folios & dual brass reading table lamps
  fillFn(g, 81, 16, 73, 87, 16, 78, B.awningCream);
  fillFn(g, 97, 16, 73, 104, 16, 78, B.awningCream);
  for (const lx of [90, 95]) {
    fillFn(g, lx, 16, 74, lx + 1, 20, 77, B.brassGold, MAT_METAL);
    g.box(lx, 21, 74, lx + 1, 23, 77, PAL.lampGlow, MAT_LAMP);
  }
  // Lending & Archivist Counter near SE entrance (`x = 120..136, z = 108..116`)
  fillFn(g, 120, FLOOR1_TOP, 108, 136, 14, 116, B.walnutDark);
  fillFn(g, 119, 15, 106, 137, 17, 118, B.walnutMid);
  fillFn(g, 125, 18, 110, 131, 18, 114, B.awningCream);
}

/**
 * 2. West Reading Hearth Fireplace & Continuous Hollow Chimney Flue.
 */
function buildWestReadingHearth(g, B) {
  const cz0 = MID_Z - 9;
  const cz1 = MID_Z + 9;
  fillFn(g, 20, FLOOR1_TOP, cz0, PLAN_A, 59, cz1, B.stoneTone);
  fillFn(g, 19, 19, cz0 - 1, PLAN_A + 1, 21, cz1 + 1, B.stoneTrim);
  fillFn(g, 22, 60, cz0 + 3, PLAN_A - 1, 166, cz1 - 3, B.stoneTone);
  fillFn(g, 20, 167, cz0 + 1, PLAN_A, 170, cz1 - 1, B.stoneTrim);
  // Continuous hollow smoke flue (`x = 24..27, z = MID_Z - 3..MID_Z + 3, y = 8..171`)
  g.clearBox(24, 8, MID_Z - 3, 27, 171, MID_Z + 3);
  // 1F Reading hearth firebox opening East (`x = 26..35, z = MID_Z - 4..MID_Z + 4, y = 4..18`)
  g.clearBox(26, 4, MID_Z - 4, PLAN_A + 4, 18, MID_Z + 4);
  g.box(24, 4, MID_Z - 3, 28, 6, MID_Z + 3, PAL.hearthFlame, MAT_LAMP);
}

/**
 * 3. Wraparound Mezzanine Book Gallery, Central Atrium Void, Balcony & Skylight Monitor Roof.
 */
function buildMezzanineAndSkylightRoof(g, frames, B, isLod1) {
  // Floor 2 Oak Mezzanine Slab (`y = 51..52`) + South Reading Balcony (`x = 72..125, z = 125..136`)
  fillFn(g, PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, B.parquetTone);
  fillFn(g, 72, FLOOR2_SLAB_Y0, PLAN_D, 125, FLOOR2_SLAB_Y1, 136, B.stoneTrim);

  // Carve Central Double-Height Reading Atrium Void (`x = 72..118, z = 56..92, y = 51..52`)
  g.clearBox(72, FLOOR2_SLAB_Y0, 56, 118, FLOOR2_SLAB_Y1, 92);
  // Turned dark walnut balustrades around central atrium void (`y = 53..67`)
  fillFn(g, 70, 65, 55, 119, 67, 56, B.walnutDark);
  fillFn(g, 70, 65, 92, 119, 67, 93, B.walnutDark);
  fillFn(g, 70, 65, 55, 72, 67, 93, B.walnutDark);
  fillFn(g, 118, 65, 55, 119, 67, 93, B.walnutDark);
  for (let bx = 72; bx <= 118; bx += 8) {
    fillFn(g, bx, FLOOR2_TOP, 55, bx + 1, 65, 56, B.walnutMid);
    fillFn(g, bx, FLOOR2_TOP, 92, bx + 1, 65, 93, B.walnutMid);
  }
  for (let bz = 56; bz <= 92; bz += 9) {
    fillFn(g, 70, FLOOR2_TOP, bz, 72, 65, bz + 1, B.walnutMid);
    fillFn(g, 118, FLOOR2_TOP, bz, 119, 65, bz + 1, B.walnutMid);
  }

  // 2F Jettied Walnut Half-Timbered Cream Plaster Walls (`y = 53..101`)
  fillFn(g, PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, B.plasterTone);
  fillFn(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, B.plasterTone);
  fillFn(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, B.plasterTone);
  fillFn(g, PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, B.plasterTone);

  // Dark walnut half-timbering bands & stepped pilasters on 2F via wallFrame & steppedPier
  for (const [st, u0, u1] of [
    [frames.front, PLAN_A, PLAN_B],
    [frames.rear, PLAN_A, PLAN_B],
    [frames.left, PLAN_C, PLAN_D],
    [frames.right, PLAN_C, PLAN_D],
  ]) {
    st(u0, 74, 1, u1, 77, 2, B.walnutDark);
    st(u0, PLATE - 3, 1, u1, PLATE - 1, 2, B.walnutDark);
  }
  for (const tx of [PLAN_A + 2, 59, 79, 118, 138, PLAN_B - 2]) {
    steppedPier(frames.front, { center: tx, base: FLOOR2_TOP, spring: PLATE - 1, half: 2, stone: B.walnutDark, trim: B.walnutMid });
    steppedPier(frames.rear, { center: tx, base: FLOOR2_TOP, spring: PLATE - 1, half: 2, stone: B.walnutDark, trim: B.walnutMid });
  }
  for (const tz of [PLAN_C + 2, 60, 92, PLAN_D - 2]) {
    steppedPier(frames.left, { center: tz, base: FLOOR2_TOP, spring: PLATE - 1, half: 2, stone: B.walnutDark, trim: B.walnutMid });
    steppedPier(frames.right, { center: tz, base: FLOOR2_TOP, spring: PLATE - 1, half: 2, stone: B.walnutDark, trim: B.walnutMid });
  }

  // Clear 2F South Reading Balcony Doorway (`x = 89..109, y = 53..88`, 21v = 1.3125m wide, 35v = 2.1875m tall)
  g.clearBox(MID_X - 10, FLOOR2_TOP, PLAN_D - WALL_T - 2, MID_X + 10, 88, PLAN_D + 3);
  fillFn(g, MID_X - 13, FLOOR2_TOP, PLAN_D - 1, MID_X - 11, 90, PLAN_D + 2, B.walnutDark);
  fillFn(g, MID_X + 11, FLOOR2_TOP, PLAN_D - 1, MID_X + 13, 90, PLAN_D + 2, B.walnutDark);
  fillFn(g, MID_X - 13, 90, PLAN_D - 1, MID_X + 13, 92, PLAN_D + 2, B.walnutDark);
  archRing(frames.front, { center: MID_X, spring: 84, radius: 11, thickness: 2, depth: 3, stone: B.walnutDark, joint: B.walnutMid, key: B.brassGold });

  // 2F South Reading Balcony Balustrade & Night Brass Lamps (`x = 72..125, z = 134..136`)
  fillFn(g, 72, 65, 134, 125, 68, 136, B.walnutDark);
  fillFn(g, 72, 65, PLAN_D, 73, 68, 136, B.walnutDark);
  fillFn(g, 124, 65, PLAN_D, 125, 68, 136, B.walnutDark);
  for (let px = 72; px <= 125; px += 8) {
    fillFn(g, px, FLOOR2_TOP, 134, px + 1, 65, 136, B.stoneTrim);
  }
  for (const lx of [82, 115]) {
    fillFn(g, lx, 69, 134, lx + 2, 76, 136, B.brassGold, MAT_METAL);
    g.box(lx, 72, 134, lx + 2, 74, 136, PAL.lampGlow, MAT_LAMP);
  }

  // 2F Recessed Arched Gallery Windows with Navy Shutters
  for (const wx of [44, 138]) {
    g.clearBox(wx, 67, PLAN_D - WALL_T, wx + 13, 84, PLAN_D + 2);
    g.clearBox(wx, 67, PLAN_C - 2, wx + 13, 84, PLAN_C + WALL_T);
    if (!isLod1) {
      fillFn(g, wx - 4, 67, PLAN_D + 1, wx - 1, 84, PLAN_D + 2, B.shutterNavy);
      fillFn(g, wx + 14, 67, PLAN_D + 1, wx + 17, 84, PLAN_D + 2, B.shutterNavy);
      archRing(frames.front, { center: wx + 6, spring: 83, radius: 7, thickness: 2, depth: 2, stone: B.walnutDark, joint: B.walnutMid, key: B.brassGold });
      archRing(frames.rear, { center: wx + 6, spring: 83, radius: 7, thickness: 2, depth: 2, stone: B.walnutDark, joint: B.walnutMid, key: B.brassGold });
    }
  }
  for (const wz of [46, 95]) {
    g.clearBox(PLAN_B - WALL_T, 67, wz, PLAN_B + 2, 84, wz + 12);
    if (!isLod1) {
      archRing(frames.right, { center: wz + 6, spring: 83, radius: 7, thickness: 2, depth: 2, stone: B.walnutDark, joint: B.walnutMid, key: B.brassGold });
    }
  }

  // 2F Mezzanine Bookstacks, Brass Ladder Rail, Rare-Tome Lectern & Scroll Vault Chest
  fillBookshelfBay(g, B, 41, FLOOR2_TOP, 31, 115, 95, 36, isLod1);
  // Brass sliding-ladder rail running across North upper bookstacks
  fillFn(g, 41, 87, 37, 115, 88, 37, B.brassBright, MAT_METAL);
  // Rare-Tome Reading Lectern on West mezzanine (`x = 49..56, z = 70..78`)
  fillFn(g, 51, FLOOR2_TOP, 73, 54, 67, 76, B.walnutDark);
  fillFn(g, 49, 68, 70, 56, 69, 78, B.walnutMid);
  fillFn(g, 50, 70, 72, 55, 70, 77, B.awningCream);
  g.box(52, 70, 70, 53, 73, 70, PAL.lampGlow, MAT_LAMP);
  // 16-slot Rare Scroll Archive Vault Chest (`x = 44..56, z = 100..110`)
  fillFn(g, 44, FLOOR2_TOP, 100, 56, 64, 110, B.walnutDark);
  fillFn(g, 44, 59, 100, 56, 60, 110, B.brassGold, MAT_METAL);

  // Navy-Slate Steep Gable Roof (`z = 20..132`, ridge along `z = 76`, thick = 3)
  const roofHalfZ = 56;
  const roofRise = 45;
  const roofMidZ = MID_Z;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    fillFn(g, PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 2, zN, B.roofNavyTone);
    fillFn(g, PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 2, zS, B.roofNavyTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      fillFn(g, PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, B.plasterTone);
      fillFn(g, PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, B.plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      fillFn(g, PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, B.plasterTone);
      fillFn(g, PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, B.plasterTone);
    }
    if (!isLod1) {
      fillFn(g, PLAN_A - 6, ry - 1, zN, PLAN_A - 5, ry + 3, zN, B.walnutDark);
      fillFn(g, PLAN_A - 6, ry - 1, zS, PLAN_A - 5, ry + 3, zS, B.walnutDark);
      fillFn(g, PLAN_B + 5, ry - 1, zN, PLAN_B + 6, ry + 3, zN, B.walnutDark);
      fillFn(g, PLAN_B + 5, ry - 1, zS, PLAN_B + 6, ry + 3, zS, B.walnutDark);
    }
  }
  // Raised Bronze-Framed Clerestory Skylight Monitor above central atrium (`x = 69..128, z = 65..86, y = 141..163`)
  fillFn(g, 69, 141, 65, 128, 155, 86, B.walnutDark);
  g.clearBox(74, 143, 65, 123, 152, 86);
  fillFn(g, 67, 155, 63, 131, 158, 88, B.roofNavy);
  fillFn(g, 69, 159, 67, 128, 160, 84, B.roofAlt);
  fillFn(g, 67, 161, 74, 131, 163, 77, B.brassBright, MAT_METAL);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Walnut Staircase in NE Stairwell (0.1875m -> 3.3125m).
 */
function buildSwitchbackStaircase(g, B) {
  // Carve full Floor 2 stairwell opening (`x = 125..156, z = 33..104, y = 51..52`) for >= 2.0m headroom
  g.clearBox(125, FLOOR2_SLAB_Y0, 33, 156, FLOOR2_SLAB_Y1, 104);

  // Flight 1: East run ascending South-to-North (`x = 142..156`, 15v = 0.9375m wide, 25 steps, 1:2 slope)
  for (let s = 0; s < 25; s += 1) {
    const z1 = 104 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(FLOOR1_TOP, sy - 4);
    fillFn(g, 142, baseY, z0, 156, Math.max(baseY, sy - 1), z1, B.walnutDark);
    fillFn(g, 142, sy, z0, 156, sy, z1, B.floorOakA);
  }

  // Mid-Landing (`x = 125..156, z = 33..54, y = 26..27`, top = 28 = 1.75m)
  fillFn(g, 125, 25, 33, 156, 26, 54, B.walnutDark);
  fillFn(g, 125, 27, 33, 156, 27, 54, B.floorOakA);
  for (const [px, pz] of [[125, 33], [154, 33], [125, 51], [154, 51]]) {
    fillFn(g, px, FLOOR1_TOP, pz, px + 2, 25, pz + 2, B.walnutDark);
  }

  // Flight 2: West run ascending North-to-South (`x = 125..139`, 15v = 0.9375m wide, 25 steps, 1:2 slope)
  for (let s = 0; s < 25; s += 1) {
    const z0 = 54 + s * 2;
    const z1 = z0 + 2;
    const sy = 28 + s;
    const baseY = Math.max(25, sy - 4);
    fillFn(g, 125, baseY, z0, 139, Math.max(baseY, sy - 1), z1, B.walnutDark);
    fillFn(g, 125, sy, z0, 139, sy, z1, B.floorOakA);
  }

  // Divider newel post & 2F stairwell safety balustrades (leaving top landing `x = 125..139, z = 105` open)
  fillFn(g, 140, FLOOR1_TOP, 54, 141, 67, 55, B.walnutDark);
  fillFn(g, 124, FLOOR2_TOP, 33, 124, 67, 104, B.walnutDark);
  fillFn(g, 140, FLOOR2_TOP, 105, 156, 67, 105, B.walnutDark);
  fillFn(g, 123, 65, 33, 124, 67, 105, B.walnutMid);
  fillFn(g, 140, 65, 105, 156, 67, 106, B.walnutMid);
}

function buildGlassPanes() {
  const panes = [];
  // 1F Tall Arched South Reading Windows
  for (const wx of [51.5, 145.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(29.5), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(16 * VS).toFixed(4), +(23.5 * VS).toFixed(4)]),
        tint: 0xffd782,
      })
    );
  }
  // 1F North & East arched windows
  for (const wx of [57.5, 137.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(32), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xffd782,
      })
    );
  }
  panes.push(
    Object.freeze({
      position: Object.freeze([toX(PLAN_B - 2), toY(30.5), toZ(59)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      tint: 0xffd782,
    })
  );
  // 2F South, North & East gallery windows
  for (const wx of [50.5, 144.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75.5), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffe094,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75.5), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffe094,
      })
    );
  }
  for (const wz of [52, 101]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(75.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(12.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffe094,
      })
    );
  }
  // Clerestory skylight monitor panes (South & North sides)
  panes.push(
    Object.freeze({
      position: Object.freeze([toX(MID_X), toY(147.5), toZ(85.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(46 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
      tint: 0xaad4eb,
    }),
    Object.freeze({
      position: Object.freeze([toX(MID_X), toY(147.5), toZ(66)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(46 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
      tint: 0xaad4eb,
    })
  );
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'bookhall_archive_banner_south_west',
      position: Object.freeze([toX(74), toY(92), toZ(PLAN_D + 1.5)]),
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
      position: Object.freeze([toX(123), toY(92), toZ(PLAN_D + 1.5)]),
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
      position: Object.freeze([toX(51), toY(42), toZ(PLAN_D + 1.8)]),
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
      position: Object.freeze([toX(146), toY(42), toZ(PLAN_D + 1.8)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const B = makeBrushes();
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildGroundReadingHall(g, frames, B, isLod1);
  buildWestReadingHearth(g, B);
  buildMezzanineAndSkylightRoof(g, frames, B, isLod1);
  buildSwitchbackStaircase(g, B);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, effectiveCtx, {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,10.75,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.85,"hz":3.05,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
