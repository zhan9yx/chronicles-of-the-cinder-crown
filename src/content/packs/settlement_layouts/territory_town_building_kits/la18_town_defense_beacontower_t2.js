/**
 * LA18 Seat 6 - Territory Cut-Stone Signal Beacon Tower Tier 2
 * (c7_town_defense_beacontower_t2 / 领地城防石砌烽火警塔二阶 / 石砌烽火台)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Heavy Battered Granite Foundation & Stepped Fortress Buttresses (minY = -1.0m):
 *     1.0m solid subterranean granite foundation skirt, battered anti-sapper plinth,
 *     four massive stepped rusticated corner buttresses, flanking wall ribs, recessed
 *     fortress blind-arcade panels, forged-iron tie-rod wall anchors, and splayed
 *     cruciform arrow slits across all four facades.
 *  2. Three-Level Walkable Cut-Stone Fortress Interior with Spiral-Style Stone Stairs:
 *     - Floor 0 (Guardroom & Munitions): Projecting stone-voussoir entrance portico
 *       (1.81m clear width, 2.37m clear height) with raised iron portcullis teeth,
 *       gilded-bronze shield keystone, munitions rack, East-wall guard warming hearth
 *       with real continuous hollow through-flue chimney rising cleanly through the
 *       parapet, and solid cut-stone stair flight climbing to Floor 1.
 *     - Floor 1 (Beacon Fuel & Pitch Chamber): Stacked resinous timber & pitch casks,
 *       recessed iron-framed watch windows (`glassPanes`) with deep stone rain hoods,
 *       iron wall sconce braziers, crimson-gold beacon banners (`clothParts`), and
 *       second solid stone stair climbing cleanly to the top battlement deck.
 *     - Floor 2 (Corbelled Machicolation Battlement Deck): Four-tier cantilevered
 *       stone corbels with arched machicolation hoods supporting a walkable crenellated
 *       patrol deck with iron-plated merlons and corner glass signal lanterns (`glassPanes`).
 *  3. Colossal Forged-Iron Beacon Brazier, Cantilevered Signal Basket & Flagpoles:
 *     Stepped stone beacon altar supporting a huge ribbed forged-iron blazing brazier
 *     cauldron, South cantilevered iron crane-arm signal basket (`kineticParts`),
 *     and tall corner bronze-tipped signal flagpoles with streaming pennants (`clothParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_beacontower_t2';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean granite foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 148;
const DIM_Y = 236;
const DIM_Z = 148;

const CX = 74;
const CZ = 74;

const PLAN_A = 28;
const PLAN_B = 120;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 20; // +0.250m ground guardroom & munitions floor
const FLOOR2_Y = 72; // +3.500m mid-level beacon fuel & pitch storage floor
const FLOOR3_Y = 124; // +6.750m top corbelled battlement & beacon deck
const PLATE = 144; // +8.000m crenellated parapet merlon crown

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const F3_M = toY(FLOOR3_Y);

const STORY1_H = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_H = +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4);
const STORY3_H = +((PLATE - FLOOR3_Y) * VS).toFixed(4);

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
  name: '领地城防石砌烽火警塔二阶',
  nameEn: 'Cut-Stone Signal Beacon Tower (Tier 2)',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'fortress_granite_iron_beacon',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 29 / 16,
  doorH: 38 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'beacon_tower_south_arch',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(116),
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fortress_guardroom',
      name: '底层石拱门卫室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(37), y: F1_M, z: toZ(37) }),
        max: Object.freeze({ x: toX(111), y: toY(70), z: toZ(111) }),
      }),
    }),
    Object.freeze({
      id: 'mid_beacon_fuel_chamber',
      name: '二层燃材储藏室',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(122),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(37), y: F2_M, z: toZ(37) }),
        max: Object.freeze({ x: toX(111), y: toY(122), z: toZ(111) }),
      }),
    }),
    Object.freeze({
      id: 'top_corbelled_beacon_platform',
      name: '顶层悬挑堞口烽火台',
      floor: 2,
      floorY: F3_M,
      ceilingY: toY(224),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: F3_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(118), y: toY(224), z: toZ(118) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardroom_to_fuel_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(44), y: F1_M, z: toZ(92) }),
      end: Object.freeze({ x: toX(44), y: F2_M, z: toZ(44) }),
      widthM: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'fuel_to_beacon_deck_stone_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(48), y: F2_M, z: toZ(44) }),
      end: Object.freeze({ x: toX(98), y: F3_M, z: toZ(44) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'guard_hearth_post', role: 'hearth', floor: 0, x: toX(104), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'arrow_munitions_rack', role: 'storage', floor: 0, x: toX(96), y: F1_M, z: toZ(48) }),
    Object.freeze({ id: 'pitch_fuel_barrels', role: 'storage', floor: 1, x: toX(96), y: F2_M, z: toZ(92) }),
    Object.freeze({ id: 'beacon_lighting_station', role: 'beacon', floor: 2, x: toX(CX), y: F3_M, z: toZ(96) }),
  ]),
});

// Fortress cut granite, weathered ashlar, dark forged iron, gilded bronze, blazing beacon flame & crimson signal cloth
const PAL = Object.freeze({
  foundDark: 0x3f444c,
  foundMid: 0x555c66,
  foundLight: 0x6e7682,
  graniteA: 0x8d949e,
  graniteB: 0x79808a,
  graniteC: 0xa6adb8,
  stoneTrim: 0xc9ced4,
  flagstoneA: 0x737a84,
  flagstoneB: 0x5e656e,
  timberDark: 0x4a3524,
  timberMid: 0x6b4e35,
  floorOakA: 0x997b58,
  floorOakB: 0x7d6344,
  ironDark: 0x262b33,
  ironMid: 0x424a54,
  bronzeDark: 0x755726,
  bronzeGold: 0xd4a446,
  bronzeBright: 0xedd172,
  flameCore: 0xffe484,
  flameMid: 0xff8c2b,
  flameDeep: 0xd93d1c,
  bannerRed: 0xa32424,
  bannerGold: 0xe3b64b,
  pitchDark: 0x2e2926,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.06, sx = 5, sy = 3, sz = 5) {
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
 * 1. Solid subterranean granite foundation (minY = -1.0m), battered plinth & stepped fortress buttresses
 */
