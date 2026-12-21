/**
 * LA17 Seat 1 - Territory Great Granary Tier 3
 * (c7_town_granary_t3 / 领地谷仓三阶 / 丰年巨粮库)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Heavy Dressed-Ashlar Foundation & Stepped Buttresses (minY = -1.0m):
 *     1.0m solid dressed-stone subterranean foundation skirt, anti-damp stone
 *     platform, North and South wagon unloading ramps, and heavy stepped stone
 *     buttresses reinforcing the central granary hall.
 *  2. Flagship Symmetric Twin Cylindrical Stone Grain Silo Towers:
 *     East and West circular ashlar grain silos banded by three riveted forged-iron
 *     tension hoops, recessed ventilation windows (`glassPanes`), corbelled stone
 *     cornices, and steep conical verdigris-copper spire roofs with gilded ribs.
 *  3. Central Walk-Through Wagon Unloading Hall & Upper Accounting Gallery:
 *     - Floor 0: Grand North-South semicircular wagon unloading archways (2.31m
 *       clear width, 2.87m clear height) with stone voussoirs, gilded wheat-sheaf
 *       keystones, flanking unloading canopies (`clothParts`), open arched portals
 *       into both cylindrical silos, grain sack stacks, and solid interior stair.
 *     - Floor 1: Walkable upper weighing and accounting gallery with cantilevered
 *       heavy-timber grain hoist lofts on both South and North gables, protruding
 *       oak crane booms, iron pulley wheels, and deep-recessed windows (`glassPanes`).
 *  4. Copper-Trimmed Slate Roof & Louvered Ventilation Cupola:
 *     Steep gabled slate roof with copper ridge flashing crowned by a central
 *     louvered clerestory ventilation cupola with glazed lantern panes (`glassPanes`),
 *     verdigris-copper dome, and territory grain-stewardship heraldic banners (`clothParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_granary_t3';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean dressed-stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 212;
const DIM_Y = 196;
const DIM_Z = 148;

const CX = 106;
const CZ = 74;

const PLAN_A = 20;
const PLAN_B = 192;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 20; // +0.250m main wagon hall & twin silo floor
const FLOOR2_Y = 72; // +3.500m upper weighing & accounting gallery floor
const PLATE = 114; // +6.125m main hall eave plate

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
  name: '领地谷仓三阶',
  nameEn: 'Abundant Harvest Great Granary (Tier 3)',
  districtId: 'territory_town_civic_granary',
  paletteKey: 'granary_ashlar_verdigris_copper',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 37 / 16,
  doorH: 46 / 16,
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
    Object.freeze({ id: 'south_wagon_unloading_arch', side: 'front', x: toX(CX), y: F1_M, z: toZ(114), clearWidthM: +(37 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_wagon_unloading_arch', side: 'rear', x: toX(CX), y: F1_M, z: toZ(34), clearWidthM: +(37 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_wagon_granary_hall',
      name: '一层贯通卸粮主厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(60), y: F1_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(152), y: toY(70), z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'west_cylindrical_grain_silo',
      name: '西侧石砌主粮筒仓',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(128),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: F1_M, z: toZ(58) }),
        max: Object.freeze({ x: toX(54), y: toY(128), z: toZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'east_cylindrical_grain_silo',
      name: '东侧石砌主粮筒仓',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(128),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(158), y: F1_M, z: toZ(58) }),
        max: Object.freeze({ x: toX(190), y: toY(128), z: toZ(90) }),
      }),
    }),
    Object.freeze({
      id: 'upper_weighing_accounting_gallery',
      name: '二层过秤账房回廊',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(60), y: F2_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(152), y: PLATE_M, z: toZ(110) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'granary_hall_to_accounting_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(70), y: F1_M, z: toZ(94) }),
      end: Object.freeze({ x: toX(70), y: F2_M, z: toZ(48) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_grain_sack_bay', role: 'storage', floor: 0, x: toX(138), y: F1_M, z: toZ(74) }),
    Object.freeze({ id: 'west_grain_sack_bay', role: 'storage', floor: 0, x: toX(74), y: F1_M, z: toZ(74) }),
    Object.freeze({ id: 'accounting_weigh_scale', role: 'desk', floor: 1, x: toX(134), y: F2_M, z: toZ(74) }),
  ]),
});

// Flagship Tier-3 Granary palette: dressed limestone ashlar, warm sandstone trim, heavy oak, verdigris copper & wheat gold
const PAL = Object.freeze({
  foundDark: 0x4b5158,
  foundMid: 0x626a73,
  foundLight: 0x7c858f,
  ashlarA: 0xbcb8ad,
  ashlarB: 0xa8a499,
  ashlarC: 0xcfcbbd,
  stoneTrim: 0xe3dfd2,
  flagstoneA: 0x8a8f96,
  flagstoneB: 0x757b82,
  timberDark: 0x4f3825,
  timberMid: 0x6e5034,
  timberLight: 0x8f6b47,
  floorOakA: 0xb08d63,
  floorOakB: 0x94734d,
  copperRoofDark: 0x3b695e,
  copperRoofMid: 0x4e8577,
  copperRoofLight: 0x67a191,
  slateRoofA: 0x404c59,
  slateRoofB: 0x526070,
  bronzeDark: 0x785928,
  bronzeGold: 0xd1a247,
  bronzeBright: 0xebca6e,
  ironDark: 0x2c3138,
  ironMid: 0x464e57,
  lampWarm: 0xffe08a,
  sackTan: 0xc4a46c,
  sackDark: 0x9e804e,
  bannerGold: 0xdba942,
  bannerGreen: 0x386646,
  tarpCream: 0xe6dcc5,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const _paintCache = new Map();
function getCachedPaint(base) {
  let fn = _paintCache.get(base);
  if (!fn) {
    fn = paint('ashlar', base);
    _paintCache.set(base, fn);
  }
  return fn;
}

function blockTone(base, x, y, z) {
  return getCachedPaint(base)(x & ~63, y & ~31, z & ~63);
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.floor(r * 1.4142 + 0.5);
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
 * 1. Solid dressed-stone foundation (minY = -1.0m), anti-damp platform & North/South wagon ramps
 */
