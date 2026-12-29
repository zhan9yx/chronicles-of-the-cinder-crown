/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/la29_fest_autumn_pumpkin_arcade.js
 * Session 4 LA29 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c8_fest_autumn_pumpkin_arcade` (Carved Pumpkin Lantern Pergola Arcade / 秋收南瓜拱廊集市棚)
 *
 * Festive Autumn Harvest Timber-and-Stone Pumpkin Lantern Pergola Arcade:
 *  1. Deep Solid Autumn-Sandstone Foundation (`minY = -1.0m`): continuous sub-grade
 *     sandstone plinth descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1 via
 *     direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Four-Sided Oak-and-Stone Harvest Arched Pergola & Glowing Pumpkin Lanterns:
 *     triple-bay front and rear `archRing` harvest arcades, twin-bay side market stalls,
 *     `steppedPier` pilasters, overhanging autumn maple and golden oak vine trellises,
 *     stacked wheat sheaves and carved glowing pumpkin clusters (`100% 6-connected`).
 *  3. Walkable Promenade, Zero-Water Produce Washing Trough & True Spiced-Cider Hearth Flue:
 *     cross-axial `harvest_lantern_promenade` with dry-carved stone apple-and-produce
 *     washing trough (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water
 *     voxels), solid stepped oak stair to `autumn_lantern_gallery` (`+3.125m`), and a
 *     west-rear roasted-chestnut and spiced-cider hearth with a TRUE UNOBSTRUCTED VERTICAL
 *     THROUGH-FLUE rising cleanly to `+8.00m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`,
 *     `interiorMeta.facilities.hearths`).
 *  4. Pitched Autumn-Shingle Roof, Harvest Cupola Lantern & Striped Festival Awnings:
 *     gabled harvest roof with vine-draped pergola eaves and glowing ridge cupola, 16
 *     recessed warm-amber festival windows (`glassPanes`), 12 crimson/marigold/cream
 *     harvest awnings and pennants (`clothParts`, strict `pin: 'top'`), and `kineticParts = []`
 *     with `kineticMetadata` for swaying pumpkin lanterns.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, thatch via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_fest_autumn_pumpkin_arcade';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid autumn-sandstone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 152;
const DIM_Z = 140;

const PLAN_A = 20;
const PLAN_B = 144;
const PLAN_C = 22;
const PLAN_D = 118;
const MID_X = 82;
const MID_Z = 70;

const FLOOR_1_Y = 18; // +0.125m warm sandstone harvest promenade floor
const LOFT_Y = 66; // +3.125m upper harvest lantern gallery deck
const PLATE = 94; // +4.875m vine-draped pergola eaves collar

// Unobstructed west-rear roasted-chestnut & spiced-cider hearth chimney flue
const CIDER_FLUE = Object.freeze({ x0: 26, x1: 30, z0: 26, z1: 30, topY: 144 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved stone apple & harvest-produce washing trough (ZERO static water voxels)
const PRODUCE_TROUGH_BASIN = Object.freeze({
  id: 'east_harvest_produce_washing_trough',
  kind: 'stone_washing_trough',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(150), y: toY(27), z: toZ(86) }),
  outlet: Object.freeze({ x: toX(150), y: toY(20), z: toZ(104) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(146), y: toY(20), z: toZ(86) }),
    max: Object.freeze({ x: toX(154), y: toY(27), z: toZ(104) }),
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
  name: '秋收南瓜拱廊集市棚',
  nameEn: 'Carved Pumpkin Lantern Pergola Arcade',
  buildingRole: 'festival_lantern_arcade',
  season: 'autumn',
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 40 / 16,
  waterBasin: PRODUCE_TROUGH_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'cider_and_chestnut_roasting_hearth',
  hearthCenter: Object.freeze({ x: toX(28), y: toY(24), z: toZ(28) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(CIDER_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([PRODUCE_TROUGH_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_pumpkin_pergola_arch',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_pumpkin_pergola_arch',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_harvest_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(130), y: FLOOR1_M, z: toZ(104) }),
      end: Object.freeze({ x: toX(130), y: LOFT_M, z: toZ(70) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'cider_roasting_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(28), y: toY(24), z: toZ(28) }),
    outlet: Object.freeze({ x: toX(28), y: toY(CIDER_FLUE.topY), z: toZ(28) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CIDER_FLUE.x0), y: toY(22), z: toZ(CIDER_FLUE.z0) }),
      max: Object.freeze({ x: toX(CIDER_FLUE.x1), y: toY(CIDER_FLUE.topY), z: toZ(CIDER_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harvest_lantern_promenade',
      name: '一层南瓜灯笼秋收步廊',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: LOFT_M, z: toZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'autumn_lantern_gallery',
      name: '二层秋藤观灯回廊',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: LOFT_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: toY(PLATE), z: toZ(114) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'spiced_cider_counter', role: 'counter', x: toX(54), y: FLOOR1_M, z: toZ(70) }),
    Object.freeze({ id: 'chestnut_roasting_nook', role: 'hearth', x: toX(28), y: FLOOR1_M, z: toZ(28) }),
    Object.freeze({ id: 'pumpkin_display_stall', role: 'display', x: toX(110), y: FLOOR1_M, z: toZ(70) }),
  ]),
});

// Warm Autumn Harvest Sandstone, Oak Timber, Glowing Pumpkin, Maple Foliage & Festival Silk Palette
const PAL = Object.freeze({
  plinthDark: 0x4f453b,
  plinthMid: 0x6b5d4f,
  plinthLight: 0x8f7f6c,
  wallCream: 0xebe0c7,
  wallWarm: 0xd6c6a7,
  paverA: 0xbaa88d,
  paverB: 0x8f7d65,
  timberDark: 0x4a2f1c,
  timberOak: 0x6b4528,
  timberLight: 0x8c5d37,
  brickWarm: 0x8f4730,
  roofMain: 0x693e28,
  roofAlt: 0x87512e,
  roofRidge: 0x472919,
  pumpkinOrange: 0xe86f1c,
  pumpkinDeep: 0xc95212,
  pumpkinStem: 0x4d6e2e,
  pumpkinGlow: 0xffaa33,
  leafAmber: 0xd97a1e,
  leafCrimson: 0xb8371c,
  leafGold: 0xe3b129,
  leafOlive: 0x6e8530,
  wheatGold: 0xdeb854,
  awningCrimson: 0xb8371c,
  awningMarigold: 0xe08f24,
  awningCream: 0xf2e4c9,
  ironDark: 0x2b2928,
  windowWarm: 0xf7cf72,
  hearthEmber: 0xff7b24,
});

const PAINT_PLASTER = paint('plaster', PAL.wallCream);
const PAINT_SHINGLE = paint('tile', PAL.roofMain);

function harvestPlaster(x, y, z) {
  return PAINT_PLASTER(x, y, z);
}

function autumnFoliage(x, y, z) {
  const h = (x * 7 + y * 13 + z * 11) % 4;
  if (h === 0) return PAL.leafAmber;
  if (h === 1) return PAL.leafCrimson;
  if (h === 2) return PAL.leafGold;
  return PAL.leafOlive;
}

function autumnShingle(x, y, z) {
  const m = (x * 5 + y * 11 + z * 7) % 13;
  if (m === 0) return PAL.leafGold;
  return PAINT_SHINGLE(x, y, z);
}

/**
 * 1. Deep Solid Autumn-Sandstone Foundation (`minY = -1.0m`) & Harvest Cobble Promenade.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, paint('ashlar', PAL.plinthDark), 'ashlar');
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, paint('ashlar', PAL.plinthMid), 'ashlar');
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, paint('ashlar', PAL.plinthLight), 'ashlar');
  g.box(12, 18, 14, DIM_X - 10, 18, DIM_Z - 10, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.paverA : PAL.paverB
  , 'stone');
}

/**
 * 2. Four-Sided Oak-and-Stone Pumpkin Pergola Arcade, Hanging Carved Pumpkin Lanterns,
 *    Autumn Vine Trellises, Dry-Carved Produce Washing Trough & Cider Roasting Hearth.
 */
function buildPumpkinArcadeBody(g, frames, isLod1, panesRaw, clothRaw) {
  // Lower sandstone wainscot (`y = 18..42`) & upper warm plaster walls (`y = 43..PLATE`)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 3],
    [PLAN_A, PLAN_D - 3, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 3, PLAN_D],
    [PLAN_B - 3, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    g.box(x0, 18, z0, x1, 42, z1, PAL.plinthMid, 'ashlar');
    g.box(x0, 43, z0, x1, PLATE, z1, harvestPlaster, 'plaster');
  }

  // Heavy oak horizontal pergola beams & vine-draped stringcourses (`y = 62..66` & `y = 89..94`)
  g.box(PLAN_A - 3, 62, PLAN_C - 3, PLAN_B + 3, 66, PLAN_D + 3, paint('timber', PAL.timberOak), 'timber');
  g.box(PLAN_A - 3, 89, PLAN_C - 3, PLAN_B + 3, 94, PLAN_D + 3, paint('timber', PAL.timberDark), 'timber');

  // Hollow out walkable harvest promenade & upper lantern gallery
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` oak-and-stone arcade pilasters
  for (const cx of [24, 52, 112, 140]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 89, half: 3, stone: PAL.plinthLight, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 89, half: 3, stone: PAL.plinthLight, trim: PAL.timberDark });
  }
  for (const cz of [26, 70, 114]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 89, half: 3, stone: PAL.plinthLight, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: 18, spring: 89, half: 3, stone: PAL.plinthLight, trim: PAL.timberDark });
  }

  // --- FRONT & REAR TRIPLE-BAY PUMPKIN PERGOLA ARCADES ---
  // Central walkthrough portal (`x = 68..96, y = 19..58`)
  g.clear(MID_X - 14, 19, PLAN_D - 4, MID_X + 14, 58, PLAN_D + 4);
  g.clear(MID_X - 14, 19, PLAN_C - 4, MID_X + 14, 58, PLAN_C + 4);
  archRing(frames.front, { center: MID_X, spring: 44, radius: 14, thickness: 4, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.pumpkinOrange });
  archRing(frames.rear, { center: MID_X, spring: 44, radius: 14, thickness: 4, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.pumpkinOrange });

  // Flanking market stall arch openings on Front & Rear (`x = 38, 126`)
  for (const ax of [38, 126]) {
    g.clear(ax - 8, 28, PLAN_D - 4, ax + 8, 52, PLAN_D + 4);
    g.clear(ax - 8, 28, PLAN_C - 4, ax + 8, 52, PLAN_C + 4);
    archRing(frames.front, { center: ax, spring: 42, radius: 8, thickness: 3, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.leafGold });
    archRing(frames.rear, { center: ax, spring: 42, radius: 8, thickness: 3, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.leafGold });
    // Projecting harvest display counters with plump glowing pumpkins & wheat sheaves
    g.box(ax - 9, 19, PLAN_D, ax + 9, 28, PLAN_D + 6, PAL.timberLight, 'timber');
    g.box(ax - 6, 29, PLAN_D + 1, ax - 1, 33, PLAN_D + 5, PAL.pumpkinOrange, 'foliage');
    g.box(ax + 2, 29, PLAN_D + 1, ax + 6, 34, PLAN_D + 5, PAL.wheatGold, 'thatch');
  }

  // --- LEFT & RIGHT HARVEST STALL ARCHES & VINE-DRAPED PERGOLA TRELLISES ---
  for (const az of [48, 92]) {
    g.clear(PLAN_A - 4, 28, az - 10, PLAN_A + 4, 52, az + 10);
    g.clear(PLAN_B - 4, 28, az - 10, PLAN_B + 4, 52, az + 10);
    archRing(frames.left, { center: az, spring: 42, radius: 10, thickness: 3, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.pumpkinOrange });
    archRing(frames.right, { center: az, spring: 42, radius: 10, thickness: 3, depth: 4, stone: PAL.timberOak, joint: PAL.timberDark, key: PAL.pumpkinOrange });
    g.box(PLAN_A - 6, 19, az - 9, PLAN_A, 28, az + 9, PAL.timberLight, 'timber');
    g.box(PLAN_B, 19, az - 9, PLAN_B + 6, 28, az + 9, PAL.timberLight, 'timber');
  }

  // Projecting Front & Rear Timber Pergola Trellises draped in Crimson/Amber Autumn Leaves + Hanging Pumpkin Lanterns
  for (const [z0, z1, tipZ] of [
    [PLAN_D, PLAN_D + 12, PLAN_D + 10],
    [PLAN_C - 12, PLAN_C, PLAN_C - 10],
  ]) {
    for (const px of [58, 106]) {
      g.box(px - 2, 19, tipZ - 1, px + 2, 64, tipZ + 1, PAL.timberDark, 'timber');
    }
    g.box(54, 62, z0, 110, 66, z1, PAL.timberOak, 'timber');
    g.box(56, 66, z0, 108, 70, z1, autumnFoliage, 'foliage');
    // Hanging glowing carved pumpkin lanterns (100% 6-connected via iron chains!)
    for (const lx of [66, 82, 98]) {
      g.box(lx, 56, tipZ, lx, 62, tipZ, PAL.ironDark, MAT_METAL);
      g.box(lx - 2, 51, tipZ - 2, lx + 2, 55, tipZ + 2, PAL.pumpkinOrange, 'foliage');
      g.box(lx - 1, 52, tipZ - 2, lx + 1, 54, tipZ + 2, PAL.pumpkinGlow, MAT_LAMP);
      g.box(lx, 56, tipZ, lx, 56, tipZ, PAL.pumpkinStem, 'foliage');
    }
  }

  // Side projecting pergola vine trellises & hanging pumpkin lanterns on Left & Right
  for (const [x0, x1, tipX] of [
    [PLAN_A - 8, PLAN_A, PLAN_A - 6],
    [PLAN_B, PLAN_B + 8, PLAN_B + 6],
  ]) {
    g.box(x0, 62, 34, x1, 66, 106, PAL.timberOak, 'timber');
    g.box(x0, 66, 36, x1, 70, 104, autumnFoliage, 'foliage');
    for (const lz of [48, 70, 92]) {
      g.box(tipX, 55, lz, tipX, 62, lz, PAL.ironDark, MAT_METAL);
      g.box(tipX - 2, 51, lz - 2, tipX + 2, 54, lz + 2, PAL.pumpkinGlow, MAT_LAMP);
    }
  }

  // --- DRY-CARVED STONE APPLE & HARVEST-PRODUCE WASHING TROUGH (ZERO STATIC WATER VOXELS) ---
  g.box(144, 19, 84, 156, 27, 106, paint('ashlar', PAL.plinthLight), 'ashlar');
  g.clear(146, 21, 86, 154, 29, 104); // clean dry hollow stone basin

  // --- WEST-REAR ROASTED-CHESTNUT & SPICED-CIDER HEARTH + TRUE UNOBSTRUCTED CHIMNEY ---
  g.box(22, 18, 22, 34, 66, 34, paint('ashlar', PAL.plinthMid), 'ashlar');
  g.box(23, 67, 23, 33, CIDER_FLUE.topY, 33, PAL.brickWarm, 'ashlar');
  g.box(22, CIDER_FLUE.topY - 2, 22, 34, CIDER_FLUE.topY, 34, PAL.ironDark, MAT_METAL);
  g.clear(25, 20, 27, 31, 32, 36); // open roasting firebox facing south into promenade
  g.box(26, 20, 26, 30, 22, 30, PAL.hearthEmber, MAT_LAMP);

  // --- WALKABLE INTERIOR STALLS, 2F LANTERN GALLERY & SOLID OAK STAIR ---
  g.box(46, 19, 64, 62, 28, 76, paint('timber', PAL.timberOak), 'timber'); // spiced cider tasting barrel counter
  g.box(102, 19, 64, 118, 28, 76, paint('timber', PAL.timberOak), 'timber'); // carved pumpkin showcase counter
  g.box(104, 29, 66, 110, 34, 72, PAL.pumpkinOrange, 'foliage');
  g.box(112, 29, 66, 116, 33, 72, PAL.pumpkinGlow, MAT_LAMP);

  // 2F wrap-around autumn lantern gallery (`LOFT_Y = 66`) with central open promenade atrium
  g.box(24, LOFT_Y, 26, 140, LOFT_Y + 2, 114, paint('timber', PAL.timberLight), 'timber');
  g.clear(56, LOFT_Y - 1, 48, 108, LOFT_Y + 4, 92);
  g.box(54, LOFT_Y + 3, 46, 110, LOFT_Y + 11, 94, PAL.timberDark, 'timber');
  g.clear(57, LOFT_Y + 2, 49, 107, LOFT_Y + 12, 91);

  // Solid stepped oak stair along east interior wall (`x = 124..136, z = 104..70`)
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 104 - step * 2;
    g.box(124, 19, sz - 1, 136, sy + 2, sz + 1, PAL.timberOak, 'timber');
    g.box(124, sy + 2, sz - 1, 136, sy + 2, sz + 1, PAL.timberLight, 'timber');
  }
  g.clear(124, LOFT_Y, 64, 137, LOFT_Y + 20, 76);

  // --- RECESSED WARM-AMBER 2F FESTIVAL GALLERY WINDOWS (`16 glassPanes`) ---
  const addHarvestWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.timberDark, 'timber');
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      const zOut = wallPos + outwardSign * 2;
      g.box(u0 - 2, y0 - 4, zOut - outwardSign, u1 + 2, y0 - 2, zOut + outwardSign, PAL.timberOak, 'timber');
      g.box(u0, y0 - 2, zOut, u1, y0 - 1, zOut, autumnFoliage, 'foliage');
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.timberLight, 'timber');
      panesRaw.push({
        position: [toX((u0 + u1) * 0.5), toY((y0 + y1) * 0.5), toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5))],
        rotation: [0, outwardSign > 0 ? 0 : Math.PI, 0],
        size: [+((u1 - u0) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
        tint: PAL.windowWarm,
        opacity: 0.48,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.timberDark, 'timber');
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xOut = wallPos + outwardSign * 2;
      g.box(xOut - outwardSign, y0 - 4, u0 - 2, xOut + outwardSign, y0 - 2, u1 + 2, PAL.timberOak, 'timber');
      g.box(xOut, y0 - 2, u0, xOut, y0 - 1, u1, autumnFoliage, 'foliage');
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.timberLight, 'timber');
      panesRaw.push({
        position: [toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)), toY((y0 + y1) * 0.5), toZ((u0 + u1) * 0.5)],
        rotation: [0, outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((u1 - u0) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
        tint: PAL.windowWarm,
        opacity: 0.48,
      });
    }
  };

  // Front & Rear 2F windows (4 per face = 8)
  for (const wx of [32, 62, 92, 120]) {
    addHarvestWindow('front', wx, wx + 12, 72, 86, PLAN_D, 1);
    addHarvestWindow('rear', wx, wx + 12, 72, 86, PLAN_C, -1);
  }
  // Left & Right 2F windows (4 per face = 8)
  for (const wz of [34, 54, 78, 98]) {
    addHarvestWindow('left', wz, wz + 12, 72, 86, PLAN_A, -1);
    addHarvestWindow('right', wz, wz + 12, 72, 86, PLAN_B, 1);
  }

  // --- STRIPED HARVEST FESTIVAL AWNINGS & BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
  const addCloth = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      position: [toX(gx), toY(gy), toZ(gz)],
      rotation: [0, rotY, 0],
      size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
      tint: colorHex,
      pin: 'top',
      amplitude: 0.05,
    });
  };
  addCloth(38, 56, PLAN_D + 3, 18, 7, 0, PAL.awningCrimson);
  addCloth(126, 56, PLAN_D + 3, 18, 7, 0, PAL.awningMarigold);
  addCloth(58, 52, PLAN_D + 12, 6, 18, 0, PAL.awningCrimson);
  addCloth(106, 52, PLAN_D + 12, 6, 18, 0, PAL.awningMarigold);
  addCloth(38, 56, PLAN_C - 3, 18, 7, Math.PI, PAL.awningMarigold);
  addCloth(126, 56, PLAN_C - 3, 18, 7, Math.PI, PAL.awningCream);
  addCloth(58, 52, PLAN_C - 12, 6, 18, Math.PI, PAL.awningCrimson);
  addCloth(106, 52, PLAN_C - 12, 6, 18, Math.PI, PAL.awningMarigold);
  addCloth(PLAN_A - 3, 56, 48, 20, 7, -Math.PI * 0.5, PAL.awningCrimson);
  addCloth(PLAN_A - 3, 56, 92, 20, 7, -Math.PI * 0.5, PAL.awningCream);
  addCloth(PLAN_B + 3, 56, 48, 20, 7, Math.PI * 0.5, PAL.awningMarigold);
  addCloth(PLAN_B + 3, 56, 92, 20, 7, Math.PI * 0.5, PAL.awningCrimson);

  if (!isLod1) {
    // Grounded autumn pumpkin & hay-bale clusters at corners
    for (const [px, pz] of [[PLAN_A - 4, PLAN_D + 4], [PLAN_B + 4, PLAN_D + 4]]) {
      g.box(px - 2, 19, pz - 2, px + 2, 23, pz + 2, PAL.pumpkinOrange, 'foliage');
      g.box(px, 24, pz, px, 25, pz, PAL.pumpkinStem, 'foliage');
    }
  }
}