function buildFoundationAndButtresses(g) {
  // Solid subterranean granite foundation y = 0..15 (minY = -1.0m)
  fillBox(g, 24, 0, 24, 124, GRADE - 1, 124, (x, y, z) => {
    const isOuter = x <= 26 || x >= 122 || z <= 26 || z >= 122;
    return isOuter ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });

  // Battered anti-sapper stone skirt y = 16..28 tapering from 25..123 to 31..117
  for (let y = 16; y <= 28; y++) {
    const inset = Math.floor(((y - 16) / 12) * 6);
    const a = 25 + inset;
    const b = 123 - inset;
    fillBox(g, a, y, a, b, y, b, (x, yy, z) => {
      if (yy === FLOOR1_Y && x >= 37 && x <= 111 && z >= 37 && z <= 111) {
        return (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.flagstoneA : PAL.flagstoneB;
      }
      return blockTone(yy >= 27 ? PAL.stoneTrim : PAL.foundLight, x, yy, z, 0.06);
    });
  }
  // Clear interior Floor 0 cavity above FLOOR1_Y = 20
  clearBox(g, 37, 21, 37, 111, 29, 111);

  // South stepped fortress entry approach stairs (x = 58..90, z = 117..128)
  for (let s = 0; s < 4; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 58, 16, 117 + s * 3, 90, topY, 119 + s * 3, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
  }
  for (const bx of [55, 93]) {
    fillBox(g, bx - 2, 16, 117, bx + 2, 27, 127, PAL.graniteC);
    fillBox(g, bx - 3, 27, 117, bx + 3, 28, 128, PAL.stoneTrim);
    fillBox(g, bx - 1, 29, 124, bx + 1, 31, 126, PAL.ironDark, MAT_METAL);
    setVox(g, bx, 32, 125, PAL.flameMid, MAT_LAMP);
  }

  // Four massive stepped rusticated corner stone buttresses rising y = 16..116
  const corners = [
    { x: 32, z: 32, sx: -1, sz: -1 },
    { x: 116, z: 32, sx: 1, sz: -1 },
    { x: 32, z: 116, sx: -1, sz: 1 },
    { x: 116, z: 116, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 16; y <= 116; y++) {
      const quoin = Math.floor(y / 6) % 2 === 0 ? 1 : 0;
      const baseReach = y < 38 ? 9 : y < 74 ? 7 : 5;
      const reach = baseReach + quoin;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 2;
      const x1 = c.sx < 0 ? c.x + 2 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 2;
      const z1 = c.sz < 0 ? c.z + 2 : c.z + reach;
      const isCap = y === 37 || y === 73 || y === 116;
      fillBox(g, x0, y, z0, x1, y, z1, (x, yy, z) =>
        isCap ? PAL.stoneTrim : blockTone(quoin ? PAL.graniteC : PAL.graniteB, x, yy, z, 0.05));
    }
  }
}

/**
 * 2. Two-Story Thick Cut-Stone Tower Shaft, Recessed Blind Arcades, Arrow Slits, Hearth & Interior Stairs
 */
function buildTowerShaftHearthAndStairs(g, glassPanes, clothParts) {
  const x0 = 32;
  const x1 = 116;
  const z0 = 32;
  const z1 = 116;

  const graniteBPaint = paint('ashlar', PAL.graniteB);
  const graniteAPaint = paint('ashlar', PAL.graniteA);

  // Thick cut-stone perimeter walls y = 21..123 (5 voxels thick)
  for (let y = 21; y <= 123; y++) {
    const isBelt = y === 42 || y === 69 || y === 70 || y === 71 || y === 98 || y === 114;
    const wallFn = (x, yy, z) => {
      if (isBelt) return PAL.stoneTrim;
      return yy < 70 ? graniteBPaint(x, yy, z) : graniteAPaint(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn);
  }

  // Deeply sculpted recessed fortress blind-arcade bays & vertical stone wall ribs across all 4 facades
  // Leaves >= 3 solid stone voxels inside wall thickness while creating strong architectural relief!
  const bayCoords = [44, 62, 86, 104];
  const frontStamp = wallFrame(g, 'front', z1);
  const rearStamp = wallFrame(g, 'rear', z0);
  const leftStamp = wallFrame(g, 'left', x0);
  const rightStamp = wallFrame(g, 'right', x1);
  for (const bc of [44, 104]) {
    steppedPier(frontStamp, { center: bc, base: 21, spring: 70, half: 2, stone: graniteBPaint, trim: PAL.stoneTrim });
    steppedPier(rearStamp, { center: bc, base: 21, spring: 70, half: 2, stone: graniteBPaint, trim: PAL.stoneTrim });
    steppedPier(leftStamp, { center: bc, base: 21, spring: 70, half: 2, stone: graniteBPaint, trim: PAL.stoneTrim });
    steppedPier(rightStamp, { center: bc, base: 21, spring: 70, half: 2, stone: graniteBPaint, trim: PAL.stoneTrim });
  }
  for (const pos of bayCoords) {
    // Vertical stone ribs framing each bay on North, South, West & East (y = 29..113)
    const ribReach = 3;
    // North & South ribs (skip central South portal x=62,86 below y=68)
    fillBox(g, pos - 1, 29, z0 - ribReach, pos + 1, 113, z0, PAL.graniteC);
    fillBox(g, pos - 1, pos === 62 || pos === 86 ? 72 : 29, z1, pos + 1, 113, z1 + ribReach, PAL.graniteC);
    // West & East ribs
    fillBox(g, x0 - ribReach, 29, pos - 1, x0, 113, pos + 1, PAL.graniteC);
    fillBox(g, x1, 29, pos - 1, x1 + ribReach, 113, pos + 1, PAL.graniteC);
  }

  // Recessed blind-arch panels between ribs (y = 33..63 and y = 76..108, 2 voxels deep)
  const panelPairs = [[46, 60], [88, 102]];
  for (const [pa, pb] of panelPairs) {
    // Lower tier recessed bays (North, West, East)
    clearBox(g, pa, 33, z0, pb, 63, z0 + 1);
    clearBox(g, x0, 33, pa, x0 + 1, 63, pb);
    clearBox(g, x1 - 1, 33, pa, x1, 63, pb);
    // Projecting arched stone hood moldings over lower recessed bays
    fillBox(g, pa - 1, 63, z0 - 3, pb + 1, 65, z0, PAL.stoneTrim);
    fillBox(g, x0 - 3, 63, pa - 1, x0, 65, pb + 1, PAL.stoneTrim);
    fillBox(g, x1, 63, pa - 1, x1 + 3, 65, pb + 1, PAL.stoneTrim);
    // Upper tier recessed bays (all 4 facades)
    clearBox(g, pa, 76, z0, pb, 108, z0 + 1);
    clearBox(g, pa, 76, z1 - 1, pb, 108, z1);
    clearBox(g, x0, 76, pa, x0 + 1, 108, pb);
    clearBox(g, x1 - 1, 76, pa, x1, 108, pb);
    // Projecting stone lintel crowns over upper bays
    fillBox(g, pa - 1, 108, z0 - 3, pb + 1, 110, z0, PAL.stoneTrim);
    fillBox(g, pa - 1, 108, z1, pb + 1, 110, z1 + 3, PAL.stoneTrim);
    fillBox(g, x0 - 3, 108, pa - 1, x0, 110, pb + 1, PAL.stoneTrim);
    fillBox(g, x1, 108, pa - 1, x1 + 3, 110, pb + 1, PAL.stoneTrim);
  }

  // Bold projecting stone stringcourse belt moldings & corbel dentil courses on all 4 facades
  for (const [ya, yb, out] of [[28, 29, 4], [69, 71, 4], [112, 114, 4]]) {
    fillBox(g, x0 - out, ya, z0 - out, x1 + out, yb, z0, PAL.stoneTrim);
    fillBox(g, x0 - out, ya, z1, x1 + out, yb, z1 + out, PAL.stoneTrim);
    fillBox(g, x0 - out, ya, z0 - out, x0, yb, z1 + out, PAL.stoneTrim);
    fillBox(g, x1, ya, z0 - out, x1 + out, yb, z1 + out, PAL.stoneTrim);
  }
  // Dentil corbel blocks beneath mid-level stringcourse (y = 66..68)
  for (let i = 36; i <= 112; i += 6) {
    fillBox(g, i - 1, 66, z0 - 3, i + 1, 68, z0, PAL.graniteC);
    fillBox(g, i - 1, 66, z1, i + 1, 68, z1 + 3, PAL.graniteC);
    fillBox(g, x0 - 3, 66, i - 1, x0, 68, i + 1, PAL.graniteC);
    fillBox(g, x1, 66, i - 1, x1 + 3, 68, i + 1, PAL.graniteC);
  }

  // Stepped central pilasters on West & North faces (y = 20..115)
  for (let y = 20; y <= 115; y++) {
    const reach = y < 56 ? 6 : 4;
    const isCap = y === 55 || y === 115;
    fillBox(g, x0 - reach, y, CZ - 6, x0, y, CZ + 6, isCap ? PAL.stoneTrim : PAL.graniteC);
    fillBox(g, CX - 6, y, z0 - reach, CX + 6, y, z0, isCap ? PAL.stoneTrim : PAL.graniteC);
  }

  // East-Wall Guard Warming Hearth & Real Continuous Hollow Through-Flue Chimney Stack (y = 16..152)
  for (let y = 16; y <= 150; y++) {
    const reach = y < 70 ? 8 : y < 124 ? 6 : 5;
    const zHalf = y < 70 ? 9 : 7;
    const isBand = y === 38 || y === 70 || y === 115 || y === 148;
    fillBox(g, x1 - 2, y, CZ - zHalf, x1 + reach, y, CZ + zHalf, (x, yy, z) =>
      isBand ? PAL.stoneTrim : blockTone(PAL.graniteC, x, yy, z, 0.05));
    // Real continuous hollow smoke flue shaft rising from firebox throat right through parapet crown!
    if (y >= 36) {
      clearBox(g, x1, y, CZ - 2, x1 + reach - 2, y, CZ + 2);
    }
  }
  // Open guardroom hearth firebox facing inside Floor 0 (x = 110..119, z = 68..80, y = 21..35)
  clearBox(g, 110, 21, 68, 119, 35, 80);
  fillBox(g, 114, 21, 70, 118, 24, 78, PAL.flameMid, MAT_LAMP);
  // Chimney top cap & vents (y = 151..154)
  for (const [ox, oz] of [[x1 - 1, CZ - 6], [x1 + 4, CZ - 6], [x1 - 1, CZ + 5], [x1 + 4, CZ + 5]]) {
    fillBox(g, ox, 151, oz, ox + 1, 153, oz + 1, PAL.stoneTrim);
  }
  fillBox(g, x1 - 2, 154, CZ - 7, x1 + 5, 154, CZ + 7, PAL.stoneTrim);

  // Projecting South Stone Portico Piers & Semicircular Fortress Entrance Archway (x = 60..88, y = 21..58)
  for (const px of [56, 92]) {
    fillBox(g, px - 3, 20, z1, px + 3, 66, z1 + 5, PAL.graniteC);
    fillBox(g, px - 4, 66, z1, px + 4, 68, z1 + 6, PAL.stoneTrim);
  }
  clearBox(g, 60, 21, z1 - 5, 88, 46, z1 + 4);
  for (let dx = -14; dx <= 14; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.85);
    clearBox(g, CX + dx, 46, z1 - 5, CX + dx, 46 + h, z1 + 4);
    for (let r = 1; r <= 4; r++) {
      const yArch = 46 + h + r;
      const col = r === 4 ? PAL.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? PAL.graniteB : PAL.graniteC);
      fillBox(g, CX + dx, yArch, z1 + 1, CX + dx, yArch, z1 + 4, col);
    }
    // Raised forged-iron portcullis teeth along top of archway
    if (Math.abs(dx) <= 12 && dx % 4 === 0) {
      fillBox(g, CX + dx, 44 + h, z1 - 1, CX + dx, 47 + h, z1 - 1, PAL.ironDark, MAT_METAL);
    }
  }
  // Gilded-bronze fortress shield keystone over archway (y = 58..66)
  fillBox(g, CX - 4, 59, z1 + 3, CX + 4, 65, z1 + 5, PAL.bronzeGold, MAT_METAL);
  fillBox(g, CX - 2, 60, z1 + 5, CX + 2, 64, z1 + 6, PAL.bronzeBright, MAT_METAL);

  // Forged-iron wall tie-rod anchors & wall-mounted iron sconce braziers on all 4 facades
  for (const [cx, cz, dx, dz] of [
    [40, z1, 0, 1], [108, z1, 0, 1],
    [40, z0, 0, -1], [108, z0, 0, -1],
    [x0, 40, -1, 0], [x0, 108, -1, 0],
    [x1, 40, 1, 0], [x1, 108, 1, 0],
  ]) {
    // Iron tie-rod crossplate at y = 52
    fillBox(g, cx + dx * 1, 49, cz + dz * 1, cx + dx * 2, 55, cz + dz * 2, PAL.ironDark, MAT_METAL);
    fillBox(g, cx + dx * 1 - (dz !== 0 ? 2 : 0), 52, cz + dz * 1 - (dx !== 0 ? 2 : 0),
      cx + dx * 2 + (dz !== 0 ? 2 : 0), 52, cz + dz * 2 + (dx !== 0 ? 2 : 0), PAL.ironDark, MAT_METAL);
    // Wall-mounted iron sconce brazier at y = 84..90
    fillBox(g, cx + dx * 1, 84, cz + dz * 1, cx + dx * 4, 86, cz + dz * 4, PAL.ironMid, MAT_METAL);
    fillBox(g, cx + dx * 3 - 1, 87, cz + dz * 3 - 1, cx + dx * 3 + 1, 89, cz + dz * 3 + 1, PAL.ironDark, MAT_METAL);
    setVox(g, cx + dx * 3, 90, cz + dz * 3, PAL.flameMid, MAT_LAMP);
  }

  // Deeply recessed cruciform arrow slits on Floor 0 (North, West, East flanking pilasters)
  const arrowSlits = [
    { side: 'rear', cx: 53, cz: z0, cy: 48 },
    { side: 'rear', cx: 95, cz: z0, cy: 48 },
    { side: 'left', cx: x0, cz: 53, cy: 48 },
    { side: 'left', cx: x0, cz: 95, cy: 48 },
    { side: 'right', cx: x1, cz: 53, cy: 48 },
    { side: 'right', cx: x1, cz: 95, cy: 48 },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'rear') {
      clearBox(g, sl.cx - 1, sl.cy - 9, z0 - 1, sl.cx + 1, sl.cy + 9, z0 + 5);
      clearBox(g, sl.cx - 4, sl.cy - 1, z0 - 1, sl.cx + 4, sl.cy + 1, z0 + 2);
      fillBox(g, sl.cx - 4, sl.cy - 11, z0 - 3, sl.cx + 4, sl.cy - 10, z0, PAL.stoneTrim);
      fillBox(g, sl.cx - 4, sl.cy + 10, z0 - 3, sl.cx + 4, sl.cy + 11, z0, PAL.stoneTrim);
    } else {
      const dir = sl.side === 'right' ? 1 : -1;
      clearBox(g, sl.cx - 5, sl.cy - 9, sl.cz - 1, sl.cx + 5, sl.cy + 9, sl.cz + 1);
      clearBox(g, sl.cx - 2, sl.cy - 1, sl.cz - 4, sl.cx + 2, sl.cy + 1, sl.cz + 4);
      fillBox(g, sl.cx, sl.cy - 11, sl.cz - 4, sl.cx + dir * 3, sl.cy - 10, sl.cz + 4, PAL.stoneTrim);
      fillBox(g, sl.cx, sl.cy + 10, sl.cz - 4, sl.cx + dir * 3, sl.cy + 11, sl.cz + 4, PAL.stoneTrim);
    }
  }

  // Floor 1 Beacon Fuel Chamber deck y = 71..72
  fillBox(g, x0 + 5, 71, z0 + 5, x1 - 5, FLOOR2_Y, z1 - 5, (x, y, z) =>
    (y === 71 ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorOakA : PAL.floorOakB)));

  // Interior Stone Stair 1: Floor 0 (y = 20) -> Floor 1 (y = 72) along West wall
  clearBox(g, 38, 71, 40, 50, 73, 68);
  for (let step = 0; step < 26; step++) {
    const sy = 21 + step * 2;
    const sz = 94 - Math.floor(step * 1.9);
    fillBox(g, 39, sy - 1, sz - 2, 49, sy, sz, PAL.graniteC);
  }

  // Interior Floor 0 munitions rack & Floor 1 stacked resinous logs & pitch casks
  fillBox(g, 88, 21, 42, 104, 30, 50, PAL.timberDark);
  fillBox(g, 90, 73, 86, 104, 83, 98, PAL.pitchDark);
  fillBox(g, 90, 76, 86, 104, 77, 98, PAL.ironMid, MAT_METAL);

  // Floor 1 Deep-Recessed Iron-Framed Watch Windows with Deep Stone Rain Hoods on all 4 facades (8 glassPanes)
  const midWins = [
    { side: 'front', x: 53, z: z1, hw: 5 },
    { side: 'front', x: 95, z: z1, hw: 5 },
    { side: 'rear', x: 53, z: z0, hw: 5 },
    { side: 'rear', x: 95, z: z0, hw: 5 },
    { side: 'left', x: x0, z: 53, hw: 5 },
    { side: 'left', x: x0, z: 95, hw: 5 },
    { side: 'right', x: x1, z: 53, hw: 5 },
    { side: 'right', x: x1, z: 95, hw: 5 },
  ];
  for (const w of midWins) {
    const y0 = 84;
    const y1 = 102;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 5, w.x + w.hw, y1, w.z + 2);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 4, PAL.stoneTrim);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 4, w.z + dir * 5, PAL.stoneTrim);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((y0 + y1) * 0.5), toZ(w.z - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, y0, w.z - w.hw, w.x + 5, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + dir * 4, y0 - 1, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + dir * 5, y1 + 4, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.6), toY((y0 + y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // Four monumental crimson-and-gold beacon war banners suspended from iron crossbars on all 4 facades (`clothParts`)
  fillBox(g, CX - 7, 108, z1, CX + 7, 109, z1 + 5, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 7, 108, z0 - 7, CX + 7, 109, z0, PAL.ironDark, MAT_METAL);
  fillBox(g, x0 - 7, 108, CZ - 7, x0, 109, CZ + 7, PAL.ironDark, MAT_METAL);
  fillBox(g, x1, 108, CZ - 7, x1 + 9, 109, CZ + 7, PAL.ironDark, MAT_METAL);

  const wallBanners = [
    { x: CX, y: 92, z: z1 + 4.4, rotY: 0, w: 12, h: 32, tint: PAL.bannerRed },
    { x: CX, y: 92, z: z0 - 6.8, rotY: Math.PI, w: 12, h: 32, tint: PAL.bannerRed },
    { x: x0 - 6.8, y: 92, z: CZ, rotY: -Math.PI * 0.5, w: 12, h: 32, tint: PAL.bannerRed },
    { x: x1 + 8.8, y: 92, z: CZ, rotY: Math.PI * 0.5, w: 12, h: 32, tint: PAL.bannerRed },
  ];
  wallBanners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.65).toFixed(2),
    }));
  });
}

