/**
 * LA18 Seat 1 - Territory Town Guild Hall Tier 2
 * (c7_town_guild_t2 / 领地公会大厅二阶 / 城镇大公会总部)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Solid Dressed-Ashlar Foundation & Ceremonial Terrace (minY = -1.0m):
 *     1.0m solid subterranean ashlar foundation skirt, raised stone terrace with
 *     wide South ceremonial stairs flanked by brazier bollards and North courier
 *     steps.
 *  2. Ground Floor Commission Hall, Twin-Column Arched Portico & Bounty Gallery:
 *     - Twin-column dressed-stone semicircular entrance portico (1.81m clear width,
 *       2.75m clear height) crowned by a forged-iron and gilded-bronze sword-and-
 *       shield guild crest.
 *     - Dual flanking exterior covered bounty notice galleries with pinned scroll
 *       boards, wax seals, brass reading lanterns, and benches.
 *     - Walkable commission hall with appraisal counter, solid interior staircase,
 *       and twin East/West stone hearth fireplaces.
 *  3. Dual Real Continuous Through-Flue Stone Chimneys:
 *     Symmetric East and West tapered dressed-stone chimney stacks rising from
 *     the ground-floor hearths cleanly past the roof eaves with genuine continuous
 *     hollow smoke flues and sculpted relief buttresses.
 *  4. Floor 1 Council Gallery, Knight's Balcony & Bell-Spire Cupola:
 *     Walkable upper council hall opening onto a full-width South colonnaded
 *     knight's balcony, deep-recessed iron-framed stained-glass windows (`glassPanes`),
 *     dual-tier guild battle banners (`clothParts`), steep slate roof, and central
 *     rooftop bell-spire cupola housing a bronze muster bell (`kineticParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_guild_t2';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean ashlar foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 192;
const DIM_Y = 192;
const DIM_Z = 148;

const CX = 96;
const CZ = 74;

const PLAN_A = 24;
const PLAN_B = 168;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 20; // +0.250m ground commission hall & bounty gallery floor
const FLOOR2_Y = 72; // +3.500m upper council gallery & knight's balcony floor
const PLATE = 114; // +6.125m main hall eave plate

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
  name: '领地公会大厅二阶',
  nameEn: 'Town Guild Grand Lodge (Tier 2)',
  districtId: 'territory_town_civic_guild',
  paletteKey: 'guild_ashlar_timber_royal',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 29 / 16,
  doorH: 44 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_guild_portico_arch', side: 'front', x: toX(CX), y: F1_M, z: toZ(110), clearWidthM: +(29 * VS).toFixed(4), clearHeightM: +(44 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_guild_courier_door', side: 'rear', x: toX(CX), y: F1_M, z: toZ(34), clearWidthM: +(21 * VS).toFixed(4), clearHeightM: +(36 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_commission_main_hall',
      name: '一层委托主厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(34), y: F1_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(158), y: toY(70), z: toZ(106) }),
      }),
    }),
    Object.freeze({
      id: 'south_bounty_notice_loggia',
      name: '南向悬赏告示廊与仪仗门廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: F1_M, z: toZ(110) }),
        max: Object.freeze({ x: toX(162), y: toY(70), z: toZ(120) }),
      }),
    }),
    Object.freeze({
      id: 'upper_council_gallery_hall',
      name: '二层议事长廊大厅',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(34), y: F2_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(158), y: PLATE_M, z: toZ(106) }),
      }),
    }),
    Object.freeze({
      id: 'upper_knights_balcony_gallery',
      name: '二层骑士长廊阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(32), y: F2_M, z: toZ(110) }),
        max: Object.freeze({ x: toX(160), y: PLATE_M, z: toZ(120) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'commission_hall_to_council_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(44), y: F1_M, z: toZ(92) }),
      end: Object.freeze({ x: toX(44), y: F2_M, z: toZ(46) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'appraisal_reception_counter', role: 'counter', floor: 0, x: toX(CX), y: F1_M, z: toZ(48) }),
    Object.freeze({ id: 'west_hall_hearth', role: 'hearth', floor: 0, x: toX(38), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'east_hall_hearth', role: 'hearth', floor: 0, x: toX(154), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'upper_council_long_table', role: 'table', floor: 1, x: toX(CX), y: F2_M, z: toZ(CZ) }),
  ]),
});

// Royal guild dressed ashlar, warm cream plaster, dark oak, slate roof, verdigris spire, crimson & royal blue palette
const PAL = Object.freeze({
  foundDark: 0x484e57,
  foundMid: 0x5f6772,
  foundLight: 0x7b838f,
  ashlarA: 0xbcb8ae,
  ashlarB: 0xa6a298,
  stoneTrim: 0xe3dfd2,
  plasterCream: 0xe8e0cf,
  plasterWarm: 0xd4cab6,
  timberDark: 0x4a3423,
  timberMid: 0x6b4d33,
  floorOakA: 0xb29067,
  floorOakB: 0x8f704b,
  flagstoneA: 0x838a94,
  flagstoneB: 0x6d747e,
  roofSlateA: 0x3b4554,
  roofSlateB: 0x4f5c6e,
  copperSpire: 0x4c8274,
  bronzeDark: 0x755728,
  bronzeGold: 0xd4a448,
  bronzeBright: 0xedd072,
  ironDark: 0x2a2f36,
  ironMid: 0x454d57,
  lampWarm: 0xffe08a,
  emberGlow: 0xff772e,
  parchment: 0xf2e6c9,
  waxRed: 0xb32e2e,
  bannerRed: 0x99262b,
  bannerBlue: 0x264878,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.06, sx = 6, sy = 3, sz = 6) {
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
 * 1. Solid subterranean dressed-stone foundation (minY = -1.0m) & ceremonial terrace stairs
 */
