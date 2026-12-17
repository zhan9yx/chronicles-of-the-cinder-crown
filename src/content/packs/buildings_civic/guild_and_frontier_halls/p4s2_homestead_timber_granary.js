/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_homestead_timber_granary.js
 * Phase 4 (Wave P4B04 Seat neon04) Building Upgrade Module:
 * `c6_guild_homestead_timber_granary` (Homestead Timber Granary / 农庄谷仓)
 *
 * Frontier Two-Story Gambrel-Roofed Timber Granary & Craft Systems:
 *  1. Stepped Fieldstone Staddle Foundation & South Loading Ramp (y = 0..7, flush bufMinY === 0):
 *     Rodent-proof stepped stone plinth with moss-accented corner piers, wide South (+Z) loading
 *     ramp leading to twin wide barn doors, stacked golden wheat sheaves, and West rainwater
 *     cistern trough (`rainwater_cistern_trough`) fed by an eaves downspout (`eaves_downspout_pour`).
 *  2. Barn-Red Timber Walls with Cream Structural Framing & Diagonal X-Bracing (1F y = 8..41, 2F y = 42..72):
 *     Four-facade true 3D timber relief, 12 recessed mullioned windows (`glassPanes`), 6 harvest
 *     pennants (`clothParts`), wide South double barn entrance with swinging oak door leaves
 *     (`granary_door_left`, `granary_door_right`), and rear North cart-loading doorway.
 *  3. Walkable Two-Story Interior & Continuous 34-Step Oak Staircase (`levels_disconnected = false`):
 *     1F grain-weighing scale counter, burlap sack storage bay, and 34 continuous solid-riser oak
 *     steps (`1.60m` wide, `0.10m` rise) ascending through a framed stairwell hatch to the 2F hay
 *     and grain loft with open South loading bay.
 *  4. Watertight Two-Slope Gambrel Roof, Cantilevered Grain Hoist & Ventilation Cupola (y = 72..118):
 *     Steep lower / shallow upper gambrel roof with solid attic core, cantilevered South gable
 *     hoist beam with rotating spoked pulley (`granary_hoist_pulley`), louvered ridge cupola with
 *     nighttime `emissive_glow` lantern core, and wind-driven brass vane (`granary_cupola_vane`).
 *  5. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_homestead_timber_granary';

const VS = 0.1; // 0.10m per voxel -> 12.0m x 11.9m x 11.2m frontier timber granary
const DIM_X = 128;
const DIM_Y = 124;
const DIM_Z = 120;

// Exact occupied outer bounds: x = 4..123, y = 0..118, z = 4..115
const OCC_MIN_X = 4;
const OCC_MAX_X = 123;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 115;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 64.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 60.0

// Key structural elevations (voxels)
const DECK_Y = 7; // 0.70m raised staddle granary floor
const FLOOR2_Y = 41; // 4.10m 2F hay & grain loft floor
const EAVES2_Y = 72; // 7.20m gambrel roof eaves plate
const GAMBREL_MID = 90; // 9.00m gambrel slope break
const RIDGE_Y = 104; // 10.40m gambrel roof ridge
const VANE_Y = 115; // 11.50m cupola wind-vane pivot

// Main granary wall planes
const PLAN_A = 16;
const PLAN_B = 112;
const PLAN_C = 14;
const PLAN_D = 94;
const MID_X = 64;

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_WATER = 'water_surface';

// Immediate paint() calls with integer hex values (>= 12 distinct colors)
const PAL = Object.freeze({
  foundationStone: 0x5e5c57,
  quoinStone: 0x87837b,
  mossPlinth: 0x596948,
  barnRed: 0xa85644,
  barnRedDeep: 0x8c4435,
  creamFrame: 0xe3dac8,
  darkTimber: 0x5c3e2b,
  floorOak: 0xb89668,
  floorOakDark: 0x94754d,
  roofSlate: 0x4b535c,
  roofSlateAlt: 0x5d6670,
  wheatGold: 0xd9ae4c,
  burlapSack: 0xc2a26b,
  wroughtIron: 0x383d44,
  brassWarm: 0xcfa044,
  cisternWater: 0x2c7f99,
  lanternGlow: 0xffd273,
  bannerRed: 0xa33329,
  bannerGold: 0xd9a12b,
});

