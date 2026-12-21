/**
 * LA22 Seat 4 - Hunter Taxidermy Lodge & Trophy Cabin
 * (c8_shop_hunter_taxidermy_lodge / 猎人标本馆与狩猎战利品木屋)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Rough Fieldstone Foundation & Covered Timber Veranda Porch (minY = -1.0m):
 *     1.0m solid subterranean rough-stone base, moss-accented stone wainscot, wide
 *     South covered log porch with stepped entry, outdoor stretched-pelt drying frame
 *     (`clothParts`), pitched-roof timber hunting hound kennel, and West firewood shed.
 *  2. Two-Story Interlocked Heavy-Log Woodland Lodge with Four-Facade Relief:
 *     - Alternating notched corner log tails projecting beyond all 4 corners, vertical
 *       timber pilasters, deep-recessed mullioned windows (`glassPanes`) with forest-green
 *       shutters, and upper-floor South timber balcony.
 *     - Monumental bone-ivory stag antler crest mounted on the South gable & porch
 *       pediment, plus a cantilevered forged-iron bow-and-arrow signboard (`kineticParts`).
 *  3. Great Rough-Stone Lodge Fireplace with True Continuous Hollow Through-Flue Chimney:
 *     East-wall battered stone chimney breast rising cleanly past the cedar-shake roof
 *     ridge with an unobstructed vertical hollow flue from the hearth throat right
 *     through the stone chimney crown.
 *  4. Walkable Taxidermy Workshop & Second-Floor Trophy Gallery Loft:
 *     - Floor 0: Hewn-oak plank hall, central taxidermy workbench with brass lamps,
 *       North wall bow-and-spear weapon rack, tanning alum barrels, and solid dark-oak
 *       staircase climbing cleanly to Floor 1.
 *     - Floor 1: Trophy & pelt gallery loft with log balustrade, display cabinets,
 *       and mounted woodland antler plaques beneath a steep cedar-shake gable roof.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_hunter_taxidermy_lodge';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 180;
const DIM_Y = 192;
const DIM_Z = 156;

const CX = 90;
const CZ = 76;

const PLAN_A = 20;
const PLAN_B = 160;
const PLAN_C = 20;
const PLAN_D = 132;

const FLOOR1_Y = 20; // +0.250m ground taxidermy & trophy hall
const FLOOR2_Y = 72; // +3.500m upper trophy gallery loft
const PLATE = 118; // +6.375m heavy-log eave plate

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
  name: '猎人标本馆与狩猎战利品木屋',
  nameEn: 'Hunter Taxidermy Lodge',
  districtId: 'interior_shops_and_guild_rooms',
  paletteKey: 'northern_woodland_log_fieldstone',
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
      id: 'hunter_lodge_south_porch_door',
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
      id: 'ground_taxidermy_and_hearth_hall',
      name: '一层狩猎标本展厅与壁炉室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: toY(70), z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'upper_trophy_and_pelt_gallery',
      name: '二层战利品标本陈列阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: PLATE_M, z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'south_covered_hunter_veranda',
      name: '南侧外廊晾皮与猎犬木屋廊台',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: F1_M, z: toZ(132) }),
        max: Object.freeze({ x: toX(158), y: toY(70), z: toZ(148) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lodge_trophy_loft_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(140), y: F1_M, z: toZ(108) }),
      end: Object.freeze({ x: toX(140), y: F2_M, z: toZ(48) }),
      widthM: +(14 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_stone_lodge_hearth', role: 'hearth', floor: 0, x: toX(150), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'taxidermy_prep_bench', role: 'workbench', floor: 0, x: toX(86), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'hunter_bow_weapon_rack', role: 'weapon_rack', floor: 0, x: toX(84), y: F1_M, z: toZ(28) }),
    Object.freeze({ id: 'porch_pelt_drying_rack', role: 'drying_rack', floor: 0, x: toX(44), y: F1_M, z: toZ(139) }),
    Object.freeze({ id: 'porch_hound_kennel', role: 'kennel', floor: 0, x: toX(134), y: F1_M, z: toZ(140) }),
    Object.freeze({ id: 'loft_trophy_cabinets', role: 'display', floor: 1, x: toX(88), y: F2_M, z: toZ(34) }),
  ]),
});

// Northern woodland hunter lodge palette grounded in interiorShopsSpecs.js
const PAL = Object.freeze({
  foundDark: 0x383633,
  foundMid: 0x4c4a46,
  stoneQuoin: 0x736f68,
  stoneLight: 0x999389,
  mossStone: 0x496142,
  logLight: 0xa68565,
  logMid: 0x8a6c4f,
  timberDark: 0x4d3421,
  floorOakA: 0x8f7153,
  floorOakB: 0x70573e,
  shutterGreen: 0x3e523c,
  bannerGreen: 0x48613f,
  antlerBone: 0xded6c3,
  peltTan: 0xb87642,
  peltCream: 0xdfd4bd,
  roofDark: 0x4a4037,
  roofMid: 0x5e5146,
  roofRidge: 0x786552,
  ironDark: 0x2b2926,
  ironSteel: 0x7f8791,
  brassGold: 0xc29342,
  lanternGlow: 0xffba4a,
  hearthFlame: 0xff7724,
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
 * 1. Solid Subterranean Rough-Stone Foundation (minY = -1.0m), Veranda Porch, Hound Kennel & Firewood Shed
 */
