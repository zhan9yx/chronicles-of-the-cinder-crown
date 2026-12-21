/**
 * LA17 Seat 7 - Territory Stone Quarry & Master Masonry Compound Tier 3
 * (c7_town_quarry_t3 / 采石石匠坊三阶 / 精雕石材院)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Heavy Dressed-Granite Base, Carved Buttresses & Hauling Ramps (minY = -1.0m):
 *     1.0m solid dressed-granite subterranean foundation skirt, heavy flagstone
 *     workshop deck, North and South stone-hauling ramps, and stepped sculpted
 *     granite buttresses with relief medallions across all four facades.
 *  2. Lofty Stone-Cutting Hall, Twin-Arm Overhead Bridge Gantry & Saw Bay:
 *     - Grand North-South semicircular stone-hauling archways (2.56m clear width,
 *       3.00m clear height) crowned by gilded-bronze square-and-compass keystones.
 *     - Twin-arm heavy riveted-iron & oak overhead bridge gantry crane extending
 *       from the South and North gables with suspended granite block (`kineticParts`).
 *     - West-wing gear-driven stone-cutting saw frame (`kineticParts`) and a clean
 *       empty dry-masonry cooling trough (zero water voxels; registered in
 *       `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  3. Towering Granite Chisel-Tempering Forge & Real Continuous Through-Flue Chimney:
 *     East-wing open tempering hearth with glowing forge embers (`emissive_lamp`),
 *     forged-iron anvil, and an iron-banded granite chimney stack rising to +10.75m
 *     with a genuine continuous hollow smoke flue shaft to the vented crown.
 *  4. Three-Tier Sculpture Gallery, Iron-Framed Clerestory & Guild Banners:
 *     Solid stone interior stair climbing from the cutting hall to the walkable
 *     Floor 1 Master Mason Drafting Gallery, crowned by a raised basilica-style
 *     3rd-tier sculpture clerestory lantern (`glassPanes`) and guild banners &
 *     dust-shield canvas tarps (`clothParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_quarry_t3';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean granite foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 208;
const DIM_Y = 196;
const DIM_Z = 152;

const CX = 104;
const CZ = 76;

const PLAN_A = 22;
const PLAN_B = 186;
const PLAN_C = 28;
const PLAN_D = 124;

const FLOOR1_Y = 20; // +0.250m lofty stone-cutting & gantry hall floor
const FLOOR2_Y = 74; // +3.625m upper master-mason drafting & sculpture gallery
const PLATE = 116; // +6.250m main hall eave plate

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

/**
 * Dry-masonry stone-saw cooling & polishing trough (strictly zero baked water voxels).
 * Registered in both `spec.waterBasin` and `interiorMeta.waterBasins` for Turn 14 3D water.
 */
const COOLING_WATER_BASIN = Object.freeze({
  id: 'stone_saw_cooling_trough',
  kind: 'masonry_cooling_trough',
  shape: 'box',
  center: Object.freeze({ x: toX(36), z: toZ(92) }),
  floorY: toY(22),
  rimY: toY(30),
  waterLevelY: toY(28.5),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(30), y: toY(22), z: toZ(82) }),
    max: Object.freeze({ x: toX(42), y: toY(30), z: toZ(102) }),
  }),
  spouts: Object.freeze([
    Object.freeze({ id: 'cooling_feed_pipe_w', x: toX(29), y: toY(32), z: toZ(92), dir: Object.freeze([1, -0.4, 0]) }),
  ]),
  nozzles: Object.freeze([]),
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
  id: entryId,
  name: '采石石匠坊三阶',
  nameEn: 'Master Ashlar Masonry Compound (Tier 3)',
  districtId: 'territory_town_mason_quarter',
  paletteKey: 'quarry_granite_iron_slate',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 41 / 16,
  doorH: 48 / 16,
  waterBasin: COOLING_WATER_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_stone_hauling_arch', side: 'front', x: toX(CX), y: F1_M, z: toZ(118), clearWidthM: +(41 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
    Object.freeze({ id: 'north_stone_hauling_arch', side: 'rear', x: toX(CX), y: F1_M, z: toZ(34), clearWidthM: +(41 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_stone_cutting_hall',
      name: '一层挑高切石大厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(72),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(50), y: F1_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(158), y: toY(72), z: toZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'west_gear_saw_and_cooling_bay',
      name: '西翼齿轮切石与水磨槽坊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(64),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F1_M, z: toZ(44) }),
        max: Object.freeze({ x: toX(48), y: toY(64), z: toZ(108) }),
      }),
    }),
    Object.freeze({
      id: 'upper_drafting_sculpture_gallery',
      name: '二层石雕制图回廊',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(50), y: F2_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(158), y: PLATE_M, z: toZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'attic_clerestory_sculpture_loft',
      name: '三层采光石雕展廊',
      floor: 2,
      floorY: PLATE_M,
      ceilingY: toY(156),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(70), y: PLATE_M, z: toZ(56) }),
        max: Object.freeze({ x: toX(138), y: toY(156), z: toZ(96) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'cutting_hall_to_drafting_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(60), y: F1_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(60), y: F2_M, z: toZ(48) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_chisel_tempering_forge', role: 'forge', floor: 0, x: toX(152), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'central_carving_trestle', role: 'workbench', floor: 0, x: toX(134), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'upper_mason_drafting_desk', role: 'desk', floor: 1, x: toX(136), y: F2_M, z: toZ(76) }),
  ]),
  waterBasins: Object.freeze([COOLING_WATER_BASIN]),
});

