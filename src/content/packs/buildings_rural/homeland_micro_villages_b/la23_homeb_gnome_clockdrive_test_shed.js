/**
 * LA23 Seat 2 - Gnome Clockdrive Mechanical Test Shed
 * (c7_homeb_gnome_clockdrive_test_shed / 侏儒发条驱动试验棚)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Cut-Stone Plinth & South-West Clockdrive Test Ramp (minY = -1.0m):
 *     1.0m solid subterranean slate-stone foundation, checkered oak-and-iron test
 *     deck, brass-railed timber test-cart ramp, and stepped perimeter stone curbs.
 *  2. Verdigris Copper-Sheet & Riveted Brass-Frame Open Mechanical Test Shed:
 *     Six riveted brass-and-iron structural columns with arched knee braces, North
 *     buttressed tool-and-blueprint wall with circular brass porthole windows
 *     (`glassPanes`), West pressure-gauge parapet & glazed mainspring observation
 *     hood (`glassPanes`), South open gear-drive test bay with exposed giant brass
 *     flywheel emblem (`kineticParts`), and striped windbreak canvas awnings & test
 *     warning pennants (`clothParts`).
 *  3. Steam-Assist Test Boiler Furnace (True Continuous Hollow Through-Flue Chimney):
 *     East-bay riveted copper-and-brick test boiler with glowing firebox, brass
 *     pressure dome, and tall brass-banded copper exhaust chimney rising cleanly
 *     through the patinated copper roof with an unobstructed vertical hollow flue
 *     from firebox throat straight out the top exhaust cowl.
 *  4. Exposed Mainspring & Flywheel Dynamometer Rig + Dry-Masonry Cooling Basin:
 *     Central spoked iron flywheel & coiled brass mainspring test rig, full-width
 *     North wrench/gear tool wall, and a dry-masonry cut-stone cooling basin with
 *     ZERO baked water voxels (registered in `spec.waterBasin` & `interiorMeta.waterBasins`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, tile, brass, forged_metal, emissive_lamp via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_gnome_clockdrive_test_shed';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 180;
const DIM_Y = 176;
const DIM_Z = 140;

const CX = 90;
const CZ = 64;

const PLAN_A = 16;
const PLAN_B = 164;
const PLAN_C = 18;
const PLAN_D = 118;

const DECK_Y = 22; // +0.375m raised mechanical test deck
const PLATE = 82; // +4.125m brass-framed shed eave plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const DECK_M = toY(DECK_Y);
const PLATE_M = toY(PLATE);
const STORY_H = +((PLATE - DECK_Y) * VS).toFixed(4);

// Dry-masonry cut-stone radiator/spring cooling basin (ZERO baked water voxels)
const COOLING_BASIN = Object.freeze({
  id: 'clockdrive_stone_cooling_basin',
  name: '干砌发条散热冷却石槽',
  shape: 'rect',
  floorY: toY(27),
  rimY: toY(35),
  waterLevelY: toY(33),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(139), y: toY(27), z: toZ(77) }),
    max: Object.freeze({ x: toX(151), y: toY(35), z: toZ(91) }),
  }),
});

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
  voxelSizeMeters: VS,
  id: entryId,
  name: '侏儒发条驱动试验棚',
  nameEn: 'Gnome Clockdrive Mechanical Test Shed',
  districtId: 'homeland_micro_villages_b',
  paletteKey: 'gnome_verdigris_brass_clockwork',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 58 / 16,
  doorH: 54 / 16,
  waterBasin: COOLING_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'clockdrive_south_test_bay',
      side: 'front',
      x: toX(CX),
      y: DECK_M,
      z: toZ(108),
      clearWidthM: +(58 * VS).toFixed(4),
      clearHeightM: +(54 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_clockdrive_dynamometer_bay',
      name: '半露天发条飞轮试车大厅',
      floor: 0,
      floorY: DECK_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(156), y: PLATE_M, z: toZ(106) }),
      }),
    }),
    Object.freeze({
      id: 'south_clockwork_cart_ramp_apron',
      name: '南侧履带试车木坡台',
      floor: 0,
      floorY: DECK_M,
      ceilingY: toY(112),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(106) }),
        max: Object.freeze({ x: toX(156), y: toY(112), z: toZ(124) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([COOLING_BASIN]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'mainspring_flywheel_rig', role: 'dynamometer', floor: 0, x: toX(54), y: DECK_M, z: toZ(58) }),
    Object.freeze({ id: 'gear_transmission_bench', role: 'workbench', floor: 0, x: toX(98), y: DECK_M, z: toZ(66) }),
    Object.freeze({ id: 'steam_assist_test_boiler', role: 'boiler', floor: 0, x: toX(148), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'stone_cooling_basin', role: 'quench_basin', floor: 0, x: toX(145), y: DECK_M, z: toZ(84) }),
    Object.freeze({ id: 'north_wrench_tool_wall', role: 'tool_wall', floor: 0, x: toX(88), y: DECK_M, z: toZ(26) }),
  ]),
});

// Gnome clockwork palette: verdigris copper, riveted brass, slate stone, warm plaster, walnut & amber gauges
const PAL = Object.freeze({
  foundDark: 0x3a3f45,
  foundMid: 0x4c5259,
  quoinStone: 0x78808a,
  stoneTrim: 0xc2c8cf,
  wallCream: 0xdcd2bf,
  wallWarm: 0xbfb39e,
  timberDark: 0x5c412b,
  floorOakA: 0x9e886b,
  floorOakB: 0x78664e,
  copperDark: 0x42615c,
  copperMid: 0x537872,
  copperTeal: 0x497873,
  brassDark: 0x876e45,
  brassMid: 0xbd9246,
  brassBright: 0xe6b84c,
  ironDark: 0x2b2f36,
  ironSteel: 0x7c8591,
  awningCopper: 0x9e582b,
  awningCream: 0xe8dec7,
  gaugeWhite: 0xf0eadc,
  gaugeRed: 0xc93b2b,
  lampGlow: 0xffc74d,
  boilerFlame: 0xff7724,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const PAINT_COPPER = paint('tile', PAL.copperDark);
const PAINT_WALL = paint('plaster', PAL.wallCream);
const PAINT_QUOIN = paint('ashlar', PAL.quoinStone);
const PAINT_BRASS = paint('metal', PAL.brassMid);
const PAINT_BRASS_HI = paint('metal', PAL.brassBright);

function blockTone(base, x, y, z, amp = 0.05, sx = 6, sy = 4, sz = 6) {
  if (base === PAL.copperDark) return PAINT_COPPER(x, y, z);
  if (base === PAL.wallCream) return PAINT_WALL(x, y, z);
  if (base === PAL.foundMid) return PAINT_QUOIN(x, y, z);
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
 * 1. Solid Subterranean Slate Foundation (minY = -1.0m), Checkered Test Deck & Clockdrive Cart Ramp
 */
