/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_homestead_timber_granary.js
 * Session 5 Unified Variant B Building Upgrade Module (0.0625m):
 * `c6_guild_homestead_timber_granary` (Homestead Timber Granary / 农庄谷仓)
 *
 * Frontier Two-Story Gambrel-Roofed Timber Granary & Craft Systems:
 *  1. Stepped Fieldstone Staddle Foundation & South Loading Ramp (y = 0..11, flush bufMinY === 0):
 *     Rodent-proof stepped stone plinth with moss-accented corner piers, wide South (+Z) loading
 *     ramp leading to twin wide barn doors, stacked golden wheat sheaves, and West rainwater
 *     cistern trough (`rainwater_cistern_trough`) fed by an eaves downspout (`eaves_downspout_pour`).
 *  2. Barn-Red Timber Walls with Cream Structural Framing & 6.25cm ArchitecturalRelief (1F y = 12..66, 2F y = 67..115):
 *     Four-facade true 3D timber/stone relief via wallFrame/steppedPier/archRing, 12 recessed
 *     mullioned windows (`glassPanes`), 6 harvest pennants (`clothParts`), wide South double barn
 *     entrance with swinging oak door leaves (`granary_door_left`, `granary_door_right`), and rear
 *     North cart-loading doorway.
 *  3. Walkable Two-Story Interior & Continuous 27-Step Oak Staircase (`levels_disconnected = false`):
 *     1F grain-weighing scale counter, burlap sack storage bay, and 27 continuous solid-riser oak
 *     steps (`1.50m` wide, `0.125m` rise) ascending through a framed stairwell hatch to the 2F hay
 *     and grain loft with open South loading bay.
 *  4. Watertight Two-Slope Gambrel Roof, Cantilevered Grain Hoist & Ventilation Cupola (y = 115..189):
 *     Steep lower / shallow upper gambrel roof with solid attic core, cantilevered South gable
 *     hoist beam with rotating spoked pulley (`granary_hoist_pulley`), louvered ridge cupola with
 *     nighttime `emissive_glow` lantern core, and wind-driven brass vane (`granary_cupola_vane`).
 *  5. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_homestead_timber_granary';

const VS = 0.0625; // 1/16m (6.25cm) unified Variant B resolution (S = 1.6x)
const DIM_X = 206;
const DIM_Y = 200;
const DIM_Z = 192;

// Exact occupied outer bounds: x = 6..197 (12.0m), y = 0..189 (11.875m), z = 6..184 (11.1875m)
const OCC_MIN_X = 6;
const OCC_MAX_X = 197;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 184;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 102.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 95.5

// Key structural elevations (voxels at 0.0625m)
const DECK_Y = 11;       // ~0.69m raised staddle granary floor
const FLOOR2_Y = 66;     // ~4.13m 2F hay & grain loft floor
const EAVES2_Y = 115;    // ~7.19m gambrel roof eaves plate
const GAMBREL_MID = 144; // 9.00m gambrel slope break
const RIDGE_Y = 166;     // ~10.38m gambrel roof ridge
const VANE_Y = 184;      // 11.50m cupola wind-vane pivot

// Main granary wall planes
const PLAN_A = 26;
const PLAN_B = 179;
const PLAN_C = 22;
const PLAN_D = 150;
const MID_X = 102;

const S = (v) => Math.round(v * 1.6);

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

// Immediate paint() calls with integer hex values (22 distinct frontier granary surfaces)
const PAL = Object.freeze({
  foundationStone: 0x5e5c57,
  foundationDamp: 0x4b4a45,
  quoinStone: 0x87837b,
  mossPlinth: 0x596948,
  barnRed: 0xa85644,
  barnRedWeather: 0x944a3a,
  barnRedDeep: 0x8c4435,
  barnRedTrim: 0x78382c,
  creamFrame: 0xe3dac8,
  creamAged: 0xd1c7b4,
  darkTimber: 0x5c3e2b,
  deepTimber: 0x452d1f,
  floorOak: 0xb89668,
  floorOakDark: 0x94754d,
  roofSlate: 0x4b535c,
  roofSlateAlt: 0x5d6670,
  roofSlateDeep: 0x3b424a,
  wheatGold: 0xd9ae4c,
  wheatBright: 0xe2bc60,
  burlapSack: 0xc2a26b,
  wroughtIron: 0x383d44,
  brassWarm: 0xcfa044,
  lanternGlow: 0xffd273,
  bannerRed: 0xa33329,
  bannerGold: 0xd9a12b,
});

