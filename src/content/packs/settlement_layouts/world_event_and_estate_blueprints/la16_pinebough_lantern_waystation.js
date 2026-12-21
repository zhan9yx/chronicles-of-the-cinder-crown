/**
 * LA16 Batch A Seat 6 - Pinebough Lantern Winter Waystation
 * (c9_blp_pinebough_lantern_waystation / 松枝灯笼冬节驿亭)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Solid Grounded Anti-Snow Stone Foundation & Stepped Buttresses (minY = -1.0m):
 *     1.0m solid rough-stone subterranean plinth with frost-trimmed courses,
 *     stepped corner stone buttresses, and snow-cleared North & South staircases.
 *  2. Ground Floor Winter Tea Hall, Wayfarer Veranda & Real Through-Flue Hearth:
 *     Walkable stone-and-oak tea lounge with wide arched South doorway, covered
 *     colonnaded wayfarer resting veranda with benches and copper soup cauldron,
 *     East firewood portico, massive West-wall stone hearth fireplace with glowing
 *     embers and a real continuous hollow smoke flue rising cleanly through the
 *     roof ridge to the stone chimney crown, plus a solid interior staircase.
 *  3. Jettied Upper Courier & Traveler Loft (Floor 1):
 *     Corbel-supported cantilevered half-timbered upper loft with proud oak
 *     X-bracing, deep-recessed mullioned windows (`glassPanes`) with snow-dusted
 *     pent-eaves, South lookout balcony, and stairwell opening.
 *  4. Steep Snow-Capped Heavy-Timber Roof, Pine-Bough Garlands & Red-Copper Lanterns:
 *     Projecting flying eaves festooned with evergreen pine boughs and crimson
 *     holly berries, sculpted snowdrifts along roof slopes, hanging red-copper
 *     warm-glow storm lanterns (`glassPanes`), and crimson-gold solstice banners
 *     and windbreak curtains (`clothParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_pinebough_lantern_waystation';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 140;

const CX = 94;
const CZ = 70;

const PLAN_A = 26;
const PLAN_B = 162;
const PLAN_C = 30;
const PLAN_D = 110;

const FLOOR1_Y = 20; // +0.250m ground tea hall & veranda floor
const FLOOR2_Y = 66; // +3.125m upper courier & traveler loft floor
const PLATE = 108; // +5.750m heavy-timber roof eave plate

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
  name: '松枝灯笼冬节驿亭',
  nameEn: 'Pinebough Lantern Winter Waystation',
  districtId: 'marches_ironthorn_winter_pass',
  paletteKey: 'winter_pinebough_hearth',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 29 / 16,
  doorH: 36 / 16,
});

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

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_waystation_arch', side: 'front', x: toX(CX), y: F1_M, z: toZ(92), clearWidthM: +(29 * VS).toFixed(4), clearHeightM: +(36 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_courier_door', side: 'rear', x: toX(CX), y: F1_M, z: toZ(34), clearWidthM: +(21 * VS).toFixed(4), clearHeightM: +(34 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_winter_tea_hall',
      name: '一层暖炉驿站茶亭',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(64),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(34), y: F1_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(154), y: toY(64), z: toZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'south_wayfarer_veranda',
      name: '南向旅人歇脚长廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(62),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: F1_M, z: toZ(92) }),
        max: Object.freeze({ x: toX(160), y: toY(62), z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'upper_courier_traveler_loft',
      name: '二层值守与旅人阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: F2_M, z: toZ(34) }),
        max: Object.freeze({ x: toX(158), y: PLATE_M, z: toZ(94) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tea_hall_to_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(142), y: F1_M, z: toZ(82) }),
      end: Object.freeze({ x: toX(142), y: F2_M, z: toZ(44) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stone_hearth', role: 'hearth', floor: 0, x: toX(40), y: F1_M, z: toZ(64) }),
    Object.freeze({ id: 'central_tea_table', role: 'table', floor: 0, x: toX(94), y: F1_M, z: toZ(64) }),
    Object.freeze({ id: 'veranda_soup_cauldron', role: 'cauldron', floor: 0, x: toX(128), y: F1_M, z: toZ(100) }),
    Object.freeze({ id: 'loft_courier_bunk', role: 'bed', floor: 1, x: toX(64), y: F2_M, z: toZ(54) }),
  ]),
});

// Winter solstice pine-frontier stone, heavy timber, snowdrift, evergreen pine, red-copper & warm amber palette
const PAL = Object.freeze({
  foundDark: 0x484e57,
  foundMid: 0x5f6772,
  foundLight: 0x7b8490,
  stoneTrim: 0x9aa3ad,
  plasterWarm: 0xe6dfd0,
  plasterMid: 0xd1c8b6,
  timberDark: 0x4c3422,
  timberMid: 0x6b4b32,
  timberLight: 0x8c6747,
  floorOakA: 0xa6835c,
  floorOakB: 0x896a48,
  roofSlateA: 0x3b4552,
  roofSlateB: 0x4e5b6b,
  snowBright: 0xf2f6fa,
  snowShade: 0xd7e2ed,
  pineDark: 0x264d2c,
  pineMid: 0x356e3c,
  pineLight: 0x4b8750,
  hollyRed: 0xc93434,
  copperDark: 0x7d3d26,
  copperMid: 0xb8623d,
  copperBright: 0xd98456,
  brassGold: 0xdba948,
  ironDark: 0x2a2f36,
  lampAmber: 0xffe094,
  emberGlow: 0xff7b2e,
  bannerRed: 0x9c2828,
  bannerGold: 0xe0b553,
  hayGold: 0xc9a857,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const PAINT_CACHE = new Map();
function paintedSurface(kind, base) {
  const key = `${kind}:${base}`;
  let fn = PAINT_CACHE.get(key);
  if (!fn) {
    fn = paint(kind, base);
    PAINT_CACHE.set(key, fn);
  }
  return fn;
}

function blockTone(base, x, y, z, _amp = 0.06, _sx = 4, _sy = 3, _sz = 4) {
  const kind = (base === PAL.timberDark || base === PAL.timberMid || base === PAL.timberLight || base === PAL.floorOakA || base === PAL.floorOakB)
    ? 'timber'
    : (base === PAL.plasterWarm || base === PAL.plasterMid)
      ? 'plaster'
      : (base === PAL.roofSlateA || base === PAL.roofSlateB)
        ? 'tile'
        : 'ashlar';
  return paintedSurface(kind, base)(x & ~1, y & ~1, z & ~1);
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

function paintPineGarland(g, cx, cy, cz, rx, ry, rz) {
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dz = -rz; dz <= rz; dz++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (ry * ry + 0.1) + (dz * dz) / (rz * rz + 0.1);
        if (d > 1.05) continue;
        const h = hash3(cx + dx, cy + dy, cz + dz);
        if (d > 0.72 && h < 0.3) continue;
        const col = dy >= ry - 1 && h > 0.72
          ? PAL.snowBright
          : h > 0.86
            ? PAL.hollyRed
            : h > 0.45
              ? PAL.pineMid
              : h > 0.2
                ? PAL.pineLight
                : PAL.pineDark;
        setVox(g, cx + dx, cy + dy, cz + dz, col);
      }
    }
  }
}

/**
 * 1. Solid subterranean stone foundation (minY = -1.0m), anti-snow podium & corner buttresses
 */