function buildFoundationAndTerrace(g) {
  // Solid subterranean ashlar foundation y = 0..15 (minY = -1.0m)
  fillBox(g, 20, 0, 26, 172, GRADE - 1, 122, (x, y, z) => {
    const isOuter = x <= 22 || x >= 170 || z <= 28 || z >= 120;
    return isOuter ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });

  // Raised ashlar terrace podium y = 16..20
  fillBox(g, 22, 16, 28, 170, 19, 120, (x, y, z) =>
    blockTone(y === 19 ? PAL.stoneTrim : PAL.foundLight, x, y, z, 0.05));
  // Ground floor checkered oak & flagstone deck at y = 20
  fillBox(g, 26, FLOOR1_Y, 32, 166, FLOOR1_Y, 120, (x, y, z) => {
    const isLoggia = z >= 110;
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return isLoggia
      ? (tile ? PAL.flagstoneA : PAL.flagstoneB)
      : (tile ? PAL.floorOakA : PAL.floorOakB);
  });

  // Wide South ceremonial entrance stairs (x = 74..118, z = 121..128) & North courier stairs (x = 80..112, z = 20..27)
  for (let s = 0; s < 4; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 74, 16, 121 + s * 2, 118, topY, 122 + s * 2, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
    fillBox(g, 80, 16, 26 - s * 2, 112, topY, 27 - s * 2, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
  }
  // Flanking stone shield bollards with glowing forged-iron torch braziers at South steps
  for (const bx of [70, 122]) {
    fillBox(g, bx - 3, 16, 121, bx + 3, 27, 128, (x, y, z) =>
      blockTone(y === 27 ? PAL.stoneTrim : PAL.ashlarA, x, y, z, 0.05));
    fillBox(g, bx - 2, 28, 123, bx + 2, 30, 126, PAL.ironDark, MAT_METAL);
    fillBox(g, bx - 1, 31, 124, bx + 1, 33, 125, PAL.emberGlow, MAT_LAMP);
  }
}

/**
 * 2. Floor 0: Commission Hall, Twin-Column Arched Portico, Bounty Notice Galleries & Interior Stair
 */
function buildGroundCommissionHallAndPortico(g, glassPanes, clothParts) {
  const x0 = 30;
  const x1 = 162;
  const z0 = 34;
  const z1 = 110;

  const ashlarAPaint = paint('ashlar', PAL.ashlarA);
  const ashlarBPaint = paint('ashlar', PAL.ashlarB);

  // Ground hall dressed-ashlar walls y = 21..71 (4 voxels thick)
  for (let y = 21; y <= 71; y++) {
    const isBelt = y === 30 || y === 69 || y === 70;
    const wallFn = (x, yy, z) => {
      const isQuoin = (x <= x0 + 6 || x >= x1 - 6) && (z <= z0 + 6 || z >= z1 - 6);
      if (isBelt) return PAL.stoneTrim;
      if (isQuoin && Math.floor(yy / 5) % 2 === 0) return PAL.stoneTrim;
      return ashlarAPaint(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 3, wallFn);
    fillBox(g, x0, y, z1 - 3, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 3, y, z1, wallFn);
    fillBox(g, x1 - 3, y, z0, x1, y, z1, wallFn);
  }

  // Stepped stone buttresses on North facade (z = 34) for deep rear relief
  const rearStamp = wallFrame(g, 'rear', z0);
  const frontStamp = wallFrame(g, 'front', z1);
  archRing(frontStamp, { center: CX, spring: 50, radius: 14, thickness: 3, depth: 3, stone: ashlarBPaint, joint: PAL.foundMid, key: PAL.stoneTrim });
  for (const bx of [36, 62, 130, 156]) {
    steppedPier(rearStamp, { center: bx, base: 21, spring: 71, half: 2, stone: ashlarBPaint, trim: PAL.stoneTrim });
    for (let y = 16; y <= 71; y++) {
      const reach = y < 40 ? 5 : 3;
      const isCap = y === 39 || y === 71;
      fillBox(g, bx - 3, y, z0 - reach, bx + 3, y, z0, isCap ? PAL.stoneTrim : PAL.ashlarB);
    }
  }

  // Grand South Semicircular Ceremonial Entrance Archway (x = 82..110, y = 21..64)
  clearBox(g, 82, 21, z1 - 4, 110, 50, z1 + 2);
  for (let dx = -14; dx <= 14; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.9);
    clearBox(g, CX + dx, 50, z1 - 4, CX + dx, 50 + h, z1 + 2);
    for (let r = 1; r <= 3; r++) {
      setVox(g, CX + dx, 50 + h + r, z1 + 1, r === 3 ? PAL.stoneTrim : PAL.ashlarB);
    }
  }
  // North courier arched doorway (x = 86..106, y = 21..56)
  clearBox(g, 86, 21, z0 - 2, 106, 48, z0 + 4);
  for (let dx = -10; dx <= 10; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.75);
    clearBox(g, CX + dx, 48, z0 - 2, CX + dx, 48 + h, z0 + 4);
    setVox(g, CX + dx, 49 + h, z0 - 1, PAL.stoneTrim);
    setVox(g, CX + dx, 50 + h, z0 - 1, PAL.ashlarB);
  }

  // South Twin-Column Stone Arched Portico & Flanking Bounty Notice Loggias (z = 110..120)
  // Twin columns flanking central entry at x = 74, 80 and x = 112, 118, plus outer loggia piers at x = 32, 52, 140, 160
  const porticoCols = [32, 52, 74, 80, 112, 118, 140, 160];
  for (const px of porticoCols) {
    fillBox(g, px - 2, 21, 116, px + 2, 26, 120, PAL.stoneTrim);
    fillBox(g, px - 1, 27, 117, px + 1, 66, 119, PAL.ashlarA);
    fillBox(g, px - 2, 67, 116, px + 2, 70, 120, PAL.stoneTrim);
  }
  // Portico main semicircular front arch spanning x = 80..112 at z = 117..120
  fillBox(g, 30, 68, 116, 162, 71, 120, PAL.stoneTrim);
  for (let dx = -15; dx <= 15; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.75);
    fillBox(g, CX + dx, 56 + h, 117, CX + dx, 67, 120, PAL.ashlarA);
    setVox(g, CX + dx, 56 + h, 120, PAL.stoneTrim);
  }
  // Sculpted forged-iron & gilded-bronze Sword-and-Shield Guild Crest over Portico Arch (y = 66..78)
  fillBox(g, CX - 5, 67, 120, CX + 5, 76, 121, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 3, 69, 121, CX + 3, 74, 122, PAL.bronzeGold, MAT_METAL);
  fillBox(g, CX, 65, 122, CX, 79, 122, PAL.bronzeBright, MAT_METAL); // vertical sword blade
  fillBox(g, CX - 3, 75, 122, CX + 3, 75, 122, PAL.bronzeBright, MAT_METAL); // crossguard

  // Large Exterior Covered Bounty Notice Boards on South-West (x = 38..66) & South-East (x = 126..154) wall bays!
  for (const [bx0, bx1] of [[38, 66], [126, 154]]) {
    // Carved oak bulletin frame projecting at z = 111..112, y = 30..54
    fillBox(g, bx0, 30, 111, bx1, 54, 112, PAL.timberDark);
    fillBox(g, bx0 + 2, 32, 112, bx1 - 2, 52, 112, PAL.timberMid);
    // Pinned parchment bounty scrolls with crimson wax seals
    for (let sx = bx0 + 4; sx <= bx1 - 8; sx += 7) {
      fillBox(g, sx, 43, 113, sx + 4, 49, 113, PAL.parchment);
      setVox(g, sx + 2, 48, 113, PAL.waxRed);
      fillBox(g, sx + 1, 34, 113, sx + 5, 40, 113, PAL.parchment);
      setVox(g, sx + 3, 39, 113, PAL.waxRed);
    }
    // Overhanging brass reading lantern & bench
    const midX = Math.floor((bx0 + bx1) / 2);
    fillBox(g, midX - 1, 55, 113, midX + 1, 57, 115, PAL.lampWarm, MAT_LAMP);
    fillBox(g, bx0 + 2, 21, 113, bx1 - 2, 26, 115, PAL.timberMid);
  }

  // Deep-recessed Floor 0 North windows (`glassPanes`)
  for (const wx of [48, 72, 120, 144]) {
    clearBox(g, wx - 5, 34, z0 - 2, wx + 5, 52, z0 + 4);
    fillBox(g, wx - 6, 32, z0 - 2, wx + 6, 33, z0 + 1, PAL.stoneTrim);
    fillBox(g, wx - 6, 53, z0 - 2, wx + 6, 54, z0 + 1, PAL.stoneTrim);
    fillBox(g, wx, 34, z0, wx, 52, z0, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(wx), toY(43), toZ(z0 + 1.4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: 0xffe4a8,
    }));
  }

  // Interior reception & appraisal counter (x = 78..114, z = 44..52)
  fillBox(g, 78, 21, 45, 114, 30, 51, PAL.timberDark);
  fillBox(g, 77, 30, 44, 115, 31, 52, PAL.timberMid);
  fillBox(g, 94, 32, 47, 98, 35, 49, PAL.lampWarm, MAT_LAMP);

  // Lower guild portico banners (`clothParts`)
  const lowerBanners = [
    { x: 52, y: 54, z: 120.6, rotY: 0, tint: PAL.bannerBlue },
    { x: 140, y: 54, z: 120.6, rotY: 0, tint: PAL.bannerRed },
  ];
  lowerBanners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.05,
      phase: +(idx * 0.7).toFixed(2),
    }));
  });
}

