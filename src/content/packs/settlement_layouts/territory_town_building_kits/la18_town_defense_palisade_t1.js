/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_palisade_t1.js
 * Session 4 LA18 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c7_town_defense_palisade_t1` (Sharpened Log Palisade Wall / 领地城防木栅墙段一阶)
 *
 * Tier-1 Frontier Territory Fortified Palisade Wall Segment:
 *  1. Heavy Fieldstone & Rammed-Earth Glacis Plinth (`minY = -1.0m`): solid granite-and-cobble
 *     sub-grade footing descending continuously to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Staggered Sharpened Log Palisade & Iron-Banded End Bastion Piers (`z = 66..74`):
 *     tapered sharpened oak logs bound by triple iron-strapped tie beams, thick timber archer
 *     mantlet shields with recessed arrow slits, two heavy stone-shoed end-bastion piers with
 *     `steppedPier` pilasters, and 3 grounded outer chevaux-de-frise spiked barricades.
 *  3. Walkable Inner Timber Patrol Catwalk, Solid Boarding Staircase & Central Sentry Box:
 *     elevated heavy-plank walkway (`y = 50`, `+2.125m`) carried on 5 stone-shoed X-braced oak
 *     trestle bents, solid 16-tread timber boarding stairs rising cleanly from the inner cobble
 *     apron to the catwalk, under-walkway militia supply alcove (arrow crates, fire-water barrel,
 *     spare stakes), and a shingle-roofed central watch shelter with alarm gong.
 *  4. Lantern Glazing & Militia War Banners: 4 forged-iron guard lanterns (`8 glassPanes` +
 *     `emissive_lamp` cores) and 6 territory defense banners & wind-guard mantlets (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_palisade_t1';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone & earth foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 124;
const DIM_Z = 104;

const PLAN_A = 20;
const PLAN_B = 144;
const PLAN_C = 24;
const PLAN_D = 80;
const MID_X = 82;
const MID_Z = 52;

const FLOOR_1_Y = 18; // +0.125m inner cobble muster apron
const WALKWAY_Y = 50; // +2.125m upper timber patrol catwalk deck
const PLATE = 72; // +3.50m parapet rail & sentry shelter eaves plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const WALKWAY_M = toY(WALKWAY_Y);
const STORY1_H = +((WALKWAY_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - WALKWAY_Y) * VS).toFixed(4);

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
  name: '领地城防木栅墙段一阶',
  nameEn: 'Sharpened Log Palisade Wall',
  buildingRole: 'territory_palisade_wall_t1',
  tier: 1,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 38 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'inner_stair_foot_entry',
      side: 'rear',
      x: toX(36),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_catwalk_link',
      side: 'left',
      x: toX(PLAN_A),
      y: WALKWAY_M,
      z: toZ(54),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_catwalk_link',
      side: 'right',
      x: toX(PLAN_B),
      y: WALKWAY_M,
      z: toZ(54),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'inner_boarding_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(36), y: FLOOR1_M, z: toZ(32) }),
      end: Object.freeze({ x: toX(68), y: WALKWAY_M, z: toZ(32) }),
      widthM: +(14 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'under_walkway_muster_bay',
      name: '栈道底层备战储物廊',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: WALKWAY_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(132), y: WALKWAY_M, z: toZ(66) }),
      }),
    }),
    Object.freeze({
      id: 'upper_patrol_catwalk',
      name: '内侧木构巡逻栈道',
      floor: 1,
      floorY: WALKWAY_M,
      ceilingY: toY(PLATE + 12),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: WALKWAY_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(138), y: toY(PLATE + 12), z: toZ(66) }),
      }),
    }),
    Object.freeze({
      id: 'central_sentry_watchpost',
      name: '中段遮雨哨位',
      floor: 1,
      floorY: WALKWAY_M,
      ceilingY: toY(82),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(68), y: WALKWAY_M, z: toZ(44) }),
        max: Object.freeze({ x: toX(96), y: toY(82), z: toZ(68) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_arrow_crate_rack', role: 'arsenal', x: toX(112), y: FLOOR1_M, z: toZ(54) }),
    Object.freeze({ id: 'central_watch_gong', role: 'signal', x: toX(82), y: WALKWAY_M, z: toZ(56) }),
  ]),
});

// Frontier Territory Palisade & Militia Defense Palette
const PAL = Object.freeze({
  stoneDeep: 0x3e4248,
  stoneMid: 0x5d626a,
  stoneLight: 0x7e838b,
  stoneCap: 0x9b9fa6,
  earthDark: 0x544535,
  earthMid: 0x6e5b46,
  barkDeep: 0x422d1c,
  oakDark: 0x523823,
  oakMid: 0x6f4d30,
  oakLight: 0x8f6641,
  plankDeck: 0xa87c50,
  stakeTip: 0xc9a374,
  shingleA: 0x5d432e,
  shingleB: 0x4b3523,
  shingleRidge: 0x362619,
  bannerCrimson: 0x8c2b26,
  bannerOchre: 0xb8822e,
  bannerSlate: 0x394b5e,
  ironDark: 0x292e36,
  ironMid: 0x4b535e,
  bronzeBell: 0xb88b3a,
  lampGlow: 0xfff0c2,
});

const fieldstone = paint('ashlar', PAL.stoneMid);
const rammedEarth = paint('plaster', PAL.earthMid);
const woodShingle = paint('tile', PAL.shingleA);

/**
 * 1. Solid Grounded Fieldstone & Rammed-Earth Glacis Foundation (`minY = -1.0m`).
 */
function buildFoundationAndGlacis(g) {
  // Deep solid fieldstone sub-grade foundation (`y = 0..11`) across full wall footprint
  g.box(12, 0, PLAN_C - 8, PLAN_B + 8, 11, PLAN_D + 12, PAL.stoneDeep, 'ashlar');
  g.box(12, 12, PLAN_C - 6, PLAN_B + 8, 15, PLAN_D + 10, fieldstone, 'ashlar');
  g.box(14, 16, PLAN_C - 4, PLAN_B + 6, 17, PLAN_D + 8, PAL.stoneCap, 'ashlar');

  // Inner cobble muster apron (`y = 18`, `z = PLAN_C - 2..66`)
  g.box(PLAN_A, 18, PLAN_C - 2, PLAN_B, 18, 66, PAL.stoneMid, 'ashlar');

  // Outer stepped stone-and-earth defensive glacis embankment (`z = 66..88`, `y = 18..28`)
  g.box(PLAN_A - 2, 18, 66, PLAN_B + 2, 27, 76, fieldstone, 'ashlar');
  g.box(PLAN_A - 2, 27, 66, PLAN_B + 2, 28, 76, PAL.stoneCap, 'ashlar');
  g.box(PLAN_A - 2, 18, 76, PLAN_B + 2, 23, 82, rammedEarth, 'soil');
  g.box(PLAN_A - 2, 18, 82, PLAN_B + 2, 20, 88, fieldstone, 'ashlar');
}

/**
 * 2. Main Sharpened Log Palisade Wall (`z = 66..74`), Iron-Banded End Bastion Piers,
 *    Archer Mantlet Shields with Arrow Slits, and Outer Chevaux-de-Frise Barricades.
 */
function buildPalisadeAndBastions(g, frames, isLod1, panesRaw, clothRaw) {
  // Two heavy fortified end-bastion piers (`x = PLAN_A..PLAN_A + 12` and `x = PLAN_B - 12..PLAN_B`)
  for (const [bx0, bx1, sideFrame, isWest] of [
    [PLAN_A, PLAN_A + 12, frames.left, true],
    [PLAN_B - 12, PLAN_B, frames.right, false],
  ]) {
    // Stepped fieldstone bastion plinth (`y = 18..34`)
    g.box(bx0 - 2, 18, 40, bx1 + 2, 33, 78, fieldstone, 'ashlar');
    g.box(bx0 - 2, 33, 40, bx1 + 2, 34, 78, PAL.stoneCap, 'ashlar');
    // Heavy cribbed timber bastion blockhouse (`y = 34..78`)
    g.box(bx0, 34, 44, bx1, 76, 75, PAL.oakDark, 'timber');
    g.box(bx0 + 2, 34, 46, bx1 - 2, 76, 73, PAL.oakMid, 'timber');
    // Clear walkable pass-through archway at catwalk level (`y = 51..72, z = 48..64`)
    g.clear(bx0 - 2, 51, 48, bx1 + 2, 70, 64);
    // Heavy oak lintel beam over side catwalk tie-in portal
    g.box(bx0 - 1, 70, 46, bx1 + 1, 74, 66, PAL.barkDeep, 'timber');
    // Triple forged-iron binding hoops wrapping outer & front bastion corners
    for (const hy of [40, 56, 72]) {
      g.box(bx0 - 1, hy, 65, bx1 + 1, hy + 2, 76, PAL.ironDark, MAT_METAL);
      g.box(bx0 - 1, hy, 43, bx1 + 1, hy + 2, 48, PAL.ironDark, MAT_METAL);
    }
    // Crowned timber crenellation merlons on bastion top (`y = 76..86`)
    for (const mz of [44, 56, 68]) {
      g.box(bx0, 76, mz, bx1, 84, mz + 6, PAL.oakDark, 'timber');
      g.box(bx0 + 1, 84, mz + 1, bx1 - 1, 86, mz + 5, PAL.stakeTip, 'timber');
    }
    // Side-face `steppedPier` pilasters for strong left/right relief
    steppedPier(sideFrame, {
      center: 44,
      base: 18,
      spring: 68,
      half: 3,
      stone: PAL.stoneLight,
      trim: PAL.stoneCap,
    });
    steppedPier(sideFrame, {
      center: 73,
      base: 18,
      spring: 72,
      half: 3,
      stone: PAL.stoneLight,
      trim: PAL.stoneCap,
    });
    // Projecting timber buttress struts on outer side face
    const ox = isWest ? bx0 - 3 : bx1 + 1;
    for (const bz of [46, 68]) {
      g.box(ox, 34, bz, ox + 2, 66, bz + 3, PAL.oakMid, 'timber');
      g.box(ox - (isWest ? 1 : 0), 66, bz - 1, ox + 3, 69, bz + 4, PAL.oakDark, 'timber');
    }
    // Bastion side guard banner (`clothParts`)
    if (!isLod1) {
      clothRaw.push({
        position: [toX(isWest ? bx0 - 2.2 : bx1 + 2.2), toY(62), toZ(72)],
        rotation: [0, Math.PI * 0.5, 0],
        size: [0.42, 1.15],
        tint: isWest ? PAL.bannerCrimson : PAL.bannerSlate,
        pin: 'top',
        amplitude: 0.04,
        phase: isWest ? 0.5 : 1.7,
      });
    }
  }

  // Main sharpened vertical log palisade curtain (`x = PLAN_A + 12..PLAN_B - 12`, `z = 67..73`)
  const logHeights = [82, 86, 80, 88, 84, 78, 86, 82];
  let idx = 0;
  for (let lx = PLAN_A + 13; lx <= PLAN_B - 16; lx += 4) {
    const topY = logHeights[idx % logHeights.length];
    const zOff = (idx % 2 === 0) ? 0 : 1;
    const tone = idx % 3 === 0 ? PAL.barkDeep : (idx % 3 === 1 ? PAL.oakDark : PAL.oakMid);
    // Main round-squared log trunk (`4x4`) anchored into stone glacis (`y = 26..topY - 6`)
    g.box(lx, 26, 68 + zOff, lx + 3, topY - 6, 71 + zOff, tone, 'timber');
    // Tapered sharpened stake tip (`2x2` then `1x1` freshly hewn pale wood)
    g.box(lx + 1, topY - 5, 69 + zOff, lx + 2, topY - 2, 70 + zOff, PAL.oakLight, 'timber');
    g.box(lx + 1, topY - 1, 69 + zOff, lx + 2, topY, 70 + zOff, PAL.stakeTip, 'timber');
    idx++;
  }

  // Three heavy horizontal palisade tie-beams with forged-iron strap bolts (`front & inner faces`)
  for (const by of [34, 52, 68]) {
    g.box(PLAN_A + 10, by, 72, PLAN_B - 10, by + 3, 74, PAL.barkDeep, 'timber');
    g.box(PLAN_A + 10, by, 66, PLAN_B - 10, by + 3, 68, PAL.barkDeep, 'timber');
    for (let rx = PLAN_A + 18; rx <= PLAN_B - 18; rx += 12) {
      g.box(rx, by - 1, 73, rx + 2, by + 4, 75, PAL.ironDark, MAT_METAL);
    }
  }

  // Front stone-and-timber buttress pilasters along outer palisade (`x = 48, 82, 116`)
  for (const cx of [48, 82, 116]) {
    steppedPier(frames.front, {
      center: cx,
      base: 18,
      spring: 56,
      half: 3,
      stone: PAL.stoneLight,
      trim: PAL.stoneCap,
    });
  }

  // Timber archer mantlet shields with recessed arrow-slit loopholes (`y = 58..76, z = 73..76`)
  for (const [mx0, mx1] of [[36, 45], [52, 65], [99, 112], [119, 128]]) {
    g.box(mx0, 58, 73, mx1, 76, 75, PAL.oakMid, 'timber');
    g.box(mx0, 58, 75, mx1, 60, 76, PAL.ironDark, MAT_METAL);
    g.box(mx0, 74, 75, mx1, 76, 76, PAL.ironDark, MAT_METAL);
    // Carve crisp central arrow-slit embrasure through mantlet & palisade
    const midM = Math.round((mx0 + mx1) * 0.5);
    g.clear(midM - 1, 61, 67, midM + 1, 73, 76);
    g.box(midM - 2, 61, 75, midM - 2, 73, 76, PAL.ironMid, MAT_METAL);
    g.box(midM + 2, 61, 75, midM + 2, 73, 76, PAL.ironMid, MAT_METAL);
  }

  // Three outer grounded chevaux-de-frise anti-cavalry spiked barricades (`z = 78..88`)
  for (const [cx0, cx1] of [[34, 54], [72, 92], [110, 130]]) {
    // Central horizontal log spine (`y = 24..27, z = 82..84`)
    g.box(cx0, 24, 82, cx1, 27, 84, PAL.oakDark, 'timber');
    // Iron binding collars at both ends
    g.box(cx0 + 2, 23, 81, cx0 + 4, 28, 85, PAL.ironDark, MAT_METAL);
    g.box(cx1 - 4, 23, 81, cx1 - 2, 28, 85, PAL.ironDark, MAT_METAL);
    // Crossed sharpened stakes anchored solidly into the stone glacis (`y = 18..36`)
    for (let sx = cx0 + 3; sx <= cx1 - 3; sx += 5) {
      for (let k = 0; k <= 12; k++) {
        // Forward-leaning spear stake (`z: 78 -> 88`, `y: 18 -> 34`)
        const y1 = 18 + Math.round(k * 1.3);
        const z1 = 78 + Math.round(k * 0.8);
        g.box(sx, y1, z1, sx + 1, y1 + 1, z1 + 1, k >= 10 ? PAL.stakeTip : PAL.oakMid, 'timber');
        // Rear-bracing anchor leg (`z: 86 -> 78`, `y: 18 -> 30`)
        const y2 = 18 + Math.round(k * 1.0);
        const z2 = 86 - Math.round(k * 0.65);
        g.box(sx, y2, z2, sx + 1, y2 + 1, z2 + 1, PAL.barkDeep, 'timber');
      }
    }
  }

  // Front hanging militia war banners & windbreak cloths (`clothParts`)
  if (!isLod1) {
    clothRaw.push({
      position: [toX(48), toY(54), toZ(76.2)],
      rotation: [0, 0, 0],
      size: [0.46, 1.15],
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.3,
    });
    clothRaw.push({
      position: [toX(116), toY(54), toZ(76.2)],
      rotation: [0, 0, 0],
      size: [0.46, 1.15],
      tint: PAL.bannerOchre,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.9,
    });
  }

  // Two front outer guard lanterns flanking the central watch shelter (`x = 64`, `x = 98`)
  for (const lx of [64, 98]) {
    g.box(lx, 66, 74, lx + 2, 68, 78, PAL.ironDark, MAT_METAL); // projecting iron bracket
    g.box(lx, 60, 76, lx + 2, 66, 78, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 61, 77, lx + 1, 64, 77, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({
        position: [toX(lx + 1), toY(62.5), toZ(78.3)],
        rotation: [0, 0, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
      panesRaw.push({
        position: [toX(lx - 0.2), toY(62.5), toZ(77)],
        rotation: [0, Math.PI * 0.5, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
    }
  }
}

/**
 * 3. Walkable Inner Timber Patrol Catwalk (`y = 50`), X-Braced Trestle Bents,
 *    Solid 16-Tread Boarding Staircase, Under-Walkway Arsenal Alcove, and Central Watch Shelter.
 */
function buildCatwalkStairsAndSentryBox(g, frames, isLod1, panesRaw, clothRaw) {
  // Five heavy stone-shoed oak trestle bents supporting the inner patrol catwalk (`z = 42..66`)
  const bents = [34, 58, 82, 106, 130];
  for (const bx of bents) {
    // Stone pier shoe at rear & inner wall
    g.box(bx - 1, 18, 41, bx + 4, 26, 46, fieldstone, 'ashlar');
    g.box(bx - 1, 26, 41, bx + 4, 27, 46, PAL.stoneCap, 'ashlar');
    // Vertical oak trestle post (`y = 27..50`)
    g.box(bx, 27, 42, bx + 3, WALKWAY_Y, 45, PAL.oakDark, 'timber');
    g.box(bx, 27, 63, bx + 3, WALKWAY_Y, 66, PAL.oakDark, 'timber');
    // Transverse tie beam under catwalk (`y = 45..48`) projecting 3 voxels past rear rail
    g.box(bx, 45, 39, bx + 3, 48, 67, PAL.oakDark, 'timber');
    // Diagonal timber X-bracing between rear & front trestle posts (`y = 28..45`)
    for (let k = 0; k <= 16; k++) {
      const y1 = 28 + k;
      const z1 = 45 + Math.round(k * 1.1);
      const z2 = 63 - Math.round(k * 1.1);
      g.box(bx + 1, y1, z1, bx + 2, y1 + 1, z1 + 1, PAL.oakMid, 'timber');
      g.box(bx + 1, y1, z2, bx + 2, y1 + 1, z2 + 1, PAL.oakMid, 'timber');
    }
    // Rear stepped pilaster accents along the walkway piers
    steppedPier(frames.rear, {
      center: bx + 1,
      base: 18,
      spring: 48,
      half: 2,
      stone: PAL.stoneLight,
      trim: PAL.stoneCap,
    });
  }

  // Heavy longitudinal catwalk stringers & plank deck (`y = 48..50, z = 42..66`)
  g.box(PLAN_A + 4, 47, 42, PLAN_B - 4, 49, 45, PAL.oakDark, 'timber');
  g.box(PLAN_A + 4, 47, 63, PLAN_B - 4, 49, 66, PAL.oakDark, 'timber');
  g.box(PLAN_A + 4, 49, 41, PLAN_B - 4, 50, 66, PAL.plankDeck, 'timber');

  // Rear catwalk timber safety balustrade (`z = 41..43, y = 51..64`) on east & west of stair landing
  for (const [rx0, rx1] of [[PLAN_A + 12, 54], [70, PLAN_B - 12]]) {
    g.box(rx0, 62, 41, rx1, 64, 43, PAL.oakDark, 'timber');
    g.box(rx0, 56, 41, rx1, 57, 43, PAL.oakMid, 'timber');
    for (let px = rx0; px <= rx1; px += 6) {
      g.box(px, 51, 41, px + 1, 63, 43, PAL.oakDark, 'timber');
    }
  }

  // Solid 16-tread timber boarding staircase ascending west-to-east (`x = 34..68, z = 25..40`)
  // Grounded stone landing pad at foot of stairs (`x = 28..38, z = 24..40, y = 18..19`)
  g.box(28, 18, 24, 38, 19, 41, paint('ashlar', PAL.stoneCap), 'ashlar');
  const steps = 16;
  for (let s = 0; s < steps; s++) {
    const sx0 = 36 + s * 2;
    const sx1 = sx0 + 2;
    const sy = FLOOR_1_Y + 1 + s * 2; // 19 -> 49
    // Solid stepped plank tread + supporting timber cheek stringers
    g.box(sx0, Math.max(18, sy - 4), 26, sx1, sy, 40, PAL.oakMid, 'timber');
    g.box(sx0, sy, 26, sx1, sy + 1, 40, PAL.plankDeck, 'timber');
    // Stepped handrail along north stair edge (`z = 26..27`)
    g.box(sx0, sy + 1, 26, sx0 + 1, sy + 13, 27, PAL.oakDark, 'timber');
    g.box(sx0, sy + 12, 26, sx1, sy + 14, 27, PAL.barkDeep, 'timber');
  }
  // Solid timber support posts beneath the upper half of the staircase (`x = 52`, `x = 66`)
  g.box(51, 18, 26, 54, 36, 29, PAL.oakDark, 'timber');
  g.box(51, 18, 37, 54, 36, 40, PAL.oakDark, 'timber');
  g.box(65, 18, 26, 68, 49, 29, PAL.oakDark, 'timber');
  g.box(65, 18, 37, 68, 49, 40, PAL.oakDark, 'timber');
  // Top stair landing bridge connecting smoothly into the catwalk (`x = 66..72, z = 26..42, y = 49..50`)
  g.box(65, 47, 26, 72, 49, 42, paint('timber', PAL.oakDark), 'timber');
  g.box(65, 49, 26, 72, 50, 42, paint('timber', PAL.plankDeck), 'timber');

  // Under-walkway east militia arsenal & supply alcove (`x = 92..126, z = 46..62, y = 18..40`)
  // Stacked arrow-quiver supply crates
  g.box(94, 19, 52, 104, 27, 61, PAL.oakMid, 'timber');
  g.box(94, 22, 52, 104, 23, 61, PAL.ironDark, MAT_METAL);
  g.box(96, 28, 53, 103, 34, 60, PAL.plankDeck, 'timber');
  // Iron-banded fire-suppression water barrel
  g.box(110, 19, 54, 116, 30, 60, PAL.oakDark, 'timber');
  g.box(110, 22, 54, 116, 23, 60, PAL.ironDark, MAT_METAL);
  g.box(110, 27, 54, 116, 28, 60, PAL.ironDark, MAT_METAL);
  g.clear(111, 29, 55, 115, 30, 59);
  // Leaning bundle of spare sharpened stakes against inner palisade
  for (let k = 0; k < 3; k++) {
    g.box(120 + k * 2, 19, 60, 121 + k * 2, 42, 62, PAL.oakLight, 'timber');
    g.box(120 + k * 2, 43, 60, 121 + k * 2, 45, 62, PAL.stakeTip, 'timber');
  }

  // Central Shingle-Roofed Sentry Watch Shelter (`x = 68..96, z = 42..70, y = 50..96`)
  for (const [px, pz] of [[68, 42], [94, 42], [68, 66], [94, 66]]) {
    g.box(px, 50, pz, px + 3, 78, pz + 3, PAL.oakDark, 'timber');
    // Knee braces under shelter eaves
    for (let k = 0; k < 7; k++) {
      const dx = px === 68 ? k : -k;
      g.box(px + 1 + dx, 70 + k, pz + 1, px + 2 + dx, 72 + k, pz + 2, PAL.oakMid, 'timber');
    }
  }
  // Shelter eaves plate beams
  g.box(67, 75, 42, 98, 78, 45, PAL.oakDark, 'timber');
  g.box(67, 75, 66, 98, 78, 69, PAL.oakDark, 'timber');
  g.box(68, 75, 42, 71, 78, 69, PAL.oakDark, 'timber');
  g.box(94, 75, 42, 97, 78, 69, PAL.oakDark, 'timber');

  // Bronze alarm gong suspended inside the central sentry shelter (`x = 79..85, y = 63..71, z = 54..56`)
  g.box(82, 71, 55, 82, 76, 55, PAL.ironDark, MAT_METAL);
  g.box(79, 64, 55, 85, 70, 56, PAL.bronzeBell, MAT_METAL);
  g.box(80, 63, 55, 84, 71, 56, PAL.bronzeBell, MAT_METAL);

  // Pitched wood-shingle canopy roof over central sentry shelter (`x = 64..100, z = 38..74`)
  const roofHalf = 19;
  const roofRise = 15;
  for (let dz = 0; dz <= roofHalf; dz++) {
    const ry = 77 + Math.round(((roofHalf - dz) / roofHalf) * roofRise);
    const zN = 56 - dz;
    const zS = 56 + dz;
    g.box(64, ry, zN, 100, ry + 2, zN, woodShingle, 'tile');
    g.box(64, ry, zS, 100, ry + 2, zS, woodShingle, 'tile');
    // Gable timber bargeboards
    g.box(63, ry - 1, zN, 65, ry + 3, zN, PAL.oakDark, 'timber');
    g.box(63, ry - 1, zS, 65, ry + 3, zS, PAL.oakDark, 'timber');
    g.box(99, ry - 1, zN, 101, ry + 3, zN, PAL.oakDark, 'timber');
    g.box(99, ry - 1, zS, 101, ry + 3, zS, PAL.oakDark, 'timber');
  }
  g.box(63, 77 + roofRise + 1, 54, 101, 77 + roofRise + 4, 58, PAL.shingleRidge, 'tile');

  // Two rear sentry shelter lanterns (`x = 70`, `x = 92`, `z = 40`)
  for (const lx of [70, 92]) {
    g.box(lx, 68, 39, lx + 2, 74, 41, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 69, 40, lx + 1, 72, 40, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({
        position: [toX(lx + 1), toY(70.5), toZ(38.7)],
        rotation: [0, 0, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
      panesRaw.push({
        position: [toX(lx - 0.2), toY(70.5), toZ(40)],
        rotation: [0, Math.PI * 0.5, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
    }
  }

  // Two rear militia wind-guard curtains / pennants on sentry shelter (`clothParts`)
  if (!isLod1) {
    clothRaw.push({
      position: [toX(82), toY(71), toZ(41.2)],
      rotation: [0, 0, 0],
      size: [0.95, 0.65],
      tint: PAL.bannerSlate,
      pin: 'top',
      amplitude: 0.035,
      phase: 1.1,
    });
    clothRaw.push({
      position: [toX(82), toY(71), toZ(70.4)],
      rotation: [0, 0, 0],
      size: [0.95, 0.65],
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.4,
    });
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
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

  buildFoundationAndGlacis(g);
  buildPalisadeAndBastions(g, frames, isLod1, panesRaw, clothRaw);
  buildCatwalkStairsAndSentryBox(g, frames, isLod1, panesRaw, clothRaw);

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

  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_palisade_t1_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
  }),
  Object.freeze({
    id: 'sock_palisade_t1_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.9 }) }),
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
      id: 'town_defense_palisade_t1_station',
      kind: 'station',
      domain: 'defense_watchpost',
      socket: 'sock_palisade_t1_station',
      at: Object.freeze([0, 0.9, 0.7]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,7.5,7],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"under_walkway_muster_bay","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.4,"hz":2,"floorY":0,"ceiling":3.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"under_walkway_muster_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"under_walkway_muster_bay","floorId":0,"kind":"hall","x":-1.5585,"z":0,"hx":1.8415,"hz":2,"floorY":0,"ceiling":3.2},{"roomId":"under_walkway_muster_bay_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2}],"connectors":[{"id":"door_alt_under_walkway_muster_bay_alcove","kind":"doorway","from":"under_walkway_muster_bay","to":"under_walkway_muster_bay_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"under_walkway_muster_bay_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"under_walkway_muster_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