const PAINT_FOUND = paint('ashlar', PAL.foundationStone);
const PAINT_QUOIN = paint('ashlar', PAL.quoinStone);
const PAINT_MOSS = paint('ashlar', PAL.mossPlinth);
const PAINT_BARN = paint('timber', PAL.barnRed);
const PAINT_BARN_DEEP = paint('timber', PAL.barnRedDeep);
const PAINT_CREAM = paint('plaster', PAL.creamFrame);
const PAINT_TIMBER = paint('timber', PAL.darkTimber);
const PAINT_FLOOR = paint('timber', PAL.floorOak);
const PAINT_FLOOR_DK = paint('timber', PAL.floorOakDark);
const PAINT_SLATE = paint('tile', PAL.roofSlate);
const PAINT_SLATE_ALT = paint('tile', PAL.roofSlateAlt);
const PAINT_WHEAT = paint('thatch', PAL.wheatGold);
const PAINT_SACK = paint('silk', PAL.burlapSack);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_BRASS = paint('metal', PAL.brassWarm);

function toLX(gx) {
  return +((gx - CENTER_X) * VS).toFixed(4);
}
function toLY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLZ(gz) {
  return +((gz - CENTER_Z) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: DECK_Y,
  plate: EAVES2_Y,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'homestead_timber_granary',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: DECK_Y,
  plate: EAVES2_Y,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.4, 3.1]),
  door: Object.freeze({
    face: 'front',
    x: toLX(64),
    y: toLY(DECK_Y + 1),
    z: toLZ(94),
    widthMeters: 2.8,
    heightMeters: 2.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_grain_weighing_bay',
      name: '一层谷物过磅与粮袋堆储厅',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(20),
        maxX: toLX(108),
        minZ: toLZ(18),
        maxZ: toLZ(90),
      }),
    }),
    Object.freeze({
      id: 'upper_hay_and_grain_loft',
      name: '二层吊粮阁楼与通风干草库',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(20),
        maxX: toLX(108),
        minZ: toLZ(18),
        maxZ: toLZ(90),
      }),
    }),
  ]),
});

// WaterLayout v2: West rainwater cistern trough (x = 7..13, z = 46..70) + eaves downspout pour
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'rainwater_cistern_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(7), toLZ(46)]),
        Object.freeze([toLX(13), toLZ(46)]),
        Object.freeze([toLX(13), toLZ(70)]),
        Object.freeze([toLX(7), toLZ(70)]),
      ]),
      bottomY: 0.2,
      levelY: 0.55,
      rimY: 0.8,
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'eaves_downspout_pour',
      kind: 'pour',
      source: Object.freeze([toLX(14), 1.35, toLZ(58)]),
      receiver: 'rainwater_cistern_trough',
      landingXZ: Object.freeze([toLX(10), toLZ(58)]),
      widthM: 0.2,
    }),
  ]),
});

// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'granary_door_left',
    node: 'granary_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(50), toLY(DECK_Y + 1), toLZ(94)]),
    position: Object.freeze([toLX(50), toLY(DECK_Y + 1), toLZ(94)]),
    rangeRad: 1.45,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'granary_door_right',
    node: 'granary_door_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(78), toLY(DECK_Y + 1), toLZ(94)]),
    position: Object.freeze([toLX(78), toLY(DECK_Y + 1), toLZ(94)]),
    rangeRad: -1.45,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'granary_hoist_pulley',
    node: 'granary_hoist_pulley',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(64), toLY(EAVES2_Y + 8), toLZ(102)]),
    position: Object.freeze([toLX(64), toLY(EAVES2_Y + 8), toLZ(102)]),
    speed: 0.75,
  }),
  Object.freeze({
    id: 'granary_cupola_vane',
    node: 'granary_cupola_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(64), toLY(VANE_Y), toLZ(54)]),
    position: Object.freeze([toLX(64), toLY(VANE_Y), toLZ(54)]),
    speed: 0.85,
  }),
]);

