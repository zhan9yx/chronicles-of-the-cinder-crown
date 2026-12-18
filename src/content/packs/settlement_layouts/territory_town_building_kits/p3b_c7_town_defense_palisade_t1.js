/**
 * Phase 3 (Wave U1F13 Variant B 0.0625m) Building Upgrade - Sharpened Log Palisade Wall (Tier 1)
 * (c7_town_defense_palisade_t1 / 领地城防木栅墙段一阶)
 *
 * Independent standalone Voxel V3 architecture module (`VS = 0.0625m`, grounded at `minY = 0`):
 *  - Ground Muster Apron & Defensive Glacis (0.1875m): Grounded fieldstone cobble
 *    muster yard (minY = 0, groundOffsetY = 0) with stepped outer stone-and-earth
 *    defensive glacis embankment and three grounded chevaux-de-frise spiked barricades.
 *  - Sharpened Log Palisade Curtain & End Bastion Piers: Staggered sharpened oak
 *    logs bound by triple forged-iron strapped tie-beams, iron-rimmed archer mantlet
 *    shields with recessed arrow-slit loopholes, 6.25cm stepped fieldstone pilasters
 *    (`steppedPier`), and two cribbed timber-and-stone end-bastion piers with
 *    `archRing`-framed, clearBox-excavated catwalk pass-through archways.
 *  - Continuous 1:2 Timber Boarding Staircase & Elevated Patrol Catwalk (2.75m):
 *    Wide 1:2 boarding staircase ascending smoothly from the inner cobble apron
 *    to the elevated timber patrol catwalk (>= 2.0m headroom throughout), supported
 *    by stone-shoed oak trestle bents with an under-walkway militia arsenal bay
 *    (arrow crates, fire-water barrel, spare sharpened stakes).
 *  - Central Shingle Sentry Watchpost, Swinging Alarm Gong & Night Braziers:
 *    Pitched wood-shingle watch shelter housing a suspended bronze alarm gong
 *    (named child mesh palisade_watch_alarm_gong driven by kineticParts hinge),
 *    flanked by twin glowing patrol braziers, forged-iron guard wall lanterns
 *    (glassPanes + emissive_lamp), and wind-swaying militia banners (clothParts).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_palisade_t1';

const VS = 0.0625;
const S = 1.28; // 0.08 / 0.0625
const sc = (n) => Math.round(n * S);

const W = 196;
const H = 144;
const D = 124;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = sc(14); // 18
const PLAN_B = sc(138); // 177
const PLAN_C = sc(14); // 18
const PLAN_D = sc(76); // 97
const MID_X = sc(76); // 97
const MID_Z = sc(45); // 58

const GRADE = 0;
const FLOOR1_TOP = sc(2);        // 3 -> 0.1875m inner cobble muster apron
const WALKWAY_SLAB_Y0 = sc(32);  // 41
const WALKWAY_SLAB_Y1 = sc(33);  // 42
const WALKWAY_TOP = sc(34);      // 44 -> 2.75m elevated timber patrol catwalk
const PLATE = sc(64);            // 82 -> 5.125m sentry shelter eaves plate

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
  voxelSizeMeters: VS,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城防木栅墙段一阶',
  nameEn: 'Sharpened Log Palisade Wall',
  buildingRole: 'territory_palisade_wall_t1',
  tier: 1,
  voxelSizeMeters: VS,
  paletteKey: 'territory_frontier_oak_fieldstone_iron',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(sc(17) * VS).toFixed(4),
  doorH: +(sc(27) * VS).toFixed(4),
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
      x: toX(sc(24)),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(sc(20) * VS).toFixed(4),
      clearHeightM: +(sc(30) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_catwalk_archway',
      side: 'left',
      x: toX(PLAN_A),
      y: WALKWAY_M,
      z: toZ(sc(52)),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(27) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_catwalk_archway',
      side: 'right',
      x: toX(PLAN_B),
      y: WALKWAY_M,
      z: toZ(sc(52)),
      clearWidthM: +(sc(17) * VS).toFixed(4),
      clearHeightM: +(sc(27) * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'inner_boarding_stair_1to2',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(sc(28)), y: FLOOR1_M, z: toZ(sc(26)) }),
      end: Object.freeze({ x: toX(sc(92)), y: WALKWAY_M, z: toZ(sc(26)) }),
      widthM: +(sc(17) * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(sc(26)), y: FLOOR1_M, z: toZ(sc(40)) }),
        max: Object.freeze({ x: toX(sc(126)), y: toY(WALKWAY_SLAB_Y0), z: toZ(sc(64)) }),
      }),
    }),
    Object.freeze({
      id: 'upper_patrol_catwalk',
      name: '内侧木构巡逻马道',
      floor: 1,
      floorY: WALKWAY_M,
      ceilingY: toY(PLATE + sc(14)),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(sc(20)), y: WALKWAY_M, z: toZ(sc(40)) }),
        max: Object.freeze({ x: toX(sc(132)), y: toY(PLATE + sc(14)), z: toZ(sc(64)) }),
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
        min: Object.freeze({ x: toX(sc(64)), y: WALKWAY_M, z: toZ(sc(40)) }),
        max: Object.freeze({ x: toX(sc(88)), y: PLATE_M, z: toZ(sc(66)) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_arsenal_crate_bay', role: 'arsenal', x: toX(sc(112)), y: FLOOR1_M, z: toZ(sc(58)) }),
    Object.freeze({ id: 'central_watch_alarm_gong', role: 'signal', x: toX(MID_X), y: WALKWAY_M, z: toZ(sc(52)) }),
    Object.freeze({ id: 'west_patrol_brazier', role: 'hearth', x: toX(sc(36)), y: WALKWAY_M, z: toZ(sc(61)) }),
    Object.freeze({ id: 'east_patrol_brazier', role: 'hearth', x: toX(sc(116)), y: WALKWAY_M, z: toZ(sc(61)) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_GONG,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(sc(62)), toZ(sc(52) + 0.5)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A + sc(6)), y: WALKWAY_M, z: toZ(sc(52)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A), y: WALKWAY_M, z: toZ(sc(52)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_A + sc(14)), y: WALKWAY_M, z: toZ(sc(52)) }) }),
    }),
    Object.freeze({
      id: 'east_catwalk_portal_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - sc(6)), y: WALKWAY_M, z: toZ(sc(52)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B), y: WALKWAY_M, z: toZ(sc(52)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PLAN_B - sc(14)), y: WALKWAY_M, z: toZ(sc(52)) }) }),
    }),
    Object.freeze({
      id: 'watch_alarm_gong_socket',
      part: MAT_GONG,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: WALKWAY_M, z: toZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(sc(53)), z: toZ(sc(52) + 0.5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: WALKWAY_M, z: toZ(sc(46)) }) }),
    }),
    Object.freeze({
      id: 'muster_arsenal_crates_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(108)), y: FLOOR1_M, z: toZ(sc(50)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(108)), y: FLOOR1_M, z: toZ(sc(56)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(108)), y: FLOOR1_M, z: toZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'catwalk_brazier_lights_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: WALKWAY_M, z: toZ(sc(54)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: toY(sc(42)), z: toZ(sc(61)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(36)), y: WALKWAY_M, z: toZ(sc(52)) }) }),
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
      at: Object.freeze([toX(PLAN_A), WALKWAY_M, toZ(sc(52))]),
    }),
    Object.freeze({
      id: 'east_catwalk_portal',
      kind: 'door',
      socket: 'east_catwalk_portal_socket',
      at: Object.freeze([toX(PLAN_B), WALKWAY_M, toZ(sc(52))]),
    }),
    Object.freeze({
      id: 'watch_alarm_gong',
      kind: 'control',
      socket: 'watch_alarm_gong_socket',
      node: MAT_GONG,
      at: Object.freeze([toX(MID_X), toY(sc(53)), toZ(sc(52) + 0.5)]),
    }),
    Object.freeze({
      id: 'muster_arsenal_crates',
      kind: 'storage',
      socket: 'muster_arsenal_crates_socket',
      accepts: Object.freeze(['ammo', 'weapon', 'supply']),
      slots: 12,
      at: Object.freeze([toX(sc(108)), FLOOR1_M, toZ(sc(56))]),
    }),
    Object.freeze({
      id: 'catwalk_brazier_lights',
      kind: 'light',
      socket: 'catwalk_brazier_lights_socket',
      at: Object.freeze([toX(sc(36)), toY(sc(42)), toZ(sc(61))]),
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

function makeMats() {
  return {
    stoneDeep: paint('ashlar', PAL.stoneDeep),
    stoneMid: paint('ashlar', PAL.stoneMid),
    stoneLight: paint('ashlar', PAL.stoneLight),
    stoneCap: paint('ashlar', PAL.stoneCap),
    earthDark: paint('plaster', PAL.earthDark),
    earthMid: paint('plaster', PAL.earthMid),
    barkDeep: paint('timber', PAL.barkDeep),
    oakDark: paint('timber', PAL.oakDark),
    oakMid: paint('timber', PAL.oakMid),
    oakLight: paint('timber', PAL.oakLight),
    plankDeck: paint('timber', PAL.plankDeck),
    stakeTip: paint('timber', PAL.stakeTip),
    shingleA: paint('timber', PAL.shingleA),
    shingleB: paint('timber', PAL.shingleB),
    shingleRidge: paint('timber', PAL.shingleRidge),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    bronzeGong: paint('metal', PAL.bronzeGong),
  };
}

/**
 * 1. Grounded Cobble Muster Apron (y = 0..2) & Stepped Outer Glacis Embankment.
 */