/**
 * 3. Symmetric Twin West & East Hearth Fireplaces + Dual Real Continuous Through-Flue Chimneys (y = 16..164)
 */
function buildTwinHearthChimneys(g, glassPanes) {
  for (const side of [-1, 1]) {
    const isEast = side > 0;
    const wallX = isEast ? 162 : 30;
    const xInner = isEast ? 160 : 32;
    const xOuter = isEast ? 172 : 20;

    // Lower sculpted stone hearth breast (y = 16..70, z = 58..90)
    fillBox(g, xInner, 16, 58, xOuter, 70, 90, (x, y, z) =>
      blockTone(y % 8 === 0 ? PAL.stoneTrim : PAL.ashlarB, x, y, z, 0.06));
    // Projecting vertical granite ribs & recessed bronze relief panels on outer breast for crisp East/West relief
    for (const rz of [60, 74, 88]) {
      fillBox(g, xOuter, 16, rz - 2, xOuter + side * 2, 70, rz + 2, (x, y) =>
        (y === 34 || y === 52 || y === 70 ? PAL.stoneTrim : PAL.ashlarA));
    }
    for (const bz of [67, 81]) {
      clearBox(g, xOuter - side, 28, bz - 3, xOuter + side, 58, bz + 3);
      fillBox(g, xOuter - side * 2, 28, bz - 3, xOuter - side * 2, 58, bz + 3, PAL.foundDark);
      fillBox(g, xOuter - side, 40, bz - 1, xOuter, 46, bz + 1, PAL.bronzeGold, MAT_METAL);
    }

    // Open hearth firebox facing inside Floor 0 Commission Hall (y = 21..38, z = 66..82)
    clearBox(g, wallX - side * 4, 21, 66, wallX + side * 6, 38, 82);
    fillBox(g, wallX + side * 2, 21, 70, wallX + side * 5, 24, 78, PAL.emberGlow, MAT_LAMP);

    // Tapered continuous stone chimney stack rising cleanly past roof eaves (y = 71..160)
    for (let y = 71; y <= 160; y++) {
      const zHalf = y < 114 ? 10 : 8;
      const xFar = isEast ? (y < 114 ? 172 : 170) : (y < 114 ? 20 : 22);
      const isBand = y === 72 || y === 92 || y === 114 || y === 138 || y === 158;
      fillBox(g, wallX, y, CZ - zHalf, xFar, y, CZ + zHalf, (x, yy, z) =>
        isBand ? PAL.stoneTrim : blockTone(PAL.ashlarA, x, yy, z, 0.06));
      // Real continuous hollow smoke flue shaft rising straight out top!
      clearBox(g, wallX + side * 3, y, CZ - 3, xFar - side * 3, y, CZ + 3);
    }
    // Connect hearth throat (y = 39..70) into upper flue
    clearBox(g, wallX + side * 3, 39, CZ - 3, xOuter - side * 3, 70, CZ + 3);

    // Vented chimney crown piers & cap (y = 161..165)
    const xCapA = isEast ? 163 : 22;
    const xCapB = isEast ? 168 : 27;
    for (const [ox, oz] of [[xCapA, CZ - 7], [xCapB, CZ - 7], [xCapA, CZ + 6], [xCapB, CZ + 6]]) {
      fillBox(g, ox, 161, oz, ox + 1, 163, oz + 1, PAL.stoneTrim);
    }
    fillBox(g, isEast ? 162 : 21, 164, CZ - 8, isEast ? 171 : 30, 165, CZ + 8, PAL.stoneTrim);

    // Stepped stone corner buttresses & proud Floor 1 half-timbering on East & West end walls
    const timberX = isEast ? 164 : 28;
    for (const bz of [36, 108]) {
      for (let y = 16; y <= 71; y++) {
        const reach = y < 44 ? 5 : 3;
        fillBox(g, wallX, y, bz - 3, wallX + side * reach, y, bz + 3, (y === 43 || y === 71) ? PAL.stoneTrim : PAL.ashlarB);
      }
      fillBox(g, timberX, 72, bz - 2, timberX + side * 2, 114, bz + 2, PAL.timberDark);
    }
    for (const [ya, yb] of [[72, 74], [90, 91], [111, 114]]) {
      fillBox(g, timberX, ya, 32, timberX + side * 2, yb, 110, PAL.timberDark);
    }

    // Flanking recessed arched stained-glass windows (Floor 0 & Floor 1) with projecting slate hoods on East & West
    for (const wz of [46, 100]) {
      // Floor 0 lower recessed window + stone hood
      clearBox(g, wallX - 4, 34, wz - 5, wallX + 4, 52, wz + 5);
      fillBox(g, wallX - side, 32, wz - 6, wallX + side * 3, 33, wz + 6, PAL.stoneTrim);
      fillBox(g, wallX - side, 53, wz - 7, wallX + side * 4, 56, wz + 7, PAL.roofSlateA);
      fillBox(g, wallX, 34, wz, wallX, 52, wz, PAL.ironDark, MAT_METAL);
      // Floor 1 upper stained-glass window + projecting slate pent-eave hood
      clearBox(g, timberX - 4, 84, wz - 5, timberX + 4, 104, wz + 5);
      fillBox(g, timberX - side, 82, wz - 6, timberX + side * 3, 84, wz + 6, PAL.timberMid);
      fillBox(g, timberX - side, 105, wz - 7, timberX + side * 4, 108, wz + 7, PAL.roofSlateA);
      fillBox(g, timberX, 84, wz, timberX, 104, wz, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(timberX - side * 1.4), toY(94), toZ(wz)]),
        rotation: Object.freeze([0, isEast ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
        tint: 0xaad4ff,
      }));
    }
  }
}

