/**
 * Phase 3 (S2_PHASE3) Wave P3B30 Seat 1 - Sharpened Log Palisade Wall (Tier 1)
 * (c7_town_defense_palisade_t1 / 领地城防木栅墙段一阶)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Muster Apron & Defensive Glacis (0.16m): Grounded fieldstone cobble
 *    muster yard (minY = 0, groundOffsetY = 0) with stepped outer stone-and-earth
 *    defensive glacis embankment and three grounded chevaux-de-frise spiked barricades.
 *  - Sharpened Log Palisade Curtain & End Bastion Piers: Staggered sharpened oak
 *    logs bound by triple forged-iron strapped tie-beams, iron-rimmed archer mantlet
 *    shields with recessed arrow-slit loopholes, and two cribbed timber-and-stone
 *    end-bastion piers with clearBox-excavated catwalk pass-through archways.
 *  - Continuous 1:2 Timber Boarding Staircase & Elevated Patrol Catwalk (2.72m):
 *    Wide 32-step 1:2 boarding staircase ascending smoothly from the inner cobble
 *    apron (0.16m) to the elevated timber patrol catwalk (2.72m, >= 2.0m headroom
 *    throughout), supported by stone-shoed oak trestle bents with an under-walkway
 *    militia arsenal bay (arrow crates, fire-water barrel, spare sharpened stakes).
 *  - Central Shingle Sentry Watchpost, Swinging Alarm Gong & Night Braziers:
 *    Pitched wood-shingle watch shelter housing a suspended bronze alarm gong
 *    (named child mesh palisade_watch_alarm_gong driven by kineticParts hinge),
 *    flanked by twin glowing patrol braziers, forged-iron guard wall lanterns
 *    (glassPanes + emissive_lamp), and wind-swaying militia banners (clothParts).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_palisade_t1';

const VS = 0.08;
const W = 152;
const H = 112;
const D = 96;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 14;
const PLAN_B = 138;
const PLAN_C = 14;
const PLAN_D = 76;
const MID_X = 76;
const MID_Z = 45;

const GRADE = 0;
const FLOOR1_TOP = 2;      // 0.16m inner cobble muster apron
const WALKWAY_SLAB_Y0 = 32;
const WALKWAY_SLAB_Y1 = 33;
const WALKWAY_TOP = 34;    // 2.72m elevated timber patrol catwalk
const PLATE = 64;          // 5.12m sentry shelter eaves plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_GONG = 'palisade_watch_alarm_gong';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR1_TOP);
const WALKWAY_M = toY(WALKWAY_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((WALKWAY_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - WALKWAY_TOP) * VS).toFixed(4);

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
  paletteKey: 'territory_frontier_oak_fieldstone_iron',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(17 * VS).toFixed(4),
  doorH: +(27 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'inner_muster_stair_entry',
      side: 'rear',
      x: toX(24),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_catwalk_archway',
      side: 'left',
      x: toX(PLAN_A),
      y: WALKWAY_M,
      z: toZ(52),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(27 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_catwalk_archway',
      side: 'right',
      x: toX(PLAN_B),
      y: WALKWAY_M,
      z: toZ(52),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(27 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'inner_boarding_stair_1to2',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(26) }),
      end: Object.freeze({ x: toX(92), y: WALKWAY_M, z: toZ(26) }),
      widthM: +(17 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'under_walkway_muster_bay',
      name: '栈道底层备战储物廊',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(WALKWAY_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(40) }),
        max: Object.freeze({ x: toX(126), y: toY(WALKWAY_SLAB_Y0), z: toZ(64) }),
      }),
    }),
    Object.freeze({
      id: 'upper_patrol_catwalk',
      name: '内侧木构巡逻马道',
      floor: 1,
      floorY: WALKWAY_M,
      ceilingY: toY(PLATE + 14),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALKWAY_M, z: toZ(40) }),
        max: Object.freeze({ x: toX(132), y: toY(PLATE + 14), z: toZ(64) }),
      }),
    }),
    Object.freeze({
      id: 'central_sentry_watchpost',
      name: '中段遮雨哨台',
      floor: 1,
      floorY: WALKWAY_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(64), y: WALKWAY_M, z: toZ(40) }),
        max: Object.freeze({ x: toX(88), y: PLATE_M, z: toZ(66) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_arsenal_crate_bay', role: 'arsenal', x: toX(112), y: FLOOR1_M, z: toZ(58) }),
    Object.freeze({ id: 'central_watch_alarm_gong', role: 'signal', x: toX(76), y: WALKWAY_M, z: toZ(52) }),
    Object.freeze({ id: 'west_patrol_brazier', role: 'hearth', x: toX(36), y: WALKWAY_M, z: toZ(61) }),
    Object.freeze({ id: 'east_patrol_brazier', role: 'hearth', x: toX(116), y: WALKWAY_M, z: toZ(61) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_GONG,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(76), toY(62), toZ(52.5)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'west_catwalk_portal_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A + 6), y: WALKWAY_M, z: toZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A), y: WALKWAY_M, z: toZ(52) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A + 14), y: WALKWAY_M, z: toZ(52) }) }),
    }),
    Object.freeze({
      id: 'east_catwalk_portal_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 6), y: WALKWAY_M, z: toZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: WALKWAY_M, z: toZ(52) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - 14), y: WALKWAY_M, z: toZ(52) }) }),
    }),
    Object.freeze({
      id: 'watch_alarm_gong_socket',
      part: MAT_GONG,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(76), y: WALKWAY_M, z: toZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(76), y: toY(53), z: toZ(52.5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(76), y: WALKWAY_M, z: toZ(46) }) }),
    }),
    Object.freeze({
      id: 'muster_arsenal_crates_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: FLOOR1_M, z: toZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: FLOOR1_M, z: toZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: FLOOR1_M, z: toZ(48) }) }),
    }),
    Object.freeze({
      id: 'catwalk_brazier_lights_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: WALKWAY_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: toY(42), z: toZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: WALKWAY_M, z: toZ(52) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_catwalk_portal',
      kind: 'door',
      socket: 'west_catwalk_portal_socket',
      at: Object.freeze([toX(PLAN_A), WALKWAY_M, toZ(52)]),
    }),
    Object.freeze({
      id: 'east_catwalk_portal',
      kind: 'door',
      socket: 'east_catwalk_portal_socket',
      at: Object.freeze([toX(PLAN_B), WALKWAY_M, toZ(52)]),
    }),
    Object.freeze({
      id: 'watch_alarm_gong',
      kind: 'control',
      socket: 'watch_alarm_gong_socket',
      node: MAT_GONG,
      at: Object.freeze([toX(76), toY(53), toZ(52.5)]),
    }),
    Object.freeze({
      id: 'muster_arsenal_crates',
      kind: 'storage',
      socket: 'muster_arsenal_crates_socket',
      accepts: Object.freeze(['ammo', 'weapon', 'supply']),
      slots: 12,
      at: Object.freeze([toX(108), FLOOR1_M, toZ(56)]),
    }),
    Object.freeze({
      id: 'catwalk_brazier_lights',
      kind: 'light',
      socket: 'catwalk_brazier_lights_socket',
      at: Object.freeze([toX(36), toY(42), toZ(61)]),
    }),
  ]),
});

// Frontier Territory Palisade Palette (coarse oak, rammed earth, fieldstone, dark forged iron)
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
  bronzeGong: 0xc4933f,
  emberGlow: 0xff8c2b,
  lampGlow: 0xfff0c2,
});

function fieldstone(x, y, z) {
  const h = (((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) % 3;
  if (h === 0) return PAL.stoneDeep;
  if (h === 1) return PAL.stoneMid;
  return PAL.stoneLight;
}

function rammedEarth(x, y, z) {
  return ((((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1) === 0
    ? PAL.earthDark
    : PAL.earthMid;
}

function woodShingle(x, y, _z) {
  return ((((y / 2) | 0) + ((x / 6) | 0)) & 1) === 0
    ? PAL.shingleA
    : PAL.shingleB;
}

/**
 * 1. Grounded Cobble Muster Apron (y = 0..1) & Stepped Outer Glacis Embankment.
 */