function buildFoundationAndGlacis(g, mats) {
  // Full grounded cobble & fieldstone apron (`y = 0..2`, minY = 0)
  g.box(sc(10), 0, sc(10), sc(142), 0, sc(88), PAL.stoneDeep);
  g.box(sc(12), 1, sc(12), sc(140), 2, sc(86), mats.stoneMid);

  // Inner cobble muster apron border trim (`y = 2`, `z = PLAN_C..sc(64)`)
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 2, sc(64), mats.stoneLight);

  // Outer stepped stone-and-earth defensive glacis embankment (`z = sc(64)..sc(86)`, `y = 3..sc(11)`)
  g.box(PLAN_A - 2, 3, sc(64), PLAN_B + 2, sc(9), sc(73), mats.stoneMid);
  g.box(PLAN_A - 2, sc(10), sc(64), PLAN_B + 2, sc(11), sc(73), mats.stoneCap);
  g.box(PLAN_A - 2, 3, sc(74), PLAN_B + 2, sc(6), sc(80), mats.earthMid);
  g.box(PLAN_A - 2, 3, sc(81), PLAN_B + 2, sc(3), sc(86), mats.stoneDeep);
}

/**
 * 2. Main Sharpened Log Palisade Wall, Iron-Banded End Bastions with ArchitecturalRelief,
 *    Archer Mantlet Shields with Arrow Slits, and Chevaux-de-Frise Barricades.
 */
