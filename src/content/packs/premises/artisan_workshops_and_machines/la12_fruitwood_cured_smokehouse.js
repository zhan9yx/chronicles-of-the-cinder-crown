/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/la12_fruitwood_cured_smokehouse.js
 * Session 4 LA12 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c11_mch_fruitwood_cured_smokehouse` (Fruitwood-Fired Brick & Timber Smokehouse / 腊肉果木熏房)
 *
 * Artisanal Brick-and-Timber Tower Smokehouse:
 *  1. Grounded Rubble-Stone & Basalt Plinth (`minY = -1.0m`): solid sub-grade foundation skirt
 *     with dressed water-table, flagstone curing floor, and front stone threshold steps.
 *  2. True Unobstructed Masonry Smoke Flue (Firebox -> Interior Baffle -> Roof Chimney Mouth):
 *     external rear stone-and-kiln-brick applewood smoldering firebox (`interiorMeta.firebox`)
 *     ducted cleanly through the rear wall into a completely hollow vertical brick flue shaft
 *     (`interiorMeta.smokeFlue`) rising unobstructed to the open chimney crown at `+11.125m`
 *     plus a central louvered ridge smoke cupola (`interiorMeta.exhaustVents`).
 *  3. Walkable 2-Story Workshop Interior: 1F salting & brining prep room linked via a wide
 *     interior brick archway to the 1F fruitwood curing chamber, with double-tier oak-and-iron
 *     meat curing racks hung with amber-smoked hams and sausages, plus a 2F slatted smoking
 *     rack loft (`interiorMeta.rooms`, `storyHeightsMeters`, `plan`).
 *  4. Four-Sided Deep Architectural Relief: corner & mid-bay granite `steppedPier` pilasters,
 *     red-brick `archRing` portal and window relieving arches, deep-recessed timber-mullioned
 *     windows with hinged open shutters (`glassPanes`), jettied smoked-oak half-timbered upper
 *     story with diagonal braces and brick dentil stringcourses, cantilevered east applewood
 *     woodshed with stacked cordwood logs, wrought-iron cured-ham guild signboard, and workshop
 *     banners & rain-shed awning (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_mch_fruitwood_cured_smokehouse';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid rubble-basalt foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 176;
const DIM_Y = 204;
const DIM_Z = 148;

const PLAN_A = 26;
const PLAN_B = 138;
const PLAN_C = 28;
const PLAN_D = 122;
const MID_X = 82;

const FLOOR_1_Y = 18; // +0.125m flagstone workshop floor
const FLOOR_2_Y = 66; // +3.125m upper double-tier smoking loft
const PLATE = 112; // +6.00m eaves plate

// Unobstructed vertical brick chimney flue coordinates (rear-center)
const FLUE_X0 = 78;
const FLUE_X1 = 86;
const FLUE_Z0 = 32;
const FLUE_Z1 = 40;
const CHIMNEY_TOP_Y = 194;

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
  name: '腊肉果木熏房',
  nameEn: 'Fruitwood-Fired Brick & Timber Smokehouse',
  polityId: 'kingdom_morningstar',
  familyId: 'milling_brewing_processing',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 40 / 16,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_smokehouse_door',
      side: 'front',
      x: toX(56),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  firebox: Object.freeze({
    id: 'rear_fruitwood_firebox',
    fuel: 'applewood_and_cherrywood',
    hearthCenter: Object.freeze({ x: toX(MID_X), y: toY(26), z: toZ(18) }),
    stokingDoor: Object.freeze({ x: toX(MID_X), y: toY(28), z: toZ(10) }),
    ductTunnelBounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(23), z: toZ(18) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(35), z: toZ(FLUE_Z1) }),
    }),
  }),
  smokeFlue: Object.freeze({
    id: 'main_vertical_brick_flue',
    unobstructed: true,
    crossSectionMeters: Object.freeze([
      +((FLUE_X1 - FLUE_X0 + 1) * VS).toFixed(4),
      +((FLUE_Z1 - FLUE_Z0 + 1) * VS).toFixed(4),
    ]),
    inlet: Object.freeze({ x: toX(MID_X), y: toY(24), z: toZ(36) }),
    outlet: Object.freeze({ x: toX(MID_X), y: toY(CHIMNEY_TOP_Y), z: toZ(36) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(23), z: toZ(FLUE_Z0) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
    }),
  }),
  exhaustVents: Object.freeze([
    Object.freeze({
      id: 'chimney_crown_exhaust',
      kind: 'chimney_top',
      x: toX(MID_X),
      y: toY(CHIMNEY_TOP_Y),
      z: toZ(36),
    }),
    Object.freeze({
      id: 'ridge_louvered_cupola_vent',
      kind: 'louvered_cupola',
      x: toX(MID_X),
      y: toY(162),
      z: toZ(78),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'salting_prep_room',
      name: '腌制与备料间',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(31), y: FLOOR1_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(73), y: FLOOR2_M, z: toZ(117) }),
      }),
    }),
    Object.freeze({
      id: 'curing_main_chamber',
      name: '一层果木熏制主室',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(77), y: FLOOR1_M, z: toZ(45) }),
        max: Object.freeze({ x: toX(133), y: FLOOR2_M, z: toZ(117) }),
      }),
    }),
    Object.freeze({
      id: 'upper_curing_loft',
      name: '二层双层挂架熏烤阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(31), y: FLOOR2_M, z: toZ(45) }),
        max: Object.freeze({ x: toX(133), y: toY(PLATE), z: toZ(117) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'salting_butcher_table', role: 'workbench', x: toX(42), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'brine_curing_vats', role: 'storage', x: toX(42), y: FLOOR1_M, z: toZ(92) }),
    Object.freeze({ id: 'lower_meat_curing_rack', role: 'smokehouse_rack', x: toX(106), y: FLOOR1_M, z: toZ(82) }),
    Object.freeze({ id: 'upper_meat_curing_rack', role: 'smokehouse_rack', x: toX(88), y: FLOOR2_M, z: toZ(82) }),
  ]),
});

// Artisan workshop palette (sourced from mastercraftPart1.js)
const PAL = Object.freeze({
  basaltDeep: paint('ashlar', 0x2e3138),
  basaltStone: paint('ashlar', 0x454852),
  graniteDark: paint('ashlar', 0x5c5851),
  graniteMid: paint('ashlar', 0x847e74),
  graniteLight: paint('ashlar', 0xa6a095),
  redBrickA: paint('ashlar', 0x9c422c),
  redBrickB: paint('ashlar', 0x883724),
  kilnBrickDark: paint('ashlar', 0x6e2b1c),
  brickMortar: paint('plaster', 0xb69c84),
  limePlaster: paint('plaster', 0xdcd1bc),
  warmPlaster: paint('plaster', 0xc9b79c),
  flagPaving: paint('ashlar', 0x767168),
  darkPaving: paint('ashlar', 0x4a4c54),
  slateBlue: paint('tile', 0x3b4859),
  slateCharcoal: paint('tile', 0x2d333d),
  terracottaA: paint('tile', 0x9e4b31),
  terracottaB: paint('tile', 0x873d26),
  oakDark: paint('timber', 0x472d1b),
  oakBeam: paint('timber', 0x6b4429),
  oakHoney: paint('timber', 0x9c6a3e),
  walnutRich: paint('timber', 0x543420),
  appleBark: paint('timber', 0x5c3e2a),
  appleEndgrain: paint('endgrain', 0xb57245),
  logEndgrain: paint('endgrain', 0xc79055),
  castIron: paint('metal', 0x282c34),
  wroughtIron: paint('metal', 0x3f4552),
  brassBright: paint('metal', 0xd49f38),
  hamAmber: paint('glaze', 0x8c351e),
  hamGlaze: paint('glaze', 0xb54e28),
  sausageRed: paint('glaze', 0x7a271b),
  shutterGreen: paint('timber', 0x3b5944),
  emberGlow: 0xff8c2b,
  lanternGlow: 0xffe8a6,
});

function brickCourse(_x, y, _z) {
  const band = Math.floor(y / 5) % 3;
  if (band === 0) return PAL.redBrickA;
  if (band === 1) return PAL.redBrickB;
  return PAL.kilnBrickDark;
}

function rubbleCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.basaltStone;
  if (h === 1) return PAL.graniteDark;
  return PAL.graniteMid;
}

function tileRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.terracottaA : PAL.terracottaB;
}

/**
 * 1. Solid grounded rubble-basalt foundation (`minY = -1.0m`), workshop floor,
 *    and front threshold steps.
 */
function buildFoundation(g) {
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 10, PLAN_D + 5, PAL.basaltDeep);
  g.box(PLAN_A - 4, 11, PLAN_C - 4, PLAN_B + 4, 15, PLAN_D + 4, rubbleCourse);
  g.box(PLAN_A - 3, 16, PLAN_C - 3, PLAN_B + 3, 17, PLAN_D + 3, PAL.graniteLight);

  g.box(62, 0, 8, 102, 15, PLAN_C, PAL.basaltDeep);
  g.box(62, 16, 8, 102, 17, PLAN_C, PAL.graniteMid);
  g.box(PLAN_B, 0, 36, 168, 15, 114, PAL.basaltDeep);
  g.box(PLAN_B, 16, 36, 168, 17, 114, PAL.darkPaving);

  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D, PAL.flagPaving);

  g.box(38, 16, PLAN_D + 1, 74, 18, PLAN_D + 5, PAL.graniteMid);
  g.box(40, 16, PLAN_D + 6, 72, 17, PLAN_D + 9, PAL.graniteLight);
  g.box(36, 16, PLAN_D + 1, 38, 21, PLAN_D + 8, PAL.graniteDark);
  g.box(74, 16, PLAN_D + 1, 76, 21, PLAN_D + 8, PAL.graniteDark);
}

/**
 * 2. Two-Story Masonry & Jettied Half-Timbered Shell, Walkable Rooms,
 *    Interior Brick Archway, and Double-Tier Curing Racks.
 */
function buildMainShellAndInterior(g, frames, isLod1, panesRaw, clothRaw) {
  const wallT = 4;

  // Ground Story: Rubble-stone dado (y = 19..28) + Red-brick masonry shell (y = 29..65)
  g.box(PLAN_A, 19, PLAN_C, PLAN_B, 28, PLAN_D, rubbleCourse);
  g.box(PLAN_A, 29, PLAN_C, PLAN_B, FLOOR_2_Y - 1, PLAN_D, brickCourse);
  g.clear(PLAN_A + wallT, 19, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y - 1, PLAN_D - wallT);

  // Moulded oak bressummer belt beam & stone stringcourse at floor 2 jetty (y = 64..67)
  g.box(PLAN_A - 2, 64, PLAN_C - 2, PLAN_B + 2, 65, PLAN_D + 2, PAL.graniteLight);
  g.box(PLAN_A - 2, 66, PLAN_C - 2, PLAN_B + 2, 68, PLAN_D + 2, PAL.oakDark);

  // Upper Story (y = 69..PLATE): Jettied (+1v) warm-plaster & smoked-oak half-timber shell
  const uA = PLAN_A - 1;
  const uB = PLAN_B + 1;
  const uC = PLAN_C - 1;
  const uD = PLAN_D + 1;
  g.box(uA, 69, uC, uB, PLATE, uD, PAL.warmPlaster);
  g.clear(PLAN_A + wallT, 69, PLAN_C + wallT, PLAN_B - wallT, PLATE, PLAN_D - wallT);

  // 2F slatted timber loft deck (open smoke gaps in east curing bay)
  g.box(PLAN_A + wallT, FLOOR_2_Y, PLAN_C + wallT, 74, FLOOR_2_Y + 1, PLAN_D - wallT, PAL.oakBeam);
  for (let gx = 76; gx <= PLAN_B - wallT; gx += 4) {
    g.box(gx, FLOOR_2_Y, PLAN_C + wallT, gx + 1, FLOOR_2_Y + 1, PLAN_D - wallT, PAL.oakBeam);
  }

  // Interior partition wall with wide walkable brick archway (z = 72..104, y = 19..56)
  g.box(74, 19, PLAN_C + wallT, 76, FLOOR_2_Y - 1, PLAN_D - wallT, brickCourse);
  g.clear(73, 19, 72, 77, 56, 104);

  // 1F Salting & Brining Prep Room furnishings
  g.box(34, 19, 54, 48, 29, 70, paint('timber', PAL.oakBeam), 'timber');
  g.box(33, 30, 53, 49, 32, 71, paint('timber', PAL.oakHoney), 'timber');
  g.box(34, 19, 84, 48, 28, 98, PAL.graniteMid);
  g.clear(36, 22, 86, 46, 28, 96);
  for (let s = 0; s < 12; s++) {
    const sy = 21 + s * 4;
    g.box(34 + s * 2, sy, 34, 37 + s * 2, sy + 1, 42, PAL.oakBeam);
  }
  g.clear(34, FLOOR_2_Y, 33, 60, FLOOR_2_Y + 2, 43);

  // 1F & 2F Fruitwood Curing Racks hung with amber-smoked hams & sausages
  for (const rz of [64, 84, 104]) {
    g.box(82, 54, rz, 128, 55, rz + 1, PAL.castIron, MAT_METAL);
    g.box(82, 19, rz, 83, 55, rz + 1, PAL.oakDark);
    g.box(127, 19, rz, 128, 55, rz + 1, PAL.oakDark);
    g.box(50, 94, rz, 126, 95, rz + 1, PAL.castIron, MAT_METAL);
    g.box(50, 106, rz, 126, 107, rz + 1, PAL.castIron, MAT_METAL);

    const meatStep = isLod1 ? 10 : 6;
    for (let mx = 88; mx <= 122; mx += meatStep) {
      g.box(mx, 48, rz, mx, 53, rz, PAL.wroughtIron, MAT_METAL);
      g.box(mx - 1, 41, rz - 1, mx + 1, 47, rz + 1, mx % 12 === 0 ? PAL.hamGlaze : PAL.hamAmber);
      g.box(mx, 86, rz, mx + 1, 93, rz + 1, PAL.sausageRed);
    }
  }

  // Four-Sided Deep Architectural Relief: Stepped Plinth, Pilasters, Dentil Cornices & Half-Timbering
  for (const [face, u0, u1, midPiers] of [
    ['front', PLAN_A + 2, PLAN_B - 2, [82]],
    ['rear', PLAN_A + 2, PLAN_B - 2, [60, 104]],
    ['left', PLAN_C + 2, PLAN_D - 2, [75]],
    ['right', PLAN_C + 2, PLAN_D - 2, [75]],
  ]) {
    const f = frames[face];

    // Projecting rubble-stone water-table plinth & moulded bevel cap (y = 19..29)
    f(u0 - 2, 19, 1, u1 + 2, 26, 2, rubbleCourse);
    f(u0 - 2, 27, 1, u1 + 2, 28, 3, PAL.graniteLight);

    // Projecting brick dentil stringcourse beneath jetty (y = 58..60)
    for (let du = u0 + 2; du <= u1 - 2; du += 4) {
      f(du, 58, 1, du + 1, 60, 2, PAL.kilnBrickDark);
    }

    // Corner & mid-bay stepped stone pilasters on 1F
    steppedPier(f, { center: u0, base: 19, spring: 63, half: 3, stone: PAL.graniteMid, trim: PAL.graniteLight });
    steppedPier(f, { center: u1, base: 19, spring: 63, half: 3, stone: PAL.graniteMid, trim: PAL.graniteLight });
    for (const mp of midPiers) {
      steppedPier(f, { center: mp, base: 19, spring: 63, half: 2, stone: PAL.kilnBrickDark, trim: PAL.graniteLight });
    }

    // Projecting smoked-oak half-timber studs, rails, corbels & diagonal braces on 2F
    f(u0 - 3, 68, 1, u1 + 3, 70, 3, PAL.oakDark);
    f(u0 - 3, 88, 1, u1 + 3, 90, 3, PAL.oakBeam);
    f(u0 - 3, PLATE - 2, 1, u1 + 3, PLATE, 4, PAL.oakDark);

    const span = u1 - u0;
    const bays = face === 'front' || face === 'rear' ? 5 : 4;
    for (let i = 0; i <= bays; i++) {
      const pu = Math.round(u0 + (span * i) / bays);
      f(pu - 1, 68, 1, pu + 1, PLATE, 3, PAL.oakDark);
      f(pu - 1, 60, 1, pu + 1, 65, 2, PAL.walnutRich);
      f(pu - 1, 63, 2, pu + 1, 66, 3, PAL.walnutRich);
      if (i < bays) {
        const nextU = Math.round(u0 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 8; k++) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          f(bu1, 71 + k * 2, 1, bu1 + 1, 72 + k * 2, 3, PAL.oakBeam);
          f(bu2 - 1, 71 + k * 2, 1, bu2, 72 + k * 2, 3, PAL.oakBeam);
        }
      }
    }
  }

  // Front Main Arched Oak Doorway (x = 40..72, y = 19..58 -> 2.0m wide x 2.5m tall)
  const doorCx = 56;
  const doorR = 16;
  const doorSpring = 42;
  for (let dx = -doorR; dx <= doorR; dx++) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clear(doorCx + dx, 19, PLAN_D - 5, doorCx + dx, topY, PLAN_D + 4);
  }
  archRing(frames.front, {
    center: doorCx,
    spring: doorSpring,
    radius: doorR,
    thickness: 3,
    depth: 5,
    stone: PAL.kilnBrickDark,
    joint: PAL.brickMortar,
    key: PAL.graniteLight,
  });
  // Projecting timber porch hood & rain-shed awning over front door
  g.box(36, 61, PLAN_D + 1, 76, 63, PLAN_D + 12, PAL.oakDark);
  for (let s = 0; s < 5; s++) {
    g.box(35, 64 + s, PLAN_D + 1 + s * 2, 77, 65 + s, PLAN_D + 13 - s, tileRoof);
  }
  clothRaw.push({
    gx: doorCx,
    gy: 58,
    gz: PLAN_D + 12.5,
    rot: [0, 0, 0],
    size: [+(34 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0x8f3424,
    pin: 'top',
    amplitude: 0.045,
  });

  // Wrought-Iron Cured-Ham & Meat-Rack Guild Signboard on Front Right
  g.box(106, 56, PLAN_D + 1, 108, 58, PLAN_D + 14, PAL.castIron, MAT_METAL);
  g.box(106, 46, PLAN_D + 1, 108, 56, PLAN_D + 3, PAL.castIron, MAT_METAL);
  g.box(106, 42, PLAN_D + 5, 108, 53, PLAN_D + 13, PAL.oakBeam);
  g.box(105, 44, PLAN_D + 7, 109, 51, PLAN_D + 11, PAL.hamGlaze);
  g.box(105, 48, PLAN_D + 11, 109, 50, PLAN_D + 12, PAL.brassBright, MAT_METAL);

  // Hanging Front Guild Banners (`clothParts`)
  clothRaw.push({
    gx: 34,
    gy: 84,
    gz: PLAN_D + 4,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: 130,
    gy: 84,
    gz: PLAN_D + 4,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0xc29340,
    pin: 'top',
    amplitude: 0.055,
  });

  // West Wall Spice-Drying Rack & Hanging Herb Hood for Rich Left-Facade Silhouette
  g.box(PLAN_A - 8, 58, 60, PLAN_A - 1, 61, 90, PAL.oakDark);
  for (let s = 0; s < 4; s++) {
    g.box(PLAN_A - 9 + s * 2, 62 + s, 59, PLAN_A - 1, 63 + s, 91, tileRoof);
  }
  g.box(PLAN_A - 6, 32, 62, PLAN_A - 2, 34, 88, PAL.oakBeam);
  g.box(PLAN_A - 6, 19, 62, PLAN_A - 4, 58, 64, PAL.oakDark);
  g.box(PLAN_A - 6, 19, 86, PLAN_A - 4, 58, 88, PAL.oakDark);
  for (let hz = 66; hz <= 84; hz += 6) {
    g.box(PLAN_A - 5, 42, hz, PLAN_A - 3, 55, hz + 2, PAL.hamAmber);
  }

  // Deep-Recessed Timber-Mullioned Windows, Hinged Shutters & Brick Relieving Arches on ALL 4 Faces
  const stampWindow = (face, u, v0, v1, halfW, isLouvered = false, withArch = false) => {
    const f = frames[face];
    // Projecting stone sill + corbelled timber window box
    f(u - halfW - 2, v0 - 3, 0, u + halfW + 2, v0, 4, PAL.graniteLight);
    f(u - halfW - 2, v1, 0, u + halfW + 2, v1 + 2, 4, PAL.oakDark);
    // Flanking timber jambs + projecting open hinged wooden shutters
    f(u - halfW - 2, v0, 0, u - halfW, v1, 3, PAL.oakDark);
    f(u + halfW, v0, 0, u + halfW + 2, v1, 3, PAL.oakDark);
    f(u - halfW - 6, v0 + 1, 1, u - halfW - 3, v1 - 1, 3, PAL.shutterGreen);
    f(u + halfW + 3, v0 + 1, 1, u + halfW + 6, v1 - 1, 3, PAL.shutterGreen);

    if (withArch && halfW >= 5) {
      archRing(f, {
        center: u,
        spring: v1 - 1,
        radius: halfW,
        thickness: 2,
        depth: 3,
        stone: PAL.kilnBrickDark,
        joint: PAL.brickMortar,
        key: PAL.graniteLight,
      });
    }

    if (isLouvered) {
      for (let vy = v0 + 2; vy <= v1 - 2; vy += 3) {
        f(u - halfW + 1, vy, 0, u + halfW - 1, vy + 1, 2, PAL.walnutRich);
      }
    } else {
      f(u, v0, 0, u, v1, 2, PAL.oakDark);
      const vm = (v0 + v1) >> 1;
      f(u - halfW, vm, 0, u + halfW, vm, 2, PAL.oakDark);
      f(u - halfW + 2, v0 + 2, -2, u + halfW - 2, v1 - 2, -2, PAL.lanternGlow, MAT_LAMP);
    }

    let gx = u;
    let gz = PLAN_D;
    let rotY = 0;
    if (face === 'front') { gx = u; gz = PLAN_D + 0.5; rotY = 0; }
    else if (face === 'rear') { gx = u; gz = PLAN_C - 0.5; rotY = 0; }
    else if (face === 'left') { gx = PLAN_A - 0.5; gz = u; rotY = Math.PI * 0.5; }
    else { gx = PLAN_B + 0.5; gz = u; rotY = Math.PI * 0.5; }

    if (!isLouvered) {
      panesRaw.push({
        gx,
        gy: (v0 + v1) * 0.5,
        gz,
        rot: [0, rotY, 0],
        size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
        tint: 0xffebc2,
      });
    }
  };

  // Front windows
  stampWindow('front', 106, 34, 52, 6, false, true);
  stampWindow('front', 50, 76, 98, 6, false, false);
  stampWindow('front', 82, 76, 98, 7, true, false);
  stampWindow('front', 114, 76, 98, 6, false, false);

  // Rear windows
  stampWindow('rear', 44, 34, 52, 6, false, true);
  stampWindow('rear', 120, 34, 52, 6, false, true);
  stampWindow('rear', 48, 76, 98, 6, false, false);
  stampWindow('rear', 116, 76, 98, 6, false, false);

  // Left (West) facade windows
  stampWindow('left', 48, 34, 52, 6, false, true);
  stampWindow('left', 102, 34, 52, 6, false, true);
  stampWindow('left', 52, 76, 98, 6, true, false);
  stampWindow('left', 98, 76, 98, 6, false, false);

  // Right (East) facade windows
  stampWindow('right', 52, 34, 52, 6, false, false);
  stampWindow('right', 98, 34, 52, 6, false, false);
  stampWindow('right', 52, 76, 98, 6, false, false);
  stampWindow('right', 98, 76, 98, 6, true, false);

  // Hanging side banners on West & East (`clothParts`)
  clothRaw.push({
    gx: PLAN_A - 3.5,
    gy: 84,
    gz: 75,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(9 * VS).toFixed(4), +(18 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.05,
  });
  clothRaw.push({
    gx: PLAN_B + 3.5,
    gy: 88,
    gz: 75,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(9 * VS).toFixed(4), +(18 * VS).toFixed(4)],
    tint: 0xc29340,
    pin: 'top',
    amplitude: 0.05,
  });
}

/**
 * 3. External Rear Fruitwood Smoldering Firebox + True Unobstructed Masonry Flue
 *    rising all the way through the building to the open chimney mouth at y = 194.
 */
function buildFireboxAndUnobstructedFlue(g) {
  g.box(66, 18, 10, 98, 48, 28, brickCourse);
  for (let h = 0; h < 7; h++) {
    g.box(65, 49 + h, 10 + h * 2, 99, 49 + h, 28, PAL.slateBlue);
  }
  g.clear(72, 22, 13, 92, 40, 26);
  g.box(74, 21, 15, 90, 22, 25, paint('ashlar', PAL.emberGlow), MAT_LAMP);
  g.clear(76, 22, 9, 88, 36, 13);
  g.box(75, 22, 10, 76, 37, 11, PAL.castIron, MAT_METAL);
  g.box(88, 22, 10, 89, 37, 11, PAL.castIron, MAT_METAL);
  g.box(75, 36, 10, 89, 38, 11, PAL.castIron, MAT_METAL);
  for (let gx = 78; gx <= 86; gx += 3) {
    g.box(gx, 22, 10, gx, 35, 10, PAL.wroughtIron, MAT_METAL);
  }

  const cX0 = FLUE_X0 - 4;
  const cX1 = FLUE_X1 + 4;
  const cZ0 = FLUE_Z0 - 4;
  const cZ1 = FLUE_Z1 + 4;
  g.box(cX0, 18, cZ0, cX1, CHIMNEY_TOP_Y, cZ1, brickCourse);

  for (const cy of [158, 176, 191]) {
    g.box(cX0 - 1, cy, cZ0 - 1, cX1 + 1, cy + 2, cZ1 + 1, PAL.graniteLight);
  }
  g.box(cX0 - 2, CHIMNEY_TOP_Y - 1, cZ0 - 2, cX1 + 2, CHIMNEY_TOP_Y, cZ1 + 2, PAL.graniteMid);

  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1]]) {
    g.box(px, CHIMNEY_TOP_Y + 1, pz, px, CHIMNEY_TOP_Y + 6, pz, PAL.castIron, MAT_METAL);
  }
  g.box(cX0 - 2, CHIMNEY_TOP_Y + 7, cZ0 - 2, cX1 + 2, CHIMNEY_TOP_Y + 8, cZ1 + 2, PAL.slateCharcoal);

  // TRUE UNOBSTRUCTED SMOKE DUCT + VERTICAL FLUE SHAFT
  g.clear(FLUE_X0, 23, 18, FLUE_X1, 35, FLUE_Z1);
  g.clear(FLUE_X0 + 1, 24, FLUE_Z1, FLUE_X1 - 1, 34, FLUE_Z1 + 5);
  g.clear(FLUE_X0 + 1, 74, FLUE_Z1, FLUE_X1 - 1, 84, FLUE_Z1 + 5);
  g.clear(FLUE_X0, 23, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 5, FLUE_Z1);
}

/**
 * 4. Steep-Pitched Terracotta Roof, Projecting Timber Bargeboards, and
 *    Central Louvered Smoke Cupola Pavilion (`y = 148..172`).
 */
function buildRoofAndLouveredCupola(g) {
  const roofBaseY = PLATE;
  const ridgeZ = (PLAN_C + PLAN_D) >> 1;
  const halfDepth = (PLAN_D - PLAN_C) >> 1;
  const overhangX = 5;
  const overhangZ = 6;
  const roofH = 42;

  for (let h = 0; h <= roofH; h++) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, tileRoof);
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, tileRoof);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 2, ry, z1 - 3, PAL.warmPlaster);
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.warmPlaster);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.oakDark);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.oakDark);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.oakDark);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.oakDark);
    }
  }
  g.box(PLAN_A - overhangX, roofBaseY + roofH, ridgeZ - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, ridgeZ + 2, PAL.slateCharcoal);

  const cX0 = 68;
  const cX1 = 96;
  const cZ0 = 64;
  const cZ1 = 92;
  g.box(cX0, 148, cZ0, cX1, 151, cZ1, PAL.oakDark);
  g.clear(cX0 + 3, 144, cZ0 + 3, cX1 - 3, 168, cZ1 - 3);
  for (const [px, pz] of [[cX0, cZ0], [cX1 - 2, cZ0], [cX0, cZ1 - 2], [cX1 - 2, cZ1 - 2]]) {
    g.box(px, 151, pz, px + 2, 166, pz + 2, PAL.oakDark);
  }
  for (let ly = 153; ly <= 164; ly += 3) {
    g.box(cX0 + 3, ly, cZ0, cX1 - 3, ly + 1, cZ0 + 1, PAL.oakBeam);
    g.box(cX0 + 3, ly, cZ1 - 1, cX1 - 3, ly + 1, cZ1, PAL.oakBeam);
    g.box(cX0, ly, cZ0 + 3, cX0 + 1, ly + 1, cZ1 - 3, PAL.oakBeam);
    g.box(cX1 - 1, ly, cZ0 + 3, cX1, ly + 1, cZ1 - 3, PAL.oakBeam);
  }
  for (let h = 0; h <= 9; h++) {
    const ins = Math.floor(h * 1.4);
    const rx0 = cX0 - 3 + ins;
    const rx1 = cX1 + 3 - ins;
    const rz0 = cZ0 - 3 + ins;
    const rz1 = cZ1 + 3 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, 166 + h, rz0, rx1, 166 + h, rz1, PAL.slateBlue);
  }
  g.box(MID_X - 1, 176, 77, MID_X + 1, 182, 79, PAL.wroughtIron, MAT_METAL);
}

/**
 * 5. Cantilevered East Applewood Woodshed, Stacked Fruitwood Cordwood Logs,
 *    and Outdoor Brine Barrels.
 */
function buildEastFruitwoodShed(g, isLod1, clothRaw) {
  const sX0 = PLAN_B + 1;
  const sX1 = 166;
  const sZ0 = 40;
  const sZ1 = 110;

  for (const pz of [42, 74, 106]) {
    g.box(sX1 - 3, 18, pz, sX1, 62, pz + 3, PAL.oakDark);
    g.box(sX1 - 3, 52, pz - 3, sX1, 56, pz + 6, PAL.walnutRich);
  }
  g.box(sX1 - 3, 60, sZ0, sX1, 63, sZ1, PAL.oakDark);

  for (let dx = 0; dx <= sX1 - sX0 + 3; dx++) {
    const ry = 76 - Math.floor(dx * 0.5);
    g.box(sX0 + dx, ry, sZ0 - 2, sX0 + dx, ry + 2, sZ1 + 2, tileRoof);
  }

  const logStepY = isLod1 ? 5 : 3;
  const logStepZ = isLod1 ? 6 : 4;
  for (let ly = 19; ly <= 42; ly += logStepY) {
    for (let lz = 46; lz <= 86; lz += logStepZ) {
      const col = ((ly + lz) % 2 === 0) ? PAL.appleBark : PAL.walnutRich;
      const endCol = ((ly + lz) % 3 === 0) ? PAL.appleEndgrain : PAL.logEndgrain;
      g.box(144, ly, lz, 158, ly + 2, lz + 2, col);
      g.box(159, ly, lz, 159, ly + 2, lz + 2, endCol);
    }
  }

  for (const bz of [94, 104]) {
    g.box(146, 18, bz - 3, 154, 30, bz + 3, PAL.oakBeam);
    g.box(146, 21, bz - 3, 154, 22, bz + 3, PAL.castIron, MAT_METAL);
    g.box(146, 27, bz - 3, 154, 28, bz + 3, PAL.castIron, MAT_METAL);
  }

  clothRaw.push({
    gx: sX1 + 1,
    gy: 56,
    gz: 75,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(44 * VS).toFixed(4), +(8 * VS).toFixed(4)],
    tint: 0xb39262,
    pin: 'top',
    amplitude: 0.04,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const MAT_MAP = new Map([
    [PAL.basaltDeep, 'ashlar'],
    [PAL.basaltStone, 'ashlar'],
    [PAL.graniteDark, 'ashlar'],
    [PAL.graniteMid, 'ashlar'],
    [PAL.graniteLight, 'ashlar'],
    [PAL.redBrickA, 'ashlar'],
    [PAL.redBrickB, 'ashlar'],
    [PAL.kilnBrickDark, 'ashlar'],
    [PAL.flagPaving, 'ashlar'],
    [PAL.darkPaving, 'ashlar'],
    [brickCourse, 'ashlar'],
    [PAL.brickMortar, 'plaster'],
    [PAL.limePlaster, 'plaster'],
    [PAL.warmPlaster, 'plaster'],
    [PAL.slateBlue, 'tile'],
    [PAL.slateCharcoal, 'tile'],
    [PAL.terracottaA, 'tile'],
    [PAL.terracottaB, 'tile'],
    [PAL.oakDark, 'timber'],
    [PAL.oakBeam, 'timber'],
    [PAL.oakHoney, 'timber'],
    [PAL.walnutRich, 'timber'],
    [PAL.appleBark, 'timber'],
    [PAL.shutterGreen, 'timber'],
    [PAL.appleEndgrain, 'endgrain'],
    [PAL.logEndgrain, 'endgrain'],
    [PAL.castIron, 'forged_metal'],
    [PAL.wroughtIron, 'forged_metal'],
    [PAL.brassBright, 'brass'],
    [PAL.hamAmber, 'glaze'],
    [PAL.hamGlaze, 'glaze'],
    [PAL.sausageRed, 'glaze'],
    [PAL.emberGlow, 'emissive_rune'],
    [PAL.lanternGlow, 'emissive_rune'],
  ]);
  const resolveMat = (v, m) => (m !== undefined ? m : MAT_MAP.get(v) || 'ashlar');
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, v, m) => _origSet(x, y, z, v, resolveMat(v, m));
  g.box = (x0, y0, z0, x1, y1, z1, v, m) => _origBox(x0, y0, z0, x1, y1, z1, v, resolveMat(v, m));
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildFoundation(g);
  buildMainShellAndInterior(g, frames, isLod1, panesRaw, clothRaw);
  buildRoofAndLouveredCupola(g);
  buildEastFruitwoodShed(g, isLod1, clothRaw);
  buildFireboxAndUnobstructedFlue(g);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffebc2,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([toX(cp.gx), toY(cp.gy), toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.81).toFixed(2),
      }),
    ),
  );

  const halfWM = +((DIM_X * VS) * 0.5).toFixed(4);
  const halfDM = +((DIM_Z * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
    h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smokehouse_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'sock_smokehouse_station',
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
      id: 'fruitwood_cured_smokehouse_station',
      kind: 'station',
      domain: 'smokehouse_curing',
      socket: 'sock_smokehouse_station',
      at: Object.freeze([0, 0.9, 0.7]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,7.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"curing_main_chamber","floorId":0,"kind":"hall","x":0,"z":0,"hx":3,"hz":2.5,"floorY":0,"ceiling":6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"curing_main_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"curing_main_chamber","floorId":0,"kind":"hall","x":-1.3825,"z":0,"hx":1.6175,"hz":2.5,"floorY":0,"ceiling":6},{"roomId":"curing_main_chamber_alcove","floorId":0,"floorY":0,"ceiling":6,"kind":"alcove","x":1.7425,"z":0,"hx":1.2575,"hz":2.5}],"connectors":[{"id":"door_alt_curing_main_chamber_alcove","kind":"doorway","from":"curing_main_chamber","to":"curing_main_chamber_alcove","points":[[-0.412,0,0],[0.988,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.3825,0,0]},{"id":"curing_main_chamber_alcove_target","kind":"room","at":[1.7425,0,0]}],"parts":[{"id":"finish_trim","roomId":"curing_main_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