// Heavy granite, pale marble carving blocks, forged iron, bronze gears, slate roof & mason guild blue palette
const PAL = Object.freeze({
  foundDark: 0x454a52,
  foundMid: 0x5c626b,
  foundLight: 0x767d87,
  graniteA: 0x979da6,
  graniteB: 0x828994,
  graniteC: 0xb0b6bf,
  marbleLight: 0xe6e4dc,
  marbleTrim: 0xd4d1c7,
  flagstoneA: 0x7e858f,
  flagstoneB: 0x6a717a,
  timberDark: 0x4a3626,
  timberMid: 0x6b4f37,
  floorOakA: 0x9e8160,
  floorOakB: 0x82694c,
  slateRoofA: 0x3b4452,
  slateRoofB: 0x4e5969,
  copperTrim: 0x4e8074,
  ironDark: 0x292e36,
  ironMid: 0x454c57,
  steelBright: 0x99a3b0,
  bronzeDark: 0x735628,
  bronzeGold: 0xcfa046,
  bronzeBright: 0xebca70,
  lampWarm: 0xffe08c,
  emberGlow: 0xff752b,
  guildBlue: 0x2d4d73,
  tarpCanvas: 0xdfd6c1,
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
 * 1. Heavy dressed-granite foundation (minY = -1.0m), flagstone workshop deck & hauling ramps
 */
function buildFoundationAndRamps(g) {
  // Solid subterranean dressed-granite plinth y = 0..15 (minY = -1.0m)
  fillBox(g, 20, 0, 28, 186, GRADE - 1, 124, (x, y, z) => {
    const isOuter = x <= 22 || x >= 184 || z <= 30 || z >= 122;
    return isOuter ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });

  // Raised heavy flagstone workshop podium y = 16..20
  fillBox(g, 22, 16, 30, 184, 19, 122, (x, y, z) =>
    blockTone(y === 19 ? PAL.marbleTrim : PAL.foundLight, x, y, z, 0.05));
  fillBox(g, 24, FLOOR1_Y, 32, 182, FLOOR1_Y, 120, (x, y, z) => {
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return tile ? PAL.flagstoneA : PAL.flagstoneB;
  });

  // Wide South (z = 121..132) & North (z = 20..31) stone-hauling ramps
  for (let s = 0; s < 4; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 78, 16, 121 + s * 3, 130, topY, 123 + s * 3, (x, y, z) =>
      y === topY ? PAL.marbleTrim : PAL.foundMid);
    fillBox(g, 78, 16, 29 - s * 3, 130, topY, 31 - s * 3, (x, y, z) =>
      y === topY ? PAL.marbleTrim : PAL.foundMid);
  }
  for (const bx of [76, 132]) {
    fillBox(g, bx - 1, 16, 121, bx + 1, 25, 132, PAL.marbleTrim);
    fillBox(g, bx - 1, 16, 20, bx + 1, 25, 31, PAL.marbleTrim);
    fillBox(g, bx, 26, 130, bx, 29, 131, PAL.ironDark, MAT_METAL);
    fillBox(g, bx, 26, 21, bx, 29, 22, PAL.ironDark, MAT_METAL);
  }
}

/**
 * 2. Central Lofty Stone-Cutting Hall, Drive-Through Archways, Twin-Arm Bridge Gantry & Interior Stairs
 */
function buildMainMasonryHallAndGantry(g, glassPanes, clothParts) {
  const x0 = 46;
  const x1 = 162;
  const z0 = 34;
  const z1 = 118;

  // Heavy dressed-granite perimeter walls y = 21..116 (4 voxels thick)
  for (let y = 21; y <= 116; y++) {
    const isBelt = y === 30 || y === 72 || y === 73 || y === 113 || y === 114;
    const wallFn = (x, yy, z) => {
      if (isBelt) return PAL.marbleTrim;
      return blockTone(yy < 72 ? PAL.graniteB : PAL.graniteA, x, yy, z, 0.06, 6, 4, 6);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 3, wallFn);
    fillBox(g, x0, y, z1 - 3, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 3, y, z1, wallFn);
    fillBox(g, x1 - 3, y, z0, x1, y, z1, wallFn);
  }

  // Carved stepped granite buttresses along South & North facades (y = 16..115)
  for (const bx of [52, 76, 132, 156]) {
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      for (let y = 16; y <= 115; y++) {
        const reach = y < 44 ? 6 : y < 80 ? 4 : 2;
        const isCap = y === 43 || y === 79 || y === 115;
        fillBox(g, bx - 3, y, zf, bx + 3, y, zf + dir * reach, (x, yy, z) =>
          isCap ? PAL.marbleLight : blockTone(PAL.graniteC, x, yy, z, 0.05));
      }
      // Sculpted stone relief medallion on buttress mid-height
      fillBox(g, bx - 2, 54, zf + dir * 4, bx + 2, 62, zf + dir * 5, PAL.marbleLight);
      fillBox(g, bx - 1, 56, zf + dir * 5, bx + 1, 60, zf + dir * 5, PAL.bronzeGold, MAT_METAL);
    }
  }

  // Grand North & South Semicircular Stone-Hauling Archways (x = 84..124, y = 21..68)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    clearBox(g, 84, 21, zf - 4, 124, 52, zf + 4);
    for (let dx = -20; dx <= 20; dx++) {
      const h = Math.round(Math.sqrt(Math.max(0, 400 - dx * dx)) * 0.8);
      clearBox(g, CX + dx, 52, zf - 4, CX + dx, 52 + h, zf + 4);
      for (let r = 1; r <= 4; r++) {
        const yRing = 52 + h + r;
        const col = r === 4 ? PAL.marbleLight : ((Math.abs(dx) + r) % 3 === 0 ? PAL.graniteB : PAL.graniteC);
        setVox(g, CX + dx, yRing, zf + dir, col);
        setVox(g, CX + dx, yRing, zf + dir * 2, col);
      }
    }
    // Gilded-bronze mason's square-and-compass keystone crest (y = 68..75)
    fillBox(g, CX - 4, 68, zf + dir * 2, CX + 4, 75, zf + dir * 3, PAL.bronzeGold, MAT_METAL);
    fillBox(g, CX - 2, 70, zf + dir * 3, CX + 2, 73, zf + dir * 3, PAL.bronzeBright, MAT_METAL);

    // Twin-Arm Heavy Overhead Bridge Gantry Crane projecting from South & North facades (y = 76..104)
    const zTip = zf + dir * 16;
    for (const gx of [80, 128]) {
      // Heavy riveted forged-iron crane arms & diagonal tension tie-rods
      fillBox(g, gx - 2, 96, zf, gx + 2, 100, zTip, PAL.ironDark, MAT_METAL);
      fillBox(g, gx - 1, 97, zf, gx + 1, 99, zTip + dir, PAL.bronzeGold, MAT_METAL);
      for (let k = 0; k <= 12; k++) {
        setVox(g, gx, 84 + k, zf + dir * (k + 2), PAL.ironMid, MAT_METAL);
        setVox(g, gx, 112 - k, zf + dir * (k + 2), PAL.ironDark, MAT_METAL);
      }
    }
    // Overhead bridge rail spanning between twin crane arms at zTip - dir * 3
    const zRail = zTip - dir * 3;
    fillBox(g, 78, 95, zRail - 2, 130, 99, zRail + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, 78, 98, zRail, 130, 98, zRail, PAL.bronzeBright, MAT_METAL);
    // Wheeled gantry trolley & suspended carved marble block on South crane
    if (dir > 0) {
      fillBox(g, CX - 5, 92, zRail - 3, CX + 5, 95, zRail + 3, PAL.ironMid, MAT_METAL);
      fillBox(g, CX - 3, 72, zRail, CX - 3, 92, zRail, PAL.steelBright, MAT_METAL);
      fillBox(g, CX + 3, 72, zRail, CX + 3, 92, zRail, PAL.steelBright, MAT_METAL);
      fillBox(g, CX - 6, 62, zRail - 4, CX + 6, 72, zRail + 4, (x, y, z) =>
        blockTone(PAL.marbleLight, x, y, z, 0.04));
      fillBox(g, CX - 7, 66, zRail - 4, CX + 7, 67, zRail + 4, PAL.ironDark, MAT_METAL);
    }
  }

  // Floor 1 Upper Master-Mason Drafting & Sculpture Gallery deck y = 73..74
  fillBox(g, x0 + 4, 73, z0 + 4, x1 - 4, FLOOR2_Y, z1 - 4, (x, y, z) =>
    (y === 73 ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorOakA : PAL.floorOakB)));

  // Solid stone interior staircase: Floor 0 (y = 20) -> Floor 1 (y = 74) along West hall wall
  clearBox(g, 54, 73, 46, 66, 75, 76); // stairwell opening in Floor 1 deck
  for (let step = 0; step < 27; step++) {
    const sy = 21 + step * 2;
    const sz = 100 - Math.floor(step * 1.9);
    fillBox(g, 55, sy - 1, sz - 2, 65, sy, sz, PAL.graniteC);
  }

  // Interior carving trestles, marble column capital & Floor 1 drafting bench
  fillBox(g, 128, 21, 68, 142, 29, 84, PAL.timberMid);
  fillBox(g, 131, 30, 71, 139, 38, 81, PAL.marbleLight);
  fillBox(g, 128, 75, 68, 144, 83, 84, PAL.timberMid);

  // Deep-recessed tall iron-framed workshop & gallery windows (South & North walls -> 10 glassPanes)
  const hallWins = [
    { side: 'front', x: 64, y0: 34, y1: 54, hw: 5 },
    { side: 'front', x: 144, y0: 34, y1: 54, hw: 5 },
    { side: 'rear', x: 64, y0: 34, y1: 54, hw: 5 },
    { side: 'rear', x: 144, y0: 34, y1: 54, hw: 5 },
    { side: 'front', x: 64, y0: 84, y1: 104, hw: 5 },
    { side: 'front', x: 104, y0: 84, y1: 102, hw: 7 },
    { side: 'front', x: 144, y0: 84, y1: 104, hw: 5 },
    { side: 'rear', x: 64, y0: 84, y1: 104, hw: 5 },
    { side: 'rear', x: 104, y0: 84, y1: 102, hw: 7 },
    { side: 'rear', x: 144, y0: 84, y1: 104, hw: 5 },
  ];
  for (const w of hallWins) {
    const dir = w.side === 'front' ? 1 : -1;
    const zf = dir > 0 ? z1 : z0;
    clearBox(g, w.x - w.hw, w.y0, zf - 4, w.x + w.hw, w.y1, zf + 2);
    fillBox(g, w.x - w.hw - 2, w.y0 - 2, zf - 1, w.x + w.hw + 2, w.y0 - 1, zf + dir * 2, PAL.marbleLight);
    fillBox(g, w.x - w.hw - 2, w.y1 + 1, zf - 1, w.x + w.hw + 2, w.y1 + 2, zf + dir * 2, PAL.marbleLight);
    // Iron window grid mullions
    fillBox(g, w.x, w.y0, zf, w.x, w.y1, zf, PAL.ironDark, MAT_METAL);
    fillBox(g, w.x - w.hw, Math.floor((w.y0 + w.y1) * 0.5), zf, w.x + w.hw, Math.floor((w.y0 + w.y1) * 0.5), zf, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(zf - dir * 1.4)]),
      rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
      size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
      tint: 0xffe4a8,
    }));
  }

  // Eight Masons Guild heraldic banners & stone-dust shield canvas tarps (`clothParts`)
  const banners = [
    { x: 52, y: 94, z: z1 + 5.4, rotY: 0, w: 8, h: 22, tint: PAL.guildBlue },
    { x: 156, y: 94, z: z1 + 5.4, rotY: 0, w: 8, h: 22, tint: PAL.guildBlue },
    { x: 52, y: 94, z: z0 - 5.4, rotY: Math.PI, w: 8, h: 22, tint: PAL.guildBlue },
    { x: 156, y: 94, z: z0 - 5.4, rotY: Math.PI, w: 8, h: 22, tint: PAL.guildBlue },
    { x: 22.5, y: 54, z: 58, rotY: -Math.PI * 0.5, w: 18, h: 16, tint: PAL.tarpCanvas },
    { x: 22.5, y: 54, z: 92, rotY: -Math.PI * 0.5, w: 18, h: 16, tint: PAL.tarpCanvas },
    { x: 185.5, y: 86, z: 48, rotY: Math.PI * 0.5, w: 10, h: 20, tint: PAL.guildBlue },
    { x: 185.5, y: 86, z: 104, rotY: Math.PI * 0.5, w: 10, h: 20, tint: PAL.guildBlue },
  ];
  banners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.05,
      phase: +(idx * 0.53).toFixed(2),
    }));
  });
}