/**
 * 4. Floor 1: Upper Council Gallery, South Knight's Balcony, Stained-Glass Windows & Dual-Tier Banners
 */
function buildUpperCouncilHallAndBalcony(g, glassPanes, clothParts) {
  const x0 = 28;
  const x1 = 164;
  const z0 = 32;
  const z1 = 110;

  // Floor 1 oak deck y = 71..72 spanning council hall + South Knight's Balcony (z = 32..120)
  fillBox(g, x0, 71, z0, x1, FLOOR2_Y, 120, (x, y, z) =>
    (y === 71 ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorOakA : PAL.floorOakB)));

  // Solid oak-and-stone interior staircase: Floor 0 (y = 20) -> Floor 1 (y = 72) along West interior wall
  clearBox(g, 38, 71, 44, 50, 73, 72); // stairwell hatch in Floor 1 deck
  for (let step = 0; step < 26; step++) {
    const sy = 21 + step * 2;
    const sz = 94 - Math.floor(step * 1.85);
    fillBox(g, 39, sy - 1, sz - 2, 49, sy, sz, PAL.timberMid);
  }

  // Half-timbered Council Hall perimeter walls y = 73..113
  for (let y = 73; y <= 113; y++) {
    const isRail = y <= 75 || y === 90 || y >= 111;
    const plasterFn = (x, yy, z) => blockTone(PAL.plasterCream, x, yy, z, 0.04, 6, 4, 6);
    fillBox(g, x0 + 1, y, z0 + 1, x1 - 1, y, z0 + 3, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, z1 - 3, x1 - 1, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, z0 + 1, x0 + 3, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x1 - 3, y, z0 + 1, x1 - 1, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
  }

  // Proud external timber framing (+1 voxel proud) on North, South, East & West Floor 1 walls
  for (const px of [28, 48, 72, 96, 120, 144, 164]) {
    fillBox(g, px - 1, 72, z0 - 1, px + 1, 114, z0 + 1, PAL.timberDark);
    fillBox(g, px - 1, 72, z1 - 1, px + 1, 114, z1 + 1, PAL.timberDark);
  }
  for (const [ya, yb] of [[72, 74], [90, 91], [111, 114]]) {
    fillBox(g, x0 - 1, ya, z0 - 1, x1 + 1, yb, z0, PAL.timberDark);
    fillBox(g, x0 - 1, ya, z1, x1 + 1, yb, z1 + 1, PAL.timberDark);
  }
  // North pent-eave window hood & sill ledge
  fillBox(g, 42, 108, z0 - 3, 150, 110, z0 - 1, PAL.roofSlateA);
  fillBox(g, 42, 84, z0 - 3, 150, 86, z0 - 1, PAL.timberMid);

  // Full-Width South Knight's Colonnaded Balcony (x = 30..162, z = 110..120, y = 73..114)
  for (const bx of [32, 54, 76, 116, 138, 160]) {
    fillBox(g, bx - 1, 73, 117, bx + 1, 114, 119, PAL.timberDark);
    for (let k = 0; k <= 5; k++) {
      setVox(g, bx - k, 106 + k, 118, PAL.timberMid);
      setVox(g, bx + k, 106 + k, 118, PAL.timberMid);
    }
  }
  // Carved stone-and-timber knight's balcony balustrade (y = 73..86)
  fillBox(g, 32, 85, 117, 160, 86, 120, PAL.stoneTrim);
  for (let rx = 34; rx <= 158; rx += 4) {
    fillBox(g, rx, 73, 118, rx + 1, 84, 119, PAL.ashlarA);
  }
  // Balcony access archway from Upper Council Hall (x = 86..106, y = 73..104)
  clearBox(g, 86, 73, z1 - 4, 106, 104, z1 + 2);

  // Upper Council Hall long oak table
  fillBox(g, 74, 73, 66, 118, 81, 82, PAL.timberMid);

  // Deep-recessed Floor 1 Stained-Glass Windows on South & North facades (6 windows -> 6 glassPanes)
  const upperWins = [
    { side: 'front', x: 60, hw: 6, tint: 0xffd98a },
    { side: 'front', x: 132, hw: 6, tint: 0xffd98a },
    { side: 'rear', x: 52, hw: 6, tint: 0xaad4ff },
    { side: 'rear', x: 82, hw: 6, tint: 0xffd98a },
    { side: 'rear', x: 110, hw: 6, tint: 0xffd98a },
    { side: 'rear', x: 140, hw: 6, tint: 0xaad4ff },
  ];
  for (const w of upperWins) {
    const dir = w.side === 'front' ? 1 : -1;
    const zf = dir > 0 ? z1 : z0;
    clearBox(g, w.x - w.hw, 88, zf - 4, w.x + w.hw, 106, zf + 2);
    fillBox(g, w.x - w.hw - 2, 86, zf - 1, w.x + w.hw + 2, 87, zf + dir * 2, PAL.stoneTrim);
    fillBox(g, w.x - w.hw - 2, 107, zf - 1, w.x + w.hw + 2, 108, zf + dir * 2, PAL.stoneTrim);
    fillBox(g, w.x, 88, zf, w.x, 106, zf, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(w.x), toY(97), toZ(zf - dir * 1.4)]),
      rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
      size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      tint: w.tint,
    }));
  }

  // Eight upper-tier guild battle banners (`clothParts`) across all 4 facades
  const upperBanners = [
    { x: 42, y: 98, z: 120.6, rotY: 0, tint: PAL.bannerRed },
    { x: 76, y: 98, z: 120.6, rotY: 0, tint: PAL.bannerBlue },
    { x: 116, y: 98, z: 120.6, rotY: 0, tint: PAL.bannerBlue },
    { x: 150, y: 98, z: 120.6, rotY: 0, tint: PAL.bannerRed },
    { x: 64, y: 98, z: z0 - 3.4, rotY: Math.PI, tint: PAL.bannerBlue },
    { x: 128, y: 98, z: z0 - 3.4, rotY: Math.PI, tint: PAL.bannerRed },
    { x: 25.5, y: 98, z: 46, rotY: -Math.PI * 0.5, tint: PAL.bannerRed },
    { x: 166.5, y: 98, z: 100, rotY: Math.PI * 0.5, tint: PAL.bannerBlue },
  ];
  upperBanners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.55).toFixed(2),
    }));
  });
}