function buildFoundationAndGlacis(g) {
  // Full grounded cobble & fieldstone apron (`y = 0..1`, minY = 0)
  g.box(10, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 12, PAL.stoneDeep);
  g.box(12, 1, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 10, fieldstone);

  // Inner cobble muster apron border trim (`y = 1`, `z = PLAN_C..64`)
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 1, 64, PAL.stoneMid);

  // Outer stepped stone-and-earth defensive glacis embankment (`z = 64..86`, `y = 2..11`)
  g.box(PLAN_A - 2, 2, 64, PLAN_B + 2, 9, 73, fieldstone);
  g.box(PLAN_A - 2, 10, 64, PLAN_B + 2, 11, 73, PAL.stoneCap);
  g.box(PLAN_A - 2, 2, 74, PLAN_B + 2, 6, 80, rammedEarth);
  g.box(PLAN_A - 2, 2, 81, PLAN_B + 2, 3, 86, fieldstone);
}

/**
 * 2. Main Sharpened Log Palisade Wall, Iron-Banded End Bastions,
 *    Archer Mantlet Shields with Arrow Slits, and Chevaux-de-Frise Barricades.
 */
function buildPalisadeAndBastions(g, isLod1) {
  // Two fortified end-bastion piers (`x = 14..26` and `x = 126..138`)
  for (const [bx0, bx1, isWest] of [
    [PLAN_A, PLAN_A + 12, true],
    [PLAN_B - 12, PLAN_B, false],
  ]) {
    // Stepped fieldstone bastion plinth (`y = 2..17`)
    g.box(bx0 - 2, 2, 39, bx1 + 2, 15, 75, fieldstone);
    g.box(bx0 - 2, 16, 39, bx1 + 2, 17, 75, PAL.stoneCap);

    // Heavy cribbed timber bastion blockhouse (`y = 18..68`)
    g.box(bx0, 18, 40, bx1, 68, 72, PAL.oakDark);
    g.box(bx0 + 2, 18, 42, bx1 - 2, 68, 70, PAL.oakMid);

    // Clear walkable pass-through archway at catwalk level (`y = 34..60`, `z = 44..60`)
    g.clearBox(bx0 - 2, WALKWAY_TOP, 44, bx1 + 2, 60, 60);
    // Solid catwalk plank deck continuing cleanly through the bastion portal (`y = 32..33`)
    g.box(bx0 - 1, WALKWAY_SLAB_Y0, 42, bx1 + 1, WALKWAY_SLAB_Y1, 62, PAL.plankDeck);

    // Heavy oak lintel beam over side catwalk portal (`y = 61..64`)
    g.box(bx0 - 1, 61, 42, bx1 + 1, 64, 62, PAL.barkDeep);

    // Triple forged-iron binding hoops wrapping bastion outer & front faces
    for (const hy of [22, 40, 58]) {
      g.box(bx0 - 1, hy, 63, bx1 + 1, hy + 1, 73, PAL.ironDark, MAT_METAL);
      g.box(bx0 - 1, hy, 39, bx1 + 1, hy + 1, 43, PAL.ironDark, MAT_METAL);
    }

    // Crowned timber crenellation merlons on bastion top (`y = 69..76`)
    for (const mz of [41, 53, 65]) {
      g.box(bx0, 69, mz, bx1, 74, mz + 6, PAL.oakDark);
      g.box(bx0 + 1, 75, mz + 1, bx1 - 1, 76, mz + 5, PAL.stakeTip);
    }

    // Outer side timber buttress struts (flush face-to-face)
    const ox0 = isWest ? bx0 - 2 : bx1 + 1;
    const ox1 = isWest ? bx0 - 1 : bx1 + 2;
    for (const bz of [43, 66]) {
      g.box(ox0, 18, bz, ox1, 56, bz + 3, PAL.oakMid);
      g.box(ox0, 57, bz - 1, ox1, 59, bz + 4, PAL.oakDark);
    }
  }

  // Main sharpened vertical log palisade curtain (`x = 26..126`, `z = 65..70`)
  const logHeights = [72, 76, 70, 78, 74, 68, 76, 72];
  let idx = 0;
  for (let lx = PLAN_A + 13; lx <= PLAN_B - 16; lx += 4) {
    const topY = logHeights[idx % logHeights.length];
    const zOff = idx % 2 === 0 ? 0 : 1;
    const tone = idx % 3 === 0 ? PAL.barkDeep : (idx % 3 === 1 ? PAL.oakDark : PAL.oakMid);
    // Log trunk anchored into stone glacis (`y = 10..topY - 5`)
    g.box(lx, 10, 65 + zOff, lx + 3, topY - 5, 68 + zOff, tone);
    // Tapered freshly hewn stake tip
    g.box(lx + 1, topY - 4, 66 + zOff, lx + 2, topY - 2, 67 + zOff, PAL.oakLight);
    g.box(lx + 1, topY - 1, 66 + zOff, lx + 2, topY, 67 + zOff, PAL.stakeTip);
    idx += 1;
  }

  // Three heavy horizontal palisade tie-beams with forged-iron strap bolts
  for (const by of [18, 36, 54]) {
    g.box(PLAN_A + 11, by, 69, PLAN_B - 11, by + 2, 71, PAL.barkDeep);
    g.box(PLAN_A + 11, by, 64, PLAN_B - 11, by + 2, 65, PAL.barkDeep);
    if (!isLod1) {
      for (let rx = PLAN_A + 18; rx <= PLAN_B - 18; rx += 12) {
        g.box(rx, by - 1, 70, rx + 1, by + 3, 72, PAL.ironDark, MAT_METAL);
      }
    }
  }

  // Front stepped fieldstone buttress pilasters along outer palisade (`x = 46, 76, 106`)
  for (const cx of [46, 76, 106]) {
    g.box(cx - 3, 2, 70, cx + 3, 24, 74, fieldstone);
    g.box(cx - 2, 25, 70, cx + 2, 42, 73, PAL.stoneLight);
    g.box(cx - 2, 43, 70, cx + 2, 44, 73, PAL.stoneCap);
  }

  // Timber archer mantlet shields with recessed arrow-slit loopholes (`y = 44..61, z = 70..72`)
  for (const [mx0, mx1] of [[32, 41], [51, 61], [91, 101], [111, 120]]) {
    g.box(mx0, 44, 70, mx1, 61, 72, PAL.oakMid);
    g.box(mx0, 44, 72, mx1, 45, 73, PAL.ironDark, MAT_METAL);
    g.box(mx0, 60, 72, mx1, 61, 73, PAL.ironDark, MAT_METAL);
    const midM = Math.round((mx0 + mx1) * 0.5);
    g.clearBox(midM - 1, 47, 65, midM + 1, 58, 73);
    g.box(midM - 2, 47, 72, midM - 2, 58, 73, PAL.ironMid, MAT_METAL);
    g.box(midM + 2, 47, 72, midM + 2, 58, 73, PAL.ironMid, MAT_METAL);
  }

  // Three outer grounded chevaux-de-frise anti-cavalry spiked barricades (`z = 76..85`)
  for (const [cx0, cx1] of [[30, 50], [66, 86], [102, 122]]) {
    // Horizontal timber spine (`y = 9..11, z = 80..82`)
    g.box(cx0, 9, 80, cx1, 11, 82, PAL.oakDark);
    // Grounded support feet beneath spine
    g.box(cx0 + 2, 2, 80, cx0 + 4, 8, 82, PAL.barkDeep);
    g.box(cx1 - 4, 2, 80, cx1 - 2, 8, 82, PAL.barkDeep);
    // Forged-iron binding collars
    g.box(cx0 + 2, 8, 79, cx0 + 4, 12, 83, PAL.ironDark, MAT_METAL);
    g.box(cx1 - 4, 8, 79, cx1 - 2, 12, 83, PAL.ironDark, MAT_METAL);
    // Crossed sharpened stakes anchored solidly into stone glacis (2x2x2 contiguous steps)
    for (let sx = cx0 + 4; sx <= cx1 - 5; sx += 6) {
      for (let k = 0; k <= 10; k += 1) {
        const y1 = 4 + Math.round(k * 1.4);
        const z1 = 76 + Math.round(k * 0.9);
        g.box(sx, y1, z1, sx + 1, y1 + 1, z1 + 1, k >= 8 ? PAL.stakeTip : PAL.oakMid);
        const y2 = 4 + Math.round(k * 1.1);
        const z2 = 85 - Math.round(k * 0.8);
        g.box(sx, y2, z2, sx + 1, y2 + 1, z2 + 1, PAL.barkDeep);
      }
    }
  }

  // Two front outer forged-iron wall lanterns flanking the central sentry shelter (`x = 58`, `x = 92`)
  for (const lx of [58, 92]) {
    g.box(lx, 53, 70, lx + 2, 54, 74, PAL.ironDark, MAT_METAL);
    g.box(lx, 47, 72, lx + 2, 53, 74, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 48, 73, lx + 1, 51, 73, PAL.lampGlow, MAT_LAMP);
  }
}