function buildFoundationAndPorch(g, clothParts) {
  // Solid subterranean rough fieldstone foundation y = 0..15
  fillBox(g, 14, 0, 14, 166, GRADE - 1, 148, (x, y, z) => {
    const outer = x <= 17 || x >= 163 || z <= 17 || z >= 145;
    return outer ? blockTone(((y >> 3) & 1) === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });

  // Above-grade fieldstone plinth & Ground Floor hewn-oak deck y = 16..20
  fillBox(g, 18, 16, 18, 162, FLOOR1_Y, 146, (x, y, z) => {
    const isPorch = z >= 133;
    const isInner = x >= 25 && x <= 155 && z >= 25 && z <= 127;
    if (y === FLOOR1_Y && (isInner || isPorch)) {
      return (Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB;
    }
    const isMoss = y <= 18 && hash3(Math.floor(x / 12), Math.floor(y / 4), Math.floor(z / 12)) > 0.78;
    return isMoss ? PAL.mossStone : blockTone(PAL.foundMid, x, y, z, 0.06);
  });

  // South hewn-log porch entry stairs (x = 72..108, z = 147..153)
  for (let s = 0; s < 3; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 72, 16, 147 + s * 2, 108, topY, 148 + s * 2, (x, y, z) =>
      y === topY ? PAL.logLight : PAL.foundMid);
  }

  // Four heavy peeled-log South veranda columns + diagonal knee braces + porch roof beam
  for (const px of [24, 68, 112, 156]) {
    fillBox(g, px - 3, 21, 141, px + 3, 26, 147, PAL.stoneQuoin);
    fillBox(g, px - 2, 27, 142, px + 2, 72, 146, PAL.timberDark);
    for (let s = 0; s < 8; s++) {
      fillBox(g, px - 1, 58 + s, 141 - s, px + 1, 60 + s, 142 - s, PAL.logMid);
    }
  }
  fillBox(g, 20, 69, 141, 160, 73, 147, PAL.timberDark);
  // Porch timber balustrades flanking entry steps
  for (const [xa, xb] of [[26, 66], [114, 154]]) {
    fillBox(g, xa, 34, 143, xb, 36, 145, PAL.logLight);
    for (let rx = xa + 4; rx <= xb - 4; rx += 6) {
      fillBox(g, rx, 21, 143, rx + 1, 33, 145, PAL.timberDark);
    }
  }

  // Outdoor Timber Pelt-Stretching & Drying Frame on South-West Porch (x = 30..58, z = 135..140)
  fillBox(g, 32, 21, 137, 34, 52, 139, PAL.timberDark);
  fillBox(g, 54, 21, 137, 56, 52, 139, PAL.timberDark);
  fillBox(g, 30, 49, 137, 58, 51, 139, PAL.logLight);
  fillBox(g, 30, 26, 137, 58, 28, 139, PAL.logLight);
  clothParts.push(Object.freeze({
    position: Object.freeze([toX(44), toY(38.5), toZ(138.2)]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
    tint: PAL.peltTan,
    pin: 'top',
    amplitude: 0.04,
    phase: 0.2,
  }));

  // Cozy Timber Hunting Hound Kennel on South-East Porch (x = 122..144, z = 134..145, y = 21..40)
  fillBox(g, 124, 21, 135, 142, 32, 144, PAL.logMid);
  clearBox(g, 127, 21, 137, 139, 30, 142);
  clearBox(g, 130, 21, 142, 136, 29, 145); // arched hound doorway
  for (let d = 0; d <= 8; d++) {
    fillBox(g, 122 + d, 32 + d, 134, 144 - d, 33 + d, 145, d % 2 === 0 ? PAL.roofDark : PAL.roofMid);
  }

  // Cantilevered Forged-Iron Bow-and-Arrow Hunter Signboard on South-West Porch Post (kineticParts)
  fillBox(g, 10, 62, 143, 23, 64, 145, PAL.ironDark, MAT_METAL);
  fillBox(g, 13, 52, 144, 14, 62, 144, PAL.ironDark, MAT_METAL);
  fillBox(g, 19, 52, 144, 20, 62, 144, PAL.ironDark, MAT_METAL);
  fillBox(g, 11, 50, 143, 22, 57, 145, PAL.timberDark);
  fillBox(g, 13, 52, 142, 20, 55, 146, PAL.antlerBone);

  // West Exterior Covered Split-Firewood Rack under Eave (x = 11..19, z = 44..108, y = 16..42)
  fillBox(g, 12, 16, 44, 19, 20, 108, PAL.foundMid);
  fillBox(g, 13, 21, 46, 19, 36, 106, (x, y, z) =>
    (Math.floor(y / 3) + Math.floor(z / 4)) % 2 === 0 ? PAL.logLight : PAL.logMid);
  fillBox(g, 11, 38, 44, 19, 41, 108, PAL.roofDark);
}

/**
 * 2. Two-Story Heavy-Log Mortise-and-Tenon Lodge Walls, Corner Notches, Windows, Antler Crest & East Stone Chimney
 */
function buildLogWallsWindowsAndChimney(g, glassPanes, clothParts) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  const stoneQuoinPaint = qPaint('ashlar', PAL.stoneQuoin, 16);
  const logLightPaint = qPaint('timber', PAL.logLight, 16);
  const logMidPaint = qPaint('timber', PAL.logMid, 16);
  const timberDarkPaint = qPaint('timber', PAL.timberDark, 8);

  // Two-Story Heavy-Log Walls (y = 21..118, rough-stone wainscot y = 21..34, horizontal round logs y = 35..118)
  for (let y = 21; y <= PLATE; y++) {
    const isStoneBase = y <= 34;
    const isLogGroove = !isStoneBase && (y - 35) % 8 === 0;
    const wallFn = (x, yy, z) => {
      if (yy === 34) return PAL.stoneLight;
      if (isStoneBase) return stoneQuoinPaint(x, yy, z);
      if (isLogGroove) return PAL.timberDark;
      return (Math.floor(yy / 8) % 2 === 0) ? logLightPaint(x, yy, z) : logMidPaint(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn);
  }

  // Signature Interlocked Corner Log-Tail Notches projecting 5 voxels beyond ALL 4 corners (y = 35..118)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    // Stone corner buttress quoins on lower wainscot y = 21..34
    fillBox(g, sx < 0 ? cx - 4 : cx - 1, 21, sz < 0 ? cz - 4 : cz - 1,
      sx < 0 ? cx + 1 : cx + 4, 34, sz < 0 ? cz + 1 : cz + 4, PAL.stoneQuoin);
    // Alternating notched log tails y = 35..118
    for (let y = 35; y <= PLATE; y += 4) {
      const logEnd = (Math.floor(y / 4) % 2 === 0) ? 5 : 4;
      fillBox(g, sx < 0 ? cx - logEnd : cx, y + 1, cz - 1, sx < 0 ? cx : cx + logEnd, y + 3, cz + 1, PAL.logLight);
      fillBox(g, cx - 1, y + 1, sz < 0 ? cz - logEnd : cz, cx + 1, y + 3, sz < 0 ? cz : cz + logEnd, PAL.logMid);
    }
  }

  // Vertical Heavy Timber Wall Pilasters & Mid-Level Overhanging Log Stringcourse (all 4 facades)
  const frontStamp = wallFrame(g, 'front', z1);
  const rearStamp = wallFrame(g, 'rear', z0);
  for (const px of [48, 72, 108, 132]) {
    steppedPier(frontStamp, { center: px, base: 21, spring: 70, half: 2, stone: timberDarkPaint, trim: PAL.stoneLight });
    steppedPier(rearStamp, { center: px, base: 21, spring: 70, half: 2, stone: timberDarkPaint, trim: PAL.stoneLight });
    fillBox(g, px - 2, 21, z0 - 3, px + 2, PLATE, z0, PAL.timberDark);
    fillBox(g, px - 2, 21, z1, px + 2, PLATE, z1 + 3, PAL.timberDark);
  }
  for (const pz of [48, 76, 104]) {
    fillBox(g, x0 - 3, 21, pz - 2, x0, PLATE, pz + 2, PAL.timberDark);
    fillBox(g, x1, 21, pz - 2, x1 + 3, PLATE, pz + 2, PAL.timberDark);
  }
  // Projecting log-beam waist belt & carved timber brackets at Floor 1 (y = 70..73)
  fillBox(g, x0 - 3, 71, z0 - 3, x1 + 3, 73, z0, PAL.timberDark);
  fillBox(g, x0 - 3, 71, z1, x1 + 3, 73, z1 + 3, PAL.timberDark);
  fillBox(g, x0 - 3, 71, z0 - 3, x0, 73, z1 + 3, PAL.timberDark);
  fillBox(g, x1, 71, z0 - 3, x1 + 3, 73, z1 + 3, PAL.timberDark);

  // Upper-Floor South Timber Balcony Deck & Log Railings overlooking Porch (x = 52..128, z = 133..145, y = 72..86)
  fillBox(g, 52, 72, 133, 128, 73, 145, PAL.floorOakA);
  fillBox(g, 52, 85, 143, 128, 87, 145, PAL.logLight);
  fillBox(g, 52, 85, 133, 54, 87, 145, PAL.logLight);
  fillBox(g, 126, 85, 133, 128, 87, 145, PAL.logLight);
  for (let bx = 54; bx <= 126; bx += 6) {
    fillBox(g, bx, 74, 143, bx + 1, 84, 145, PAL.timberDark);
  }

  // East-Wall Great Rough-Stone Lodge Fireplace & Real Continuous Hollow Through-Flue Chimney (y = 16..184)
  for (let y = 16; y <= 180; y++) {
    const reach = y < 72 ? 9 : y < 118 ? 7 : 6;
    const zHalf = y < 72 ? 12 : y < 118 ? 9 : 8;
    const isBand = y === 34 || y === 72 || y === 118 || y === 164 || y === 178;
    fillBox(g, x1 - 5, y, CZ - zHalf, x1 + reach, y, CZ + zHalf, (x, yy, z) =>
      isBand ? PAL.stoneLight : blockTone(PAL.stoneQuoin, x, yy, z, 0.06));
  }
  // Chimney stone vent piers & rain cap (y = 181..184)
  for (const [ox, oz] of [[x1 - 2, CZ - 7], [x1 + 4, CZ - 7], [x1 - 2, CZ + 6], [x1 + 4, CZ + 6]]) {
    fillBox(g, ox, 181, oz, ox + 1, 183, oz + 1, PAL.stoneLight);
  }
  fillBox(g, x1 - 3, 184, CZ - 8, x1 + 6, 184, CZ + 8, PAL.stoneLight);
  // Open Ground-Floor Lodge Fireplace Firebox facing West into Hunting Hall (x = 153..163, z = 69..83, y = 21..41)
  clearBox(g, 152, 21, 69, 163, 41, 83);
  fillBox(g, 157, 21, 71, 161, 25, 81, PAL.hearthFlame, MAT_LAMP);
  fillBox(g, 151, 41, 67, 155, 44, 85, PAL.timberDark); // heavy hewn-oak mantelpiece
  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 40) straight out chimney top (y = 183)!
  clearBox(g, 159, 40, 73, 164, 183, 79);

  // South Main Timber Lodge Doorway (x = 76..104, y = 21..56, 1.75m x 2.25m)
  clearBox(g, 76, 21, z1 - 5, 104, 56, z1 + 4);
  fillBox(g, 73, 21, z1 - 1, 75, 58, z1 + 3, PAL.timberDark);
  fillBox(g, 105, 21, z1 - 1, 107, 58, z1 + 3, PAL.timberDark);
  fillBox(g, 72, 57, z1 - 1, 108, 61, z1 + 4, PAL.timberDark);
  // Brass-mounted trophy antler plaque over doorway lintel (y = 62..68)
  fillBox(g, 84, 61, z1 + 4, 96, 67, z1 + 5, PAL.timberDark);
  for (let a = 0; a < 9; a++) {
    setVox(g, 87 - a, 64 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone);
    setVox(g, 93 + a, 64 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone);
    if (a === 4 || a === 7) {
      fillBox(g, 87 - a, 65 + Math.floor(a * 0.6), z1 + 6, 87 - a, 68 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone);
      fillBox(g, 93 + a, 65 + Math.floor(a * 0.6), z1 + 6, 93 + a, 68 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone);
    }
  }
  // South Balcony Loft Doorway (x = 80..100, y = 74..106)
  clearBox(g, 80, 74, z1 - 5, 100, 106, z1 + 4);
  fillBox(g, 78, 74, z1 - 1, 79, 108, z1 + 3, PAL.timberDark);
  fillBox(g, 101, 74, z1 - 1, 102, 108, z1 + 3, PAL.timberDark);
  fillBox(g, 77, 107, z1 - 1, 103, 109, z1 + 4, PAL.timberDark);

  // Deep-Recessed Warm-Glow Mullioned Timber Windows with Forest-Green Shutters on ALL 4 Facades (16 glassPanes)
  const lodgeWindows = [
    // South Ground & Loft
    { side: 'front', x: 35, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 60, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 120, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 145, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 35, z: z1, y0: 84, y1: 102, hw: 6 },
    { side: 'front', x: 145, z: z1, y0: 84, y1: 102, hw: 6 },
    // North Ground & Loft
    { side: 'rear', x: 35, z: z0, y0: 38, y1: 56, hw: 6 },
    { side: 'rear', x: 90, z: z0, y0: 38, y1: 58, hw: 9 },
    { side: 'rear', x: 145, z: z0, y0: 38, y1: 56, hw: 6 },
    { side: 'rear', x: 35, z: z0, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 90, z: z0, y0: 84, y1: 104, hw: 9 },
    { side: 'rear', x: 145, z: z0, y0: 84, y1: 102, hw: 6 },
    // West Ground & Loft
    { side: 'left', x: x0, z: 34, y0: 44, y1: 60, hw: 6 },
    { side: 'left', x: x0, z: 118, y0: 44, y1: 60, hw: 6 },
    { side: 'left', x: x0, z: 62, y0: 84, y1: 102, hw: 7 },
    { side: 'left', x: x0, z: 90, y0: 84, y1: 102, hw: 7 },
    // East Ground & Loft flanking Stone Chimney
    { side: 'right', x: x1, z: 34, y0: 38, y1: 56, hw: 6 },
    { side: 'right', x: x1, z: 118, y0: 38, y1: 56, hw: 6 },
    { side: 'right', x: x1, z: 34, y0: 84, y1: 102, hw: 6 },
    { side: 'right', x: x1, z: 118, y0: 84, y1: 102, hw: 6 },
  ];

  for (const w of lodgeWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, w.y0, w.z - 5, w.x + w.hw, w.y1, w.z + 5);
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z - 1, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 4, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z - 1, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 4, PAL.timberDark);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.timberDark);
      fillBox(g, w.x - w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, w.x + w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, PAL.timberDark);
      // Forest-green wooden shutters flanking window
      fillBox(g, w.x - w.hw - 4, w.y0, w.z + dir * 1, w.x - w.hw - 1, w.y1, w.z + dir * 2, PAL.shutterGreen);
      fillBox(g, w.x + w.hw + 1, w.y0, w.z + dir * 1, w.x + w.hw + 4, w.y1, w.z + dir * 2, PAL.shutterGreen);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(w.z - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffe4ad,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, w.y0, w.z - w.hw, w.x + 5, w.y1, w.z + w.hw);
      fillBox(g, w.x - 1, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 4, w.y0 - 1, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x - 1, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 4, w.y1 + 3, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.timberDark);
      fillBox(g, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z - w.hw, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z + w.hw, PAL.timberDark);
      fillBox(g, w.x + dir * 1, w.y0, w.z - w.hw - 4, w.x + dir * 2, w.y1, w.z - w.hw - 1, PAL.shutterGreen);
      fillBox(g, w.x + dir * 1, w.y0, w.z + w.hw + 1, w.x + dir * 2, w.y1, w.z + w.hw + 4, PAL.shutterGreen);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.6), toY((w.y0 + w.y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffe4ad,
      }));
    }
  }

  // Forest-green Hunter Guild Banners & Stretched Hide Pennants (`clothParts`)
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(68), toY(98), toZ(145.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.06,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(112), toY(98), toZ(145.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toX(72), toY(96), toZ(z0 - 4.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: PAL.peltCream,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(108), toY(96), toZ(z0 - 4.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: PAL.peltTan,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.3,
    })
  );
}

