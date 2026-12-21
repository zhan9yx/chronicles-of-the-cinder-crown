/**
 * LA21 Seat 9 - Stepped Archive Bookhall & Scroll Repository
 * (c8_shop_tiered_archive_bookhall / 阶梯书库与卷宗藏书楼)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Classical Slate-Granite Plinth & Ceremonial Entrance Steps (minY = -1.0m):
 *     1.0m solid subterranean foundation, molded ashlar base, South stone steps
 *     flanked by brass reading-hall lanterns, and rusticated corner quoins.
 *  2. Two-Story Arched-Stone & Half-Timbered Bookhall with Four-Facade Relief:
 *     - Lower story: Cut-stone piers, molded dentil stringcourse, semicircular
 *       arched reading-hall windows (`glassPanes`) with voussoir hoods, and a
 *       projecting South portico with carved stone scroll-and-quill pediment and
 *       cantilevered forged-iron feather-quill signboard (`kineticParts`).
 *     - Upper story: Jetty-overhung dark-walnut half-timbering, diagonal braces,
 *       arched mullioned gallery windows (`glassPanes`) with navy timber shutters,
 *       royal-navy & parchment archive banners and awnings (`clothParts`).
 *  3. Walkable Double-Height Bookhall, Wraparound Mezzanine Gallery & Through-Flue Hearth:
 *     - Floor 0: Warm-oak parquet hall, floor-to-ceiling walnut bookshelves filled
 *       with crimson/navy/gold tomes, oak reading tables with brass lamps, West-wall
 *       reading hearth with real continuous hollow through-flue chimney rising cleanly
 *       above the roofline, and solid walnut staircase climbing to Floor 1.
 *     - Floor 1: Cantilevered wraparound mezzanine gallery overlooking the central
 *       reading atrium, turned walnut balustrades, upper-tier archive shelves &
 *       brass sliding-ladder rails.
 *  4. Navy-Slate Gable Roof & Raised Clerestory Skylight Monitor:
 *     Stepped navy-slate pitched roof with gilded-brass ridge cresting and a glazed
 *     central clerestory skylight monitor (`glassPanes`) illuminating the atrium below.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_tiered_archive_bookhall';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 180;
const DIM_Y = 200;
const DIM_Z = 156;

const CX = 90;
const CZ = 78;

const PLAN_A = 18;
const PLAN_B = 162;
const PLAN_C = 18;
const PLAN_D = 138;

const FLOOR1_Y = 20; // +0.250m ground reading & archive floor
const FLOOR2_Y = 74; // +3.625m mezzanine wraparound book gallery
const PLATE = 124; // +6.750m cornice & roof eave plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯书库与卷宗藏书楼',
  nameEn: 'Stepped Archive Bookhall',
  districtId: 'interior_shops_and_guild_rooms',
  paletteKey: 'bookhall_parchment_walnut_slate',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 36 / 16,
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
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tiered_archive_hall',
      name: '一层阅览大厅与通顶书架区',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(72),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F1_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(156), y: toY(72), z: toZ(132) }),
      }),
    }),
    Object.freeze({
      id: 'upper_mezzanine_scroll_gallery',
      name: '二层悬空环廊卷宗书阁',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F2_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(156), y: PLATE_M, z: toZ(132) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'archive_mezzanine_walnut_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(38), y: F1_M, z: toZ(114) }),
      end: Object.freeze({ x: toX(38), y: F2_M, z: toZ(48) }),
      widthM: +(14 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_reading_hearth', role: 'hearth', floor: 0, x: toX(30), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'central_reading_tables', role: 'reading_table', floor: 0, x: toX(CX), y: F1_M, z: toZ(82) }),
    Object.freeze({ id: 'north_tall_bookstacks', role: 'bookshelf', floor: 0, x: toX(CX), y: F1_M, z: toZ(28) }),
    Object.freeze({ id: 'mezzanine_scroll_desks', role: 'scriptorium', floor: 1, x: toX(CX), y: F2_M, z: toZ(34) }),
  ]),
});

// Classical bookhall palette grounded in interiorShopsSpecs.js: parchment plaster, slate quoin, walnut, navy slate & brass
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

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.05, sx = 12, sy = 8, sz = 12) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * 1. Solid Subterranean Granite Plinth (minY = -1.0m), Parquet Floor & South Entry Steps
 */