/**
 * 3. Elevated Timber Patrol Catwalk (y = 34 / 2.72m), X-Braced Trestle Bents,
 *    Continuous 1:2 Boarding Staircase (0.16m -> 2.72m), Arsenal Alcove,
 *    Night Patrol Braziers, and Central Shingle Sentry Watch Shelter + Alarm Gong.
 */
function buildCatwalkStairsAndSentryBox(g, isLod1) {
  // Five heavy stone-shoed oak trestle bents supporting the inner patrol catwalk (`z = 40..64`)
  const bents = [30, 52, 76, 100, 122];
  for (const bx of bents) {
    // Stone pier shoe at rear trestle post
    g.box(bx - 1, 2, 39, bx + 4, 8, 44, fieldstone);
    g.box(bx - 1, 9, 39, bx + 4, 9, 44, PAL.stoneCap);
    // Vertical oak trestle posts (`y = 10..32` rear, `y = 2..32` front against palisade)
    g.box(bx, 10, 40, bx + 3, WALKWAY_SLAB_Y0, 43, PAL.oakDark);
    g.box(bx, 2, 61, bx + 3, WALKWAY_SLAB_Y0, 64, PAL.oakDark);
    // Transverse tie beam under catwalk (`y = 29..31`) projecting slightly past rear rail
    g.box(bx, 29, 38, bx + 3, 31, 65, PAL.oakDark);
    // Upper diagonal knee braces (`y = 23..28`) leaving >= 2.0m clear headroom in the muster aisle
    for (let k = 0; k < 6; k += 1) {
      g.box(bx + 1, 23 + k, 44 + k, bx + 2, 24 + k, 45 + k, PAL.oakMid);
      g.box(bx + 1, 23 + k, 60 - k, bx + 2, 24 + k, 61 - k, PAL.oakMid);
    }
  }

  // Longitudinal catwalk stringers & solid plank deck (`y = 32..33`, top = 34 = 2.72m)
  g.box(PLAN_A + 4, 30, 40, PLAN_B - 4, 31, 43, PAL.oakDark);
  g.box(PLAN_A + 4, 30, 61, PLAN_B - 4, 31, 64, PAL.oakDark);
  g.box(PLAN_A + 4, WALKWAY_SLAB_Y0, 40, PLAN_B - 4, WALKWAY_SLAB_Y1, 64, PAL.plankDeck);

  // Rear catwalk timber safety balustrade (`z = 40..41, y = 34..45`), open at stair landing (`x = 92..105`)
  for (const [rx0, rx1] of [[PLAN_A + 13, 91], [106, PLAN_B - 13]]) {
    g.box(rx0, 44, 40, rx1, 45, 41, PAL.oakDark);
    g.box(rx0, 39, 40, rx1, 40, 41, PAL.oakMid);
    for (let px = rx0; px <= rx1; px += 6) {
      g.box(px, 34, 40, px + 1, 44, 41, PAL.oakDark);
    }
  }

  // Continuous 32-step 1:2 Timber Boarding Staircase ascending West-to-East (`x = 28..92, z = 20..36`)
  // Grounded stone-and-timber boarding pad at stair foot (`x = 18..28, z = 19..37, y = 1..1`)
  g.box(18, 1, 19, 28, 1, 37, PAL.stoneCap);

  const totalSteps = WALKWAY_TOP - FLOOR1_TOP; // 32 steps -> exact 1:2 slope (1v rise / 2v run)
  for (let s = 0; s < totalSteps; s += 1) {
    const sx0 = 28 + s * 2;
    const sx1 = sx0 + 2; // 1-voxel overlap ensures seamless solid stringer connectivity
    const sy = FLOOR1_TOP + s; // top of step s is sy -> s=0 at y=2, s=31 at y=33 (matches WALKWAY_SLAB_Y1)
    const baseY = Math.max(2, sy - 3);
    // Solid timber cheek beam & plank tread (`z = 20..36`, 17v = 1.36m walkable width)
    g.box(sx0, baseY, 20, sx1, Math.max(baseY, sy - 1), 36, PAL.oakMid);
    g.box(sx0, sy, 20, sx1, sy, 36, PAL.plankDeck);
    // Stepped outer North handrail (`z = 20..21`)
    if (s % 4 === 0 || s === totalSteps - 1) {
      g.box(sx0, sy + 1, 20, sx0 + 1, sy + 11, 21, PAL.oakDark);
    }
    g.box(sx0, sy + 10, 20, sx1, sy + 11, 21, PAL.barkDeep);
  }

  // Grounded oak support trestle posts under the ascending staircase (`x = 46, 68, 90`)
  for (const [px, topPostY] of [[46, 10], [68, 21], [90, 32]]) {
    g.box(px, 2, 20, px + 2, topPostY, 22, PAL.oakDark);
    g.box(px, 2, 34, px + 2, topPostY, 36, PAL.oakDark);
    g.box(px, topPostY - 2, 20, px + 2, topPostY, 36, PAL.oakMid);
  }

  // Top stair landing bridge connecting smoothly into the elevated catwalk (`x = 92..105, z = 20..40`)
  g.box(92, 30, 20, 105, 31, 40, PAL.oakDark);
  g.box(92, WALKWAY_SLAB_Y0, 20, 105, WALKWAY_SLAB_Y1, 40, PAL.plankDeck);
  // Support posts under east corner of top stair landing (`x = 103..105`)
  g.box(103, 2, 20, 105, 31, 22, PAL.oakDark);
  g.box(103, 2, 36, 105, 31, 38, PAL.oakDark);
  // Safety railing along North & East edges of top stair landing
  g.box(92, 44, 20, 105, 45, 21, PAL.oakDark);
  g.box(104, 44, 20, 105, 45, 40, PAL.oakDark);
  for (const [px, pz] of [[92, 20], [98, 20], [104, 20], [104, 27], [104, 34], [104, 39]]) {
    g.box(px, 34, pz, px + 1, 44, pz + 1, PAL.oakDark);
  }

  // Under-walkway East militia arsenal & supply alcove (`x = 102..120, z = 54..62, y = 2..20`)
  // Stacked arrow-quiver supply crates
  g.box(103, 2, 55, 111, 9, 62, PAL.oakMid);
  g.box(103, 5, 55, 111, 6, 62, PAL.ironDark, MAT_METAL);
  g.box(104, 10, 56, 110, 15, 61, PAL.plankDeck);
  // Iron-banded fire-suppression water barrel (dry hollow rim)
  g.box(113, 2, 56, 118, 11, 61, PAL.oakDark);
  g.box(113, 4, 56, 118, 5, 61, PAL.ironDark, MAT_METAL);
  g.box(113, 8, 56, 118, 9, 61, PAL.ironDark, MAT_METAL);
  g.clearBox(114, 10, 57, 117, 11, 60);
  // Leaning spare sharpened stakes against inner palisade
  for (let k = 0; k < 3; k += 1) {
    g.box(96 + k * 2, 2, 61, 97 + k * 2, 22, 62, PAL.oakLight);
    g.box(96 + k * 2, 23, 61, 97 + k * 2, 25, 62, PAL.stakeTip);
  }

  // Two night patrol fire-braziers on the elevated catwalk (`x = 35..38` and `x = 114..117`, `z = 60..63`)
  for (const bx of [35, 114]) {
    // Stone hearth slab + forged-iron brazier pedestal & cage
    g.box(bx - 1, 34, 59, bx + 4, 34, 63, PAL.stoneCap);
    g.box(bx + 1, 35, 60, bx + 2, 39, 62, PAL.ironDark, MAT_METAL);
    g.box(bx, 40, 59, bx + 3, 42, 63, PAL.ironDark, MAT_METAL);
    // Glowing night ember core (`emissive_lamp`)
    g.box(bx + 1, 41, 60, bx + 2, 43, 62, PAL.emberGlow, MAT_LAMP);
    g.box(bx + 1, 44, 61, bx + 2, 44, 61, PAL.lampGlow, MAT_LAMP);
  }

  // Central Shingle-Roofed Sentry Watch Shelter (`x = 64..88, z = 40..66, y = 34..84`)
  for (const [px, pz] of [[64, 40], [86, 40], [64, 63], [86, 63]]) {
    g.box(px, WALKWAY_TOP, pz, px + 2, PLATE, pz + 2, PAL.oakDark);
    // Knee braces under shelter eaves
    for (let k = 0; k < 5; k += 1) {
      const dx = px === 64 ? k : -k;
      g.box(px + 1 + dx, PLATE - 7 + k, pz + 1, px + 2 + dx, PLATE - 6 + k, pz + 2, PAL.oakMid);
    }
  }
  // Shelter eaves plate beams (`y = 62..64`)
  g.box(63, 62, 40, 89, PLATE, 42, PAL.oakDark);
  g.box(63, 62, 63, 89, PLATE, 65, PAL.oakDark);
  g.box(64, 62, 40, 66, PLATE, 65, PAL.oakDark);
  g.box(86, 62, 40, 88, PLATE, 65, PAL.oakDark);
  // Central tie beam carrying the suspended bronze alarm gong (`z = 51..53`)
  g.box(66, 62, 51, 86, PLATE, 53, PAL.oakDark);

  // Suspended bronze alarm gong (named child mesh `palisade_watch_alarm_gong`, kinetic hinge)
  g.box(76, 56, 52, 76, 62, 53, PAL.ironDark, MAT_GONG);
  g.box(74, 50, 52, 78, 55, 53, PAL.bronzeGong, MAT_GONG);
  g.box(75, 49, 52, 77, 56, 53, PAL.bronzeGong, MAT_GONG);

  // Thick 3-voxel pitched wood-shingle gable roof over sentry shelter (`x = 60..92, z = 37..68`)
  const roofHalf = 16;
  const roofRise = 14;
  for (let dz = 0; dz <= roofHalf; dz += 1) {
    const ry = PLATE + 1 + Math.round(((roofHalf - dz) / roofHalf) * roofRise);
    const zN = 52 - dz;
    const zS = 53 + dz;
    g.box(60, ry, zN, 92, ry + 2, zN, woodShingle);
    g.box(60, ry, zS, 92, ry + 2, zS, woodShingle);
    if (!isLod1) {
      g.box(59, ry - 1, zN, 60, ry + 2, zN, PAL.oakDark);
      g.box(59, ry - 1, zS, 60, ry + 2, zS, PAL.oakDark);
      g.box(92, ry - 1, zN, 93, ry + 2, zN, PAL.oakDark);
      g.box(92, ry - 1, zS, 93, ry + 2, zS, PAL.oakDark);
    }
  }
  g.box(59, PLATE + roofRise + 2, 51, 93, PLATE + roofRise + 4, 54, PAL.shingleRidge);

  // Two rear sentry shelter guard lanterns (`x = 65`, `x = 85`, `z = 38..39`, flush with shelter posts)
  for (const lx of [65, 85]) {
    g.box(lx, 54, 38, lx + 2, 59, 40, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 55, 39, lx + 1, 57, 39, PAL.lampGlow, MAT_LAMP);
  }
}