/**
 * 3. Walkable Lodge Interior: Taxidermy Workbench, Weapon Rack, Tanning Barrels, Solid Stair & Loft Trophy Gallery
 */
function buildLodgeInteriorAndLoft(g) {
  // Floor 1 Trophy & Pelt Gallery Loft Deck (y = 71..72)
  fillBox(g, 25, 71, 25, 155, FLOOR2_Y, 127, (x, y, z) =>
    y === 71 ? PAL.timberDark : ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));

  // Solid Dark-Oak Staircase climbing from Floor 0 (y = 20) to Floor 1 Loft (y = 72) along East-Interior Bay
  clearBox(g, 132, 71, 46, 148, 73, 78);
  for (let step = 0; step < 26; step++) {
    const sy = 21 + step * 2;
    const sz = 108 - Math.floor(step * 2.2);
    fillBox(g, 133, sy - 1, sz - 2, 146, sy, sz, PAL.logMid);
    fillBox(g, 131, sy, sz - 1, 132, sy + 11, sz, PAL.timberDark);
  }
  // Safety log railing around Floor 1 stairwell opening
  fillBox(g, 130, 84, 46, 131, 86, 78, PAL.logLight);
  for (let bz = 48; bz <= 76; bz += 6) {
    fillBox(g, 130, 73, bz, 131, 83, bz + 1, PAL.timberDark);
  }

  // Floor 0 Central Taxidermy Workbench & Specimen Armature (x = 64..108, z = 68..84)
  fillBox(g, 66, 33, 70, 106, 34, 82, PAL.logLight);
  for (const [lx, lz] of [[68, 71], [104, 71], [68, 80], [104, 80]]) {
    fillBox(g, lx, 21, lz, lx + 2, 32, lz + 2, PAL.timberDark);
  }
  // Brass taxidermy lamp & mounted antler specimen on bench
  fillBox(g, 74, 35, 75, 76, 37, 77, PAL.brassGold, MAT_METAL);
  setVox(g, 75, 38, 76, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 90, 35, 74, 98, 42, 78, PAL.peltTan);
  fillBox(g, 92, 43, 75, 96, 46, 77, PAL.antlerBone);

  // Floor 0 North Wall Hunter Bow, Spear & Crossbow Rack (x = 46..122, z = 25..30)
  fillBox(g, 48, 21, 25, 120, 32, 30, PAL.timberDark);
  fillBox(g, 48, 48, 25, 120, 50, 27, PAL.timberDark);
  for (let wx = 54; wx <= 114; wx += 10) {
    fillBox(g, wx, 33, 26, wx + 1, 56, 26, PAL.logLight);
    fillBox(g, wx - 1, 55, 26, wx + 2, 59, 27, PAL.ironSteel, MAT_METAL);
  }
  // Alum Tanning Barrels in North-West Corner (x = 28..42, z = 32..56)
  for (const bz of [36, 50]) {
    fillBox(g, 30, 21, bz - 4, 38, 35, bz + 4, PAL.logMid);
    fillBox(g, 30, 25, bz - 4, 38, 26, bz + 4, PAL.ironDark, MAT_METAL);
    fillBox(g, 30, 31, bz - 4, 38, 32, bz + 4, PAL.ironDark, MAT_METAL);
  }

  // Floor 1 Trophy Gallery Display Pedestals & Mounted Wall Plaques (y = 73..108)
  for (const px of [56, 90, 118]) {
    fillBox(g, px - 5, 73, 30, px + 5, 86, 40, PAL.timberDark);
    fillBox(g, px - 4, 87, 31, px + 4, 93, 39, PAL.peltCream);
    fillBox(g, px - 2, 94, 33, px + 2, 99, 37, PAL.antlerBone);
  }
}