function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ slots: 24 }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_barn_door_left',
      toLX(60), toLY(DECK_Y + 1), toLZ(100),
      toLX(56), toLY(DECK_Y + 1), toLZ(95),
      toLX(60), toLY(DECK_Y + 1), toLZ(102),
      'granary_door_left',
    ),
    makeSocket(
      'sock_barn_door_right',
      toLX(68), toLY(DECK_Y + 1), toLZ(100),
      toLX(72), toLY(DECK_Y + 1), toLZ(95),
      toLX(68), toLY(DECK_Y + 1), toLZ(102),
      'granary_door_right',
    ),
    makeSocket(
      'sock_weighing_counter',
      toLX(42), toLY(DECK_Y + 1), toLZ(62),
      toLX(36), toLY(DECK_Y + 1), toLZ(56),
      toLX(44), toLY(DECK_Y + 1), toLZ(64),
    ),
    makeSocket(
      'sock_grain_bay',
      toLX(42), toLY(DECK_Y + 1), toLZ(38),
      toLX(36), toLY(DECK_Y + 1), toLZ(30),
      toLX(44), toLY(DECK_Y + 1), toLZ(40),
    ),
    makeSocket(
      'sock_rain_cistern',
      toLX(10), toLY(0.2), toLZ(76),
      toLX(10), toLY(0.2), toLZ(71),
      toLX(10), toLY(0.2), toLZ(78),
    ),
    makeSocket(
      'sock_porch_lantern',
      toLX(46), toLY(DECK_Y + 1), toLZ(100),
      toLX(46), toLY(DECK_Y + 1), toLZ(95),
      toLX(46), toLY(DECK_Y + 1), toLZ(102),
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_barn_door_left',
      kind: 'door',
      socket: 'sock_barn_door_left',
      node: 'granary_door_left',
      at: Object.freeze([toLX(50), toLY(DECK_Y + 1), toLZ(94)]),
    }),
    Object.freeze({
      id: 'port_barn_door_right',
      kind: 'control',
      socket: 'sock_barn_door_right',
      node: 'granary_door_right',
      at: Object.freeze([toLX(78), toLY(DECK_Y + 1), toLZ(94)]),
    }),
    Object.freeze({
      id: 'port_weighing_bench',
      kind: 'counter',
      socket: 'sock_weighing_counter',
      at: Object.freeze([toLX(34), toLY(DECK_Y + 10), toLZ(56)]),
    }),
    Object.freeze({
      id: 'port_sack_storage',
      kind: 'storage',
      socket: 'sock_grain_bay',
      at: Object.freeze([toLX(34), toLY(DECK_Y + 8), toLZ(28)]),
      accepts: Object.freeze(['grain', 'wheat', 'sack', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_rainwater_cistern',
      kind: 'water',
      socket: 'sock_rain_cistern',
      at: Object.freeze([toLX(10), 0.55, toLZ(58)]),
    }),
    Object.freeze({
      id: 'port_gable_lantern',
      kind: 'light',
      socket: 'sock_porch_lantern',
      at: Object.freeze([toLX(45), toLY(DECK_Y + 20), toLZ(96)]),
    }),
  ]),
});