function buildGlassPanes() {
  const panes = [];
  // Front outer wall lantern panes (`x = 58, 92`)
  for (const lx of [58, 92]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(lx + 1), toY(50), toZ(74.3)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([0.16, 0.28]),
        tint: 0xffe4a8,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx - 0.2), toY(50), toZ(73)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([0.16, 0.28]),
        tint: 0xffe4a8,
      })
    );
  }
  // Rear sentry shelter lantern panes (`x = 65, 85`)
  for (const lx of [65, 85]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(lx + 1), toY(56.5), toZ(37.7)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([0.16, 0.26]),
        tint: 0xffe4a8,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx - 0.2), toY(56.5), toZ(39)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([0.16, 0.26]),
        tint: 0xffe4a8,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'palisade_front_banner_west',
      position: Object.freeze([toX(46), toY(42), toZ(74.4)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.18]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'palisade_front_banner_east',
      position: Object.freeze([toX(106), toY(42), toZ(74.4)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.18]),
      tint: PAL.bannerOchre,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 1.85,
    }),
    Object.freeze({
      name: 'bastion_side_banner_west',
      position: Object.freeze([toX(PLAN_A - 2.3), toY(52), toZ(67)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([0.44, 1.12]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 0.9,
    }),
    Object.freeze({
      name: 'bastion_side_banner_east',
      position: Object.freeze([toX(PLAN_B + 2.3), toY(52), toZ(67)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([0.44, 1.12]),
      tint: PAL.bannerSlate,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 2.3,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndGlacis(g);
  buildPalisadeAndBastions(g, isLod1);
  buildCatwalkStairsAndSentryBox(g, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.oakMid, 1.0);

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