/**
 * 4. Steep Cedar-Shake Gable Roof, Overhanging Log Purlins & Giant South Gable Stag Antler Crest
 */
function buildCedarRoofAndGableAntlers(g) {
  const rx0 = 12;
  const rx1 = 168;
  const ridgeX = CX; // 90 -> North-South gable ridge so South facade has a monumental triangular gable!

  // Steep Cedar-Shake Gable Roof sloping East & West from ridgeX = 90 (z = 12..148, y = 114..168)
  for (let dx = -78; dx <= 78; dx++) {
    const gx = ridgeX + dx;
    const adx = Math.abs(dx);
    const ry = 166 - Math.floor(adx * 0.68);
    for (let gz = 12; gz <= 148; gz++) {
      // Leave clean clearance around the East stone chimney stack (x = 155..167, z = 67..85)
      if (gx >= 154 && gx <= 168 && gz >= 66 && gz <= 86) continue;
      setVox(g, gx, ry - 1, gz, PAL.timberDark);
      const isBarge = gz <= 14 || gz >= 146;
      const isRib = (gz - 12) % 16 === 0;
      const col = isBarge ? PAL.roofRidge : (isRib ? PAL.roofMid : PAL.roofDark);
      setVox(g, gx, ry, gz, col);
      if (isRib || adx === 78) {
        setVox(g, gx, ry + 1, gz, PAL.roofMid);
      }
    }
  }

  // Sculpted Log & Timber Gable Pediments (North z = 20..24, South z = 128..132)
  for (const gz of [20, 128]) {
    for (let dx = -68; dx <= 68; dx++) {
      const gx = ridgeX + dx;
      const topY = 164 - Math.floor(Math.abs(dx) * 0.68);
      for (let y = PLATE + 1; y <= topY; y++) {
        const isTimber = Math.abs(dx) <= 2 || Math.abs(dx) % 20 <= 1 || y === 138;
        fillBox(g, gx, y, gz, gx, y, gz + 4, isTimber ? PAL.timberDark : PAL.logLight);
      }
    }
  }

  // Heavy Ridge Log Beam & Crossed Nordic-Style Timber Gable Finials (y = 166..176)
  fillBox(g, ridgeX - 2, 166, 12, ridgeX + 2, 169, 148, PAL.roofRidge);
  for (const fz of [14, 146]) {
    for (let k = 0; k < 8; k++) {
      setVox(g, ridgeX - k, 167 + k, fz, PAL.timberDark);
      setVox(g, ridgeX + k, 167 + k, fz, PAL.timberDark);
    }
  }

  // MONUMENTAL SCULPTED BONE-IVORY STAG ANTLER CREST on South Gable Wall (z = 133..139, y = 124..152)
  fillBox(g, CX - 7, 126, 133, CX + 7, 140, 135, PAL.timberDark);
  fillBox(g, CX - 5, 128, 135, CX + 5, 138, 136, PAL.bannerGreen);
  // Sculpted stag skull & sweeping branched antlers
  fillBox(g, CX - 2, 130, 136, CX + 2, 136, 138, PAL.antlerBone);
  for (let s = 1; s <= 18; s++) {
    const ay = 136 + Math.round(s * 0.72);
    const az = 138 - Math.floor(s / 6);
    fillBox(g, CX - 2 - s, ay, az, CX - 1 - s, ay + 1, az + 1, PAL.antlerBone);
    fillBox(g, CX + 1 + s, ay, az, CX + 2 + s, ay + 1, az + 1, PAL.antlerBone);
    // Upward antler tines along main sweeping beams
    if (s === 6 || s === 11 || s === 16) {
      fillBox(g, CX - 2 - s, ay + 1, az, CX - 1 - s, ay + 6, az + 1, PAL.antlerBone);
      fillBox(g, CX + 1 + s, ay + 1, az, CX + 2 + s, ay + 6, az + 1, PAL.antlerBone);
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndPorch(g, clothParts);
  buildLogWallsWindowsAndChimney(g, glassPanes, clothParts);
  buildLodgeInteriorAndLoft(g);
  buildCedarRoofAndGableAntlers(g);

  ctx.inspectGrid?.(g, 'root');

  const kineticParts = Object.freeze([
    Object.freeze({
      id: 'southwest_hunter_bow_signboard',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(16.5), toY(62), toZ(144)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.07,
      frequencyHz: 0.44,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: [],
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
    h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.kineticParts = Object.freeze([]);
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_taxidermy_lodge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
  }),
  Object.freeze({
    id: 'sock_taxidermy_lodge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hunter_taxidermy_lodge_station',
      kind: 'station',
      domain: 'hunter_taxidermy',
      socket: 'sock_taxidermy_lodge_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_taxidermy_and_hearth_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_taxidermy_and_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_taxidermy_and_hearth_hall","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":6.375},{"roomId":"ground_taxidermy_and_hearth_hall_alcove","floorId":0,"floorY":0,"ceiling":6.375,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_ground_taxidermy_and_hearth_hall_alcove","kind":"doorway","from":"ground_taxidermy_and_hearth_hall","to":"ground_taxidermy_and_hearth_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"ground_taxidermy_and_hearth_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_taxidermy_and_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