function buildFoundationAndTestRamp(g) {
  // Solid subterranean slate foundation y = 0..15
  fillBox(g, 12, 0, 12, 168, GRADE - 1, 128, (x, y, z) => {
    const outer = x <= 15 || x >= 165 || z <= 15 || z >= 125;
    return outer ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.05) : PAL.foundDark;
  });

  // Raised cut-stone work plinth & checkered oak-and-iron test deck y = 16..22
  fillBox(g, 16, 16, 16, 164, DECK_Y, 120, (x, y, z) => {
    const isEdge = x <= 19 || x >= 161 || z <= 19 || z >= 117;
    if (isEdge) return y === DECK_Y ? PAL.stoneTrim : blockTone(PAL.quoinStone, x, y, z, 0.05);
    if (y === DECK_Y) {
      return (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB;
    }
    return PAL.foundMid;
  });

  // South-West Timber & Brass-Rail Clockdrive Test-Cart Ramp (x = 26..66, z = 121..134)
  for (let s = 0; s < 12; s++) {
    const topY = DECK_Y - Math.floor((s / 12) * 6);
    fillBox(g, 28, 16, 121 + s, 64, topY, 121 + s, (x, y, z) =>
      (x === 33 || x === 34 || x === 58 || x === 59) ? PAL.brassMid : PAL.floorOakB,
      null);
  }
  // Brass guide rails flanking the test-cart ramp
  fillBox(g, 26, 20, 121, 28, 26, 132, PAL.brassDark, MAT_METAL);
  fillBox(g, 64, 20, 121, 66, 26, 132, PAL.brassDark, MAT_METAL);

  // South-East Cut-Stone Technician Steps (x = 88..134, z = 121..128)
  for (let s = 0; s < 3; s++) {
    const topY = DECK_Y - 1 - s * 2;
    fillBox(g, 88, 16, 121 + s * 3, 134, topY, 123 + s * 3, (x, y, z) =>
      y === topY ? PAL.stoneTrim : PAL.quoinStone);
  }
}

