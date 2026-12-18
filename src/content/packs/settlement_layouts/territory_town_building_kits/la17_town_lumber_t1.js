/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_lumber_t1.js
 * Session 4 LA17 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c7_town_lumber_t1` (Forest-Edge Logging & Sawing Shed / 伐木锯木坊一阶)
 *
 * Tier-1 Frontier Territory Timber-Sawing Workshop:
 *  1. Deep Fieldstone Foundation (`minY = -1.0m`): solid cobble-and-granite sub-grade plinth
 *     descending continuously to `gy = 0`, shifted cleanly via direct `object3D.buffers[i].positions`
 *     Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Open-Air Heavy-Timber Sawing Pavilion (`x = 20..92`): stone-shoed rough-hewn oak posts
 *     with diagonal knee braces, exposed gable trusses under a wide cedar-shingle pitched roof,
 *     two-person timber sawhorse trestle cradling a half-sawn pine log with forged-iron ripsaw
 *     and golden sawdust mound, plus a west-side inclined log-roller rack stacked with barked logs.
 *  3. Attached Half-Timber Tool & Sharpening Cabin (`x = 92..140`): walkable through-connection
 *     from the sawing pavilion, workbench, grindstone, deep-recessed timber-mullioned windows
 *     (`10 glassPanes`), and a fieldstone workshop stove with a TRUE UNOBSTRUCTED VERTICAL FLUE
 *     rising cleanly through the roof to `+7.00m` (`interiorMeta.stove`, `interiorMeta.smokeFlue`).
 *  4. Four-Sided High-Relief Craft & Textile Accents: `steppedPier` stone pilasters, `archRing`
 *     cabin doorway, half-timber diagonal braces, forestry guild signboard, and 6 sawdust-guard
 *     canvas curtains & guild banners (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lumber_t1';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 140;
const DIM_Z = 124;

const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 24;
const PLAN_D = 104;
const MID_X = 80;
const MID_Z = 64;
const CABIN_SPLIT_X = 92;

const FLOOR_1_Y = 18; // +0.125m timber & flagstone workshop floor
const PLATE = 72; // +3.50m eaves plate

// Unobstructed workshop stove chimney flue (rear-east cabin wall)
const STOVE_FLUE = Object.freeze({ x0: 119, x1: 123, z0: 29, z1: 33, topY: 128 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const STORY1_H = +((PLATE - FLOOR_1_Y) * VS).toFixed(4);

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
  name: '伐木锯木坊一阶',
  nameEn: 'Forest-Edge Logging & Sawing Shed',
  buildingRole: 'territory_lumber_t1',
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
  storyHeightsMeters: Object.freeze([STORY1_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'west_open_shed_entry',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(44 * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'front_open_shed_bay',
      side: 'front',
      x: toX(56),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(56 * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'front_tool_cabin_door',
      side: 'front',
      x: toX(116),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stove: Object.freeze({
    id: 'cabin_fieldstone_stove',
    hearthCenter: Object.freeze({ x: toX(121), y: toY(23), z: toZ(33) }),
  }),
  smokeFlue: Object.freeze({
    id: 'stove_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(121), y: toY(23), z: toZ(31) }),
    outlet: Object.freeze({ x: toX(121), y: toY(STOVE_FLUE.topY), z: toZ(31) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(STOVE_FLUE.x0), y: toY(22), z: toZ(STOVE_FLUE.z0) }),
      max: Object.freeze({ x: toX(STOVE_FLUE.x1), y: toY(STOVE_FLUE.topY), z: toZ(STOVE_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_sawing_shed',
      name: '敞口原木截锯棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(90), y: toY(PLATE), z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'tool_sharpening_cabin',
      name: '半木工具磨锯小屋',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(96), y: FLOOR1_M, z: toZ(36) }),
        max: Object.freeze({ x: toX(136), y: toY(PLATE), z: toZ(100) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'crosscut_sawhorse_trestle', role: 'workbench', x: toX(58), y: FLOOR1_M, z: toZ(64) }),
    Object.freeze({ id: 'tool_sharpening_bench', role: 'workbench', x: toX(126), y: FLOOR1_M, z: toZ(66) }),
    Object.freeze({ id: 'west_log_roller_rack', role: 'storage', x: toX(13), y: FLOOR1_M, z: toZ(64) }),
  ]),
});

// Frontier Territory Forestry & Timber-Shed Palette
const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x45474a),
  stoneMid: paint('ashlar', 0x66686a),
  stoneLight: paint('ashlar', 0x87898a),
  cobbleLight: paint('ashlar', 0x9c9a92),
  wattlePlaster: paint('plaster', 0xd9cdb8),
  wattleShade: paint('plaster', 0xc4b59c),
  barkDark: paint('timber', 0x473120),
  oakDark: paint('timber', 0x543822),
  oakMid: paint('timber', 0x734e30),
  oakLight: paint('timber', 0x996b42),
  pinePlank: paint('timber', 0xb88958),
  logEndgrain: paint('endgrain', 0xd4aa74),
  sawdustGold: paint('thatch', 0xdeb96c),
  shingleA: paint('tile', 0x6e4a2e),
  shingleB: paint('tile', 0x5c3c24),
  shingleRidge: paint('timber', 0x422b19),
  forestGreen: 0x355c3e,
  canvasCream: 0xd1c2a3,
  ironDark: paint('metal', 0x2d323b),
  steelBlade: paint('metal', 0x8d97a6),
  brassMid: paint('metal', 0xb88b3a),
  emberGlow: 0xff8a2b,
  lampGlow: 0xfff0c2,
});

function fieldstone(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.stoneDeep;
  if (h === 1) return PAL.stoneMid;
  return PAL.stoneLight;
}

function cedarShingle(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.shingleA : PAL.shingleB;
}

/**
 * 1. Solid Grounded Fieldstone Foundation (`minY = -1.0m`), Timber Work Deck,
 *    and West Log-Roller Apron.
 */
function buildFoundation(g) {
  // Deep solid fieldstone foundation under entire shed + tool cabin + west log rack
  g.box(6, 0, PLAN_C - 5, PLAN_B + 12, 10, PLAN_D + 6, PAL.stoneDeep);
  g.box(6, 11, PLAN_C - 4, PLAN_B + 11, 15, PLAN_D + 5, fieldstone);
  g.box(8, 16, PLAN_C - 3, PLAN_B + 10, 17, PLAN_D + 4, PAL.cobbleLight);

  // 1F compacted flagstone & timber plank work floor (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, CABIN_SPLIT_X, 18, PLAN_D, PAL.stoneMid);
  g.box(CABIN_SPLIT_X, 18, PLAN_C, PLAN_B, 18, PLAN_D, PAL.oakMid);

  // Golden sawdust patch beneath the central sawing trestle
  g.box(44, 18, 52, 74, 18, 76, PAL.sawdustGold);
  g.box(50, 19, 58, 68, 19, 70, PAL.sawdustGold);
}

/**
 * 2. Open-Air Heavy-Timber Sawing Pavilion (`x = 20..92`), Two-Person Sawhorse Trestle,
 *    Half-Sawn Pine Log with Forged-Iron Crosscut Saw, and West Log-Roller Rack.
 */
function buildSawingShedAndLogRack(g, frames, isLod1, panesRaw, clothRaw) {
  // Stone-shoed heavy rough-hewn oak shed posts along front, west, and rear
  const shedPosts = [
    [PLAN_A, PLAN_C],
    [56, PLAN_C],
    [PLAN_A, MID_Z],
    [PLAN_A, PLAN_D - 3],
    [56, PLAN_D - 3],
  ];
  for (const [px, pz] of shedPosts) {
    // Fieldstone pier shoe (`y = 18..28`)
    g.box(px - 1, 18, pz - 1, px + 4, 28, pz + 4, fieldstone);
    g.box(px - 1, 28, pz - 1, px + 4, 29, pz + 4, PAL.cobbleLight);
    // Heavy bark-edged timber column (`y = 29..PLATE`)
    g.box(px, 29, pz, px + 3, PLATE, pz + 3, PAL.barkDark);
    // Diagonal timber knee braces under eaves beams
    for (let k = 0; k < 10; k++) {
      if (px + 4 + k < CABIN_SPLIT_X) g.box(px + 3 + k, PLATE - 12 + k, pz + 1, px + 4 + k, PLATE - 10 + k, pz + 2, PAL.oakMid);
      if (px - 1 - k >= PLAN_A) g.box(px - 1 - k, PLATE - 12 + k, pz + 1, px - k, PLATE - 10 + k, pz + 2, PAL.oakMid);
      if (pz + 4 + k <= PLAN_D) g.box(px + 1, PLATE - 12 + k, pz + 3 + k, px + 2, PLATE - 10 + k, pz + 4 + k, PAL.oakMid);
      if (pz - 1 - k >= PLAN_C) g.box(px + 1, PLATE - 12 + k, pz - 1 - k, px + 2, PLATE - 10 + k, pz - k, PAL.oakMid);
    }
  }

  // Heavy perimeter timber eaves beams & tie-beams (`y = PLATE - 4..PLATE`)
  g.box(PLAN_A - 2, PLATE - 4, PLAN_C, CABIN_SPLIT_X, PLATE, PLAN_C + 3, PAL.oakDark);
  g.box(PLAN_A - 2, PLATE - 4, PLAN_D - 3, CABIN_SPLIT_X, PLATE, PLAN_D, PAL.oakDark);
  g.box(PLAN_A, PLATE - 4, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, PAL.oakDark);
  g.box(56, PLATE - 4, PLAN_C, 59, PLATE, PLAN_D, PAL.oakDark);

  // Rear partial stone & slatted timber windbreak wall on sawing shed (`z = PLAN_C`)
  g.box(PLAN_A + 4, 19, PLAN_C, CABIN_SPLIT_X, 34, PLAN_C + 3, fieldstone);
  g.box(PLAN_A + 4, 34, PLAN_C - 1, CABIN_SPLIT_X, 35, PLAN_C + 4, PAL.cobbleLight);
  for (let bx = PLAN_A + 6; bx <= CABIN_SPLIT_X - 4; bx += 6) {
    g.box(bx, 36, PLAN_C + 1, bx + 3, PLATE - 4, PLAN_C + 2, PAL.oakMid);
  }
  // Stacked freshly sawn pine planks leaning against rear shed wall
  for (let py = 20; py <= 46; py += 4) {
    g.box(30, py, PLAN_C + 4, 82, py + 2, PLAN_C + 11, PAL.pinePlank);
  }

  // Low front-west timber safety rail & hanging tool rack (`x = 24..55, z = PLAN_D - 2`)
  g.box(24, 30, PLAN_D - 2, 55, 32, PLAN_D, PAL.oakMid);
  for (let rx = 28; rx <= 52; rx += 6) {
    g.box(rx, 19, PLAN_D - 2, rx + 1, 30, PLAN_D - 1, PAL.oakDark);
  }

  // Central Two-Person Hand-Saw Trestle & Half-Sawn Pine Log (`x = 46..74, z = 56..72`)
  for (const tx of [48, 70]) {
    g.box(tx, 19, 57, tx + 2, 31, 59, PAL.oakDark);
    g.box(tx, 19, 69, tx + 2, 31, 71, PAL.oakDark);
    g.box(tx, 30, 56, tx + 2, 33, 72, PAL.oakMid);
  }
  // Large rough-barked pine log resting across sawhorses (`x = 42..78, y = 34..40, z = 61..67`)
  g.box(42, 34, 61, 78, 40, 67, PAL.barkDark);
  g.box(42, 35, 62, 42, 39, 66, PAL.logEndgrain);
  g.box(78, 35, 62, 78, 39, 66, PAL.logEndgrain);
  // Forged-iron two-man crosscut saw wedged vertically in log kerf (`x = 59`)
  g.box(59, 36, 56, 60, 42, 72, PAL.steelBlade, MAT_METAL);
  g.box(59, 38, 54, 60, 44, 56, PAL.oakLight); // front wooden handle
  g.box(59, 38, 72, 60, 44, 74, PAL.oakLight); // rear wooden handle

  // West Side Inclined Log-Roller Rack & Stacked Barked Round Logs (`x = 8..20, z = 32..96`)
  for (const rz of [36, 64, 92]) {
    g.box(8, 18, rz, 10, 28, rz + 2, PAL.oakDark);
    g.box(16, 18, rz, 18, 24, rz + 2, PAL.oakDark);
    g.box(8, 26, rz, 19, 28, rz + 2, PAL.oakMid); // angled skid rail
  }
  const logStep = isLod1 ? 8 : 5;
  for (let lz = 34; lz <= 90; lz += logStep) {
    // Bottom row of stacked logs on skid rack
    g.box(9, 29, lz, 18, 33, lz + 3, PAL.barkDark);
    g.box(9, 30, lz + 1, 9, 32, lz + 2, PAL.logEndgrain);
    if (!isLod1 && lz <= 82) {
      g.box(10, 34, lz + 2, 17, 38, lz + 5, PAL.oakDark);
      g.box(10, 35, lz + 3, 10, 37, lz + 4, PAL.logEndgrain);
    }
  }

  // Hanging iron workshop lanterns on front-west & west shed posts (`glassPanes`)
  for (const [lx, lz, rotY] of [[22, PLAN_D + 2, 0], [58, PLAN_D + 2, 0], [PLAN_A - 2, MID_Z, Math.PI * 0.5]]) {
    g.box(lx - 1, 56, lz - 1, lx + 1, 58, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, 49, lz - 1, lx + 1, 55, lz + 1, PAL.lampGlow, MAT_LAMP);
    g.box(lx - 1, 47, lz - 1, lx + 1, 48, lz + 1, PAL.ironDark, MAT_METAL);
    panesRaw.push({
      gx: lx + (rotY > 0 ? -1 : 0),
      gy: 52,
      gz: lz + (rotY > 0 ? 0 : 1),
      rot: [0, rotY, 0],
      size: [+(4 * VS).toFixed(4), +(8 * VS).toFixed(4)],
      tint: 0xfff0c4,
    });
  }

  // Forestry Guild Signboard hanging from front-center shed beam (`x = 38..48, z = PLAN_D + 2`)
  g.box(42, 62, PLAN_D, 44, 64, PLAN_D + 10, PAL.ironDark, MAT_METAL);
  g.box(42, 50, PLAN_D + 3, 44, 61, PLAN_D + 9, PAL.pinePlank);
  g.box(41, 53, PLAN_D + 5, 45, 58, PLAN_D + 7, PAL.forestGreen);

  // Sawdust-Guard Canvas Curtains & Forestry Guild Pennants (`clothParts`)
  clothRaw.push(
    { gx: 40, gy: 58, gz: PLAN_D + 1.5, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: PAL.canvasCream },
    { gx: 74, gy: 58, gz: PLAN_D + 1.5, rot: [0, 0, 0], size: [+(24 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: PAL.canvasCream },
    { gx: PLAN_A - 2.5, gy: 58, gz: 46, rot: [0, Math.PI * 0.5, 0], size: [+(22 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: PAL.canvasCream },
    { gx: PLAN_A - 2.5, gy: 58, gz: 84, rot: [0, Math.PI * 0.5, 0], size: [+(22 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: PAL.forestGreen },
  );

  // Projecting stepped piers on west & front shed corners for crisp architectural silhouette
  steppedPier(frames.left, { center: PLAN_C + 2, base: 19, spring: PLATE - 2, half: 2, stone: PAL.stoneMid, trim: PAL.cobbleLight });
  steppedPier(frames.left, { center: PLAN_D - 2, base: 19, spring: PLATE - 2, half: 2, stone: PAL.stoneMid, trim: PAL.cobbleLight });
}

/**
 * 3. Attached Half-Timber Tool & Sharpening Cabin (`x = 92..140`),
 *    Deep-Recessed Mullioned Windows, Workbench, and Unobstructed Fieldstone Stove Chimney.
 */
function buildToolCabinAndStoveChimney(g, frames, isLod1, panesRaw, clothRaw) {
  const wallT = 4;

  // Fieldstone dado (`y = 19..30`) + Wattle-and-daub half-timber shell (`y = 31..PLATE`)
  g.box(CABIN_SPLIT_X, 19, PLAN_C, PLAN_B, 30, PLAN_D, fieldstone);
  g.box(CABIN_SPLIT_X, 31, PLAN_C, PLAN_B, PLATE, PLAN_D, PAL.wattlePlaster);
  g.clear(CABIN_SPLIT_X + wallT, 19, PLAN_C + wallT, PLAN_B - wallT, PLATE, PLAN_D - wallT);

  // Wide walkable interior doorway connecting open sawing shed to tool cabin (`x = 92, z = 50..78`)
  g.clear(CABIN_SPLIT_X - 1, 19, 50, CABIN_SPLIT_X + wallT + 1, 56, 78);
  g.box(CABIN_SPLIT_X, 56, 48, CABIN_SPLIT_X + 3, 59, 80, PAL.oakDark);

  // Front arched doorway into tool cabin (`x = 104..128, y = 19..56`)
  const doorCx = 116;
  const doorR = 12;
  const doorSpring = 44;
  for (let dx = -doorR; dx <= doorR; dx++) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clear(doorCx + dx, 19, PLAN_D - 5, doorCx + dx, topY, PLAN_D + 4);
  }
  archRing(frames.front, {
    center: doorCx,
    spring: doorSpring,
    radius: doorR,
    thickness: 2,
    depth: 4,
    stone: PAL.stoneMid,
    joint: PAL.stoneDeep,
    key: PAL.cobbleLight,
  });

  // Interior Tool Sharpening Bench & Grindstone Wheel (`x = 122..135, z = 54..80`)
  g.box(124, 19, 56, 134, 29, 78, PAL.oakMid);
  g.box(123, 30, 55, 135, 31, 79, PAL.pinePlank);
  if (!isLod1) {
    // Rotating whetstone grindwheel on bench
    g.box(127, 32, 62, 131, 38, 68, PAL.stoneLight);
    g.box(126, 35, 65, 132, 35, 65, PAL.ironDark, MAT_METAL);
  }

  // Four-Sided Half-Timber Relief on Tool Cabin (Front, Rear, East)
  for (const [face, u0, u1] of [
    ['front', CABIN_SPLIT_X, PLAN_B - 2],
    ['rear', CABIN_SPLIT_X, PLAN_B - 2],
    ['right', PLAN_C + 2, PLAN_D - 2],
  ]) {
    const f = frames[face];
    // Stepped stone plinth & sill course
    f(u0 - 1, 19, 1, u1 + 2, 28, 2, fieldstone);
    f(u0 - 1, 29, 1, u1 + 2, 30, 3, PAL.cobbleLight);
    // Corner stepped stone piers
    steppedPier(f, { center: u0, base: 19, spring: PLATE - 2, half: 2, stone: PAL.stoneMid, trim: PAL.cobbleLight });
    steppedPier(f, { center: u1, base: 19, spring: PLATE - 2, half: 2, stone: PAL.stoneMid, trim: PAL.cobbleLight });
    // Horizontal oak rails & diagonal half-timber braces
    f(u0 - 2, 31, 1, u1 + 2, 33, 3, PAL.oakDark);
    f(u0 - 2, 52, 1, u1 + 2, 54, 2, PAL.oakMid);
    f(u0 - 2, PLATE - 3, 1, u1 + 2, PLATE, 3, PAL.oakDark);
    const midU = (u0 + u1) >> 1;
    f(midU - 1, 31, 1, midU + 1, PLATE, 3, PAL.oakDark);
    for (let k = 0; k < 8; k++) {
      f(u0 + 2 + k, 34 + k * 2, 1, u0 + 3 + k, 35 + k * 2, 2, PAL.oakMid);
      f(u1 - 3 - k, 34 + k * 2, 1, u1 - 2 - k, 35 + k * 2, 2, PAL.oakMid);
    }
  }

  // Deep-Recessed Timber-Mullioned Windows on Cabin Front, Rear & East (`glassPanes`)
  const stampCabinWindow = (face, u, v0, v1, halfW) => {
    const f = frames[face];
    f(u - halfW - 2, v0 - 2, 0, u + halfW + 2, v0, 4, PAL.cobbleLight);
    f(u - halfW - 2, v1, 0, u + halfW + 2, v1 + 2, 4, PAL.oakDark);
    f(u - halfW - 2, v0, 0, u - halfW, v1, 3, PAL.oakDark);
    f(u + halfW, v0, 0, u + halfW + 2, v1, 3, PAL.oakDark);
    f(u - halfW - 5, v0 + 1, 1, u - halfW - 3, v1 - 1, 3, PAL.forestGreen);
    f(u + halfW + 3, v0 + 1, 1, u + halfW + 5, v1 - 1, 3, PAL.forestGreen);
    f(u, v0, 0, u, v1, 2, PAL.oakDark);
    const vm = (v0 + v1) >> 1;
    f(u - halfW, vm, 0, u + halfW, vm, 2, PAL.oakDark);
    f(u - halfW + 2, v0 + 2, -2, u + halfW - 2, v1 - 2, -2, PAL.lampGlow, MAT_LAMP);

    let gx = u;
    let gz = PLAN_D;
    let rotY = 0;
    if (face === 'front') { gx = u; gz = PLAN_D + 0.5; rotY = 0; }
    else if (face === 'rear') { gx = u; gz = PLAN_C - 0.5; rotY = 0; }
    else { gx = PLAN_B + 0.5; gz = u; rotY = Math.PI * 0.5; }

    panesRaw.push({
      gx,
      gy: (v0 + v1) * 0.5,
      gz,
      rot: [0, rotY, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffecc4,
    });
  };

  // East cabin windows (2 bays) + Rear cabin window + Front small window
  stampCabinWindow('right', 46, 36, 54, 6);
  stampCabinWindow('right', 82, 36, 54, 6);
  stampCabinWindow('rear', 102, 36, 54, 5);
  stampCabinWindow('front', 132, 38, 52, 4);

  // East Side Sawn-Board Drying Rack & Lumber Guild Banner (`clothParts`)
  g.box(PLAN_B + 2, 19, 54, PLAN_B + 9, 21, 74, PAL.oakDark);
  for (let sy = 22; sy <= 34; sy += 4) {
    g.box(PLAN_B + 2, sy, 55, PLAN_B + 8, sy + 2, 73, PAL.pinePlank);
  }
  clothRaw.push(
    { gx: PLAN_B + 4, gy: 56, gz: 64, rot: [0, Math.PI * 0.5, 0], size: [+(10 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: PAL.forestGreen },
    { gx: 96, gy: 56, gz: PLAN_D + 3.5, rot: [0, 0, 0], size: [+(8 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: PAL.forestGreen },
  );
}

/**
 * 4. Wide Overhanging Cedar-Shingle Pitched Roof, Exposed Timber Gable Trusses,
 *    and Fieldstone Stove Chimney with TRUE UNOBSTRUCTED VERTICAL FLUE.
 */
function buildRoofAndUnobstructedChimney(g) {
  const roofBaseY = PLATE;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 40
  const overhangX = 6;
  const overhangZ = 6;
  const roofH = 34;

  for (let h = 0; h <= roofH; h++) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = MID_Z - spanZ;
    const z1 = MID_Z + spanZ;
    const ry = roofBaseY + h;
    // Cedar-shingle roof slopes
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, cedarShingle);
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, cedarShingle);
    // East closed gable infill on tool cabin + West open king-post timber truss on sawing shed
    if (spanZ > 4) {
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.wattlePlaster);
      // Exposed West king-post truss members
      g.box(PLAN_A, ry, MID_Z - 1, PLAN_A + 2, ry, MID_Z + 1, PAL.oakDark);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.barkDark);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.barkDark);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.barkDark);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.barkDark);
    }
  }
  // Heavy timber ridge pole
  g.box(PLAN_A - overhangX, roofBaseY + roofH, MID_Z - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, MID_Z + 2, PAL.shingleRidge);

  // Fieldstone Workshop Stove & Towering Unobstructed Vertical Chimney (`STOVE_FLUE`)
  const cX0 = STOVE_FLUE.x0 - 3;
  const cX1 = STOVE_FLUE.x1 + 3;
  const cZ0 = STOVE_FLUE.z0 - 3;
  const cZ1 = STOVE_FLUE.z1 + 3;

  g.box(cX0, 0, cZ0, cX1, 18, cZ1, PAL.stoneDeep);
  g.box(cX0, 19, cZ0, cX1, STOVE_FLUE.topY, cZ1, fieldstone);
  // Moulded stone chimney collar & crown
  g.box(cX0 - 1, STOVE_FLUE.topY - 2, cZ0 - 1, cX1 + 1, STOVE_FLUE.topY, cZ1 + 1, PAL.cobbleLight);
  // Elevated forged-iron rain cap on 4 corner posts (100% open exhaust on all 4 sides)
  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1]]) {
    g.box(px, STOVE_FLUE.topY + 1, pz, px, STOVE_FLUE.topY + 5, pz, PAL.ironDark, MAT_METAL);
  }
  g.box(cX0 - 1, STOVE_FLUE.topY + 6, cZ0 - 1, cX1 + 1, STOVE_FLUE.topY + 7, cZ1 + 1, PAL.ironDark, MAT_METAL);

  // Open stove hearth mouth facing inward (+Z into tool cabin) + glowing wood embers
  g.clear(STOVE_FLUE.x0, 21, STOVE_FLUE.z0, STOVE_FLUE.x1, 33, cZ1 + 2);
  g.box(STOVE_FLUE.x0 + 1, 20, STOVE_FLUE.z0 + 1, STOVE_FLUE.x1 - 1, 21, STOVE_FLUE.z1 - 1, PAL.emberGlow, MAT_LAMP);
  // Cast-iron stove grate lip
  g.box(STOVE_FLUE.x0 - 1, 33, cZ1, STOVE_FLUE.x1 + 1, 35, cZ1 + 1, PAL.ironDark, MAT_METAL);

  // CRITICAL: Carve 100% UNOBSTRUCTED vertical smoke flue shaft from stove hearth to chimney crown
  g.clear(STOVE_FLUE.x0, 22, STOVE_FLUE.z0, STOVE_FLUE.x1, STOVE_FLUE.topY + 4, STOVE_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildFoundation(g);
  buildSawingShedAndLogRack(g, frames, isLod1, panesRaw, clothRaw);
  buildToolCabinAndStoveChimney(g, frames, isLod1, panesRaw, clothRaw);
  // Build roof & carve unobstructed vertical chimney flue LAST so roof never plugs the flue!
  buildRoofAndUnobstructedChimney(g);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffecc4,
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
        phase: +(idx * 0.79).toFixed(2),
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

  // Direct Y-shift of vertex buffers so bufMinY === bounds.min.y === -1.0m with zero offset error
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}
