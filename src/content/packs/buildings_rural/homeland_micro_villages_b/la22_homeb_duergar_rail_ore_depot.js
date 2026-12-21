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

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, forged_metal, brass via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_duergar_rail_ore_depot';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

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
  voxelSizeMeters: VS,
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
  basaltDeep: 0x242629,
  basaltMid: 0x323438,
  basaltWall: 0x454850,
  basaltLight: 0x595c63,
  quoinStone: 0x676b75,
  floorTileA: 0x545760,
  floorTileB: 0x3e4148,
  ironDark: 0x22252b,
  ironMid: 0x343842,
  ironRivet: 0x6d7582,
  bronzeTrim: 0x855836,
  rustAccent: 0x7d4427,
  timberDark: 0x4d3826,
  timberMid: 0x73563d,
  slateRoofA: 0x363942,
  slateRoofB: 0x474b57,
  oreSilver: 0x9eb3c7,
  oreCopper: 0xd96b27,
  cokeBlack: 0x1a1b1f,
  forgeAmber: 0xff8c2e,
  windowWarm: 0xe8883a,
  bannerRust: 0x7d3a22,
  bannerAsh: 0x8f8a82,
});

const PAINT_BASALT = paint('ashlar', PAL.basaltWall);
const PAINT_SLATE = paint('tile', PAL.slateRoofA);

function blackstoneMasonry(x, y, z) {
  return PAINT_BASALT(x, y, z);
}

function slateCourse(x, y, z) {
  return PAINT_SLATE(x, y, z);
}

function oreHeapColor(x, y, z) {
  const h = (x * 7 + y * 13 + z * 11) % 7;
  if (h === 0 || h === 1) return PAL.oreSilver;
  if (h === 2) return PAL.oreCopper;
  if (h === 3) return PAL.basaltLight;
  return PAL.cokeBlack;
}

/**
 * 1. Deep Solid Obsidian-Basalt Foundation (`minY = -1.0m`) & Freight Railbed Apron.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 6, PAL.basaltDeep);
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 6, blackstoneMasonry);
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 8, PAL.quoinStone);
  // Heavy flagged stone platform deck inside & on aprons
  g.box(12, 18, 16, DIM_X - 12, 18, DIM_Z - 10, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.floorTileA : PAL.floorTileB
  );
}

/**
 * 2. Dual Narrow-Gauge Iron Tracks, Loaded Ore Minecarts & Ore/Coke Bins (100% 6-connected).
 */
function buildRailwaysAndMinecarts(g, isLod1) {
  // Two parallel narrow-gauge rail tracks running East-West (`x = 12..DIM_X - 12`)
  // Track A centered at z = 84 (rails at z = 81, 87); Track B centered at z = 100 (rails at z = 97, 103)
  const tieStep = isLod1 ? 6 : 4;
  for (let x = 14; x <= DIM_X - 14; x += tieStep) {
    g.box(x, 19, 79, x + 1, 19, 89, PAL.timberDark);
    g.box(x, 19, 95, x + 1, 19, 105, PAL.timberDark);
  }
  for (const rz of [81, 87, 97, 103]) {
    g.box(12, 20, rz, DIM_X - 12, 20, rz + 1, PAL.ironRivet, MAT_METAL);
  }

  // Short Front Loading Spur Track under South Gantry (`z = 114..132`, rails at x = 79, 89)
  for (let z = 114; z <= 130; z += tieStep) {
    g.box(77, 19, z, 91, 19, z + 1, PAL.timberDark);
  }
  g.box(79, 20, 112, 80, 20, 132, PAL.ironRivet, MAT_METAL);
  g.box(88, 20, 112, 89, 20, 132, PAL.ironRivet, MAT_METAL);

  // Helper to build a heavy riveted iron ore minecart resting solidly on rails (y = 21..33)
  function placeMinecart(cx, cz, eastWest) {
    const x0 = eastWest ? cx - 9 : cx - 6;
    const x1 = eastWest ? cx + 9 : cx + 6;
    const z0 = eastWest ? cz - 6 : cz - 9;
    const z1 = eastWest ? cz + 6 : cz + 9;
    // Four flanged iron wheels & axles touching the rails at y = 21..22
    if (eastWest) {
      for (const wx of [cx - 6, cx + 6]) {
        g.box(wx - 1, 21, cz - 4, wx + 1, 23, cz + 4, PAL.ironDark, MAT_METAL);
      }
    } else {
      for (const wz of [cz - 6, cz + 6]) {
        g.box(cx - 5, 21, wz - 1, cx + 5, 23, wz + 1, PAL.ironDark, MAT_METAL);
      }
    }
    // Riveted iron hopper tub (y = 24..31)
    g.box(x0, 24, z0, x1, 31, z1, PAL.ironMid, MAT_METAL);
    g.box(x0 - 1, 30, z0 - 1, x1 + 1, 31, z1 + 1, PAL.bronzeTrim, MAT_METAL);
    g.clear(x0 + 2, 26, z0 + 2, x1 - 2, 31, z1 - 2);
    // Mounded silver-vein & copper ore heap inside tub
    g.box(x0 + 2, 26, z0 + 2, x1 - 2, 32, z1 - 2, oreHeapColor);
    g.box(x0 + 4, 33, z0 + 3, x1 - 4, 34, z1 - 3, oreHeapColor);
  }

  // Minecart 1: inside west-central bay on Track A
  placeMinecart(58, 84, true);
  // Minecart 2: exiting east rail portal on Track B
  placeMinecart(130, 100, true);
  // Minecart 3: parked under south gantry hoist on front spur
  placeMinecart(84, 122, false);

  // Exterior West & East Apron Coke & Ingot Storage Bins (grounded on y = 19)
  g.box(12, 19, 34, 20, 28, 62, paint('timber', PAL.timberDark));
  g.box(13, 20, 36, 19, 30, 60, oreHeapColor);
  g.box(148, 19, 36, 156, 28, 62, paint('timber', PAL.timberDark));
  g.box(149, 20, 38, 155, 29, 60, paint('metal', PAL.bronzeTrim), MAT_METAL);
}

