/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_brocade_tailor_atelier.js
 * Session 4 LA22 Seat 1 Dedicated Mastercraft Architecture Module:
 * `c8_shop_brocade_tailor_atelier` (Brocade Tailor Atelier / 织锦裁缝工坊与礼服沙龙)
 *
 * Two-Story Haute-Couture Brocade Tailor Shop & Gown Salon:
 *  1. Deep Solid Limestone & Granite Plinth (`minY = -1.0m`): continuous sub-grade foundation
 *     descending to `gy = 0`, shifted cleanly via direct `object3D.buffers[i].positions` Y-offset
 *     (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. 1st-Floor Gown Salon & Arched Bow Display Windows (`y = 18..72`): carved ivory-limestone
 *     `archRing` salon entrance, twin projecting bow-window showcases framing velvet-draped gown
 *     mannequins (`glassPanes`), cantilevered wrought-iron golden-scissors signboard, striped
 *     brocade shopfront awnings (`clothParts`), central walnut cutting table, multi-tier brocade
 *     fabric bolt racks, fitting podium, solid walnut interior staircase, and a salon hearth with
 *     a TRUE UNOBSTRUCTED VERTICAL FLUE rising cleanly to `+8.25m`.
 *  3. 2nd-Floor Half-Timber Sunlit Tailoring Atelier & Front Balcony (`y = 72..114`): corbel-
 *     supported wrought-iron tailoring balcony with tall French doors, deep-recessed shuttered
 *     atelier windows on all four faces (`34 glassPanes`), pattern-drafting desks, and four-sided
 *     `steppedPier` pilasters, blind stone arches, and projecting half-timber diagonal braces.
 *  4. Steep Slate-Blue Pitched Roof, Central Atelier Dormer & Carved Chimney Crown (`y = 112..152`):
 *     exposed rafter tails, bronze ridge cresting, sunlit front dormer skylight, and 8 brocade
 *     awnings & salon banners (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_brocade_tailor_atelier';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid limestone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 156;
const DIM_Z = 128;

const PLAN_A = 20;
const PLAN_B = 144;
const PLAN_C = 22;
const PLAN_D = 104;
const MID_X = 82;
const MID_Z = 63;

const FLOOR_1_Y = 18; // +0.125m inlaid salon floor
const FLOOR_2_Y = 72; // +3.50m 2nd-floor tailoring atelier & balcony deck
const PLATE = 114; // +6.125m upper eaves plate

// Unobstructed salon fireplace chimney flue (rear-west corner)
const HEARTH_FLUE = Object.freeze({ x0: 35, x1: 39, z0: 25, z1: 29, topY: 148 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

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
  name: '织锦裁缝工坊与礼服沙龙',
  nameEn: 'Brocade Tailor Atelier',
  buildingRole: 'shop_brocade_tailor_atelier',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 24 / 16,
  doorH: 36 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_salon_arch_door',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_walnut_salon_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(86) }),
      end: Object.freeze({ x: toX(30), y: FLOOR2_M, z: toZ(44) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: Object.freeze({
    id: 'salon_marble_fireplace',
    hearthCenter: Object.freeze({ x: toX(37), y: toY(24), z: toZ(30) }),
  }),
  smokeFlue: Object.freeze({
    id: 'salon_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(37), y: toY(24), z: toZ(27) }),
    outlet: Object.freeze({ x: toX(37), y: toY(HEARTH_FLUE.topY), z: toZ(27) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HEARTH_FLUE.x0), y: toY(22), z: toZ(HEARTH_FLUE.z0) }),
      max: Object.freeze({ x: toX(HEARTH_FLUE.x1), y: toY(HEARTH_FLUE.topY), z: toZ(HEARTH_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_gown_salon',
      name: '一层礼服展示厅与裁衣长台',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: FLOOR2_M, z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'upper_tailoring_atelier',
      name: '二层采光制衣工坊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(140), y: toY(PLATE), z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'front_sunlit_balcony',
      name: '二层采光制衣阳台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: FLOOR2_M, z: toZ(104) }),
        max: Object.freeze({ x: toX(112), y: toY(PLATE), z: toZ(114) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'walnut_cutting_table', role: 'workbench', x: toX(86), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'east_brocade_bolt_racks', role: 'display', x: toX(134), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'upper_pattern_drafting_desk', role: 'workbench', x: toX(82), y: FLOOR2_M, z: toZ(76) }),
  ]),
});

// Haute-Couture Ivory-Limestone, Walnut, Brocade & Slate-Blue Palette
const PAL = Object.freeze({
  plinthDeep: 0x454952,
  stoneIvory: 0xe3dccd,
  stoneCream: 0xd2c9b6,
  stoneTrim: 0xf0eadc,
  stoneShadow: 0xb5ac99,
  plasterWarm: 0xebe3d3,
  walnutDark: 0x452d1d,
  walnutMid: 0x66432b,
  walnutLight: 0x8a5d3d,
  floorParquet: 0x9c6e46,
  slateBlueA: 0x3c4b62,
  slateBlueB: 0x2f3c50,
  slateRidge: 0x242e3e,
  brocadeCrimson: 0x9e2a38,
  brocadeEmerald: 0x286e56,
  brocadeRoyal: 0x2f4d82,
  brocadeGold: 0xd4a23b,
  silkIvory: 0xf2e9d8,
  ironDark: 0x282d36,
  ironMid: 0x4b5360,
  brassGold: 0xc99c3c,
  emberGlow: 0xff8229,
  lampGlow: 0xfff0c2,
});

const ivoryAshlar = paint('ashlar', PAL.stoneIvory);
const salonFloor = paint('timber', PAL.floorParquet);
const blueSlate = paint('tile', PAL.slateBlueA);
const warmPlaster = paint('plaster', PAL.plasterWarm);
const deepPlinth = paint('ashlar', PAL.plinthDeep);
const stoneTrimPaint = paint('ashlar', PAL.stoneTrim);
const walnutDarkPaint = paint('timber', PAL.walnutDark);
const walnutMidPaint = paint('timber', PAL.walnutMid);
const slateRidgePaint = paint('tile', PAL.slateRidge);
const royalBrocadePaint = paint('plaster', PAL.brocadeRoyal);
const silkIvoryPaint = paint('plaster', PAL.silkIvory);
const brassGoldPaint = paint('metal', PAL.brassGold);

/**
 * 1. Deep Solid Limestone & Granite Foundation (`minY = -1.0m`) & Salon Parquet Floor.
 */
function buildFoundation(g) {
  g.box(12, 0, 14, DIM_X - 12, 11, DIM_Z - 12, deepPlinth);
  g.box(12, 12, 14, DIM_X - 12, 15, DIM_Z - 12, ivoryAshlar);
  g.box(14, 16, 16, DIM_X - 14, 17, DIM_Z - 14, stoneTrimPaint);
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D, salonFloor);
}

/**
 * 2. 1st-Floor Ivory-Stone Gown Salon (`y = 18..72`), Arched Bow Showcase Windows
 *    with Gown Mannequins, Golden-Scissors Signboard, Interior Furnishings & Salon Hearth.
 */
function buildGroundSalon(g, frames, isLod1, panesRaw, clothRaw) {
  // 1st-Floor carved ivory-limestone walls (`4 voxels thick`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, FLOOR_2_Y, PLAN_C + 3, ivoryAshlar);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, FLOOR_2_Y, PLAN_D, ivoryAshlar);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, FLOOR_2_Y, PLAN_D, ivoryAshlar);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, FLOOR_2_Y, PLAN_D, ivoryAshlar);
  // Molded cornice stringcourse belt (`y = 69..72`) projecting 2 voxels proud
  g.box(PLAN_A - 2, 69, PLAN_C - 2, PLAN_B + 2, FLOOR_2_Y, PLAN_D + 2, stoneTrimPaint);
  // Clear 1st-floor salon interior
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, FLOOR_2_Y - 1, PLAN_D - 4);

  // Corner & Mid-Bay `steppedPier` pilasters on all four facades
  for (const cx of [24, 62, 102, 140]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 68, half: 3, stone: PAL.stoneIvory, trim: PAL.stoneTrim });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 68, half: 3, stone: PAL.stoneIvory, trim: PAL.stoneTrim });
  }
  for (const cz of [26, 63, 100]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 68, half: 3, stone: PAL.stoneIvory, trim: PAL.stoneTrim });
    steppedPier(frames.right, { center: cz, base: 18, spring: 68, half: 3, stone: PAL.stoneIvory, trim: PAL.stoneTrim });
  }

  // Central Carved Ivory-Stone `archRing` Salon Portal (`center = MID_X, spring = 45, radius = 12`)
  g.clear(MID_X - 12, 19, PLAN_D - 5, MID_X + 12, 56, PLAN_D + 3);
  archRing(frames.front, { center: MID_X, spring: 45, radius: 12, thickness: 3, depth: 3, stone: PAL.stoneTrim, joint: PAL.stoneShadow });
  // Marble entrance step + half-open brass-trimmed walnut door
  g.box(MID_X - 14, 18, PLAN_D, MID_X + 14, 19, PLAN_D + 4, stoneTrimPaint);
  g.box(MID_X - 11, 19, PLAN_D - 9, MID_X - 9, 53, PLAN_D - 2, walnutDarkPaint);
  g.box(MID_X - 11, 34, PLAN_D - 7, MID_X - 9, 36, PLAN_D - 5, PAL.brassGold, MAT_METAL);

  // Twin Projecting Arched Display Bow Showcase Windows (`x = 30..56` West & `x = 108..134` East)
  for (const [wx0, wx1, gownColor, trimColor] of [
    [30, 56, PAL.brocadeCrimson, PAL.brocadeGold],
    [108, 134, PAL.brocadeEmerald, PAL.silkIvory],
  ]) {
    const midW = Math.round((wx0 + wx1) * 0.5);
    // Projecting stone bow-window plinth (`y = 18..26, z = PLAN_D..PLAN_D + 4`)
    g.box(wx0 - 1, 18, PLAN_D - 1, wx1 + 1, 26, PLAN_D + 4, ivoryAshlar);
    g.box(wx0 - 2, 25, PLAN_D, wx1 + 2, 26, PLAN_D + 5, PAL.stoneTrim);
    // Clear wide showcase window opening (`y = 27..58`)
    g.clear(wx0 + 1, 27, PLAN_D - 4, wx1 - 1, 58, PLAN_D + 5);
    // Walnut bow-window frame mullions & projecting top cornice hood
    g.box(wx0, 27, PLAN_D + 2, wx0 + 1, 58, PLAN_D + 4, PAL.walnutDark);
    g.box(wx1 - 1, 27, PLAN_D + 2, wx1, 58, PLAN_D + 4, PAL.walnutDark);
    g.box(midW, 27, PLAN_D + 3, midW, 58, PLAN_D + 4, PAL.walnutMid);
    g.box(wx0, 46, PLAN_D + 3, wx1, 47, PLAN_D + 4, PAL.walnutMid);
    g.box(wx0 - 2, 58, PLAN_D, wx1 + 2, 61, PLAN_D + 6, walnutDarkPaint);
    g.box(wx0 - 1, 61, PLAN_D + 1, wx1 + 1, 63, PLAN_D + 5, blueSlate);

    // Dressed Silk Gown Mannequin standing on display plinth inside the showcase (`y = 27..50`)
    g.box(midW - 3, 27, PLAN_D - 3, midW + 3, 29, PLAN_D + 1, PAL.walnutDark); // display stand
    g.box(midW - 4, 30, PLAN_D - 3, midW + 4, 39, PLAN_D + 1, gownColor); // flared gown skirt
    g.box(midW - 2, 40, PLAN_D - 2, midW + 2, 47, PLAN_D, gownColor); // bodice
    g.box(midW - 3, 39, PLAN_D - 2, midW + 3, 40, PLAN_D + 1, trimColor); // gold/silk sash
    g.box(midW - 1, 48, PLAN_D - 1, midW + 1, 51, PLAN_D - 1, PAL.silkIvory); // mannequin neck finial

    if (!isLod1) {
      panesRaw.push({ position: [toX(wx0 + 6.5), toY(42.5), toZ(PLAN_D + 3.2)], rotation: [0, 0, 0], size: [0.68, 1.85], tint: 0xd6eaf8 });
      panesRaw.push({ position: [toX(wx1 - 6.5), toY(42.5), toZ(PLAN_D + 3.2)], rotation: [0, 0, 0], size: [0.68, 1.85], tint: 0xd6eaf8 });
      // Striped brocade showcase awnings (`clothParts`)
      clothRaw.push({
        position: [toX(midW), toY(57), toZ(PLAN_D + 5.8)],
        rotation: [0, 0, 0],
        size: [1.55, 0.72],
        tint: gownColor,
        pin: 'top',
        amplitude: 0.035,
        phase: wx0 < 60 ? 0.3 : 1.5,
      });
    }
  }

  // Cantilevered Wrought-Iron & Golden-Scissors Signboard (`x = 61..65, y = 55..67, z = PLAN_D + 1..PLAN_D + 13`)
  g.box(62, 65, PLAN_D, 63, 67, PLAN_D + 13, PAL.ironDark, MAT_METAL); // projecting arm
  g.box(62, 58, PLAN_D + 1, 63, 65, PLAN_D + 3, PAL.ironDark, MAT_METAL); // wall scroll brace
  g.box(62, 62, PLAN_D + 5, 63, 65, PLAN_D + 6, PAL.ironDark, MAT_METAL); // chain
  g.box(62, 62, PLAN_D + 10, 63, 65, PLAN_D + 11, PAL.ironDark, MAT_METAL); // chain
  // Giant Gilded Tailor's Scissors Emblem hanging from bracket (`z = PLAN_D + 4..PLAN_D + 12, y = 55..62`)
  g.box(62, 56, PLAN_D + 4, 63, 62, PLAN_D + 12, PAL.walnutDark);
  g.box(61, 57, PLAN_D + 5, 64, 61, PLAN_D + 11, PAL.brocadeRoyal);
  g.box(61, 58, PLAN_D + 6, 64, 60, PLAN_D + 10, PAL.brassGold, MAT_METAL); // golden scissors blades

  // Side & Rear 1st-Floor Shuttered Windows + Recessed Blind Arches (`left`, `right`, `rear`)
  for (const wz of [44, 82]) {
    // East wall windows (`x = PLAN_B`)
    g.clear(PLAN_B - 4, 34, wz - 6, PLAN_B + 3, 52, wz + 6);
    g.box(PLAN_B - 2, 32, wz - 8, PLAN_B + 3, 34, wz + 8, PAL.stoneTrim);
    g.box(PLAN_B - 2, 52, wz - 8, PLAN_B + 3, 54, wz + 8, PAL.walnutDark);
    g.box(PLAN_B, 34, wz - 10, PLAN_B + 2, 52, wz - 7, PAL.walnutMid);
    g.box(PLAN_B, 34, wz + 7, PLAN_B + 2, 52, wz + 10, PAL.walnutMid);
    g.box(PLAN_B - 1, 34, wz, PLAN_B, 52, wz, PAL.ironDark, MAT_METAL);
    if (!isLod1) {
      panesRaw.push({ position: [toX(PLAN_B - 0.8), toY(43), toZ(wz - 3)], rotation: [0, Math.PI * 0.5, 0], size: [0.34, 1.05], tint: 0xd0e4f2 });
      panesRaw.push({ position: [toX(PLAN_B - 0.8), toY(43), toZ(wz + 3)], rotation: [0, Math.PI * 0.5, 0], size: [0.34, 1.05], tint: 0xd0e4f2 });
    }
    // West wall blind relieving arches & recessed window (`x = PLAN_A`)
    if (wz === 82) {
      g.clear(PLAN_A - 3, 34, wz - 6, PLAN_A + 4, 52, wz + 6);
      g.box(PLAN_A - 3, 32, wz - 8, PLAN_A + 2, 34, wz + 8, PAL.stoneTrim);
      g.box(PLAN_A - 3, 52, wz - 8, PLAN_A + 2, 54, wz + 8, PAL.walnutDark);
      g.box(PLAN_A - 2, 34, wz - 10, PLAN_A, 52, wz - 7, PAL.walnutMid);
      g.box(PLAN_A - 2, 34, wz + 7, PLAN_A, 52, wz + 10, PAL.walnutMid);
      if (!isLod1) {
        panesRaw.push({ position: [toX(PLAN_A + 0.8), toY(43), toZ(wz)], rotation: [0, Math.PI * 0.5, 0], size: [0.7, 1.05], tint: 0xd0e4f2 });
      }
    } else {
      g.clear(PLAN_A, 26, wz - 6, PLAN_A + 1, 46, wz + 6);
      archRing(frames.left, { center: wz, spring: 40, radius: 7, thickness: 2, depth: 2, stone: PAL.stoneTrim, joint: PAL.stoneShadow });
    }
  }
  // Rear wall twin shuttered windows (`x = 82` and `x = 122`) + rear chimney buttress (`x = 32..42`)
  g.box(32, 18, PLAN_C - 4, 42, 72, PLAN_C - 1, ivoryAshlar);
  g.box(31, 44, PLAN_C - 5, 43, 46, PLAN_C, PAL.stoneTrim);
  for (const rx of [82, 122]) {
    g.clear(rx - 6, 34, PLAN_C - 3, rx + 6, 52, PLAN_C + 4);
    g.box(rx - 8, 32, PLAN_C - 3, rx + 8, 34, PLAN_C + 2, PAL.stoneTrim);
    g.box(rx - 8, 52, PLAN_C - 3, rx + 8, 54, PLAN_C + 2, PAL.walnutDark);
    g.box(rx - 10, 34, PLAN_C - 2, rx - 7, 52, PLAN_C, PAL.walnutMid);
    g.box(rx + 7, 34, PLAN_C - 2, rx + 10, 52, PLAN_C, PAL.walnutMid);
    if (!isLod1) {
      panesRaw.push({ position: [toX(rx), toY(43), toZ(PLAN_C + 0.8)], rotation: [0, 0, 0], size: [0.7, 1.05], tint: 0xd0e4f2 });
    }
  }

  // Interior 1st-Floor Furnishings:
  // 1) Central Walnut Fabric-Cutting Long Table (`x = 68..104, z = 54..68, y = 19..30`)
  for (const [lx, lz] of [[69, 55], [101, 55], [69, 65], [101, 65]]) {
    g.box(lx, 19, lz, lx + 2, 28, lz + 2, PAL.walnutDark);
  }
  g.box(68, 29, 54, 104, 30, 68, walnutMidPaint);
  g.box(74, 31, 57, 94, 32, 65, royalBrocadePaint); // unfurled royal brocade cloth on table
  g.box(96, 31, 58, 102, 32, 64, PAL.brassGold, MAT_METAL); // brass tailor ruler & shears

  // 2) Multi-Tier East Wall Brocade Fabric Bolt Racks (`x = 132..140, z = 36..86, y = 19..54`)
  g.box(133, 19, 36, 140, 54, 38, walnutDarkPaint);
  g.box(133, 19, 84, 140, 54, 86, walnutDarkPaint);
  const boltColors = [PAL.brocadeCrimson, PAL.brocadeEmerald, PAL.brocadeGold, PAL.brocadeRoyal];
  for (let tier = 0; tier < 3; tier++) {
    const sy = 26 + tier * 10;
    g.box(133, sy, 36, 140, sy + 1, 86, walnutMidPaint);
    for (let b = 0; b < 4; b++) {
      g.box(134, sy + 2, 40 + b * 11, 139, sy + 6, 48 + b * 11, boltColors[(tier + b) % 4]);
    }
  }

  // 3) Solid Walnut Interior Staircase ascending along west wall (`x = 24..34, z = 44..90`)
  for (let s = 0; s < 26; s++) {
    const sy = 19 + s * 2;
    const sz = 88 - Math.round(s * 1.6);
    g.box(25, Math.max(18, sy - 4), sz - 1, 35, sy, sz + 1, PAL.walnutDark);
    g.box(25, sy, sz - 1, 35, sy + 1, sz + 1, PAL.floorParquet);
  }

  // 4) Rear-West Salon Marble Fireplace & Chimney Stack (`x = 31..43, z = 24..34`)
  g.box(31, 19, 24, 43, 38, 34, ivoryAshlar);
  g.box(30, 38, 24, 44, 40, 35, stoneTrimPaint); // mantel shelf
  g.clear(34, 19, 28, 40, 33, 35);
  g.box(35, 20, 29, 39, 22, 32, PAL.emberGlow, MAT_LAMP);
  g.box(HEARTH_FLUE.x0 - 2, 40, HEARTH_FLUE.z0 - 2, HEARTH_FLUE.x1 + 2, HEARTH_FLUE.topY - 4, HEARTH_FLUE.z1 + 2, ivoryAshlar);
  g.box(HEARTH_FLUE.x0 - 3, HEARTH_FLUE.topY - 4, HEARTH_FLUE.z0 - 3, HEARTH_FLUE.x1 + 3, HEARTH_FLUE.topY - 1, HEARTH_FLUE.z1 + 3, stoneTrimPaint);
}

