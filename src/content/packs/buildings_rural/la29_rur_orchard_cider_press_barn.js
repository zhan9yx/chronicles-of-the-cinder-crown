/**
 * @file src/content/packs/buildings_rural/la29_rur_orchard_cider_press_barn.js
 * Session 4 LA29 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c5_rur_orchard_cider_press_barn` (Orchard Oak-Screw Cider Press and Cellar Barn / 果园苹果酒压榨谷仓)
 *
 * Two-story barn-red board-and-batten timber and dressed-stone orchard cider press barn featuring:
 *  - Deep 1.0m grounded fieldstone plinth (`minY = -1.0m`), wide unobstructed double barn-door
 *    south portal (2.0m clear width) with X-braced open leaves, and a north cask-loading doorway.
 *  - East covered Cider-Pressing Yard housing a monumental twin-post oak-screw cider press,
 *    brimming red-and-gold apple sorting crates, iron-hooped aging oak casks, and a dry carved
 *    limestone apple-wash and juice-catch stone trough (strictly zero baked water voxels,
 *    registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  - West tapered brick-and-stone mulled-cider stove hearth and chimney stack with a true
 *    continuous hollow vertical smoke flue (`interiorMeta.facilities.hearths`).
 *  - Steep cedar-shingle gable roof with front hoist gable beam, south/north ventilation dormers,
 *    and a central louvered moisture-exhaust cupola with forged-iron weathervane.
 *  - Recessed shuttered orchard windows (`glassPanes`), striped porch awnings and festival
 *    banners (`clothParts`, `pin: 'top'`), and walkable two-story interior with solid oak stairs.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_orchard_cider_press_barn';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded fieldstone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 196;
const DIM_Z = 166;

const PLAN_A = 20; // West main barn outer wall plane
const PLAN_B = 160; // East main barn outer wall plane (140 voxels = 8.75m)
const PLAN_C = 22; // North main barn outer wall plane
const PLAN_D = 132; // South main barn outer wall plane (110 voxels = 6.875m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 90
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 77

const F1_FLOOR = 18; // +0.125m main cider-pressing hall & barrel cellar deck
const F2_FLOOR = 64; // +3.000m upper apple-crate & drying loft floor
const PLATE = 104; // +5.500m main barn eave plate
const RIDGE_Y = 154; // +8.625m steep cedar-shingle roof ridge

const STORY1_M = +((F2_FLOOR - F1_FLOOR) * VS).toFixed(4); // 2.875m
const STORY2_M = +((PLATE - F2_FLOOR) * VS).toFixed(4); // 2.5m

const DOOR_HALF = 16; // 32 voxels = 2.0m clear barn portal width (>= 1.8m spec)
const DOOR_H = 42; // 42 voxels = 2.625m clear barn portal height (>= 2.34m spec)

// Dry carved limestone apple-wash & juice-catch stone trough elevations (ZERO baked water voxels)
const BASIN_FLOOR_Y_M = +(((F1_FLOOR + 2) - GRADE) * VS).toFixed(4); // +0.25m
const BASIN_WATER_Y_M = +(((F1_FLOOR + 7) - GRADE) * VS).toFixed(4); // +0.5625m
const BASIN_RIM_Y_M = +(((F1_FLOOR + 9) - GRADE) * VS).toFixed(4); // +0.6875m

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
  name: '果园苹果酒压榨谷仓',
  nameEn: 'Orchard Oak-Screw Cider Press and Cellar Barn',
  buildingRole: 'orchard_cider_press_barn',
  polityId: 'kingdom_morningstar',
  tier: 1,
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 16,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([194, 186, 142]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  waterBasin: Object.freeze({
    id: 'orchard_apple_wash_basin',
    dryCarved: true,
    floorY: BASIN_FLOOR_Y_M,
    rimY: BASIN_RIM_Y_M,
    waterLevelY: BASIN_WATER_Y_M,
    outlet: Object.freeze({ x: 4.5, y: BASIN_FLOOR_Y_M, z: 1.75 }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  floors: Object.freeze([0, 1]),
  rooms: Object.freeze([
    'cider_pressing_and_cask_hall',
    'east_covered_screw_press_yard',
    'west_mulled_cider_kettle_hearth',
    'upper_apple_crate_drying_loft',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: +((F1_FLOOR - GRADE) * VS).toFixed(4),
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_mulled_cider_brewing_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'orchard_apple_wash_basin',
      dryCarved: true,
      floorY: BASIN_FLOOR_Y_M,
      rimY: BASIN_RIM_Y_M,
      waterLevelY: BASIN_WATER_Y_M,
      outlet: Object.freeze({ x: 4.5, y: BASIN_FLOOR_Y_M, z: 1.75 }),
    }),
  ]),
});

function stoneBand(baseA) {
  return paint('ashlar', baseA); // orchard_fieldstone_plinth
}

function barnBoardBand(redA, _redB, battenC) {
  const board = paint('timber', redA); // painted_barn_boarding
  return (x, y, z) => ((x + z) % 8 === 0 ? battenC : board(x, y, z));
}

function plankBand(baseA) {
  return paint('timber', baseA); // oak_barn_flooring
}

function shingleBand(baseA) {
  return paint('tile', baseA); // orchard_wood_shingle_roof
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clear(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function carveBarnWindow(g, face, plane, center, sillY, halfW, rectH, timberC, stoneC, shutterC, ironC, roofC, coarse) {
  const stamp = wallFrame(g, face, plane);
  clearWall(g, face, plane, center - halfW, sillY, -4, center + halfW, sillY + rectH, 2);
  // Projecting sill & corbels
  stamp(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 4, stoneC);
  stamp(center - halfW - 2, sillY - 5, 0, center - halfW, sillY - 3, 3, timberC);
  stamp(center + halfW, sillY - 5, 0, center + halfW + 2, sillY - 3, 3, timberC);
  // Heavy dark-oak frame & shingle hood
  stamp(center - halfW - 2, sillY, -1, center - halfW - 1, sillY + rectH + 1, 3, timberC);
  stamp(center + halfW + 1, sillY, -1, center + halfW + 2, sillY + rectH + 1, 3, timberC);
  stamp(center - halfW - 4, sillY + rectH + 2, 1, center + halfW + 4, sillY + rectH + 4, 4, roofC);
  // Iron mullion crossbars
  stamp(center, sillY, -1, center, sillY + rectH, 0, ironC, MAT_METAL);
  stamp(center - halfW, sillY + Math.floor(rectH * 0.5), -1, center + halfW, sillY + Math.floor(rectH * 0.5), 0, ironC, MAT_METAL);
  // Orchard-green wooden shutters with iron hinge straps
  if (!coarse) {
    const shW = Math.max(4, Math.floor(halfW * 0.72));
    stamp(center - halfW - 2 - shW, sillY, 1, center - halfW - 3, sillY + rectH, 3, shutterC);
    stamp(center + halfW + 3, sillY, 1, center + halfW + 2 + shW, sillY + rectH, 3, shutterC);
    stamp(center - halfW - 2 - shW, sillY + 4, 3, center - halfW - 3, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center - halfW - 2 - shW, sillY + rectH - 4, 3, center - halfW - 3, sillY + rectH - 4, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + 4, 3, center + halfW + 2 + shW, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + rectH - 4, 3, center + halfW + 2 + shW, sillY + rectH - 4, 3, ironC, MAT_METAL);
  }
}

function buildOakCask(g, cx, cz, y0, oakC, oakLight, ironC) {
  // Upright iron-hooped oak cider barrel (height 12 voxels, diameter 8 voxels)
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 11, cz + 3, oakC);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 9, cz + 3, oakLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 9, cz + 4, oakLight);
  // Dual forged-iron barrel hoops
  g.box(cx - 4, y0 + 3, cz - 4, cx + 4, y0 + 3, cz + 4, ironC, MAT_METAL);
  g.box(cx - 4, y0 + 8, cz - 4, cx + 4, y0 + 8, cz + 4, ironC, MAT_METAL);
}

function buildAppleCrate(g, x0, z0, y0, oakC, appleRed, appleGold) {
  g.box(x0, y0, z0, x0 + 10, y0 + 6, z0 + 10, oakC);
  g.box(x0 + 1, y0 + 5, z0 + 1, x0 + 9, y0 + 8, z0 + 9, appleRed);
  g.box(x0 + 3, y0 + 8, z0 + 3, x0 + 7, y0 + 9, z0 + 7, appleGold);
}

function buildCiderPressBarn(g, ctx = {}) {
  const coarse = (ctx.lodLevel || 0) >= 1;

  // Orchard Barn-Red, Honey-Oak & Sandstone Palette (anchored to mastercraftPart1.js)
  const plinthStone = coarse ? 0x5c544a : stoneBand(0x5c544a, 0x4b443c, 9, 5);
  const wainscotStone = coarse ? 0x786f62 : stoneBand(0x786f62, 0x675f53, 9, 5);
  const quoinStone = 0x8e8475;
  const barnWall = coarse ? 0xb04d34 : barnBoardBand(0xb04d34, 0xba563c, 0x8a3a26);
  const timberDark = 0x422918;
  const oakPlank = coarse ? 0x94663e : plankBand(0x94663e, 0x7d5533, 6);
  const oakLight = 0xb37f4c;
  const roofShingle = coarse ? 0x68462f : shingleBand(0x5c4433, 0x854927);
  const shutterGreen = 0x365b45;
  const hearthBrick = 0x7d4332;
  const appleRed = 0xd62f28;
  const appleGold = 0xe8b848;
  const copperKettle = 0xc97b3e;
  const ironDark = 0x2b2f36;
  const lampWarm = 0xffcc5c;
  const emberGlow = 0xff7a2b;
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const fnMat = new Map();
  if (typeof plinthStone === 'function') fnMat.set(plinthStone, 'ashlar');
  if (typeof wainscotStone === 'function') fnMat.set(wainscotStone, 'ashlar');
  if (typeof barnWall === 'function') fnMat.set(barnWall, 'timber');
  if (typeof oakPlank === 'function') fnMat.set(oakPlank, 'timber');
  if (typeof roofShingle === 'function') fnMat.set(roofShingle, 'tile');
  const hexMat = new Map([
    [0x5c544a, 'ashlar'],
    [0x786f62, 'ashlar'],
    [quoinStone, 'ashlar'],
    [0xb04d34, 'timber'],
    [timberDark, 'timber'],
    [0x94663e, 'timber'],
    [oakLight, 'timber'],
    [0x68462f, 'tile'],
    [shutterGreen, 'timber'],
    [hearthBrick, 'ashlar'],
    [appleRed, 'foliage'],
    [appleGold, 'foliage'],
    [copperKettle, 'brass'],
    [ironDark, 'forged_metal'],
    [lampWarm, 'emissive_rune'],
    [emberGlow, 'emissive_rune'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) return m === 'emissive_lamp' ? 'emissive_rune' : m;
    if (typeof col === 'function' && fnMat.has(col)) return fnMat.get(col);
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'timber';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m = 1) => origSet(x, y, z, col, resolveMat(col, m));

  // =========================================================================
  // 1. DEEP 1.0M GROUNDED FIELDSTONE PLINTH & EAST PRESSING YARD DECK
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, F1_FLOOR - 4, PLAN_D + 6, plinthStone);
  g.box(PLAN_A - 4, F1_FLOOR - 3, PLAN_C - 4, PLAN_B + 4, F1_FLOOR, PLAN_D + 4, wainscotStone);
  g.box(PLAN_A - 5, F1_FLOOR - 1, PLAN_C - 5, PLAN_B + 5, F1_FLOOR, PLAN_D + 5, quoinStone);

  // East Covered Cider-Pressing Yard stone apron (x = PLAN_B + 1 .. PLAN_B + 38, z = PLAN_C + 8 .. PLAN_D - 8)
  const yardX1 = PLAN_B + 38;
  const yardZ0 = PLAN_C + 8;
  const yardZ1 = PLAN_D - 8;
  g.box(PLAN_B + 1, 0, yardZ0, yardX1, F1_FLOOR - 1, yardZ1, plinthStone);
  g.box(PLAN_B + 1, F1_FLOOR - 1, yardZ0 + 1, yardX1 - 1, F1_FLOOR, yardZ1 - 1, wainscotStone);

  // Front South orchard timber porch apron & wide barn-wagon loading steps
  g.box(PLAN_A + 4, 0, PLAN_D + 1, PLAN_B - 4, F1_FLOOR - 1, PLAN_D + 16, plinthStone);
  g.box(PLAN_A + 6, F1_FLOOR - 1, PLAN_D + 1, PLAN_B - 6, F1_FLOOR, PLAN_D + 15, oakPlank);
  g.box(CX - 22, 0, PLAN_D + 16, CX + 22, F1_FLOOR - 5, PLAN_D + 20, plinthStone);
  g.box(CX - 22, F1_FLOOR - 4, PLAN_D + 16, CX + 22, F1_FLOOR - 3, PLAN_D + 20, quoinStone);

  // North rear cask-loading apron
  g.box(CX - 16, 0, PLAN_C - 10, CX + 16, F1_FLOOR - 1, PLAN_C - 1, plinthStone);
  g.box(CX - 14, F1_FLOOR - 1, PLAN_C - 7, CX + 14, F1_FLOOR, PLAN_C - 1, quoinStone);

  // =========================================================================
  // 2. TWO-STORY BARN-RED BOARD-AND-BATTEN SHELL & INTERIOR DECKS
  // =========================================================================
  // 1F stone wainscot base (F1_FLOOR .. F1_FLOOR + 14) + barn-red board-and-batten upper walls
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_B, F1_FLOOR + 14, PLAN_D, wainscotStone);
  g.box(PLAN_A - 2, F1_FLOOR + 13, PLAN_C - 2, PLAN_B + 2, F1_FLOOR + 14, PLAN_D + 2, quoinStone);
  g.box(PLAN_A, F1_FLOOR + 15, PLAN_C, PLAN_B, PLATE, PLAN_D, barnWall);

  // Carve walkable 1F & 2F barn interiors
  g.clear(PLAN_A + 4, F1_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, F2_FLOOR - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, F1_FLOOR, PLAN_C + 4, PLAN_B - 4, F1_FLOOR, PLAN_D - 4, wainscotStone);
  g.box(PLAN_A + 4, F2_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F2_FLOOR, PLAN_D - 4, oakPlank);
  g.clear(PLAN_A + 4, F2_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Projecting dark-oak stringcourse belt, eave beams & corbel brackets
  for (const by of [F2_FLOOR, PLATE]) {
    g.box(PLAN_A - 3, by - 2, PLAN_C - 3, PLAN_B + 3, by + 1, PLAN_D + 3, timberDark);
    for (let x = PLAN_A + 10; x <= PLAN_B - 10; x += 14) {
      g.box(x, by - 6, PLAN_C - 3, x + 2, by - 3, PLAN_C - 1, timberDark);
      g.box(x, by - 6, PLAN_D + 1, x + 2, by - 3, PLAN_D + 3, timberDark);
    }
    for (let z = PLAN_C + 10; z <= PLAN_D - 10; z += 14) {
      g.box(PLAN_A - 3, by - 6, z, PLAN_A - 1, by - 3, z + 2, timberDark);
      g.box(PLAN_B + 1, by - 6, z, PLAN_B + 3, by - 3, z + 2, timberDark);
    }
  }

  // Deep rusticated stone corner quoins (1F) & proud dark-oak corner/bay pilasters (1F + 2F)
  for (const qx of [PLAN_A - 2, PLAN_B - 4]) {
    for (const qz of [PLAN_C - 2, PLAN_D - 4]) {
      for (let y = F1_FLOOR + 1; y <= PLATE - 4; y += 6) {
        const longX = ((y / 6) & 1) === 0;
        const x0 = qx === PLAN_A - 2 ? PLAN_A - 2 : (longX ? PLAN_B - 6 : PLAN_B - 4);
        const x1 = qx === PLAN_A - 2 ? (longX ? PLAN_A + 6 : PLAN_A + 4) : PLAN_B + 2;
        const z0 = qz === PLAN_C - 2 ? PLAN_C - 2 : (longX ? PLAN_D - 4 : PLAN_D - 6);
        const z1 = qz === PLAN_C - 2 ? (longX ? PLAN_C + 4 : PLAN_C + 6) : PLAN_D + 2;
        g.box(x0, y, z0, x1, y + 4, z1, y < F2_FLOOR ? quoinStone : timberDark);
      }
    }
  }
  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 20) {
    g.box(x, F1_FLOOR + 14, PLAN_C - 2, x + 2, PLATE, PLAN_C, timberDark);
    g.box(x, F1_FLOOR + 14, PLAN_D, x + 2, PLATE, PLAN_D + 2, timberDark);
  }
  for (let z = PLAN_C + 14; z <= PLAN_D - 14; z += 18) {
    g.box(PLAN_A - 2, F1_FLOOR + 14, z, PLAN_A, PLATE, z + 2, timberDark);
    g.box(PLAN_B, F1_FLOOR + 14, z, PLAN_B + 2, PLATE, z + 2, timberDark);
  }
  // Horizontal proud mid-rails on all 4 facades
  for (const ry of [F1_FLOOR + 34, F2_FLOOR + 20]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_C, timberDark);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry + 2, PLAN_D + 2, timberDark);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry + 2, PLAN_D + 2, timberDark);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_D + 2, timberDark);
  }

  // =========================================================================
  // 3. STEEP CEDAR-SHINGLE GABLE ROOF, VENTILATION DORMERS & LOUVER CUPOLA
  // =========================================================================
  const halfSpanX = (PLAN_B - PLAN_A) / 2 + 10; // 80 voxels
  const roofH = RIDGE_Y - PLATE; // 50 voxels
  const zRoof0 = PLAN_C - 10;
  const zRoof1 = PLAN_D + 10;
  const stepX = coarse ? 2 : 1;

  for (let x = PLAN_A - 10; x <= PLAN_B + 10; x += stepX) {
    const t = Math.max(0, 1 - Math.abs(x - CX) / halfSpanX);
    const ry = PLATE + Math.round(roofH * t);
    const xEnd = Math.min(PLAN_B + 10, x + stepX - 1);
    g.box(x, ry - 2, zRoof0, xEnd, ry + 1, zRoof1, roofShingle);
    if (x >= PLAN_A && x <= PLAN_B && ry > PLATE + 2) {
      g.box(x, PLATE + 1, PLAN_C, xEnd, ry - 2, PLAN_C + 3, barnWall);
      g.box(x, PLATE + 1, PLAN_D - 3, xEnd, ry - 2, PLAN_D, barnWall);
    }
    g.box(x, ry - 2, zRoof0 - 1, xEnd, ry + 2, zRoof0, timberDark);
    g.box(x, ry - 2, zRoof1, xEnd, ry + 2, zRoof1 + 1, timberDark);
  }
  for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 2) {
    const t = Math.max(0, 1 - Math.abs(x - CX) / halfSpanX);
    const ry = PLATE + Math.round(roofH * t);
    if (ry - 5 > PLATE) {
      g.clear(x, PLATE, PLAN_C + 4, Math.min(PLAN_B - 5, x + 1), ry - 5, PLAN_D - 4);
    }
  }
  g.box(CX - 2, RIDGE_Y, zRoof0 - 2, CX + 2, RIDGE_Y + 4, zRoof1 + 2, timberDark);

  // Projecting Front Loft Hoist Gable Beam (悬挑吊货木梁) & iron pulley block
  g.box(CX - 2, RIDGE_Y - 12, PLAN_D, CX + 2, RIDGE_Y - 8, PLAN_D + 20, timberDark);
  g.box(CX - 1, RIDGE_Y - 18, PLAN_D + 16, CX + 1, RIDGE_Y - 13, PLAN_D + 18, ironDark, MAT_METAL);

  // Central Louvered Cider-Steam Roof Cupola & Forged-Iron Weathervane (y = RIDGE_Y .. 190)
  const cupY0 = RIDGE_Y - 4;
  const cupY1 = RIDGE_Y + 18;
  g.box(CX - 10, cupY0, CZ - 10, CX + 10, cupY1, CZ + 10, barnWall);
  for (let ly = cupY0 + 6; ly <= cupY1 - 4; ly += 3) {
    g.box(CX - 11, ly, CZ - 7, CX + 11, ly + 1, CZ + 7, timberDark);
    g.box(CX - 7, ly, CZ - 11, CX + 7, ly + 1, CZ + 11, timberDark);
  }
  for (let dy = 0; dy <= 10; dy++) {
    const hw = Math.max(1, 12 - dy);
    g.box(CX - hw, cupY1 + dy, CZ - hw, CX + hw, cupY1 + dy, CZ + hw, roofShingle);
  }
  // Forged-iron apple-leaf weathervane finial
  g.box(CX, cupY1 + 11, CZ, CX, cupY1 + 22, CZ, ironDark, MAT_METAL);
  g.box(CX - 6, cupY1 + 18, CZ, CX + 6, cupY1 + 19, CZ, copperKettle, MAT_METAL);

  // =========================================================================
  // 4. FRONT (SOUTH) DOUBLE BARN PORTAL, APPLE CRATES & CIDER BARREL PORCH
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  clearWall(g, 'front', PLAN_D, CX - DOOR_HALF, F1_FLOOR + 1, -4, CX + DOOR_HALF, F1_FLOOR + DOOR_H - 12, 3);
  for (let dy = 0; dy <= DOOR_HALF; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'front', PLAN_D, CX - span, F1_FLOOR + DOOR_H - 12 + dy, -4, CX + span, F1_FLOOR + DOOR_H - 12 + dy, 3);
    }
  }
  steppedPier(frontStamp, { center: CX, base: F1_FLOOR, spring: F1_FLOOR + DOOR_H - 12, half: DOOR_HALF + 2, stone: quoinStone, trim: timberDark });
  archRing(frontStamp, { center: CX, spring: F1_FLOOR + DOOR_H - 12, radius: DOOR_HALF + 1, thickness: 3, depth: 3, stone: quoinStone, joint: timberDark, key: copperKettle });

  // Open X-braced wooden barn-door leaves folded flat against front piers
  for (const side of [-1, 1]) {
    const dx0 = side === -1 ? CX - DOOR_HALF - 18 : CX + DOOR_HALF + 4;
    const dx1 = dx0 + 14;
    g.box(dx0, F1_FLOOR + 2, PLAN_D + 1, dx1, F1_FLOOR + 34, PLAN_D + 3, oakPlank);
    g.box(dx0, F1_FLOOR + 2, PLAN_D + 3, dx1, F1_FLOOR + 4, PLAN_D + 4, timberDark);
    g.box(dx0, F1_FLOOR + 32, PLAN_D + 3, dx1, F1_FLOOR + 34, PLAN_D + 4, timberDark);
    g.box(dx0, F1_FLOOR + 17, PLAN_D + 3, dx1, F1_FLOOR + 19, PLAN_D + 4, ironDark, MAT_METAL);
  }

  // Front Timber Porch Posts & Orchard Shade Pergola Frame (sheltering apple crates & barrels)
  for (const px of [PLAN_A + 8, CX - 24, CX + 24, PLAN_B - 8]) {
    g.box(px - 1, F1_FLOOR + 1, PLAN_D + 12, px + 1, F2_FLOOR - 2, PLAN_D + 14, timberDark);
    g.box(px - 2, F1_FLOOR + 1, PLAN_D + 11, px + 2, F1_FLOOR + 6, PLAN_D + 15, wainscotStone);
  }
  g.box(PLAN_A + 6, F2_FLOOR - 3, PLAN_D + 11, PLAN_B - 6, F2_FLOOR - 1, PLAN_D + 15, timberDark);
  // Porch lanterns flanking main barn entrance
  for (const lx of [CX - 24, CX + 24]) {
    g.box(lx - 1, F2_FLOOR - 12, PLAN_D + 15, lx + 1, F2_FLOOR - 8, PLAN_D + 17, lampWarm, MAT_LAMP);
    g.box(lx - 2, F2_FLOOR - 8, PLAN_D + 14, lx + 2, F2_FLOOR - 7, PLAN_D + 18, ironDark, MAT_METAL);
  }
  // Brimming Red & Gold Apple Crates and Iron-Hooped Oak Casks on front porch
  buildAppleCrate(g, PLAN_A + 12, PLAN_D + 4, F1_FLOOR + 1, oakPlank, appleRed, appleGold);
  buildAppleCrate(g, PLAN_A + 25, PLAN_D + 5, F1_FLOOR + 1, oakPlank, appleRed, appleGold);
  buildOakCask(g, PLAN_B - 18, PLAN_D + 8, F1_FLOOR + 1, oakPlank, oakLight, ironDark);
  buildOakCask(g, PLAN_B - 30, PLAN_D + 8, F1_FLOOR + 1, oakPlank, oakLight, ironDark);

  // Front 2F & Gable Windows + Arched Hay-Loft Loading Shutter
  carveBarnWindow(g, 'front', PLAN_D, PLAN_A + 24, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'front', PLAN_D, PLAN_B - 24, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'front', PLAN_D, CX, F2_FLOOR + 12, 9, 18, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'front', PLAN_D, CX, PLATE + 12, 6, 12, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // =========================================================================
  // 5. EAST (RIGHT) COVERED CIDER-PRESSING YARD: OAK-SCREW PRESS & WASH TROUGH
  // =========================================================================
  // Sloped cedar-shingle roof over East Pressing Yard (x = PLAN_B + 1 .. yardX1 + 2)
  for (let dx = 1; dx <= 40; dx++) {
    const ry = F2_FLOOR + 4 - Math.floor(dx * 0.36);
    g.box(PLAN_B + dx, ry, yardZ0 - 2, PLAN_B + dx, ry + 2, yardZ1 + 2, roofShingle);
  }
  // Heavy oak posts along East yard edge
  for (const pz of [yardZ0 + 2, CZ - 16, CZ + 16, yardZ1 - 2]) {
    g.box(yardX1 - 3, F1_FLOOR + 1, pz - 1, yardX1 - 1, F2_FLOOR - 10, pz + 1, timberDark);
    g.box(yardX1 - 4, F1_FLOOR + 1, pz - 2, yardX1, F1_FLOOR + 5, pz + 2, wainscotStone);
  }
  g.box(yardX1 - 3, F2_FLOOR - 12, yardZ0, yardX1 - 1, F2_FLOOR - 9, yardZ1, timberDark);

  // Monumental Twin-Post Oak-Screw Cider Press (center of East Yard: px = PLAN_B + 20, pz = CZ - 10)
  const prX = PLAN_B + 20;
  const prZ = CZ - 10;
  // Heavy stone press bed & twin oak uprights + massive crosshead beam
  g.box(prX - 11, F1_FLOOR + 1, prZ - 11, prX + 11, F1_FLOOR + 6, prZ + 11, quoinStone);
  g.box(prX - 10, F1_FLOOR + 6, prZ - 2, prX - 7, F1_FLOOR + 34, prZ + 2, timberDark);
  g.box(prX + 7, F1_FLOOR + 6, prZ - 2, prX + 10, F1_FLOOR + 34, prZ + 2, timberDark);
  g.box(prX - 12, F1_FLOOR + 32, prZ - 3, prX + 12, F1_FLOOR + 37, prZ + 3, timberDark);
  // Slatted oak apple-mash pressing tub brimming with red apple pomace
  g.box(prX - 6, F1_FLOOR + 7, prZ - 6, prX + 6, F1_FLOOR + 19, prZ + 6, oakLight);
  g.box(prX - 6, F1_FLOOR + 10, prZ - 6, prX + 6, F1_FLOOR + 11, prZ + 6, ironDark, MAT_METAL);
  g.box(prX - 6, F1_FLOOR + 16, prZ - 6, prX + 6, F1_FLOOR + 17, prZ + 6, ironDark, MAT_METAL);
  g.box(prX - 5, F1_FLOOR + 19, prZ - 5, prX + 5, F1_FLOOR + 20, prZ + 5, appleRed);
  // Central vertical threaded oak-and-iron press screw & horizontal capstan turning bar
  g.box(prX - 2, F1_FLOOR + 21, prZ - 2, prX + 2, F1_FLOOR + 42, prZ + 2, ironDark, MAT_METAL);
  g.box(prX - 10, F1_FLOOR + 25, prZ - 1, prX + 10, F1_FLOOR + 27, prZ + 1, oakPlank);

  // Dry Carved Limestone Apple-Wash & Juice-Catch Trough (strictly ZERO baked water voxels)
  const trX0 = PLAN_B + 12;
  const trX1 = PLAN_B + 32;
  const trZ0 = CZ + 14;
  const trZ1 = CZ + 28;
  g.box(trX0, F1_FLOOR + 1, trZ0, trX1, F1_FLOOR + 9, trZ1, wainscotStone);
  g.box(trX0 - 1, F1_FLOOR + 8, trZ0 - 1, trX1 + 1, F1_FLOOR + 9, trZ1 + 1, quoinStone);
  // Carve hollow dry stone basin cavity down to floorY = F1_FLOOR + 2
  g.clear(trX0 + 2, F1_FLOOR + 2, trZ0 + 2, trX1 - 2, F1_FLOOR + 10, trZ1 - 2);

  // Apple crates & oak casks lining East Yard
  buildAppleCrate(g, PLAN_B + 14, yardZ0 + 4, F1_FLOOR + 1, oakPlank, appleRed, appleGold);
  buildOakCask(g, PLAN_B + 28, yardZ0 + 10, F1_FLOOR + 1, oakPlank, oakLight, ironDark);

  // East 2F shuttered barn windows above pressing-yard roof
  carveBarnWindow(g, 'right', PLAN_B, CZ - 24, F2_FLOOR + 12, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'right', PLAN_B, CZ + 24, F2_FLOOR + 12, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  // Open side doorway connecting 1F main barn hall to East Cider-Pressing Yard
  g.clear(PLAN_B - 4, F1_FLOOR + 1, CZ - 10, PLAN_B + 2, F1_FLOOR + 34, CZ + 10);

  // =========================================================================
  // 6. WEST (LEFT) MULLED-CIDER HEARTH & TRUE CONTINUOUS HOLLOW-FLUE CHIMNEY
  // =========================================================================
  carveBarnWindow(g, 'left', PLAN_A, CZ - 28, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'left', PLAN_A, CZ + 28, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'left', PLAN_A, CZ - 26, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'left', PLAN_A, CZ + 26, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // Broad Tapered Brick & Stone Mulled-Cider Heating Stove Chimney on West center
  const chX0 = PLAN_A - 10;
  const chX1 = PLAN_A + 2;
  const chZ0 = CZ - 9;
  const chZ1 = CZ + 9;
  const chTop = RIDGE_Y + 18; // 172
  g.box(chX0, 0, chZ0, chX1, F2_FLOOR + 8, chZ1, plinthStone);
  g.box(chX0 + 1, F2_FLOOR + 9, chZ0 + 1, chX1 - 1, PLATE + 12, chZ1 - 1, hearthBrick);
  g.box(chX0 + 2, PLATE + 13, chZ0 + 2, chX1 - 2, chTop, chZ1 - 2, hearthBrick);
  // TRUE continuous 6x6 hollow vertical smoke flue from 1F firebox straight out through chimney cap
  const fx0 = Math.floor((chX0 + chX1) / 2) - 2;
  g.clear(fx0, F1_FLOOR + 4, CZ - 2, fx0 + 5, chTop + 1, CZ + 3);
  // Open interior firebox facing east into 1F brewing hall + copper mulled-cider kettle
  g.clear(PLAN_A - 1, F1_FLOOR + 2, CZ - 5, PLAN_A + 5, F1_FLOOR + 18, CZ + 5);
  g.box(PLAN_A + 1, F1_FLOOR + 2, CZ - 3, PLAN_A + 3, F1_FLOOR + 4, CZ + 3, emberGlow, MAT_LAMP);
  g.box(PLAN_A + 5, F1_FLOOR + 6, CZ - 4, PLAN_A + 12, F1_FLOOR + 14, CZ + 4, copperKettle, MAT_METAL);
  // Chimney stone collar & forged-iron spark cowl
  g.box(chX0 + 1, chTop - 2, chZ0 + 1, chX1 - 1, chTop, chZ1 - 1, quoinStone);
  g.box(chX0 + 2, chTop + 5, chZ0 + 2, chX1 - 2, chTop + 7, chZ1 - 2, ironDark, MAT_METAL);
  for (const cxp of [chX0 + 3, chX1 - 3]) {
    for (const czp of [chZ0 + 3, chZ1 - 3]) {
      g.box(cxp, chTop + 1, czp, cxp, chTop + 4, czp, ironDark, MAT_METAL);
    }
  }

  // =========================================================================
  // 7. REAR (NORTH) FACADE: CASK LOADING ARCHWAY, WINDOWS & GABLE LOUVER
  // =========================================================================
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  clearWall(g, 'rear', PLAN_C, CX - 12, F1_FLOOR + 1, -4, CX + 12, F1_FLOOR + 28, 3);
  for (let dy = 0; dy <= 12; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, 144 - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'rear', PLAN_C, CX - span, F1_FLOOR + 28 + dy, -4, CX + span, F1_FLOOR + 28 + dy, 3);
    }
  }
  steppedPier(rearStamp, { center: CX, base: F1_FLOOR, spring: F1_FLOOR + 28, half: 14, stone: quoinStone, trim: timberDark });
  archRing(rearStamp, { center: CX, spring: F1_FLOOR + 28, radius: 13, thickness: 2, depth: 3, stone: quoinStone, joint: timberDark, key: copperKettle });

  carveBarnWindow(g, 'rear', PLAN_C, PLAN_A + 26, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'rear', PLAN_C, PLAN_B - 26, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'rear', PLAN_C, PLAN_A + 26, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'rear', PLAN_C, CX, F2_FLOOR + 10, 8, 16, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveBarnWindow(g, 'rear', PLAN_C, PLAN_B - 26, F2_FLOOR + 10, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // Rear gable timber ventilation louver
  g.box(CX - 9, PLATE + 12, PLAN_C - 2, CX + 9, PLATE + 28, PLAN_C, timberDark);
  for (let ly = PLATE + 14; ly <= PLATE + 26; ly += 3) {
    g.box(CX - 7, ly, PLAN_C - 3, CX + 7, ly + 1, PLAN_C - 1, oakPlank);
  }

  // =========================================================================
  // 8. WALKABLE 1F & 2F INTERIORS: BARREL RACKS, TASTING BAR & SOLID OAK STAIRS
  // =========================================================================
  // 1F Interior Aging Oak Cask Racks along North-East & North-West walls
  buildOakCask(g, PLAN_A + 20, PLAN_C + 14, F1_FLOOR + 1, oakPlank, oakLight, ironDark);
  buildOakCask(g, PLAN_A + 34, PLAN_C + 14, F1_FLOOR + 1, oakPlank, oakLight, ironDark);
  buildOakCask(g, PLAN_B - 22, PLAN_C + 14, F1_FLOOR + 1, oakPlank, oakLight, ironDark);
  buildOakCask(g, PLAN_B - 36, PLAN_C + 14, F1_FLOOR + 1, oakPlank, oakLight, ironDark);

  // 1F Solid Walkable Oak Staircase along East-South Interior Wall (16 solid treads)
  const stX0 = PLAN_B - 20;
  const stX1 = PLAN_B - 6;
  const stZ0 = PLAN_D - 18;
  for (let t = 0; t < 16; t++) {
    const ty = F1_FLOOR + 1 + Math.floor(t * 2.85);
    const tz1 = stZ0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(stX0, F1_FLOOR + 1, tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, timberDark);
    g.box(stX0, Math.min(F2_FLOOR, ty + 2), tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, oakPlank);
  }
  g.clear(stX0 - 1, F2_FLOOR - 2, stZ0 - 62, stX1, F2_FLOOR + 30, stZ0 - 4);
  g.box(stX0 - 3, F2_FLOOR + 1, stZ0 - 64, stX0 - 2, F2_FLOOR + 14, stZ0 - 2, timberDark);

  // 2F Apple-Crate Drying Racks & Hanging Barn Lantern
  buildAppleCrate(g, PLAN_A + 14, CZ - 16, F2_FLOOR + 1, oakPlank, appleRed, appleGold);
  buildAppleCrate(g, PLAN_A + 14, CZ + 6, F2_FLOOR + 1, oakPlank, appleRed, appleGold);
  g.box(CX - 1, RIDGE_Y - 24, CZ - 1, CX + 1, RIDGE_Y - 8, CZ + 1, ironDark, MAT_METAL);
  g.box(CX - 2, RIDGE_Y - 28, CZ - 2, CX + 2, RIDGE_Y - 25, CZ + 2, lampWarm, MAT_LAMP);
}

function measureOccupancy(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildGlassPanes(lx, ly, lz) {
  const raw = [];
  // Front 2F & Gable windows
  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    raw.push({ gx: wx, gy: F2_FLOOR + 17, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  raw.push({ gx: CX, gy: F2_FLOOR + 21, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(18 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: 0xffe4a8 });
  raw.push({ gx: CX, gy: PLATE + 18, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(12 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xffe4a8 });
  // East 2F windows
  for (const wz of [CZ - 24, CZ + 24]) {
    raw.push({ gx: PLAN_B - 1, gy: F2_FLOOR + 19, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  // West 1F & 2F windows
  for (const wz of [CZ - 28, CZ + 28]) {
    raw.push({ gx: PLAN_A + 1, gy: F1_FLOOR + 21, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  for (const wz of [CZ - 26, CZ + 26]) {
    raw.push({ gx: PLAN_A + 1, gy: F2_FLOOR + 17, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  // Rear 1F & 2F windows
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    raw.push({ gx: wx, gy: F1_FLOOR + 21, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
    raw.push({ gx: wx, gy: F2_FLOOR + 17, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  raw.push({ gx: CX, gy: F2_FLOOR + 18, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xffe4a8 });

  return Object.freeze(
    raw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );
}

function buildClothParts(lx, ly, lz) {
  // Strictly pin: 'top' or 'left' (never 'none')
  const raw = [
    // Front orchard porch shade awning valances (cream & orchard-green)
    { gx: PLAN_A + 26, gy: F2_FLOOR - 6, gz: PLAN_D + 15.5, size: [+(34 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xefe4c8, pin: 'top', amplitude: 0.06 },
    { gx: PLAN_B - 26, gy: F2_FLOOR - 6, gz: PLAN_D + 15.5, size: [+(34 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0x365b45, pin: 'top', amplitude: 0.06 },
    // Twin harvest cider festival pennants flanking front loft window
    { gx: CX - 16, gy: F2_FLOOR + 20, gz: PLAN_D + 2.5, size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0xd62f28, pin: 'top', amplitude: 0.08 },
    { gx: CX + 16, gy: F2_FLOOR + 20, gz: PLAN_D + 2.5, size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0xe8b848, pin: 'top', amplitude: 0.08 },
    // East pressing-yard sunshade valance
    { gx: PLAN_B + 39, gy: F2_FLOOR - 14, gz: CZ, rot: [0, Math.PI * 0.5, 0], size: [+(42 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xefe4c8, pin: 'top', amplitude: 0.06 },
  ];

  return Object.freeze(
    raw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: +(idx * 0.69).toFixed(2),
      }),
    ),
  );
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildCiderPressBarn(g, ctx);
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupancy(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const trX0 = PLAN_B + 12;
  const trX1 = PLAN_B + 32;
  const trZ0 = CZ + 14;
  const trZ1 = CZ + 28;

  const builtWaterBasins = Object.freeze([
    Object.freeze({
      id: 'orchard_apple_wash_basin',
      dryCarved: true,
      floorY: BASIN_FLOOR_Y_M,
      rimY: BASIN_RIM_Y_M,
      waterLevelY: BASIN_WATER_Y_M,
      bounds: Object.freeze({
        minX: lx(trX0 + 2),
        maxX: lx(trX1 - 2),
        minZ: lz(trZ0 + 2),
        maxZ: lz(trZ1 - 2),
      }),
      outlet: Object.freeze({ x: lx(trX0 + 10), y: BASIN_FLOOR_Y_M, z: lz(trZ0 + 7) }),
    }),
  ]);

  const builtFacilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_mulled_cider_brewing_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(PLAN_A + 2), y: ly(F1_FLOOR + 2), z: lz(CZ) }),
        flueTop: Object.freeze({ x: lx(PLAN_A - 4), y: ly(RIDGE_Y + 18), z: lz(CZ) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'cider_pressing_and_cask_hall',
        kind: 'orchard_cider_press_barn',
        floorId: 0,
        floorY: ly(F1_FLOOR),
        ceiling: ly(F2_FLOOR - 2),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(CX), z: lz(PLAN_D - 2), hx: +(DOOR_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
          Object.freeze({ x: lx(CX), z: lz(PLAN_C + 2), hx: +(12 * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_B - 13), z: lz(PLAN_D - 48), hx: +(7 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
      }),
      Object.freeze({
        id: 'upper_apple_crate_drying_loft',
        kind: 'orchard_cider_press_barn',
        floorId: 1,
        floorY: ly(F2_FLOOR),
        ceiling: ly(PLATE),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_B - 13), z: lz(PLAN_D - 48), hx: +(7 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    facilities: builtFacilities,
    waterBasins: builtWaterBasins,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(PLAN_B + 20), z: lz(CZ - 10), tag: 'oak_screw_cider_press', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(PLAN_A + 10), z: lz(CZ), tag: 'mulled_cider_copper_kettle', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(CX), z: lz(CZ), tag: 'apple_drying_crate_loft', reservedOnly: true }),
    ]),
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'cupola_orchard_weathervane',
      kind: 'rotate',
      pivot: Object.freeze([lx(CX), ly(RIDGE_Y + 34), lz(CZ)]),
      axis: Object.freeze([0, 1, 0]),
      speed: 0.35,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(lx, ly, lz),
    clothParts: buildClothParts(lx, ly, lz),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex Y buffers directly by ORIGIN_Y for BOTH LOD0 and LOD1, updating buf.bounds too
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Mount required metadata references on returned handle
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = kineticMetadata;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2534,"y":0,"z":0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2534,"y":0,"z":-0.6891},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2534,"y":0,"z":0.0609},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2534,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.2534,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.2534,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2534,0,-0.6891],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2534,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3938]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.7376,12.9875,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5403,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1774,"z":0,"hx":2.3589,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3989,"z":0,"hx":2.1374,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9979,0,0],[1.3302,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1774,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3989,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.5403,"z":0,"hx":1.996,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0359,"z":0,"hx":2.5004,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.5423,0,0],[0.7857,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.5403,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0359,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_orchard_cider_press_barn_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_orchard_cider_press_barn_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
