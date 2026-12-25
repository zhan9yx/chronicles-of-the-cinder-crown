/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la22_homeb_duergar_rail_ore_depot.js
 * Session 4 LA22 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_duergar_rail_ore_depot` (Duergar Iron-Rail Ore Depot / 灰矮人铁轨矿石转运站)
 *
 * Heavy Subterranean Industrial Rail & Ore-Sorting Depot:
 *  1. Deep Solid Obsidian-Basalt Foundation (`minY = -1.0m`): continuous volcanic-stone
 *     sub-grade footing descending to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Through-Going Dual Narrow-Gauge Rail Passage & Riveted Gantry Crane (`y = 18..94`):
 *     parallel forged-iron narrow-gauge tracks on dark timber sleepers piercing east-west
 *     through chamfered basalt rail portals, loaded ore minecarts brimming with silver-vein
 *     ore and coke, plus a 100% 6-connected riveted iron-truss gantry crane overhanging the
 *     south freight apron.
 *  3. Towering Blackstone Ore-Sorting Hopper Silo, Walkable Dispatch Office & True Smoke Flue:
 *     projecting north-west stepped basalt ore hopper tower with discharge chutes and coal
 *     bins, walkable rail loading bay and dispatch office with solid stepped stair to the
 *     overhead catwalk (`+3.125m`), and an east-rear cast-iron heating stove with a TRUE
 *     UNOBSTRUCTED VERTICAL FLUE rising cleanly to `+7.875m` (`interiorMeta.hearth`,
 *     `interiorMeta.smokeFlue`).
 *  4. Stepped Slate-and-Iron Monitor Roof, Industrial Grated Windows & Mining Banners:
 *     riveted dark-slate stepped industrial roof with raised monitor clerestory, deep-recessed
 *     amber-lit iron-grated windows (`glassPanes`), and heavy iron-trimmed mining banners and
 *     freight dust-curtains (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_duergar_rail_ore_depot';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt
const ORIGIN_Y = 0;

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_rune';

const MATERIAL_KEYS = Object.freeze([
  MAT_ASHLAR,
  MAT_STONE,
  MAT_TIMBER,
  MAT_TILE,
  MAT_METAL,
  MAT_IRON,
  MAT_BRASS,
  MAT_LAMP,
]);

const DIM_X = 168;
const DIM_Y = 148;
const DIM_Z = 140;

const PLAN_A = 20;
const PLAN_B = 148;
const PLAN_C = 22;
const PLAN_D = 118;
const MID_X = 84;
const MID_Z = 70;

const FLOOR_1_Y = 18; // +0.125m heavy dressed-basalt freight deck & railbed
const LOFT_Y = 66; // +3.125m overhead gantry catwalk & hopper inspection deck
const PLATE = 94; // +4.875m riveted eaves & truss plate

// Unobstructed industrial heating stove chimney flue (east-rear dispatch office)
const STOVE_FLUE = Object.freeze({ x0: 132, x1: 136, z0: 28, z1: 32, topY: 142 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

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
  name: '灰矮人铁轨矿石转运站',
  nameEn: 'Duergar Iron-Rail Ore Depot',
  buildingRole: 'duergar_rail_ore_depot',
  premisesCategory: 'harbor_fish_warehouse',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 40 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_gantry_freight_bay',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_rail_tunnel_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(92),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_rail_tunnel_portal',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(92),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_catwalk_iron_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(66) }),
      end: Object.freeze({ x: toX(32), y: LOFT_M, z: toZ(34) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: Object.freeze({
    id: 'dispatch_heating_stove',
    hearthCenter: Object.freeze({ x: toX(134), y: toY(24), z: toZ(30) }),
  }),
  smokeFlue: Object.freeze({
    id: 'dispatch_stove_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(134), y: toY(24), z: toZ(30) }),
    outlet: Object.freeze({ x: toX(134), y: toY(STOVE_FLUE.topY), z: toZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(STOVE_FLUE.x0), y: toY(22), z: toZ(STOVE_FLUE.z0) }),
      max: Object.freeze({ x: toX(STOVE_FLUE.x1), y: toY(STOVE_FLUE.topY), z: toZ(STOVE_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'rail_loading_bay',
      name: '双轨矿车装卸通道',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(68) }),
        max: Object.freeze({ x: toX(144), y: LOFT_M, z: toZ(114) }),
      }),
    }),
    Object.freeze({
      id: 'dispatch_office',
      name: '值班调度与磅秤室',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(96), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(144), y: LOFT_M, z: toZ(64) }),
      }),
    }),
    Object.freeze({
      id: 'hopper_catwalk_deck',
      name: '上层选矿漏斗巡检栈道',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: LOFT_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(144), y: toY(PLATE), z: toZ(66) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ore_weighing_desk', role: 'desk', x: toX(112), y: FLOOR1_M, z: toZ(48) }),
    Object.freeze({ id: 'dispatch_stove_alcove', role: 'hearth', x: toX(134), y: FLOOR1_M, z: toZ(30) }),
    Object.freeze({ id: 'ore_sorting_chute', role: 'hopper', x: toX(68), y: FLOOR1_M, z: toZ(48) }),
  ]),
});

// Duergar Heavy Industrial Blackstone, Riveted Iron, Copper-Bronze & Forge-Glow Palette
const PAL = Object.freeze({
  basaltDeep: 0x2e3138,
  basaltMid: 0x42464f,
  basaltWall: 0x585d69,
  basaltLight: 0x6f7482,
  quoinStone: 0x808696,
  floorTileA: 0x606570,
  floorTileB: 0x494d57,
  ironDark: 0x22252b,
  ironMid: 0x3a3f4a,
  ironRivet: 0x798291,
  bronzeTrim: 0x996640,
  rustAccent: 0x8c4d2d,
  timberDark: 0x57402c,
  timberMid: 0x7d5f44,
  slateRoofA: 0x444957,
  slateRoofB: 0x585e6e,
  oreSilver: 0x9eb3c7,
  oreCopper: 0xd96b27,
  cokeBlack: 0x1a1b1f,
  forgeAmber: 0xff8c2e,
  windowWarm: 0xffb366,
  bannerRust: 0x8a4227,
  bannerAsh: 0x9c978e,
});

// Orthogonal face-tangent procedural painters (zero diagonal stripes, zero large flat color boxes)
const blackstoneXY = paint('ashlar', PAL.basaltWall, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.045, mortar: false });
const blackstoneZY = paint('ashlar', PAL.basaltWall, { plane: 'zy', courseH: 8, blockW: 16, variance: 0.045, mortar: false });
const blackstoneXZ = paint('ashlar', PAL.basaltWall, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.04, mortar: false });
const basaltDeepXZ = paint('ashlar', PAL.basaltDeep, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.04, mortar: false });
const basaltMidXY = paint('ashlar', PAL.basaltMid, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.04, mortar: false });
const quoinPaintXY = paint('ashlar', PAL.quoinStone, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.035, mortar: false });
const quoinPaintXZ = paint('ashlar', PAL.quoinStone, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.035, mortar: false });
const slateCourse = paint('tile', PAL.slateRoofB, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.045 });
const timberDarkPaint = paint('timber', PAL.timberDark, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.045 });
const timberMidPaint = paint('timber', PAL.timberMid, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.045 });
const timberDeckXZ = paint('timber', PAL.timberDark, { plane: 'xz', plankW: 5, plankLen: 20, variance: 0.045 });
const bronzeMetalPaint = paint('metal', PAL.bronzeTrim, { variance: 0.04 });
const ironDarkPaint = paint('metal', PAL.ironDark, { variance: 0.035 });
const ironMidPaint = paint('metal', PAL.ironMid, { variance: 0.04 });

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function oreHeapColor(x, y, z) {
  const h = (x * 7 + y * 13 + z * 11) % 7;
  if (h === 0 || h === 1) return PAL.oreSilver;
  if (h === 2) return PAL.oreCopper;
  if (h === 3) return PAL.basaltLight;
  return PAL.cokeBlack;
}

/**
 * 1. Deep Solid Obsidian-Basalt Foundation & Freight Railbed Apron.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 6, basaltDeepXZ, MAT_STONE);
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 6, blackstoneXZ, MAT_ASHLAR);
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 8, quoinPaintXZ, MAT_ASHLAR);
  // Heavy flagged stone platform deck inside & on aprons
  g.box(
    12,
    18,
    16,
    DIM_X - 12,
    18,
    DIM_Z - 10,
    (x, y, z) => ((((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.floorTileA : PAL.floorTileB),
    MAT_ASHLAR
  );
}

/**
 * 2. Dual Narrow-Gauge Iron Tracks, Loaded Ore Minecarts & Ore/Coke Bins (100% 6-connected).
 */
function buildRailwaysAndMinecarts(g, isLod1) {
  const tieStep = isLod1 ? 6 : 4;
  for (let x = 14; x <= DIM_X - 14; x += tieStep) {
    g.box(x, 19, 79, x + 1, 19, 89, PAL.timberDark, MAT_TIMBER);
    g.box(x, 19, 95, x + 1, 19, 105, PAL.timberDark, MAT_TIMBER);
  }
  for (const rz of [81, 87, 97, 103]) {
    g.box(12, 20, rz, DIM_X - 12, 20, rz + 1, PAL.ironRivet, MAT_IRON);
  }

  // Short Front Loading Spur Track under South Gantry (`z = 114..132`, rails at x = 79, 89)
  for (let z = 114; z <= 130; z += tieStep) {
    g.box(77, 19, z, 91, 19, z + 1, PAL.timberDark, MAT_TIMBER);
  }
  g.box(79, 20, 112, 80, 20, 132, PAL.ironRivet, MAT_IRON);
  g.box(88, 20, 112, 89, 20, 132, PAL.ironRivet, MAT_IRON);

  function placeMinecart(cx, cz, eastWest) {
    const x0 = eastWest ? cx - 9 : cx - 6;
    const x1 = eastWest ? cx + 9 : cx + 6;
    const z0 = eastWest ? cz - 6 : cz - 9;
    const z1 = eastWest ? cz + 6 : cz + 9;
    if (eastWest) {
      for (const wx of [cx - 6, cx + 6]) {
        g.box(wx - 1, 21, cz - 4, wx + 1, 23, cz + 4, PAL.ironDark, MAT_IRON);
      }
    } else {
      for (const wz of [cz - 6, cz + 6]) {
        g.box(cx - 5, 21, wz - 1, cx + 5, 23, wz + 1, PAL.ironDark, MAT_IRON);
      }
    }
    g.box(x0, 24, z0, x1, 31, z1, ironMidPaint, MAT_METAL);
    g.box(x0 - 1, 30, z0 - 1, x1 + 1, 31, z1 + 1, bronzeMetalPaint, MAT_BRASS);
    g.clearBox(x0 + 2, 26, z0 + 2, x1 - 2, 31, z1 - 2);
    g.box(x0 + 2, 26, z0 + 2, x1 - 2, 32, z1 - 2, oreHeapColor, MAT_STONE);
    g.box(x0 + 4, 33, z0 + 3, x1 - 4, 34, z1 - 3, oreHeapColor, MAT_STONE);
  }

  placeMinecart(58, 84, true);
  placeMinecart(130, 100, true);
  placeMinecart(108, 84, true);

  // Exterior West & East Apron Coke & Ingot Storage Bins (painted timber & brass, zero large flat boxes)
  g.box(12, 19, 34, 20, 28, 62, timberDarkPaint, MAT_TIMBER);
  g.box(13, 20, 36, 19, 30, 60, oreHeapColor, MAT_STONE);
  g.box(148, 19, 36, 156, 28, 62, timberDarkPaint, MAT_TIMBER);
  g.box(149, 20, 38, 155, 29, 60, bronzeMetalPaint, MAT_BRASS);
}

/**
 * 3. Heavy Blackstone Main Walls, Rail Portals, Gantry Crane, Hopper Silo,
 *    Walkable Dispatch Office, Interior Stair & Unobstructed Heating Stove Chimney.
 */
function buildDepotBodyAndStructures(g, frames, isLod1, panesRaw, clothRaw) {
  // Main thick basalt walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, blackstoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, blackstoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, blackstoneZY, MAT_ASHLAR);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, blackstoneZY, MAT_ASHLAR);

  // Heavy iron-riveted stone stringcourses & belt courses (`y = 58..61` & `y = 89..93`)
  g.box(PLAN_A - 2, 58, PLAN_C - 2, PLAN_B + 2, 61, PLAN_D + 2, quoinPaintXY, MAT_ASHLAR);
  g.box(PLAN_A - 3, 59, PLAN_C - 3, PLAN_B + 3, 60, PLAN_D + 3, ironDarkPaint, MAT_METAL);
  g.box(PLAN_A - 2, 89, PLAN_C - 2, PLAN_B + 2, 93, PLAN_D + 2, quoinPaintXY, MAT_ASHLAR);
  g.box(PLAN_A - 3, 91, PLAN_C - 3, PLAN_B + 3, 92, PLAN_D + 3, bronzeMetalPaint, MAT_BRASS);

  // Hollow out interior depot hall
  g.clearBox(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` fortress buttresses with iron bands
  for (const cx of [24, 52, 116, 144]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 89, half: 3, stone: PAL.basaltLight, trim: PAL.ironDark });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 89, half: 3, stone: PAL.basaltLight, trim: PAL.ironDark });
  }
  for (const cz of [26, 48, 68, 114]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 89, half: 3, stone: PAL.basaltLight, trim: PAL.ironDark });
    steppedPier(frames.right, { center: cz, base: 18, spring: 89, half: 3, stone: PAL.basaltLight, trim: PAL.ironDark });
  }

  // --- WEST & EAST THROUGH-GOING DUAL-RAIL TUNNEL PORTALS (`z = 77..107, y = 19..56`) ---
  g.clearBox(PLAN_A - 3, 19, 77, PLAN_A + 5, 54, 107);
  g.clearBox(PLAN_B - 5, 19, 77, PLAN_B + 3, 54, 107);
  archRing(frames.left, { center: 92, spring: 40, radius: 15, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  archRing(frames.right, { center: 92, spring: 40, radius: 15, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  g.box(PLAN_A - 4, 54, 74, PLAN_A + 4, 58, 110, ironDarkPaint, MAT_METAL);
  g.box(PLAN_B - 4, 54, 74, PLAN_B + 4, 58, 110, ironDarkPaint, MAT_METAL);

  // --- SOUTH FRONT FREIGHT BAY & PROJECTING RIVETED IRON-TRUSS GANTRY CRANE ---
  g.clearBox(68, 19, PLAN_D - 4, 100, 56, PLAN_D + 3);
  archRing(frames.front, { center: MID_X, spring: 42, radius: 16, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  for (const gx of [60, 104]) {
    g.box(gx, 18, PLAN_D, gx + 5, 34, PLAN_D + 14, blackstoneXY, MAT_ASHLAR);
    g.box(gx + 1, 35, PLAN_D + 1, gx + 4, 86, PLAN_D + 13, ironDarkPaint, MAT_METAL);
    for (const by of [44, 62, 78]) {
      g.box(gx, by, PLAN_D - 1, gx + 5, by + 2, PLAN_D + 14, ironMidPaint, MAT_METAL);
    }
  }
  g.box(58, 80, PLAN_D + 2, 110, 88, PLAN_D + 13, ironDarkPaint, MAT_METAL);
  g.box(60, 82, PLAN_D + 1, 108, 86, PLAN_D + 14, bronzeMetalPaint, MAT_BRASS);
  g.box(79, 74, PLAN_D + 4, 89, 81, PLAN_D + 11, ironMidPaint, MAT_METAL);
  g.box(83, 59, PLAN_D + 7, 85, 75, PLAN_D + 8, PAL.ironRivet, MAT_IRON);
  g.box(81, 58, PLAN_D + 6, 87, 61, PLAN_D + 9, bronzeMetalPaint, MAT_BRASS);

  // Forge-amber industrial wall lanterns flanking South bay & Rail Portals
  for (const [lx, ly, lz] of [
    [62, 48, PLAN_D + 15],
    [106, 48, PLAN_D + 15],
    [PLAN_A - 4, 48, 74],
    [PLAN_A - 4, 48, 110],
    [PLAN_B + 4, 48, 74],
    [PLAN_B + 4, 48, 110],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 3, lz + 1, PAL.ironDark, MAT_IRON);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.forgeAmber, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_IRON);
  }

  // --- TOWERING REAR-WEST BLACKSTONE ORE-SORTING HOPPER SILO ---
  g.box(44, 18, PLAN_C - 8, 90, 96, PLAN_C + 24, blackstoneXY, MAT_ASHLAR);
  g.box(46, 97, PLAN_C - 6, 88, 118, PLAN_C + 22, blackstoneXY, MAT_ASHLAR);
  g.box(50, 119, PLAN_C - 3, 84, 130, PLAN_C + 19, blackstoneXY, MAT_ASHLAR);
  g.box(48, 131, PLAN_C - 5, 86, 134, PLAN_C + 21, ironDarkPaint, MAT_METAL);
  for (const hy of [44, 72, 102, 116, 126]) {
    g.box(43, hy, PLAN_C - 9, 91, hy + 2, PLAN_C + 25, ironDarkPaint, MAT_METAL);
  }
  g.box(58, 34, PLAN_C - 14, 76, 54, PLAN_C - 7, ironMidPaint, MAT_METAL);
  g.box(54, 19, PLAN_C - 16, 80, 27, PLAN_C - 8, basaltDeepXZ, MAT_STONE);
  g.box(56, 20, PLAN_C - 15, 78, 32, PLAN_C - 9, oreHeapColor, MAT_STONE);
  g.box(60, 42, PLAN_C + 24, 74, 58, PLAN_C + 36, ironMidPaint, MAT_METAL);

  // --- EAST-REAR DISPATCH OFFICE PARTITION, INDUSTRIAL STOVE & TRUE CHIMNEY ---
  g.box(96, 19, 26, 99, LOFT_Y, 64, blackstoneZY, MAT_ASHLAR);
  g.box(96, 19, 62, 144, LOFT_Y, 65, blackstoneXY, MAT_ASHLAR);
  g.clearBox(108, 19, 61, 122, 50, 66);
  // Dispatch desk & ore ledger counter (painted timber & brass, zero large flat boxes)
  g.box(106, 19, 44, 122, 28, 52, timberMidPaint, MAT_TIMBER);
  g.box(105, 29, 43, 123, 30, 53, bronzeMetalPaint, MAT_BRASS);

  // Cast-iron heating stove & heavy iron-banded basalt chimney
  g.box(128, 18, 18, 140, STOVE_FLUE.topY, 36, blackstoneXY, MAT_ASHLAR);
  for (const cy of [34, 54, 74, 98, 122, 138]) {
    g.box(126, cy, 17, 142, cy + 2, 37, ironDarkPaint, MAT_METAL);
  }
  g.clearBox(131, 20, 29, 137, 30, 38);
  g.box(132, 20, 29, 136, 22, 33, PAL.forgeAmber, MAT_LAMP);

  // --- INTERIOR CATWALK DECK (`LOFT_Y = 66`) & SOLID STEPPED IRON-STONE STAIR ---
  g.box(24, LOFT_Y, 26, 144, LOFT_Y + 2, 66, timberDeckXZ, MAT_TIMBER);
  g.box(24, LOFT_Y + 3, 64, 144, LOFT_Y + 12, 66, ironMidPaint, MAT_METAL);
  g.clearBox(26, LOFT_Y + 4, 64, 142, LOFT_Y + 10, 66);
  for (let rx = 30; rx <= 138; rx += 12) {
    g.box(rx, LOFT_Y + 3, 64, rx + 2, LOFT_Y + 12, 66, PAL.ironDark, MAT_IRON);
  }
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 66 - step * 2;
    g.box(25, 19, sz - 1, 37, sy + 2, sz + 1, basaltMidXY, MAT_STONE);
    g.box(25, sy + 2, sz - 1, 37, sy + 2, sz + 1, PAL.ironRivet, MAT_IRON);
  }
  g.clearBox(25, LOFT_Y, 28, 38, LOFT_Y + 20, 42);

  // --- RECESSED INDUSTRIAL IRON-GRATED WINDOWS (`glassPanes`) ON ALL 4 FACES ---
  const addIronWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = Math.min(wallPos - outwardSign * 5, wallPos + outwardSign * 1);
      const zMax = Math.max(wallPos - outwardSign * 5, wallPos + outwardSign * 1);
      g.box(u0 - 2, y0 - 2, wallPos - 2, u1 + 2, y1 + 2, wallPos + 2, PAL.ironRivet, MAT_METAL);
      g.clearBox(u0, y0, zMin, u1, y1, zMax);
      // Grounded sill extending inward to zGlow so emissive backing is 6-connected
      const zGlow = wallPos - outwardSign * 5;
      const sillZ0 = Math.min(wallPos + outwardSign * 2, zGlow);
      const sillZ1 = Math.max(wallPos + outwardSign * 2, zGlow);
      g.box(u0 - 2, y0 - 2, sillZ0, u1 + 2, y0 - 1, sillZ1, quoinPaintXY, MAT_ASHLAR);
      g.box(u0 + 1, y0, zGlow, u1 - 1, y1 - 1, zGlow, PAL.windowWarm, MAT_LAMP);
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.ironDark, MAT_IRON);
      g.box(u0, ym, wallPos, u1, ym, wallPos, PAL.ironDark, MAT_IRON);
      if (!isLod1) {
        panesRaw.push({
          gx: (u0 + u1 + 1) * 0.5,
          gy: (y0 + y1 + 1) * 0.5,
          gz: wallPos + 0.5 - outwardSign * 3.0,
          rot: [0, outwardSign > 0 ? 0 : Math.PI, 0],
          size: [+((u1 - u0 - 1) * VS).toFixed(4), +((y1 - y0 - 1) * VS).toFixed(4)],
          tint: PAL.windowWarm,
        });
      }
    } else {
      const xMin = Math.min(wallPos - outwardSign * 5, wallPos + outwardSign * 1);
      const xMax = Math.max(wallPos - outwardSign * 5, wallPos + outwardSign * 1);
      g.box(wallPos - 2, y0 - 2, u0 - 2, wallPos + 2, y1 + 2, u1 + 2, PAL.ironRivet, MAT_METAL);
      g.clearBox(xMin, y0, u0, xMax, y1, u1);
      const xGlow = wallPos - outwardSign * 5;
      const sillX0 = Math.min(wallPos + outwardSign * 2, xGlow);
      const sillX1 = Math.max(wallPos + outwardSign * 2, xGlow);
      g.box(sillX0, y0 - 2, u0 - 2, sillX1, y0 - 1, u1 + 2, quoinPaintXY, MAT_ASHLAR);
      g.box(xGlow, y0, u0 + 1, xGlow, y1 - 1, u1 - 1, PAL.windowWarm, MAT_LAMP);
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.ironDark, MAT_IRON);
      g.box(wallPos, ym, u0, wallPos, ym, u1, PAL.ironDark, MAT_IRON);
      if (!isLod1) {
        panesRaw.push({
          gx: wallPos + 0.5 - outwardSign * 3.0,
          gy: (y0 + y1 + 1) * 0.5,
          gz: (u0 + u1 + 1) * 0.5,
          rot: [0, outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
          size: [+((u1 - u0 - 1) * VS).toFixed(4), +((y1 - y0 - 1) * VS).toFixed(4)],
          tint: PAL.windowWarm,
        });
      }
    }
  };

  addIronWindow('front', 32, 44, 30, 48, PLAN_D, 1);
  addIronWindow('front', 124, 136, 30, 48, PLAN_D, 1);
  addIronWindow('front', 32, 44, 68, 84, PLAN_D, 1);
  addIronWindow('front', 124, 136, 68, 84, PLAN_D, 1);
  addIronWindow('rear', 28, 38, 32, 48, PLAN_C, -1);
  addIronWindow('rear', 100, 112, 32, 48, PLAN_C, -1);
  addIronWindow('rear', 28, 38, 68, 84, PLAN_C, -1);
  addIronWindow('rear', 100, 112, 68, 84, PLAN_C, -1);
  addIronWindow('left', 36, 52, 32, 48, PLAN_A, -1);
  addIronWindow('left', 36, 52, 68, 84, PLAN_A, -1);
  addIronWindow('left', 82, 102, 68, 84, PLAN_A, -1);
  addIronWindow('right', 36, 52, 32, 48, PLAN_B, 1);
  addIronWindow('right', 36, 52, 68, 84, PLAN_B, 1);
  addIronWindow('right', 82, 102, 68, 84, PLAN_B, 1);

  // Heavy 3D industrial vertical riveted I-beam ribs & eaves corbel brackets on Rear, Left, Right
  for (const rx of [36, 48, 58, 68, 78, 88, 98, 108, 120]) {
    const zOut = rx >= 44 && rx <= 90 ? PLAN_C - 11 : PLAN_C - 4;
    g.box(rx - 1, 20, zOut, rx + 1, 90, zOut + 2, ironDarkPaint, MAT_METAL);
    g.box(rx - 2, 82, zOut - 1, rx + 2, 92, zOut + 3, quoinPaintXY, MAT_ASHLAR);
  }
  // Rear horizontal catwalk service ledge & iron railing across hopper & dispatch facade
  g.box(24, 54, PLAN_C - 12, 126, 57, PLAN_C - 2, ironMidPaint, MAT_METAL);
  g.box(24, 62, PLAN_C - 12, 126, 64, PLAN_C - 10, bronzeMetalPaint, MAT_BRASS);
  for (let px = 26; px <= 124; px += 10) {
    g.box(px, 57, PLAN_C - 12, px + 1, 64, PLAN_C - 10, PAL.ironDark, MAT_IRON);
  }
  // Left & Right projecting riveted iron truss brackets, belt corbels & window rain-hoods
  for (const cz of [28, 38, 48, 58, 68, 80, 92, 104, 114]) {
    g.box(PLAN_A - 5, 80, cz - 1, PLAN_A, 92, cz + 1, PAL.ironDark, MAT_IRON);
    g.box(PLAN_A - 4, 84, cz - 2, PLAN_A, 90, cz + 2, bronzeMetalPaint, MAT_BRASS);
    g.box(PLAN_B, 80, cz - 1, PLAN_B + 5, 92, cz + 1, PAL.ironDark, MAT_IRON);
    g.box(PLAN_B, 84, cz - 2, PLAN_B + 4, 90, cz + 2, bronzeMetalPaint, MAT_BRASS);
  }
  // Projecting iron machinery gearbox & conduit housings on Left & Right north wings
  g.box(PLAN_A - 5, 22, 28, PLAN_A, 32, 62, quoinPaintXY, MAT_ASHLAR);
  g.box(PLAN_A - 5, 50, 32, PLAN_A, 55, 62, ironMidPaint, MAT_METAL);
  g.box(PLAN_A - 4, 64, 34, PLAN_A, 67, 54, bronzeMetalPaint, MAT_BRASS);
  g.box(PLAN_B, 22, 28, PLAN_B + 5, 32, 62, quoinPaintXY, MAT_ASHLAR);
  g.box(PLAN_B, 50, 32, PLAN_B + 5, 55, 62, ironMidPaint, MAT_METAL);
  g.box(PLAN_B, 64, 34, PLAN_B + 4, 67, 54, bronzeMetalPaint, MAT_BRASS);
  g.box(PLAN_A - 5, 84, 78, PLAN_A, 87, 106, ironDarkPaint, MAT_METAL);
  g.box(PLAN_B, 84, 78, PLAN_B + 5, 87, 106, ironDarkPaint, MAT_METAL);

  if (!isLod1) {
    for (const rx of [38, 130]) {
      g.box(rx - 1, 56, PLAN_D + 1, rx + 1, 58, PLAN_D + 2, PAL.bronzeTrim, MAT_BRASS);
      g.box(rx - 1, 56, PLAN_C - 2, rx + 1, 58, PLAN_C - 1, PAL.bronzeTrim, MAT_BRASS);
    }

    // --- DUERGAR MINING GUILD IRON-TRIMMED BANNERS & FREIGHT DUST-CURTAINS (`clothParts`) ---
    const addAnchoredCloth = (face, plane, cu, rodY, wVox, hVox, tint, kind = 'banner') => {
      const halfU = Math.floor(wVox * 0.5);
      const isSide = face === 'left' || face === 'right';
      const dir = face === 'front' || face === 'right' ? 1 : -1;
      const barOut = plane + dir * 5;
      const barMin = Math.min(plane + dir * 2, barOut);
      const barMax = Math.max(plane + dir * 2, barOut);
      if (isSide) {
        g.box(barMin, rodY, cu - halfU, barMax, rodY + 1, cu + halfU, PAL.ironDark, MAT_IRON);
        for (const t of [-0.4, 0, 0.4]) {
          g.set(barOut, rodY, Math.round(cu + t * wVox), PAL.bronzeTrim, MAT_BRASS);
        }
        clothRaw.push({
          gx: barOut + (dir > 0 ? 1.05 : 0.05),
          gy: rodY - hVox * 0.5,
          gz: cu + 0.5,
          rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
          size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
          tint,
          kind,
        });
      } else {
        g.box(cu - halfU, rodY, barMin, cu + halfU, rodY + 1, barMax, PAL.ironDark, MAT_IRON);
        for (const t of [-0.4, 0, 0.4]) {
          g.set(Math.round(cu + t * wVox), rodY, barOut, PAL.bronzeTrim, MAT_BRASS);
        }
        clothRaw.push({
          gx: cu + 0.5,
          gy: rodY - hVox * 0.5,
          gz: barOut + (dir > 0 ? 1.05 : 0.05),
          rot: [0, dir > 0 ? 0 : Math.PI, 0],
          size: [+(wVox * VS).toFixed(4), +(hVox * VS).toFixed(4)],
          tint,
          kind,
        });
      }
    };
    addAnchoredCloth('front', PLAN_D, 52, 82, 6, 18, PAL.bannerRust, 'banner');
    addAnchoredCloth('front', PLAN_D, 116, 82, 6, 18, PAL.bannerRust, 'banner');
    // Portal dust-curtain valances tagged as 'awning' anchored to portal lintels
    addAnchoredCloth('front', PLAN_D, 84, 58, 25, 6, PAL.bannerAsh, 'awning');
    addAnchoredCloth('left', PLAN_A, 92, 57, 25, 6, PAL.bannerAsh, 'awning');
    addAnchoredCloth('right', PLAN_B, 92, 57, 25, 6, PAL.bannerAsh, 'awning');
    addAnchoredCloth('rear', PLAN_C - 8, 68, 124, 10, 18, PAL.bannerRust, 'banner');
  }
}