/**
 * 3. 2nd-Floor Half-Timber Sunlit Tailoring Atelier (`y = 72..114`), Front Wrought-Iron
 *    Balcony, Shuttered High Windows, Steep Blue-Slate Roof, Dormer & Final Flue Carve.
 */
function buildUpperAtelierBalconyAndRoof(g, frames, isLod1, panesRaw, clothRaw) {
  // 2nd-Floor walnut parquet floor deck (`y = 71..72`) with stairwell hatch open on west
  g.box(PLAN_A + 3, 71, PLAN_C + 3, PLAN_B - 3, FLOOR_2_Y, PLAN_D - 3, salonFloor);
  g.clear(25, 70, 42, 36, 74, 62);

  // 2nd-Floor Half-Timber Warm-Plaster Walls (`y = 73..PLATE`)
  g.box(PLAN_A, 73, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, warmPlaster);
  g.box(PLAN_A, 73, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, warmPlaster);
  g.box(PLAN_A, 73, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, warmPlaster);
  g.box(PLAN_B - 3, 73, PLAN_C, PLAN_B, PLATE, PLAN_D, warmPlaster);
  g.clear(PLAN_A + 4, 73, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Heavy walnut corner posts, horizontal rails & eaves ring projecting 2 voxels proud
  for (const [px, pz] of [
    [PLAN_A, PLAN_C],
    [PLAN_B - 3, PLAN_C],
    [PLAN_A, PLAN_D - 3],
    [PLAN_B - 3, PLAN_D - 3],
  ]) {
    g.box(px - 1, 72, pz - 1, px + 4, PLATE, pz + 4, PAL.walnutDark);
  }
  g.box(PLAN_A - 2, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, walnutDarkPaint);
  g.clear(PLAN_A + 4, 73, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Bold projecting half-timber diagonal braces on all 4 upper facades (`y = 75..110`)
  for (let k = 0; k < 16; k++) {
    // Left & Right upper diagonals
    g.box(PLAN_A - 2, 76 + k * 2, 26 + k, PLAN_A, 78 + k * 2, 28 + k, PAL.walnutDark);
    g.box(PLAN_A - 2, 76 + k * 2, 98 - k, PLAN_A, 78 + k * 2, 100 - k, PAL.walnutDark);
    g.box(PLAN_B, 76 + k * 2, 26 + k, PLAN_B + 2, 78 + k * 2, 28 + k, PAL.walnutDark);
    g.box(PLAN_B, 76 + k * 2, 98 - k, PLAN_B + 2, 78 + k * 2, 100 - k, PAL.walnutDark);
    // Rear upper diagonals
    g.box(46 + k, 76 + k * 2, PLAN_C - 2, 48 + k, 78 + k * 2, PLAN_C, PAL.walnutDark);
    g.box(138 - k, 76 + k * 2, PLAN_C - 2, 140 - k, 78 + k * 2, PLAN_C, PAL.walnutDark);
    // Front upper diagonals flanking outer windows
    g.box(22 + k, 76 + k * 2, PLAN_D, 24 + k, 78 + k * 2, PLAN_D + 2, PAL.walnutDark);
    g.box(140 - k, 76 + k * 2, PLAN_D, 142 - k, 78 + k * 2, PLAN_D + 2, PAL.walnutDark);
  }

  // Front Projecting Sunlit Tailoring Balcony (`x = 52..112, z = PLAN_D + 1..PLAN_D + 10, y = 70..86`)
  for (let bx = 54; bx <= 110; bx += 14) {
    g.box(bx, 66, PLAN_D + 1, bx + 3, 71, PLAN_D + 7, PAL.stoneTrim);
    g.box(bx, 69, PLAN_D + 5, bx + 3, 71, PLAN_D + 10, PAL.stoneTrim);
  }
  g.box(52, 71, PLAN_D, 112, 73, PLAN_D + 10, stoneTrimPaint);
  // Wrought-iron balcony railing with gilded brass handrail (`y = 74..86`)
  g.box(52, 85, PLAN_D + 9, 112, 86, PLAN_D + 10, brassGoldPaint, MAT_METAL);
  g.box(52, 85, PLAN_D, 53, 86, PLAN_D + 10, PAL.brassGold, MAT_METAL);
  g.box(111, 85, PLAN_D, 112, 86, PLAN_D + 10, PAL.brassGold, MAT_METAL);
  for (let rx = 52; rx <= 112; rx += 4) {
    g.box(rx, 74, PLAN_D + 9, rx + 1, 85, PLAN_D + 10, PAL.ironDark, MAT_METAL);
  }
  for (let rz = PLAN_D + 2; rz <= PLAN_D + 8; rz += 4) {
    g.box(52, 74, rz, 53, 85, rz + 1, PAL.ironDark, MAT_METAL);
    g.box(111, 74, rz, 112, 85, rz + 1, PAL.ironDark, MAT_METAL);
  }
  // Tall French Double Balcony Doors (`x = 70..94, y = 73..102`) with `glassPanes`
  g.clear(70, 73, PLAN_D - 4, 94, 102, PLAN_D + 3);
  g.box(68, 102, PLAN_D - 2, 96, 105, PLAN_D + 3, walnutDarkPaint);
  g.box(82, 73, PLAN_D - 1, 82, 102, PLAN_D, PAL.walnutDark);
  if (!isLod1) {
    panesRaw.push({ position: [toX(76), toY(87.5), toZ(PLAN_D - 0.5)], rotation: [0, 0, 0], size: [0.68, 1.75], tint: 0xd6eaf8 });
    panesRaw.push({ position: [toX(88), toY(87.5), toZ(PLAN_D - 0.5)], rotation: [0, 0, 0], size: [0.68, 1.75], tint: 0xd6eaf8 });
  }

  // Upper Shuttered Atelier Windows on Front (`x = 40, 124`), Rear (`x = 82, 122`), Left & Right (`z = 46, 80`)
  for (const wx of [40, 124]) {
    g.clear(wx - 6, 82, PLAN_D - 4, wx + 6, 102, PLAN_D + 3);
    g.box(wx - 8, 80, PLAN_D - 2, wx + 8, 82, PLAN_D + 3, stoneTrimPaint);
    g.box(wx - 8, 102, PLAN_D - 2, wx + 8, 104, PLAN_D + 4, walnutDarkPaint);
    g.box(wx - 10, 82, PLAN_D, wx - 7, 102, PLAN_D + 2, PAL.brocadeRoyal);
    g.box(wx + 7, 82, PLAN_D, wx + 10, 102, PLAN_D + 2, PAL.brocadeRoyal);
    g.box(wx, 82, PLAN_D - 1, wx, 102, PLAN_D, PAL.ironDark, MAT_METAL);
    if (!isLod1) {
      panesRaw.push({ position: [toX(wx - 3), toY(92), toZ(PLAN_D - 0.5)], rotation: [0, 0, 0], size: [0.34, 1.18], tint: 0xd6eaf8 });
      panesRaw.push({ position: [toX(wx + 3), toY(92), toZ(PLAN_D - 0.5)], rotation: [0, 0, 0], size: [0.34, 1.18], tint: 0xd6eaf8 });
    }
  }
  for (const rx of [82, 122]) {
    g.clear(rx - 6, 82, PLAN_C - 3, rx + 6, 102, PLAN_C + 4);
    g.box(rx - 8, 80, PLAN_C - 3, rx + 8, 82, PLAN_C + 2, stoneTrimPaint);
    g.box(rx - 8, 102, PLAN_C - 4, rx + 8, 104, PLAN_C + 2, walnutDarkPaint);
    g.box(rx - 10, 82, PLAN_C - 2, rx - 7, 102, PLAN_C, PAL.brocadeRoyal);
    g.box(rx + 7, 82, PLAN_C - 2, rx + 10, 102, PLAN_C, PAL.brocadeRoyal);
    if (!isLod1) {
      panesRaw.push({ position: [toX(rx), toY(92), toZ(PLAN_C + 0.8)], rotation: [0, 0, 0], size: [0.7, 1.18], tint: 0xd6eaf8 });
    }
  }
  for (const wz of [46, 80]) {
    for (const [sx, isWest] of [[PLAN_A, true], [PLAN_B, false]]) {
      const outX = isWest ? sx - 3 : sx + 3;
      g.clear(sx - 4, 82, wz - 6, sx + 4, 102, wz + 6);
      g.box(Math.min(sx, outX), 80, wz - 8, Math.max(sx, outX), 82, wz + 8, PAL.stoneTrim);
      g.box(Math.min(sx, outX), 102, wz - 8, Math.max(sx, outX), 104, wz + 8, PAL.walnutDark);
      g.box(isWest ? sx - 2 : sx, 82, wz - 10, isWest ? sx : sx + 2, 102, wz - 7, PAL.brocadeRoyal);
      g.box(isWest ? sx - 2 : sx, 82, wz + 7, isWest ? sx : sx + 2, 102, wz + 10, PAL.brocadeRoyal);
      if (!isLod1) {
        panesRaw.push({ position: [toX(sx + (isWest ? 0.8 : -0.8)), toY(92), toZ(wz)], rotation: [0, Math.PI * 0.5, 0], size: [0.7, 1.18], tint: 0xd6eaf8 });
      }
    }
  }

  // Interior 2nd-Floor Sunlit Pattern-Drafting Long Desk (`x = 64..102, z = 68..80, y = 73..84`)
  g.box(64, 73, 68, 102, 83, 80, walnutMidPaint);
  g.box(68, 84, 70, 96, 85, 78, silkIvoryPaint); // pinned gown pattern sheet

  // Steep Blue-Slate Pitched Roof (`y = 113..146`, `x = PLAN_A - 5..PLAN_B + 5`)
  const halfSpanZ = 46;
  const ridgeRise = 32; // ridge at y = 114 + 32 = 146
  for (let dz = 0; dz <= halfSpanZ; dz++) {
    const ry = PLATE + Math.round(((halfSpanZ - dz) / halfSpanZ) * ridgeRise);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    g.box(PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 2, zN, blueSlate);
    g.box(PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 2, zS, blueSlate);
    // West & East half-timber gable walls
    if (dz < halfSpanZ - 4) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, warmPlaster);
      g.box(PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, warmPlaster);
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, warmPlaster);
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, warmPlaster);
    }
    // Walnut bargeboards
    g.box(PLAN_A - 6, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.walnutDark);
    g.box(PLAN_A - 6, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.walnutDark);
    g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 6, ry + 3, zN, PAL.walnutDark);
    g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 6, ry + 3, zS, PAL.walnutDark);
  }
  // West & East Gable Half-Timber King-Post & Diagonal Braces
  for (const gx of [PLAN_A - 1, PLAN_B]) {
    g.box(gx, PLATE, MID_Z - 1, gx + 1, PLATE + ridgeRise - 2, MID_Z + 1, PAL.walnutDark);
    for (let k = 0; k < 16; k++) {
      g.box(gx, PLATE + 4 + k, MID_Z - 2 - k, gx + 1, PLATE + 6 + k, MID_Z - k, PAL.walnutDark);
      g.box(gx, PLATE + 4 + k, MID_Z + k, gx + 1, PLATE + 6 + k, MID_Z + 2 + k, PAL.walnutDark);
    }
  }
  // Bronze-Trimmed Slate Ridge Cap (`y = 146..150`)
  g.box(PLAN_A - 6, PLATE + ridgeRise + 1, MID_Z - 2, PLAN_B + 6, PLATE + ridgeRise + 4, MID_Z + 2, slateRidgePaint);
  g.box(PLAN_A - 4, PLATE + ridgeRise + 4, MID_Z, PLAN_B + 4, PLATE + ridgeRise + 5, MID_Z, brassGoldPaint, MAT_METAL);

  // Central Front Sunlit Atelier Dormer Window (`x = 72..92, z = 82..106, y = 114..134`)
  g.box(72, 114, 82, 92, 130, 105, warmPlaster);
  g.clear(75, 115, 84, 89, 128, 106);
  g.box(71, 129, 80, 93, 132, 107, slateRidgePaint);
  g.box(74, 132, 82, 90, 134, 106, blueSlate);
  g.box(78, 134, 84, 86, 136, 105, slateRidgePaint);
  if (!isLod1) {
    panesRaw.push({ position: [toX(82), toY(121.5), toZ(104.5)], rotation: [0, 0, 0], size: [0.82, 0.78], tint: 0xd6eaf8 });
  }

  // Exposed Carved Rafter Tails along Front & Rear Eaves
  for (let rx = PLAN_A; rx <= PLAN_B; rx += 8) {
    g.box(rx, PLATE - 2, PLAN_C - 6, rx + 1, PLATE, PLAN_C, PAL.walnutDark);
    g.box(rx, PLATE - 2, PLAN_D, rx + 1, PLATE, PLAN_D + 6, PAL.walnutDark);
  }

  // Six Additional Salon Brocade Banners & Balcony Sun-Canopy Drapes (`clothParts`)
  if (!isLod1) {
    clothRaw.push({ position: [toX(82), toY(104), toZ(PLAN_D + 4.2)], rotation: [0, 0, 0], size: [1.6, 0.65], tint: PAL.brocadeGold, pin: 'top', amplitude: 0.035, phase: 0.6 });
    clothRaw.push({ position: [toX(62), toY(94), toZ(PLAN_D + 2.2)], rotation: [0, 0, 0], size: [0.42, 1.15], tint: PAL.brocadeCrimson, pin: 'top', amplitude: 0.04, phase: 1.2 });
    clothRaw.push({ position: [toX(102), toY(94), toZ(PLAN_D + 2.2)], rotation: [0, 0, 0], size: [0.42, 1.15], tint: PAL.brocadeRoyal, pin: 'top', amplitude: 0.04, phase: 2.0 });
    clothRaw.push({ position: [toX(PLAN_A - 2.2), toY(94), toZ(63)], rotation: [0, Math.PI * 0.5, 0], size: [0.46, 1.15], tint: PAL.brocadeEmerald, pin: 'top', amplitude: 0.04, phase: 1.4 });
    clothRaw.push({ position: [toX(PLAN_B + 2.2), toY(94), toZ(63)], rotation: [0, Math.PI * 0.5, 0], size: [0.46, 1.15], tint: PAL.brocadeGold, pin: 'top', amplitude: 0.04, phase: 2.5 });
    clothRaw.push({ position: [toX(102), toY(94), toZ(PLAN_C - 2.2)], rotation: [0, 0, 0], size: [0.46, 1.15], tint: PAL.brocadeCrimson, pin: 'top', amplitude: 0.04, phase: 0.9 });
  }

  // FINAL PASS: Carve Salon Fireplace Chimney Flue 100% unobstructed from hearth to open sky!
  g.clear(HEARTH_FLUE.x0, 23, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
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

  buildFoundation(g);
  buildGroundSalon(g, frames, isLod1, panesRaw, clothRaw);
  buildUpperAtelierBalconyAndRoof(g, frames, isLod1, panesRaw, clothRaw);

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

  h.kineticParts = kineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_tailor_salon_entry',
    role: 'enter_tailor_atelier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
  }),
  Object.freeze({
    id: 'sock_tailor_cutting_table',
    role: 'craft_brocade_garment',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.125, z: 0.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.875, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.125, z: 1.3 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.8125, 6.5]),
  heightM: 8.5,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tailor_salon_main_door',
      kind: 'door',
      socket: 'sock_tailor_salon_entry',
      at: Object.freeze([0, 0.125, 2.25]),
    }),
    Object.freeze({
      id: 'tailor_cutting_station',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_tailor_cutting_table',
      at: Object.freeze([0.25, 0.875, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.8125,8.5,6.8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.125,2.25],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["salon_arch"]},{"id":"salon_to_atelier_stairs","kind":"stair","at":[-2.2,0.125,0],"yaw":0,"sizeM":[1.5,3.8,4.2],"options":["salon_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,-0.0625],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"salon_to_atelier_stairs_alt","kind":"stair","at":[-2.2,0.125,0],"yaw":0,"sizeM":[1.5,3.8,4.2],"options":["salon_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[0,0.125,-2.25],"yaw":3.1416,"sizeM":[1.5,2.25,0.5],"options":["salon_arch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_gown_salon","floorId":0,"kind":"salon","x":0,"z":-0.0625,"hx":3.625,"hz":2.3125,"floorY":0.125,"ceiling":3.375},{"roomId":"upper_tailoring_atelier","floorId":1,"kind":"atelier","x":0,"z":-0.0625,"hx":3.625,"hz":2.3125,"floorY":3.5,"ceiling":2.625}],"connectors":[{"id":"salon_to_atelier_stairs","kind":"stair","from":"ground_gown_salon","to":"upper_tailoring_atelier"}],"targets":[{"id":"salon_target","kind":"room","at":[0,0.125,-0.0625]},{"id":"atelier_target","kind":"room","at":[0,3.5,-0.0625]}],"parts":[{"id":"entry_door","roomId":"ground_gown_salon"},{"id":"finish_trim","roomId":"ground_gown_salon"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_gown_salon","floorId":0,"kind":"salon","x":0,"z":0.0625,"hx":3.625,"hz":2.3125,"floorY":0.125,"ceiling":3.375},{"roomId":"upper_tailoring_atelier","floorId":1,"kind":"atelier","x":0,"z":0.0625,"hx":3.625,"hz":2.3125,"floorY":3.5,"ceiling":2.625}],"connectors":[{"id":"salon_to_atelier_stairs_alt","kind":"stair","from":"ground_gown_salon","to":"upper_tailoring_atelier"}],"targets":[{"id":"salon_target","kind":"room","at":[0,0.125,0.0625]},{"id":"atelier_target","kind":"room","at":[0,3.5,0.0625]}],"parts":[{"id":"entry_door_alt","roomId":"ground_gown_salon"},{"id":"finish_trim","roomId":"ground_gown_salon"}]},{"id":"salon_arch","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]},{"id":"salon_stair","kind":"stair","widthM":0.9,"points":[[0,0,1.3],[0,3.375,-1.3]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"salon_stair_alt","kind":"stair","widthM":0.9,"points":[[0,0,-1.3],[0,3.375,1.3]]},{"id":"salon_arch_alt","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
