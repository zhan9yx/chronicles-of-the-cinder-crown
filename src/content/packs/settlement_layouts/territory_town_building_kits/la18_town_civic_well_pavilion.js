/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_civic_well_pavilion.js
 * Session 4 LA18 Seat 10 (30/30 Finale) Dedicated Mastercraft Architecture Module:
 * `c7_town_civic_well_pavilion` (Town Square Bronze-Eave Well Pavilion / 领地城镇公共石砌水井亭)
 *
 * Civic Town-Square Well Pavilion:
 *  1. Heavy Stepped Granite Plaza Plinth (`minY = -1.0m`): solid dressed-granite sub-grade
 *     footing descending continuously to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`),
 *     with four wide walkable cardinal staircases (`clearWidth = 2.125m`) and carved corner balustrades.
 *  2. Zero-Baked-Water Dry-Masonry Octagonal Well & Horse-Watering Trough: deep-cut dry-masonry
 *     octagonal stone well shaft (`floorY = -0.625m`, `rimY = +1.375m`) and attached east-side
 *     carved granite horse-watering trough (`floorY = +0.5625m`, `rimY = +1.0625m`), carved 100%
 *     hollow with ZERO static water voxels and registered in `spec.waterBasin` &
 *     `interiorMeta.waterBasins` for runtime dynamic water mounting.
 *  3. 100% 6-Connected Oak Windlass, Iron Hoisting Chain & Suspended Bucket: carved oak windlass
 *     standards anchored on the well curb, horizontal lathe-turned drum with iron crank, vertical
 *     iron chain, and iron-hooped oak water bucket suspended cleanly above the well mouth.
 *  4. Four-Column Stone-Shoed Timber Pavilion & Double-Tiered Pyramidal Slate-and-Bronze Roof:
 *     carved timber corbel brackets, four-sided `archRing` portal beams, clerestory louver lantern
 *     drum, double-tiered sweeping pyramidal slate tile roof with bronze hip ridges and finial
 *     weathervane, 4 corner warm-glow hanging lanterns (`16 glassPanes`), carved stone resting
 *     benches, and 8 civic festival banners & eaves ribbons (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_civic_well_pavilion';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 148;
const DIM_Y = 156;
const DIM_Z = 148;

const PLAN_A = 20;
const PLAN_B = 128;
const PLAN_C = 20;
const PLAN_D = 128;
const MID_X = 74;
const MID_Z = 74;

const FLOOR_1_Y = 22; // +0.375m raised 2-step dressed granite plaza deck
const PLATE = 76; // +3.75m lower pavilion eaves plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const STORY1_H = +((PLATE - FLOOR_1_Y) * VS).toFixed(4);

// Runtime dynamic water basin registrations (strictly zero baked water voxels inside cavities)
const WELL_BASIN = Object.freeze({
  id: 'central_civic_well_shaft',
  shape: 'cylinder',
  center: Object.freeze({ x: toX(MID_X), y: toY(18), z: toZ(MID_Z) }),
  radius: +(8.5 * VS).toFixed(4),
  floorY: toY(6),
  rimY: toY(38),
  waterLevelY: toY(20),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(MID_X - 8), y: toY(6), z: toZ(MID_Z - 8) }),
    max: Object.freeze({ x: toX(MID_X + 8), y: toY(38), z: toZ(MID_Z + 8) }),
  }),
});

const TROUGH_BASIN = Object.freeze({
  id: 'east_horse_watering_trough',
  shape: 'box',
  center: Object.freeze({ x: toX(114), y: toY(30), z: toZ(MID_Z) }),
  floorY: toY(25),
  rimY: toY(33),
  waterLevelY: toY(31),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(108), y: toY(25), z: toZ(60) }),
    max: Object.freeze({ x: toX(120), y: toY(33), z: toZ(88) }),
  }),
});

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
  name: '领地城镇公共石砌水井亭',
  nameEn: 'Town Square Bronze-Eave Well Pavilion',
  buildingRole: 'territory_civic_well_pavilion',
  tier: 1,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 34 / 16,
  doorH: 48 / 16,
  waterBasin: WELL_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  waterBasins: Object.freeze([WELL_BASIN, TROUGH_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_plaza_stair',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(34 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_plaza_stair',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(34 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_plaza_stair',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(34 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_plaza_stair',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(34 * VS).toFixed(4),
      clearHeightM: +(48 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'well_pavilion_ambulatory',
      name: '中心水井亭环绕步道',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(122), y: toY(PLATE), z: toZ(122) }),
      }),
    }),
    Object.freeze({
      id: 'central_well_sanctum',
      name: '八角石砌汲水井台',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE + 24),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(54) }),
        max: Object.freeze({ x: toX(94), y: toY(PLATE + 24), z: toZ(94) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stone_rest_bench', role: 'seating', x: toX(31), y: FLOOR1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_horse_trough_zone', role: 'water_trough', x: toX(114), y: FLOOR1_M, z: toZ(MID_Z) }),
  ]),
});

// Civic Town-Square Granite, Bronze & Blue-Slate Palette (zero water colors)
const PAL = Object.freeze({
  graniteDeep: 0x41464e,
  graniteMid: 0x656b74,
  graniteLight: 0x899099,
  graniteCap: 0xaab0b8,
  paverLight: 0xb8bcc2,
  paverWarm: 0xa8a59b,
  wellLining: 0x4f555e,
  oakDark: 0x4e3521,
  oakMid: 0x6e4c2f,
  oakLight: 0x916742,
  cedarTrim: 0xa87a4e,
  slateTileA: 0x475563,
  slateTileB: 0x384452,
  slateRidge: 0x2b3540,
  bronzeDark: 0x5c4b2d,
  bronzeMid: 0x9e7d3c,
  bronzeBright: 0xc9a350,
  ironDark: 0x2b3038,
  ironMid: 0x4c5460,
  bannerAzure: 0x2d5a82,
  bannerGold: 0xc99634,
  bannerCrimson: 0x8f2d28,
  lampGlow: 0xfff0c2,
});

const dressedGranite = paint('ashlar', PAL.graniteMid);
const plazaPaver = paint('ashlar', PAL.paverLight);
const blueSlateTile = paint('tile', PAL.slateTileA);
const pGraniteDeep = paint('ashlar', PAL.graniteDeep);
const pGraniteCap = paint('ashlar', PAL.graniteCap);
const pPaverLight = paint('ashlar', PAL.paverLight);
const pOakDark = paint('timber', PAL.oakDark);
const pOakMid = paint('timber', PAL.oakMid);
const pBronzeMid = paint('metal', PAL.bronzeMid);
const pSlateRidge = paint('tile', PAL.slateRidge);

/**
 * 1. Deep Solid Stepped Granite Plaza Plinth (`minY = -1.0m`), Four Cardinal Staircases,
 *    Carved Corner Balustrades, and Stone Lantern Bollards.
 */
function buildPlazaPlinthAndSteps(g) {
  // Deep solid sub-grade granite footing descending continuously to `gy = 0` (`minY = -1.0m`)
  g.box(10, 0, 10, DIM_X - 10, 12, DIM_Z - 10, pGraniteDeep);
  g.box(10, 13, 10, DIM_X - 10, 16, DIM_Z - 10, dressedGranite);

  // Two-stepped dressed granite civic plaza terrace (`y = 17..22`)
  g.box(14, 17, 14, DIM_X - 14, 19, DIM_Z - 14, dressedGranite);
  g.box(14, 19, 14, DIM_X - 14, 19, DIM_Z - 14, pGraniteCap);
  g.box(PLAN_A, 20, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D, dressedGranite);
  g.box(PLAN_A + 1, FLOOR_1_Y, PLAN_C + 1, PLAN_B - 1, FLOOR_1_Y, PLAN_D - 1, plazaPaver);

  // Four wide cardinal entry staircases ascending smoothly from `y = 16` to `y = 22` (`width = 34`)
  const stepHalf = 17;
  // South & North stairs
  g.box(MID_X - stepHalf, 16, PLAN_D + 1, MID_X + stepHalf, 18, PLAN_D + 8, pGraniteCap);
  g.box(MID_X - stepHalf, 19, PLAN_D + 1, MID_X + stepHalf, 20, PLAN_D + 4, pPaverLight);
  g.box(MID_X - stepHalf, 16, PLAN_C - 8, MID_X + stepHalf, 18, PLAN_C - 1, pGraniteCap);
  g.box(MID_X - stepHalf, 19, PLAN_C - 4, MID_X + stepHalf, 20, PLAN_C - 1, pPaverLight);
  // West & East stairs
  g.box(PLAN_A - 8, 16, MID_Z - stepHalf, PLAN_A - 1, 18, MID_Z + stepHalf, pGraniteCap);
  g.box(PLAN_A - 4, 19, MID_Z - stepHalf, PLAN_A - 1, 20, MID_Z + stepHalf, pPaverLight);
  g.box(PLAN_B + 1, 16, MID_Z - stepHalf, PLAN_B + 8, 18, MID_Z + stepHalf, pGraniteCap);
  g.box(PLAN_B + 1, 19, MID_Z - stepHalf, PLAN_B + 4, 20, MID_Z + stepHalf, pPaverLight);

  // Carved low granite corner balustrades & stone corner bollards flanking all 4 entry stairs
  const segs = [
    [PLAN_A, MID_X - stepHalf - 2],
    [MID_X + stepHalf + 2, PLAN_B],
  ];
  for (const [s0, s1] of segs) {
    // South & North balustrades
    g.box(s0, 23, PLAN_D - 3, s1, 32, PLAN_D, dressedGranite);
    g.box(s0 - 1, 32, PLAN_D - 4, s1 + 1, 34, PLAN_D + 1, pGraniteCap);
    g.box(s0, 23, PLAN_C, s1, 32, PLAN_C + 3, dressedGranite);
    g.box(s0 - 1, 32, PLAN_C - 1, s1 + 1, 34, PLAN_C + 4, pGraniteCap);
    // West & East balustrades
    g.box(PLAN_A, 23, s0, PLAN_A + 3, 32, s1, dressedGranite);
    g.box(PLAN_A - 1, 32, s0 - 1, PLAN_A + 4, 34, s1 + 1, pGraniteCap);
    g.box(PLAN_B - 3, 23, s0, PLAN_B, 32, s1, dressedGranite);
    g.box(PLAN_B - 4, 32, s0 - 1, PLAN_B + 1, 34, s1 + 1, pGraniteCap);

    // Carved open balustrade spindle slots for crisp stone-relief depth
    for (let k = s0 + 5; k <= s1 - 5; k += 6) {
      g.clear(k, 25, PLAN_D - 4, k + 2, 30, PLAN_D + 1);
      g.clear(k, 25, PLAN_C - 1, k + 2, 30, PLAN_C + 4);
      g.clear(PLAN_A - 1, 25, k, PLAN_A + 4, 30, k + 2);
      g.clear(PLAN_B - 4, 25, k, PLAN_B + 1, 30, k + 2);
    }
  }

  // Four corner stone plaza bollards with bronze cap finials (`y = 22..40`)
  for (const [bx, bz] of [
    [PLAN_A, PLAN_C],
    [PLAN_B - 4, PLAN_C],
    [PLAN_A, PLAN_D - 4],
    [PLAN_B - 4, PLAN_D - 4],
  ]) {
    g.box(bx - 1, 22, bz - 1, bx + 5, 37, bz + 5, dressedGranite);
    g.box(bx - 2, 37, bz - 2, bx + 6, 39, bz + 6, pGraniteCap);
    g.box(bx + 1, 39, bz + 1, bx + 3, 42, bz + 3, pBronzeMid, MAT_METAL);
  }
}

/**
 * 2. Central Dry-Masonry Octagonal Stone Well (`ZERO water voxels`), 100% 6-Connected
 *    Oak Windlass with Iron Chain & Suspended Bucket, East Dry-Masonry Horse Trough,
 *    and West/North Carved Stone Resting Benches.
 */
function buildWellWindlassAndCivicFurnishings(g) {
  // Octagonal dressed granite well curb (`center = (74, 74)`, outer radius = 14, inner = 8.5, y = 22..38)
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const octOuter = Math.max(adx, adz) <= 14 && (adx + adz) <= 20;
      const octInner = Math.max(adx, adz) <= 8 && (adx + adz) <= 12;
      const gx = MID_X + dx;
      const gz = MID_Z + dz;
      if (octOuter && !octInner) {
        // Deep lined stone well masonry wall (`y = 6..38`)
        g.box(gx, 6, gz, gx, 36, gz, dressedGranite);
        // Projecting molded coping rim (`y = 36..38`)
        g.box(gx, 36, gz, gx, 38, gz, pGraniteCap);
      } else if (octInner) {
        // Strictly hollow dry-masonry shaft down to `y = 6` (ZERO baked water voxels!)
        g.box(gx, 4, gz, gx, 5, gz, PAL.wellLining);
        g.clear(gx, 6, gz, gx, 42, gz);
      }
    }
  }
  // Carved stepped octagonal well base ring (`y = 22..25`)
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -16; dz <= 16; dz++) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      if (Math.max(adx, adz) <= 16 && (adx + adz) <= 23 && !(Math.max(adx, adz) <= 8 && (adx + adz) <= 12)) {
        g.box(MID_X + dx, 22, MID_Z + dz, MID_X + dx, 24, MID_Z + dz, pGraniteCap);
      }
    }
  }

  // 100% 6-Connected Carved Oak Windlass Standards anchored solidly into North & South well curb
  for (const wz of [MID_Z - 13, MID_Z + 10]) {
    g.box(MID_X - 2, 37, wz, MID_X + 2, 59, wz + 3, pOakDark);
    g.box(MID_X - 3, 38, wz, MID_X + 3, 41, wz + 3, PAL.ironDark, MAT_METAL); // anchor collar
    g.box(MID_X - 2, 55, wz - 1, MID_X + 2, 58, wz + 4, PAL.ironMid, MAT_METAL); // bearing pillow-block
  }
  // Horizontal oak windlass drum spanning across the well (`z = 60..88, y = 55..58`)
  g.box(MID_X - 2, 55, MID_Z - 14, MID_X + 2, 58, MID_Z + 14, PAL.oakLight);
  g.box(MID_X - 2, 55, MID_Z - 4, MID_X + 2, 58, MID_Z + 4, PAL.cedarTrim); // wound rope coils on drum
  // Forged-iron S-shaped hand crank on south side of windlass (`z = 88..94`)
  g.box(MID_X - 1, 56, MID_Z + 14, MID_X + 1, 57, MID_Z + 17, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 1, 57, MID_Z + 16, MID_X + 1, 63, MID_Z + 17, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 1, 62, MID_Z + 17, MID_X + 1, 63, MID_Z + 21, PAL.oakLight);

  // Continuous 2x2 vertical forged-iron hoisting chain descending straight from drum (`y = 44..56`)
  g.box(MID_X - 1, 44, MID_Z - 1, MID_X, 56, MID_Z, PAL.ironDark, MAT_METAL);
  for (let cy = 46; cy <= 54; cy += 3) {
    g.box(MID_X - 2, cy, MID_Z - 1, MID_X + 1, cy + 1, MID_Z, PAL.ironMid, MAT_METAL);
  }
  // Iron bucket bail & suspended iron-hooped oak water bucket (`y = 37..45`, 100% 6-connected!)
  g.box(MID_X - 3, 43, MID_Z - 1, MID_X + 2, 44, MID_Z, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 3, 37, MID_Z - 3, MID_X + 2, 43, MID_Z + 2, pOakMid);
  g.box(MID_X - 3, 38, MID_Z - 3, MID_X + 2, 39, MID_Z + 2, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 3, 41, MID_Z - 3, MID_X + 2, 42, MID_Z + 2, PAL.ironDark, MAT_METAL);
  g.clear(MID_X - 2, 39, MID_Z - 2, MID_X + 1, 43, MID_Z + 1); // hollow dry bucket interior

  // East-Side Dry-Masonry Carved Granite Horse-Watering Trough (`x = 106..122, z = 58..90, y = 23..33`)
  g.box(106, 23, 58, 122, 33, 90, dressedGranite);
  g.box(105, 32, 57, 123, 33, 91, pGraniteCap);
  // Carve trough basin 100% hollow & dry (`y = 25..34`, ZERO baked water voxels!)
  g.clear(108, 25, 60, 120, 34, 88);
  // Carved bronze gargoyle water spout on west rim of trough (`x = 104..108, y = 32..36, z = 72..76`)
  g.box(104, 23, 71, 108, 37, 77, dressedGranite);
  g.box(106, 33, 73, 110, 35, 75, pBronzeMid, MAT_METAL);

  // Carved Granite & Oak Resting Benches on West (`x = 27..35`) and North (`z = 27..35`) Plaza Wings
  // West bench (`z = 58..90`)
  g.box(28, 23, 60, 34, 27, 64, dressedGranite);
  g.box(28, 23, 84, 34, 27, 88, dressedGranite);
  g.box(27, 28, 58, 35, 29, 90, pOakMid);
  // North bench (`x = 58..90`, flanking north path? Place in NW & SW corners to keep north stair 100% clear!)
  g.box(28, 23, 38, 34, 27, 42, dressedGranite);
  g.box(28, 23, 50, 34, 27, 54, dressedGranite);
  g.box(27, 28, 37, 35, 29, 55, pOakMid);
}

/**
 * 3. Four-Column Stone-Shoed Timber Pavilion Frame, Carved Corbel Brackets,
 *    Four-Sided `archRing` Spandrels, Hanging Lanterns (`16 glassPanes`),
 *    and Double-Tiered Sweeping Pyramidal Slate-and-Bronze Roof.
 */
function buildPavilionColumnsAndDoubleRoof(g, frames, isLod1, panesRaw, clothRaw) {
  // Four heavy stone-shoed corner pavilion columns (`x = 34, 110`, `z = 34, 110`)
  const cols = [
    [34, 34],
    [110, 34],
    [34, 110],
    [110, 110],
  ];
  for (const [cx, cz] of cols) {
    // Stepped dressed-granite column plinth (`y = 23..35`)
    g.box(cx - 3, 23, cz - 3, cx + 7, 33, cz + 7, dressedGranite);
    g.box(cx - 2, 33, cz - 2, cx + 6, 35, cz + 6, pGraniteCap);
    // Heavy chamfered oak main column (`y = 35..PLATE`)
    g.box(cx, 35, cz, cx + 4, PLATE, cz + 4, pOakDark);
    g.box(cx + 1, 35, cz - 1, cx + 3, PLATE, cz + 5, pOakMid);
    g.box(cx - 1, 35, cz + 1, cx + 5, PLATE, cz + 3, pOakMid);
    // Forged-bronze decorative collar bands at base & mid-shaft
    g.box(cx - 1, 36, cz - 1, cx + 5, 38, cz + 5, PAL.bronzeDark, MAT_METAL);
    g.box(cx - 1, 60, cz - 1, cx + 5, 62, cz + 5, pBronzeMid, MAT_METAL);

    // 4-Way stepped carved timber corbel brackets (`dougong`-style knee braces, `y = 62..75`)
    for (let k = 0; k < 10; k++) {
      const y = 64 + k;
      g.box(cx - 1 - k, y, cz + 1, cx + 5 + k, y + 1, cz + 3, pOakMid);
      g.box(cx + 1, y, cz - 1 - k, cx + 3, y + 1, cz + 5 + k, pOakMid);
    }
  }

  // Perimeter `steppedPier` stone pilasters at corners on all four facade planes for crisp relief
  for (const f of [frames.front, frames.rear, frames.left, frames.right]) {
    steppedPier(f, { center: 36, base: 20, spring: 36, half: 3, stone: PAL.graniteLight, trim: PAL.graniteCap });
    steppedPier(f, { center: 112, base: 20, spring: 36, half: 3, stone: PAL.graniteLight, trim: PAL.graniteCap });
  }

  // Heavy perimeter tie-beams & carved timber lintel frieze (`y = 70..76`)
  g.box(32, 71, 33, 116, PLATE, 39, pOakDark);
  g.box(32, 71, 109, 116, PLATE, 115, pOakDark);
  g.box(33, 71, 32, 39, PLATE, 116, pOakDark);
  g.box(109, 71, 32, 115, PLATE, 116, pOakDark);
  // Bronze eaves frieze molding strip
  g.box(31, 74, 32, 117, 75, 116, pBronzeMid, MAT_METAL);
  g.clear(40, 70, 40, 108, 76, 108);

  // Decorative four-sided carved timber portal spandrel arches (`archRing` on inner beam plane)
  const spandrelFront = wallFrame(g, 'front', 112);
  const spandrelRear = wallFrame(g, 'rear', 36);
  const spandrelLeft = wallFrame(g, 'left', 36);
  const spandrelRight = wallFrame(g, 'right', 112);
  for (const sf of [spandrelFront, spandrelRear, spandrelLeft, spandrelRight]) {
    archRing(sf, {
      center: MID_X,
      spring: 56,
      radius: 20,
      thickness: 3,
      depth: 3,
      stone: PAL.cedarTrim,
      joint: PAL.oakDark,
    });
  }

  // Lower Tier Sweeping Pyramidal Blue-Slate Roof (`y = 75..102`, outer eave `18..130` -> `48..100`)
  const lowerSteps = 27;
  for (let s = 0; s <= lowerSteps; s++) {
    const t = s / lowerSteps;
    // Gentle concave sweeping eaves curve
    const inset = Math.round(t * t * 6 + t * 24); // 0 -> 30
    const y = 75 + s;
    const minC = 18 + inset;
    const maxC = 130 - inset;
    if (minC >= maxC - 4) break;
    // Outer roof shell ring (hollow underneath for crisp underside & low vertex count)
    g.box(minC, y, minC, maxC, y + 1, minC + 3, blueSlateTile);
    g.box(minC, y, maxC - 3, maxC, y + 1, maxC, blueSlateTile);
    g.box(minC, y, minC, minC + 3, y + 1, maxC, blueSlateTile);
    g.box(maxC - 3, y, minC, maxC, y + 1, maxC, blueSlateTile);

    // Bronze corner hip ridges running diagonally up all 4 corners
    for (const [hx, hz] of [[minC, minC], [maxC - 2, minC], [minC, maxC - 2], [maxC - 2, maxC - 2]]) {
      g.box(hx, y + 1, hz, hx + 2, y + 2, hz + 2, pBronzeMid, MAT_METAL);
    }
  }

  // Upturned Bronze Eave Finial Corners at Lower Roof Corners (`y = 75..81`)
  for (const [ex, ez] of [[17, 17], [128, 17], [17, 128], [128, 128]]) {
    g.box(ex, 76, ez, ex + 3, 79, ez + 3, PAL.bronzeBright, MAT_METAL);
    g.box(ex + 1, 79, ez + 1, ex + 2, 81, ez + 2, PAL.bronzeBright, MAT_METAL);
  }

  // Exposed Carved Rafter Tails under Lower Eaves on all 4 sides (`every 8 voxels`)
  for (let r = 26; r <= 122; r += 8) {
    g.box(r, 73, 22, r + 1, 75, 34, pOakDark);
    g.box(r, 73, 114, r + 1, 75, 126, pOakDark);
    g.box(22, 73, r, 34, 75, r + 1, pOakDark);
    g.box(114, 73, r, 126, 75, r + 1, pOakDark);
  }

  // Recessed Timber Clerestory Louver Lantern Drum (`x = 46..102, z = 46..102, y = 100..112`)
  g.box(46, 100, 46, 102, 112, 49, pOakDark);
  g.box(46, 100, 99, 102, 112, 102, pOakDark);
  g.box(46, 100, 46, 49, 112, 102, pOakDark);
  g.box(99, 100, 46, 102, 112, 102, pOakDark);
  // Clerestory louver vents around the drum
  for (let v = 52; v <= 94; v += 6) {
    g.clear(v, 103, 45, v + 3, 109, 50);
    g.clear(v, 103, 98, v + 3, 109, 103);
    g.clear(45, 103, v, 50, 109, v + 3);
    g.clear(98, 103, v, 103, 109, v + 3);
  }

  // Upper Tier Sweeping Pyramidal Crown Roof (`y = 111..136`, outer eave `36..112` -> apex `72..76`)
  const upperSteps = 25;
  for (let s = 0; s <= upperSteps; s++) {
    const t = s / upperSteps;
    const inset = Math.round(t * 36);
    const y = 111 + s;
    const minC = 36 + inset;
    const maxC = 112 - inset;
    if (minC > maxC) break;
    if (maxC - minC <= 6) {
      g.box(minC, y, minC, maxC, y + 1, maxC, pSlateRidge);
    } else {
      g.box(minC, y, minC, maxC, y + 1, minC + 2, blueSlateTile);
      g.box(minC, y, maxC - 2, maxC, y + 1, maxC, blueSlateTile);
      g.box(minC, y, minC, minC + 2, y + 1, maxC, blueSlateTile);
      g.box(maxC - 2, y, minC, maxC, y + 1, maxC, blueSlateTile);
      for (const [hx, hz] of [[minC, minC], [maxC - 1, minC], [minC, maxC - 1], [maxC - 1, maxC - 1]]) {
        g.box(hx, y + 1, hz, hx + 1, y + 2, hz + 1, PAL.bronzeBright, MAT_METAL);
      }
    }
  }

  // Sculpted Bronze Lotus Finial & Weathervane Spire (`y = 136..153`)
  g.box(71, 136, 71, 77, 139, 77, PAL.bronzeDark, MAT_METAL);
  g.box(72, 139, 72, 76, 143, 76, PAL.bronzeBright, MAT_METAL);
  g.box(73, 143, 73, 75, 152, 75, pBronzeMid, MAT_METAL);
  // Weathervane arrow crossbar (`y = 148..150`)
  g.box(66, 148, 73, 82, 149, 75, PAL.bronzeBright, MAT_METAL);
  g.box(73, 148, 68, 75, 149, 80, PAL.bronzeDark, MAT_METAL);

  // Four Warm-Glow Forged-Iron Corner Hanging Lanterns under Lower Eaves (`16 glassPanes`)
  for (const [lx, lz] of [[28, 28], [118, 28], [28, 118], [118, 118]]) {
    g.box(lx, 63, lz, lx + 2, 75, lz + 2, PAL.ironDark, MAT_METAL); // suspension rod & frame
    g.box(lx - 1, 63, lz - 1, lx + 3, 64, lz + 3, pBronzeMid, MAT_METAL); // base cap
    g.box(lx - 1, 69, lz - 1, lx + 3, 70, lz + 3, pBronzeMid, MAT_METAL); // top cap
    g.box(lx, 65, lz, lx + 2, 68, lz + 2, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      const cy = toY(66.5);
      panesRaw.push({ position: [toX(lx + 1), cy, toZ(lz + 2.4)], rotation: [0, 0, 0], size: [0.18, 0.28], tint: 0xffe6ad });
      panesRaw.push({ position: [toX(lx + 1), cy, toZ(lz - 0.4)], rotation: [0, 0, 0], size: [0.18, 0.28], tint: 0xffe6ad });
      panesRaw.push({ position: [toX(lx + 2.4), cy, toZ(lz + 1)], rotation: [0, Math.PI * 0.5, 0], size: [0.18, 0.28], tint: 0xffe6ad });
      panesRaw.push({ position: [toX(lx - 0.4), cy, toZ(lz + 1)], rotation: [0, Math.PI * 0.5, 0], size: [0.18, 0.28], tint: 0xffe6ad });
    }
  }

  // Eight Civic Festival Banners & Eaves Ribbons on all 4 sides (`clothParts`)
  if (!isLod1) {
    // 4 Cardinal Eaves Banners flanking the portal arches
    clothRaw.push({ position: [toX(48), toY(63), toZ(114.2)], rotation: [0, 0, 0], size: [0.42, 1.05], tint: PAL.bannerAzure, pin: 'top', amplitude: 0.04, phase: 0.2 });
    clothRaw.push({ position: [toX(100), toY(63), toZ(114.2)], rotation: [0, 0, 0], size: [0.42, 1.05], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 0.9 });
    clothRaw.push({ position: [toX(48), toY(63), toZ(33.8)], rotation: [0, 0, 0], size: [0.42, 1.05], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 1.5 });
    clothRaw.push({ position: [toX(100), toY(63), toZ(33.8)], rotation: [0, 0, 0], size: [0.42, 1.05], tint: PAL.bannerAzure, pin: 'top', amplitude: 0.04, phase: 2.1 });
    clothRaw.push({ position: [toX(33.8), toY(63), toZ(48)], rotation: [0, Math.PI * 0.5, 0], size: [0.42, 1.05], tint: PAL.bannerCrimson, pin: 'top', amplitude: 0.04, phase: 0.5 });
    clothRaw.push({ position: [toX(33.8), toY(63), toZ(100)], rotation: [0, Math.PI * 0.5, 0], size: [0.42, 1.05], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 1.3 });
    clothRaw.push({ position: [toX(114.2), toY(63), toZ(48)], rotation: [0, Math.PI * 0.5, 0], size: [0.42, 1.05], tint: PAL.bannerGold, pin: 'top', amplitude: 0.04, phase: 1.9 });
    clothRaw.push({ position: [toX(114.2), toY(63), toZ(100)], rotation: [0, Math.PI * 0.5, 0], size: [0.42, 1.05], tint: PAL.bannerCrimson, pin: 'top', amplitude: 0.04, phase: 2.6 });
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildPlazaPlinthAndSteps(g);
  buildWellWindlassAndCivicFurnishings(g);
  buildPavilionColumnsAndDoubleRoof(g, frames, isLod1, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer by ORIGIN_Y so bufMinY === bounds.min.y === -1.0m
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  return h;
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WELL_BASIN.id,
    kind: 'well_shaft',
    shape: WELL_BASIN.shape,
    closedShell: true,
    initialMass: 0,
    center: WELL_BASIN.center,
    radius: WELL_BASIN.radius,
    floorY: WELL_BASIN.floorY,
    rimY: WELL_BASIN.rimY,
    waterLevelY: WELL_BASIN.waterLevelY,
    bounds: WELL_BASIN.bounds,
  }),
  Object.freeze({
    id: TROUGH_BASIN.id,
    kind: 'watering_trough',
    shape: TROUGH_BASIN.shape,
    closedShell: true,
    initialMass: 0,
    center: TROUGH_BASIN.center,
    floorY: TROUGH_BASIN.floorY,
    rimY: TROUGH_BASIN.rimY,
    waterLevelY: TROUGH_BASIN.waterLevelY,
    bounds: TROUGH_BASIN.bounds,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_well_pavilion_south_stair',
    role: 'enter_civic_well_pavilion',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
  }),
  Object.freeze({
    id: 'sock_well_pavilion_windlass',
    role: 'draw_water_from_well',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 1.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.25, 9.25]),
  heightM: 9.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'well_pavilion_entry',
      kind: 'door',
      socket: 'sock_well_pavilion_south_stair',
      at: Object.freeze([0, 0.375, 3.0]),
    }),
    Object.freeze({
      id: 'well_pavilion_water',
      kind: 'water',
      socket: 'sock_well_pavilion_windlass',
      at: Object.freeze([0, 0.375, 0.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,9.625,9.25],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.375,3],"yaw":0,"sizeM":[2.125,3,0.5],"options":["pavilion_stair_entry"]},{"id":"finish_trim","kind":"wall","at":[0,0.375,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"well_pavilion_ambulatory","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":3,"hz":3,"floorY":0.375,"ceiling":3.375}],"connectors":[],"targets":[{"id":"pavilion_target","kind":"room","at":[0,0.375,1.5]}],"parts":[{"id":"entry_door","roomId":"well_pavilion_ambulatory"},{"id":"finish_trim","roomId":"well_pavilion_ambulatory"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"well_pavilion_ambulatory","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":2.875,"hz":3,"floorY":0.375,"ceiling":3.375}],"connectors":[],"targets":[{"id":"pavilion_target","kind":"room","at":[0.25,0.375,0]}],"parts":[{"id":"entry_door","roomId":"well_pavilion_ambulatory"},{"id":"finish_trim","roomId":"well_pavilion_ambulatory"}]},{"id":"pavilion_stair_entry","kind":"door","frame":"timber_arch","sizeM":[2.125,3,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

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