function buildFoundationAndRamps(g) {
  // Solid subterranean stone plinth under central hall & twin silos y = 0..15
  fillBox(g, 52, 0, 28, 160, GRADE - 1, 120, (x, y, z) => {
    const isOuter = x <= 54 || x >= 158 || z <= 30 || z >= 118;
    return isOuter ? blockTone(((y >> 3) & 1) === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });
  // Octagonal silo subterranean stone footings at x = 38 and x = 174 (R = 23)
  for (const sx of [38, 174]) {
    for (let y = 0; y <= 19; y++) {
      const r = y < GRADE ? 23 : 22;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (!inOctagon(dx, dz, r)) continue;
          const isOuter = !inOctagon(dx, dz, r - 2);
          const col = isOuter
            ? blockTone(y === 19 ? PAL.stoneTrim : (((y >> 3) & 1) === 0 ? PAL.foundDark : PAL.foundMid), sx + dx, y, CZ + dz, 0.06)
            : PAL.foundDark;
          setVox(g, sx + dx, y, CZ + dz, col);
        }
      }
    }
  }

  // Central hall raised anti-damp stone platform y = 16..20
  fillBox(g, 54, 16, 30, 158, 19, 118, (x, y, z) =>
    blockTone(y === 19 ? PAL.stoneTrim : PAL.foundLight, x, y, z, 0.05));
  // Ground floor flagstone wagon lane & timber side decks at y = 20
  fillBox(g, 56, FLOOR1_Y, 32, 156, FLOOR1_Y, 116, (x, y, z) => {
    const isLane = Math.abs(x - CX) <= 20;
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return isLane
      ? (tile ? PAL.flagstoneA : PAL.flagstoneB)
      : (tile ? PAL.floorOakA : PAL.floorOakB);
  });

  // Gentle North (z = 20..31) & South (z = 117..128) stone wagon approach ramps
  for (let s = 0; s < 4; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 82, 16, 117 + s * 3, 130, topY, 119 + s * 3, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
    fillBox(g, 82, 16, 29 - s * 3, 130, topY, 31 - s * 3, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.foundMid);
  }
  // Ramp curb guards & iron wheel bollards
  for (const bx of [80, 132]) {
    fillBox(g, bx - 1, 16, 117, bx + 1, 24, 128, PAL.stoneTrim);
    fillBox(g, bx - 1, 16, 20, bx + 1, 24, 31, PAL.stoneTrim);
    fillBox(g, bx, 25, 126, bx, 28, 127, PAL.ironDark, MAT_METAL);
    fillBox(g, bx, 25, 21, bx, 28, 22, PAL.ironDark, MAT_METAL);
  }
}