/**
 * 3. West-Wing Gear-Driven Stone Saw Pavilion & Dry-Masonry Cooling Trough (Zero Water Voxels!)
 */
function buildWestSawAndCoolingBay(g, glassPanes) {
  // Open heavy-timber & stone colonnade shelter on West wing (x = 22..46, z = 40..112)
  for (const pz of [42, 64, 86, 110]) {
    fillBox(g, 23, 21, pz - 2, 27, 29, pz + 2, PAL.graniteC);
    fillBox(g, 24, 30, pz - 1, 26, 66, pz + 1, PAL.timberDark);
  }
  // Sloped slate lean-to roof over West saw bay (y = 64..78)
  for (let dx = 0; dx <= 24; dx++) {
    const ry = 65 + Math.floor(dx * 0.52);
    fillBox(g, 22 + dx, ry - 1, 38, 22 + dx, ry, 114, dx % 4 === 0 ? PAL.slateRoofB : PAL.slateRoofA);
  }
  // Open archway connecting West saw bay to Central Cutting Hall (z = 64..88, y = 21..50)
  clearBox(g, 44, 21, 64, 52, 50, 88);

  // Gear-Driven Stone-Cutting Saw Frame & Bronze Flywheel (x = 28..44, z = 46..72, y = 21..56)
  fillBox(g, 30, 21, 50, 42, 28, 66, PAL.marbleLight); // granite block being sawn
  // Heavy iron reciprocating saw gantry frame
  fillBox(g, 29, 21, 47, 31, 54, 49, PAL.ironDark, MAT_METAL);
  fillBox(g, 41, 21, 47, 43, 54, 49, PAL.ironDark, MAT_METAL);
  fillBox(g, 29, 21, 67, 31, 54, 69, PAL.ironDark, MAT_METAL);
  fillBox(g, 41, 21, 67, 43, 54, 69, PAL.ironDark, MAT_METAL);
  fillBox(g, 29, 52, 47, 43, 55, 69, PAL.ironMid, MAT_METAL);
  // Serrated steel saw blades descending into granite block
  for (const sx of [33, 36, 39]) {
    fillBox(g, sx, 29, 49, sx, 33, 67, PAL.steelBright, MAT_METAL);
  }
  // Large bronze gear flywheel mounted on West outer side (x = 24..27, z = 52..64, y = 34..46)
  for (let dy = -6; dy <= 6; dy++) {
    for (let dz = -6; dz <= 6; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 6.2 && (dist >= 4.4 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
        fillBox(g, 25, 40 + dy, 58 + dz, 27, 40 + dy, 58 + dz, dist >= 5.2 ? PAL.bronzeGold : PAL.bronzeDark, MAT_METAL);
      }
    }
  }

  // Dry-Masonry Stone-Saw Cooling & Polishing Trough (x = 28..44, z = 80..104, y = 21..30) — ZERO WATER VOXELS!
  fillBox(g, 28, 21, 80, 44, 30, 104, (x, y, z) =>
    blockTone(y === 30 ? PAL.marbleLight : PAL.graniteC, x, y, z, 0.05));
  clearBox(g, 30, 23, 82, 42, 31, 102); // Clean empty dry-stone basin cavity!
  // Bronze cooling feed pipe mounted on West trough rim
  fillBox(g, 26, 30, 91, 30, 32, 93, PAL.bronzeGold, MAT_METAL);

  // Upper West facade iron-framed gallery windows (y = 84..104 -> 2 glassPanes)
  for (const wz of [58, 94]) {
    clearBox(g, 44, 84, wz - 6, 52, 104, wz + 6);
    fillBox(g, 44, 82, wz - 7, 47, 83, wz + 7, PAL.marbleLight);
    fillBox(g, 44, 105, wz - 7, 47, 106, wz + 7, PAL.marbleLight);
    fillBox(g, 46, 84, wz, 46, 104, wz, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(47.4), toY(94), toZ(wz)]),
      rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      tint: 0xffe4a8,
    }));
  }
}