function buildFoundationAndButtresses(g) {
  // Solid subterranean rough-stone plinth y = 0..15
  fillBox(g, 22, 0, 26, 166, GRADE - 1, 114, (x, y, z) => {
    const isOuter = x <= 24 || x >= 164 || z <= 28 || z >= 112;
    if (!isOuter) return PAL.foundDark;
    return blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.07);
  });

  // Anti-snow raised stone deck y = 16..20
  fillBox(g, 24, 16, 28, 164, 19, 112, (x, y, z) =>
    blockTone(y === 19 ? PAL.stoneTrim : PAL.foundMid, x, y, z, 0.06));
  // Interior & veranda oak-plank deck at y = 20
  fillBox(g, 26, FLOOR1_Y, 30, 162, FLOOR1_Y, 110, (x, y, z) =>
    ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));

  // South wide stone steps (z = 111..118) & North courier steps (z = 22..29)
  for (let s = 0; s < 4; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 68, 16, 111 + s * 2, 120, topY, 112 + s * 2, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
    fillBox(g, 78, 16, 28 - s * 2, 110, topY, 29 - s * 2, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
  }
  // Flanking snow-dusted step bollards at South steps
  for (const bx of [65, 123]) {
    fillBox(g, bx - 2, 16, 112, bx + 2, 26, 118, (x, y, z) =>
      blockTone(y === 26 ? PAL.snowBright : PAL.foundLight, x, y, z, 0.05));
    fillBox(g, bx - 1, 27, 115, bx + 1, 29, 117, PAL.copperMid, MAT_METAL);
  }

  // Four stepped stone corner buttresses rising y = 16..62 with ArchitecturalRelief steppedPier
  const rearButtressFrame = wallFrame(g, 'rear', 34);
  const frontButtressFrame = wallFrame(g, 'front', 92);
  const buttressStone = paintedSurface('ashlar', PAL.foundLight);
  const buttressTrim = paintedSurface('ashlar', PAL.snowBright);
  for (const bx of [30, 158]) {
    steppedPier(rearButtressFrame, { center: bx, base: 16, spring: 62, half: 2, stone: buttressStone, trim: buttressTrim });
    steppedPier(frontButtressFrame, { center: bx, base: 16, spring: 62, half: 2, stone: buttressStone, trim: buttressTrim });
  }
  const corners = [
    { x: 30, z: 34, sx: -1, sz: -1 },
    { x: 158, z: 34, sx: 1, sz: -1 },
    { x: 30, z: 92, sx: -1, sz: 1 },
    { x: 158, z: 92, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 16; y <= 62; y++) {
      const reach = y < 30 ? 5 : y < 48 ? 3 : 2;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 1;
      const x1 = c.sx < 0 ? c.x + 1 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 1;
      const z1 = c.sz < 0 ? c.z + 1 : c.z + reach;
      const isSnowCap = y === 29 || y === 47 || y === 62;
      fillBox(g, x0, y, z0, x1, y, z1, (x, yy, z) =>
        isSnowCap ? PAL.snowBright : blockTone(PAL.foundLight, x, yy, z, 0.06));
    }
  }
}