/**
 * 2. Symmetric Twin Cylindrical Stone Grain Silo Towers with iron tension hoops & conical copper spires
 */
function buildTwinSiloTowers(g, glassPanes) {
  const siloXs = [38, 174];
  const rOut = 21;
  const rIn = 16;
  const hoopYs = [44, 78, 112];

  for (const sx of siloXs) {
    // Silo interior floor at y = 20
    for (let dz = -rIn; dz <= rIn; dz++) {
      for (let dx = -rIn; dx <= rIn; dx++) {
        if (inOctagon(dx, dz, rIn)) {
          setVox(g, sx + dx, FLOOR1_Y, CZ + dz, PAL.flagstoneA);
        }
      }
    }

    // Octagonal ashlar masonry drum y = 21..134 with 2-voxel iron hoops & corbel cornice
    for (let y = 21; y <= 134; y++) {
      const isHoop = hoopYs.some((hy) => Math.abs(y - hy) <= 1);
      const isCornice = y >= 129;
      const rCur = isCornice ? rOut + (y >= 132 ? 2 : 1) : isHoop ? rOut + 1 : rOut;
      for (let dz = -rCur; dz <= rCur; dz++) {
        for (let dx = -rCur; dx <= rCur; dx++) {
          if (!inOctagon(dx, dz, rCur)) continue;
          if (inOctagon(dx, dz, rIn)) continue;
          const isOuter = !inOctagon(dx, dz, rOut - 1);
          if (isHoop && !inOctagon(dx, dz, rOut)) {
            setVox(g, sx + dx, y, CZ + dz, ((y >> 1) & 1) === 0 ? PAL.ironDark : PAL.bronzeGold, MAT_METAL);
          } else if (isCornice) {
            setVox(g, sx + dx, y, CZ + dz, PAL.stoneTrim);
          } else {
            const col = isOuter
              ? blockTone(((y >> 3) & 1) === 0 ? PAL.ashlarB : PAL.ashlarA, sx + dx, y, CZ + dz, 0.05, 6, 4, 6)
              : PAL.ashlarB;
            setVox(g, sx + dx, y, CZ + dz, col);
          }
        }
      }
    }

    // Stepped stone corner buttresses on outer silo flanks for deep East/West facade relief
    const dirToCenter = sx < CX ? 1 : -1;
    const dirOut = -dirToCenter;
    for (const bz of [CZ - 10, CZ + 10]) {
      for (let y = 16; y <= 116; y++) {
        const reach = y < 48 ? 4 : y < 84 ? 3 : 2;
        const bx0 = sx + dirOut * rOut;
        const bx1 = sx + dirOut * (rOut + reach);
        const isCap = y === 47 || y === 83 || y === 116;
        fillBox(g, bx0, y, bz - 2, bx1, y, bz + 2, isCap ? PAL.stoneTrim : PAL.ashlarC);
      }
    }

    // Projecting outer silo grain inspection balcony & copper-capped chute hood (y = 58..74)
    const wxOut = sx + dirOut * rOut;
    fillBox(g, wxOut, 60, CZ - 7, wxOut + dirOut * 5, 62, CZ + 7, PAL.timberDark);
    fillBox(g, wxOut + dirOut * 4, 63, CZ - 7, wxOut + dirOut * 5, 70, CZ + 7, PAL.timberMid);
    clearBox(g, wxOut + dirOut, 63, CZ - 5, wxOut + dirOut * 3, 70, CZ + 5);
    fillBox(g, wxOut, 106, CZ - 8, wxOut + dirOut * 5, 108, CZ + 8, PAL.copperRoofMid);

    // Arched interior portal connecting silo to Central Granary Hall (y = 21..50)
    const px0 = sx + dirToCenter * 14;
    const px1 = sx + dirToCenter * 24;
    clearBox(g, px0, 21, CZ - 9, px1, 44, CZ + 9);
    for (let dz = -9; dz <= 9; dz++) {
      const h = Math.round(Math.sqrt(Math.max(0, 81 - dz * dz)) * 0.7);
      clearBox(g, px0, 44, CZ + dz, px1, 44 + h, CZ + dz);
    }

    // Stacked golden burlap grain sacks inside each silo base
    fillBox(g, sx - 8, 21, CZ - 10, sx + 8, 31, CZ - 3, (x, y, z) =>
      ((Math.floor(x / 6) + Math.floor(y / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.sackTan : PAL.sackDark));

    // Recessed ventilation & observation windows on outer 3 cardinal faces (upper y=86..102 + lower outer y=34..48)
    const winDirs = [
      { dx: dirOut, dz: 0, rotY: dirOut > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, y0: 86, y1: 102 },
      { dx: dirOut, dz: 0, rotY: dirOut > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, y0: 34, y1: 48 },
      { dx: 0, dz: 1, rotY: 0, y0: 86, y1: 102 },
      { dx: 0, dz: -1, rotY: Math.PI, y0: 86, y1: 102 },
    ];
    for (const wd of winDirs) {
      const wx = sx + wd.dx * rOut;
      const wz = CZ + wd.dz * rOut;
      if (wd.dx !== 0) {
        clearBox(g, wx - 4, wd.y0, wz - 4, wx + 4, wd.y1, wz + 4);
        fillBox(g, wx - wd.dx, wd.y0 - 2, wz - 5, wx + wd.dx * 2, wd.y0 - 1, wz + 5, PAL.stoneTrim);
        fillBox(g, wx - wd.dx, wd.y1 + 1, wz - 5, wx + wd.dx * 2, wd.y1 + 2, wz + 5, PAL.stoneTrim);
        fillBox(g, wx, wd.y0, wz, wx, wd.y1, wz, PAL.timberDark);
        glassPanes.push(Object.freeze({
          position: Object.freeze([toX(wx - wd.dx * 1.2), toY((wd.y0 + wd.y1) * 0.5), toZ(wz)]),
          rotation: Object.freeze([0, wd.rotY, 0]),
          size: Object.freeze([+(8 * VS).toFixed(4), +((wd.y1 - wd.y0) * VS).toFixed(4)]),
          tint: 0xffe4a8,
        }));
      } else {
        clearBox(g, wx - 4, wd.y0, wz - 4, wx + 4, wd.y1, wz + 4);
        fillBox(g, wx - 5, wd.y0 - 2, wz - wd.dz, wx + 5, wd.y0 - 1, wz + wd.dz * 2, PAL.stoneTrim);
        fillBox(g, wx - 5, wd.y1 + 1, wz - wd.dz, wx + 5, wd.y1 + 2, wz + wd.dz * 2, PAL.stoneTrim);
        fillBox(g, wx, wd.y0, wz, wx, wd.y1, wz, PAL.timberDark);
        glassPanes.push(Object.freeze({
          position: Object.freeze([toX(wx), toY((wd.y0 + wd.y1) * 0.5), toZ(wz - wd.dz * 1.2)]),
          rotation: Object.freeze([0, wd.rotY, 0]),
          size: Object.freeze([+(8 * VS).toFixed(4), +((wd.y1 - wd.y0) * VS).toFixed(4)]),
          tint: 0xffe4a8,
        }));
      }
    }

    // Steep octagonal verdigris-copper spire roof (y = 135..178) with gilded meridian ribs & finial
    for (let y = 135; y <= 178; y++) {
      const t = (y - 135) / 43;
      const rCone = Math.max(1, Math.round(24 * (1 - t) + 2 * Math.pow(1 - t, 3)));
      const rHollow = Math.max(0, rCone - 3);
      for (let dz = -rCone; dz <= rCone; dz++) {
        for (let dx = -rCone; dx <= rCone; dx++) {
          if (!inOctagon(dx, dz, rCone)) continue;
          if (rHollow > 0 && inOctagon(dx, dz, rHollow)) continue;
          const isRib = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && !inOctagon(dx, dz, rCone - 2);
          const col = isRib ? PAL.bronzeGold : (((y >> 2) & 1) === 0 ? PAL.copperRoofLight : PAL.copperRoofMid);
          setVox(g, sx + dx, y, CZ + dz, col, isRib ? MAT_METAL : null);
        }
      }
    }
    fillBox(g, sx - 1, 179, CZ - 1, sx + 1, 181, CZ + 1, PAL.bronzeGold, MAT_METAL);
    fillBox(g, sx, 182, CZ, sx, 186, CZ, PAL.bronzeBright, MAT_METAL);
  }
}

/**
 * 3. Central 2-Story Granary Hall, Drive-Through Wagon Archways, Cantilevered Hoist Lofts & Interior Stairs
 */
function buildCentralGranaryHall(g, glassPanes, clothParts) {
  const x0 = 56;
  const x1 = 156;
  const z0 = 34;
  const z1 = 114;

  // Perimeter ashlar stone walls y = 21..114 (4 voxels thick)
  for (let y = 21; y <= 114; y++) {
    const isBelt = y === 30 || y === 70 || y === 71 || y === 111 || y === 112;
    const wallFn = (x, yy, z) => {
      if (isBelt) return PAL.stoneTrim;
      return blockTone(yy < 70 ? PAL.ashlarB : PAL.ashlarA, x, yy, z, 0.06, 6, 4, 6);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 3, wallFn);
    fillBox(g, x0, y, z1 - 3, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 3, y, z1, wallFn);
    fillBox(g, x1 - 3, y, z0, x1, y, z1, wallFn);
  }

  // Re-open the arched silo portals through the central hall East/West end walls (y = 21..50)
  clearBox(g, x0 - 2, 21, CZ - 9, x0 + 5, 48, CZ + 9);
  clearBox(g, x1 - 5, 21, CZ - 9, x1 + 2, 48, CZ + 9);

  // Heavy stepped stone buttresses along South (z = 114) & North (z = 34) walls
  const buttressXs = [62, 82, 130, 150];
  for (const bx of buttressXs) {
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      for (let y = 16; y <= 112; y++) {
        const reach = y < 44 ? 6 : y < 78 ? 4 : 2;
        const isCap = y === 43 || y === 77 || y === 112;
        fillBox(g, bx - 3, y, zf, bx + 3, y, zf + dir * reach, (x, yy, z) =>
          isCap ? PAL.stoneTrim : blockTone(PAL.ashlarC, x, yy, z, 0.05));
      }
    }
  }

  // Grand North & South Semicircular Drive-Through Wagon Unloading Archways (x = 88..124, y = 21..66)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    clearBox(g, 88, 21, zf - 4, 124, 52, zf + 4);
    for (let dx = -18; dx <= 18; dx++) {
      const h = Math.round(Math.sqrt(Math.max(0, 324 - dx * dx)) * 0.78);
      clearBox(g, CX + dx, 52, zf - 4, CX + dx, 52 + h, zf + 4);
      // Molded projecting stone voussoirs
      for (let r = 1; r <= 4; r++) {
        const yRing = 52 + h + r;
        const col = r === 4 ? PAL.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? PAL.ashlarB : PAL.ashlarC);
        setVox(g, CX + dx, yRing, zf + dir, col);
        setVox(g, CX + dx, yRing, zf + dir * 2, col);
      }
    }
    // Gilded bronze wheat-sheaf keystone emblem
    fillBox(g, CX - 3, 66, zf + dir * 2, CX + 3, 72, zf + dir * 3, PAL.bronzeGold, MAT_METAL);
    fillBox(g, CX - 1, 68, zf + dir * 3, CX + 1, 70, zf + dir * 3, PAL.bronzeBright, MAT_METAL);

    // Projecting timber wagon unloading porch canopy flanking arch (z = zf + dir*1..10, y = 68..74)
    for (let dz = 1; dz <= 10; dz++) {
      const z = zf + dir * dz;
      const ry = 74 - Math.floor(dz * 0.5);
      fillBox(g, 82, ry - 1, z, 130, ry, z, ((dz >> 2) & 1) === 0 ? PAL.copperRoofMid : PAL.copperRoofDark);
    }
    // Porch awning cloth valance
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(CX), toY(66), toZ(zf + dir * 10.4)]),
      rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
      size: Object.freeze([+(44 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
      tint: PAL.tarpCream,
      pin: 'top',
      amplitude: 0.04,
      phase: dir > 0 ? 0.1 : 1.2,
    }));
  }

  // Floor 1 Upper Weighing & Accounting Gallery deck y = 71..72
  fillBox(g, x0 + 4, 71, z0 + 4, x1 - 4, FLOOR2_Y, z1 - 4, (x, y, z) =>
    (y === 71 ? PAL.timberDark : ((x >> 2) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB)));

  // Solid interior stone-and-oak staircase: Floor 0 (y = 20) -> Floor 1 (y = 72) along West hall bay
  clearBox(g, 64, 71, 46, 76, 73, 74); // stairwell opening in Floor 1 deck
  for (let step = 0; step < 26; step++) {
    const sy = 21 + step * 2;
    const sz = 96 - Math.floor(step * 1.85);
    fillBox(g, 65, sy - 1, sz - 2, 75, sy, sz, PAL.timberMid);
  }

  // Interior grain sack stacks & accounting weigh-bench
  fillBox(g, 132, 21, 50, 148, 33, 66, (x, y, z) =>
    ((Math.floor(x / 8) + Math.floor(y / 6)) % 2 === 0 ? PAL.sackTan : PAL.sackDark));
  fillBox(g, 132, 21, 82, 148, 31, 98, (x, y, z) =>
    ((Math.floor(x / 8) + Math.floor(y / 6)) % 2 === 0 ? PAL.sackDark : PAL.sackTan));
  fillBox(g, 128, 73, 68, 142, 81, 80, PAL.timberMid);

  // Cantilevered Heavy-Timber Grain Hoist Lofts & Pulley Booms on South & North Upper Gables (y = 74..128)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    const zOut = zf + dir * 12;
    // Heavy corbel brackets under cantilevered hoist loft (y = 74..80)
    for (const hx of [92, 106, 120]) {
      for (let s = 0; s < 6; s++) {
        fillBox(g, hx - 1, 75 + s, zf, hx + 1, 75 + s, zf + dir * (s * 2 + 2), PAL.timberDark);
      }
    }
    // Hoist loft timber bay walls (x = 90..122, y = 81..116, projecting to zOut)
    fillBox(g, 90, 81, zf, 122, 116, zOut, PAL.timberDark);
    clearBox(g, 94, 83, zf - dir * 3, 118, 112, zOut + dir * 2); // open loading bay inside hoist loft!
    // Hoist bay side posts & floor deck
    fillBox(g, 90, 81, zf, 122, 82, zOut, PAL.timberMid);
    // Protruding oak crane hoist boom & forged-iron pulley wheel at y = 112..116
    fillBox(g, CX - 2, 113, zf, CX + 2, 116, zOut + dir * 10, PAL.timberDark);
    fillBox(g, CX - 1, 108, zOut + dir * 7, CX + 1, 112, zOut + dir * 9, PAL.ironDark, MAT_METAL);
    fillBox(g, CX, 92, zOut + dir * 8, CX, 108, zOut + dir * 8, PAL.sackTan); // hanging hoist rope
    fillBox(g, CX - 1, 89, zOut + dir * 7, CX + 1, 91, zOut + dir * 9, PAL.bronzeGold, MAT_METAL); // hook
    // Gabled copper roof cap over hoist loft (y = 117..128)
    for (let dy = 0; dy <= 11; dy++) {
      const hw = Math.max(2, 18 - Math.floor(dy * 1.4));
      fillBox(g, CX - hw, 117 + dy, zf, CX + hw, 117 + dy, zOut + dir * 3, dy >= 10 ? PAL.bronzeGold : PAL.copperRoofMid, dy >= 10 ? MAT_METAL : null);
    }
  }

  // Deep-recessed multi-pane windows on Floor 0 & Floor 1 (South & North walls -> 8 windows, 8 glassPanes)
  const hallWins = [
    { side: 'front', x: 72, y0: 36, y1: 52, hw: 5 },
    { side: 'front', x: 140, y0: 36, y1: 52, hw: 5 },
    { side: 'rear', x: 72, y0: 36, y1: 52, hw: 5 },
    { side: 'rear', x: 140, y0: 36, y1: 52, hw: 5 },
    { side: 'front', x: 72, y0: 84, y1: 102, hw: 6 },
    { side: 'front', x: 140, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 72, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 140, y0: 84, y1: 102, hw: 6 },
  ];
  for (const w of hallWins) {
    const dir = w.side === 'front' ? 1 : -1;
    const zf = dir > 0 ? z1 : z0;
    clearBox(g, w.x - w.hw, w.y0, zf - 4, w.x + w.hw, w.y1, zf + 2);
    fillBox(g, w.x - w.hw - 2, w.y0 - 2, zf - 1, w.x + w.hw + 2, w.y0 - 1, zf + dir * 2, PAL.stoneTrim);
    fillBox(g, w.x - w.hw - 2, w.y1 + 1, zf - 1, w.x + w.hw + 2, w.y1 + 2, zf + dir * 2, PAL.stoneTrim);
    fillBox(g, w.x, w.y0, zf, w.x, w.y1, zf, PAL.timberDark);
    fillBox(g, w.x - w.hw, Math.floor((w.y0 + w.y1) * 0.5), zf, w.x + w.hw, Math.floor((w.y0 + w.y1) * 0.5), zf, PAL.timberDark);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(zf - dir * 1.4)]),
      rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
      size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
      tint: 0xffe4a8,
    }));
  }

  // Six territory grain-stewardship heraldic banners (`clothParts`) on South, North & Silo flanks
  const banners = [
    { x: 62, y: 94, z: z1 + 5.4, rotY: 0, tint: PAL.bannerGreen },
    { x: 150, y: 94, z: z1 + 5.4, rotY: 0, tint: PAL.bannerGold },
    { x: 62, y: 94, z: z0 - 5.4, rotY: Math.PI, tint: PAL.bannerGold },
    { x: 150, y: 94, z: z0 - 5.4, rotY: Math.PI, tint: PAL.bannerGreen },
    { x: 14.5, y: 96, z: CZ, rotY: -Math.PI * 0.5, tint: PAL.bannerGreen },
    { x: 197.5, y: 96, z: CZ, rotY: Math.PI * 0.5, tint: PAL.bannerGold },
  ];
  banners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.59).toFixed(2),
    }));
  });
}