function buildFoundationAndPlinth(g) {
  // Solid subterranean slate-granite foundation y = 0..15
  fillBox(g, 14, 0, 14, 166, GRADE - 1, 142, (x, y, z) => {
    const outer = x <= 17 || x >= 163 || z <= 17 || z >= 139;
    return outer ? blockTone(((y >> 3) & 1) === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.05) : PAL.foundDark;
  });

  // Molded above-grade stone plinth y = 16..20 & Ground Floor parquet deck at y = 20
  fillBox(g, 16, 16, 16, 164, FLOOR1_Y, 140, (x, y, z) => {
    const isInner = x >= 23 && x <= 157 && z >= 23 && z <= 133;
    if (y === FLOOR1_Y && isInner) {
      return (Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB;
    }
    return y === FLOOR1_Y ? PAL.stoneTrim : PAL.foundMid;
  });

  // South ceremonial cut-stone entrance steps (x = 68..112, z = 141..149)
  for (let s = 0; s < 3; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 68, 16, 141 + s * 3, 112, topY, 143 + s * 3, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.quoinStone);
  }
  // Flanking stone lamp pedestals on South entry stairs
  for (const lx of [65, 115]) {
    fillBox(g, lx - 2, 16, 141, lx + 2, 29, 147, PAL.quoinStone);
    fillBox(g, lx - 3, 29, 140, lx + 3, 30, 148, PAL.stoneTrim);
    fillBox(g, lx - 1, 31, 143, lx + 1, 34, 145, PAL.ironDark, MAT_METAL);
    setVox(g, lx, 35, 144, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 1, 36, 143, lx + 1, 36, 145, PAL.brassGold, MAT_METAL);
  }
}

/**
 * 2. Two-Story Arched-Stone & Half-Timbered Bookhall Shell, Portico, Windows & West Hearth Chimney
 */