function buildPalisadeAndBastions(g, mats, isLod1) {
  // Two fortified end-bastion piers (`x = PLAN_A..PLAN_A+15` and `x = PLAN_B-15..PLAN_B`)
  const bastionW = sc(12); // 15
  for (const [bx0, bx1, isWest] of [
    [PLAN_A, PLAN_A + bastionW, true],
    [PLAN_B - bastionW, PLAN_B, false],
  ]) {
    // Stepped fieldstone bastion plinth (`y = 3..sc(17)`)
    g.box(bx0 - 2, 3, sc(39), bx1 + 2, sc(15), sc(75), mats.stoneMid);
    g.box(bx0 - 2, sc(16), sc(39), bx1 + 2, sc(17), sc(75), mats.stoneCap);

    // Heavy cribbed timber bastion blockhouse (`y = sc(18)..sc(68)`)
    g.box(bx0, sc(18), sc(40), bx1, sc(68), sc(72), mats.oakDark);
    g.box(bx0 + 2, sc(18), sc(42), bx1 - 2, sc(68), sc(70), mats.oakMid);

    // ArchitecturalRelief: radial stone-and-timber archRing framing each side catwalk portal
    const sideFace = isWest ? 'left' : 'right';
    const sidePlane = isWest ? bx0 : bx1;
    const sideStamp = wallFrame(g, sideFace, sidePlane);
    const portalCenterZ = sc(52); // 67
    const portalRad = 10;
    const portalSpring = WALKWAY_TOP + 22; // 66
    archRing(sideStamp, {
      center: portalCenterZ,
      spring: portalSpring,
      radius: portalRad,
      thickness: 3,
      depth: 4,
      stone: mats.stoneCap,
      joint: mats.stoneDeep,
      key: mats.barkDeep,
    });
    // Flanking stepped pilasters on outer bastion face
    steppedPier(sideStamp, {
      center: sc(43),
      base: sc(18),
      spring: sc(56),
      half: 2,
      stone: mats.oakMid,
      trim: mats.barkDeep,
    });
    steppedPier(sideStamp, {
      center: sc(66),
      base: sc(18),
      spring: sc(56),
      half: 2,
      stone: mats.oakMid,
      trim: mats.barkDeep,
    });

    // Clear walkable pass-through archway at catwalk level (`y = WALKWAY_TOP..sc(60)`, `z = sc(44)..sc(60)`)
    g.clearBox(bx0 - 3, WALKWAY_TOP, sc(44), bx1 + 3, sc(60), sc(60));
    for (let dz = -portalRad; dz <= portalRad; dz += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, portalRad * portalRad - dz * dz)));
      g.clearBox(bx0 - 3, WALKWAY_TOP, portalCenterZ + dz, bx1 + 3, portalSpring + ah - 1, portalCenterZ + dz);
    }

    // Solid catwalk plank deck continuing cleanly through the bastion portal (`y = WALKWAY_SLAB_Y0..WALKWAY_SLAB_Y1`)
    g.box(bx0 - 1, WALKWAY_SLAB_Y0, sc(42), bx1 + 1, WALKWAY_SLAB_Y1, sc(62), mats.plankDeck);

    // Heavy oak lintel beam over side catwalk portal (`y = sc(61)..sc(64)`)
    g.box(bx0 - 1, sc(61), sc(42), bx1 + 1, sc(64), sc(62), mats.barkDeep);

    // Triple forged-iron binding hoops wrapping bastion outer & front faces
    for (const hy of [sc(22), sc(40), sc(58)]) {
      g.box(bx0 - 1, hy, sc(63), bx1 + 1, hy + 2, sc(73), mats.ironDark, MAT_METAL);
      g.box(bx0 - 1, hy, sc(39), bx1 + 1, hy + 2, sc(43), mats.ironDark, MAT_METAL);
    }

    // Crowned timber crenellation merlons on bastion top (`y = sc(69)..sc(76)`)
    for (const mz of [sc(41), sc(53), sc(65)]) {
      g.box(bx0, sc(69), mz, bx1, sc(74), mz + sc(6), mats.oakDark);
      g.box(bx0 + 1, sc(75), mz + 1, bx1 - 1, sc(76), mz + sc(6) - 1, mats.stakeTip);
    }
  }

  // Main sharpened vertical log palisade curtain (`x = PLAN_A+16..PLAN_B-19`, `z = sc(65)..sc(70)`)
  const logHeights = [sc(72), sc(76), sc(70), sc(78), sc(74), sc(68), sc(76), sc(72)];
  const zLog0 = sc(65); // 83
  const zLog1 = sc(68); // 87
  let idx = 0;
  for (let lx = PLAN_A + 16; lx <= PLAN_B - 20; lx += 5) {
    const topY = logHeights[idx % logHeights.length];
    const zOff = idx % 2 === 0 ? 0 : 1;
    const tone = idx % 3 === 0 ? mats.barkDeep : (idx % 3 === 1 ? mats.oakDark : mats.oakMid);
    // Log trunk anchored into stone glacis (`y = sc(10)..topY - 6`)
    g.box(lx, sc(10), zLog0 + zOff, lx + 4, topY - 6, zLog1 + zOff, tone);
    // Tapered freshly hewn stake tip
    g.box(lx + 1, topY - 5, zLog0 + 1 + zOff, lx + 3, topY - 2, zLog1 - 1 + zOff, mats.oakLight);
    g.box(lx + 2, topY - 1, zLog0 + 1 + zOff, lx + 2, topY, zLog1 - 1 + zOff, mats.stakeTip);
    idx += 1;
  }

  // Three heavy horizontal palisade tie-beams with forged-iron strap bolts
  for (const by of [sc(18), sc(36), sc(54)]) {
    g.box(PLAN_A + 14, by, sc(69), PLAN_B - 14, by + 3, sc(71), mats.barkDeep);
    g.box(PLAN_A + 14, by, sc(64), PLAN_B - 14, by + 3, sc(65), mats.barkDeep);
    if (!isLod1) {
      for (let rx = PLAN_A + sc(18); rx <= PLAN_B - sc(18); rx += sc(12)) {
        g.box(rx, by - 1, sc(70), rx + 2, by + 4, sc(72), mats.ironDark, MAT_METAL);
      }
    }
  }

  // ArchitecturalRelief: front stepped fieldstone buttress pilasters along outer palisade (`x = sc(46), sc(76), sc(106)`)
  const frontPalisadeStamp = wallFrame(g, 'front', sc(71));
  for (const cx of [sc(46), MID_X, sc(106)]) {
    steppedPier(frontPalisadeStamp, {
      center: cx,
      base: 3,
      spring: sc(43),
      half: 3,
      stone: mats.stoneLight,
      trim: mats.stoneCap,
    });
  }

  // Timber archer mantlet shields with recessed arrow-slit loopholes (`y = sc(44)..sc(61), z = sc(70)..sc(72)`)
  for (const [mx0, mx1] of [
    [sc(32), sc(41)],
    [sc(51), sc(61)],
    [sc(91), sc(101)],
    [sc(111), sc(120)],
  ]) {
    g.box(mx0, sc(44), sc(70), mx1, sc(61), sc(72), mats.oakMid);
    g.box(mx0, sc(44), sc(72), mx1, sc(45) + 1, sc(73), mats.ironDark, MAT_METAL);
    g.box(mx0, sc(60), sc(72), mx1, sc(61) + 1, sc(73), mats.ironDark, MAT_METAL);
    const midM = Math.round((mx0 + mx1) * 0.5);
    g.clearBox(midM - 1, sc(47), sc(65), midM + 1, sc(58), sc(73));
    g.box(midM - 2, sc(47), sc(72), midM - 2, sc(58), sc(73), mats.ironMid, MAT_METAL);
    g.box(midM + 2, sc(47), sc(72), midM + 2, sc(58), sc(73), mats.ironMid, MAT_METAL);
  }

  // Three outer grounded chevaux-de-frise anti-cavalry spiked barricades (`z = sc(76)..sc(85)`)
  for (const [cx0, cx1] of [
    [sc(30), sc(50)],
    [sc(66), sc(86)],
    [sc(102), sc(122)],
  ]) {
    // Horizontal timber spine
    g.box(cx0, sc(9), sc(80), cx1, sc(11), sc(82), mats.oakDark);
    // Grounded support feet beneath spine
    g.box(cx0 + 3, 3, sc(80), cx0 + 5, sc(8), sc(82), mats.barkDeep);
    g.box(cx1 - 5, 3, sc(80), cx1 - 3, sc(8), sc(82), mats.barkDeep);
    // Forged-iron binding collars
    g.box(cx0 + 3, sc(8), sc(79), cx0 + 5, sc(12), sc(83), mats.ironDark, MAT_METAL);
    g.box(cx1 - 5, sc(8), sc(79), cx1 - 3, sc(12), sc(83), mats.ironDark, MAT_METAL);
    // Crossed sharpened stakes anchored solidly into stone glacis
    for (let sx = cx0 + 5; sx <= cx1 - 6; sx += 8) {
      for (let k = 0; k <= 12; k += 1) {
        const y1 = sc(4) + Math.round(k * 1.5);
        const z1 = sc(76) + Math.round(k * 0.95);
        g.box(sx, y1, z1, sx + 1, y1 + 1, z1 + 1, k >= 9 ? mats.stakeTip : mats.oakMid);
        const y2 = sc(4) + Math.round(k * 1.15);
        const z2 = sc(85) - Math.round(k * 0.85);
        g.box(sx, y2, z2, sx + 1, y2 + 1, z2 + 1, mats.barkDeep);
      }
    }
  }

  // Two front outer forged-iron wall lanterns flanking the central sentry shelter (`x = sc(58), sc(92)`)
  for (const lx of [sc(58), sc(92)]) {
    g.box(lx, sc(53), sc(70), lx + 3, sc(54) + 1, sc(74), mats.ironDark, MAT_METAL);
    g.box(lx, sc(47), sc(72), lx + 3, sc(53), sc(74), mats.ironDark, MAT_METAL);
    g.box(lx + 1, sc(48), sc(73), lx + 2, sc(51), sc(73), PAL.lampGlow, MAT_LAMP);
  }
}