/**
 * 2. Verdigris Copper-Sheet & Riveted Brass-Frame Test Shed, Portholes, Pressure Gauge & Roof
 */
function buildBrassFrameShedAndRoof(g, glassPanes, clothParts) {
  // Six heavy riveted brass-and-iron structural columns on chamfered stone plinths
  const colXs = [22, 90, 158];
  const colZs = [22, 106];
  for (const cx of colXs) {
    for (const cz of colZs) {
      fillBox(g, cx - 4, 23, cz - 4, cx + 4, 28, cz + 4, PAL.quoinStone);
      fillBox(g, cx - 3, 29, cz - 3, cx + 3, 30, cz + 3, PAL.brassDark, MAT_METAL);
      fillBox(g, cx - 2, 31, cz - 2, cx + 2, PLATE, cz + 2, (x, y, z) =>
        (y % 10 === 0) ? PAL.brassBright : PAL.ironDark, MAT_METAL);
      // Riveted brass collar brackets at column top
      fillBox(g, cx - 4, 74, cz - 4, cx + 4, 80, cz + 4, PAL.brassMid, MAT_METAL);
    }
  }
  // Arched brass knee braces along South, West & East open bays
  for (const [cx, cz, dx, dz] of [
    [22, 106, 1, 0], [90, 106, -1, 0], [90, 106, 1, 0], [158, 106, -1, 0],
    [22, 106, 0, -1], [22, 22, 0, 1], [158, 106, 0, -1], [158, 22, 0, 1],
  ]) {
    for (let s = 0; s < 12; s++) {
      const bx = cx + dx * (3 + s);
      const bz = cz + dz * (3 + s);
      const by = 62 + s;
      fillBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, PAL.brassDark, MAT_METAL);
    }
  }
  // Overhead riveted brass gantry & perimeter eave beams (y = 77..82)
  fillBox(g, 16, 77, 19, 164, 82, 25, PAL.brassDark, MAT_METAL);
  fillBox(g, 16, 77, 103, 164, 82, 109, PAL.brassDark, MAT_METAL);
  for (const cx of colXs) {
    fillBox(g, cx - 3, 77, 18, cx + 3, 82, 110, PAL.brassDark, MAT_METAL);
  }

  // North Rear Buttressed Stone & Verdigris-Copper Tool Wall (x = 18..162, z = 18..23, y = 23..78)
  fillBox(g, 18, 23, 18, 162, 78, 23, (x, y, z) => {
    if (y === 46 || y === 77) return PAL.brassMid;
    if (y < 46) return blockTone(PAL.copperDark, x, y, z, 0.05);
    return blockTone(PAL.wallCream, x, y, z, 0.04);
  });
  // ArchitecturalRelief stepped rear piers & brass porthole crown arches
  const rearStamp = wallFrame(g, 'rear', 18);
  for (const bx of [22, 56, 90, 124, 158]) {
    steppedPier(rearStamp, { center: bx, base: 23, spring: 76, half: 2, stone: PAINT_QUOIN, trim: PAINT_BRASS });
  }
  for (const px of [39, 73, 107]) {
    archRing(rearStamp, { center: px, spring: 60, radius: 7, thickness: 2, depth: 3, stone: PAINT_BRASS, joint: PAL.brassDark, key: PAINT_BRASS_HI });
  }
  // Stepped exterior North stone & brass buttresses (5 ribs for crisp rear relief)
  for (const bx of [22, 56, 90, 124, 158]) {
    for (let y = 23; y <= 77; y++) {
      const reach = y < 46 ? 6 : 4;
      const isBand = y === 45 || y === 77;
      fillBox(g, bx - 2, y, 18 - reach, bx + 2, y, 18, isBand ? PAL.brassBright : PAL.quoinStone, isBand ? MAT_METAL : null);
    }
  }
  // Recessed exterior wall panels, projecting brass steam manifold pipes & horizontal copper pressure tank on North wall
  for (const [xa, xb] of [[26, 52], [60, 86], [94, 120], [128, 154]]) {
    clearBox(g, xa, 26, 18, xb, 43, 19);
    clearBox(g, xa, 49, 18, xb, 74, 19);
    fillBox(g, xa - 1, 44, 14, xb + 1, 46, 18, PAL.brassMid, MAT_METAL);
    fillBox(g, xa - 1, 74, 14, xb + 1, 76, 18, PAL.brassBright, MAT_METAL);
  }
  // Exterior brass steam manifold pipe & vertical valve risers along North facade (z = 13..16)
  fillBox(g, 24, 33, 14, 156, 35, 16, PAL.brassBright, MAT_METAL);
  for (const rx of [39, 73, 107, 141]) {
    fillBox(g, rx - 1, 23, 14, rx + 1, 46, 16, PAL.copperMid, MAT_METAL);
    fillBox(g, rx - 2, 32, 13, rx + 2, 36, 17, PAL.brassDark, MAT_METAL);
  }
  // North-East exterior cylindrical copper pressure reservoir on stone cradles (x = 130..152, z = 11..17, y = 23..42)
  fillBox(g, 132, 23, 12, 135, 30, 17, PAL.quoinStone);
  fillBox(g, 147, 23, 12, 150, 30, 17, PAL.quoinStone);
  fillBox(g, 129, 30, 12, 153, 41, 17, (x, y, z) =>
    (x === 134 || x === 148) ? PAL.brassBright : PAL.copperTeal, MAT_METAL);

  // Three Circular Riveted-Brass Porthole Windows on North Wall (x = 39, 73, 107, y = 52..68 -> 3 glassPanes)
  for (const px of [39, 73, 107]) {
    clearBox(g, px - 7, 52, 17, px + 7, 68, 24);
    // Brass circular bezel frame
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 6.8 && d <= 9.2) {
          fillBox(g, px + dx, 60 + dy, 16, px + dx, 60 + dy, 23, PAL.brassMid, MAT_METAL);
        }
      }
    }
    fillBox(g, px, 52, 20, px, 68, 20, PAL.ironDark, MAT_METAL);
    fillBox(g, px - 7, 60, 20, px + 7, 60, 20, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(px), toY(60), toZ(21.2)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      tint: 0x9ce0f5,
    }));
  }

  // West Half-Wall, External Giant Brass Pressure Gauge Dial & Stepped Piers (x = 18..23, z = 24..104)
  fillBox(g, 18, 23, 24, 23, 46, 104, (x, y, z) =>
    y === 46 ? PAL.brassMid : blockTone(PAL.copperDark, x, y, z, 0.05));
  for (const pz of [40, 64, 88]) {
    fillBox(g, 13, 23, pz - 3, 18, 47, pz + 3, PAL.quoinStone);
    fillBox(g, 12, 46, pz - 4, 19, 47, pz + 4, PAL.brassBright, MAT_METAL);
  }
  // Giant Mounted Brass Pressure-Gauge Dial on West Exterior Facade (z = 64, y = 50..72)
  for (let dy = -10; dy <= 10; dy++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = Math.hypot(dz, dy);
      if (d > 10.2) continue;
      if (d >= 8.0) {
        fillBox(g, 14, 61 + dy, 64 + dz, 18, 61 + dy, 64 + dz, PAL.brassBright, MAT_METAL);
      } else {
        setVox(g, 15, 61 + dy, 64 + dz, PAL.gaugeWhite);
        setVox(g, 16, 61 + dy, 64 + dz, PAL.ironDark, MAT_METAL);
      }
    }
  }
  // Red pressure-gauge indicator needle
  for (let k = 0; k < 7; k++) {
    setVox(g, 14, 61 + k, 64 + Math.floor(k * 0.6), PAL.gaugeRed);
  }
  glassPanes.push(Object.freeze({
    position: Object.freeze([toX(13.6), toY(61), toZ(64)]),
    rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
    tint: 0xdff5ff,
  }));

  // East Low Stone-and-Copper Wall framing Boiler & Cooling Basin (x = 157..162, z = 24..104)
  fillBox(g, 157, 23, 24, 162, 46, 104, (x, y, z) =>
    y === 46 ? PAL.brassMid : blockTone(PAL.copperDark, x, y, z, 0.05));
  for (const pz of [40, 64, 88]) {
    fillBox(g, 162, 23, pz - 3, 167, 47, pz + 3, PAL.quoinStone);
    fillBox(g, 161, 46, pz - 4, 168, 47, pz + 4, PAL.brassBright, MAT_METAL);
  }

  // Patinated Verdigris Copper-Sheet Pitched Roof with Standing-Seam Brass Ribs (x = 12..168, z = 12..116, y = 80..124)
  const ridgeZ = 64;
  for (let dz = -52; dz <= 52; dz++) {
    const gz = ridgeZ + dz;
    const adz = Math.abs(dz);
    const ry = 120 - Math.floor(adz * 0.72);
    for (let gx = 12; gx <= 168; gx++) {
      // Leave open light-well in roof center for raised brass clerestory vent cupola (x = 72..108, z = 54..74)
      if (gx >= 72 && gx <= 108 && gz >= 54 && gz <= 74) continue;
      // Leave clearance for East copper boiler exhaust chimney (x = 143..153, z = 33..43)
      if (gx >= 143 && gx <= 153 && gz >= 33 && gz <= 43) continue;
      setVox(g, gx, ry - 1, gz, PAL.timberDark);
      const isBarge = gx <= 14 || gx >= 166;
      const isRib = (gx - 12) % 8 === 0;
      const col = isBarge ? PAL.brassBright : (isRib ? PAL.brassMid : PAL.copperMid);
      setVox(g, gx, ry, gz, col, (isBarge || isRib) ? MAT_METAL : null);
      if (isRib || adz === 52) {
        setVox(g, gx, ry + 1, gz, isRib ? PAL.brassBright : PAL.copperDark, isRib ? MAT_METAL : null);
      }
    }
  }
  // Sculpted Brass-and-Timber Gable Pediments (West x = 20..24, East x = 156..160)
  for (const gx of [20, 156]) {
    for (let dz = -40; dz <= 40; dz++) {
      const gz = ridgeZ + dz;
      const topY = 118 - Math.floor(Math.abs(dz) * 0.72);
      for (let y = PLATE + 1; y <= topY; y++) {
        const isFrame = Math.abs(dz) <= 2 || Math.abs(dz) === 20 || y === 96;
        fillBox(g, gx, y, gz, gx + 3, y, gz, isFrame ? PAL.brassDark : PAL.copperTeal, isFrame ? MAT_METAL : null);
      }
    }
  }
  // Riveted Brass Roof Ridge & Raised Central Glazed Vent Skylight Cupola (x = 70..110, z = 52..76, y = 112..140)
  fillBox(g, 12, 120, ridgeZ - 2, 70, 123, ridgeZ + 2, PAL.brassBright, MAT_METAL);
  fillBox(g, 110, 120, ridgeZ - 2, 168, 123, ridgeZ + 2, PAL.brassBright, MAT_METAL);
  for (const [px, pz] of [[70, 52], [90, 52], [110, 52], [70, 76], [90, 76], [110, 76]]) {
    fillBox(g, px - 1, 110, pz - 1, px + 1, 130, pz + 1, PAL.brassMid, MAT_METAL);
  }
  fillBox(g, 69, 129, 51, 111, 131, 77, PAL.brassBright, MAT_METAL);
  clearBox(g, 72, 112, 54, 108, 131, 74);
  for (let dz = -14; dz <= 14; dz++) {
    const ry = 139 - Math.floor(Math.abs(dz) * 0.6);
    fillBox(g, 68, ry, ridgeZ + dz, 112, ry, ridgeZ + dz, PAL.copperDark);
  }
  fillBox(g, 68, 140, ridgeZ - 1, 112, 141, ridgeZ + 1, PAL.brassBright, MAT_METAL);
  glassPanes.push(
    Object.freeze({ position: Object.freeze([toX(CX), toY(122), toZ(76)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(36 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xbdeeff }),
    Object.freeze({ position: Object.freeze([toX(CX), toY(122), toZ(52)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(36 * VS).toFixed(4), +(12 * VS).toFixed(4)]), tint: 0xbdeeff })
  );

  // Exposed Giant Riveted-Brass Cogwheel Emblem mounted on South Eave Header (x = 78..102, y = 76..100, z = 109..112)
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const isTooth = d >= 9.0 && d <= 11.4 && Math.cos(ang * 8) > 0.25;
      const isRim = d >= 6.8 && d <= 9.2;
      const isSpoke = d < 7.0 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || d <= 2.5);
      if (isTooth || isRim || isSpoke) {
        fillBox(g, CX + dx, 88 + dy, 109, CX + dx, 88 + dy, 111, PAL.brassBright, MAT_METAL);
      }
    }
  }

  // Hanging Brass-Caged Test-Bay Work Lanterns under South Eaves (`glassPanes`)
  for (const lx of [36, 74, 106, 144]) {
    fillBox(g, lx, 71, 109, lx, 78, 109, PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 69, 107, lx + 2, 70, 111, PAL.brassMid, MAT_METAL);
    fillBox(g, lx - 1, 65, 108, lx + 1, 68, 110, PAL.lampGlow, MAT_LAMP);
    fillBox(g, lx - 2, 64, 107, lx + 2, 64, 111, PAL.brassMid, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(lx), toY(66.5), toZ(111.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(4 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      tint: 0xffe8a6,
    }));
  }

  // Striped Copper-Orange & Cream Windbreak Canvas Awnings & Test Warning Pennants (`clothParts`)
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(56), toY(76), toZ(110.5)]),
      rotation: Object.freeze([-0.55, 0, 0]),
      size: Object.freeze([+(50 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningCopper,
      pin: 'top',
      amplitude: 0.05,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(124), toY(76), toZ(110.5)]),
      rotation: Object.freeze([-0.55, 0, 0]),
      size: Object.freeze([+(50 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningCream,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toX(14), toY(70), toZ(88)]),
      rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: PAL.awningCopper,
      pin: 'top',
      amplitude: 0.07,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(166), toY(70), toZ(88)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: PAL.awningCopper,
      pin: 'top',
      amplitude: 0.07,
      phase: 2.4,
    })
  );
}