function buildShellPorticoWindowsAndHearth(g, glassPanes, clothParts) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  const quoinPaint = qPaint('ashlar', PAL.quoinStone, 8);
  const wallWarmPaint = qPaint('plaster', PAL.wallWarm, 16);
  const wallCreamPaint = qPaint('plaster', PAL.wallCream, 16);

  // Lower Story Cut-Stone & Cream Plaster Perimeter Walls (y = 21..72, 5 voxels thick)
  for (let y = 21; y <= 72; y++) {
    const isDado = y <= 34;
    const wallFn = (x, yy, z) => {
      if (yy === 34) return PAL.stoneTrim;
      if (isDado) return quoinPaint(x, yy, z);
      return wallWarmPaint(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn);
  }

  // Molded Projecting Waist Stringcourse & Carved Dentil Corbel Frieze (y = 70..74)
  fillBox(g, x0 - 3, 72, z0 - 3, x1 + 3, 74, z0, PAL.stoneTrim);
  fillBox(g, x0 - 3, 72, z1, x1 + 3, 74, z1 + 3, PAL.stoneTrim);
  fillBox(g, x0 - 3, 72, z0 - 3, x0, 74, z1 + 3, PAL.stoneTrim);
  fillBox(g, x1, 72, z0 - 3, x1 + 3, 74, z1 + 3, PAL.stoneTrim);
  for (let i = x0 + 4; i <= x1 - 4; i += 8) {
    fillBox(g, i - 1, 70, z0 - 2, i + 1, 71, z0, PAL.quoinStone);
    fillBox(g, i - 1, 70, z1, i + 1, 71, z1 + 2, PAL.quoinStone);
  }
  for (let i = z0 + 4; i <= z1 - 4; i += 8) {
    fillBox(g, x0 - 2, 70, i - 1, x0, 71, i + 1, PAL.quoinStone);
    fillBox(g, x1, 70, i - 1, x1 + 2, 71, i + 1, PAL.quoinStone);
  }

  // Upper Story Jetty-Overhung Half-Timbered Walls (y = 75..124, overhung +1 voxel outward)
  const ux0 = x0 - 1;
  const ux1 = x1 + 1;
  const uz0 = z0 - 1;
  const uz1 = z1 + 1;
  for (let y = 75; y <= PLATE; y++) {
    const isBeam = y === 75 || y === 76 || y === 98 || y === 122 || y === 123 || y === 124;
    const upperFn = (x, yy, z) => (isBeam ? PAL.walnutDark : wallCreamPaint(x, yy, z));
    fillBox(g, ux0, y, uz0, ux1, y, uz0 + 4, upperFn);
    fillBox(g, ux0, y, uz1 - 4, ux1, y, uz1, upperFn);
    fillBox(g, ux0, y, uz0, ux0 + 4, y, uz1, upperFn);
    fillBox(g, ux1 - 4, y, uz0, ux1, y, uz1, upperFn);
  }

  // Rusticated Corner Quoins (lower story) & Projecting Walnut Corner Posts + Pilaster Bays (all 4 facades)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 21; y <= 71; y++) {
      const alt = Math.floor(y / 6) % 2 === 0 ? 3 : 2;
      fillBox(g, sx < 0 ? cx - alt : cx - 1, y, sz < 0 ? cz - alt : cz - 1,
        sx < 0 ? cx + 1 : cx + alt, y, sz < 0 ? cz + 1 : cz + alt,
        alt === 3 ? PAL.stoneTrim : PAL.quoinStone);
    }
    fillBox(g, sx < 0 ? ux0 - 2 : ux1 - 1, 75, sz < 0 ? uz0 - 2 : uz1 - 1,
      sx < 0 ? ux0 + 1 : ux1 + 2, PLATE, sz < 0 ? uz0 + 1 : uz1 + 2, PAL.walnutDark);
  }

  // Vertical stone pilasters (Floor 0) & projecting walnut timber studs (Floor 1) across all 4 facades
  const frontStamp = wallFrame(g, 'front', z1);
  const rearStamp = wallFrame(g, 'rear', z0);
  for (const px of [44, 68, 112, 136]) {
    steppedPier(frontStamp, { center: px, base: 21, spring: 71, half: 2, stone: quoinPaint, trim: PAL.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 21, spring: 71, half: 2, stone: quoinPaint, trim: PAL.stoneTrim });
    fillBox(g, px - 2, 21, z0 - 3, px + 2, 71, z0, PAL.quoinStone);
    fillBox(g, px - 2, 21, z1, px + 2, 71, z1 + 3, PAL.quoinStone);
    fillBox(g, px - 2, 75, uz0 - 3, px + 2, PLATE, uz0, PAL.walnutDark);
    fillBox(g, px - 2, 75, uz1, px + 2, PLATE, uz1 + 3, PAL.walnutDark);
  }
  for (const pz of [46, 78, 110]) {
    fillBox(g, x0 - 3, 21, pz - 2, x0, 71, pz + 2, PAL.quoinStone);
    fillBox(g, x1, 21, pz - 2, x1 + 3, 71, pz + 2, PAL.quoinStone);
    fillBox(g, ux0 - 3, 75, pz - 2, ux0, PLATE, pz + 2, PAL.walnutDark);
    fillBox(g, ux1, 75, pz - 2, ux1 + 3, PLATE, pz + 2, PAL.walnutDark);
  }
  // Carved timber eave corbels around full perimeter (y = 119..124)
  for (let i = ux0; i <= ux1; i += 8) {
    fillBox(g, i - 1, 119, uz0 - 3, i + 1, 123, uz0, PAL.walnutMid);
    fillBox(g, i - 1, 119, uz1, i + 1, 123, uz1 + 3, PAL.walnutMid);
  }
  for (let i = uz0; i <= uz1; i += 8) {
    fillBox(g, ux0 - 3, 119, i - 1, ux0, 123, i + 1, PAL.walnutMid);
    fillBox(g, ux1, 119, i - 1, ux1 + 3, 123, i + 1, PAL.walnutMid);
  }

  // West-Wall Reading-Hall Warming Fireplace & Real Continuous Hollow Through-Flue Chimney (y = 16..186)
  for (let y = 16; y <= 182; y++) {
    const reach = y < 74 ? 8 : y < 126 ? 6 : 5;
    const zHalf = y < 74 ? 11 : 8;
    const isBand = y === 34 || y === 73 || y === 124 || y === 166 || y === 180;
    fillBox(g, x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf, (x, yy, z) =>
      isBand ? PAL.stoneTrim : blockTone(PAL.quoinStone, x, yy, z, 0.05));
  }
  // Chimney stone crown & brass-trimmed chimney pot (y = 183..188)
  for (const [ox, oz] of [[x0 - 5, CZ - 7], [x0 + 2, CZ - 7], [x0 - 5, CZ + 6], [x0 + 2, CZ + 6]]) {
    fillBox(g, ox, 183, oz, ox + 1, 185, oz + 1, PAL.stoneTrim);
  }
  fillBox(g, x0 - 6, 186, CZ - 8, x0 + 4, 186, CZ + 8, PAL.stoneTrim);
  // Open Ground-Floor Reading Fireplace Firebox facing East into Ground Hall (x = 17..25, z = 71..85, y = 21..41)
  clearBox(g, 17, 21, 71, 26, 41, 85);
  fillBox(g, 18, 21, 73, 22, 25, 83, PAL.hearthFlame, MAT_LAMP);
  fillBox(g, 23, 41, 69, 27, 44, 87, PAL.stoneTrim); // carved hearth mantelpiece
  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 40) right through chimney top (y = 185)!
  clearBox(g, 15, 40, 75, 20, 185, 81);

  // South Ceremonial Scroll-Pediment Portico & Open Semicircular Entrance Archway (x = 76..104, y = 21..56)
  for (const px of [71, 109]) {
    fillBox(g, px - 3, 20, z1, px + 3, 64, z1 + 7, PAL.stoneTrim);
    fillBox(g, px - 4, 20, z1, px + 4, 24, z1 + 8, PAL.quoinStone);
    fillBox(g, px - 4, 62, z1, px + 4, 65, z1 + 8, PAL.quoinStone);
  }
  // Carved Stone Scroll-and-Quill Architrave Pediment above Portico (y = 65..72)
  fillBox(g, 66, 65, z1, 114, 68, z1 + 9, PAL.stoneTrim);
  fillBox(g, 74, 69, z1 + 1, 106, 71, z1 + 8, PAL.quoinStone);
  fillBox(g, 82, 66, z1 + 9, 98, 70, z1 + 10, PAL.brassGold, MAT_METAL); // gilded scroll plaque
  // Clear semicircular doorway passage (1.75m wide x 2.25m high)
  clearBox(g, 76, 21, z1 - 5, 104, 46, z1 + 6);
  for (let dx = -14; dx <= 14; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.72);
    clearBox(g, CX + dx, 46, z1 - 5, CX + dx, 46 + h, z1 + 6);
    for (let r = 1; r <= 3; r++) {
      fillBox(g, CX + dx, 46 + h + r, z1 + 1, CX + dx, 46 + h + r, z1 + 4,
        r === 3 ? PAL.stoneTrim : PAL.quoinStone);
    }
  }
  // Cantilevered Forged-Iron Feather-Quill & Open-Tome Shop Signboard on South-East Portico Pier (kineticParts)
  fillBox(g, 112, 62, z1 + 3, 126, 64, z1 + 5, PAL.ironDark, MAT_METAL);
  fillBox(g, 116, 51, z1 + 4, 117, 62, z1 + 4, PAL.ironDark, MAT_METAL);
  fillBox(g, 122, 51, z1 + 4, 123, 62, z1 + 4, PAL.ironDark, MAT_METAL);
  fillBox(g, 114, 49, z1 + 3, 125, 56, z1 + 5, PAL.shutterNavy);
  fillBox(g, 116, 51, z1 + 2, 123, 54, z1 + 6, PAL.brassBright, MAT_METAL);

  // Tall Classical Semicircular Arched Reading Windows (Floor 0) & Shuttered Gallery Windows (Floor 1) on ALL 4 Facades
  const archWindows = [
    // South Floor 0 flanking portico
    { side: 'front', x: 31, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 56, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 124, z: z1, y0: 36, y1: 58, hw: 7 },
    { side: 'front', x: 149, z: z1, y0: 36, y1: 58, hw: 7 },
    // South Floor 1 gallery windows
    { side: 'front', x: 31, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 56, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 90, z: uz1, y0: 84, y1: 112, hw: 10, shutter: false },
    { side: 'front', x: 124, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'front', x: 149, z: uz1, y0: 84, y1: 108, hw: 7, shutter: true },
    // North Floor 0 & Floor 1
    { side: 'rear', x: 31, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 56, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 90, z: z0, y0: 36, y1: 60, hw: 10 },
    { side: 'rear', x: 124, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 149, z: z0, y0: 36, y1: 58, hw: 7 },
    { side: 'rear', x: 31, z: uz0, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'rear', x: 90, z: uz0, y0: 84, y1: 112, hw: 10, shutter: false },
    { side: 'rear', x: 149, z: uz0, y0: 84, y1: 108, hw: 7, shutter: true },
    // East Floor 0 & Floor 1
    { side: 'right', x: x1, z: 32, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: x1, z: 62, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: x1, z: 94, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: x1, z: 124, y0: 36, y1: 58, hw: 7 },
    { side: 'right', x: ux1, z: 32, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 62, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 94, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'right', x: ux1, z: 124, y0: 84, y1: 108, hw: 7, shutter: true },
    // West Floor 0 & Floor 1 flanking chimney stack
    { side: 'left', x: x0, z: 32, y0: 36, y1: 58, hw: 7 },
    { side: 'left', x: x0, z: 124, y0: 36, y1: 58, hw: 7 },
    { side: 'left', x: ux0, z: 32, y0: 84, y1: 108, hw: 7, shutter: true },
    { side: 'left', x: ux0, z: 124, y0: 84, y1: 108, hw: 7, shutter: true },
  ];

  for (const w of archWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, w.y0, w.z - 5, w.x + w.hw, w.y1, w.z + 5);
      // Projecting stone sill & arched hood lintel
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z - 1, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 4, PAL.stoneTrim);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z - 1, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 4, PAL.stoneTrim);
      // Central timber/iron mullion cross
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.walnutDark);
      fillBox(g, w.x - w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, w.x + w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, PAL.walnutDark);
      // Navy louvered timber shutters on Floor 1 windows
      if (w.shutter) {
        fillBox(g, w.x - w.hw - 4, w.y0, w.z + dir * 1, w.x - w.hw - 1, w.y1, w.z + dir * 2, PAL.shutterNavy);
        fillBox(g, w.x + w.hw + 1, w.y0, w.z + dir * 1, w.x + w.hw + 4, w.y1, w.z + dir * 2, PAL.shutterNavy);
      }
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(w.z - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xdcf0ff,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, w.y0, w.z - w.hw, w.x + 5, w.y1, w.z + w.hw);
      fillBox(g, w.x - 1, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 4, w.y0 - 1, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x - 1, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 4, w.y1 + 3, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.walnutDark);
      fillBox(g, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z - w.hw, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z + w.hw, PAL.walnutDark);
      if (w.shutter) {
        fillBox(g, w.x + dir * 1, w.y0, w.z - w.hw - 4, w.x + dir * 2, w.y1, w.z - w.hw - 1, PAL.shutterNavy);
        fillBox(g, w.x + dir * 1, w.y0, w.z + w.hw + 1, w.x + dir * 2, w.y1, w.z + w.hw + 4, PAL.shutterNavy);
      }
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.6), toY((w.y0 + w.y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xdcf0ff,
      }));
    }
  }

  // Bookhall royal-navy & parchment striped window awnings & vertical archive banners (`clothParts`)
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(44), toY(64), toZ(z1 + 5.5)]),
      rotation: Object.freeze([-0.6, 0, 0]),
      size: Object.freeze([+(42 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningNavy,
      pin: 'top',
      amplitude: 0.05,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(136), toY(64), toZ(z1 + 5.5)]),
      rotation: Object.freeze([-0.6, 0, 0]),
      size: Object.freeze([+(42 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toX(68), toY(98), toZ(uz1 + 4.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.awningNavy,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toX(112), toY(98), toZ(uz1 + 4.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.tomeRed,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.1,
    })
  );
}

/**
 * 3. Double-Height Bookhall Interior: Floor-to-Ceiling Walnut Shelves, Reading Tables, Mezzanine Gallery & Stairs
 */
function buildBookhallInteriorAndMezzanine(g) {
  // Floor 1 Cantilevered U-Shaped Mezzanine Wraparound Gallery Deck (y = 73..74)
  // Leaves dramatic central double-height reading atrium open at x = 56..124, z = 56..124!
  fillBox(g, 23, 73, 23, 157, FLOOR2_Y, 55, (x, y, z) =>
    y === 73 ? PAL.walnutDark : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));
  fillBox(g, 23, 73, 56, 55, FLOOR2_Y, 133, (x, y, z) =>
    y === 73 ? PAL.walnutDark : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));
  fillBox(g, 125, 73, 56, 157, FLOOR2_Y, 133, (x, y, z) =>
    y === 73 ? PAL.walnutDark : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));

  // Mezzanine Turned Walnut Balustrades & Gilded Brass Handrails overlooking the Atrium (y = 75..89)
  fillBox(g, 55, 88, 55, 125, 89, 57, PAL.brassGold, MAT_METAL);
  fillBox(g, 55, 88, 55, 57, 89, 132, PAL.brassGold, MAT_METAL);
  fillBox(g, 123, 88, 55, 125, 89, 132, PAL.brassGold, MAT_METAL);
  for (let bx = 56; bx <= 124; bx += 6) {
    fillBox(g, bx, 75, 55, bx + 1, 87, 56, PAL.walnutDark);
  }
  for (let bz = 60; bz <= 128; bz += 6) {
    fillBox(g, 55, 75, bz, 56, 87, bz + 1, PAL.walnutDark);
    fillBox(g, 124, 75, bz, 125, 87, bz + 1, PAL.walnutDark);
  }

  // Solid Walnut Staircase climbing from Floor 0 (y = 20) to Floor 1 Mezzanine (y = 74) along West Gallery
  clearBox(g, 31, 73, 44, 45, 75, 72); // clean stairwell opening in Floor 1 deck
  for (let step = 0; step < 27; step++) {
    const sy = 21 + step * 2;
    const sz = 114 - Math.floor(step * 2.4);
    fillBox(g, 31, sy - 1, sz - 2, 44, sy, sz, PAL.walnutMid);
    fillBox(g, 45, sy, sz - 1, 46, sy + 11, sz, PAL.walnutDark);
  }

  // Floor-to-Ceiling Walnut Bookshelves filled with Colorful Tomes (North & East walls, both stories!)
  const tomeColors = [PAL.tomeRed, PAL.tomeBlue, PAL.tomeGreen, PAL.brassGold];
  // North Ground & Mezzanine Tall Bookcases (x = 48..132, z = 23..29)
  for (const [ya, yb] of [[21, 70], [75, 118]]) {
    fillBox(g, 48, ya, 23, 132, yb, 29, (x, y, z) => {
      if (z <= 24 || x % 14 === 0 || (y - ya) % 10 === 0) return PAL.walnutDark;
      return tomeColors[(Math.floor(x / 3) + Math.floor(y / 10)) % tomeColors.length];
    });
    // Brass sliding library-ladder rail along top of bookcases
    fillBox(g, 48, yb - 4, 30, 132, yb - 3, 30, PAL.brassBright, MAT_METAL);
  }
  // East Ground & Mezzanine Tall Bookcases (x = 150..156, z = 42..114)
  for (const [ya, yb] of [[21, 70], [75, 118]]) {
    fillBox(g, 150, ya, 42, 156, yb, 114, (x, y, z) => {
      if (x >= 155 || z % 14 === 0 || (y - ya) % 10 === 0) return PAL.walnutDark;
      return tomeColors[(Math.floor(z / 3) + Math.floor(y / 10)) % tomeColors.length];
    });
  }

  // Two Long Oak Reading Tables in Central Ground Atrium with Brass Banker's Lamps (y = 21..36)
  for (const tz of [66, 98]) {
    fillBox(g, 66, 33, tz - 6, 114, 34, tz + 6, PAL.walnutMid);
    for (const lx of [70, 110]) {
      fillBox(g, lx, 21, tz - 5, lx + 2, 32, tz - 3, PAL.walnutDark);
      fillBox(g, lx, 21, tz + 3, lx + 2, 32, tz + 5, PAL.walnutDark);
      // Warm brass reading lamp on table
      fillBox(g, lx + 8, 35, tz - 1, lx + 10, 37, tz + 1, PAL.brassGold, MAT_METAL);
      setVox(g, lx + 9, 38, tz, PAL.lampGlow, MAT_LAMP);
    }
  }
}