/**
 * 3. Heavy Blackstone Main Walls, Rail Portals, Gantry Crane, Hopper Silo,
 *    Walkable Dispatch Office, Interior Stair & Unobstructed Heating Stove Chimney.
 */
function buildDepotBodyAndStructures(g, frames, isLod1, panesRaw, clothRaw) {
  // Main thick basalt walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, blackstoneMasonry);
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, blackstoneMasonry);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, blackstoneMasonry);
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, blackstoneMasonry);

  // Heavy iron-riveted stone stringcourses & belt courses (`y = 58..61` & `y = 89..93`)
  g.box(PLAN_A - 2, 58, PLAN_C - 2, PLAN_B + 2, 61, PLAN_D + 2, PAL.quoinStone);
  g.box(PLAN_A - 3, 59, PLAN_C - 3, PLAN_B + 3, 60, PLAN_D + 3, PAL.ironDark, MAT_METAL);
  g.box(PLAN_A - 2, 89, PLAN_C - 2, PLAN_B + 2, 93, PLAN_D + 2, PAL.quoinStone);
  g.box(PLAN_A - 3, 91, PLAN_C - 3, PLAN_B + 3, 92, PLAN_D + 3, PAL.bronzeTrim, MAT_METAL);

  // Hollow out interior depot hall
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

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
  g.clear(PLAN_A - 3, 19, 77, PLAN_A + 5, 54, 107);
  g.clear(PLAN_B - 5, 19, 77, PLAN_B + 3, 54, 107);
  // Heavy riveted iron portal lintels & chamfered basalt arches on Left & Right faces
  archRing(frames.left, { center: 92, spring: 40, radius: 15, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  archRing(frames.right, { center: 92, spring: 40, radius: 15, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  g.box(PLAN_A - 4, 54, 74, PLAN_A + 4, 58, 110, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B - 4, 54, 74, PLAN_B + 4, 58, 110, PAL.ironDark, MAT_METAL);

  // --- SOUTH FRONT FREIGHT BAY & PROJECTING RIVETED IRON-TRUSS GANTRY CRANE ---
  g.clear(68, 19, PLAN_D - 4, 100, 56, PLAN_D + 3);
  archRing(frames.front, { center: MID_X, spring: 42, radius: 16, thickness: 4, depth: 4, stone: PAL.quoinStone, joint: PAL.basaltDeep, key: PAL.bronzeTrim });
  // Twin heavy masonry-and-iron gantry legs projecting onto south apron (`z = PLAN_D..PLAN_D + 14`)
  for (const gx of [60, 104]) {
    g.box(gx, 18, PLAN_D, gx + 5, 34, PLAN_D + 14, blackstoneMasonry);
    g.box(gx + 1, 35, PLAN_D + 1, gx + 4, 86, PLAN_D + 13, PAL.ironDark, MAT_METAL);
    // Horizontal cross-braces locking gantry legs to front wall (100% 6-connected)
    for (const by of [44, 62, 78]) {
      g.box(gx, by, PLAN_D - 1, gx + 5, by + 2, PLAN_D + 14, PAL.ironMid, MAT_METAL);
    }
  }
  // Overhead riveted gantry bridge beam (`x = 58..110, y = 80..88, z = PLAN_D + 2..PLAN_D + 13`)
  g.box(58, 80, PLAN_D + 2, 110, 88, PLAN_D + 13, PAL.ironDark, MAT_METAL);
  g.box(60, 82, PLAN_D + 1, 108, 86, PLAN_D + 14, PAL.bronzeTrim, MAT_METAL);
  // Central hoist trolley & vertical iron chain descending cleanly to the parked front minecart!
  g.box(79, 74, PLAN_D + 4, 89, 81, PLAN_D + 11, PAL.ironMid, MAT_METAL);
  g.box(83, 33, PLAN_D + 7, 85, 75, PLAN_D + 8, PAL.ironRivet, MAT_METAL);
  g.box(81, 34, PLAN_D + 6, 87, 37, PLAN_D + 9, PAL.bronzeTrim, MAT_METAL); // lifting hook yoke

  // Forge-amber industrial wall lanterns flanking South bay & Rail Portals
  for (const [lx, ly, lz] of [
    [62, 48, PLAN_D + 15],
    [106, 48, PLAN_D + 15],
    [PLAN_A - 4, 48, 74],
    [PLAN_A - 4, 48, 110],
    [PLAN_B + 4, 48, 74],
    [PLAN_B + 4, 48, 110],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 3, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.forgeAmber, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --- TOWERING REAR-WEST BLACKSTONE ORE-SORTING HOPPER SILO (`x = 44..90, z = PLAN_C - 8..PLAN_C + 26, y = 18..134`) ---
  g.box(44, 18, PLAN_C - 8, 90, 96, PLAN_C + 24, blackstoneMasonry);
  // Stepped upper hopper funnel & iron reinforcement hoops (`y = 97..134`)
  g.box(46, 97, PLAN_C - 6, 88, 118, PLAN_C + 22, blackstoneMasonry);
  g.box(50, 119, PLAN_C - 3, 84, 130, PLAN_C + 19, PAL.basaltWall);
  g.box(48, 131, PLAN_C - 5, 86, 134, PLAN_C + 21, PAL.ironDark, MAT_METAL);
  for (const hy of [44, 72, 102, 116, 126]) {
    g.box(43, hy, PLAN_C - 9, 91, hy + 2, PLAN_C + 25, PAL.ironDark, MAT_METAL);
  }
  // Rear discharge chute spout & raw ore catch-bin on north apron
  g.box(58, 34, PLAN_C - 14, 76, 54, PLAN_C - 7, PAL.ironMid, MAT_METAL);
  g.box(54, 19, PLAN_C - 16, 80, 27, PLAN_C - 8, PAL.basaltDeep);
  g.box(56, 20, PLAN_C - 15, 78, 32, PLAN_C - 9, oreHeapColor);
  // Interior chute spout feeding directly toward Track A loading bay
  g.box(60, 42, PLAN_C + 24, 74, 58, PLAN_C + 36, PAL.ironMid, MAT_METAL);

  // --- EAST-REAR DISPATCH OFFICE PARTITION, INDUSTRIAL STOVE & TRUE CHIMNEY ---
  // Partition wall separating dispatch office (`x = 96..144, z = 26..64`) from rail bay
  g.box(96, 19, 26, 99, LOFT_Y, 64, blackstoneMasonry);
  g.box(96, 19, 62, 144, LOFT_Y, 65, blackstoneMasonry);
  // Walkable doorway between rail loading bay and dispatch office
  g.clear(108, 19, 61, 122, 50, 66);
  // Dispatch desk & ore ledger counter
  g.box(106, 19, 44, 122, 28, 52, paint('timber', PAL.timberMid));
  g.box(105, 29, 43, 123, 30, 53, paint('metal', PAL.bronzeTrim), MAT_METAL);

  // Cast-iron heating stove & heavy iron-banded basalt chimney (`x = 128..140, z = 24..36, y = 18..142`)
  g.box(128, 18, 18, 140, STOVE_FLUE.topY, 36, blackstoneMasonry);
  for (const cy of [34, 54, 74, 98, 122, 138]) {
    g.box(126, cy, 17, 142, cy + 2, 37, PAL.ironDark, MAT_METAL);
  }
  // Open stove firebox hearth facing south into dispatch office (`y = 20..30`)
  g.clear(131, 20, 29, 137, 30, 38);
  g.box(132, 20, 29, 136, 22, 33, PAL.forgeAmber, MAT_LAMP); // glowing coal bed

  // --- INTERIOR CATWALK DECK (`LOFT_Y = 66`) & SOLID STEPPED IRON-STONE STAIR ---
  g.box(24, LOFT_Y, 26, 144, LOFT_Y + 2, 66, PAL.timberDark);
  g.box(24, LOFT_Y + 3, 64, 144, LOFT_Y + 12, 66, PAL.ironMid, MAT_METAL); // safety balustrade
  g.clear(26, LOFT_Y + 4, 64, 142, LOFT_Y + 10, 66); // open rail slats
  for (let rx = 30; rx <= 138; rx += 12) {
    g.box(rx, LOFT_Y + 3, 64, rx + 2, LOFT_Y + 12, 66, PAL.ironDark, MAT_METAL);
  }
  // Solid stepped staircase along west interior wall (`x = 25..37`, climbing north from z=66 to z=34)
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 66 - step * 2;
    g.box(25, 19, sz - 1, 37, sy + 2, sz + 1, PAL.basaltMid);
    g.box(25, sy + 2, sz - 1, 37, sy + 2, sz + 1, PAL.ironRivet, MAT_METAL);
  }
  g.clear(25, LOFT_Y, 28, 38, LOFT_Y + 20, 42); // clear stair landing headroom

  // --- RECESSED INDUSTRIAL IRON-GRATED WINDOWS (`glassPanes`) ON ALL 4 FACES ---
  const addIronWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.ironDark, MAT_METAL);
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      // Central iron mullion cross
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.ironDark, MAT_METAL);
      g.box(u0, ym, wallPos, u1, ym, wallPos, PAL.ironDark, MAT_METAL);
      const pz = toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5));
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: pz,
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowWarm,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.ironDark, MAT_METAL);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.ironDark, MAT_METAL);
      g.box(wallPos, ym, u0, wallPos, ym, u1, PAL.ironDark, MAT_METAL);
      const px = toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5));
      panesRaw.push({
        cx: px,
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowWarm,
      });
    }
  };

  // Front windows (lower flank bays & upper monitor bays)
  addIronWindow('front', 32, 44, 30, 48, PLAN_D, 1);
  addIronWindow('front', 124, 136, 30, 48, PLAN_D, 1);
  addIronWindow('front', 32, 44, 68, 84, PLAN_D, 1);
  addIronWindow('front', 124, 136, 68, 84, PLAN_D, 1);
  // Rear windows (dispatch office & west flank)
  addIronWindow('rear', 28, 38, 32, 48, PLAN_C, -1);
  addIronWindow('rear', 100, 112, 32, 48, PLAN_C, -1);
  addIronWindow('rear', 28, 38, 68, 84, PLAN_C, -1);
  addIronWindow('rear', 100, 112, 68, 84, PLAN_C, -1);
  // Left & Right windows (north wing & upper gallery above rail portals)
  addIronWindow('left', 36, 52, 32, 48, PLAN_A, -1);
  addIronWindow('left', 36, 52, 68, 84, PLAN_A, -1);
  addIronWindow('left', 82, 102, 68, 84, PLAN_A, -1);
  addIronWindow('right', 36, 52, 32, 48, PLAN_B, 1);
  addIronWindow('right', 36, 52, 68, 84, PLAN_B, 1);
  addIronWindow('right', 82, 102, 68, 84, PLAN_B, 1);

  // --- DUERGAR MINING GUILD IRON-TRIMMED BANNERS & FREIGHT DUST-CURTAINS (`clothParts`) ---
  const addBanner = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      cx: toX(gx),
      cy: toY(gy),
      cz: toZ(gz),
      w: +(wVox * VS).toFixed(4),
      h: +(hVox * VS).toFixed(4),
      rotY,
      colorHex,
    });
  };
  addBanner(54, 70, PLAN_D + 3, 8, 22, 0, PAL.bannerRust);
  addBanner(114, 70, PLAN_D + 3, 8, 22, 0, PAL.bannerRust);
  addBanner(84, 56, PLAN_D + 2, 26, 8, 0, PAL.bannerAsh); // south freight bay dust-curtain valence
  addBanner(PLAN_A - 3, 55, 92, 24, 7, -Math.PI * 0.5, PAL.bannerAsh); // west rail portal curtain
  addBanner(PLAN_B + 3, 55, 92, 24, 7, Math.PI * 0.5, PAL.bannerAsh); // east rail portal curtain
  addBanner(68, 114, PLAN_C - 9, 12, 20, Math.PI, PAL.bannerRust); // north hopper silo banner

  // Heavy 3D industrial vertical riveted I-beam ribs & eaves corbel brackets on Rear, Left, Right
  for (const rx of [36, 48, 58, 68, 78, 88, 98, 108, 120]) {
    const zOut = rx >= 44 && rx <= 90 ? PLAN_C - 11 : PLAN_C - 4;
    g.box(rx - 1, 20, zOut, rx + 1, 90, zOut + 2, PAL.ironDark, MAT_METAL);
    g.box(rx - 2, 82, zOut - 1, rx + 2, 92, zOut + 3, PAL.quoinStone);
  }
  // Rear horizontal catwalk service ledge & iron railing across hopper & dispatch facade
  g.box(24, 54, PLAN_C - 12, 126, 57, PLAN_C - 2, PAL.ironMid, MAT_METAL);
  g.box(24, 62, PLAN_C - 12, 126, 64, PLAN_C - 10, PAL.bronzeTrim, MAT_METAL);
  for (let px = 26; px <= 124; px += 10) {
    g.box(px, 57, PLAN_C - 12, px + 1, 64, PLAN_C - 10, PAL.ironDark, MAT_METAL);
  }
  // Left & Right projecting riveted iron truss brackets, belt corbels & window rain-hoods
  for (const cz of [28, 38, 48, 58, 68, 80, 92, 104, 114]) {
    g.box(PLAN_A - 5, 80, cz - 1, PLAN_A, 92, cz + 1, PAL.ironDark, MAT_METAL);
    g.box(PLAN_A - 4, 84, cz - 2, PLAN_A, 90, cz + 2, PAL.bronzeTrim, MAT_METAL);
    g.box(PLAN_B, 80, cz - 1, PLAN_B + 5, 92, cz + 1, PAL.ironDark, MAT_METAL);
    g.box(PLAN_B, 84, cz - 2, PLAN_B + 4, 90, cz + 2, PAL.bronzeTrim, MAT_METAL);
  }
  // Projecting iron machinery gearbox & conduit housings on Left & Right north wings
  g.box(PLAN_A - 5, 22, 28, PLAN_A, 32, 62, PAL.quoinStone);
  g.box(PLAN_A - 5, 50, 32, PLAN_A, 55, 62, PAL.ironMid, MAT_METAL);
  g.box(PLAN_A - 4, 64, 34, PLAN_A, 67, 54, PAL.bronzeTrim, MAT_METAL);
  g.box(PLAN_B, 22, 28, PLAN_B + 5, 32, 62, PAL.quoinStone);
  g.box(PLAN_B, 50, 32, PLAN_B + 5, 55, 62, PAL.ironMid, MAT_METAL);
  g.box(PLAN_B, 64, 34, PLAN_B + 4, 67, 54, PAL.bronzeTrim, MAT_METAL);
  // Window rain-hood eyebrows above upper Left & Right windows
  g.box(PLAN_A - 5, 84, 78, PLAN_A, 87, 106, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B, 84, 78, PLAN_B + 5, 87, 106, PAL.ironDark, MAT_METAL);

  if (!isLod1) {
    // Exterior forged-iron wall tie-plates & rivets on all four faces for tactile detail
    for (const rx of [38, 130]) {
      g.box(rx - 1, 56, PLAN_D + 1, rx + 1, 58, PLAN_D + 2, PAL.bronzeTrim, MAT_METAL);
      g.box(rx - 1, 56, PLAN_C - 2, rx + 1, 58, PLAN_C - 1, PAL.bronzeTrim, MAT_METAL);
    }
  }
}