/**
 * 2. Floor 0: Winter Tea Hall, South Wayfarer Veranda, East Firewood Portico & Windows
 */
function buildGroundTeaHallAndVeranda(g, glassPanes, clothParts) {
  const x0 = 30;
  const x1 = 158;
  const z0 = 34;
  const z1 = 92;

  // Main tea hall perimeter walls y = 21..64 (4 voxels thick)
  for (let y = 21; y <= 64; y++) {
    const isStoneDado = y <= 34;
    const isBelt = y === 35 || y === 62 || y === 63;
    const wallFn = (x, yy, z) => {
      if (isBelt) return PAL.timberDark;
      if (isStoneDado) return blockTone(PAL.foundLight, x, yy, z, 0.06);
      return blockTone(PAL.plasterWarm, x, yy, z, 0.04, 6, 4, 6);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 3, wallFn);
    fillBox(g, x0, y, z1 - 3, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 3, y, z1, wallFn);
    fillBox(g, x1 - 3, y, z0, x1, y, z1, wallFn);
  }

  // Proud external timber frame pilasters on North, South & East walls
  for (const px of [30, 52, 74, 114, 136, 158]) {
    fillBox(g, px - 1, 21, z0 - 1, px + 1, 64, z0 + 1, PAL.timberDark);
    fillBox(g, px - 1, 21, z1 - 1, px + 1, 64, z1 + 1, PAL.timberDark);
  }
  for (const pz of [34, 54, 74, 92]) {
    fillBox(g, x1 - 1, 21, pz - 1, x1 + 1, 64, pz + 1, PAL.timberDark);
  }

  // Wide arched South Tea Hall doorway (x = 80..108, y = 21..56)
  clearBox(g, 80, 21, z1 - 4, 108, 48, z1 + 2);
  for (let dx = -14; dx <= 14; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.6);
    clearBox(g, CX + dx, 48, z1 - 4, CX + dx, 48 + h, z1 + 2);
    fillBox(g, CX + dx, 49 + h, z1, CX + dx, 51 + h, z1 + 2, PAL.timberDark);
  }
  // North courier back door (x = 84..104, y = 21..54)
  clearBox(g, 84, 21, z0 - 2, 104, 52, z0 + 4);
  fillBox(g, 82, 21, z0 - 1, 83, 54, z0 + 1, PAL.timberDark);
  fillBox(g, 105, 21, z0 - 1, 106, 54, z0 + 1, PAL.timberDark);
  fillBox(g, 81, 53, z0 - 2, 107, 56, z0 + 1, PAL.timberDark);

  // Deep-recessed Floor 0 mullioned windows with snow-capped hoods & pine garlands
  const gWins = [
    { side: 'front', x: 62, z: z1, hw: 6 },
    { side: 'front', x: 126, z: z1, hw: 6 },
    { side: 'rear', x: 62, z: z0, hw: 6 },
    { side: 'rear', x: 126, z: z0, hw: 6 },
    { side: 'right', x: x1, z: 64, hw: 7 },
  ];
  for (const w of gWins) {
    const y0 = 36;
    const y1 = 50;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 4, w.x + w.hw, y1, w.z + 1);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 2, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 3, w.z + dir * 3, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 4, w.z + dir, w.x + w.hw + 2, y1 + 4, w.z + dir * 3, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      fillBox(g, w.x - w.hw, 43, w.z, w.x + w.hw, 43, w.z, PAL.timberMid);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((y0 + y1) * 0.5), toZ(w.z - dir * 1.4)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      clearBox(g, w.x - 4, y0, w.z - w.hw, w.x + 2, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + 2, y0 - 1, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + 3, y1 + 3, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x + 1, y1 + 4, w.z - w.hw - 2, w.x + 3, y1 + 4, w.z + w.hw + 2, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - 1.4), toY((y0 + y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // South Colonnaded Wayfarer Veranda (z = 92..110, x = 28..160)
  const vCols = [30, 54, 76, 112, 134, 158];
  for (const vx of vCols) {
    fillBox(g, vx - 2, 21, 106, vx + 2, 26, 110, PAL.foundLight);
    fillBox(g, vx - 1, 27, 107, vx + 1, 63, 109, PAL.timberDark);
    // Curved knee braces under veranda beam
    for (let k = 0; k <= 5; k++) {
      setVox(g, vx - k, 56 + k, 108, PAL.timberMid);
      setVox(g, vx + k, 56 + k, 108, PAL.timberMid);
    }
  }
  // Veranda top beam & side railings (open at central stairs x = 76..112)
  fillBox(g, 26, 61, 106, 162, 65, 110, PAL.timberDark);
  for (const [xa, xb] of [[32, 74], [114, 156]]) {
    fillBox(g, xa, 32, 107, xb, 33, 109, PAL.timberMid);
    for (let rx = xa + 2; rx <= xb - 2; rx += 5) {
      fillBox(g, rx, 21, 108, rx, 31, 108, PAL.timberDark);
    }
  }
  // Veranda resting benches & hot-soup copper cauldron stand (x = 124..132, z = 98..104)
  fillBox(g, 38, 21, 95, 64, 27, 101, PAL.timberMid);
  clearBox(g, 41, 21, 95, 61, 25, 101);
  fillBox(g, 124, 21, 98, 132, 26, 104, PAL.ironDark, MAT_METAL);
  fillBox(g, 125, 27, 99, 131, 31, 103, PAL.copperMid, MAT_METAL);
  fillBox(g, 126, 22, 100, 130, 24, 102, PAL.emberGlow, MAT_LAMP);

  // East side sheltered firewood & hay bale portico (x = 159..166, z = 44..88)
  fillBox(g, 160, 21, 46, 165, 31, 58, PAL.hayGold);
  fillBox(g, 160, 21, 74, 165, 32, 86, (x, y, z) => ((y + z) % 2 === 0 ? PAL.timberDark : PAL.timberLight));
  // Portico snow-dusted lean-to awning (y = 54..60)
  for (let dx = 0; dx <= 8; dx++) {
    const ry = 60 - Math.floor(dx * 0.6);
    fillBox(g, 159 + dx, ry - 1, 42, 159 + dx, ry, 90, PAL.roofSlateA);
    setVox(g, 159 + dx, ry + 1, 42, PAL.snowBright);
    fillBox(g, 159 + dx, ry + 1, 43, 159 + dx, ry + 1, 89, PAL.snowBright);
  }
  for (const pz of [44, 66, 88]) {
    fillBox(g, 165, 21, pz - 1, 166, 54, pz + 1, PAL.timberDark);
  }

  // Interior central long tea table & benches (x = 70..118, z = 58..70)
  fillBox(g, 74, 21, 61, 114, 29, 67, PAL.timberMid);
  clearBox(g, 78, 21, 61, 110, 27, 67);
  fillBox(g, 92, 30, 63, 96, 33, 65, PAL.lampAmber, MAT_LAMP);

  // Festive crimson-gold winter windbreak curtains flanking South veranda arch (clothParts)
  const curtainSpots = [
    { x: 78, y: 45, z: 109.6, rotY: 0, w: 7, h: 28, tint: PAL.bannerRed },
    { x: 110, y: 45, z: 109.6, rotY: 0, w: 7, h: 28, tint: PAL.bannerRed },
  ];
  curtainSpots.forEach((c, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(c.x), toY(c.y), toZ(c.z)]),
      rotation: Object.freeze([0, c.rotY, 0]),
      size: Object.freeze([+(c.w * VS).toFixed(4), +(c.h * VS).toFixed(4)]),
      tint: c.tint,
      pin: 'top',
      amplitude: 0.05,
      phase: +(idx * 0.8).toFixed(2),
    }));
  });
}