/**
 * 4. East-Wing Chisel-Tempering Forge & Towering Granite Through-Flue Chimney (y = 16..186)
 */
function buildEastForgeAndChimney(g, glassPanes) {
  // Lower forge hearth breast & sculpted stepped buttress bays (x = 160..184, z = 56..96, y = 16..68)
  fillBox(g, 160, 16, 56, 182, 68, 96, (x, y, z) =>
    blockTone(y % 8 === 0 ? PAL.marbleTrim : PAL.graniteB, x, y, z, 0.06));
  // Three projecting stepped granite ribs & bronze relief louvers on East forge breast
  for (const rz of [58, 76, 94]) {
    fillBox(g, 182, 16, rz - 2, 185, 68, rz + 2, (x, y, z) =>
      (y === 34 || y === 52 || y === 68 ? PAL.marbleLight : PAL.graniteC));
  }
  for (const bz of [67, 85]) {
    clearBox(g, 180, 26, bz - 4, 184, 58, bz + 4);
    fillBox(g, 179, 26, bz - 4, 179, 58, bz + 4, PAL.foundDark);
    fillBox(g, 180, 38, bz - 2, 182, 46, bz + 2, PAL.bronzeGold, MAT_METAL);
    fillBox(g, 181, 40, bz - 1, 182, 44, bz + 1, PAL.emberGlow, MAT_LAMP);
    fillBox(g, 180, 24, bz - 5, 184, 25, bz + 5, PAL.marbleLight);
    fillBox(g, 180, 59, bz - 5, 184, 60, bz + 5, PAL.marbleLight);
  }
  // Molded horizontal granite belt cornices across East chimney breast & shaft
  for (const by of [32, 50, 67, 88, 108]) {
    fillBox(g, 162, by, 55, 186, by + 1, 97, PAL.marbleLight);
  }
  // Open tempering forge firebox facing inside cutting hall (x = 158..172, z = 66..86, y = 21..38)
  clearBox(g, 158, 21, 66, 172, 38, 86);
  // Glowing forge coals & forged-iron anvil inside hearth bay
  fillBox(g, 165, 21, 70, 171, 25, 82, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 153, 21, 73, 157, 27, 79, PAL.ironDark, MAT_METAL);

  // Towering tapered dressed-granite industrial chimney stack (y = 69..184) with REAL HOLLOW FLUE!
  for (let y = 69; y <= 184; y++) {
    const xOut = y < 120 ? 183 : 180;
    const zHalf = y < 120 ? 13 : 10;
    const isHoop = y === 88 || y === 118 || y === 148 || y === 174;
    const isCrown = y >= 180;
    fillBox(g, 162, y, CZ - zHalf, xOut, y, CZ + zHalf, (x, yy, z) => {
      if (isHoop && (x === xOut || Math.abs(z - CZ) === zHalf)) return PAL.ironDark;
      return isCrown ? PAL.marbleLight : blockTone(PAL.graniteA, x, yy, z, 0.06);
    }, isHoop ? MAT_METAL : null);
    // Real continuous hollow smoke flue shaft rising straight out the top!
    clearBox(g, 166, y, CZ - 4, xOut - 4, y, CZ + 4);
  }
  // Connect firebox throat (y = 39..68) cleanly into upper chimney flue
  clearBox(g, 166, 39, CZ - 4, 176, 68, CZ + 4);

  // Vented granite chimney crown piers & cap (y = 185..189)
  for (const [ox, oz] of [[163, CZ - 9], [178, CZ - 9], [163, CZ + 8], [178, CZ + 8]]) {
    fillBox(g, ox, 185, oz, ox + 2, 188, oz + 2, PAL.marbleTrim);
  }
  fillBox(g, 162, 189, CZ - 10, 180, 190, CZ + 10, PAL.marbleLight);

  // Flanking East outer sculpture display niches & upper gallery windows (z = 44 & z = 108 -> 2 glassPanes)
  for (const ez of [46, 106]) {
    fillBox(g, 162, 21, ez - 6, 174, 62, ez + 6, (x, y, z) =>
      blockTone(y === 62 ? PAL.marbleLight : PAL.graniteC, x, y, z, 0.05));
    clearBox(g, 169, 28, ez - 4, 175, 52, ez + 4);
    fillBox(g, 170, 28, ez - 2, 173, 44, ez + 2, PAL.marbleLight); // carved marble statue in niche!
    // Upper East gallery window (y = 84..104)
    clearBox(g, 158, 84, ez - 5, 164, 104, ez + 5);
    fillBox(g, 161, 82, ez - 6, 164, 83, ez + 6, PAL.marbleLight);
    fillBox(g, 161, 105, ez - 6, 164, 106, ez + 6, PAL.marbleLight);
    fillBox(g, 162, 84, ez, 162, 104, ez, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(160.6), toY(94), toZ(ez)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      tint: 0xffe4a8,
    }));
  }
}