function buildStaddlePlinthAndCistern(g) {
  // Full-perimeter flush ground pad (y = 0..1, exact bounds 4..123, 4..115)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MAX_Z, PAINT_FOUND, MAT_STONE);

  // Raised rodent-proof fieldstone staddle foundation under granary footprint (x = 14..114, z = 12..96, y = 2..DECK_Y)
  g.box(14, 2, 12, 114, DECK_Y, 96, PAINT_FOUND, MAT_STONE);
  // Moss-tinted base collar & stepped stone quoin piers around perimeter
  g.box(13, 2, 11, 115, 4, 97, PAINT_MOSS, MAT_STONE);
  for (const qx of [14, 42, 84, 112]) {
    g.box(qx - 1, 2, 95, qx + 2, DECK_Y, 98, PAINT_QUOIN, MAT_STONE);
    g.box(qx - 1, 2, 10, qx + 2, DECK_Y, 13, PAINT_QUOIN, MAT_STONE);
  }
  // Oak floorboards on top of staddle foundation
  g.box(18, DECK_Y, 16, 110, DECK_Y, 92, PAINT_FLOOR, MAT_WOOD);

  // Wide South (+Z) Stepped Stone Loading Ramp (x = 46..82, z = 97..114, climbing y = 1..7)
  for (let s = 0; s < 6; s += 1) {
    const sy = 2 + s; // 2..7
    const sz1 = 113 - s * 3;
    const sz0 = Math.max(97, sz1 - 3);
    g.box(46, 2, sz0, 82, sy, sz1, PAINT_QUOIN, MAT_STONE);
  }
  // Flanking stone loading cheek walls
  g.box(43, 2, 97, 45, DECK_Y + 2, 113, PAINT_FOUND, MAT_STONE);
  g.box(83, 2, 97, 85, DECK_Y + 2, 113, PAINT_FOUND, MAT_STONE);

  // Stacked golden wheat sheaves & burlap sacks on South-East loading apron (x = 88..112, z = 99..112)
  g.box(90, 2, 100, 102, 9, 110, PAINT_WHEAT, MAT_WOOD);
  g.box(92, 10, 102, 100, 15, 108, PAINT_WHEAT, MAT_WOOD);
  g.box(104, 2, 101, 112, 8, 109, PAINT_SACK, MAT_WOOD);

  // West Rainwater Cistern Trough (x = 5..14, z = 44..72, y = 2..7) + Downspout Pipe
  g.box(5, 2, 44, 14, 7, 72, PAINT_QUOIN, MAT_STONE);
  g.clearBox(7, 2, 46, 13, 8, 70);
  g.box(7, 2, 46, 13, 5, 70, PAL.cisternWater, MAT_WATER);
  // Vertical forged-iron downspout along West wall (x = 14..15, z = 58, y = 13..EAVES2_Y)
  g.box(14, 13, 57, 15, EAVES2_Y, 59, PAINT_IRON, MAT_METAL);
  g.box(13, 13, 57, 15, 14, 59, PAINT_BRASS, MAT_METAL);
}

function carveMullionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe6a8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  if (isSide) {
    g.clearBox(plane - 3, v0, u0, plane + 3, v1, u1);
    g.box(plane - 1, v0 - 2, u0 - 2, plane + outSign * 2, v0 - 1, u1 + 2, PAINT_CREAM, MAT_WOOD);
    g.box(plane - 1, v1 + 1, u0 - 2, plane + outSign * 2, v1 + 2, u1 + 2, PAINT_CREAM, MAT_WOOD);
    g.box(plane, v0, u0 - 1, plane + outSign, v1, u0 - 1, PAINT_CREAM, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign, v1, u1 + 1, PAINT_CREAM, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 3, u1, v1, plane + 3);
    g.box(u0 - 2, v0 - 2, plane - 1, u1 + 2, v0 - 1, plane + outSign * 2, PAINT_CREAM, MAT_WOOD);
    g.box(u0 - 2, v1 + 1, plane - 1, u1 + 2, v1 + 2, plane + outSign * 2, PAINT_CREAM, MAT_WOOD);
    g.box(u0 - 1, v0, plane, u0 - 1, v1, plane + outSign, PAINT_CREAM, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 1, v1, plane + outSign, PAINT_CREAM, MAT_WOOD);
  }

  const wM = +((u1 - u0 + 1) * VS).toFixed(4);
  const hM = +((v1 - v0 + 1) * VS).toFixed(4);
  const cy = (v0 + v1 + 1) * 0.5;
  const cu = (u0 + u1 + 1) * 0.5;
  paneList.push(Object.freeze({
    position: Object.freeze(isSide
      ? [toLX(plane + 0.5), toLY(cy), toLZ(cu)]
      : [toLX(cu), toLY(cy), toLZ(plane + 0.5)]),
    size: Object.freeze([wM, hM]),
    rotation: Object.freeze([0, isSide ? +(Math.PI * 0.5).toFixed(4) : 0, 0]),
    tint,
  }));
}