/**
 * 3. Exposed Mainspring & Flywheel Dynamometer, Steam-Assist Boiler (True Hollow Flue!), Tool Wall & Cooling Basin
 */
function buildClockworkRigsBoilerAndBasin(g, glassPanes) {
  // Exposed Giant Mainspring & Spoked Iron Flywheel Dynamometer Test Rig (x = 34..74, z = 44..72)
  fillBox(g, 36, 23, 46, 72, 34, 70, PAL.quoinStone);
  fillBox(g, 35, 34, 45, 73, 36, 71, PAL.ironDark, MAT_METAL);
  // Coiled brass mainspring drum (x = 40..54, y = 37..55, z = 52..64)
  for (let dy = -8; dy <= 8; dy++) {
    for (let dz = -8; dz <= 8; dz++) {
      const d = Math.hypot(dz, dy);
      if (d <= 8.2 && (d >= 6.5 || (d >= 3.5 && d <= 4.8) || d <= 2.0)) {
        fillBox(g, 42, 46 + dy, 58 + dz, 52, 46 + dy, 58 + dz, PAL.brassBright, MAT_METAL);
      }
    }
  }
  // Horizontal steel drive axle connecting mainspring to spoked iron flywheel
  fillBox(g, 38, 45, 57, 72, 47, 59, PAL.ironSteel, MAT_METAL);
  // Spoked cast-iron test flywheel (x = 60..64, y = 37..61, z = 46..70)
  for (let dy = -11; dy <= 11; dy++) {
    for (let dz = -11; dz <= 11; dz++) {
      const d = Math.hypot(dz, dy);
      const isRim = d >= 8.8 && d <= 11.2;
      const isSpoke = d < 9.0 && (Math.abs(dz) <= 1 || Math.abs(dy) <= 1);
      if (isRim || isSpoke) {
        fillBox(g, 61, 48 + dy, 58 + dz, 64, 48 + dy, 58 + dz, PAL.ironDark, MAT_METAL);
      }
    }
  }
  // Glazed safety observation hood over mainspring drum (glassPanes)
  glassPanes.push(Object.freeze({
    position: Object.freeze([toX(47), toY(50), toZ(69.5)]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
    tint: 0xc2f0ff,
  }));

  // Central Gear-Transmission Assembly Bench & Blueprint Stand (x = 84..116, z = 58..76)
  fillBox(g, 86, 23, 60, 114, 35, 74, PAL.timberDark);
  clearBox(g, 89, 23, 61, 111, 32, 74);
  fillBox(g, 85, 35, 59, 115, 36, 75, PAL.floorOakA);
  fillBox(g, 92, 37, 64, 102, 42, 70, PAL.brassMid, MAT_METAL);
  fillBox(g, 106, 37, 65, 110, 41, 69, PAL.lampGlow, MAT_LAMP);

  // Full-Width North Wrench, Caliper & Spare-Gear Tool Wall (x = 30..124, z = 24..28)
  fillBox(g, 30, 23, 24, 124, 34, 29, PAL.timberDark);
  fillBox(g, 30, 44, 24, 124, 46, 26, PAL.brassDark, MAT_METAL);
  for (let tx = 36; tx <= 118; tx += 10) {
    fillBox(g, tx, 38, 25, tx + 2, 52, 26, PAL.ironSteel, MAT_METAL);
    fillBox(g, tx - 1, 50, 25, tx + 3, 53, 26, PAL.brassBright, MAT_METAL);
  }

  // East-Bay Steam-Assist Test Boiler Furnace & Tall Copper Exhaust Pipe Chimney (x = 138..156, z = 26..50)
  fillBox(g, 138, 23, 26, 156, 48, 50, (x, y, z) =>
    (y === 34 || y === 47) ? PAL.brassBright : PAL.copperDark, MAT_METAL);
  // Open glowing firebox facing West into test bay (x = 137..150, z = 33..43, y = 24..38)
  clearBox(g, 137, 24, 33, 150, 38, 43);
  fillBox(g, 141, 24, 35, 149, 28, 41, PAL.boilerFlame, MAT_LAMP);
  fillBox(g, 143, 28, 36, 147, 30, 40, PAL.lampGlow, MAT_LAMP);
  // Tall Brass-Banded Copper Exhaust Pipe Chimney rising cleanly past roof (y = 49..160)
  for (let y = 49; y <= 160; y++) {
    const isBand = (y - 50) % 14 === 0 || y === 158;
    const r = isBand ? 6 : 5;
    fillBox(g, 148 - r, y, 38 - r, 148 + r, y, 38 + r, isBand ? PAL.brassBright : PAL.copperMid, MAT_METAL);
  }
  // Rotating-style Brass Exhaust Vent Cowl Crown (y = 161..166)
  for (const [ox, oz] of [[143, 33], [151, 33], [143, 41], [151, 41]]) {
    fillBox(g, ox, 161, oz, ox + 1, 164, oz + 1, PAL.brassBright, MAT_METAL);
  }
  fillBox(g, 142, 165, 32, 154, 166, 44, PAL.brassMid, MAT_METAL);
  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 36) straight out chimney top (y = 164)!
  clearBox(g, 145, 36, 35, 151, 164, 41);

  // Dry-Masonry Cut-Stone Radiator & Spring Cooling Basin (x = 136..154, z = 74..94, y = 23..35) — ZERO BAKED WATER!
  fillBox(g, 136, 23, 74, 154, 35, 94, (x, y, z) =>
    y === 35 ? PAL.stoneTrim : blockTone(PAL.quoinStone, x, y, z, 0.05));
  // 100% Dry Hollow Stone Basin Cavity (floorY = y 27, rimY = y 35, ZERO water voxels!)
  clearBox(g, 139, 27, 77, 151, 35, 91);
  // Riveted brass corner bands around cooling stone basin
  fillBox(g, 135, 29, 73, 155, 30, 74, PAL.brassMid, MAT_METAL);
  fillBox(g, 135, 29, 94, 155, 30, 95, PAL.brassMid, MAT_METAL);
  fillBox(g, 135, 29, 73, 136, 30, 95, PAL.brassMid, MAT_METAL);
  fillBox(g, 154, 29, 73, 155, 30, 95, PAL.brassMid, MAT_METAL);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndTestRamp(g);
  buildBrassFrameShedAndRoof(g, glassPanes, clothParts);
  buildClockworkRigsBoilerAndBasin(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const kineticParts = Object.freeze([
    Object.freeze({
      id: 'south_brass_cogwheel_emblem',
      kind: 'rotate',
      pivot: Object.freeze([toX(CX), toY(88), toZ(110)]),
      axis: Object.freeze([0, 0, 1]),
      speedRad: 0.45,
    }),
    Object.freeze({
      id: 'dynamometer_iron_flywheel',
      kind: 'rotate',
      pivot: Object.freeze([toX(62.5), toY(48), toZ(58)]),
      axis: Object.freeze([1, 0, 0]),
      speedRad: 0.9,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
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
  return h;
}