/**
 * 4. Stepped Dark-Slate & Riveted Iron Monitor Roof + FINAL Unobstructed Stove Flue Carve.
 */
function buildIndustrialMonitorRoofAndCarveFlue(g) {
  // Stepped dark-slate pitched roof with heavy overhanging eaves (`y = 93..122`)
  for (let step = 0; step <= 14; step++) {
    const y0 = 93 + step * 2;
    const zInset = step * 3;
    const z0 = PLAN_C - 5 + zInset;
    const z1 = PLAN_D + 5 - zInset;
    if (z0 >= z1 - 6) break;
    g.box(PLAN_A - 5, y0, z0, PLAN_B + 5, y0 + 1, z1, slateCourse);
    // Riveted bronze-iron roof rib seams every 24 voxels along X
    for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 24) {
      g.box(rx, y0 + 1, z0, rx + 1, y0 + 2, z1, PAL.ironDark, MAT_METAL);
    }
  }

  // Raised Industrial Ventilation Monitor Clerestory along the ridge (`y = 119..132`)
  g.box(PLAN_A + 6, 119, MID_Z - 12, PLAN_B - 6, 128, MID_Z + 12, PAL.ironDark, MAT_METAL);
  g.clear(PLAN_A + 10, 121, MID_Z - 13, PLAN_B - 10, 126, MID_Z + 13);
  for (let vx = PLAN_A + 12; vx <= PLAN_B - 12; vx += 10) {
    g.box(vx, 120, MID_Z - 12, vx + 2, 128, MID_Z - 10, PAL.bronzeTrim, MAT_METAL);
    g.box(vx, 120, MID_Z + 10, vx + 2, 128, MID_Z + 12, PAL.bronzeTrim, MAT_METAL);
  }
  // Monitor ridge cap
  g.box(PLAN_A + 3, 128, MID_Z - 15, PLAN_B - 3, 131, MID_Z + 15, slateCourse);
  g.box(PLAN_A + 5, 132, MID_Z - 9, PLAN_B - 5, 134, MID_Z + 9, PAL.bronzeTrim, MAT_METAL);

  // Re-assert upper hopper silo & chimney masonry cleanly above roof slopes
  g.box(46, 97, PLAN_C - 6, 88, 118, PLAN_C + 22, blackstoneMasonry);
  g.box(50, 119, PLAN_C - 3, 84, 130, PLAN_C + 19, PAL.basaltWall);
  g.box(48, 131, PLAN_C - 5, 86, 134, PLAN_C + 21, PAL.ironDark, MAT_METAL);
  g.box(128, 92, 24, 140, STOVE_FLUE.topY, 36, blackstoneMasonry);
  g.box(126, STOVE_FLUE.topY - 2, 22, 142, STOVE_FLUE.topY, 38, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the Dispatch Heating Stove Flue 100% unobstructed from hearth to open sky!
  g.clear(STOVE_FLUE.x0, 23, STOVE_FLUE.z0, STOVE_FLUE.x1, STOVE_FLUE.topY + 4, STOVE_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildRailwaysAndMinecarts(g, isLod1);
  buildDepotBodyAndStructures(g, frames, isLod1, panesRaw, clothRaw);
  buildIndustrialMonitorRoofAndCarveFlue(g);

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

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0041,"y":0.125,"z":0.1453},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0041,"y":0.125,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0041,"y":0.125,"z":0.1453},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0041,"y":0.125,"z":1.1128},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0.125,"z":0.3628},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0.125,"z":1.1128},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0041,"y":0.125,"z":-0.0256},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0.125,"z":-0.7256},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0.125,"z":-0.0256},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0041,0.125,-0.6047],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0041,0.125,0.3628]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0041,0.125,-0.7256],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3626,9.7375,8.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0349,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7442,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0349,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.7442,"z":0,"hx":1.8896,"hz":3.0638,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.9296,"z":0,"hx":1.7042,"hz":3.0638,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-1.7442,"z":0,"hx":1.8896,"hz":3.0638,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.9296,"z":0,"hx":1.7042,"hz":3.0638,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.7994,0.25,0],[1.0775,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-0.7994,3.25,0],[1.0775,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.7442,0.25,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.9296,0.25,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-1.7442,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.9296,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.0349,"z":0,"hx":1.5989,"hz":3.0638,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.6389,"z":0,"hx":1.995,"hz":3.0638,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.0349,"z":0,"hx":1.5989,"hz":3.0638,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.6389,"z":0,"hx":1.995,"hz":3.0638,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.2354,0.25,0],[0.6414,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.2354,3.25,0],[0.6414,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.0349,0.25,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.6389,0.25,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.0349,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.6389,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