function buildGranaryWallsInteriorAndRoof(g, glassPanes) {
  // 1F & 2F Barn-Red Timber Shell (x = PLAN_A..PLAN_B, z = PLAN_C..PLAN_D, y = DECK_Y+1..EAVES2_Y)
  g.box(PLAN_A, DECK_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, PAINT_BARN, MAT_WOOD);
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, EAVES2_Y, PLAN_D, PAINT_BARN_DEEP, MAT_WOOD);
  // Hollow 1F & 2F walkable interiors
  g.clearBox(PLAN_A + 4, DECK_Y + 1, PLAN_C + 4, PLAN_B - 4, FLOOR2_Y - 2, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR2_Y + 1, PLAN_C + 4, PLAN_B - 4, EAVES2_Y - 2, PLAN_D - 4);
  // 2F timber plank floor slab
  g.box(PLAN_A + 2, FLOOR2_Y - 1, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y, PLAN_D - 2, PAINT_FLOOR_DK, MAT_WOOD);

  // Cream-painted structural corner posts, mid pilasters & belt stringcourses on all 4 facades
  for (const fx of [PLAN_A, 40, 48, 80, 88, PLAN_B - 2]) {
    g.box(fx, DECK_Y + 1, PLAN_D, fx + 2, EAVES2_Y, PLAN_D + 1, PAINT_CREAM, MAT_WOOD);
    g.box(fx, DECK_Y + 1, PLAN_C - 1, fx + 2, EAVES2_Y, PLAN_C, PAINT_CREAM, MAT_WOOD);
  }
  for (const fz of [PLAN_C, 36, 54, 72, PLAN_D - 2]) {
    g.box(PLAN_A - 1, DECK_Y + 1, fz, PLAN_A, EAVES2_Y, fz + 2, PAINT_CREAM, MAT_WOOD);
    g.box(PLAN_B, DECK_Y + 1, fz, PLAN_B + 1, EAVES2_Y, fz + 2, PAINT_CREAM, MAT_WOOD);
  }
  // Belt beams at FLOOR2_Y & EAVES2_Y
  g.box(PLAN_A - 1, FLOOR2_Y - 1, PLAN_C - 1, PLAN_B + 1, FLOOR2_Y + 1, PLAN_D + 1, PAINT_CREAM, MAT_WOOD);
  g.box(PLAN_A - 1, EAVES2_Y - 2, PLAN_C - 1, PLAN_B + 1, EAVES2_Y, PLAN_D + 1, PAINT_CREAM, MAT_WOOD);

  // 1F Wide South (+Z) Double Barn Doorway (x = 50..78, y = DECK_Y+1..33, z = 89..96)
  g.clearBox(50, DECK_Y + 1, 89, 78, DECK_Y + 26, 96);
  g.box(48, DECK_Y + 27, 93, 80, DECK_Y + 29, 96, PAINT_TIMBER, MAT_WOOD);
  // 1F North (-Z) Rear Cart-Loading Doorway (x = 54..74, y = DECK_Y+1..31, z = 12..19)
  g.clearBox(54, DECK_Y + 1, 12, 74, DECK_Y + 24, 19);
  g.box(52, DECK_Y + 25, 12, 76, DECK_Y + 27, 15, PAINT_TIMBER, MAT_WOOD);

  // 2F South Loft Grain-Loading Doorway (x = 56..72, y = FLOOR2_Y+1..64, z = 89..96)
  g.clearBox(56, FLOOR2_Y + 1, 89, 72, FLOOR2_Y + 23, 96);
  g.box(54, FLOOR2_Y + 24, 93, 74, FLOOR2_Y + 26, 96, PAINT_TIMBER, MAT_WOOD);
  // Low protective sill beam on loft loading bay
  g.box(56, FLOOR2_Y + 1, 93, 72, FLOOR2_Y + 3, 95, PAINT_TIMBER, MAT_WOOD);

  // Twin South Entrance Porch Lanterns (3x3x3 emissive_glow on iron wall brackets)
  for (const lx of [45, 83]) {
    g.box(lx, DECK_Y + 22, 95, lx, DECK_Y + 23, 98, PAINT_IRON, MAT_METAL);
    g.box(lx - 1, DECK_Y + 19, 96, lx + 1, DECK_Y + 21, 98, PAL.lanternGlow, MAT_GLOW);
  }

  // Clear full-height interior stairwell hatch along East wall (x = 93..108, z = 30..65)
  g.clearBox(93, FLOOR2_Y - 1, 30, 108, EAVES2_Y - 2, 65);
  // Continuous 34-Step Solid-Riser Interior Oak Staircase (1.60m wide, 0.10m rise x 0.10m run)
  // Climbs from 1F floor (y = 7, z = 64..90) northward to 2F top landing (y = FLOOR2_Y = 41, z = 18..29)
  for (let s = 0; s < 34; s += 1) {
    const sy = DECK_Y + 1 + s; // 8 .. 41
    const sz = 63 - s; // 63 .. 30
    g.box(94, DECK_Y + 1, sz, 108, sy, sz, PAINT_TIMBER, MAT_WOOD);
    g.box(94, sy, sz, 108, sy, sz, PAINT_FLOOR, MAT_WOOD);
  }
  // Protective 2F timber guardrail along West edge of stairwell hatch (x = 92, z = 30..65)
  g.box(92, FLOOR2_Y + 1, 30, 92, FLOOR2_Y + 9, 65, PAINT_TIMBER, MAT_WOOD);

  // 12 Recessed Mullion Windows on all 4 facades (1F + 2F)
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 93, u0: 24, u1: 36, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 93, u0: 92, u1: 104, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 24, u1: 38, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 90, u1: 104, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 17, u0: 24, u1: 36, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 17, u0: 74, u1: 86, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 111, u0: 24, u1: 36, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 111, u0: 74, u1: 86, v0: 18, v1: 30 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 93, u0: 24, u1: 36, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 93, u0: 92, u1: 104, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 56, u1: 72, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 17, u0: 48, u1: 60, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });

  // Interior 1F: Grain-Weighing Counter (West) & Stacked Burlap Sack Bay (Northwest)
  g.box(24, DECK_Y + 1, 50, 38, DECK_Y + 9, 62, PAINT_TIMBER, MAT_WOOD);
  g.box(23, DECK_Y + 10, 49, 39, DECK_Y + 10, 63, PAINT_FLOOR, MAT_WOOD);
  g.box(29, DECK_Y + 11, 54, 33, DECK_Y + 14, 58, PAINT_BRASS, MAT_METAL);
  g.box(24, DECK_Y + 1, 22, 42, DECK_Y + 11, 36, PAINT_SACK, MAT_WOOD);
  g.box(26, DECK_Y + 12, 24, 38, DECK_Y + 17, 34, PAINT_WHEAT, MAT_WOOD);
  // 1F & 2F interior ceiling lanterns (3x3x3 emissive_glow with iron chain to ceiling, zero detached cells)
  g.box(64, FLOOR2_Y - 2, 54, 64, FLOOR2_Y, 54, PAINT_IRON, MAT_METAL);
  g.box(63, FLOOR2_Y - 5, 53, 65, FLOOR2_Y - 3, 55, PAL.lanternGlow, MAT_GLOW);
  g.box(64, EAVES2_Y - 2, 54, 64, EAVES2_Y, 54, PAINT_IRON, MAT_METAL);
  g.box(63, EAVES2_Y - 5, 53, 65, EAVES2_Y - 3, 55, PAL.lanternGlow, MAT_GLOW);

  // Watertight Two-Slope Gambrel Barn Roof (ridge running N-S along x = MID_X = 64)
  // Solid attic core between PLAN_C..PLAN_D + overhanging gable eaves (z = PLAN_C-5..PLAN_D+5)
  const z0 = PLAN_C - 5;
  const z1 = PLAN_D + 5;
  const totalH = RIDGE_Y - EAVES2_Y; // 32
  const lowerH = GAMBREL_MID - EAVES2_Y; // 18
  const upperH = RIDGE_Y - GAMBREL_MID; // 14
  for (let dy = 0; dy <= totalH; dy += 2) {
    const y = EAVES2_Y + dy;
    const yTop = Math.min(RIDGE_Y, y + 1);
    let halfX;
    if (dy <= lowerH) {
      // Steep lower gambrel slope: 53 -> 34
      halfX = Math.round(53 - (dy / lowerH) * 19);
    } else {
      // Shallower upper gambrel slope: 34 -> 4
      halfX = Math.max(4, Math.round(34 - ((dy - lowerH) / upperH) * 30));
    }
    const x0 = MID_X - halfX;
    const x1 = MID_X + halfX;
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_SLATE : PAINT_SLATE_ALT;

    // Solid attic core between gable walls (PLAN_C..PLAN_D) + overhanging gable eaves
    g.box(x0, y, PLAN_C, x1, yTop, PLAN_D, colFn, MAT_STONE);
    g.box(x0, y, z0, Math.min(x1, x0 + 4), yTop, z1, colFn, MAT_STONE);
    g.box(Math.max(x0, x1 - 4), y, z0, x1, yTop, z1, colFn, MAT_STONE);

    // Barn-red gable faces framed by cream bargeboards
    if (x0 + 4 <= x1 - 4) {
      g.box(x0 + 4, y, PLAN_C, x1 - 4, yTop, PLAN_C + 1, PAINT_BARN_DEEP, MAT_WOOD);
      g.box(x0 + 4, y, PLAN_D - 1, x1 - 4, yTop, PLAN_D, PAINT_BARN_DEEP, MAT_WOOD);
    }
  }
  // Ridge beam
  g.box(MID_X - 2, RIDGE_Y + 1, z0, MID_X + 2, RIDGE_Y + 2, z1, PAINT_CREAM, MAT_WOOD);

  // Cantilevered South Gable Grain-Hoist Beam (x = 62..66, y = EAVES2_Y+10..12, z = 92..105)
  g.box(MID_X - 2, EAVES2_Y + 10, 92, MID_X + 2, EAVES2_Y + 12, 105, PAINT_TIMBER, MAT_WOOD);
  g.box(MID_X - 1, EAVES2_Y + 5, 94, MID_X + 1, EAVES2_Y + 10, 97, PAINT_TIMBER, MAT_WOOD);

  // Louvered Ridge Ventilation Cupola (x = 56..72, z = 46..62, y = RIDGE_Y+1..VANE_Y)
  g.box(56, RIDGE_Y + 1, 46, 72, RIDGE_Y + 3, 62, PAINT_CREAM, MAT_WOOD);
  for (const [cx, cz] of [[57, 47], [70, 47], [57, 60], [70, 60]]) {
    g.box(cx, RIDGE_Y + 4, cz, cx + 1, RIDGE_Y + 9, cz + 1, PAINT_CREAM, MAT_WOOD);
  }
  // Glowing cupola night lantern core (4x4x4 emissive_glow seated on cupola floor)
  g.box(62, RIDGE_Y + 4, 52, 66, RIDGE_Y + 7, 56, PAL.lanternGlow, MAT_GLOW);
  // Pyramidal slate cupola cap (y = RIDGE_Y+9..VANE_Y)
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = Math.max(1, 9 - dy * 1.5);
    const ri = Math.round(r);
    g.box(MID_X - ri, RIDGE_Y + 9 + dy, 54 - ri, MID_X + ri, RIDGE_Y + 9 + dy, 54 + ri, PAINT_SLATE, MAT_STONE);
  }
  g.box(MID_X, VANE_Y - 1, 54, MID_X, VANE_Y, 54, PAINT_BRASS, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLX(41), toLY(32), toLZ(96.2)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(87), toLY(32), toLZ(96.2)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(48), toLY(62), toLZ(96.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.065,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLX(80), toLY(62), toLZ(96.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.065,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(48), toLY(32), toLZ(12.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.055,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLX(80), toLY(32), toLZ(12.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.055,
      phase: 4.0,
    }),
  ]);
}