/**
 * 4. Steep Copper-Trimmed Slate Main Roof & Rooftop Louvered Ventilation Cupola Lantern
 */
function buildRoofAndVentilationCupola(g, glassPanes) {
  // Steep gable slate roof over central hall (x = 52..160, z = 26..122, y = 114..156)
  for (let y = 114; y <= 156; y++) {
    const t = (y - 114) / 42;
    const zHalf = Math.max(2, Math.round(48 * (1 - t)));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const isEave = y <= 116;
    const isRidge = y >= 154;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = 52; x <= 160; x++) {
        const onSlope = z <= zMin + 2 || z >= zMax - 2 || x <= 55 || x >= 157;
        if (!onSlope && !isRidge) continue;
        const col = isRidge
          ? PAL.copperRoofLight
          : isEave
            ? PAL.copperRoofDark
            : blockTone(((y >> 2) & 1) === 0 ? PAL.slateRoofB : PAL.slateRoofA, x, y, z, 0.05, 6, 3, 6);
        setVox(g, x, y, z, col, isRidge ? MAT_METAL : null);
      }
    }
  }

  // Central Rooftop Louvered Ventilation Clerestory Cupola & Copper Dome (x = 92..120, z = 60..88, y = 152..186)
  fillBox(g, 92, 152, 60, 120, 158, 88, PAL.stoneTrim);
  // Open louvered clerestory posts & warm lantern core (y = 159..172)
  for (const cxp of [94, 106, 118]) {
    for (const czp of [62, 74, 86]) {
      if (cxp === 106 && czp === 74) continue;
      fillBox(g, cxp - 1, 159, czp - 1, cxp + 1, 172, czp + 1, PAL.timberDark);
    }
  }
  fillBox(g, CX - 4, 161, CZ - 4, CX + 4, 169, CZ + 4, PAL.lampWarm, MAT_LAMP);
  // 4 glazed clerestory cupola lantern panes
  glassPanes.push(
    Object.freeze({ position: Object.freeze([toX(CX), toY(165), toZ(87.4)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(CX), toY(165), toZ(60.6)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(119.4), toY(165), toZ(CZ)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(92.6), toY(165), toZ(CZ)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xffefc2 })
  );

  // Sculpted verdigris-copper ogee cupola dome & gilded wheat-sheaf spire (y = 173..186)
  for (let y = 173; y <= 183; y++) {
    const t = (y - 173) / 10;
    const hw = Math.max(2, Math.round(15 * Math.cos(t * Math.PI * 0.48)));
    for (let dz = -hw; dz <= hw; dz++) {
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.hypot(dx, dz) > hw + 0.5) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        setVox(g, CX + dx, y, CZ + dz, isRib ? PAL.bronzeGold : PAL.copperRoofMid, isRib ? MAT_METAL : null);
      }
    }
  }
  fillBox(g, CX - 1, 184, CZ - 1, CX + 1, 185, CZ + 1, PAL.bronzeGold, MAT_METAL);
  fillBox(g, CX, 186, CZ, CX, 191, CZ, PAL.bronzeBright, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndRamps(g);
  buildTwinSiloTowers(g, glassPanes);
  buildCentralGranaryHall(g, glassPanes, clothParts);
  buildRoofAndVentilationCupola(g, glassPanes);

  // ArchitecturalRelief portal arch & corner buttress piers on central granary hall
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const reliefStone = paint('ashlar', PAL.ashlarA);
  const reliefTrim = paint('ashlar', PAL.stoneTrim);
  const reliefKey = paint('metal', PAL.bronzeGold);
  for (const px of [PLAN_A + 6, PLAN_B - 6]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: reliefStone, trim: reliefTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE - 4, half: 3, stone: reliefStone, trim: reliefTrim });
  }
  archRing(frontStamp, {
    center: CX,
    spring: GRADE + 28,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: reliefTrim,
    joint: paint('ashlar', PAL.foundDark),
    key: reliefKey,
  });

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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_granary_t3_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_granary_t3_station',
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
      id: 'town_granary_t3_station',
      kind: 'station',
      domain: 'granary_storage',
      socket: 'sock_granary_t3_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,9,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_wagon_granary_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_wagon_granary_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_wagon_granary_hall","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"ground_wagon_granary_hall_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.8}],"connectors":[{"id":"door_alt_ground_wagon_granary_hall_alcove","kind":"doorway","from":"ground_wagon_granary_hall","to":"ground_wagon_granary_hall_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"ground_wagon_granary_hall_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_wagon_granary_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