/**
 * 3. West-wall massive stone hearth fireplace & real continuous hollow through-flue chimney (y = 16..166)
 */
function buildHearthAndThroughFlueChimney(g) {
  // Lower stone hearth breast projecting West (x = 18..34, z = 52..78, y = 16..64)
  fillBox(g, 18, 16, 52, 34, 64, 78, (x, y, z) =>
    blockTone(y % 6 === 0 ? PAL.stoneTrim : PAL.foundMid, x, y, z, 0.07));
  // Open firebox cavity facing inside tea hall (x = 25..35, z = 58..72, y = 21..38)
  clearBox(g, 25, 21, 58, 35, 38, 72);
  // Warm glowing hearth embers & iron grate inside firebox
  fillBox(g, 26, 21, 61, 30, 24, 69, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 26, 21, 60, 31, 22, 60, PAL.ironDark, MAT_METAL);
  fillBox(g, 26, 21, 70, 31, 22, 70, PAL.ironDark, MAT_METAL);
  // Carved timber hearth mantel shelf inside hall
  fillBox(g, 33, 39, 56, 36, 41, 74, PAL.timberDark);

  // Continuous tapered stone chimney stack rising cleanly through Floor 1 & roof ridge (y = 65..164)
  for (let y = 65; y <= 164; y++) {
    const xOut = y < 108 ? 19 : 21;
    const zHalf = y < 108 ? 11 : 8;
    const isBand = y === 66 || y === 108 || y === 156 || y === 162;
    fillBox(g, xOut, y, 65 - zHalf, 31, y, 65 + zHalf, (x, yy, z) =>
      blockTone(isBand ? PAL.stoneTrim : PAL.foundLight, x, yy, z, 0.06));
    // Real continuous hollow smoke flue shaft from hearth throat to chimney crown!
    clearBox(g, xOut + 3, y, 65 - 3, 28, y, 65 + 3);
  }
  // Chimney smoke throat connecting firebox (y = 39..64) to upper flue
  clearBox(g, 22, 39, 62, 28, 64, 68);
  // Stone chimney crown piers & snow-capped top lid (y = 165..169)
  for (const [ox, oz] of [[21, 58], [29, 58], [21, 70], [29, 70]]) {
    fillBox(g, ox, 165, oz, ox + 1, 167, oz + 1, PAL.stoneTrim);
  }
  fillBox(g, 20, 168, 57, 32, 168, 73, PAL.stoneTrim);
  fillBox(g, 20, 169, 57, 32, 169, 73, PAL.snowBright);
}