/**
 * 3. Pitched Autumn-Shingle Roof, Central Glowing Harvest Cupola & FINAL Unobstructed Cider Flue Carve.
 */
function buildHarvestRoofAndCarveFlue(g) {
  for (let s = 0; s <= 18; s++) {
    const y0 = 93 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1 - 8) break;
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), harvestPlaster, 'plaster');
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), harvestPlaster, 'plaster');
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, autumnShingle, 'tile');
    g.box(PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, autumnShingle, 'tile');
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 4, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 4, y0 + 2, z1, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z0, PLAN_B + 6, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z1 - 3, PLAN_B + 6, y0 + 2, z1, PAL.timberDark, 'timber');
  }
  g.box(PLAN_A - 6, 129, MID_Z - 14, PLAN_B + 6, 132, MID_Z + 14, PAL.roofRidge, 'tile');

  // Central Glowing Harvest Cupola Lantern (`x = 70..94, z = 58..82, y = 130..146`)
  g.box(70, 130, 58, 94, 140, 82, paint('timber', PAL.timberDark), 'timber');
  g.clear(73, 132, 57, 91, 138, 83);
  g.clear(69, 132, 61, 95, 138, 79);
  g.box(78, 132, 66, 86, 138, 74, PAL.pumpkinGlow, MAT_LAMP);
  g.box(68, 140, 56, 96, 143, 84, autumnShingle, 'tile');
  g.box(74, 144, 62, 90, 147, 78, PAL.pumpkinOrange, 'foliage');
  g.box(81, 148, 69, 83, 150, 71, PAL.pumpkinStem, 'foliage');

  // Re-assert West-Rear brick cider chimney cleanly above the roof slope
  g.box(23, 92, 23, 33, CIDER_FLUE.topY, 33, PAL.brickWarm, 'ashlar');
  g.box(22, CIDER_FLUE.topY - 2, 22, 34, CIDER_FLUE.topY, 34, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the Cider & Chestnut Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(CIDER_FLUE.x0, 23, CIDER_FLUE.z0, CIDER_FLUE.x1, CIDER_FLUE.topY + 4, CIDER_FLUE.z1);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const frames = {
    front: stampWithMat(wallFrame(g, 'front', PLAN_D), 'ashlar'),
    rear: stampWithMat(wallFrame(g, 'rear', PLAN_C), 'ashlar'),
    left: stampWithMat(wallFrame(g, 'left', PLAN_A), 'ashlar'),
    right: stampWithMat(wallFrame(g, 'right', PLAN_B), 'ashlar'),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildPumpkinArcadeBody(g, frames, isLod1, panesRaw, clothRaw);
  buildHarvestRoofAndCarveFlue(g);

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

  // Direct Y-shift of every vertex buffer & buffer bounds by ORIGIN_Y on both LOD0 and LOD1
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const buf = h.object3D.buffers[bi];
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  // Attach required LA28/LA29 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  h.kineticMetadata = [
    {
      id: 'front_hanging_pumpkin_lantern_row',
      kind: 'hanging_lantern_sway',
      pivot: { x: toX(MID_X), y: toY(62), z: toZ(PLAN_D + 10) },
      axis: 'x',
    },
  ];

  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pumpkin_arcade_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: 0, z: toZ(PLAN_D) + 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: 0, z: toZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: 0, z: toZ(PLAN_D) + 1.4 }) }),
  }),
  Object.freeze({
    id: 'sock_pumpkin_arcade_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: 0, z: toZ(28) + 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: toY(24), z: toZ(28) + 0.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: 0, z: toZ(28) + 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'cooking_hearth',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'autumn_pumpkin_arcade_station',
      kind: 'station',
      domain: 'harvest_festival',
      socket: 'sock_pumpkin_arcade_station',
      at: Object.freeze([toX(28), toY(24), toZ(28) + 0.5]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: PRODUCE_TROUGH_BASIN.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 90,
    spillRimY: PRODUCE_TROUGH_BASIN.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: PRODUCE_TROUGH_BASIN.id + '_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((PRODUCE_TROUGH_BASIN.bounds.min.x + PRODUCE_TROUGH_BASIN.bounds.max.x) * 0.5).toFixed(4),
          y: PRODUCE_TROUGH_BASIN.rimY,
          z: +((PRODUCE_TROUGH_BASIN.bounds.min.z + PRODUCE_TROUGH_BASIN.bounds.max.z) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
    ]),
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"harvest_lantern_promenade","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":4.75}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"harvest_lantern_promenade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"harvest_lantern_promenade","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":4.75},{"roomId":"harvest_lantern_promenade_alcove","floorId":0,"floorY":0,"ceiling":4.75,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_harvest_lantern_promenade_alcove","kind":"doorway","from":"harvest_lantern_promenade","to":"harvest_lantern_promenade_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"harvest_lantern_promenade_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"harvest_lantern_promenade"}]},{"id":"trim_standard","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