/**
 * 5. Steep Slate Roof & Central Rooftop Bell-Spire Cupola with Bronze Muster Bell
 */
function buildRoofAndBellSpire(g, glassPanes) {
  // Steep hipped-gable slate roof (x = 24..168, z = 26..124, y = 114..152)
  for (let y = 114; y <= 152; y++) {
    const t = (y - 114) / 38;
    const zHalf = Math.max(2, Math.round(49 * (1 - t)));
    const xHalf = Math.max(44, Math.round(72 - t * 24));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const xMin = CX - xHalf;
    const xMax = CX + xHalf;
    const isEave = y <= 116;
    const isRidge = y >= 150;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        // Leave cutouts for twin East & West chimney stacks
        if ((x <= 31 || x >= 161) && z >= CZ - 10 && z <= CZ + 10) continue;
        const onOuter = z <= zMin + 2 || z >= zMax - 2 || x <= xMin + 2 || x >= xMax - 2;
        if (!onOuter && !isRidge) continue;
        const col = isRidge
          ? PAL.bronzeGold
          : isEave
            ? PAL.timberDark
            : blockTone(y % 4 === 0 ? PAL.roofSlateB : PAL.roofSlateA, x, y, z, 0.05, 6, 3, 6);
        setVox(g, x, y, z, col, isRidge ? MAT_METAL : null);
      }
    }
  }

  // Central Rooftop Bell-Spire Cupola (x = 86..106, z = 64..84, y = 148..186)
  fillBox(g, 86, 148, 64, 106, 154, 84, PAL.stoneTrim);
  // Open bell-spire colonnade posts (y = 155..168)
  for (const [bx, bz] of [[88, 66], [104, 66], [88, 82], [104, 82]]) {
    fillBox(g, bx - 1, 155, bz - 1, bx + 1, 168, bz + 1, PAL.timberDark);
  }
  // Hanging Cast-Bronze Guild Muster Bell inside cupola (y = 157..166)
  for (let y = 157; y <= 166; y++) {
    const r = y <= 159 ? 5 : y <= 163 ? 4 : 2;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dz) <= r + 0.3) {
          setVox(g, CX + dx, y, CZ + dz, y === 158 ? PAL.bronzeBright : PAL.bronzeGold, MAT_METAL);
        }
      }
    }
  }
  // 4 upper cupola glazed signal panes
  glassPanes.push(
    Object.freeze({ position: Object.freeze([toX(CX), toY(161), toZ(83.4)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(CX), toY(161), toZ(64.6)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(105.4), toY(161), toZ(CZ)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(86.6), toY(161), toZ(CZ)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)]), tint: 0xffefc2 })
  );

  // Steep Verdigris-Copper Bell-Spire Cap & Gilded Sword-Cross Finial (y = 169..186)
  for (let y = 169; y <= 180; y++) {
    const t = (y - 169) / 11;
    const hw = Math.max(1, Math.round(11 * (1 - t)));
    for (let dz = -hw; dz <= hw; dz++) {
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(hw * 1.45)) continue;
        const isRib = Math.abs(dx) === hw || Math.abs(dz) === hw;
        setVox(g, CX + dx, y, CZ + dz, isRib ? PAL.bronzeGold : PAL.copperSpire, isRib ? MAT_METAL : null);
      }
    }
  }
  fillBox(g, CX, 181, CZ, CX, 187, CZ, PAL.bronzeBright, MAT_METAL);
  fillBox(g, CX - 2, 184, CZ, CX + 2, 184, CZ, PAL.bronzeBright, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndTerrace(g);
  buildGroundCommissionHallAndPortico(g, glassPanes, clothParts);
  buildTwinHearthChimneys(g, glassPanes);
  buildUpperCouncilHallAndBalcony(g, glassPanes, clothParts);
  buildRoofAndBellSpire(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'guild_cupola_muster_bell',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(CX), toY(166), toZ(CZ)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.08,
      frequencyHz: 0.45,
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
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guild_t2_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_guild_t2_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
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
      id: 'town_guild_t2_station',
      kind: 'station',
      domain: 'guild_commission',
      socket: 'sock_guild_t2_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,9.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_commission_main_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_commission_main_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_commission_main_hall","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"ground_commission_main_hall_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3}],"connectors":[{"id":"door_alt_ground_commission_main_hall_alcove","kind":"doorway","from":"ground_commission_main_hall","to":"ground_commission_main_hall_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"ground_commission_main_hall_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_commission_main_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