function measureOccupied(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildLocalSubmeshBuffers(dimX, dimY, dimZ, pivotGx, pivotGy, pivotGz, fillFn, isLod1) {
  const sg = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VS });
  fillFn(sg);
  const meshed = sg.meshWithBakedAO({ lodStep: isLod1 ? 2 : 1 });
  const raw = Array.isArray(meshed) ? meshed : (meshed.buffers || []);
  const occ = measureOccupied(sg);
  const meshCenterX = (occ.minX + occ.maxX + 1) * 0.5;
  const meshCenterZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const dx = (meshCenterX - pivotGx) * VS;
  const dy = (occ.minY - pivotGy) * VS;
  const dz = (meshCenterZ - pivotGz) * VS;

  return raw.map((b) => {
    const pos = new Float32Array(b.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    const idx = b.indices ? new Uint32Array(b.indices) : undefined;
    return {
      ...b,
      name: b.materialKey || 'default',
      positions: pos,
      indices: idx,
    };
  });
}

function attachKineticChildren(handle, isLod1) {
  const root = handle?.object3D;
  if (!root) return;
  if (!Array.isArray(root.children)) root.children = [];

  // 1. Left Barn Door Leaf (hinge at x=0, extending +X across doorway)
  const leftDoorBufs = buildLocalSubmeshBuffers(15, 25, 4, 1, 0, 2, (sg) => {
    sg.box(0, 0, 1, 13, 23, 2, PAINT_BARN, MAT_WOOD);
    sg.box(0, 0, 0, 13, 2, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(0, 11, 0, 13, 12, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(0, 21, 0, 13, 23, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(10, 10, 0, 11, 12, 3, PAINT_IRON, MAT_METAL);
  }, isLod1);

  // 2. Right Barn Door Leaf (hinge at x=13, extending -X across doorway)
  const rightDoorBufs = buildLocalSubmeshBuffers(15, 25, 4, 13, 0, 2, (sg) => {
    sg.box(1, 0, 1, 14, 23, 2, PAINT_BARN, MAT_WOOD);
    sg.box(1, 0, 0, 14, 2, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(1, 11, 0, 14, 12, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(1, 21, 0, 14, 23, 3, PAINT_CREAM, MAT_WOOD);
    sg.box(3, 10, 0, 4, 12, 3, PAINT_IRON, MAT_METAL);
  }, isLod1);

  // 3. Rotating Spoked Iron Grain-Hoist Pulley Wheel + Suspended Burlap Sack (pivot at pulley axle)
  const pulleyBufs = buildLocalSubmeshBuffers(8, 16, 8, 4, 12, 4, (sg) => {
    sg.box(3, 10, 2, 5, 14, 6, PAINT_IRON, MAT_METAL);
    sg.box(4, 5, 4, 4, 10, 4, PAINT_FLOOR_DK, MAT_WOOD);
    sg.box(2, 0, 2, 6, 5, 6, PAINT_SACK, MAT_WOOD);
  }, isLod1);

  // 4. Summit Brass Cupola Wind Vane (pivot at cupola finial)
  const vaneBufs = buildLocalSubmeshBuffers(14, 6, 4, 7, 1, 2, (sg) => {
    sg.box(1, 2, 1, 12, 3, 2, PAINT_BRASS, MAT_METAL);
    sg.box(9, 3, 1, 12, 5, 2, PAINT_BRASS, MAT_METAL);
    sg.box(1, 1, 1, 3, 4, 2, PAINT_IRON, MAT_METAL);
  }, isLod1);

  const defs = [
    { kp: kineticParts[0], buffers: leftDoorBufs },
    { kp: kineticParts[1], buffers: rightDoorBufs },
    { kp: kineticParts[2], buffers: pulleyBufs },
    { kp: kineticParts[3], buffers: vaneBufs },
  ];

  for (const { kp, buffers } of defs) {
    root.children.push({
      name: kp.node,
      isBone: true,
      position: [...kp.position],
      pivot: [...kp.pivot],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    });
  }
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildStaddlePlinthAndCistern(g);
  buildGranaryWallsInteriorAndRoof(g, glassPanes);

  const clothParts = buildClothParts();

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    waterLayout,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});