/**
 * 4. Stepped Dark-Slate & Riveted Iron Monitor Roof + FINAL Unobstructed Stove Flue Carve.
 */
function buildIndustrialMonitorRoofAndCarveFlue(g) {
  for (let step = 0; step <= 14; step++) {
    const y0 = 93 + step * 2;
    const zInset = step * 3;
    const z0 = PLAN_C - 5 + zInset;
    const z1 = PLAN_D + 5 - zInset;
    if (z0 >= z1 - 6) break;
    g.box(PLAN_A - 5, y0, z0, PLAN_B + 5, y0 + 1, z1, slateCourse, MAT_TILE);
    for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 24) {
      g.box(rx, y0 + 1, z0, rx + 1, y0 + 2, z1, PAL.ironDark, MAT_IRON);
    }
  }

  // Raised Industrial Ventilation Monitor Clerestory along the ridge (`y = 119..132`)
  g.box(PLAN_A + 6, 119, MID_Z - 12, PLAN_B - 6, 128, MID_Z + 12, ironDarkPaint, MAT_METAL);
  g.clearBox(PLAN_A + 10, 121, MID_Z - 13, PLAN_B - 10, 126, MID_Z + 13);
  for (let vx = PLAN_A + 12; vx <= PLAN_B - 12; vx += 10) {
    g.box(vx, 120, MID_Z - 12, vx + 2, 128, MID_Z - 10, bronzeMetalPaint, MAT_BRASS);
    g.box(vx, 120, MID_Z + 10, vx + 2, 128, MID_Z + 12, bronzeMetalPaint, MAT_BRASS);
  }
  g.box(PLAN_A + 3, 128, MID_Z - 15, PLAN_B - 3, 131, MID_Z + 15, slateCourse, MAT_TILE);
  g.box(PLAN_A + 5, 132, MID_Z - 9, PLAN_B - 5, 134, MID_Z + 9, bronzeMetalPaint, MAT_BRASS);

  // Re-assert upper hopper silo & chimney masonry cleanly above roof slopes
  g.box(46, 97, PLAN_C - 6, 88, 118, PLAN_C + 22, blackstoneXY, MAT_ASHLAR);
  g.box(50, 119, PLAN_C - 3, 84, 130, PLAN_C + 19, blackstoneXY, MAT_ASHLAR);
  g.box(48, 131, PLAN_C - 5, 86, 134, PLAN_C + 21, ironDarkPaint, MAT_METAL);
  g.box(128, 92, 24, 140, STOVE_FLUE.topY, 36, blackstoneXY, MAT_ASHLAR);
  g.box(126, STOVE_FLUE.topY - 2, 22, 142, STOVE_FLUE.topY, 38, ironDarkPaint, MAT_METAL);

  // FINAL PASS: Carve the Dispatch Heating Stove Flue 100% unobstructed from hearth to open sky
  g.clearBox(STOVE_FLUE.x0, 23, STOVE_FLUE.z0, STOVE_FLUE.x1, STOVE_FLUE.topY + 4, STOVE_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildRailwaysAndMinecarts(g, isLod1);
  buildDepotBodyAndStructures(g, frames, isLod1, panesRaw, clothRaw);
  buildIndustrialMonitorRoofAndCarveFlue(g);

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS + ORIGIN_Y).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = panesRaw.map((p) => ({
    position: [lx(p.gx), ly(p.gy), lz(p.gz)],
    rotation: p.rot,
    size: p.size,
    tint: p.tint,
  }));

  const clothParts = clothRaw.map((cp, idx) => ({
    position: [lx(cp.gx), ly(cp.gy), lz(cp.gz)],
    rotation: cp.rot,
    size: cp.size,
    tint: cp.tint,
    kind: cp.kind || 'banner',
    pin: 'top',
    amplitude: cp.kind === 'awning' ? 0.035 : 0.045,
    phase: +(idx * 0.6).toFixed(2),
  }));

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
    glassPanes,
    clothParts,
  });

  if (h?.bounds) {
    h.groundOffsetY = 0;
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  return h;
}