const PAINT_FOUND = paint('ashlar', PAL.foundationStone);
const PAINT_FOUND_DAMP = paint('ashlar', PAL.foundationDamp);
const PAINT_QUOIN = paint('ashlar', PAL.quoinStone);
const PAINT_MOSS = paint('ashlar', PAL.mossPlinth);
const PAINT_BARN = paint('timber', PAL.barnRed);
const PAINT_BARN_W = paint('timber', PAL.barnRedWeather);
const PAINT_BARN_DEEP = paint('timber', PAL.barnRedDeep);
const PAINT_BARN_TRIM = paint('timber', PAL.barnRedTrim);
const PAINT_CREAM = paint('plaster', PAL.creamFrame);
const PAINT_CREAM_AGED = paint('plaster', PAL.creamAged);
const PAINT_TIMBER = paint('timber', PAL.darkTimber);
const PAINT_TIMBER_DK = paint('timber', PAL.deepTimber);
const PAINT_FLOOR = paint('timber', PAL.floorOak);
const PAINT_FLOOR_DK = paint('timber', PAL.floorOakDark);
const PAINT_SLATE = paint('tile', PAL.roofSlate);
const PAINT_SLATE_ALT = paint('tile', PAL.roofSlateAlt);
const PAINT_SLATE_DEEP = paint('tile', PAL.roofSlateDeep);
const PAINT_WHEAT = paint('thatch', PAL.wheatGold);
const PAINT_WHEAT_HI = paint('thatch', PAL.wheatBright);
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
    x: toLX(MID_X),
    y: toLY(DECK_Y + 1),
    z: toLZ(PLAN_D),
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
        minX: toLX(S(20)),
        maxX: toLX(S(108)),
        minZ: toLZ(S(18)),
        maxZ: toLZ(S(90)),
      }),
    }),
    Object.freeze({
      id: 'upper_hay_and_grain_loft',
      name: '二层吊粮阁楼与通风干草库',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(S(20)),
        maxX: toLX(S(108)),
        minZ: toLZ(S(18)),
        maxZ: toLZ(S(90)),
      }),
    }),
  ]),
});

// WaterLayout v2: West rainwater cistern trough (x = 11..21, z = 74..112) + eaves downspout pour


// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'granary_door_left',
    node: 'granary_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(80), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    position: Object.freeze([toLX(80), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    rangeRad: 1.45,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'granary_door_right',
    node: 'granary_door_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(124), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    position: Object.freeze([toLX(124), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    rangeRad: -1.45,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'granary_hoist_pulley',
    node: 'granary_hoist_pulley',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(EAVES2_Y + 13), toLZ(163)]),
    position: Object.freeze([toLX(MID_X), toLY(EAVES2_Y + 13), toLZ(163)]),
    speed: 0.75,
  }),
  Object.freeze({
    id: 'granary_cupola_vane',
    node: 'granary_cupola_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(86)]),
    position: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(86)]),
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
      toLX(S(60)), toLY(DECK_Y + 1), toLZ(S(100)),
      toLX(S(56)), toLY(DECK_Y + 1), toLZ(S(95)),
      toLX(S(60)), toLY(DECK_Y + 1), toLZ(S(102)),
      'granary_door_left',
    ),
    makeSocket(
      'sock_barn_door_right',
      toLX(S(68)), toLY(DECK_Y + 1), toLZ(S(100)),
      toLX(S(72)), toLY(DECK_Y + 1), toLZ(S(95)),
      toLX(S(68)), toLY(DECK_Y + 1), toLZ(S(102)),
      'granary_door_right',
    ),
    makeSocket(
      'sock_weighing_counter',
      toLX(S(42)), toLY(DECK_Y + 1), toLZ(S(62)),
      toLX(S(36)), toLY(DECK_Y + 1), toLZ(S(56)),
      toLX(S(44)), toLY(DECK_Y + 1), toLZ(S(64)),
    ),
    makeSocket(
      'sock_grain_bay',
      toLX(S(42)), toLY(DECK_Y + 1), toLZ(S(38)),
      toLX(S(36)), toLY(DECK_Y + 1), toLZ(S(30)),
      toLX(S(44)), toLY(DECK_Y + 1), toLZ(S(40)),
    ),
    makeSocket(
      'sock_rain_cistern',
      toLX(16), 0.2, toLZ(122),
      toLX(16), 0.2, toLZ(114),
      toLX(16), 0.2, toLZ(125),
    ),
    makeSocket(
      'sock_porch_lantern',
      toLX(S(46)), toLY(DECK_Y + 1), toLZ(S(100)),
      toLX(S(46)), toLY(DECK_Y + 1), toLZ(S(95)),
      toLX(S(46)), toLY(DECK_Y + 1), toLZ(S(102)),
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
      at: Object.freeze([toLX(80), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'port_barn_door_right',
      kind: 'control',
      socket: 'sock_barn_door_right',
      node: 'granary_door_right',
      at: Object.freeze([toLX(124), toLY(DECK_Y + 1), toLZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'port_weighing_bench',
      kind: 'counter',
      socket: 'sock_weighing_counter',
      at: Object.freeze([toLX(S(34)), toLY(DECK_Y + 16), toLZ(S(56))]),
    }),
    Object.freeze({
      id: 'port_sack_storage',
      kind: 'storage',
      socket: 'sock_grain_bay',
      at: Object.freeze([toLX(S(34)), toLY(DECK_Y + 13), toLZ(S(28))]),
      accepts: Object.freeze(['grain', 'wheat', 'sack', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_rainwater_cistern',
      kind: 'water',
      socket: 'sock_rain_cistern',
      at: Object.freeze([toLX(16), 0.55, toLZ(93)]),
    }),
    Object.freeze({
      id: 'port_gable_lantern',
      kind: 'light',
      socket: 'sock_porch_lantern',
      at: Object.freeze([toLX(S(45)), toLY(DECK_Y + 32), toLZ(S(96))]),
    }),
  ]),
});

function buildStaddlePlinthAndCistern(g) {
  // Full-perimeter flush ground pad (y = 0..2, exact bounds 6..197, 6..184)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, PAINT_FOUND_DAMP, MAT_STONE);

  // Raised rodent-proof fieldstone staddle foundation under granary footprint (x = 22..182, z = 19..154, y = 3..DECK_Y)
  g.box(22, 3, 19, 182, DECK_Y, 154, PAINT_FOUND, MAT_STONE);
  // Moss-tinted base collar & stepped stone quoin piers around perimeter
  g.box(21, 3, 18, 184, 6, 155, PAINT_MOSS, MAT_STONE);
  for (const qx of [22, 67, 134, 179]) {
    g.box(qx - 2, 3, 152, qx + 3, DECK_Y, 157, PAINT_QUOIN, MAT_STONE);
    g.box(qx - 2, 3, 16, qx + 3, DECK_Y, 21, PAINT_QUOIN, MAT_STONE);
  }
  // Oak floorboards on top of staddle foundation
  g.box(29, DECK_Y - 1, 26, 176, DECK_Y, 147, PAINT_FLOOR, MAT_WOOD);

  // Wide South (+Z) Stepped Stone Loading Ramp (x = 74..131, z = 155..182, climbing y = 3..11)
  for (let st = 0; st < 6; st += 1) {
    const sy = 3 + Math.round((st + 1) * (8 / 6));
    const sz1 = 181 - st * 4;
    const sz0 = Math.max(155, sz1 - 4);
    g.box(74, 3, sz0, 131, sy, sz1, st % 2 === 0 ? PAINT_QUOIN : PAINT_FOUND, MAT_STONE);
  }
  // Flanking stone loading cheek walls with coping caps
  g.box(69, 3, 155, 73, DECK_Y + 3, 181, PAINT_FOUND, MAT_STONE);
  g.box(68, DECK_Y + 4, 155, 73, DECK_Y + 5, 181, PAINT_QUOIN, MAT_STONE);
  g.box(132, 3, 155, 136, DECK_Y + 3, 181, PAINT_FOUND, MAT_STONE);
  g.box(132, DECK_Y + 4, 155, 137, DECK_Y + 5, 181, PAINT_QUOIN, MAT_STONE);

  // Stacked golden wheat sheaves & burlap sacks on South-East loading apron
  g.box(144, 3, 160, 163, 14, 176, PAINT_WHEAT, MAT_WOOD);
  g.box(147, 15, 163, 160, 24, 173, PAINT_WHEAT_HI, MAT_WOOD);
  g.box(166, 3, 162, 179, 13, 174, PAINT_SACK, MAT_WOOD);

  // West Rainwater Cistern Trough (x = 8..22, z = 70..115, y = 3..11) + Downspout Pipe
  g.box(8, 3, 70, 22, 11, 115, PAINT_QUOIN, MAT_STONE);
  g.clearBox(11, 5, 74, 21, 13, 112); // Dry closed-shell cistern cavity with solid y=3..4 stone floor
  // Vertical forged-iron downspout along West wall (x = 22..24, z = 91..94, y = 21..EAVES2_Y)
  g.box(22, 21, 91, 24, EAVES2_Y, 94, PAINT_IRON, MAT_METAL);
  g.box(21, 21, 91, 24, 23, 94, PAINT_BRASS, MAT_METAL);
}

function carveMullionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe6a8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;
  const uMid = Math.floor((u0 + u1) * 0.5);
  const vMid = Math.floor((v0 + v1) * 0.5);

  if (isSide) {
    g.clearBox(plane - 5, v0, u0, plane + 5, v1, u1);
    g.box(plane - 2, v0 - 3, u0 - 3, plane + outSign * 3, v0 - 1, u1 + 3, PAINT_CREAM, MAT_WOOD);
    g.box(plane - 2, v1 + 1, u0 - 3, plane + outSign * 3, v1 + 3, u1 + 3, PAINT_CREAM_AGED, MAT_WOOD);
    g.box(plane, v0, u0 - 2, plane + outSign * 2, v1, u0 - 1, PAINT_CREAM, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign * 2, v1, u1 + 2, PAINT_CREAM, MAT_WOOD);
    // Crisp 6.25cm timber cross-mullions
    g.box(plane, v0, uMid, plane + outSign, v1, uMid, PAINT_TIMBER_DK, MAT_WOOD);
    g.box(plane, vMid, u0, plane + outSign, vMid, u1, PAINT_TIMBER_DK, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 5, u1, v1, plane + 5);
    g.box(u0 - 3, v0 - 3, plane - 2, u1 + 3, v0 - 1, plane + outSign * 3, PAINT_CREAM, MAT_WOOD);
    g.box(u0 - 3, v1 + 1, plane - 2, u1 + 3, v1 + 3, plane + outSign * 3, PAINT_CREAM_AGED, MAT_WOOD);
    g.box(u0 - 2, v0, plane, u0 - 1, v1, plane + outSign * 2, PAINT_CREAM, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 2, v1, plane + outSign * 2, PAINT_CREAM, MAT_WOOD);
    g.box(uMid, v0, plane, uMid, v1, plane + outSign, PAINT_TIMBER_DK, MAT_WOOD);
    g.box(u0, vMid, plane, u1, vMid, plane + outSign, PAINT_TIMBER_DK, MAT_WOOD);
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
  // 1F & 2F Barn-Red Timber Shell with weathered horizontal bands
  g.box(PLAN_A, DECK_Y + 1, PLAN_C, PLAN_B, DECK_Y + 10, PLAN_D, PAINT_BARN_TRIM, MAT_WOOD);
  g.box(PLAN_A, DECK_Y + 11, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, PAINT_BARN, MAT_WOOD);
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y + 18, PLAN_D, PAINT_BARN_W, MAT_WOOD);
  g.box(PLAN_A, FLOOR2_Y + 19, PLAN_C, PLAN_B, EAVES2_Y, PLAN_D, PAINT_BARN_DEEP, MAT_WOOD);

  // Hollow 1F & 2F walkable interiors
  g.clearBox(PLAN_A + 6, DECK_Y + 1, PLAN_C + 6, PLAN_B - 6, FLOOR2_Y - 3, PLAN_D - 6);
  g.clearBox(PLAN_A + 6, FLOOR2_Y + 1, PLAN_C + 6, PLAN_B - 6, EAVES2_Y - 3, PLAN_D - 6);
  // 2F timber plank floor slab
  g.box(PLAN_A + 3, FLOOR2_Y - 2, PLAN_C + 3, PLAN_B - 3, FLOOR2_Y, PLAN_D - 3, PAINT_FLOOR_DK, MAT_WOOD);

  // ArchitecturalRelief 6.25cm stepped piers & arches on all 4 facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const fx of [PLAN_A + 2, 77, 127, PLAN_B - 2]) {
    steppedPier(frontStamp, { center: fx, base: DECK_Y + 1, spring: EAVES2_Y - 2, half: 3, stone: PAINT_CREAM, trim: PAINT_QUOIN });
    steppedPier(rearStamp, { center: fx, base: DECK_Y + 1, spring: EAVES2_Y - 2, half: 3, stone: PAINT_CREAM, trim: PAINT_QUOIN });
  }
  for (const fz of [PLAN_C + 2, 58, 86, 115, PLAN_D - 2]) {
    steppedPier(leftStamp, { center: fz, base: DECK_Y + 1, spring: EAVES2_Y - 2, half: 3, stone: PAINT_CREAM_AGED, trim: PAINT_TIMBER });
    steppedPier(rightStamp, { center: fz, base: DECK_Y + 1, spring: EAVES2_Y - 2, half: 3, stone: PAINT_CREAM_AGED, trim: PAINT_TIMBER });
  }

  // Mid pilasters & belt stringcourses
  for (const fx of [64, 141]) {
    g.box(fx, DECK_Y + 1, PLAN_D, fx + 3, EAVES2_Y, PLAN_D + 2, PAINT_CREAM, MAT_WOOD);
    g.box(fx, DECK_Y + 1, PLAN_C - 2, fx + 3, EAVES2_Y, PLAN_C, PAINT_CREAM, MAT_WOOD);
  }
  g.box(PLAN_A - 2, FLOOR2_Y - 2, PLAN_C - 2, PLAN_B + 2, FLOOR2_Y + 1, PLAN_D + 2, PAINT_CREAM, MAT_WOOD);
  g.box(PLAN_A - 2, EAVES2_Y - 3, PLAN_C - 2, PLAN_B + 2, EAVES2_Y, PLAN_D + 2, PAINT_CREAM, MAT_WOOD);

  // 1F Wide South (+Z) Double Barn Doorway with archRing surround
  archRing(frontStamp, {
    center: MID_X, spring: DECK_Y + 38, radius: 22, thickness: 4, depth: 5,
    stone: PAINT_CREAM, joint: PAINT_TIMBER_DK, key: PAINT_BRASS,
  });
  g.clearBox(80, DECK_Y + 1, 142, 124, DECK_Y + 42, 155);
  g.box(77, DECK_Y + 43, 148, 127, DECK_Y + 46, 153, PAINT_TIMBER_DK, MAT_WOOD);

  // 1F North (-Z) Rear Cart-Loading Doorway with archRing surround
  archRing(rearStamp, {
    center: MID_X, spring: DECK_Y + 35, radius: 16, thickness: 3, depth: 4,
    stone: PAINT_CREAM, joint: PAINT_TIMBER_DK, key: PAINT_IRON,
  });
  g.clearBox(86, DECK_Y + 1, 18, 118, DECK_Y + 38, 30);
  g.box(83, DECK_Y + 39, 19, 121, DECK_Y + 42, 24, PAINT_TIMBER_DK, MAT_WOOD);

  // 2F South Loft Grain-Loading Doorway with archRing surround
  archRing(frontStamp, {
    center: MID_X, spring: FLOOR2_Y + 34, radius: 13, thickness: 3, depth: 4,
    stone: PAINT_CREAM_AGED, joint: PAINT_TIMBER_DK, key: PAINT_IRON,
  });
  g.clearBox(90, FLOOR2_Y + 1, 142, 115, FLOOR2_Y + 37, 155);
  g.box(86, FLOOR2_Y + 38, 148, 118, FLOOR2_Y + 41, 153, PAINT_TIMBER, MAT_WOOD);
  g.box(90, FLOOR2_Y + 1, 148, 115, FLOOR2_Y + 5, 152, PAINT_TIMBER, MAT_WOOD);

  // Twin South Entrance Porch Lanterns (emissive_glow on forged-iron brackets)
  for (const lx of [72, 133]) {
    g.box(lx - 1, DECK_Y + 35, 152, lx + 1, DECK_Y + 37, 157, PAINT_IRON, MAT_METAL);
    g.box(lx - 2, DECK_Y + 30, 154, lx + 2, DECK_Y + 34, 157, PAL.lanternGlow, MAT_GLOW);
  }

  // Clear full-height interior stairwell hatch along East wall (x = 149..173, z = 48..104)
  g.clearBox(149, FLOOR2_Y - 2, 48, 173, EAVES2_Y - 3, 104);
  // Continuous 27-Step Solid-Riser Interior Oak Staircase (1.50m wide, 0.125m rise x 0.125m run)
  // Climbs from 1F floor (y = 11) northward to 2F top landing (y = FLOOR2_Y = 66)
  for (let st = 0; st < 27; st += 1) {
    const sy = DECK_Y + 2 + st * 2; // 13 .. 65 (top step y=65..66 flush with FLOOR2_Y)
    const sz = 101 - st * 2;        // 101 .. 49
    g.box(150, DECK_Y + 1, sz - 1, 173, sy, sz, PAINT_TIMBER, MAT_WOOD);
    g.box(150, sy, sz - 1, 173, Math.min(FLOOR2_Y, sy + 1), sz, PAINT_FLOOR, MAT_WOOD);
  }
  // Protective 2F timber guardrail along West edge of stairwell hatch (x = 147..148, z = 48..104)
  g.box(147, FLOOR2_Y + 1, 48, 148, FLOOR2_Y + 14, 104, PAINT_TIMBER_DK, MAT_WOOD);

  // 12 Recessed Mullion Windows on all 4 facades (1F + 2F)
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 149, u0: S(24), u1: S(36), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 149, u0: S(92), u1: S(104), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 24, u0: S(24), u1: S(38), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 24, u0: S(90), u1: S(104), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 27, u0: S(24), u1: S(36), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 27, u0: S(74), u1: S(86), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 178, u0: S(24), u1: S(36), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 178, u0: S(74), u1: S(86), v0: S(18), v1: S(30) });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 149, u0: S(24), u1: S(36), v0: FLOOR2_Y + 14, v1: FLOOR2_Y + 32 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 149, u0: S(92), u1: S(104), v0: FLOOR2_Y + 14, v1: FLOOR2_Y + 32 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 24, u0: S(56), u1: S(72), v0: FLOOR2_Y + 14, v1: FLOOR2_Y + 32 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 27, u0: S(48), u1: S(60), v0: FLOOR2_Y + 14, v1: FLOOR2_Y + 32 });

  // Interior 1F: Grain-Weighing Counter (West) & Stacked Burlap Sack Bay (Northwest)
  g.box(38, DECK_Y + 1, 80, 61, DECK_Y + 14, 99, PAINT_TIMBER, MAT_WOOD);
  g.box(37, DECK_Y + 15, 78, 62, DECK_Y + 16, 101, PAINT_FLOOR, MAT_WOOD);
  g.box(46, DECK_Y + 17, 86, 53, DECK_Y + 22, 93, PAINT_BRASS, MAT_METAL);
  g.box(38, DECK_Y + 1, 35, 67, DECK_Y + 18, 58, PAINT_SACK, MAT_WOOD);
  g.box(42, DECK_Y + 19, 38, 61, DECK_Y + 27, 54, PAINT_WHEAT_HI, MAT_WOOD);
  // 1F & 2F interior ceiling lanterns (emissive_glow with iron chain to ceiling)
  g.box(MID_X, FLOOR2_Y - 4, 86, MID_X + 1, FLOOR2_Y, 87, PAINT_IRON, MAT_METAL);
  g.box(MID_X - 2, FLOOR2_Y - 8, 84, MID_X + 2, FLOOR2_Y - 5, 88, PAL.lanternGlow, MAT_GLOW);
  g.box(MID_X, EAVES2_Y - 4, 86, MID_X + 1, EAVES2_Y, 87, PAINT_IRON, MAT_METAL);
  g.box(MID_X - 2, EAVES2_Y - 8, 84, MID_X + 2, EAVES2_Y - 5, 88, PAL.lanternGlow, MAT_GLOW);

  // Watertight Two-Slope Gambrel Barn Roof (ridge running N-S along x = MID_X = 102)
  const z0 = PLAN_C - 8;
  const z1 = PLAN_D + 8;
  const totalH = RIDGE_Y - EAVES2_Y; // 51
  const lowerH = GAMBREL_MID - EAVES2_Y; // 29
  const upperH = RIDGE_Y - GAMBREL_MID; // 22
  for (let dy = 0; dy <= totalH; dy += 3) {
    const y = EAVES2_Y + dy;
    const yTop = Math.min(RIDGE_Y, y + 2);
    let halfX;
    if (dy <= lowerH) {
      halfX = Math.round(85 - (dy / lowerH) * 31);
    } else {
      halfX = Math.max(6, Math.round(54 - ((dy - lowerH) / upperH) * 48));
    }
    const x0 = MID_X - halfX;
    const x1 = MID_X + halfX;
    const stepIdx = Math.floor(dy / 3) % 3;
    const colFn = stepIdx === 0 ? PAINT_SLATE : stepIdx === 1 ? PAINT_SLATE_ALT : PAINT_SLATE_DEEP;

    // Solid attic core between gable walls (PLAN_C..PLAN_D) + overhanging gable eaves
    g.box(x0, y, PLAN_C, x1, yTop, PLAN_D, colFn, MAT_STONE);
    g.box(x0, y, z0, Math.min(x1, x0 + 6), yTop, z1, colFn, MAT_STONE);
    g.box(Math.max(x0, x1 - 6), y, z0, x1, yTop, z1, colFn, MAT_STONE);

    // Barn-red gable faces framed by cream bargeboards
    if (x0 + 6 <= x1 - 6) {
      g.box(x0 + 6, y, PLAN_C, x1 - 6, yTop, PLAN_C + 2, PAINT_BARN_DEEP, MAT_WOOD);
      g.box(x0 + 6, y, PLAN_D - 2, x1 - 6, yTop, PLAN_D, PAINT_BARN_DEEP, MAT_WOOD);
    }
  }
  // Ridge beam
  g.box(MID_X - 3, RIDGE_Y + 1, z0, MID_X + 3, RIDGE_Y + 3, z1, PAINT_CREAM, MAT_WOOD);

  // Cantilevered South Gable Grain-Hoist Beam (x = 99..105, y = EAVES2_Y+16..19, z = 147..168)
  g.box(MID_X - 3, EAVES2_Y + 16, 147, MID_X + 3, EAVES2_Y + 19, 168, PAINT_TIMBER_DK, MAT_WOOD);
  g.box(MID_X - 2, EAVES2_Y + 8, 150, MID_X + 2, EAVES2_Y + 16, 155, PAINT_TIMBER, MAT_WOOD);

  // Louvered Ridge Ventilation Cupola (x = 90..115, z = 74..99, y = RIDGE_Y+1..189)
  g.box(90, RIDGE_Y + 1, 74, 115, RIDGE_Y + 5, 99, PAINT_CREAM, MAT_WOOD);
  for (const [cx, cz] of [[91, 75], [112, 75], [91, 96], [112, 96]]) {
    g.box(cx, RIDGE_Y + 6, cz, cx + 2, RIDGE_Y + 14, cz + 2, PAINT_CREAM_AGED, MAT_WOOD);
  }
  // Glowing cupola night lantern core (emissive_glow seated on cupola floor)
  g.box(99, RIDGE_Y + 6, 83, 106, RIDGE_Y + 12, 90, PAL.lanternGlow, MAT_GLOW);
  // Pyramidal slate cupola cap (y = RIDGE_Y+14..188, brass finial y=189 -> 11.875m)
  for (let dy = 0; dy <= 8; dy += 2) {
    const ri = Math.max(2, Math.round(14 - dy * 1.45));
    g.box(MID_X - ri, RIDGE_Y + 14 + dy, 86 - ri, MID_X + ri, RIDGE_Y + 15 + dy, 86 + ri, dy % 4 === 0 ? PAINT_SLATE : PAINT_SLATE_ALT, MAT_STONE);
  }
  g.box(MID_X - 1, VANE_Y - 1, 85, MID_X + 1, 189, 87, PAINT_BRASS, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLX(S(41)), toLY(S(32)), toLZ(153.8)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(S(87)), toLY(S(32)), toLZ(153.8)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(S(48)), toLY(S(62)), toLZ(153.8)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.065,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLX(S(80)), toLY(S(62)), toLZ(153.8)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.065,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(S(48)), toLY(S(32)), toLZ(19.5)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.055,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLX(S(80)), toLY(S(32)), toLZ(19.5)]),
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

  // 1. Left Barn Door Leaf (hinge at x=1, extending +X across doorway)
  const leftDoorBufs = buildLocalSubmeshBuffers(24, 40, 6, 2, 0, 3, (sg) => {
    sg.box(0, 0, 2, 21, 37, 3, PAINT_BARN, MAT_WOOD);
    sg.box(0, 0, 1, 21, 3, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(0, 18, 1, 21, 20, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(0, 34, 1, 21, 37, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(16, 16, 1, 18, 20, 4, PAINT_IRON, MAT_METAL);
  }, isLod1);

  // 2. Right Barn Door Leaf (hinge at x=21, extending -X across doorway)
  const rightDoorBufs = buildLocalSubmeshBuffers(24, 40, 6, 21, 0, 3, (sg) => {
    sg.box(2, 0, 2, 23, 37, 3, PAINT_BARN, MAT_WOOD);
    sg.box(2, 0, 1, 23, 3, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(2, 18, 1, 23, 20, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(2, 34, 1, 23, 37, 4, PAINT_CREAM, MAT_WOOD);
    sg.box(5, 16, 1, 7, 20, 4, PAINT_IRON, MAT_METAL);
  }, isLod1);

  // 3. Rotating Spoked Iron Grain-Hoist Pulley Wheel + Suspended Burlap Sack
  const pulleyBufs = buildLocalSubmeshBuffers(13, 26, 13, 6, 19, 6, (sg) => {
    sg.box(5, 16, 3, 8, 22, 10, PAINT_IRON, MAT_METAL);
    sg.box(6, 8, 6, 7, 16, 7, PAINT_FLOOR_DK, MAT_WOOD);
    sg.box(3, 0, 3, 10, 8, 10, PAINT_SACK, MAT_WOOD);
  }, isLod1);

  // 4. Summit Brass Cupola Wind Vane
  const vaneBufs = buildLocalSubmeshBuffers(22, 10, 6, 11, 2, 3, (sg) => {
    sg.box(2, 3, 2, 19, 5, 3, PAINT_BRASS, MAT_METAL);
    sg.box(14, 5, 2, 19, 8, 3, PAINT_BRASS, MAT_METAL);
    sg.box(2, 2, 2, 5, 6, 3, PAINT_IRON, MAT_METAL);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "rainwater_cistern_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 891,
    spillRimY: 0.8,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "rainwater_cistern_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -5.375,
          y: 0.8,
          z: -0.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "rainwater_cistern_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -5.375,
          y: 0.95,
          z: -1.1938,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "rainwater_cistern_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -5.375,
      y: 1.05,
      z: -0.1563,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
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
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,11.875,11.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.362,0,-2.544],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.544],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":4.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.558,"z":-2.0915,"hx":2.342,"hz":2.4335,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.558,"z":2.4535,"hx":2.342,"hz":2.0715,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.362,"z":0,"hx":2.538,"hz":4.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.558,"z":0,"hx":2.342,"hz":4.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8392,0,-2.0915],[1.1528,0,-2.0915]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.558,0,-0.6314],[2.558,0,1.2106]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8392,4.2,0],[1.1528,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.558,0,-2.0915]},{"id":"target_f0_goods_vault","kind":"room","at":[2.558,0,2.4535]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.362,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.558,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.544,"hx":4.9,"hz":1.981,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.656,"z":2.001,"hx":2.244,"hz":2.524,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.264,"z":2.001,"hx":2.636,"hz":2.524,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.544,"hx":4.9,"hz":1.981,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":2.001,"hx":4.9,"hz":2.524,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.656,0,-1.3554],[-2.656,0,0.4866]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.3096,0,2.001],[0.6824,0,2.001]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,4.2,-1.3554],[0,4.2,0.4866]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.544]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.656,0,2.001]},{"id":"target_f0_goods_vault","kind":"room","at":[2.264,0,2.001]},{"id":"target_f1_merchant_office","kind":"room","at":[0,4.2,-2.544]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,4.2,2.001]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