/**
 * 3. Elevated Timber Patrol Catwalk (y = WALKWAY_TOP / 2.75m), X-Braced Trestle Bents,
 *    Continuous 1:2 Boarding Staircase, Arsenal Alcove, Night Patrol Braziers,
 *    and Central Shingle Sentry Watch Shelter + Alarm Gong.
 */
function buildCatwalkStairsAndSentryBox(g, mats, isLod1) {
  // Five heavy stone-shoed oak trestle bents supporting the inner patrol catwalk
  const bents = [sc(30), sc(52), MID_X, sc(100), sc(122)];
  for (const bx of bents) {
    // Stone pier shoe at rear trestle post
    g.box(bx - 1, 3, sc(39), bx + 5, sc(8), sc(44), mats.stoneMid);
    g.box(bx - 1, sc(9), sc(39), bx + 5, sc(9) + 1, sc(44), mats.stoneCap);
    // Vertical oak trestle posts
    g.box(bx, sc(10), sc(40), bx + 4, WALKWAY_SLAB_Y0, sc(43), mats.oakDark);
    g.box(bx, 3, sc(61), bx + 4, WALKWAY_SLAB_Y0, sc(64), mats.oakDark);
    // Transverse tie beam under catwalk projecting slightly past rear rail
    g.box(bx, sc(29), sc(38), bx + 4, sc(31), sc(65), mats.oakDark);
    // Upper diagonal knee braces leaving >= 2.0m clear headroom in the muster aisle
    for (let k = 0; k < 8; k += 1) {
      g.box(bx + 1, sc(23) + k, sc(44) + k, bx + 3, sc(24) + k, sc(45) + k, mats.oakMid);
      g.box(bx + 1, sc(23) + k, sc(60) - k, bx + 3, sc(24) + k, sc(61) - k, mats.oakMid);
    }
  }

  // Longitudinal catwalk stringers & solid plank deck (`y = WALKWAY_SLAB_Y0..WALKWAY_SLAB_Y1`)
  g.box(PLAN_A + 5, sc(30), sc(40), PLAN_B - 5, sc(31), sc(43), mats.oakDark);
  g.box(PLAN_A + 5, sc(30), sc(61), PLAN_B - 5, sc(31), sc(64), mats.oakDark);
  g.box(PLAN_A + 5, WALKWAY_SLAB_Y0, sc(40), PLAN_B - 5, WALKWAY_SLAB_Y1, sc(64), mats.plankDeck);

  // Rear catwalk timber safety balustrade, open at stair landing (`x = sc(92)..sc(105)`)
  for (const [rx0, rx1] of [
    [PLAN_A + 16, sc(91)],
    [sc(106), PLAN_B - 16],
  ]) {
    g.box(rx0, sc(44), sc(40), rx1, sc(45), sc(41) + 1, mats.oakDark);
    g.box(rx0, sc(39), sc(40), rx1, sc(40), sc(41) + 1, mats.oakMid);
    for (let px = rx0; px <= rx1; px += 8) {
      g.box(px, WALKWAY_TOP, sc(40), px + 1, sc(44), sc(41) + 1, mats.oakDark);
    }
  }

  // Continuous 1:2 Timber Boarding Staircase ascending West-to-East
  g.box(sc(18), 2, sc(19), sc(28), 2, sc(37), mats.stoneCap);

  const stairX0 = sc(28); // 36
  const totalSteps = WALKWAY_TOP - FLOOR1_TOP; // 41 steps -> exact 1:2 slope (1v rise / 2v run)
  for (let s = 0; s < totalSteps; s += 1) {
    const sx0 = stairX0 + s * 2;
    const sx1 = sx0 + 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(3, sy - 4);
    g.box(sx0, baseY, sc(20), sx1, Math.max(baseY, sy - 1), sc(36), mats.oakMid);
    g.box(sx0, sy, sc(20), sx1, sy, sc(36), mats.plankDeck);
    if (s % 5 === 0 || s === totalSteps - 1) {
      g.box(sx0, sy + 1, sc(20), sx0 + 1, sy + 14, sc(21) + 1, mats.oakDark);
    }
    g.box(sx0, sy + 13, sc(20), sx1, sy + 14, sc(21) + 1, mats.barkDeep);
  }

  // Grounded oak support trestle posts under the ascending staircase
  for (const [px, topPostY] of [
    [sc(46), sc(10)],
    [sc(68), sc(21)],
    [sc(90), sc(32)],
  ]) {
    g.box(px, 3, sc(20), px + 3, topPostY, sc(22), mats.oakDark);
    g.box(px, 3, sc(34), px + 3, topPostY, sc(36), mats.oakDark);
    g.box(px, topPostY - 3, sc(20), px + 3, topPostY, sc(36), mats.oakMid);
  }

  // Top stair landing bridge connecting smoothly into the elevated catwalk
  const landX0 = stairX0 + totalSteps * 2; // 118 (~sc(92))
  const landX1 = sc(105); // 134
  g.box(landX0, sc(30), sc(20), landX1, sc(31), sc(40), mats.oakDark);
  g.box(landX0, WALKWAY_SLAB_Y0, sc(20), landX1, WALKWAY_SLAB_Y1, sc(40), mats.plankDeck);
  // Support posts under east corner of top stair landing
  g.box(landX1 - 3, 3, sc(20), landX1, sc(31), sc(22), mats.oakDark);
  g.box(landX1 - 3, 3, sc(36), landX1, sc(31), sc(38), mats.oakDark);
  // Safety railing along North & East edges of top stair landing
  g.box(landX0, sc(44), sc(20), landX1, sc(45), sc(21) + 1, mats.oakDark);
  g.box(landX1 - 2, sc(44), sc(20), landX1, sc(45), sc(40), mats.oakDark);
  for (const [px, pz] of [
    [landX0, sc(20)],
    [Math.round((landX0 + landX1) * 0.5), sc(20)],
    [landX1 - 2, sc(20)],
    [landX1 - 2, sc(27)],
    [landX1 - 2, sc(34)],
    [landX1 - 2, sc(39)],
  ]) {
    g.box(px, WALKWAY_TOP, pz, px + 1, sc(44), pz + 1, mats.oakDark);
  }

  // Under-walkway East militia arsenal & supply alcove
  g.box(sc(103), 3, sc(55), sc(111), sc(9), sc(62), mats.oakMid);
  g.box(sc(103), sc(5), sc(55), sc(111), sc(6), sc(62), mats.ironDark, MAT_METAL);
  g.box(sc(104), sc(10), sc(56), sc(110), sc(15), sc(61), mats.plankDeck);
  // Iron-banded fire-suppression water barrel (dry hollow rim)
  g.box(sc(113), 3, sc(56), sc(118), sc(11), sc(61), mats.oakDark);
  g.box(sc(113), sc(4), sc(56), sc(118), sc(5), sc(61), mats.ironDark, MAT_METAL);
  g.box(sc(113), sc(8), sc(56), sc(118), sc(9), sc(61), mats.ironDark, MAT_METAL);
  g.clearBox(sc(114), sc(10), sc(57), sc(117), sc(11), sc(60));
  // Leaning spare sharpened stakes against inner palisade
  for (let k = 0; k < 3; k += 1) {
    const sx = sc(96) + k * 3;
    g.box(sx, 3, sc(61), sx + 1, sc(22), sc(62) + 1, mats.oakLight);
    g.box(sx, sc(23), sc(61), sx + 1, sc(25), sc(62) + 1, mats.stakeTip);
  }

  // Two night patrol fire-braziers on the elevated catwalk
  for (const bx of [sc(35), sc(114)]) {
    g.box(bx - 1, WALKWAY_TOP, sc(59), bx + 5, WALKWAY_TOP, sc(63), mats.stoneCap);
    g.box(bx + 1, WALKWAY_TOP + 1, sc(60), bx + 3, sc(39), sc(62), mats.ironDark, MAT_METAL);
    g.box(bx, sc(40), sc(59), bx + 4, sc(42), sc(63), mats.ironDark, MAT_METAL);
    g.box(bx + 1, sc(41), sc(60), bx + 3, sc(43), sc(62), PAL.emberGlow, MAT_LAMP);
    g.box(bx + 1, sc(44), sc(61), bx + 3, sc(44) + 1, sc(61), PAL.lampGlow, MAT_LAMP);
  }

  // Central Shingle-Roofed Sentry Watch Shelter
  const shX0 = sc(64); // 82
  const shX1 = sc(86); // 110
  for (const [px, pz] of [
    [shX0, sc(40)],
    [shX1, sc(40)],
    [shX0, sc(63)],
    [shX1, sc(63)],
  ]) {
    g.box(px, WALKWAY_TOP, pz, px + 3, PLATE, pz + 3, mats.oakDark);
    for (let k = 0; k < 6; k += 1) {
      const dx = px === shX0 ? k : -k;
      g.box(px + 1 + dx, PLATE - 9 + k, pz + 1, px + 3 + dx, PLATE - 7 + k, pz + 2, mats.oakMid);
    }
  }
  // Shelter eaves plate beams
  g.box(sc(63), PLATE - 3, sc(40), sc(89), PLATE, sc(42), mats.oakDark);
  g.box(sc(63), PLATE - 3, sc(63), sc(89), PLATE, sc(65), mats.oakDark);
  g.box(shX0, PLATE - 3, sc(40), shX0 + 3, PLATE, sc(65), mats.oakDark);
  g.box(shX1, PLATE - 3, sc(40), shX1 + 3, PLATE, sc(65), mats.oakDark);
  // Central tie beam carrying the suspended bronze alarm gong
  g.box(sc(66), PLATE - 3, sc(51), sc(86), PLATE, sc(53), mats.oakDark);

  // Suspended bronze alarm gong (named child mesh `palisade_watch_alarm_gong`, kinetic hinge)
  g.box(MID_X, sc(56), sc(52), MID_X + 1, sc(62), sc(53), mats.ironDark, MAT_GONG);
  g.box(MID_X - 3, sc(50), sc(52), MID_X + 3, sc(55), sc(53), mats.bronzeGong, MAT_GONG);
  g.box(MID_X - 2, sc(49), sc(52), MID_X + 2, sc(56), sc(53), mats.bronzeGong, MAT_GONG);

  // Thick pitched wood-shingle gable roof over sentry shelter (`x = sc(60)..sc(92)`)
  const roofHalf = sc(16); // 20
  const roofRise = sc(14); // 18
  const roofCenterZ = sc(52); // 67
  for (let dz = 0; dz <= roofHalf; dz += 1) {
    const ry = PLATE + 1 + Math.round(((roofHalf - dz) / roofHalf) * roofRise);
    const zN = roofCenterZ - dz;
    const zS = roofCenterZ + 1 + dz;
    const shMat = dz % 2 === 0 ? mats.shingleA : mats.shingleB;
    g.box(sc(60), ry, zN, sc(92), ry + 3, zN, shMat);
    g.box(sc(60), ry, zS, sc(92), ry + 3, zS, shMat);
    if (!isLod1) {
      g.box(sc(59), ry - 1, zN, sc(60), ry + 3, zN, mats.oakDark);
      g.box(sc(59), ry - 1, zS, sc(60), ry + 3, zS, mats.oakDark);
      g.box(sc(92), ry - 1, zN, sc(93), ry + 3, zN, mats.oakDark);
      g.box(sc(92), ry - 1, zS, sc(93), ry + 3, zS, mats.oakDark);
    }
  }
  g.box(sc(59), PLATE + roofRise + 2, sc(51), sc(93), PLATE + roofRise + 5, sc(54), mats.shingleRidge);

  // Two rear sentry shelter guard lanterns
  for (const lx of [sc(65), sc(85)]) {
    g.box(lx, sc(54), sc(38), lx + 3, sc(59), sc(40), mats.ironDark, MAT_METAL);
    g.box(lx + 1, sc(55), sc(39), lx + 2, sc(57), sc(39), PAL.lampGlow, MAT_LAMP);
  }
}