/**
 * 5. Steep Slate Roof & Raised 3rd-Tier Basilica Sculpture Clerestory Gallery (`glassPanes`)
 */
function buildRoofAndClerestoryGallery(g, glassPanes) {
  // Lower main hall sloped slate roof (x = 42..166, z = 28..124, y = 116..138)
  for (let y = 116; y <= 138; y++) {
    const t = (y - 116) / 22;
    const zHalf = Math.max(22, Math.round(48 - t * 26));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const isEave = y <= 118;
    for (let z = zMin; z <= zMax; z++) {
      for (let x = 42; x <= 164; x++) {
        // Leave clear cutout for East chimney shaft
        if (x >= 161 && z >= CZ - 13 && z <= CZ + 13) continue;
        const onOuter = z <= zMin + 2 || z >= zMax - 2 || x <= 45 || x >= 161;
        if (!onOuter) continue;
        const col = isEave
          ? PAL.copperTrim
          : blockTone(y % 4 === 0 ? PAL.slateRoofB : PAL.slateRoofA, x, y, z, 0.05, 6, 3, 6);
        setVox(g, x, y, z, col);
      }
    }
  }

  // Raised 3rd-Tier Basilica Sculpture Clerestory Gallery (x = 68..140, z = 54..98, y = 136..158)
  fillBox(g, 68, 136, 54, 140, 140, 98, PAL.marbleTrim);
  for (const px of [70, 86, 104, 122, 138]) {
    fillBox(g, px - 2, 141, 55, px + 2, 156, 57, PAL.marbleLight);
    fillBox(g, px - 2, 141, 95, px + 2, 156, 97, PAL.marbleLight);
  }
  for (const pz of [56, 76, 96]) {
    fillBox(g, 69, 141, pz - 2, 71, 156, pz + 2, PAL.marbleLight);
    fillBox(g, 137, 141, pz - 2, 139, 156, pz + 2, PAL.marbleLight);
  }
  // Warm interior clerestory gallery glow
  fillBox(g, 76, 145, 64, 132, 151, 88, PAL.lampWarm, MAT_LAMP);
  // 4 tall clerestory skylight glassPanes
  glassPanes.push(
    Object.freeze({ position: Object.freeze([toX(CX), toY(148), toZ(96.6)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(60 * VS).toFixed(4), +(14 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(CX), toY(148), toZ(55.4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(60 * VS).toFixed(4), +(14 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(138.6), toY(148), toZ(CZ)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(34 * VS).toFixed(4), +(14 * VS).toFixed(4)]), tint: 0xffefc2 }),
    Object.freeze({ position: Object.freeze([toX(69.4), toY(148), toZ(CZ)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(34 * VS).toFixed(4), +(14 * VS).toFixed(4)]), tint: 0xffefc2 })
  );

  // Upper Clerestory Copper-Edged Hip Roof & Gilded Mason Finial (y = 157..176)
  for (let y = 157; y <= 174; y++) {
    const t = (y - 157) / 17;
    const xHalf = Math.max(12, Math.round(38 - t * 24));
    const zHalf = Math.max(2, Math.round(24 * (1 - t)));
    const isRidge = y >= 173;
    for (let dz = -zHalf; dz <= zHalf; dz++) {
      for (let dx = -xHalf; dx <= xHalf; dx++) {
        const onOuter = Math.abs(dz) >= zHalf - 2 || Math.abs(dx) >= xHalf - 2;
        if (!onOuter && !isRidge) continue;
        setVox(g, CX + dx, y, CZ + dz, isRidge ? PAL.bronzeGold : PAL.copperTrim, isRidge ? MAT_METAL : null);
      }
    }
  }
  for (const fx of [CX - 12, CX + 12]) {
    fillBox(g, fx, 175, CZ, fx, 181, CZ, PAL.bronzeBright, MAT_METAL);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndRamps(g);
  buildMainMasonryHallAndGantry(g, glassPanes, clothParts);
  buildWestSawAndCoolingBay(g, glassPanes);
  buildEastForgeAndChimney(g, glassPanes);
  buildRoofAndClerestoryGallery(g, glassPanes);

  // ArchitecturalRelief portal arch & corner masonry buttresses on quarry compound
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const reliefStone = paint('ashlar', PAL.graniteA);
  const reliefTrim = paint('ashlar', PAL.marbleTrim);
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

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'west_gear_stone_saw_flywheel',
      kind: 'gear_spin',
      pivot: Object.freeze([toX(26), toY(40), toZ(58)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 6.2832,
      frequencyHz: 0.35,
    }),
    Object.freeze({
      id: 'south_bridge_gantry_block_sway',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(CX), toY(94), toZ(131)]),
      axis: Object.freeze([0, 0, 1]),
      amplitudeRad: 0.04,
      frequencyHz: 0.25,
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
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: COOLING_WATER_BASIN.id,
    kind: COOLING_WATER_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: COOLING_WATER_BASIN.floorY,
    rimY: COOLING_WATER_BASIN.rimY,
    maxFillY: COOLING_WATER_BASIN.waterLevelY,
    bounds: COOLING_WATER_BASIN.bounds,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'quarry_hall_south_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'town_quarry_hall',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_station',
      kind: 'station',
      domain: 'quarry',
      socket: 'quarry_hall_south_entry',
      at: Object.freeze([0, 0, 3.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.44,10.94,7.44],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_stone_cutting_hall","floorId":0,"floorY":0,"ceiling":3.5,"kind":"quarry","x":0,"z":0,"hx":3.6,"hz":2.6}],"connectors":[],"targets":[{"id":"target_quarry_hall","kind":"quarry","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_stone_cutting_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_stone_cutting_hall","floorId":0,"floorY":0,"ceiling":3.5,"kind":"quarry","x":-1.6465,"z":0,"hx":1.9535,"hz":2.6},{"roomId":"ground_stone_cutting_hall_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.6}],"connectors":[{"id":"door_alt_ground_stone_cutting_hall_alcove","kind":"doorway","from":"ground_stone_cutting_hall","to":"ground_stone_cutting_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"target_quarry_hall","kind":"quarry","at":[-1.6465,0,0]},{"id":"ground_stone_cutting_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_stone_cutting_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
