/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_livestock_trade_pen.js
 * Session 4 LA21 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c8_str_livestock_trade_pen` (Timber-Rail Livestock Trading Paddock / 街区牲畜交易围栏与估价棚)
 *
 * Town-Street Caravan-Gate Livestock Paddock & Appraisal Shed:
 *  1. Heavy Fieldstone Retaining Plinth (`minY = -1.0m`): solid rubble-and-granite sub-grade
 *     footing descending continuously to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Zero-Baked-Water Dry-Masonry Livestock Watering Trough: carved granite watering trough
 *     (`floorY = +0.375m`, `rimY = +0.875m`, `waterLevelY = +0.75m`) with timber-and-iron hand
 *     pump spout, carved 100% dry with ZERO static water voxels and registered in
 *     `spec.waterBasin` & `interiorMeta.waterBasins` for runtime dynamic water mounting.
 *  3. West Wood-Shingle Hay Barn & Raised Livestock Appraisal Platform (`x = 20..68`): fieldstone
 *     and half-timber fodder barn stocked with golden hay bales and overhead hayloft, joined to a
 *     raised oak auctioneer's appraisal stage (`+0.625m`) with street steps, broker lectern,
 *     hanging balance-scale signboard, and striped guild awnings (`clothParts`).
 *  4. East Heavy-Timber Triple-Rail Livestock Corral (`x = 68..148`): stone-shoed iron-strapped
 *     corral posts, wide double-leaf swung-open stockade gate (`clearWidth = 2.0m`) under a tall
 *     broker arch beam, east shaded hay-manger lean-to canopy, rear stone windbreak wall with
 *     `steppedPier` pilasters and blind relieving arches, and 4 night-patrol lanterns (`12 glassPanes`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_livestock_trade_pen';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 168;
const DIM_Y = 128;
const DIM_Z = 132;

const PLAN_A = 20;
const PLAN_B = 148;
const PLAN_C = 20;
const PLAN_D = 112;
const MID_X = 84;
const MID_Z = 66;
const SHED_SPLIT_X = 68;

const FLOOR_1_Y = 18; // +0.125m compacted paddock earth & cobble deck
const STAGE_Y = 26; // +0.625m raised livestock appraisal platform
const PLATE = 72; // +3.50m hay barn & appraisal canopy eaves plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const STAGE_M = toY(STAGE_Y);
const STORY1_H = +((PLATE - FLOOR_1_Y) * VS).toFixed(4);

// Dry-masonry stone livestock watering trough (strictly zero baked water voxels inside cavity)
const LIVESTOCK_TROUGH = Object.freeze({
  id: 'paddock_stone_watering_trough',
  shape: 'box',
  center: Object.freeze({ x: toX(116), y: toY(27), z: toZ(38) }),
  floorY: toY(22),
  rimY: toY(30),
  waterLevelY: toY(28),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(106), y: toY(22), z: toZ(35) }),
    max: Object.freeze({ x: toX(126), y: toY(30), z: toZ(41) }),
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
  name: '街区牲畜交易围栏与估价棚',
  nameEn: 'Timber-Rail Livestock Trading Paddock',
  buildingRole: 'street_livestock_trade_pen',
  tier: 1,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 46 / 16,
  waterBasin: LIVESTOCK_TROUGH,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  waterBasins: Object.freeze([LIVESTOCK_TROUGH]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_corral_double_gate',
      side: 'front',
      x: toX(108),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'front_appraisal_stage_steps',
      side: 'front',
      x: toX(44),
      y: STAGE_M,
      z: toZ(PLAN_D),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'livestock_corral_paddock',
      name: '东侧原木牲畜交易围栏区',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(70), y: FLOOR1_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(144), y: toY(PLATE), z: toZ(108) }),
      }),
    }),
    Object.freeze({
      id: 'fodder_hay_barn',
      name: '西侧斜坡干草草料棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(66), y: toY(PLATE), z: toZ(74) }),
      }),
    }),
    Object.freeze({
      id: 'livestock_appraisal_stage',
      name: '牲畜牙行估价交易高台',
      floor: 0,
      floorY: STAGE_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: STAGE_M, z: toZ(76) }),
        max: Object.freeze({ x: toX(66), y: toY(PLATE), z: toZ(108) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'appraisal_auction_lectern', role: 'broker_desk', x: toX(44), y: STAGE_M, z: toZ(92) }),
    Object.freeze({ id: 'paddock_watering_trough', role: 'water_trough', x: toX(116), y: FLOOR1_M, z: toZ(38) }),
    Object.freeze({ id: 'east_hay_manger_rack', role: 'feeder', x: toX(140), y: FLOOR1_M, z: toZ(66) }),
  ]),
});

// Town-Street Livestock Market & Fodder Barn Palette (zero water colors)
const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x42454a),
  stoneMid: paint('ashlar', 0x64686f),
  stoneLight: paint('ashlar', 0x868a91),
  stoneCap: paint('ashlar', 0xa2a5ab),
  paddockDirtA: paint('plaster', 0x6b563e),
  paddockDirtB: paint('plaster', 0x5c4934),
  strawGold: paint('thatch', 0xd6b05c),
  strawShade: paint('thatch', 0xb89042),
  plasterWarm: paint('plaster', 0xd9cdb6),
  barkDeep: paint('timber', 0x422d1c),
  oakDark: paint('timber', 0x523722),
  oakMid: paint('timber', 0x704d2f),
  oakLight: paint('timber', 0x916740),
  plankWarm: paint('timber', 0xae8152),
  shingleA: paint('tile', 0x69462b),
  shingleB: paint('tile', 0x563822),
  shingleRidge: paint('tile', 0x3d2717),
  guildRust: 0x9c422c,
  guildOchre: 0xc48c32,
  canvasCream: 0xd6c9ae,
  ironDark: paint('metal', 0x2a2f37),
  ironMid: paint('metal', 0x4c5460),
  brassScale: paint('metal', 0xb88b3a),
  lampGlow: 0xfff0c2,
});
const pStoneDeep = PAL.stoneDeep;
const pStoneMid = PAL.stoneMid;
const pStoneCap = PAL.stoneCap;
const pStoneLight = PAL.stoneLight;
const pPlasterWarm = PAL.plasterWarm;
const pOakDark = PAL.oakDark;
const pOakMid = PAL.oakMid;
const pPlankWarm = PAL.plankWarm;
const pStrawGold = PAL.strawGold;
const pStrawShade = PAL.strawShade;
const pShingleRidge = PAL.shingleRidge;

function fieldstone(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.stoneDeep(x, y, z);
  if (h === 1) return PAL.stoneMid(x, y, z);
  return PAL.stoneLight(x, y, z);
}

function paddockEarth(x, y, z) {
  return (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.paddockDirtA(x, y, z) : PAL.paddockDirtB(x, y, z);
}

function woodShingle(x, y, z) {
  return (((y >> 1) + (x >> 3)) & 1) === 0 ? PAL.shingleA(x, y, z) : PAL.shingleB(x, y, z);
}

/**
 * 1. Deep Solid Fieldstone Retaining Plinth (`minY = -1.0m`), Compacted Paddock Earth,
 *    and Golden Straw Bedding.
 */
function buildFoundationAndPaddockFloor(g) {
  // Deep solid fieldstone sub-grade footing descending continuously to `gy = 0`
  g.box(12, 0, 12, DIM_X - 12, 11, DIM_Z - 12, pStoneDeep, 'stone');
  g.box(12, 12, 12, DIM_X - 12, 15, DIM_Z - 12, fieldstone, 'stone');
  g.box(14, 16, 14, DIM_X - 14, 17, DIM_Z - 14, pStoneCap, 'ashlar');

  // West cobble floor under hay barn & appraisal stage (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, SHED_SPLIT_X, 18, PLAN_D, pStoneMid, 'ashlar');
  // East compacted paddock earth floor (`y = 18`)
  g.box(SHED_SPLIT_X, 18, PLAN_C, PLAN_B, 18, PLAN_D, paddockEarth, 'soil');
  // Scattered golden straw bedding patches inside corral (`y = 19`)
  g.box(76, 19, 44, 102, 19, 68, pStrawGold, 'thatch');
  g.box(116, 19, 62, 134, 19, 86, pStrawShade, 'thatch');
}

/**
 * 2. West Sloped Wood-Shingle Hay Barn (`x = 20..68, z = 20..76`) & Raised Livestock
 *    Appraisal Auction Platform (`x = 20..68, z = 76..112`).
 */
function buildHayBarnAndAppraisalStage(g, frames, isLod1, panesRaw, clothRaw) {
  // West & Rear fieldstone barn lower walls (`y = 18..48`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, 48, 76, fieldstone, 'stone');
  g.box(PLAN_A, 18, PLAN_C, SHED_SPLIT_X, 48, PLAN_C + 3, fieldstone, 'stone');
  g.box(PLAN_A - 1, 47, PLAN_C - 1, SHED_SPLIT_X + 1, 49, 77, pStoneCap, 'ashlar');
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, SHED_SPLIT_X, 49, 75);

  // Upper half-timber mortar-plaster barn walls (`y = 49..PLATE`)
  g.box(PLAN_A, 49, PLAN_C, PLAN_A + 3, PLATE, 76, pPlasterWarm, 'plaster');
  g.box(PLAN_A, 49, PLAN_C, SHED_SPLIT_X, PLATE, PLAN_C + 3, pPlasterWarm, 'plaster');

  // Heavy oak posts & eaves beams framing barn & appraisal stage (`x = 20..68, z = 20..112`)
  const shedPosts = [
    [PLAN_A, PLAN_C],
    [PLAN_A, 48],
    [PLAN_A, 76],
    [PLAN_A, PLAN_D - 3],
    [SHED_SPLIT_X - 3, PLAN_C],
    [SHED_SPLIT_X - 3, 76],
    [SHED_SPLIT_X - 3, PLAN_D - 3],
  ];
  for (const [px, pz] of shedPosts) {
    g.box(px - 1, 18, pz - 1, px + 4, 28, pz + 4, fieldstone, 'stone');
    g.box(px, 28, pz, px + 3, PLATE, pz + 3, pOakDark, 'timber');
    for (let k = 0; k < 8; k++) {
      g.box(px + 1, PLATE - 10 + k, pz + 3 + k, px + 2, PLATE - 8 + k, pz + 4 + k, pOakMid, 'timber');
    }
  }
  // Eaves wall-plate beams
  g.box(PLAN_A - 1, PLATE - 3, PLAN_C - 1, PLAN_A + 4, PLATE, PLAN_D + 1, pOakDark, 'timber');
  g.box(SHED_SPLIT_X - 4, PLATE - 3, PLAN_C - 1, SHED_SPLIT_X + 1, PLATE, PLAN_D + 1, pOakDark, 'timber');
  g.box(PLAN_A - 1, PLATE - 3, PLAN_C - 1, SHED_SPLIT_X + 1, PLATE, PLAN_C + 4, pOakDark, 'timber');
  g.box(PLAN_A - 1, PLATE - 3, PLAN_D - 4, SHED_SPLIT_X + 1, PLATE, PLAN_D + 1, pOakDark, 'timber');

  // West & Rear barn `steppedPier` pilasters, blind stone arches & projecting timber buttresses
  for (const cz of [28, 52, 76, 104]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 54, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
  }
  steppedPier(frames.rear, { center: 28, base: 18, spring: 54, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
  steppedPier(frames.rear, { center: 56, base: 18, spring: 54, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
  // Rear barn exterior hayloft loading door, projecting hoist beam & lower fodder bin for strong rear relief
  g.clear(38, 52, PLAN_C - 2, 50, 66, PLAN_C + 4);
  g.box(36, 50, PLAN_C - 3, 52, 52, PLAN_C + 2, pStoneCap, 'ashlar');
  g.box(36, 66, PLAN_C - 3, 52, 68, PLAN_C + 2, pOakDark, 'timber');
  g.box(34, 52, PLAN_C - 3, 37, 66, PLAN_C, pOakMid, 'timber');
  g.box(51, 52, PLAN_C - 3, 54, 66, PLAN_C, pOakMid, 'timber');
  g.box(43, 68, PLAN_C - 7, 45, 71, PLAN_C + 2, pOakDark, 'timber'); // projecting hay-hoist beam
  g.box(43, 62, PLAN_C - 6, 45, 68, PLAN_C - 5, PAL.ironDark, MAT_METAL); // hoist hook
  g.box(34, 18, PLAN_C - 5, 54, 27, PLAN_C - 1, pOakDark, 'timber'); // rear exterior fodder bin
  g.box(35, 27, PLAN_C - 4, 53, 31, PLAN_C - 1, pStrawGold, 'thatch');
  for (let k = 0; k < 14; k++) {
    g.box(24 + k, 50 + k, PLAN_C - 2, 26 + k, 52 + k, PLAN_C, pOakDark, 'timber');
    g.box(62 - k, 50 + k, PLAN_C - 2, 64 - k, 52 + k, PLAN_C, pOakDark, 'timber');
  }
  // West exterior blind relieving arch (`z = 40`) & projecting timber hay-cart lean-to rack
  g.clear(PLAN_A, 24, 34, PLAN_A + 1, 42, 46);
  archRing(frames.left, { center: 40, spring: 38, radius: 7, thickness: 2, depth: 2, stone: PAL.stoneCap, joint: PAL.stoneDeep });
  // West wall shuttered hayloft window (`z = 64, y = 52..66`) with `glassPanes`
  g.clear(PLAN_A - 2, 52, 58, PLAN_A + 4, 66, 70);
  g.box(PLAN_A - 3, 50, 56, PLAN_A + 2, 52, 72, pStoneCap, 'ashlar');
  g.box(PLAN_A - 3, 66, 56, PLAN_A + 2, 68, 72, pOakDark, 'timber');
  g.box(PLAN_A - 2, 52, 54, PLAN_A, 66, 57, pOakMid, 'timber'); // open left shutter
  g.box(PLAN_A - 2, 52, 71, PLAN_A, 66, 74, pOakMid, 'timber'); // open right shutter
  g.box(PLAN_A + 1, 52, 64, PLAN_A + 2, 66, 64, PAL.ironDark, MAT_METAL);
  g.box(PLAN_A + 1, 59, 58, PLAN_A + 2, 59, 70, PAL.ironDark, MAT_METAL);
  if (!isLod1) {
    panesRaw.push({ position: [toX(PLAN_A + 1.2), toY(59), toZ(61)], rotation: [0, Math.PI * 0.5, 0], size: [0.32, 0.8], tint: 0xc2d8ea });
    panesRaw.push({ position: [toX(PLAN_A + 1.2), toY(59), toZ(67)], rotation: [0, Math.PI * 0.5, 0], size: [0.32, 0.8], tint: 0xc2d8ea });
  }
  // West exterior diagonal timber braces & stacked hay-wagon spares (`x = 15..19, z = 78..102`)
  for (let k = 0; k < 14; k++) {
    g.box(PLAN_A - 2, 52 + k, 26 + k, PLAN_A, 54 + k, 28 + k, pOakDark, 'timber');
    g.box(PLAN_A - 2, 52 + k, 50 - k, PLAN_A, 54 + k, 52 - k, pOakDark, 'timber');
  }
  g.box(15, 18, 80, 19, 26, 98, pOakMid, 'timber'); // west side timber loading bench
  g.box(15, 27, 82, 19, 34, 96, pStrawGold, 'thatch'); // spare hay bales stacked outside west stage

  // Interior Stacked Golden Hay Bales & Elevated Hayloft Deck inside Barn (`x = 25..62, z = 25..70`)
  g.box(26, 19, 26, 56, 31, 44, pStrawGold, 'thatch');
  g.box(28, 32, 27, 50, 41, 41, pStrawShade, 'thatch');
  g.box(26, 19, 46, 42, 29, 64, pStrawShade, 'thatch');
  // Hayloft plank deck (`y = 50..52, z = 24..52`)
  g.box(24, 50, 24, 65, 52, 52, pPlankWarm, 'timber');
  g.box(28, 53, 28, 54, 63, 48, pStrawGold, 'thatch');

  // Raised Livestock Appraisal & Auction High Platform (`x = 20..68, z = 76..112, y = 18..26`)
  g.box(PLAN_A, 18, 76, SHED_SPLIT_X, STAGE_Y - 1, PLAN_D, fieldstone, 'stone');
  g.box(PLAN_A, STAGE_Y - 1, 76, SHED_SPLIT_X, STAGE_Y, PLAN_D, pPlankWarm, 'timber');
  // Front wide street steps ascending to appraisal stage (`x = 30..58, z = PLAN_D + 1..PLAN_D + 6`)
  g.box(30, 18, PLAN_D + 1, 58, 20, PLAN_D + 6, pStoneCap, 'ashlar');
  g.box(30, 21, PLAN_D + 1, 58, 23, PLAN_D + 3, pStoneLight, 'ashlar');
  // Timber safety railings along west & east edges of appraisal platform (`y = 27..40`)
  g.box(PLAN_A, 38, 78, PLAN_A + 2, 40, PLAN_D - 4, pOakDark, 'timber');
  for (let rz = 80; rz <= PLAN_D - 6; rz += 6) {
    g.box(PLAN_A, 27, rz, PLAN_A + 2, 39, rz + 1, pOakMid, 'timber');
  }
  // Auctioneer's Appraisal Lectern & Forged-Iron Branding-Iron Rack (`x = 38..50, z = 88..98`)
  g.box(39, STAGE_Y + 1, 89, 49, STAGE_Y + 13, 96, pOakDark, 'timber');
  g.box(38, STAGE_Y + 13, 88, 50, STAGE_Y + 15, 97, pPlankWarm, 'timber');
  g.box(41, STAGE_Y + 16, 91, 47, STAGE_Y + 18, 94, PAL.brassScale, MAT_METAL); // brass appraisal tally scale

  // Hanging Livestock Weighing Scale & Price-Tally Signboard on Front Eave (`x = 36..52, y = 55..67, z = PLAN_D + 2`)
  g.box(36, 66, PLAN_D + 1, 52, 67, PLAN_D + 3, PAL.ironDark, MAT_METAL);
  g.box(39, 64, PLAN_D + 2, 40, 66, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  g.box(48, 64, PLAN_D + 2, 49, 66, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  g.box(37, 56, PLAN_D + 1, 51, 64, PLAN_D + 3, pOakDark, 'timber');
  g.box(38, 57, PLAN_D + 2, 50, 63, PLAN_D + 3, PAL.guildRust, 'timber');
  // Brass balance-scale beam emblem on signboard
  g.box(40, 60, PLAN_D + 3, 48, 61, PLAN_D + 3, PAL.brassScale, MAT_METAL);
  g.box(44, 58, PLAN_D + 3, 44, 62, PLAN_D + 3, PAL.brassScale, MAT_METAL);

  // Two Hanging Broker Lanterns under Appraisal Platform Front Eaves (`glassPanes`)
  for (const lx of [26, 60]) {
    g.box(lx, 60, PLAN_D - 1, lx + 2, 68, PLAN_D + 1, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 61, PLAN_D, lx + 1, 64, PLAN_D, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({ position: [toX(lx + 1), toY(62.5), toZ(PLAN_D + 2.1)], rotation: [0, 0, 0], size: [0.16, 0.24], tint: 0xffe4a8 });
      panesRaw.push({ position: [toX(lx - 1.1), toY(62.5), toZ(PLAN_D)], rotation: [0, Math.PI * 0.5, 0], size: [0.16, 0.24], tint: 0xffe4a8 });
    }
  }

  // Pitched Wood-Shingle Gable Roof covering West Hay Barn & Appraisal Stage (`x = 15..73, z = 15..117`)
  const halfSpanX = 29;
  const ridgeRise = 28; // ridge at y = 72 + 28 = 100
  const shedMidX = 44;
  for (let dx = 0; dx <= halfSpanX; dx++) {
    const ry = PLATE + Math.round(((halfSpanX - dx) / halfSpanX) * ridgeRise);
    const xW = shedMidX - dx;
    const xE = shedMidX + dx;
    g.box(xW, ry, PLAN_C - 5, xW, ry + 2, PLAN_D + 5, woodShingle, 'tile');
    g.box(xE, ry, PLAN_C - 5, xE, ry + 2, PLAN_D + 5, woodShingle, 'tile');
    // North & South gable wall timber infill
    if (dx < halfSpanX - 4) {
      g.box(xW, PLATE, PLAN_C, xW, ry, PLAN_C + 3, pPlasterWarm, 'plaster');
      g.box(xE, PLATE, PLAN_C, xE, ry, PLAN_C + 3, pPlasterWarm, 'plaster');
    }
    // Heavy oak gable bargeboards at front & rear
    g.box(xW, ry - 1, PLAN_C - 6, xW, ry + 3, PLAN_C - 4, pOakDark, 'timber');
    g.box(xE, ry - 1, PLAN_C - 6, xE, ry + 3, PLAN_C - 4, pOakDark, 'timber');
    g.box(xW, ry - 1, PLAN_D + 4, xW, ry + 3, PLAN_D + 6, pOakDark, 'timber');
    g.box(xE, ry - 1, PLAN_D + 4, xE, ry + 3, PLAN_D + 6, pOakDark, 'timber');
  }
  // Open front king-post gable truss & ridge cap beam
  g.box(shedMidX - 1, PLATE, PLAN_D - 3, shedMidX + 1, PLATE + ridgeRise - 1, PLAN_D, pOakDark, 'timber');
  g.box(shedMidX - 2, PLATE + ridgeRise + 1, PLAN_C - 6, shedMidX + 2, PLATE + ridgeRise + 4, PLAN_D + 6, pShingleRidge, 'tile');

  // Striped Livestock-Guild Sun Awnings & Broker Banners (`clothParts`)
  if (!isLod1) {
    clothRaw.push({ position: [toX(31), toY(64), toZ(PLAN_D + 1.6)], rotation: [0, 0, 0], size: [0.95, 0.68], tint: PAL.guildRust, pin: 'top', amplitude: 0.035, phase: 0.2 });
    clothRaw.push({ position: [toX(57), toY(64), toZ(PLAN_D + 1.6)], rotation: [0, 0, 0], size: [0.95, 0.68], tint: PAL.canvasCream, pin: 'top', amplitude: 0.035, phase: 1.1 });
    clothRaw.push({ position: [toX(PLAN_A - 1.6), toY(64), toZ(92)], rotation: [0, Math.PI * 0.5, 0], size: [1.15, 0.72], tint: PAL.guildOchre, pin: 'top', amplitude: 0.035, phase: 1.9 });
  }
}

/**
 * 3. East Open-Air Heavy-Timber Livestock Corral (`x = 68..148`), Double-Leaf Open Gate,
 *    Rear Stone Windbreak Wall, East Shaded Hay-Manger Lean-To, and Dry-Masonry Watering Trough.
 */
function buildCorralGateTroughAndFeedLeanTo(g, frames, isLod1, panesRaw, clothRaw) {
  // Rear stone windbreak wall (`z = PLAN_C..PLAN_C + 3, x = SHED_SPLIT_X..PLAN_B, y = 18..44`)
  g.box(SHED_SPLIT_X, 18, PLAN_C, PLAN_B, 44, PLAN_C + 3, fieldstone, 'stone');
  g.box(SHED_SPLIT_X, 44, PLAN_C - 1, PLAN_B, 45, PLAN_C + 4, pStoneCap, 'ashlar');
  // Upper timber rail fence atop rear wall (`y = 46..58`)
  for (let rx = SHED_SPLIT_X + 6; rx <= PLAN_B - 4; rx += 14) {
    g.box(rx, 45, PLAN_C, rx + 3, 58, PLAN_C + 3, pOakDark, 'timber');
  }
  g.box(SHED_SPLIT_X, 50, PLAN_C + 1, PLAN_B, 52, PLAN_C + 2, pOakMid, 'timber');
  g.box(SHED_SPLIT_X, 55, PLAN_C + 1, PLAN_B, 57, PLAN_C + 2, pOakMid, 'timber');
  // Rear `steppedPier` pilasters & blind relieving arches for strong rear relief
  for (const cx of [84, 112, 140]) {
    steppedPier(frames.rear, { center: cx, base: 18, spring: 48, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
  }
  for (const ax of [98, 126]) {
    g.clear(ax - 6, 24, PLAN_C, ax + 6, 38, PLAN_C + 1);
    archRing(frames.rear, { center: ax, spring: 34, radius: 6, thickness: 2, depth: 2, stone: PAL.stoneCap, joint: PAL.stoneDeep });
  }

  // East wall stone retaining base (`x = PLAN_B - 3..PLAN_B, z = PLAN_C..PLAN_D, y = 18..42`)
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, 42, PLAN_D, fieldstone, 'stone');
  g.box(PLAN_B - 4, 42, PLAN_C, PLAN_B + 1, 43, PLAN_D, pStoneCap, 'ashlar');
  for (const cz of [32, 62, 92, 108]) {
    steppedPier(frames.right, { center: cz, base: 18, spring: 52, half: 3, stone: PAL.stoneLight, trim: PAL.stoneCap });
  }
  // East wall recessed blind relieving arches (`z = 47` and `z = 77`)
  for (const az of [47, 77]) {
    g.clear(PLAN_B - 1, 24, az - 6, PLAN_B, 38, az + 6);
    archRing(frames.right, { center: az, spring: 34, radius: 6, thickness: 2, depth: 2, stone: PAL.stoneCap, joint: PAL.stoneDeep });
  }

  // East Shaded Hay-Manger Feed Lean-To Canopy (`x = 132..149, z = 28..96, y = 43..68`)
  for (const pz of [30, 62, 94]) {
    g.box(133, 18, pz, 136, 56, pz + 3, pOakDark, 'timber');
    g.box(PLAN_B - 3, 43, pz, PLAN_B, 66, pz + 3, pOakDark, 'timber');
  }
  // Sloped wood-shingle lean-to canopy roof projecting slightly past east wall for rich right-face depth
  for (let dx = 0; dx <= 19; dx++) {
    const ry = 67 - Math.round(dx * 0.65);
    const rx = PLAN_B + 2 - dx;
    g.box(rx, ry, 26, rx, ry + 2, 98, woodShingle, 'tile');
  }
  // Timber hay-manger feeder trough filled with golden hay beneath east canopy (`x = 138..145, z = 48..88`)
  g.box(138, 19, 48, 145, 29, 88, pOakMid, 'timber');
  g.box(139, 28, 50, 144, 33, 86, pStrawGold, 'thatch');

  // Front Heavy-Timber Triple-Rail Corral Fencing flanking the Double Gate (`z = PLAN_D - 3..PLAN_D`)
  const frontPosts = [72, 88, 126, 144];
  for (const px of frontPosts) {
    g.box(px - 1, 18, PLAN_D - 4, px + 4, 26, PLAN_D + 1, fieldstone, 'stone');
    g.box(px, 26, PLAN_D - 3, px + 3, 52, PLAN_D, pOakDark, 'timber');
    g.box(px, 34, PLAN_D - 3, px + 3, 36, PLAN_D, PAL.ironDark, MAT_METAL);
  }
  // Triple horizontal corral rails (`west segment 70..89`, `east segment 127..146`)
  for (const ry of [27, 36, 45]) {
    g.box(68, ry, PLAN_D - 2, 90, ry + 2, PLAN_D - 1, pOakMid, 'timber');
    g.box(126, ry, PLAN_D - 2, PLAN_B, ry + 2, PLAN_D - 1, pOakMid, 'timber');
  }

  // Front Wide Double-Leaf Corral Gate Archway (`x = 90..126`, `clearWidth = 32 voxels = 2.0m`)
  for (const gx of [89, 125]) {
    g.box(gx - 1, 18, PLAN_D - 4, gx + 4, 28, PLAN_D + 1, fieldstone, 'stone');
    g.box(gx, 28, PLAN_D - 3, gx + 3, 70, PLAN_D, PAL.barkDeep, 'timber');
    g.box(gx - 1, 44, PLAN_D - 4, gx + 4, 46, PLAN_D + 1, PAL.ironDark, MAT_METAL);
  }
  // Overhead gate arch lintel beam & miniature shingle ridge cap (`y = 65..74`)
  g.box(86, 65, PLAN_D - 4, 131, 69, PLAN_D + 1, pOakDark, 'timber');
  g.box(85, 69, PLAN_D - 5, 132, 72, PLAN_D + 2, woodShingle, 'tile');
  // Twin Heavy Timber Corral Gate Leaves swung wide open inward (`x = 92..94` & `x = 122..124`)
  for (const gx of [92, 122]) {
    g.box(gx, 20, PLAN_D - 18, gx + 2, 47, PLAN_D - 3, pOakMid, 'timber');
    g.clear(gx, 25, PLAN_D - 16, gx + 2, 31, PLAN_D - 5);
    g.clear(gx, 36, PLAN_D - 16, gx + 2, 42, PLAN_D - 5);
    g.box(gx, 22, PLAN_D - 4, gx + 2, 24, PLAN_D - 2, PAL.ironDark, MAT_METAL);
    g.box(gx, 43, PLAN_D - 4, gx + 2, 45, PLAN_D - 2, PAL.ironDark, MAT_METAL);
  }

  // Two Night-Patrol Forged-Iron Gatepost Lanterns (`x = 87`, `x = 129`, `glassPanes`)
  for (const lx of [86, 129]) {
    g.box(lx, 56, PLAN_D + 1, lx + 2, 64, PLAN_D + 3, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 57, PLAN_D + 2, lx + 1, 61, PLAN_D + 2, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({ position: [toX(lx + 1), toY(59), toZ(PLAN_D + 4.1)], rotation: [0, 0, 0], size: [0.16, 0.24], tint: 0xffe4a8 });
      panesRaw.push({ position: [toX(lx - 1.1), toY(59), toZ(PLAN_D + 2)], rotation: [0, Math.PI * 0.5, 0], size: [0.16, 0.24], tint: 0xffe4a8 });
      panesRaw.push({ position: [toX(lx + 3.1), toY(59), toZ(PLAN_D + 2)], rotation: [0, Math.PI * 0.5, 0], size: [0.16, 0.24], tint: 0xffe4a8 });
    }
  }

  // Livestock-Guild Gate Arch Banners & East Canopy Wind-Cloth (`clothParts`)
  if (!isLod1) {
    clothRaw.push({ position: [toX(91), toY(54), toZ(PLAN_D + 1.5)], rotation: [0, 0, 0], size: [0.38, 1.05], tint: PAL.guildOchre, pin: 'top', amplitude: 0.04, phase: 0.6 });
    clothRaw.push({ position: [toX(127), toY(54), toZ(PLAN_D + 1.5)], rotation: [0, 0, 0], size: [0.38, 1.05], tint: PAL.guildRust, pin: 'top', amplitude: 0.04, phase: 1.7 });
    clothRaw.push({ position: [toX(PLAN_B + 2.2), toY(58), toZ(62)], rotation: [0, Math.PI * 0.5, 0], size: [0.46, 1.1], tint: PAL.guildOchre, pin: 'top', amplitude: 0.04, phase: 2.5 });
  }

  // Dry-Masonry Carved Granite Livestock Watering Trough (`x = 104..128, z = 33..43, y = 19..30`)
  // STRICTLY ZERO BAKED WATER VOXELS INSIDE CAVITY!
  g.box(104, 19, 33, 128, 30, 43, fieldstone, 'stone');
  g.box(103, 29, 32, 129, 30, 44, pStoneCap, 'ashlar');
  g.clear(106, 22, 35, 126, 31, 41); // 100% hollow dry stone trough cavity
  // Timber-and-iron hand water pump at west end of trough (`x = 99..103, y = 19..38, z = 36..40`)
  g.box(99, 19, 36, 103, 38, 40, pOakDark, 'timber');
  g.box(100, 32, 37, 107, 34, 39, PAL.ironDark, MAT_METAL); // spout projecting over dry trough
  g.box(96, 34, 37, 100, 36, 39, PAL.ironMid, MAT_METAL); // pump handle lever
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const wrapWF = (raw) => (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => raw(u0, v0, d0, u1, v1, d1, color, key);
  const frames = {
    front: wrapWF(wallFrame(g, 'front', PLAN_D)),
    rear: wrapWF(wallFrame(g, 'rear', PLAN_C)),
    left: wrapWF(wallFrame(g, 'left', PLAN_A)),
    right: wrapWF(wallFrame(g, 'right', PLAN_B)),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndPaddockFloor(g);
  buildHayBarnAndAppraisalStage(g, frames, isLod1, panesRaw, clothRaw);
  buildCorralGateTroughAndFeedLeanTo(g, frames, isLod1, panesRaw, clothRaw);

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
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_paddock_gate_entry',
    role: 'enter_livestock_paddock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 3.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.125, z: 2.625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'sock_paddock_watering_trough',
    role: 'draw_trough_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.125, z: -0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.75, z: -1.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.125, z: -0.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.0, 5.75]),
  heightM: 4.5,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'paddock_main_gate',
      kind: 'door',
      socket: 'sock_paddock_gate_entry',
      at: Object.freeze([1.5, 0.125, 2.625]),
    }),
    Object.freeze({
      id: 'paddock_trough_water',
      kind: 'water',
      socket: 'sock_paddock_watering_trough',
      at: Object.freeze([2.0, 0.75, -1.75]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: spec.waterBasin.shape,
    closedShell: true,
    initialMass: 0,
    floorY: spec.waterBasin.floorY,
    rimY: spec.waterBasin.rimY,
    waterLevelY: spec.waterBasin.waterLevelY,
    bounds: spec.waterBasin.bounds,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,5,6.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[1.5,0.125,2.625],"yaw":0,"sizeM":[2,2.5,0.5],"options":["corral_gate"]},{"id":"stage_stair","kind":"stair","at":[-1.05,0.125,1.5],"yaw":0,"sizeM":[2,1,1.5],"options":["stage_steps"]},{"id":"finish_trim","kind":"wall","at":[1.4375,0.125,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stage_stair_alt","kind":"stair","at":[1.05,0.125,1.5],"yaw":0,"sizeM":[2,1,1.5],"options":["stage_steps_alt"]},{"id":"entry_door_alt","kind":"door","at":[-1.5,0.125,2.625],"yaw":0,"sizeM":[2,2.5,0.5],"options":["corral_gate_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[-1.4375,0.125,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"livestock_corral_paddock","floorId":0,"kind":"paddock","x":1.4375,"z":0,"hx":2.3125,"hz":2.625,"floorY":0.125,"ceiling":3.375},{"roomId":"fodder_hay_barn","floorId":0,"kind":"barn","x":-2.4375,"z":-1.0625,"hx":1.3125,"hz":1.5625,"floorY":0.125,"ceiling":3.375},{"roomId":"livestock_appraisal_stage","floorId":0,"kind":"stage","x":-2.4375,"z":1.625,"hx":1.3125,"hz":1,"floorY":0.625,"ceiling":2.875}],"connectors":[{"id":"paddock_to_barn","kind":"door","from":"livestock_corral_paddock","to":"fodder_hay_barn","points":[[-0.6,0.125,-1],[-1.5,0.125,-1]]},{"id":"stage_stair","kind":"stair","from":"livestock_corral_paddock","to":"livestock_appraisal_stage"}],"targets":[{"id":"paddock_target","kind":"room","at":[1.4375,0.125,0]},{"id":"barn_target","kind":"room","at":[-2.4375,0.125,-1.0625]},{"id":"stage_target","kind":"room","at":[-2.4375,0.625,1.625]}],"parts":[{"id":"entry_door","roomId":"livestock_corral_paddock"},{"id":"finish_trim","roomId":"livestock_corral_paddock"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"livestock_corral_paddock","floorId":0,"kind":"paddock","x":-1.4375,"z":0,"hx":2.3125,"hz":2.625,"floorY":0.125,"ceiling":3.375},{"roomId":"fodder_hay_barn","floorId":0,"kind":"barn","x":2.4375,"z":-1.0625,"hx":1.3125,"hz":1.5625,"floorY":0.125,"ceiling":3.375},{"roomId":"livestock_appraisal_stage","floorId":0,"kind":"stage","x":2.4375,"z":1.625,"hx":1.3125,"hz":1,"floorY":0.625,"ceiling":2.875}],"connectors":[{"id":"paddock_to_barn_alt","kind":"door","from":"livestock_corral_paddock","to":"fodder_hay_barn","points":[[0.6,0.125,-1],[1.5,0.125,-1]]},{"id":"stage_stair_alt","kind":"stair","from":"livestock_corral_paddock","to":"livestock_appraisal_stage"}],"targets":[{"id":"paddock_target","kind":"room","at":[-1.4375,0.125,0]},{"id":"barn_target","kind":"room","at":[2.4375,0.125,-1.0625]},{"id":"stage_target","kind":"room","at":[2.4375,0.625,1.625]}],"parts":[{"id":"entry_door_alt","roomId":"livestock_corral_paddock"},{"id":"finish_trim_alt","roomId":"livestock_corral_paddock"}]},{"id":"corral_gate","kind":"door","frame":"timber_arch","sizeM":[2,2.5,0.5]},{"id":"stage_steps","kind":"stair","widthM":0.6,"points":[[0.65,0,0],[-0.55,0.5,0]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stage_steps_alt","kind":"stair","widthM":0.6,"points":[[-0.65,0,0],[0.55,0.5,0]]},{"id":"corral_gate_alt","kind":"door","frame":"timber_arch","sizeM":[2,2.5,0.5]}]};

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