function buildGlassPanes() {
  const panes = [];
  for (const lx of [sc(58), sc(92)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(lx + 1.5), toY(sc(50)), toZ(sc(74) + 0.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([0.16, 0.28]),
        tint: 0xffe4a8,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx - 0.3), toY(sc(50)), toZ(sc(73))]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([0.16, 0.28]),
        tint: 0xffe4a8,
      })
    );
  }
  for (const lx of [sc(65), sc(85)]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(lx + 1.5), toY(sc(56) + 0.5), toZ(sc(38) - 0.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([0.16, 0.26]),
        tint: 0xffe4a8,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx - 0.3), toY(sc(56) + 0.5), toZ(sc(39))]),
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
      position: Object.freeze([toX(sc(46)), toY(sc(42)), toZ(sc(74) + 0.6)]),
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
      position: Object.freeze([toX(sc(106)), toY(sc(42)), toZ(sc(74) + 0.6)]),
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
      position: Object.freeze([toX(PLAN_A - 3), toY(sc(52)), toZ(sc(67))]),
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
      position: Object.freeze([toX(PLAN_B + 3), toY(sc(52)), toZ(sc(67))]),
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

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? (idOrCtx.id ?? entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const mats = makeMats();

  buildFoundationAndGlacis(g, mats);
  buildPalisadeAndBastions(g, mats, isLod1);
  buildCatwalkStairsAndSentryBox(g, mats, isLod1);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,6.625,6.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.3,"hz":2.55,"floorY":0,"ceiling":5.6312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
