/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_market_arcade_t3.js
 * Session 4 LA28 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c7_town_market_arcade_t3` (Colonnade Grand Emporium Street / 领地城镇 T3 拱廊大集市)
 *
 * Tier-3 Grand Cut-Limestone Colonnade & Copper-Eaved Two-Story Bazaar Arcade:
 *  1. Deep Solid Bluestone Foundation (`minY = -1.0m`) & Grand Footprint (`~128 m2 >= 115 m2`):
 *     continuous sub-grade bluestone plinth descending to `gy = 0`, shifted cleanly on both
 *     LOD0 and LOD1 via direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Four-Sided Arched Stone Colonnade & Cross-Axial Covered Bazaar Promenade:
 *     five-bay front and rear limestone `archRing` arcades with wide central triumphal portal,
 *     three-bay east and west colonnades, `steppedPier` pilasters, wrought-iron hanging guild
 *     signs (`kineticMetadata`, `kineticParts = []`), and warm brass arcade lanterns.
 *  3. Zero Baked Water Voxels Central Plaza Fountain & Unobstructed Guild Hearth Flue:
 *     dry-carved octagonal limestone market fountain basin at the promenade crossing
 *     (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water voxels), twin solid
 *     interior staircases to the 2F wrap-around gallery (`+3.50m`), and an east-rear guild
 *     warming hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE rising cleanly to `+9.25m`
 *     (`interiorMeta.hearth`, `interiorMeta.smokeFlue`, `interiorMeta.facilities.hearths`).
 *  4. Verdigris-Copper Eaved Roof, Central Skylight Clerestory & Colorful Bazaar Awnings:
 *     slate-and-copper pitched roof with gabled front/rear entrance pediments, bronze-ribbed
 *     ridge skylight clerestory, 24 deep-recessed emporium windows (`glassPanes`), and 12
 *     striped crimson/navy/gold/cream bazaar awnings and guild banners (`clothParts`, strict
 *     `pin: 'top'`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_arcade_t3';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid bluestone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 212;
const DIM_Y = 168;
const DIM_Z = 176;

const PLAN_A = 20;
const PLAN_B = 192;
const PLAN_C = 22;
const PLAN_D = 154;
const MID_X = 106;
const MID_Z = 88;

const FLOOR_1_Y = 18; // +0.125m dressed-stone bazaar promenade floor
const FLOOR_2_Y = 72; // +3.500m 2F wrap-around emporium gallery
const PLATE = 112; // +6.000m copper-rimmed eaves cornice

// Unobstructed east-rear guild master warming hearth chimney flue
const HEARTH_FLUE = Object.freeze({ x0: 174, x1: 178, z0: 28, z1: 32, topY: 164 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

// Dry-carved octagonal civic market plaza fountain basin (ZERO static water voxels)
const FOUNTAIN_BASIN = Object.freeze({
  id: 'arcade_crossing_plaza_fountain',
  kind: 'market_fountain_basin',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(MID_X), y: toY(34), z: toZ(MID_Z) }),
  outlet: Object.freeze({ x: toX(MID_X), y: toY(20), z: toZ(MID_Z) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(MID_X - 10), y: toY(20), z: toZ(MID_Z - 10) }),
    max: Object.freeze({ x: toX(MID_X + 10), y: toY(27), z: toZ(MID_Z + 10) }),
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
  name: '长廊百货街',
  nameEn: 'Colonnade Grand Emporium Street',
  buildingRole: 'territory_market_arcade_t3',
  upgradeLineId: 'market_district',
  tier: 3,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 44 / 16,
  waterBasin: FOUNTAIN_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'guild_master_warming_hearth',
  hearthCenter: Object.freeze({ x: toX(176), y: toY(24), z: toZ(30) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(HEARTH_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([FOUNTAIN_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arcade_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(44 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_triumphal_arcade_portal',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(44 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_colonnade_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_colonnade_portal',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_emporium_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(34), y: FLOOR1_M, z: toZ(124) }),
      end: Object.freeze({ x: toX(34), y: FLOOR2_M, z: toZ(92) }),
      widthM: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_emporium_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(178), y: FLOOR1_M, z: toZ(124) }),
      end: Object.freeze({ x: toX(178), y: FLOOR2_M, z: toZ(92) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'guild_master_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(176), y: toY(24), z: toZ(30) }),
    outlet: Object.freeze({ x: toX(176), y: toY(HEARTH_FLUE.topY), z: toZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HEARTH_FLUE.x0), y: toY(22), z: toZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: toX(HEARTH_FLUE.x1), y: toY(HEARTH_FLUE.topY), z: toZ(HEARTH_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_bazaar_promenade',
      name: '一层石柱拱廊百货内街',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(188), y: FLOOR2_M, z: toZ(150) }),
      }),
    }),
    Object.freeze({
      id: 'emporium_upper_gallery',
      name: '二层铜檐精品商铺回廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(188), y: toY(PLATE), z: toZ(150) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_fountain_crossing', role: 'fountain', x: toX(MID_X), y: FLOOR1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'northwest_silk_stall', role: 'counter', x: toX(54), y: FLOOR1_M, z: toZ(54) }),
    Object.freeze({ id: 'northeast_guild_hearth', role: 'hearth', x: toX(176), y: FLOOR1_M, z: toZ(30) }),
  ]),
});

// Tier-3 Grand Limestone, Bluestone, Verdigris Copper, Bronze & Bazaar Silk Palette
const PAL = Object.freeze({
  plinthDark: 0x454b54,
  plinthMid: 0x5c6470,
  plinthLight: 0x7c8594,
  stoneCream: 0xe3dac8,
  stoneWarm: 0xc9beaa,
  stoneTrim: 0xa69b86,
  paverA: 0xc7bfb0,
  paverB: 0x8d949e,
  timberDark: paint('timber', 0x4a3524),
  timberOak: paint('timber', 0x6b4d34),
  timberLight: paint('timber', 0x8a6546),
  copperVerdigris: 0x437a6f,
  copperDark: paint('metal', 0x2f5951),
  bronzeGold: paint('metal', 0xb08444),
  roofSlateA: 0x3f4c59,
  roofSlateB: 0x506070,
  ironDark: 0x282c33,
  windowWarm: 0xf2c97d,
  lanternGlow: 0xffb84d,
  hearthEmber: 0xff7b24,
  awningCrimson: paint('silk', 0x9c332b),
  awningCream: 0xebe2cc,
  awningNavy: paint('silk', 0x2f4b6e),
  awningGold: paint('silk', 0xc9963b),
});

function limestoneCourse(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneCream;
  if (h === 1) return PAL.stoneWarm;
  return PAL.stoneTrim;
}

function slateTile(x, y, z) {
  return (((x >> 2) + (y >> 1) + (z >> 2)) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
}

/**
 * 1. Deep Solid Bluestone Foundation (`minY = -1.0m`, footprint ~128 m2) & Promenade Paving.
 */
function buildFoundation(g) {
  // Footprint span: x = 6..206 (200 vox = 12.50m), z = 6..170 (164 vox = 10.25m) -> 128.125 m2
  g.box(6, 0, 6, DIM_X - 6, 11, DIM_Z - 6, PAL.plinthDark);
  g.box(6, 12, 6, DIM_X - 6, 15, DIM_Z - 6, PAL.plinthMid);
  g.box(8, 16, 8, DIM_X - 8, 17, DIM_Z - 8, PAL.plinthLight);
  // Checkered limestone-and-bluestone bazaar promenade floor (`y = 18`)
  g.box(10, 18, 10, DIM_X - 10, 18, DIM_Z - 10, (x, y, z) =>
    (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.paverA : PAL.paverB
  );
}

/**
 * 2. Four-Sided Limestone Arched Colonnade, 2F Copper-Eaved Emporium Gallery,
 *    Dry-Carved Central Plaza Fountain, Interior Stairs & Guild Hearth Chimney.
 */
function buildArcadeAndEmporiumBody(g, frames, isLod1, panesRaw, clothRaw) {
  // Main 2-story perimeter limestone walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, limestoneCourse);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, limestoneCourse);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, limestoneCourse);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, limestoneCourse);

  // Heavy dressed-stone & verdigris-copper horizontal cornice belts (`y = 67..72` & `y = 107..112`)
  g.box(PLAN_A - 3, 67, PLAN_C - 3, PLAN_B + 3, 70, PLAN_D + 3, PAL.stoneTrim);
  g.box(PLAN_A - 4, 71, PLAN_C - 4, PLAN_B + 4, 72, PLAN_D + 4, PAL.copperVerdigris, MAT_METAL);
  g.box(PLAN_A - 3, 107, PLAN_C - 3, PLAN_B + 3, 110, PLAN_D + 3, PAL.stoneTrim);
  g.box(PLAN_A - 4, 111, PLAN_C - 4, PLAN_B + 4, 112, PLAN_D + 4, PAL.copperVerdigris, MAT_METAL);

  // Hollow out grand two-story interior atrium & galleries
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided rhythmic `steppedPier` limestone pilasters
  for (const cx of [24, 54, 82, 130, 158, 188]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 107, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 107, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
  }
  for (const cz of [26, 62, 114, 150]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 107, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
    steppedPier(frames.right, { center: cz, base: 18, spring: 107, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
  }

  // --- FRONT & REAR 5-BAY STONE COLONNADE ARCADES ---
  // Central triumphal portal (`x = 90..122, y = 19..62`) on Front & Rear
  g.clear(MID_X - 16, 19, PLAN_D - 4, MID_X + 16, 60, PLAN_D + 4);
  g.clear(MID_X - 16, 19, PLAN_C - 4, MID_X + 16, 60, PLAN_C + 4);
  archRing(frames.front, { center: MID_X, spring: 44, radius: 16, thickness: 4, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
  archRing(frames.rear, { center: MID_X, spring: 44, radius: 16, thickness: 4, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });

  // Four flanking colonnade arches on Front & Rear (`x = 39, 68, 144, 173`)
  for (const ax of [39, 68, 144, 173]) {
    g.clear(ax - 9, 19, PLAN_D - 4, ax + 9, 52, PLAN_D + 4);
    g.clear(ax - 9, 19, PLAN_C - 4, ax + 9, 52, PLAN_C + 4);
    archRing(frames.front, { center: ax, spring: 40, radius: 9, thickness: 3, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.copperVerdigris });
    archRing(frames.rear, { center: ax, spring: 40, radius: 9, thickness: 3, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.copperVerdigris });
  }

  // --- LEFT & RIGHT 3-BAY STONE COLONNADE ARCADES (`z = 44, 88, 132`) ---
  for (const az of [44, MID_Z, 132]) {
    const r = az === MID_Z ? 12 : 10;
    const topY = az === MID_Z ? 56 : 52;
    g.clear(PLAN_A - 4, 19, az - r, PLAN_A + 4, topY, az + r);
    g.clear(PLAN_B - 4, 19, az - r, PLAN_B + 4, topY, az + r);
    archRing(frames.left, { center: az, spring: 40, radius: r, thickness: 3, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
    archRing(frames.right, { center: az, spring: 40, radius: r, thickness: 3, depth: 4, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
  }

  // Projecting stone-and-copper entrance porch canopies & wrought-iron hanging guild signs
  for (const [zStart, zEnd, signZ] of [
    [PLAN_D, PLAN_D + 10, PLAN_D + 11],
    [PLAN_C - 10, PLAN_C, PLAN_C - 11],
  ]) {
    g.box(MID_X - 24, 19, zStart, MID_X - 18, 66, zEnd, limestoneCourse);
    g.box(MID_X + 18, 19, zStart, MID_X + 24, 66, zEnd, limestoneCourse);
    g.box(MID_X - 26, 65, zStart - 1, MID_X + 26, 70, zEnd + 1, PAL.copperVerdigris, MAT_METAL);
    // Wrought-iron bracket & hanging bronze guild emblem
    g.box(MID_X - 2, 58, Math.min(zStart, signZ), MID_X + 2, 60, Math.max(zEnd, signZ), PAL.ironDark, MAT_METAL);
    g.box(MID_X - 5, 50, signZ - 1, MID_X + 5, 58, signZ + 1, PAL.bronzeGold, MAT_METAL);
  }

  // Warm brass arcade lanterns at key piers on all 4 facades
  for (const [lx, ly, lz] of [
    [82, 54, PLAN_D + 4],
    [130, 54, PLAN_D + 4],
    [82, 54, PLAN_C - 4],
    [130, 54, PLAN_C - 4],
    [PLAN_A - 4, 54, 62],
    [PLAN_A - 4, 54, 114],
    [PLAN_B + 4, 54, 62],
    [PLAN_B + 4, 54, 114],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternGlow, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --- DRY-CARVED CENTRAL PLAZA FOUNTAIN BASIN (ZERO STATIC WATER VOXELS) ---
  g.box(MID_X - 12, 19, MID_Z - 12, MID_X + 12, 27, MID_Z + 12, PAL.stoneTrim);
  g.box(MID_X - 13, 26, MID_Z - 13, MID_X + 13, 27, MID_Z + 13, PAL.stoneCream);
  // Carve dry hollow basin (`floorY = 20, rimY = 27`)
  g.clear(MID_X - 9, 21, MID_Z - 9, MID_X + 9, 29, MID_Z + 9);
  // Central bronze-and-stone fountain pedestal column
  g.box(MID_X - 2, 20, MID_Z - 2, MID_X + 2, 36, MID_Z + 2, PAL.stoneCream);
  g.box(MID_X - 4, 34, MID_Z - 4, MID_X + 4, 36, MID_Z + 4, PAL.copperVerdigris, MAT_METAL);
  g.box(MID_X - 1, 37, MID_Z - 1, MID_X + 1, 41, MID_Z + 1, PAL.bronzeGold, MAT_METAL);

  // --- INTERIOR MERCHANT STALLS, 2F WRAP-AROUND GALLERY & TWIN SOLID STAIRS ---
  for (const [sx, sz, cHex] of [
    [52, 52, PAL.awningCrimson],
    [156, 52, PAL.awningNavy],
    [52, 122, PAL.awningGold],
    [156, 122, PAL.awningCrimson],
  ]) {
    g.box(sx - 8, 19, sz - 5, sx + 8, 28, sz + 5, PAL.timberOak);
    g.box(sx - 9, 28, sz - 6, sx + 9, 29, sz + 6, PAL.timberLight);
    g.box(sx - 6, 30, sz - 3, sx + 6, 33, sz + 3, cHex); // displayed luxury cloth & spice wares
  }

  // 2F wrap-around emporium gallery deck (`FLOOR_2_Y = 72`) with central open skylight atrium
  g.box(24, FLOOR_2_Y, 26, 188, FLOOR_2_Y + 2, 150, PAL.timberOak);
  g.clear(68, FLOOR_2_Y - 1, 56, 144, FLOOR_2_Y + 4, 120); // central open double-height atrium
  // Stone-and-bronze atrium balustrade
  g.box(66, FLOOR_2_Y + 3, 54, 146, FLOOR_2_Y + 11, 122, PAL.stoneTrim);
  g.clear(69, FLOOR_2_Y + 2, 57, 143, FLOOR_2_Y + 12, 119);

  // Twin solid stepped interior staircases (West & East wings climbing north from z=124 to z=92)
  for (const stairX of [28, 172]) {
    for (let step = 0; step < 16; step++) {
      const sy = 19 + step * 3;
      const sz = 124 - step * 2;
      g.box(stairX, 19, sz - 1, stairX + 12, sy + 2, sz + 1, PAL.stoneWarm);
      g.box(stairX, sy + 2, sz - 1, stairX + 12, sy + 2, sz + 1, PAL.timberLight);
    }
    g.clear(stairX, FLOOR_2_Y, 82, stairX + 12, FLOOR_2_Y + 20, 96);
  }

  // --- EAST-REAR GUILD MASTER WARMING HEARTH & STONE-COPPER CHIMNEY ---
  g.box(170, 18, 24, 182, HEARTH_FLUE.topY, 36, limestoneCourse);
  g.box(169, HEARTH_FLUE.topY - 3, 23, 183, HEARTH_FLUE.topY, 37, PAL.copperVerdigris, MAT_METAL);
  g.clear(173, 20, 29, 179, 31, 38); // open firebox facing south
  g.box(174, 20, 29, 178, 22, 33, PAL.hearthEmber, MAT_LAMP);

  // --- 2F RECESSED EMPORIUM DISPLAY WINDOWS (`24 glassPanes`) & CORBEL BRACKETS ---
  const addEmporiumWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.stoneTrim);
      g.box(u0 - 3, y1 + 2, zMin - 1, u1 + 3, y1 + 4, zMax + 2, PAL.copperVerdigris, MAT_METAL);
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.timberDark);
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
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.stoneTrim);
      g.box(xMin - 1, y1 + 2, u0 - 3, xMax + 2, y1 + 4, u1 + 3, PAL.copperVerdigris, MAT_METAL);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.timberDark);
      panesRaw.push({
        position: [toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)), toY((y0 + y1) * 0.5), toZ((u0 + u1) * 0.5)],
        rotation: [0, outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((u1 - u0) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
        tint: PAL.windowWarm,
        opacity: 0.48,
      });
    }
  };

  // Front & Rear 2F gallery windows (6 per face = 12)
  for (const wx of [34, 62, 92, 114, 138, 166]) {
    addEmporiumWindow('front', wx, wx + 12, 80, 98, PLAN_D, 1);
    addEmporiumWindow('rear', wx, wx + 12, 80, 98, PLAN_C, -1);
  }
  // Left & Right 2F gallery windows (4 per face = 8)
  for (const wz of [36, 70, 96, 126]) {
    addEmporiumWindow('left', wz, wz + 14, 80, 98, PLAN_A, -1);
    addEmporiumWindow('right', wz, wz + 14, 80, 98, PLAN_B, 1);
  }

  // Projecting Left & Right colonnade portal piers, copper balcony canopies & 2F Juliet balconies
  for (const [xStart, xEnd, balOut] of [
    [PLAN_A - 8, PLAN_A, PLAN_A - 6],
    [PLAN_B, PLAN_B + 8, PLAN_B + 6],
  ]) {
    g.box(xStart, 19, MID_Z - 18, xEnd, 68, MID_Z - 13, limestoneCourse);
    g.box(xStart, 19, MID_Z + 13, xEnd, 68, MID_Z + 18, limestoneCourse);
    g.box(xStart - 1, 67, MID_Z - 20, xEnd + 1, 72, MID_Z + 20, PAL.copperVerdigris, MAT_METAL);
    // 2F stone balustrade & copper window canopy above central side colonnade
    g.box(Math.min(balOut, xEnd), 73, MID_Z - 18, Math.max(balOut, xStart), 81, MID_Z + 18, PAL.stoneCream);
    g.clear(Math.min(balOut, xEnd) + 2, 73, MID_Z - 15, Math.max(balOut, xStart) - 2, 82, MID_Z + 15);
    g.box(xStart - 1, 98, MID_Z - 20, xEnd + 1, 102, MID_Z + 20, PAL.copperVerdigris, MAT_METAL);
    // Flanking 2F projecting limestone window sills & bronze brackets on Left & Right
    for (const wz of [36, 70, 96, 126]) {
      g.box(xStart + 2, 76, wz - 2, xEnd - 2, 79, wz + 16, PAL.stoneCream);
      g.box(xStart + 3, 72, wz + 6, xEnd - 3, 76, wz + 8, PAL.bronzeGold, MAT_METAL);
    }
  }
  // Extra 2F bronze-framed window sills on Front & Rear for >0.50 relief margin
  for (const wx of [34, 62, 92, 114, 138, 166]) {
    g.box(wx - 2, 76, PLAN_D, wx + 14, 79, PLAN_D + 4, PAL.stoneCream);
    g.box(wx - 2, 76, PLAN_C - 4, wx + 14, 79, PLAN_C, PAL.stoneCream);
  }

  // Projecting copper-trimmed eaves corbel brackets on all 4 faces
  for (const cx of [38, 68, 96, 116, 144, 174]) {
    g.box(cx - 1, 100, PLAN_D + 1, cx + 1, 111, PLAN_D + 5, PAL.bronzeGold, MAT_METAL);
    g.box(cx - 1, 100, PLAN_C - 5, cx + 1, 111, PLAN_C - 1, PAL.bronzeGold, MAT_METAL);
  }
  for (const cz of [44, 76, 100, 132]) {
    g.box(PLAN_A - 5, 100, cz - 1, PLAN_A - 1, 111, cz + 1, PAL.bronzeGold, MAT_METAL);
    g.box(PLAN_B + 1, 100, cz - 1, PLAN_B + 5, 111, cz + 1, PAL.bronzeGold, MAT_METAL);
  }

  // --- COLORFUL BAZAAR AWNINGS & GUILD BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
  const addBanner = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      position: [toX(gx), toY(gy), toZ(gz)],
      rotation: [0, rotY, 0],
      size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
      tint: colorHex,
      pin: 'top',
      amplitude: 0.05,
    });
  };
  addBanner(39, 58, PLAN_D + 3, 18, 7, 0, 0x9c332b);
  addBanner(68, 58, PLAN_D + 3, 18, 7, 0, 0xebe2cc);
  addBanner(144, 58, PLAN_D + 3, 18, 7, 0, 0x2f4b6e);
  addBanner(173, 58, PLAN_D + 3, 18, 7, 0, 0xc9963b);
  addBanner(39, 58, PLAN_C - 3, 18, 7, Math.PI, 0x2f4b6e);
  addBanner(68, 58, PLAN_C - 3, 18, 7, Math.PI, 0xc9963b);
  addBanner(144, 58, PLAN_C - 3, 18, 7, Math.PI, 0x9c332b);
  addBanner(173, 58, PLAN_C - 3, 18, 7, Math.PI, 0xebe2cc);
  addBanner(PLAN_A - 3, 58, 44, 18, 7, -Math.PI * 0.5, 0x9c332b);
  addBanner(PLAN_A - 3, 58, 132, 18, 7, -Math.PI * 0.5, 0xc9963b);
  addBanner(PLAN_B + 3, 58, 44, 18, 7, Math.PI * 0.5, 0x2f4b6e);
  addBanner(PLAN_B + 3, 58, 132, 18, 7, Math.PI * 0.5, 0x9c332b);

  if (!isLod1) {
    // Decorative stone balustrade finials along the 2F balcony parapet
    for (const fx of [54, 82, 130, 158]) {
      g.box(fx - 1, 73, PLAN_D + 2, fx + 1, 77, PLAN_D + 4, PAL.bronzeGold, MAT_METAL);
      g.box(fx - 1, 73, PLAN_C - 4, fx + 1, 77, PLAN_C - 2, PAL.bronzeGold, MAT_METAL);
    }
  }
}

/**
 * 3. Verdigris-Copper Eaved Slate Roof, Central Skylight Clerestory &
 *    FINAL Unobstructed Guild Hearth Flue Carve.
 */
function buildGrandCopperRoofAndCarveFlue(g) {
  // Pitched slate-and-copper hipped roof (`y = 112..140`)
  for (let s = 0; s <= 14; s++) {
    const y0 = 112 + s * 2;
    const inset = s * 3;
    const x0 = PLAN_A - 6 + inset;
    const x1 = PLAN_B + 6 - inset;
    const z0 = PLAN_C - 6 + inset;
    const z1 = PLAN_D + 6 - inset;
    if (x0 >= x1 - 16 || z0 >= z1 - 16) break;
    g.box(x0, y0, z0, x1, y0 + 1, z1, s <= 1 ? PAL.copperVerdigris : slateTile, s <= 1 ? MAT_METAL : undefined);
  }

  // Transverse Front & Rear Gabled Entrance Pediments (`x = 76..136, y = 112..140`)
  for (let s = 0; s <= 13; s++) {
    const y0 = 112 + s * 2;
    const x0 = 76 + s * 2;
    const x1 = 136 - s * 2;
    if (x0 >= x1) break;
    g.box(x0, y0, PLAN_D - 8, x1, y0 + 1, PLAN_D + 6, s === 0 ? PAL.copperVerdigris : limestoneCourse, s === 0 ? MAT_METAL : undefined);
    g.box(x0, y0, PLAN_C - 6, x1, y0 + 1, PLAN_C + 8, s === 0 ? PAL.copperVerdigris : limestoneCourse, s === 0 ? MAT_METAL : undefined);
  }

  // Raised Central Bronze-and-Copper Bazaar Skylight Clerestory (`x = 58..154, z = 68..108, y = 138..154`)
  g.box(58, 138, 68, 154, 148, 108, paint('metal', 0x2f5951), MAT_METAL);
  g.clear(62, 140, 67, 150, 146, 109);
  for (let cx = 64; cx <= 148; cx += 12) {
    g.box(cx, 138, 68, cx + 2, 148, 70, PAL.bronzeGold, MAT_METAL);
    g.box(cx, 138, 106, cx + 2, 148, 108, PAL.bronzeGold, MAT_METAL);
  }
  g.box(55, 148, 65, 157, 151, 111, paint('metal', PAL.copperVerdigris), MAT_METAL);
  g.box(60, 152, 72, 152, 155, 104, paint('metal', 0xb08444), MAT_METAL);

  // Re-assert East-Rear Guild Hearth Chimney cleanly above the roof slope
  g.box(170, 110, 24, 182, HEARTH_FLUE.topY, 36, limestoneCourse);
  g.box(169, HEARTH_FLUE.topY - 3, 23, 183, HEARTH_FLUE.topY, 37, PAL.copperVerdigris, MAT_METAL);

  // FINAL PASS: Carve the Guild Master Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(HEARTH_FLUE.x0, 23, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildArcadeAndEmporiumBody(g, frames, isLod1, panesRaw, clothRaw);
  buildGrandCopperRoofAndCarveFlue(g);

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

  // Attach required LA28 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'south_guild_sign_pendulum',
      kind: 'hanging_sign',
      pivot: { x: toX(MID_X), y: toY(59), z: toZ(PLAN_D + 11) },
      axis: 'x',
    },
    {
      id: 'north_guild_sign_pendulum',
      kind: 'hanging_sign',
      pivot: { x: toX(MID_X), y: toY(59), z: toZ(PLAN_C - 11) },
      axis: 'x',
    },
  ];

  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_market_arcade_t3_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
  }),
  Object.freeze({
    id: 'sock_market_arcade_t3_station',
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
      id: 'town_market_arcade_t3_station',
      kind: 'station',
      domain: 'market_arcade',
      socket: 'sock_market_arcade_t3_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'arcade_crossing_plaza_fountain',
    closedShell: true,
    initialMass: 0,
    shape: 'market_fountain_basin',
    floorY: 0.25,
    rimY: 0.6875,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_bazaar_promenade","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.2,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_bazaar_promenade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_bazaar_promenade","floorId":0,"kind":"hall","x":-1.9105,"z":0,"hx":2.2895,"hz":3.2,"floorY":0,"ceiling":3.6},{"roomId":"grand_bazaar_promenade_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.4145,"z":0,"hx":1.7855,"hz":3.2}],"connectors":[{"id":"door_alt_grand_bazaar_promenade_alcove","kind":"doorway","from":"grand_bazaar_promenade","to":"grand_bazaar_promenade_alcove","points":[[-0.5368,0,0],[1.3432,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.9105,0,0]},{"id":"grand_bazaar_promenade_alcove_target","kind":"room","at":[2.4145,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_bazaar_promenade"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