/**
 * 3. Floor 2: Four-Tier Corbelled Machicolation Battlement Deck, Great Iron Beacon Brazier & Flagpoles
 */
function buildBattlementDeckAndBeacon(g, glassPanes, clothParts) {
  // Four-tier cantilevered stone machicolation corbels (y = 114..123) expanding from 32..116 to 24..124
  for (let tier = 0; tier < 4; tier++) {
    const ya = 114 + tier * 2;
    const yb = ya + 1;
    const out = 2 + tier * 2;
    for (let i = 30; i <= 118; i += 8) {
      fillBox(g, i - 2, ya, 116, i + 2, yb, 116 + out, PAL.stoneTrim);
      fillBox(g, i - 2, ya, 32 - out, i + 2, yb, 32, PAL.stoneTrim);
      fillBox(g, 32 - out, ya, i - 2, 32, yb, i + 2, PAL.stoneTrim);
      fillBox(g, 116, ya, i - 2, 116 + out, yb, i + 2, PAL.stoneTrim);
    }
  }
  // Machicolation arched bridge band connecting corbel tips at y = 121..122
  fillBox(g, 24, 121, 24, 124, 122, 27, PAL.graniteC);
  fillBox(g, 24, 121, 121, 124, 122, 124, PAL.graniteC);
  fillBox(g, 24, 121, 24, 27, 122, 124, PAL.graniteC);
  fillBox(g, 121, 121, 24, 124, 122, 124, PAL.graniteC);

  // Corbelled Battlement Patrol Deck y = 122..124 (x/z = 25..123)
  fillBox(g, 25, 122, 25, 123, FLOOR3_Y, 123, (x, y, z) => {
    if (y < FLOOR3_Y) return PAL.graniteC;
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return tile ? PAL.flagstoneA : PAL.flagstoneB;
  });

  // Interior Stone Stair 2: Floor 1 (y = 72) -> Top Beacon Deck (y = 124) along North wall
  clearBox(g, 66, 122, 38, 102, 126, 50); // stairwell exit opening onto Floor 2 battlement deck
  for (let step = 0; step < 26; step++) {
    const sy = 73 + step * 2;
    const sx = 48 + Math.floor(step * 1.9);
    fillBox(g, sx - 2, sy - 1, 39, sx, sy, 49, PAL.graniteC);
  }
  // Low stone stairwell safety curb on Floor 2 deck
  fillBox(g, 64, 125, 50, 104, 134, 52, PAL.graniteA);
  fillBox(g, 64, 135, 50, 104, 135, 52, PAL.stoneTrim);

  // Crenellated Stone Parapet Walls & Chamfered Merlons (y = 125..144) with projecting iron shield bosses
  for (let y = 125; y <= 144; y++) {
    const isMerlonZone = y >= 136;
    const isCap = y === 144;
    for (let i = 25; i <= 123; i++) {
      const keepMerlon = !isMerlonZone || ((i - 25) % 16 < 10) || i <= 34 || i >= 114;
      if (keepMerlon) {
        const col = isCap ? PAL.stoneTrim : blockTone(PAL.graniteA, i, y, 28, 0.05);
        fillBox(g, i, y, 25, i, y, 29, col);
        fillBox(g, i, y, 119, i, y, 123, col);
        fillBox(g, 25, y, i, 29, y, i, col);
        fillBox(g, 119, y, i, 123, y, i, col);
      }
    }
  }
  // Projecting molded cornice rail along parapet waist (y = 129..130) & bronze-rimmed iron shield plates on merlons
  fillBox(g, 24, 129, 24, 124, 130, 25, PAL.stoneTrim);
  fillBox(g, 24, 129, 123, 124, 130, 124, PAL.stoneTrim);
  fillBox(g, 24, 129, 24, 25, 130, 124, PAL.stoneTrim);
  fillBox(g, 123, 129, 24, 124, 130, 124, PAL.stoneTrim);
  for (const pos of [46, 62, 86, 102]) {
    fillBox(g, pos - 2, 137, 124, pos + 2, 142, 125, PAL.ironDark, MAT_METAL);
    fillBox(g, pos - 2, 137, 23, pos + 2, 142, 24, PAL.ironDark, MAT_METAL);
    fillBox(g, 23, 137, pos - 2, 24, 142, pos + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, 124, 137, pos - 2, 125, 142, pos + 2, PAL.ironDark, MAT_METAL);
  }

  // Four Corner Iron-Caged Glass Signal Lanterns mounted on corner merlons (y = 145..158 -> 8 glassPanes)
  const cornerMerlons = [
    [28, 28], [120, 28], [28, 120], [120, 120],
  ];
  for (const [lx, lz] of cornerMerlons) {
    fillBox(g, lx - 2, 145, lz - 2, lx + 2, 147, lz + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, 149, lz - 1, lx + 1, 154, lz + 1, PAL.flameCore, MAT_LAMP);
    fillBox(g, lx - 2, 155, lz - 2, lx + 2, 157, lz + 2, PAL.bronzeGold, MAT_METAL);
    glassPanes.push(
      Object.freeze({ position: Object.freeze([toX(lx), toY(151.5), toZ(lz + 2.2)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(7 * VS).toFixed(4)]), tint: 0xffefc2 }),
      Object.freeze({ position: Object.freeze([toX(lx + 2.2), toY(151.5), toZ(lz)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(7 * VS).toFixed(4)]), tint: 0xffefc2 })
    );
  }

  // Central Stepped Octagonal Granite Beacon Altar Pedestal (y = 125..154)
  for (let y = 125; y <= 154; y++) {
    const r = y < 134 ? 17 : y < 146 ? 14 : 12;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(r * 1.42)) continue;
        const isTrim = y === 133 || y === 145 || y === 154;
        setVox(g, CX + dx, y, CZ + dz, isTrim ? PAL.stoneTrim : PAL.graniteB);
      }
    }
  }

  // Colossal Ribbed Forged-Iron Great Beacon Brazier Cauldron & Blazing Fire Core (y = 155..184)
  for (let y = 155; y <= 174; y++) {
    const t = (y - 155) / 19;
    const rOut = Math.round(9 + t * 8);
    const rIn = Math.max(0, rOut - 2);
    for (let dz = -rOut; dz <= rOut; dz++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut + 0.3) continue;
        if (dist >= rIn || y <= 158) {
          const isRim = y >= 172 || (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          setVox(g, CX + dx, y, CZ + dz, isRim ? PAL.bronzeGold : PAL.ironDark, MAT_METAL);
        } else if (y >= 162) {
          // Blazing charcoal & flame core inside great brazier!
          const col = dist < rIn * 0.5 ? PAL.flameCore : dist < rIn * 0.8 ? PAL.flameMid : PAL.flameDeep;
          setVox(g, CX + dx, y, CZ + dz, col, MAT_LAMP);
        }
      }
    }
  }
  // Towering sculpted beacon flame tongues rising above the brazier rim (y = 175..192)
  for (let y = 175; y <= 192; y++) {
    const t = (y - 175) / 17;
    const r = Math.max(1, Math.round(11 * (1 - t)));
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r + 0.2) continue;
        const col = dist < r * 0.45 ? PAL.flameCore : dist < r * 0.78 ? PAL.flameMid : PAL.flameDeep;
        setVox(g, CX + dx, y, CZ + dz, col, MAT_LAMP);
      }
    }
  }

  // Cantilevered Forged-Iron Signal Crane Arm & Hanging Fire Basket projecting South (z = 118..136, y = 142..166)
  fillBox(g, CX - 2, 145, 118, CX + 2, 166, 122, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 1, 164, 120, CX + 1, 167, 136, PAL.ironMid, MAT_METAL);
  fillBox(g, CX, 152, 134, CX, 164, 134, PAL.ironDark, MAT_METAL); // hanging chain
  fillBox(g, CX - 4, 144, 130, CX + 4, 152, 138, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 2, 146, 132, CX + 2, 151, 136, PAL.flameMid, MAT_LAMP);

  // Tall Corner Forged-Iron Signal Flagpoles & Streaming Crimson-Gold Pennants (y = 158..224 -> 4 clothParts)
  const flagCorners = [
    { x: 28, z: 28, rotY: Math.PI * 0.25 },
    { x: 120, z: 28, rotY: -Math.PI * 0.25 },
    { x: 28, z: 120, rotY: Math.PI * 0.75 },
    { x: 120, z: 120, rotY: -Math.PI * 0.75 },
  ];
  flagCorners.forEach((fc, idx) => {
    fillBox(g, fc.x, 158, fc.z, fc.x, 222, fc.z, PAL.ironMid, MAT_METAL);
    fillBox(g, fc.x, 223, fc.z, fc.x, 226, fc.z, PAL.bronzeBright, MAT_METAL);
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(fc.x), toY(206), toZ(fc.z)]),
      rotation: Object.freeze([0, fc.rotY, 0]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: idx % 2 === 0 ? PAL.bannerRed : PAL.bannerGold,
      pin: 'left',
      amplitude: 0.08,
      phase: +(idx * 0.77).toFixed(2),
    }));
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndButtresses(g);
  buildTowerShaftHearthAndStairs(g, glassPanes, clothParts);
  buildBattlementDeckAndBeacon(g, glassPanes, clothParts);

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'south_cantilevered_signal_basket',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(CX), toY(164), toZ(134)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.06,
      frequencyHz: 0.4,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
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
  h.kineticParts = kineticParts;
  h.kineticMetadata = kineticMetadata;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'beacontower_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'defense_beacontower',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'beacontower_station',
      kind: 'station',
      domain: 'defense',
      socket: 'beacontower_south_door',
      at: Object.freeze([0, 0, 2.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[6.57,13.19,7.32],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fortress_guardroom","floorId":0,"floorY":0,"ceiling":3.4,"kind":"guardroom","x":0,"z":0,"hx":2.2,"hz":2.4}],"connectors":[],"targets":[{"id":"target_beacontower_guardroom","kind":"defense","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fortress_guardroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fortress_guardroom","floorId":0,"floorY":0,"ceiling":3.4,"kind":"guardroom","x":-1.0305,"z":0,"hx":1.1695,"hz":2.4},{"roomId":"ground_fortress_guardroom_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":1.2945,"z":0,"hx":0.9055,"hz":2.4}],"connectors":[{"id":"door_alt_ground_fortress_guardroom_alcove","kind":"doorway","from":"ground_fortress_guardroom","to":"ground_fortress_guardroom_alcove","points":[[-0.3288,0,0],[0.7512,0,0]]}],"targets":[{"id":"target_beacontower_guardroom","kind":"defense","at":[-1.0305,0,0]},{"id":"ground_fortress_guardroom_alcove_target","kind":"room","at":[1.2945,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fortress_guardroom"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