/**
 * 4. Navy-Slate Pitched Gable Roof & Raised Central Clerestory Skylight Monitor
 */
function buildRoofAndSkylightMonitor(g, glassPanes) {
  const rx0 = 12;
  const rx1 = 168;
  const ridgeZ = CZ; // 78

  // Main Navy-Slate Pitched Gable Roof (z = 12..144, y = 122..164)
  for (let dz = -66; dz <= 66; dz++) {
    const gz = ridgeZ + dz;
    const adz = Math.abs(dz);
    const ry = 162 - Math.floor(adz * 0.62);
    for (let gx = rx0; gx <= rx1; gx++) {
      // Leave open light-well in roof center for the raised clerestory skylight monitor (x = 66..114, z = 66..90)
      if (gx >= 66 && gx <= 114 && gz >= 66 && gz <= 90) continue;
      setVox(g, gx, ry - 1, gz, PAL.walnutDark);
      const isBarge = gx <= rx0 + 2 || gx >= rx1 - 2;
      const isRib = (gx - rx0) % 12 === 0;
      const col = isBarge ? PAL.brassGold : (isRib ? PAL.roofAlt : PAL.roofNavy);
      setVox(g, gx, ry, gz, col, isBarge ? MAT_METAL : null);
      if (isRib || adz === 66) {
        setVox(g, gx, ry + 1, gz, PAL.roofAlt);
      }
    }
  }

  // Sculpted Half-Timbered East & West Gable End Pediments (x = 17..21 and x = 159..163)
  for (const gx of [17, 159]) {
    for (let dz = -60; dz <= 60; dz++) {
      const gz = ridgeZ + dz;
      const topY = 160 - Math.floor(Math.abs(dz) * 0.62);
      for (let y = PLATE + 1; y <= topY; y++) {
        const isTimber = Math.abs(dz) <= 2 || Math.abs(dz) % 18 <= 1 || y === 138;
        fillBox(g, gx, y, gz, gx + 3, y, gz, isTimber ? PAL.walnutDark : PAL.wallCream);
      }
    }
  }

  // Gilded-Brass Roof Ridge Beam & Finial Spires (y = 162..172)
  fillBox(g, rx0, 162, ridgeZ - 2, 64, 165, ridgeZ + 2, PAL.brassGold, MAT_METAL);
  fillBox(g, 116, 162, ridgeZ - 2, rx1, 165, ridgeZ + 2, PAL.brassGold, MAT_METAL);
  for (const fx of [rx0 + 2, rx1 - 2]) {
    fillBox(g, fx - 1, 166, ridgeZ - 1, fx + 1, 173, ridgeZ + 1, PAL.brassBright, MAT_METAL);
  }

  // Central Raised Glazed Clerestory Skylight Monitor crowning the Bookhall Atrium (x = 64..116, z = 64..92, y = 152..188)
  for (const [px, pz] of [
    [64, 64], [90, 64], [116, 64],
    [64, 92], [90, 92], [116, 92],
  ]) {
    fillBox(g, px - 1, 150, pz - 1, px + 1, 174, pz + 1, PAL.walnutDark);
  }
  fillBox(g, 63, 152, 63, 117, 155, 93, PAL.walnutDark);
  clearBox(g, 66, 152, 66, 114, 174, 90);
  fillBox(g, 63, 172, 63, 117, 174, 93, PAL.brassGold, MAT_METAL);
  clearBox(g, 66, 172, 66, 114, 174, 90);

  // Clerestory Skylight Glass Panes (North, South, East, West -> 4 glassPanes)
  glassPanes.push(
    Object.freeze({ position: Object.freeze([toX(CX), toY(164), toZ(92)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(48 * VS).toFixed(4), +(16 * VS).toFixed(4)]), tint: 0xdcf0ff }),
    Object.freeze({ position: Object.freeze([toX(CX), toY(164), toZ(64)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(48 * VS).toFixed(4), +(16 * VS).toFixed(4)]), tint: 0xdcf0ff }),
    Object.freeze({ position: Object.freeze([toX(116), toY(164), toZ(CZ)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(24 * VS).toFixed(4), +(16 * VS).toFixed(4)]), tint: 0xdcf0ff }),
    Object.freeze({ position: Object.freeze([toX(64), toY(164), toZ(CZ)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(24 * VS).toFixed(4), +(16 * VS).toFixed(4)]), tint: 0xdcf0ff })
  );

  // Pitched Brass-Crested Skylight Monitor Roof (y = 175..186)
  for (let dz = -16; dz <= 16; dz++) {
    const gz = ridgeZ + dz;
    const ry = 185 - Math.floor(Math.abs(dz) * 0.65);
    fillBox(g, 62, ry, gz, 118, ry, gz, PAL.roofNavy);
  }
  fillBox(g, 62, 186, ridgeZ - 1, 118, 187, ridgeZ + 1, PAL.brassBright, MAT_METAL);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'archive_bookhall_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'archive_bookhall_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'archive_bookhall_station',
      at: Object.freeze([0, 0.25, 3.375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.9376,10.75,8.625],"options":["plan_primary","plan_alt"]},{"id":"archive_mezzanine_walnut_stair","kind":"stair","at":[-3.25,0.25,0],"yaw":0,"sizeM":[1.5,3.75,5.25],"options":["stair_walnut"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_oak","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_tiered_archive_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.125,"hz":3.375,"floorY":0.25,"ceiling":3.25},{"roomId":"upper_mezzanine_scroll_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.125,"hz":3.375,"floorY":3.625,"ceiling":3.125}],"connectors":[{"id":"archive_mezzanine_walnut_stair","kind":"stair","from":"ground_tiered_archive_hall","to":"upper_mezzanine_scroll_gallery"}],"targets":[{"id":"archive_hall_focus","kind":"room","at":[0,0.25,0]},{"id":"scroll_gallery_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"ground_tiered_archive_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_tiered_archive_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3.375,"floorY":0.25,"ceiling":3.25},{"roomId":"upper_mezzanine_scroll_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.125,"hz":3.375,"floorY":3.625,"ceiling":3.125}],"connectors":[{"id":"archive_mezzanine_walnut_stair","kind":"stair","from":"ground_tiered_archive_hall","to":"upper_mezzanine_scroll_gallery"}],"targets":[{"id":"archive_hall_focus","kind":"room","at":[0.25,0.25,0]},{"id":"scroll_gallery_focus","kind":"room","at":[0,3.625,0]}],"parts":[{"id":"finish_trim","roomId":"ground_tiered_archive_hall"}]},{"id":"stair_walnut","kind":"stair","widthM":0.875,"points":[[0,0,2],[0,3.375,-1.875]]},{"id":"trim_oak","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndPlinth(g);
  buildShellPorticoWindowsAndHearth(g, glassPanes, clothParts);
  buildBookhallInteriorAndMezzanine(g);
  buildRoofAndSkylightMonitor(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'south_quill_and_tome_signboard',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(119.5), toY(62), toZ(PLAN_D + 4)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.065,
      frequencyHz: 0.42,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
    kineticMetadata,
  });

  // Shift vertex buffers directly by ORIGIN_Y so bufMinY aligns with bounds.min.y (< 0.01m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