/**
 * 4. Floor 1: Jettied half-timbered courier & traveler loft, balcony, windows & interior staircase
 */
function buildJettiedLoftAndStairs(g, glassPanes, clothParts) {
  const x0 = 26;
  const x1 = 162;
  const z0 = 30;
  const z1 = 108;

  // Heavy timber corbel brackets supporting Floor 1 overhang on North, East & West (y = 58..64)
  for (let i = 34; i <= 154; i += 14) {
    for (let s = 0; s < 5; s++) {
      fillBox(g, i - 1, 59 + s, 34 - s - 1, i + 1, 59 + s, 34, PAL.timberDark);
    }
  }
  for (let j = 38; j <= 86; j += 14) {
    for (let s = 0; s < 5; s++) {
      fillBox(g, 158, 59 + s, j - 1, 158 + s + 1, 59 + s, j + 1, PAL.timberDark);
    }
  }

  // Floor 1 oak deck y = 65..66
  fillBox(g, x0, 65, z0, x1, FLOOR2_Y, z1, (x, y, z) =>
    (y === 65 ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorOakA : PAL.floorOakB)));

  // Solid interior staircase: Ground Tea Hall (y = 20) -> Upper Loft (y = 66) along East interior wall
  clearBox(g, 136, 65, 42, 148, 67, 68); // stairwell opening in Floor 1 deck
  for (let step = 0; step < 23; step++) {
    const sy = 21 + step * 2;
    const sz = 84 - Math.floor(step * 1.7);
    fillBox(g, 137, sy - 1, sz - 2, 147, sy, sz, PAL.timberMid);
  }

  // Loft half-timbered walls y = 67..107 (z = 30..94 enclosed; z = 95..108 South lookout balcony!)
  const wallZ1 = 94;
  for (let y = 67; y <= 107; y++) {
    const isRail = y <= 69 || y === 84 || y >= 105;
    const plasterFn = (x, yy, z) => blockTone(PAL.plasterWarm, x, yy, z, 0.04, 6, 4, 6);
    fillBox(g, x0 + 1, y, z0 + 1, x1 - 1, y, z0 + 3, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, wallZ1 - 3, x1 - 1, y, wallZ1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, z0 + 1, x0 + 3, y, wallZ1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x1 - 3, y, z0 + 1, x1 - 1, y, wallZ1 - 1, isRail ? PAL.timberDark : plasterFn);
  }

  // Proud external timber posts, horizontal rails & X-braces (+1 voxel proud on all 4 facades!)
  const postsX = [26, 48, 70, 94, 118, 140, 162];
  for (const px of postsX) {
    fillBox(g, px - 1, 66, z0 - 1, px + 1, 108, z0 + 1, PAL.timberDark);
    fillBox(g, px - 1, 66, wallZ1 - 1, px + 1, 108, wallZ1 + 1, PAL.timberDark);
  }
  const postsZ = [30, 48, 66, 84, 94];
  for (const pz of postsZ) {
    if (pz < 52 || pz > 78) {
      fillBox(g, x0 - 1, 66, pz - 1, x0 + 1, 108, pz + 1, PAL.timberDark);
    }
    fillBox(g, x1 - 1, 66, pz - 1, x1 + 1, 108, pz + 1, PAL.timberDark);
  }
  for (const [ya, yb] of [[66, 68], [84, 85], [105, 108]]) {
    fillBox(g, x0 - 1, ya, z0 - 1, x1 + 1, yb, z0, PAL.timberDark);
    fillBox(g, x0 - 1, ya, wallZ1, x1 + 1, yb, wallZ1 + 1, PAL.timberDark);
    fillBox(g, x0 - 1, ya, z0 - 1, x0, yb, wallZ1 + 1, PAL.timberDark);
    fillBox(g, x1, ya, z0 - 1, x1 + 1, yb, wallZ1 + 1, PAL.timberDark);
  }
  // X-braces in lower loft bays (y = 69..83)
  for (let k = 0; k < 15; k++) {
    const y = 69 + k;
    for (const bx of [28, 142]) {
      setVox(g, bx + k, y, z0 - 1, PAL.timberMid);
      setVox(g, bx + 18 - k, y, z0 - 1, PAL.timberMid);
      setVox(g, bx + k, y, wallZ1 + 1, PAL.timberMid);
      setVox(g, bx + 18 - k, y, wallZ1 + 1, PAL.timberMid);
    }
    for (const bz of [32, 78]) {
      setVox(g, x1 + 1, y, bz + k, PAL.timberMid);
      setVox(g, x1 + 1, y, bz + 14 - k, PAL.timberMid);
    }
  }

  // South Loft Lookout Balcony railings & posts (z = 95..108, y = 67..108)
  for (const bx of [28, 54, 76, 112, 134, 160]) {
    fillBox(g, bx - 1, 67, 106, bx + 1, 108, 108, PAL.timberDark);
  }
  fillBox(g, 28, 79, 106, 160, 81, 108, PAL.timberMid);
  for (let rx = 32; rx <= 156; rx += 5) {
    fillBox(g, rx, 67, 107, rx, 78, 107, PAL.timberDark);
  }
  // Balcony access doorway from Loft (x = 84..104, y = 67..98)
  clearBox(g, 84, 67, wallZ1 - 4, 104, 98, wallZ1 + 2);

  // Recessed Floor 1 mullioned windows with snow-capped hoods & glassPanes on all 4 facades
  const loftWins = [
    { side: 'front', x: 59, z: wallZ1, hw: 6 },
    { side: 'front', x: 129, z: wallZ1, hw: 6 },
    { side: 'rear', x: 59, z: z0, hw: 6 },
    { side: 'rear', x: 94, z: z0, hw: 6 },
    { side: 'rear', x: 129, z: z0, hw: 6 },
    { side: 'right', x: x1, z: 57, hw: 6 },
    { side: 'right', x: x1, z: 75, hw: 5 },
    { side: 'left', x: x0, z: 39, hw: 5 },
    { side: 'left', x: x0, z: 86, hw: 5 },
  ];
  for (const w of loftWins) {
    const y0 = 86;
    const y1 = 100;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 4, w.x + w.hw, y1, w.z + 2);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 2, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 3, w.z + dir * 3, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 4, w.z + dir, w.x + w.hw + 2, y1 + 4, w.z + dir * 3, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((y0 + y1) * 0.5), toZ(w.z - dir * 1.4)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 4, y0, w.z - w.hw, w.x + 4, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + dir * 2, y0 - 1, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + dir * 3, y1 + 3, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x + dir, y1 + 4, w.z - w.hw - 2, w.x + dir * 3, y1 + 4, w.z + w.hw + 2, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.4), toY((y0 + y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // Six festive winter solstice crimson-gold banners (`clothParts`) around Floor 1 eaves
  const bannerSpecs = [
    { x: 42, y: 92, z: 109.6, rotY: 0, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 146, y: 92, z: 109.6, rotY: 0, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 42, y: 92, z: 27.4, rotY: Math.PI, w: 9, h: 18, tint: PAL.bannerGold },
    { x: 146, y: 92, z: 27.4, rotY: Math.PI, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 164.6, y: 92, z: 42, rotY: Math.PI * 0.5, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 23.4, y: 92, z: 96, rotY: -Math.PI * 0.5, w: 9, h: 18, tint: PAL.bannerGold },
  ];
  bannerSpecs.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.61).toFixed(2),
    }));
  });
}

