/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_woodgate_t1.js
 * Session 4 LA18 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c7_town_defense_woodgate_t1` (Iron-Strapped Timber Stockade Gate / 领地城防木构城门楼一阶)
 *
 * Tier-1 Frontier Territory Fortified Timber Gatehouse:
 *  1. Deep Solid Fieldstone Foundation (`minY = -1.0m`): continuous granite-and-cobble sub-grade
 *     footing descending to `gy = 0`, shifted cleanly via direct `object3D.buffers[i].positions`
 *     Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Wide Through-Passable Carriage Gate Archway (`clearWidth = 3.125m`): unobstructed front-to-rear
 *     cobble carriageway flanked by twin swung-open iron-strapped heavy oak gate leaves, massive
 *     overhead anti-ram header beam with `archRing` stone-and-timber archivolts, and a raised
 *     iron-tipped timber portcullis suspended cleanly above the archway.
 *  3. Twin Stone-and-Timber Bastion Piers (`x = 20..60` and `x = 112..152`): stepped granite
 *     plinths, triple iron-hooped log cribbing, `steppedPier` pilasters and blind relieving arches
 *     on outer flanks, side catwalk tie-in ledges, recessed ground-floor guard/toll alcoves, and
 *     a solid rear timber boarding staircase ascending cleanly to the 2nd-floor watch gallery.
 *  4. Cantilevered 2nd-Floor Timber Gatehouse & Portcullis Windlass Chamber (`y = 72..104`):
 *     corbel-jettied overhanging watchtower with side cantilevered machicolation watch-boxes,
 *     crenellated arrow-slit shutters, lookout windows (`14 glassPanes`), central oak portcullis
 *     windlass drum with forged-iron ratchet wheels and lifting chains, bronze alarm gong, pitched
 *     wood-shingle roof with central bell-turret finial, and 6 territory militia gate banners &
 *     wind-guard canvas screens (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_woodgate_t1';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 172;
const DIM_Y = 152;
const DIM_Z = 112;

const PLAN_A = 20;
const PLAN_B = 152;
const PLAN_C = 28;
const PLAN_D = 84;
const MID_X = 86;
const MID_Z = 56;

const GATE_X0 = 61;
const GATE_X1 = 111; // 50 voxels = 3.125m clear carriage gate width (>= 2.8m)

const FLOOR_1_Y = 18; // +0.125m cobble carriage roadway
const FLOOR_2_Y = 72; // +3.50m 2nd-floor watch gallery & windlass chamber deck
const PLATE = 104; // +5.50m upper watchtower eaves plate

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
  name: '领地城防木构城门楼一阶',
  nameEn: 'Iron-Strapped Timber Stockade Gate',
  buildingRole: 'territory_wood_gate_t1',
  tier: 1,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: (GATE_X1 - GATE_X0) / 16,
  doorH: 48 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_carriage_gate_arch',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +((GATE_X1 - GATE_X0) * VS).toFixed(4),
      clearHeightM: +(44 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_carriage_gate_arch',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +((GATE_X1 - GATE_X0) * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_boarding_stair_entry',
      side: 'rear',
      x: toX(32),
      y: FLOOR1_M,
      z: toZ(22),
      clearWidthM: +(18 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'rear_gatehouse_boarding_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(28) }),
      end: Object.freeze({ x: toX(56), y: FLOOR2_M, z: toZ(38) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_carriage_gate_passage',
      name: '贯通马车门洞通道',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(66),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(GATE_X0), y: FLOOR1_M, z: toZ(PLAN_C) }),
        max: Object.freeze({ x: toX(GATE_X1), y: toY(66), z: toZ(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'upper_watch_gallery',
      name: '二层守门岗楼巡逻廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: FLOOR2_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(142), y: toY(PLATE), z: toZ(80) }),
      }),
    }),
    Object.freeze({
      id: 'portcullis_windlass_chamber',
      name: '绞盘吊栅机室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(66), y: FLOOR2_M, z: toZ(48) }),
        max: Object.freeze({ x: toX(106), y: toY(PLATE), z: toZ(76) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'portcullis_winch_drum', role: 'mechanism', x: toX(MID_X), y: FLOOR2_M, z: toZ(66) }),
    Object.freeze({ id: 'west_guard_toll_desk', role: 'guard_post', x: toX(44), y: FLOOR1_M, z: toZ(56) }),
  ]),
});

// Frontier Territory Fortified Gatehouse Palette
const PAL = Object.freeze({
  stoneDeep: 0x3d4147,
  stoneMid: 0x5d626a,
  stoneLight: 0x7e838c,
  stoneCap: 0x9ea2aa,
  cobbleRoad: 0x6b6c68,
  cobbleTrim: 0x8d8e88,
  barkDeep: 0x422d1c,
  oakDark: 0x523823,
  oakMid: 0x6f4d30,
  oakLight: 0x8f6641,
  plankDeck: 0xa87c50,
  stakeTip: 0xc9a374,
  plasterWarm: 0xd4c8b2,
  shingleA: 0x5b412c,
  shingleB: 0x493322,
  shingleRidge: 0x342418,
  bannerCrimson: 0x8f2c26,
  bannerOchre: 0xbc842c,
  bannerSlate: 0x384b5f,
  canvasGuard: 0xcfc3a8,
  ironDark: 0x282d35,
  ironMid: 0x4c5460,
  steelTip: 0x8e99a8,
  bronzeBell: 0xb88b3a,
  lampGlow: 0xfff0c2,
});

const fieldstone = paint('ashlar', PAL.stoneMid);
const woodShingle = paint('tile', PAL.shingleA);
const oakDarkTimber = paint('timber', PAL.oakDark);
const plankDeckTimber = paint('timber', PAL.plankDeck);

/**
 * 1. Solid Grounded Fieldstone Foundation (`minY = -1.0m`) & Cobble Carriage Roadway.
 */
function buildFoundationAndRoadway(g) {
  // Deep solid fieldstone sub-grade footing across full gatehouse footprint
  g.box(12, 0, PLAN_C - 12, PLAN_B + 8, 11, PLAN_D + 12, PAL.stoneDeep);
  g.box(12, 12, PLAN_C - 10, PLAN_B + 8, 15, PLAN_D + 10, fieldstone);
  g.box(14, 16, PLAN_C - 8, PLAN_B + 6, 17, PLAN_D + 8, PAL.stoneCap);

  // Dressed cobble carriage roadway running cleanly front-to-rear (`y = 18`)
  g.box(GATE_X0 - 4, 18, PLAN_C - 8, GATE_X1 + 4, 18, PLAN_D + 8, PAL.cobbleRoad);
  // Wheel-rut curbstones bordering the carriage passage
  g.box(GATE_X0 - 2, 18, PLAN_C - 6, GATE_X0, 19, PLAN_D + 6, PAL.cobbleTrim);
  g.box(GATE_X1, 18, PLAN_C - 6, GATE_X1 + 2, 19, PLAN_D + 6, PAL.cobbleTrim);
}

/**
 * 2. Twin Stone-and-Timber Bastion Piers (`x = 20..60` West & `x = 112..152` East),
 *    Through-Passable Carriage Archway, Open Iron-Strapped Oak Gate Leaves,
 *    and Raised Timber-and-Iron Spiked Portcullis.
 */
function buildBastionsAndCarriageGate(g, frames, isLod1, panesRaw, clothRaw) {
  for (const [bx0, bx1, sideFrame, isWest] of [
    [PLAN_A, GATE_X0 - 1, frames.left, true],
    [GATE_X1 + 1, PLAN_B, frames.right, false],
  ]) {
    // Heavy stepped fieldstone lower bastion (`y = 18..44`)
    g.box(bx0, 18, PLAN_C + 6, bx1, 43, PLAN_D - 4, fieldstone);
    g.box(bx0 - 2, 42, PLAN_C + 4, bx1 + 2, 44, PLAN_D - 2, PAL.stoneCap);

    // Upper iron-banded heavy log cribbing (`y = 44..72`)
    g.box(bx0 + 1, 44, PLAN_C + 7, bx1 - 1, FLOOR_2_Y, PLAN_D - 5, PAL.oakDark);
    g.box(bx0 + 3, 44, PLAN_C + 9, bx1 - 3, FLOOR_2_Y, PLAN_D - 7, PAL.oakMid);

    // Triple forged-iron binding hoops wrapping bastion corners (`y = 48, 58, 68`)
    for (const hy of [48, 58, 68]) {
      g.box(bx0, hy, PLAN_C + 6, bx1, hy + 2, PLAN_D - 4, PAL.ironDark, MAT_METAL);
    }

    // Hollow out recessed ground-floor guard/toll alcove facing the central carriage passage
    const alcX0 = isWest ? bx1 - 16 : bx0 + 2;
    const alcX1 = isWest ? bx1 - 2 : bx0 + 16;
    g.clear(alcX0, 19, 46, alcX1, 44, 68);
    if (isWest) {
      g.clear(bx1 - 4, 19, 50, bx1 + 1, 42, 64);
      g.box(bx1 - 13, 19, 50, bx1 - 7, 27, 64, PAL.oakMid);
      g.box(bx1 - 14, 27, 49, bx1 - 6, 29, 65, PAL.plankDeck);
    } else {
      g.clear(bx0 - 1, 19, 50, bx0 + 4, 42, 64);
      g.box(bx0 + 7, 19, 50, bx0 + 13, 28, 62, PAL.oakDark);
      g.box(bx0 + 8, 28, 52, bx0 + 12, 31, 60, PAL.ironMid, MAT_METAL);
    }

    // Four-face `steppedPier` pilasters on front, rear, and outer flanks
    const midBx = Math.round((bx0 + bx1) * 0.5);
    steppedPier(frames.front, { center: bx0 + 4, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.front, { center: bx1 - 4, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.rear, { center: bx0 + 4, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(frames.rear, { center: bx1 - 4, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });

    steppedPier(sideFrame, { center: PLAN_C + 9, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
    steppedPier(sideFrame, { center: PLAN_D - 7, base: 18, spring: 68, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });

    // Outer flank recessed stone blind arch & timber arrow-slit buttress for strong left/right relief
    const sideX = isWest ? bx0 : bx1;
    g.clear(sideX - 2, 50, MID_Z - 5, sideX + 2, 65, MID_Z + 5);
    archRing(sideFrame, {
      center: MID_Z,
      spring: 56,
      radius: 7,
      thickness: 2,
      depth: 2,
      stone: PAL.stoneCap,
      joint: PAL.stoneDeep,
    });
    // Projecting timber side-buttress legs flanking the side blind arch
    const outX = isWest ? bx0 - 4 : bx1 + 1;
    for (const bz of [43, 67]) {
      g.box(outX, 18, bz, outX + 3, 68, bz + 3, PAL.oakDark);
      g.box(outX - (isWest ? 1 : 0), 42, bz - 1, outX + 4, 45, bz + 4, PAL.ironDark, MAT_METAL);
    }

    // Defensive arrow-slit embrasures on front of each bastion
    g.clear(midBx - 2, 48, PLAN_D - 8, midBx + 2, 64, PLAN_D - 2);
    g.box(midBx - 3, 47, PLAN_D - 5, midBx + 3, 48, PLAN_D - 3, PAL.stoneCap);
    g.box(midBx - 3, 64, PLAN_D - 5, midBx + 3, 65, PLAN_D - 3, PAL.oakDark);

    // Side palisade tie-in wall stub & catwalk ledge (`y = 48..50`) on outer flank
    const sx0 = isWest ? bx0 - 7 : bx1 + 1;
    const sx1 = isWest ? bx0 - 1 : bx1 + 7;
    g.box(sx0, 18, 46, sx1, 48, 66, fieldstone);
    g.box(sx0, 48, 44, sx1, 50, 68, PAL.plankDeck);
    // Sharpened tie-in palisade logs on outer front corner
    for (let k = 0; k < 2; k++) {
      const px = isWest ? bx0 - 6 + k * 3 : bx1 + 2 + k * 3;
      g.box(px, 24, 68, px + 2, 68, 71, PAL.barkDeep);
      g.box(px, 69, 69, px + 1, 74, 70, PAL.stakeTip);
    }

    // Tall territory gate banner hanging on front bastion (`clothParts`)
    if (!isLod1) {
      clothRaw.push({
        position: [toX(midBx), toY(54), toZ(PLAN_D - 2.4)],
        rotation: [0, 0, 0],
        size: [0.52, 1.35],
        tint: isWest ? PAL.bannerCrimson : PAL.bannerOchre,
        pin: 'top',
        amplitude: 0.04,
        phase: isWest ? 0.3 : 1.7,
      });
    }
  }

  // Massive overhead anti-ram timber header beams spanning the carriage archway (`y = 66..72`)
  g.box(GATE_X0 - 4, 66, PLAN_C + 4, GATE_X1 + 4, FLOOR_2_Y, PLAN_D - 2, PAL.barkDeep);
  g.box(GATE_X0 - 4, 67, PLAN_D - 2, GATE_X1 + 4, 71, PLAN_D, PAL.ironDark, MAT_METAL);

  // Front & Rear `archRing` stone-and-timber archivolts framing the wide carriage gate
  archRing(frames.front, {
    center: MID_X,
    spring: 44,
    radius: 25,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneCap,
    joint: PAL.stoneDeep,
  });
  archRing(frames.rear, {
    center: MID_X,
    spring: 44,
    radius: 25,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneCap,
    joint: PAL.stoneDeep,
  });

  // Guarantee central carriage passage (`x = GATE_X0..GATE_X1, y = 19..65`) is 100% clear front-to-rear
  g.clear(GATE_X0, 19, PLAN_C - 6, GATE_X1, 65, PLAN_D + 6);

  // Twin Swung-Open Heavy Iron-Strapped Oak Gate Leaves recessed into passage flanks
  for (const [gx0, gx1] of [[GATE_X0 - 2, GATE_X0], [GATE_X1, GATE_X1 + 2]]) {
    g.box(gx0, 19, 44, gx1, 63, 72, PAL.oakDark);
    for (const sy of [26, 40, 54]) {
      g.box(gx0, sy, 44, gx1, sy + 2, 72, PAL.ironDark, MAT_METAL);
    }
    g.box(gx0 - 1, 26, 71, gx1 + 1, 29, 75, PAL.ironMid, MAT_METAL);
    g.box(gx0 - 1, 54, 71, gx1 + 1, 57, 75, PAL.ironMid, MAT_METAL);
  }

  // Raised Timber-and-Iron Spiked Portcullis suspended cleanly at top of archway (`y = 60..71, z = 75..77`)
  g.box(GATE_X0 + 1, 63, 75, GATE_X1 - 1, 65, 77, PAL.oakDark);
  g.box(GATE_X0 + 1, 63, 76, GATE_X1 - 1, 65, 77, PAL.ironDark, MAT_METAL);
  for (let px = GATE_X0 + 3; px <= GATE_X1 - 3; px += 6) {
    g.box(px, 61, 75, px + 1, 72, 77, PAL.oakMid);
    g.box(px, 59, 75, px + 1, 61, 77, PAL.steelTip, MAT_METAL);
  }

  // Four Carriage Gate Lanterns (2 front, 2 rear) mounted on inner archway piers (`glassPanes`)
  for (const [lx, lz, frontSide] of [
    [GATE_X0 - 5, PLAN_D - 1, true],
    [GATE_X1 + 3, PLAN_D - 1, true],
    [GATE_X0 - 5, PLAN_C + 2, false],
    [GATE_X1 + 3, PLAN_C + 2, false],
  ]) {
    const oz = frontSide ? lz + 2 : lz - 2;
    g.box(lx, 56, Math.min(lz, oz), lx + 2, 58, Math.max(lz, oz), PAL.ironDark, MAT_METAL);
    g.box(lx, 50, oz - 1, lx + 2, 56, oz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 51, oz, lx + 1, 54, oz, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({
        position: [toX(lx + 1), toY(52.5), toZ(oz + (frontSide ? 1.3 : -1.3))],
        rotation: [0, 0, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
    }
  }
}

/**
 * 3. Cantilevered Overhanging 2nd-Floor Timber Gatehouse Watchtower (`y = 72..104`),
 *    Side Machicolation Watch-Boxes, Portcullis Windlass Drum, Alarm Gong, and Pitched Roof.
 */
function buildUpperWatchtowerAndRoof(g, frames, isLod1, panesRaw, clothRaw) {
  // Heavy stepped oak jetty corbel brackets projecting outward on front & rear (`y = 66..72`)
  for (let cx = PLAN_A + 4; cx <= PLAN_B - 4; cx += 10) {
    g.box(cx, 66, 78, cx + 3, 72, 82, PAL.oakDark);
    g.box(cx, 69, 80, cx + 3, 72, 85, PAL.oakDark);
    g.box(cx, 66, 30, cx + 3, 72, 34, PAL.oakDark);
    g.box(cx, 69, 27, cx + 3, 72, 32, PAL.oakDark);
  }
  // Side overhang brackets (`x = 15..22` & `x = 150..157`)
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 8) {
    g.box(PLAN_A - 5, 67, cz, PLAN_A + 1, 72, cz + 3, PAL.oakDark);
    g.box(PLAN_B - 1, 67, cz, PLAN_B + 5, 72, cz + 3, PAL.oakDark);
  }

  // 2nd-Floor solid oak deck (`y = 71..72`)
  g.box(PLAN_A - 2, 71, PLAN_C + 1, PLAN_B + 2, FLOOR_2_Y, PLAN_D + 1, PAL.plankDeck);
  // Portcullis chain slots in floor directly above the portcullis (`z = 75..77`)
  g.clear(GATE_X0 + 8, 70, 75, GATE_X0 + 10, 73, 77);
  g.clear(GATE_X1 - 10, 70, 75, GATE_X1 - 8, 73, 77);

  // 2nd-Floor Overhanging Timber-Framed Gatehouse Walls (`y = 73..PLATE`)
  g.box(PLAN_A - 1, 73, PLAN_C + 1, PLAN_B + 1, PLATE, PLAN_C + 3, PAL.plasterWarm);
  g.box(PLAN_A - 1, 73, PLAN_D - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.plasterWarm);
  g.box(PLAN_A - 1, 73, PLAN_C + 1, PLAN_A + 1, PLATE, PLAN_D + 1, PAL.plasterWarm);
  g.box(PLAN_B - 1, 73, PLAN_C + 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.plasterWarm);
  // Lower heavy oak defensive wainscot / breastwork band (`y = 73..86`) projecting 1 voxel proud
  g.box(PLAN_A - 2, 73, PLAN_C, PLAN_B + 2, 86, PLAN_C + 3, PAL.oakMid);
  g.box(PLAN_A - 2, 73, PLAN_D - 1, PLAN_B + 2, 86, PLAN_D + 2, PAL.oakMid);
  g.box(PLAN_A - 2, 73, PLAN_C, PLAN_A + 1, 86, PLAN_D + 2, PAL.oakMid);
  g.box(PLAN_B - 1, 73, PLAN_C, PLAN_B + 2, 86, PLAN_D + 2, PAL.oakMid);
  // Clear 2nd-floor interior gallery & windlass chamber
  g.clear(PLAN_A + 2, 73, PLAN_C + 4, PLAN_B - 2, PLATE - 1, PLAN_D - 2);

  // Heavy oak structural posts & eaves beam framing the overhanging watchtower
  for (let px = PLAN_A - 2; px <= PLAN_B + 1; px += 22) {
    g.box(px, 72, PLAN_C - 1, px + 3, PLATE, PLAN_C + 3, PAL.oakDark);
    g.box(px, 72, PLAN_D - 1, px + 3, PLATE, PLAN_D + 3, PAL.oakDark);
  }
  for (let pz = PLAN_C + 1; pz <= PLAN_D; pz += 14) {
    g.box(PLAN_A - 3, 72, pz, PLAN_A + 1, PLATE, pz + 3, PAL.oakDark);
    g.box(PLAN_B - 1, 72, pz, PLAN_B + 3, PLATE, pz + 3, PAL.oakDark);
  }
  // Eaves beam ring (`y = PLATE - 3..PLATE`)
  g.box(PLAN_A - 3, PLATE - 3, PLAN_C - 1, PLAN_B + 3, PLATE, PLAN_C + 3, PAL.oakDark);
  g.box(PLAN_A - 3, PLATE - 3, PLAN_D - 1, PLAN_B + 3, PLATE, PLAN_D + 3, PAL.oakDark);
  g.box(PLAN_A - 3, PLATE - 3, PLAN_C - 1, PLAN_A + 1, PLATE, PLAN_D + 3, PAL.oakDark);
  g.box(PLAN_B - 1, PLATE - 3, PLAN_C - 1, PLAN_B + 3, PLATE, PLAN_D + 3, PAL.oakDark);

  // Cantilevered Side Machicolation Watch-Boxes on West & East Flanks (`y = 72..100, z = 44..68`)
  for (const isWest of [true, false]) {
    const bx0 = isWest ? PLAN_A - 8 : PLAN_B + 1;
    const bx1 = isWest ? PLAN_A - 1 : PLAN_B + 8;
    const outerX = isWest ? bx0 : bx1;
    // Watch-box floor & timber side walls
    g.box(bx0, 71, 44, bx1, 73, 68, PAL.oakDark);
    g.box(bx0, 73, 44, bx1, 98, 46, PAL.oakMid);
    g.box(bx0, 73, 66, bx1, 98, 68, PAL.oakMid);
    g.box(outerX - (isWest ? 0 : 1), 73, 44, outerX + (isWest ? 1 : 0), 86, 68, PAL.oakDark);
    // Arrow-slit lookout bay across outer face of watch-box (`y = 86..96`)
    g.box(outerX - (isWest ? 0 : 1), 86, 55, outerX + (isWest ? 1 : 0), 96, 57, PAL.oakDark);
    g.box(outerX - (isWest ? 0 : 1), 86, 49, outerX + (isWest ? 1 : 0), 96, 50, PAL.ironDark, MAT_METAL);
    g.box(outerX - (isWest ? 0 : 1), 86, 62, outerX + (isWest ? 1 : 0), 96, 63, PAL.ironDark, MAT_METAL);
    // Sloped shingle rain hood over side watch-box (`y = 97..104`)
    for (let dx = 0; dx <= 8; dx++) {
      const hy = 104 - Math.round(dx * 0.8);
      const hx = isWest ? PLAN_A - 1 - dx : PLAN_B + 1 + dx;
      g.box(hx, hy, 42, hx, hy + 1, 70, woodShingle);
    }
    // Open walkthrough from 2nd-floor gallery into side watch-box
    g.clear(isWest ? PLAN_A - 2 : PLAN_B - 2, 73, 48, isWest ? PLAN_A + 2 : PLAN_B + 2, 95, 64);
  }

  // Front & Rear Watchtower Lookout Windows with Protruding Timber Shutter Hoods (`glassPanes`)
  const frontWins = [38, 66, 86, 106, 134];
  for (const wx of frontWins) {
    g.clear(wx - 5, 86, PLAN_D - 3, wx + 5, 98, PLAN_D + 4);
    g.box(wx - 7, 84, PLAN_D, wx + 7, 86, PLAN_D + 4, PAL.oakDark);
    g.box(wx - 7, 98, PLAN_D, wx + 7, 100, PLAN_D + 4, PAL.oakDark);
    g.box(wx - 6, 100, PLAN_D + 2, wx + 6, 102, PLAN_D + 5, PAL.oakMid);
    g.box(wx, 86, PLAN_D, wx, 98, PLAN_D + 1, PAL.ironDark, MAT_METAL);
    if (!isLod1) {
      panesRaw.push({
        position: [toX(wx - 2.5), toY(92), toZ(PLAN_D + 0.5)],
        rotation: [0, 0, 0],
        size: [0.28, 0.72],
        tint: 0xc2d8ea,
      });
      panesRaw.push({
        position: [toX(wx + 2.5), toY(92), toZ(PLAN_D + 0.5)],
        rotation: [0, 0, 0],
        size: [0.28, 0.72],
        tint: 0xc2d8ea,
      });
    }
  }

  // Rear watchtower doorway (from stairs at `x = 50..62`) & rear lookout windows (`x = 86, 114, 136`)
  g.clear(49, 73, PLAN_C - 2, 63, 98, PLAN_C + 5);
  g.box(47, 98, PLAN_C - 2, 65, 101, PLAN_C + 4, PAL.oakDark);
  for (const wx of [86, 114, 136]) {
    g.clear(wx - 5, 86, PLAN_C - 3, wx + 5, 98, PLAN_C + 4);
    g.box(wx - 7, 84, PLAN_C - 3, wx + 7, 86, PLAN_C + 1, PAL.oakDark);
    g.box(wx - 7, 98, PLAN_C - 3, wx + 7, 100, PLAN_C + 1, PAL.oakDark);
    g.box(wx, 86, PLAN_C, wx, 98, PLAN_C + 1, PAL.ironDark, MAT_METAL);
  }

  // Interior 2nd-Floor Portcullis Windlass Mechanism (`x = 68..104, y = 73..90, z = 68..76`)
  for (const wx of [68, 101]) {
    g.box(wx, 73, 68, wx + 3, 86, 76, PAL.oakDark);
    g.box(wx, 80, 70, wx + 3, 84, 74, PAL.ironDark, MAT_METAL);
  }
  g.box(67, 80, 71, 105, 84, 74, PAL.oakLight);
  g.box(71, 78, 69, 73, 86, 76, PAL.ironDark, MAT_METAL);
  g.box(99, 78, 69, 101, 86, 76, PAL.ironDark, MAT_METAL);
  // Twin vertical iron hoisting chains descending from drum straight through floor slots to portcullis
  g.box(GATE_X0 + 9, 64, 75, GATE_X0 + 10, 82, 76, PAL.ironMid, MAT_METAL);
  g.box(GATE_X1 - 10, 64, 75, GATE_X1 - 9, 82, 76, PAL.ironMid, MAT_METAL);
  // Bronze alarm gong suspended near front watch bay
  g.box(86, 94, 54, 86, 103, 54, PAL.ironDark, MAT_METAL);
  g.box(83, 87, 54, 89, 93, 55, PAL.bronzeBell, MAT_METAL);

  // Pitched Wood-Shingle Gable Roof over Gatehouse (`x = PLAN_A - 6..PLAN_B + 6, z = PLAN_C - 5..PLAN_D + 7`)
  const halfSpan = 34;
  const ridgeRise = 26;
  for (let dz = 0; dz <= halfSpan; dz++) {
    const ry = PLATE + Math.round(((halfSpan - dz) / halfSpan) * ridgeRise);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    g.box(PLAN_A - 6, ry, zN, PLAN_B + 6, ry + 2, zN, woodShingle);
    g.box(PLAN_A - 6, ry, zS, PLAN_B + 6, ry + 2, zS, woodShingle);

    if (dz < halfSpan - 4) {
      g.box(PLAN_A - 1, PLATE, zN, PLAN_A + 1, ry, zN, PAL.plasterWarm);
      g.box(PLAN_A - 1, PLATE, zS, PLAN_A + 1, ry, zS, PAL.plasterWarm);
      g.box(PLAN_B - 1, PLATE, zN, PLAN_B + 1, ry, zN, PAL.plasterWarm);
      g.box(PLAN_B - 1, PLATE, zS, PLAN_B + 1, ry, zS, PAL.plasterWarm);
    }

    g.box(PLAN_A - 7, ry - 1, zN, PLAN_A - 5, ry + 3, zN, PAL.oakDark);
    g.box(PLAN_A - 7, ry - 1, zS, PLAN_A - 5, ry + 3, zS, PAL.oakDark);
    g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 7, ry + 3, zN, PAL.oakDark);
    g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 7, ry + 3, zS, PAL.oakDark);
  }

  // West & East Gable Half-Timber King-Post & Diagonal Struts projecting 2 voxels proud
  for (const gx of [PLAN_A - 3, PLAN_B + 1]) {
    g.box(gx, PLATE, MID_Z - 1, gx + 2, PLATE + ridgeRise - 2, MID_Z + 1, PAL.oakDark);
    for (let k = 0; k < 14; k++) {
      g.box(gx, PLATE + 3 + k, MID_Z - 2 - k, gx + 2, PLATE + 5 + k, MID_Z - k, PAL.oakDark);
      g.box(gx, PLATE + 3 + k, MID_Z + k, gx + 2, PLATE + 5 + k, MID_Z + 2 + k, PAL.oakDark);
    }
  }

  // Heavy Shingle Ridge Cap Beam (`y = 130..133`)
  g.box(PLAN_A - 7, PLATE + ridgeRise + 1, MID_Z - 2, PLAN_B + 7, PLATE + ridgeRise + 4, MID_Z + 2, PAL.shingleRidge);

  // Central Ridge Bell-Turret / Signal Cupola (`x = 78..94, y = 128..148, z = 48..64`)
  g.box(78, 126, 48, 94, 133, 64, oakDarkTimber);
  for (const [cx, cz] of [[79, 49], [92, 49], [79, 62], [92, 62]]) {
    g.box(cx, 133, cz, cx + 1, 142, cz + 1, PAL.oakMid);
  }
  g.box(84, 135, 54, 88, 139, 58, PAL.bronzeBell, MAT_METAL);
  for (let s = 0; s < 6; s++) {
    g.box(77 + s, 142 + s, 47 + s, 95 - s, 142 + s, 65 - s, PAL.shingleRidge);
  }
  g.box(85, 148, 55, 87, 151, 57, PAL.ironDark, MAT_METAL);

  // Rear & Side Wind-Guard Canvas Awnings & Territory Flags (`clothParts`)
  if (!isLod1) {
    clothRaw.push({
      position: [toX(MID_X), toY(80), toZ(PLAN_D + 2.4)],
      rotation: [0, 0, 0],
      size: [1.25, 0.85],
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.9,
    });
    clothRaw.push({
      position: [toX(MID_X), toY(80), toZ(PLAN_C - 2.4)],
      rotation: [0, 0, 0],
      size: [1.25, 0.85],
      tint: PAL.bannerSlate,
      pin: 'top',
      amplitude: 0.04,
      phase: 2.1,
    });
    clothRaw.push({
      position: [toX(PLAN_A - 8.4), toY(80), toZ(MID_Z)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [0.95, 0.72],
      tint: PAL.canvasGuard,
      pin: 'top',
      amplitude: 0.035,
      phase: 1.4,
    });
    clothRaw.push({
      position: [toX(PLAN_B + 8.4), toY(80), toZ(MID_Z)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [0.95, 0.72],
      tint: PAL.canvasGuard,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.7,
    });
  }
}

/**
 * 4. Solid Rear Timber Boarding Staircase ascending cleanly from inner courtyard (`y = 18`)
 *    up to the 2nd-floor rear watch gallery doorway (`x = 50..62, y = 72`).
 */
function buildRearBoardingStairs(g) {
  g.box(20, 18, 18, 30, 19, 30, PAL.stoneCap);

  const steps1 = 14;
  for (let s = 0; s < steps1; s++) {
    const sx0 = 28 + s * 2;
    const sx1 = sx0 + 2;
    const sy = 19 + s * 2;
    g.box(sx0, Math.max(18, sy - 4), 19, sx1, sy, 28, PAL.oakMid);
    g.box(sx0, sy, 19, sx1, sy + 1, 28, PAL.plankDeck);
    g.box(sx0, sy + 1, 19, sx0 + 1, sy + 12, 20, PAL.oakDark);
    g.box(sx0, sy + 11, 19, sx1, sy + 13, 20, PAL.barkDeep);
  }

  g.box(55, 18, 19, 58, 46, 22, PAL.oakDark);
  g.box(63, 18, 19, 66, 46, 22, PAL.oakDark);
  g.box(54, 45, 19, 66, 47, 30, PAL.plankDeck);
  g.box(54, 47, 19, 66, 58, 20, PAL.oakDark);

  const steps2 = 13;
  for (let s = 0; s < steps2; s++) {
    const sx1 = 56 - s * 2;
    const sx0 = sx1 - 2;
    const sy = 47 + s * 2;
    g.box(sx0, sy - 3, 21, sx1, sy, 29, PAL.oakMid);
    g.box(sx0, sy, 21, sx1, sy + 1, 29, PAL.plankDeck);
    g.box(sx0, sy + 1, 21, sx0 + 1, sy + 12, 22, PAL.oakDark);
    g.box(sx0, sy + 11, 21, sx1, sy + 13, 22, PAL.barkDeep);
  }

  g.box(28, 18, 20, 31, 71, 23, PAL.oakDark);
  g.box(44, 18, 20, 47, 71, 23, PAL.oakDark);
  g.box(28, 70, 20, 64, 72, 30, plankDeckTimber);
  g.box(28, 72, 20, 64, 83, 21, oakDarkTimber);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const MAT_MAP = new Map([
    [PAL.stoneDeep, 'stone'],
    [PAL.stoneMid, 'ashlar'],
    [PAL.stoneLight, 'ashlar'],
    [PAL.stoneCap, 'ashlar'],
    [PAL.cobbleRoad, 'ashlar'],
    [PAL.cobbleTrim, 'ashlar'],
    [fieldstone, 'ashlar'],
    [PAL.barkDeep, 'timber'],
    [PAL.oakDark, 'timber'],
    [PAL.oakMid, 'timber'],
    [PAL.oakLight, 'timber'],
    [PAL.plankDeck, 'timber'],
    [PAL.stakeTip, 'timber'],
    [oakDarkTimber, 'timber'],
    [plankDeckTimber, 'timber'],
    [PAL.plasterWarm, 'plaster'],
    [PAL.shingleA, 'tile'],
    [PAL.shingleB, 'tile'],
    [PAL.shingleRidge, 'tile'],
    [woodShingle, 'tile'],
    [PAL.bannerCrimson, 'fabric'],
    [PAL.bannerOchre, 'fabric'],
    [PAL.bannerSlate, 'fabric'],
    [PAL.canvasGuard, 'fabric'],
    [PAL.ironDark, 'forged_metal'],
    [PAL.ironMid, 'forged_metal'],
    [PAL.steelTip, 'forged_metal'],
    [PAL.bronzeBell, 'brass'],
    [PAL.lampGlow, 'emissive_rune'],
  ]);
  const resolveMat = (v, m) => (m !== undefined ? m : MAT_MAP.get(v) || 'ashlar');
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, v, m) => _origSet(x, y, z, v, resolveMat(v, m));
  g.box = (x0, y0, z0, x1, y1, z1, v, m) => _origBox(x0, y0, z0, x1, y1, z1, v, resolveMat(v, m));
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndRoadway(g);
  buildBastionsAndCarriageGate(g, frames, isLod1, panesRaw, clothRaw);
  buildUpperWatchtowerAndRoof(g, frames, isLod1, panesRaw, clothRaw);
  buildRearBoardingStairs(g);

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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'woodgate_south_passage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'defense_woodgate',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'woodgate_station',
      kind: 'station',
      domain: 'defense',
      socket: 'woodgate_south_passage',
      at: Object.freeze([0, 0, 2.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.44,8.5,5.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_carriage_gate_passage","floorId":0,"floorY":0,"ceiling":3.5,"kind":"gate_passage","x":0,"z":0,"hx":3.2,"hz":1.8}],"connectors":[],"targets":[{"id":"target_woodgate_passage","kind":"defense","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_carriage_gate_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_carriage_gate_passage","floorId":0,"floorY":0,"ceiling":3.5,"kind":"gate_passage","x":-1.4705,"z":0,"hx":1.7295,"hz":1.8},{"roomId":"central_carriage_gate_passage_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":1.8}],"connectors":[{"id":"door_alt_central_carriage_gate_passage_alcove","kind":"doorway","from":"central_carriage_gate_passage","to":"central_carriage_gate_passage_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_woodgate_passage","kind":"defense","at":[-1.4705,0,0]},{"id":"central_carriage_gate_passage_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_carriage_gate_passage"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