/**
 * 5. Steep snow-capped heavy-timber roof, pine-bough garlands & red-copper storm lanterns
 */
function buildSnowRoofGarlandsAndLanterns(g, glassPanes) {
  // Steep hipped-gable heavy-timber roof with flying eaves (y = 108..154)
  // Spans x = 18..170, z = 22..118, tapering cleanly along Z & hipped ends along X
  for (let y = 108; y <= 154; y++) {
    const t = (y - 108) / 46;
    const zHalf = Math.max(2, Math.round(48 * (1 - t)));
    const xHalf = Math.max(40, Math.round(76 - t * 28));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const xMin = CX - xHalf;
    const xMax = CX + xHalf;
    const isEave = y <= 111;

    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        // Leave clear chimney cutout on West wall (x = 19..31, z = 57..73)
        if (x >= 19 && x <= 31 && z >= 57 && z <= 73) continue;
        const onOuter = z <= zMin + 2 || z >= zMax - 2 || x <= xMin + 2 || x >= xMax - 2;
        if (!onOuter && y < 153) continue;
        const isRidge = y >= 153;
        const isSnow = !isEave && !isRidge && (
          y >= 136 ||
          (z === zMin || z === zMax || x === xMin || x === xMax) && ((x + z + y) % 5 !== 0)
        );
        const col = isRidge
          ? PAL.copperBright
          : isEave
            ? PAL.timberDark
            : isSnow
              ? (y % 4 === 0 ? PAL.snowShade : PAL.snowBright)
              : blockTone(y % 4 === 0 ? PAL.roofSlateB : PAL.roofSlateA, x, y, z, 0.05, 6, 3, 6);
        setVox(g, x, y, z, col, isRidge ? MAT_METAL : null);
      }
    }
  }
  // Copper ridge finials at West & East ridge ends (y = 155..160)
  for (const fx of [CX - 46, CX + 46]) {
    fillBox(g, fx - 1, 155, CZ - 1, fx + 1, 158, CZ + 1, PAL.copperBright, MAT_METAL);
    setVox(g, fx, 159, CZ, PAL.brassGold, MAT_METAL);
    setVox(g, fx, 160, CZ, PAL.brassGold, MAT_METAL);
  }

  // Evergreen Pine-Bough & Crimson Holly-Berry Garlands festooned along all 4 eaves & veranda lintel!
  for (let gx = 28; gx <= 160; gx += 12) {
    paintPineGarland(g, gx, 107, 113, 6, 3, 3);
    paintPineGarland(g, gx, 107, 25, 6, 3, 3);
    paintPineGarland(g, gx, 64, 110, 5, 2, 2);
  }
  for (let gz = 34; gz <= 106; gz += 12) {
    paintPineGarland(g, 166, 107, gz, 3, 3, 6);
    if (gz < 52 || gz > 78) {
      paintPineGarland(g, 22, 107, gz, 3, 3, 6);
    }
  }

  // Red-Copper Warm-Glow Storm Lantern Strings (8 hanging lanterns -> 16 glassPanes!)
  const lanternSpots = [
    { x: 42, y: 55, z: 111 },
    { x: 66, y: 55, z: 111 },
    { x: 94, y: 57, z: 111 },
    { x: 122, y: 55, z: 111 },
    { x: 146, y: 55, z: 111 },
    { x: 94, y: 57, z: 27 },
    { x: 166, y: 52, z: 66 },
    { x: 22, y: 54, z: 96 },
  ];
  for (const lp of lanternSpots) {
    // Copper hanger chain & cap
    fillBox(g, lp.x, lp.y + 4, lp.z, lp.x, lp.y + 8, lp.z, PAL.ironDark, MAT_METAL);
    fillBox(g, lp.x - 2, lp.y + 3, lp.z - 2, lp.x + 2, lp.y + 4, lp.z + 2, PAL.copperMid, MAT_METAL);
    fillBox(g, lp.x - 1, lp.y - 2, lp.z - 1, lp.x + 1, lp.y - 2, lp.z + 1, PAL.copperDark, MAT_METAL);
    fillBox(g, lp.x, lp.y - 1, lp.z, lp.x, lp.y + 2, lp.z, PAL.lampAmber, MAT_LAMP);
    glassPanes.push(
      Object.freeze({ position: Object.freeze([toX(lp.x), toY(lp.y + 0.5), toZ(lp.z + 1.4)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(3 * VS).toFixed(4), +(5 * VS).toFixed(4)]), tint: 0xffe4a0 }),
      Object.freeze({ position: Object.freeze([toX(lp.x), toY(lp.y + 0.5), toZ(lp.z - 1.4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(3 * VS).toFixed(4), +(5 * VS).toFixed(4)]), tint: 0xffe4a0 })
    );
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndButtresses(g);
  buildGroundTeaHallAndVeranda(g, glassPanes, clothParts);
  buildHearthAndThroughFlueChimney(g);
  buildJettiedLoftAndStairs(g, glassPanes, clothParts);
  buildSnowRoofGarlandsAndLanterns(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'waystation_south_veranda',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lantern_waystation',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'waystation_station',
      kind: 'station',
      domain: 'hospitality',
      socket: 'waystation_south_veranda',
      at: Object.freeze([0, 0, 2.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.57,9.63,6.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_winter_tea_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"tea_hall","x":0,"z":0,"hx":3.4,"hz":2.2}],"connectors":[],"targets":[{"id":"target_waystation_tea_hall","kind":"hospitality","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_winter_tea_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_winter_tea_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"tea_hall","x":-1.5585,"z":0,"hx":1.8415,"hz":2.2},{"roomId":"ground_winter_tea_hall_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.2}],"connectors":[{"id":"door_alt_ground_winter_tea_hall_alcove","kind":"doorway","from":"ground_winter_tea_hall","to":"ground_winter_tea_hall_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_waystation_tea_hall","kind":"hospitality","at":[-1.5585,0,0]},{"id":"ground_winter_tea_hall_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_winter_tea_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
