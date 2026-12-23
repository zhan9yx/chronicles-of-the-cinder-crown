/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_riverbank_amphibious_depot.js
 * Phase 4 Part A Mastercraft Architecture Module:
 * `c9_blp_riverbank_amphibious_depot` (Riverbank Amphibious Freight Depot / 河岸水陆转运仓)
 *
 * Emerald Bough Riverine Barge-to-Wagon Logistics Depot:
 *  1. Deep Underwater Stone Foundation & Cutwater Piers (`minY = -1.0m`): solid basalt-and-
 *     granite riverbed apron with twin battered upstream/downstream cutwater piers, oak fender
 *     strakes, and iron mooring rings descending continuously to `gy = 0`.
 *  2. Dry-Masonry River Barge Slip Basin + `waterLayout` v2 (`pools`): cleanly carved recessed
 *     stone slipway cavity along the west waterside dock with procedural water pool hookup.
 *  3. Dual-Mode Amphibious Architecture: cantilevered 2F heavy-timber cargo crane boom with
 *     iron pulley sheave and hanging hook over the barge berth; landward cobblestone wagon
 *     loading dock with heavy timber rain canopy; wide unobstructed waterside and landward
 *     arched freight portals aligned for through-haul cargo transfer.
 *  4. Walkable 2-Story Freight Hall & Ledger Loft: 1F through-freight transit hall with solid
 *     24-step even-aligned (`rise=2, run=3, width=18`) interior oak staircase along the north
 *     wall ascending from 1F (`y=20`) to 2F (`y=68`) with full headroom clearance (`>= 44v`)
 *     in both LOD0 and LOD1, connecting `freight_transit_hall`, `upper_dry_goods_loft`, and
 *     `ledger_accounting_office`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_riverbank_amphibious_depot';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid submerged stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 148;

const PLAN_A = 48; // Waterside west facade overlooking the dry barge slip
const PLAN_B = 152; // East facade facing crate staging porch
const PLAN_C = 28; // North rear facade
const PLAN_D = 114; // South landward facade facing cobblestone wagon dock
const MID_X = 100;
const MID_Z = 71;

const FLOOR_1_Y = 20; // +0.25m main freight hall deck (top surface y = 20)
const FLOOR_2_Y = 68; // +3.25m 2F ledger office & dry-goods loft (slab y = 67..68, top surface y = 68)
const PLATE = 114; // +6.125m eaves plate

// Occupied bounding box spans x = [6..180] -> center 93.5, z = [18..140] -> center 79.5
const OCC_CX = (6 + 180 + 1) * 0.5;
const OCC_CZ = (18 + 140 + 1) * 0.5;
const toX = (gx) => +((gx + 0.5 - OCC_CX) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz + 0.5 - OCC_CZ) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4); // 3.0m
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4); // 2.875m

/**
 * Exact 3D dry-masonry river barge slip cavity & berth coordinates (world meters).
 */
const BARGE_SLIP_BASIN = Object.freeze({
  id: 'west_river_barge_slip',
  kind: 'river_barge_dock_channel',
  floorY: toY(4),
  rimY: toY(20),
  waterLevelY: toY(14),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(8), y: toY(4), z: toZ(36) }),
    max: Object.freeze({ x: toX(43), y: toY(20), z: toZ(110) }),
  }),
  berthCenter: Object.freeze({ x: toX(26), y: toY(14), z: toZ(MID_Z) }),
  craneDropPoint: Object.freeze({ x: toX(28), y: toY(16), z: toZ(MID_Z) }),
  mooringBollards: Object.freeze([
    Object.freeze({ id: 'north_quay_bollard', x: toX(43), y: toY(23), z: toZ(42) }),
    Object.freeze({ id: 'south_quay_bollard', x: toX(43), y: toY(23), z: toZ(102) }),
    Object.freeze({ id: 'north_pier_bollard', x: toX(18), y: toY(23), z: toZ(30) }),
    Object.freeze({ id: 'south_pier_bollard', x: toX(18), y: toY(23), z: toZ(116) }),
  ]),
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
  name: '河岸水陆转运仓',
  nameEn: 'Riverbank Amphibious Freight Depot',
  polityId: 'concord_emerald_bough',
  paletteKey: 'whitebirch_timber',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 42 / 16,
  waterBasin: BARGE_SLIP_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'landward_wagon_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'waterside_barge_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'freight_transit_hall',
      name: '一层水陆贯通货运大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: FLOOR1_M, z: toZ(32) }),
        max: Object.freeze({ x: toX(148), y: FLOOR2_M, z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'upper_dry_goods_loft',
      name: '二层干货仓储吊装间',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(52), y: FLOOR2_M, z: toZ(32) }),
        max: Object.freeze({ x: toX(104), y: toY(PLATE), z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'ledger_accounting_office',
      name: '二层水陆账房与货单室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(106), y: FLOOR2_M, z: toZ(50) }),
        max: Object.freeze({ x: toX(148), y: toY(PLATE), z: toZ(110) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'north_wall_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(136), y: FLOOR1_M, z: toZ(40) }),
      end: Object.freeze({ x: toX(65), y: FLOOR2_M, z: toZ(40) }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'cargo_weighing_scale', role: 'workbench', x: toX(62), y: FLOOR1_M, z: toZ(98) }),
    Object.freeze({ id: 'crate_staging_stack', role: 'storage', x: toX(136), y: FLOOR1_M, z: toZ(92) }),
    Object.freeze({ id: 'clerk_ledger_desk', role: 'desk', x: toX(131), y: FLOOR2_M, z: toZ(85) }),
  ]),
});

// Pure-data dry barge-slip fluid container sidecar (zero static blue water voxels)
export const fluidContainer = Object.freeze({
  id: 'west_river_barge_slip_shell',
  kind: 'dry_river_barge_slip_basin',
  staticWaterVoxels: 0,
  bounds: BARGE_SLIP_BASIN.bounds,
  floorY: BARGE_SLIP_BASIN.floorY,
  rimY: BARGE_SLIP_BASIN.rimY,
  designWaterLevelY: BARGE_SLIP_BASIN.waterLevelY,
});

// Per-voxel 1-cell (0.0625m) surface craft shaders aligned to docs/architecture_research/semantic_material_table.json
const PAL = Object.freeze({
  riverBedA: paint('ashlar', 0x3a434a), // semantic: stone
  riverBedB: paint('ashlar', 0x4c5861), // semantic: stone
  tideMossA: paint('ashlar', 0x2f5a44), // semantic: moss
  tideMossB: paint('ashlar', 0x417358), // semantic: moss
  quayDark: paint('ashlar', 0x5c6369), // semantic: stone
  quayMid: paint('ashlar', 0x767d82), // semantic: stone
  quayLight: paint('ashlar', 0x959ca1), // semantic: stone
  ashlarA: paint('ashlar', 0xc8c4b8), // semantic: stone
  ashlarB: paint('ashlar', 0xb7b2a4), // semantic: stone
  birchPlasterA: paint('plaster', 0xe6dfd0), // semantic: plaster
  birchPlasterB: paint('plaster', 0xd6cebe), // semantic: plaster
  timberDark: paint('timber', 0x4a3220), // semantic: timber
  timberMid: paint('timber', 0x6e4a2f), // semantic: timber
  timberLight: paint('timber', 0x8f6542), // semantic: timber
  plankDeck: paint('timber', 0x9c724c), // semantic: timber
  roofSlateA: paint('tile', 0x365269), // semantic: tile
  roofSlateB: paint('tile', 0x2b4357), // semantic: tile
  roofRidge: paint('tile', 0x516e85), // semantic: tile
  shutterEmerald: paint('timber', 0x355c4d), // semantic: timber
  ironDark: paint('metal', 0x323842), // semantic: forged_metal
  ironMid: paint('metal', 0x49515e), // semantic: forged_metal
  brassMid: paint('metal', 0xb88b3a), // semantic: brass
  brassBright: paint('metal', 0xd9ad4e), // semantic: brass
  crateWood: paint('timber', 0xb08452), // semantic: timber
  ropeHemp: paint('thatch', 0xc9b07d), // semantic: fabric
  lampGlow: 0xffebb8, // semantic: emissive_rune
});
const SURF = PAL;

function quayStone(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.quayDark(x, y, z);
  if (h === 1) return PAL.quayMid(x, y, z);
  return PAL.quayLight(x, y, z);
}

function ashlarWall(x, y, z) {
  return Math.floor(y / 6) % 2 === 0 ? PAL.ashlarA(x, y, z) : PAL.ashlarB(x, y, z);
}

function slateRoof(x, y, z) {
  return ((y >> 1) & 1) === 0 ? PAL.roofSlateA(x, y, z) : PAL.roofSlateB(x, y, z);
}

/**
 * 1. Deep Underwater Foundation (`minY = -1.0m`), Dry-Masonry River Barge Slip,
 *    Twin Cutwater Stone Piers, and Landward Cobblestone Wagon Apron.
 */
function buildRiverQuayAndFoundation(g) {
  // Deep underwater riverbed slab across full footprint (`y = 0..4`)
  g.box(6, 0, 18, 180, 4, 140, SURF.riverBedA);

  // Main warehouse & landward cobblestone wagon apron solid foundation (`x = 44..180, y = 5..19`)
  g.box(44, 5, 22, 180, 13, 140, SURF.riverBedB);
  g.box(44, 14, 22, 180, 15, 140, SURF.tideMossA);
  g.box(44, 16, 22, 180, 18, 140, quayStone);
  g.box(44, 19, 22, 180, 19, 140, SURF.quayLight);

  // Main 1F warehouse flagstone deck (`y = 20`) and East staging porch timber deck (`y = 20`)
  g.box(PLAN_A, 20, PLAN_C, PLAN_B, 20, PLAN_D, PAL.ashlarB);
  g.box(152, 20, 44, 176, 20, 98, SURF.plankDeck);

  // West Dry-Masonry Barge Slip Cavity (`x = 8..43, z = 36..110`)
  g.clearBox(8, 5, 36, 43, 24, 110);
  for (let gx = 10; gx <= 42; gx += 4) {
    for (let gz = 38; gz <= 108; gz += 4) {
      if (((gx + gz) & 4) === 0) g.set(gx, 4, gz, PAL.riverBedB(gx, 4, gz));
    }
  }

  // Twin Battered Granite Cutwater Stone Piers framing the barge slip (North z = 22..36, South z = 110..124)
  for (const [pz0, pz1] of [[22, 36], [110, 124]]) {
    g.box(10, 5, pz0, 44, 13, pz1, PAL.riverBedB);
    g.box(10, 14, pz0, 44, 15, pz1, PAL.tideMossA);
    g.box(10, 16, pz0, 44, 19, pz1, quayStone);
    g.box(10, 20, pz0, 44, 20, pz1, PAL.quayLight);
    for (let dx = 0; dx < 4; dx++) {
      g.box(10 - dx, 5, pz0 + dx * 2, 10 - dx, 19, pz1 - dx * 2, quayStone);
    }
    const fz = pz0 === 22 ? pz1 + 1 : pz0 - 1;
    g.box(12, 10, fz, 43, 18, fz, PAL.timberDark);
    g.box(17, 21, pz0 + 6, 19, 24, pz0 + 8, PAL.timberDark);
    g.box(17, 25, pz0 + 6, 19, 25, pz0 + 8, PAL.brassMid, MAT_METAL);
  }

  // Waterside Quay Timber Fender Wall & Unloading Apron (`x = 39..48, z = 36..110`)
  g.box(44, 5, 36, 48, 19, 110, quayStone);
  g.box(43, 10, 38, 43, 18, 108, SURF.timberDark);
  g.box(39, 20, 36, 48, 20, 110, SURF.plankDeck);
  for (let gz = 40; gz <= 106; gz += 12) {
    g.box(40, 16, gz, 44, 19, gz + 2, PAL.timberMid);
  }
  for (const bz of [42, 102]) {
    g.box(42, 21, bz - 1, 44, 24, bz + 1, PAL.timberDark);
    g.box(42, 25, bz - 1, 44, 25, bz + 1, PAL.brassBright, MAT_METAL);
  }

  // Landward Cobblestone Wagon Apron & Wheel-Guard Curbs (`z = 115..138`)
  g.box(50, 20, 115, 150, 20, 138, SURF.quayMid);
  for (let gx = 54; gx <= 146; gx += 6) {
    g.box(gx, 20, 118, gx + 3, 20, 135, PAL.quayLight);
  }
  for (const bx of [76, 122]) {
    g.box(bx, 21, 116, bx + 2, 26, 118, PAL.quayDark);
    g.box(bx, 27, 116, bx + 2, 27, 118, PAL.ironMid, MAT_METAL);
  }
}

/**
 * 2. Two-Story Stone & Half-Timbered Warehouse Shell, Walkable Freight Hall,
 *    2F Ledger Office & Dry-Goods Loft, Even-Aligned Solid Oak Staircase, and Four-Sided Relief.
 */
function buildWarehouseAndInterior(g, frames, isLod1, panesRaw, clothRaw) {
  const wallT = 4;

  // Ground Story: Ashlar Stone Warehouse Shell (`y = 21..66`)
  g.box(PLAN_A, 21, PLAN_C, PLAN_B, FLOOR_2_Y - 2, PLAN_D, ashlarWall);
  g.clearBox(PLAN_A + wallT, 21, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y - 2, PLAN_D - wallT);

  // Heavy Oak Bressummer Belt Beam & Stone Stringcourse at 2F Jetty (`y = 66..70`)
  g.box(PLAN_A - 2, 66, PLAN_C - 2, PLAN_B + 2, 67, PLAN_D + 2, PAL.quayLight);
  g.box(PLAN_A - 2, 68, PLAN_C - 2, PLAN_B + 2, 70, PLAN_D + 2, PAL.timberDark);

  // Upper Story (`y = 71..PLATE`): Jettied (+1v) Whitebirch Plaster & Oak Half-Timber Shell
  g.box(PLAN_A - 1, 71, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.birchPlasterA);
  // Carve entire 2F interior cavity (`y = 69..PLATE`) so bressummer belt never intrudes indoors
  g.clearBox(PLAN_A + wallT, FLOOR_2_Y + 1, PLAN_C + wallT, PLAN_B - wallT, PLATE, PLAN_D - wallT);

  // Solid 2F Oak Plank Floor (`y = 67..68`, walkable top surface at y = FLOOR_2_Y = 68)
  g.box(PLAN_A + wallT, FLOOR_2_Y - 1, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y, PLAN_D - wallT, PAL.plankDeck);

  // Open stairwell cutout in 2F floor along north wall (`x = 65..144, z = 32..49`)
  g.clearBox(65, FLOOR_2_Y - 1, 32, 144, PLATE - 2, 49);

  // 2F Interior Partition between Dry-Goods Loft (west) & Ledger Office (east) (`z = 50..110`)
  g.box(104, FLOOR_2_Y + 1, 50, 106, PLATE - 2, PLAN_D - wallT, PAL.birchPlasterB);
  // Wide unobstructed doorway between 2F rooms (`z = 64..90`, height 38v)
  g.clearBox(103, FLOOR_2_Y + 1, 64, 107, FLOOR_2_Y + 38, 90);

  // Continuous Even-Aligned Solid Interior Oak Staircase along North Wall
  // 24 treads: rise = 2, run = 3, clear width = 18 (`z = 32..49`), ascending East->West from x=136 (y=22) to x=65 (y=68)
  for (let s = 0; s < 24; s++) {
    const sx1 = 136 - s * 3;
    const sx0 = sx1 - 2;
    const sy = FLOOR_1_Y + 2 + s * 2;
    g.box(sx0, FLOOR_1_Y + 1, 32, sx1, sy - 1, 49, PAL.timberMid);
    g.box(sx0, sy, 32, sx1, sy, 49, PAL.plankDeck);
    if (!isLod1) {
      g.box(sx1, sy, 33, sx1, sy, 48, PAL.brassMid, MAT_METAL);
    }
    // Full unobstructed vertical headroom above every tread
    g.clearBox(sx0, sy + 1, 32, sx1, PLATE - 2, 49);
  }
  // Clear 1F bottom approach (`x = 137..147`) and 2F top landing (`x = 52..64`) thoroughly
  g.clearBox(137, FLOOR_1_Y + 1, 32, 147, FLOOR_2_Y - 2, 56);
  g.clearBox(52, FLOOR_2_Y + 1, 32, 64, PLATE - 2, 60);

  // 2F Stairwell Guardrails strictly OUTSIDE tread width (`z = 50` and `x = 145`)
  g.box(65, FLOOR_2_Y + 1, 50, 145, FLOOR_2_Y + 2, 50, PAL.timberDark);
  g.box(65, FLOOR_2_Y + 11, 50, 145, FLOOR_2_Y + 12, 50, PAL.timberDark);
  for (let px = 65; px <= 145; px += 10) {
    g.box(px, FLOOR_2_Y + 1, 50, px + 1, FLOOR_2_Y + 12, 50, PAL.timberDark);
  }
  g.box(145, FLOOR_2_Y + 1, 32, 145, FLOOR_2_Y + 2, 50, PAL.timberDark);
  g.box(145, FLOOR_2_Y + 11, 32, 145, FLOOR_2_Y + 12, 50, PAL.timberDark);
  for (let pz = 32; pz <= 50; pz += 9) {
    g.box(145, FLOOR_2_Y + 1, pz, 145, FLOOR_2_Y + 12, pz + 1, PAL.timberDark);
  }

  // 1F Freight Hall Furnishings: Cargo Weighing Scale (SW corner) & Stacked Freight Crates (SE corner)
  g.box(56, 21, 92, 68, 24, 104, PAL.timberDark);
  g.box(61, 25, 92, 63, 42, 94, PAL.ironMid, MAT_METAL);
  g.box(56, 40, 92, 68, 41, 94, PAL.brassBright, MAT_METAL);
  g.box(128, 21, 86, 140, 33, 98, PAL.crateWood);
  g.box(132, 34, 88, 142, 44, 98, PAL.timberLight);
  g.box(138, 21, 74, 146, 33, 82, PAL.timberMid);

  // 2F Ledger Office Oak Clerk Desk & Lamp
  g.box(124, FLOOR_2_Y + 1, 80, 138, FLOOR_2_Y + 12, 90, PAL.timberDark);
  g.box(123, FLOOR_2_Y + 13, 79, 139, FLOOR_2_Y + 14, 91, PAL.timberLight);
  g.box(134, FLOOR_2_Y + 15, 84, 136, FLOOR_2_Y + 19, 86, PAL.lampGlow, MAT_LAMP);

  // Four-Sided Deep Architectural Relief: Plinth, Stepped Pilasters, Dentil Cornices & Half-Timbering
  for (const [face, u0, u1, midPiers] of [
    ['front', PLAN_A + 2, PLAN_B - 2, [74, 126]],
    ['rear', PLAN_A + 2, PLAN_B - 2, [74, 100, 126]],
    ['left', PLAN_C + 2, PLAN_D - 2, [50, 92]],
    ['right', PLAN_C + 2, PLAN_D - 2, [56, 86]],
  ]) {
    const f = frames[face];
    f(u0 - 2, 21, 1, u1 + 2, 28, 2, quayStone);
    f(u0 - 2, 29, 1, u1 + 2, 30, 3, PAL.quayLight);

    for (let du = u0 + 2; du <= u1 - 2; du += 5) {
      f(du, 60, 1, du + 2, 62, 2, PAL.quayLight);
    }

    steppedPier(f, { center: u0, base: 21, spring: 65, half: 3, stone: PAL.quayMid, trim: PAL.quayLight });
    steppedPier(f, { center: u1, base: 21, spring: 65, half: 3, stone: PAL.quayMid, trim: PAL.quayLight });
    for (const mp of midPiers) {
      steppedPier(f, { center: mp, base: 21, spring: 65, half: 2, stone: PAL.quayDark, trim: PAL.quayLight });
    }

    f(u0 - 3, 70, 1, u1 + 3, 72, 3, PAL.timberDark);
    f(u0 - 3, 91, 1, u1 + 3, 93, 3, PAL.timberMid);
    f(u0 - 3, PLATE - 2, 1, u1 + 3, PLATE, 4, PAL.timberDark);

    const span = u1 - u0;
    const bays = face === 'front' || face === 'rear' ? 5 : 4;
    for (let i = 0; i <= bays; i++) {
      const pu = Math.round(u0 + (span * i) / bays);
      f(pu - 1, 70, 1, pu + 1, PLATE, 3, PAL.timberDark);
      f(pu - 1, 62, 1, pu + 1, 67, 2, PAL.timberMid);
      f(pu - 1, 65, 2, pu + 1, 68, 3, PAL.timberMid);
      if (i < bays) {
        const nextU = Math.round(u0 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 8; k++) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          f(bu1, 73 + k * 2, 1, bu1 + 1, 74 + k * 2, 3, PAL.timberMid);
          f(bu2 - 1, 73 + k * 2, 1, bu2, 74 + k * 2, 3, PAL.timberMid);
        }
      }
    }
  }

  // Front Landward Arched Wagon Freight Portal (`x = 82..118, y = 21..62`)
  const frontR = 18;
  const frontSpring = 44;
  for (let dx = -frontR; dx <= frontR; dx++) {
    const topY = frontSpring + Math.floor(Math.sqrt(Math.max(0, frontR * frontR - dx * dx)));
    g.clearBox(MID_X + dx, 21, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 4);
  }
  archRing(frames.front, {
    center: MID_X,
    spring: frontSpring,
    radius: frontR,
    thickness: 3,
    depth: 5,
    stone: PAL.quayMid,
    joint: PAL.quayDark,
    key: PAL.brassBright,
  });

  // West Waterside Arched Barge Unloading Portal (`z = 56..86, y = 21..60`)
  const westR = 15;
  const westSpring = 45;
  for (let dz = -westR; dz <= westR; dz++) {
    const topY = westSpring + Math.floor(Math.sqrt(Math.max(0, westR * westR - dz * dz)));
    g.clearBox(PLAN_A - 4, 21, MID_Z + dz, PLAN_A + 5, topY, MID_Z + dz);
  }
  archRing(frames.left, {
    center: MID_Z,
    spring: westSpring,
    radius: westR,
    thickness: 3,
    depth: 5,
    stone: PAL.quayMid,
    joint: PAL.quayDark,
    key: PAL.brassBright,
  });

  // 2F Waterside Hoist Loading Doors above the Barge Portal (`z = 63..79, y = 71..100`)
  g.clearBox(PLAN_A - 3, 71, 63, PLAN_A + 5, 100, 79);
  g.box(PLAN_A - 3, 71, 59, PLAN_A - 1, 100, 62, PAL.shutterEmerald);
  g.box(PLAN_A - 3, 71, 80, PLAN_A - 1, 100, 83, PAL.shutterEmerald);
  g.box(PLAN_A - 3, 100, 60, PLAN_A, 103, 82, PAL.timberDark);

  // Deep-Recessed Tall Timber-Mullioned Windows with Hinged Emerald Shutters on ALL 4 Faces
  const stampWindow = (face, u, v0, v1, halfW, withArch = false) => {
    const f = frames[face];
    f(u - halfW - 2, v0 - 3, 0, u + halfW + 2, v0, 4, PAL.quayLight);
    f(u - halfW - 2, v1, 0, u + halfW + 2, v1 + 2, 4, PAL.timberDark);
    f(u - halfW - 2, v0, 0, u - halfW, v1, 3, PAL.timberDark);
    f(u + halfW, v0, 0, u + halfW + 2, v1, 3, PAL.timberDark);
    f(u - halfW - 6, v0 + 1, 1, u - halfW - 3, v1 - 1, 3, PAL.shutterEmerald);
    f(u + halfW + 3, v0 + 1, 1, u + halfW + 6, v1 - 1, 3, PAL.shutterEmerald);
    if (withArch && halfW >= 5) {
      archRing(f, {
        center: u,
        spring: v1 - 1,
        radius: halfW,
        thickness: 2,
        depth: 3,
        stone: PAL.quayMid,
        joint: PAL.quayDark,
        key: PAL.quayLight,
      });
    }
    f(u, v0, 0, u, v1, 2, PAL.timberDark);
    const vm = (v0 + v1) >> 1;
    f(u - halfW, vm, 0, u + halfW, vm, 2, PAL.timberDark);
    f(u - halfW + 2, v0 + 2, -2, u + halfW - 2, v1 - 2, -2, PAL.lampGlow, MAT_LAMP);

    let gx = u;
    let gz = PLAN_D;
    let yaw = 0;
    if (face === 'front') { gx = u; gz = PLAN_D + 0.5; yaw = 0; }
    else if (face === 'rear') { gx = u; gz = PLAN_C - 0.5; yaw = 0; }
    else if (face === 'left') { gx = PLAN_A - 0.5; gz = u; yaw = Math.PI * 0.5; }
    else { gx = PLAN_B + 0.5; gz = u; yaw = Math.PI * 0.5; }

    panesRaw.push({
      gx,
      gy: (v0 + v1) * 0.5,
      gz,
      rot: [0, yaw, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xdff2ec,
    });
  };

  // Front windows (1F flanking wagon portal + 2F three tall bays)
  stampWindow('front', 62, 36, 54, 5, true);
  stampWindow('front', 138, 36, 54, 5, true);
  stampWindow('front', 68, 76, 102, 6, false);
  stampWindow('front', 100, 76, 102, 6, false);
  stampWindow('front', 132, 76, 102, 6, false);

  // Rear windows (1F & 2F balanced riverside bays)
  stampWindow('rear', 62, 36, 54, 5, true);
  stampWindow('rear', 88, 36, 54, 5, true);
  stampWindow('rear', 114, 36, 54, 5, true);
  stampWindow('rear', 138, 36, 54, 5, true);
  stampWindow('rear', 68, 76, 102, 6, false);
  stampWindow('rear', 100, 76, 102, 6, false);
  stampWindow('rear', 132, 76, 102, 6, false);

  // Left (Waterside) flanking 2F windows
  stampWindow('left', 42, 76, 102, 5, false);
  stampWindow('left', 100, 76, 102, 5, false);

  // Right (East) windows (1F & 2F)
  stampWindow('right', 44, 36, 54, 5, true);
  stampWindow('right', 98, 36, 54, 5, true);
  stampWindow('right', 44, 76, 102, 6, false);
  stampWindow('right', 98, 76, 102, 6, false);

  // Hanging River-Barge Guild Pennants (`clothParts`) on Front, Rear, East
  clothRaw.push({
    gx: 54,
    gy: 88,
    gz: PLAN_D + 4,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0x355c4d,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: 146,
    gy: 88,
    gz: PLAN_D + 4,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0xbd944a,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: MID_X,
    gy: 88,
    gz: PLAN_C - 4,
    rot: [0, 0, 0],
    size: [+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0x355c4d,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: PLAN_B + 4,
    gy: 88,
    gz: MID_Z,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0xbd944a,
    pin: 'top',
    amplitude: 0.055,
  });

  if (!isLod1) {
    g.box(98, 22, PLAN_C - 2, 102, 54, PLAN_C - 1, PAL.quayLight);
    for (let gy = 26; gy <= 50; gy += 6) {
      g.box(98, gy, PLAN_C - 3, 102, gy, PLAN_C - 2, PAL.ironDark, MAT_METAL);
    }
  }
}

/**
 * 3. Steep River-Slate Gable Roof, Waterside Cargo Crane Lucarne & Pulley Boom,
 *    and Ridge Dispatch Bell Cupola.
 */
function buildRoofAndWatersideCrane(g, isLod1) {
  const roofBaseY = PLATE;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 43
  const overhangX = 5;
  const overhangZ = 6;
  const roofH = 40;

  for (let h = 0; h <= roofH; h++) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = MID_Z - spanZ;
    const z1 = MID_Z + spanZ;
    const ry = roofBaseY + h;
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, slateRoof);
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, slateRoof);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 2, ry, z1 - 3, PAL.birchPlasterA);
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.birchPlasterA);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.timberDark);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.timberDark);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.timberDark);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.timberDark);
    }
  }
  g.box(PLAN_A - overhangX, roofBaseY + roofH, MID_Z - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, MID_Z + 2, PAL.roofRidge);

  // Projecting Waterside Cargo Crane Lucarne Hood (`x = 24..48, z = 58..84, y = 114..128`)
  for (let h = 0; h <= 14; h++) {
    const span = Math.max(1, 13 - h);
    g.box(24, 114 + h, MID_Z - span, 48, 114 + h, MID_Z - span + 2, slateRoof);
    g.box(24, 114 + h, MID_Z + span - 2, 48, 114 + h, MID_Z + span, slateRoof);
  }
  // Heavy Cantilevered Oak Crane Boom extending over the west barge slip (`x = 22..52`)
  g.box(22, 110, MID_Z - 2, 52, 114, MID_Z + 2, PAL.timberDark);
  for (let k = 0; k < 18; k++) {
    g.box(46 - k, 92 + k, MID_Z - 1, 48 - k, 94 + k, MID_Z + 1, PAL.timberMid);
  }
  // Forged-iron crane collar, pulley wheel, hemp hoist rope (2x2 for LOD1 continuity) & cargo hook
  g.box(26, 108, MID_Z - 3, 30, 115, MID_Z + 3, PAL.ironDark, MAT_METAL);
  g.box(27, 102, MID_Z - 2, 29, 107, MID_Z + 2, PAL.brassMid, MAT_METAL);
  const ropeTop = 101;
  const ropeBot = isLod1 ? 66 : 58;
  g.box(27, ropeBot, MID_Z, 28, ropeTop, MID_Z + 1, PAL.ropeHemp);
  g.box(27, ropeBot - 4, MID_Z - 1, 29, ropeBot, MID_Z + 1, PAL.ironDark, MAT_METAL);
  g.box(26, ropeBot - 6, MID_Z - 2, 30, ropeBot - 4, MID_Z + 2, PAL.brassBright, MAT_METAL);

  // Ridge Dispatch Bell Cupola (`x = 92..108, z = 63..79, y = 152..175`)
  g.box(92, 152, 63, 108, 155, 79, SURF.timberDark);
  for (const [px, pz] of [[92, 63], [106, 63], [92, 77], [106, 77]]) {
    g.box(px, 155, pz, px + 2, 165, pz + 2, PAL.timberDark);
  }
  // Hanging bronze river-dispatch bell firmly anchored to cupola roof via forged-iron hanger rod
  g.box(99, 163, 70, 101, 166, 72, PAL.ironDark, MAT_METAL);
  g.box(98, 158, 69, 102, 163, 73, PAL.brassBright, MAT_METAL);
  for (let h = 0; h <= 7; h++) {
    const ins = Math.floor(h * 1.3);
    g.box(90 + ins, 165 + h, 61 + ins, 110 - ins, 165 + h, 81 - ins, PAL.roofSlateA);
  }
  g.box(99, 172, 70, 101, 175, 72, PAL.brassBright, MAT_METAL);
}

/**
 * 4. Landward Wagon Loading Rain Canopy (`z = 115..135`), East Crate Staging Porch,
 *    and Outdoor Cargo Props (`clothParts`).
 */
function buildLandwardCanopyAndEastPorch(g, isLod1, clothRaw) {
  // Landward Heavy-Timber Wagon Loading Rain Canopy (`x = 56..144, z = 115..134`)
  for (const px of [58, 78, 120, 140]) {
    g.box(px, 21, 131, px + 3, 62, 134, PAL.timberDark);
    g.box(px, 52, 126, px + 3, 56, 134, PAL.timberMid);
  }
  g.box(56, 60, 131, 144, 63, 134, PAL.timberDark);
  for (let dz = 0; dz <= 20; dz++) {
    const ry = 72 - Math.floor(dz * 0.5);
    g.box(54, ry, 115 + dz, 146, ry + 2, 115 + dz, slateRoof);
  }
  clothRaw.push({
    gx: MID_X,
    gy: 56,
    gz: 135,
    rot: [0, 0, 0],
    size: [+(76 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0xd4c3a1,
    pin: 'top',
    amplitude: 0.04,
  });

  // East Timber Crate-Staging Porch (`x = 153..176, z = 44..98`)
  for (const pz of [46, 70, 94]) {
    g.box(172, 21, pz, 175, 62, pz + 3, PAL.timberDark);
    g.box(167, 52, pz, 175, 56, pz + 3, PAL.timberMid);
  }
  g.box(172, 60, 44, 175, 63, 98, PAL.timberDark);
  for (let dx = 0; dx <= 24; dx++) {
    const ry = 74 - Math.floor(dx * 0.5);
    g.box(153 + dx, ry, 42, 153 + dx, ry + 2, 100, slateRoof);
  }
  g.box(156, 21, 50, 168, 33, 62, PAL.crateWood);
  g.box(158, 34, 52, 166, 42, 60, PAL.timberLight);
  if (!isLod1) {
    for (const bz of [78, 88]) {
      g.box(158, 21, bz - 3, 166, 33, bz + 3, PAL.timberMid);
      g.box(158, 24, bz - 3, 166, 25, bz + 3, PAL.ironDark, MAT_METAL);
      g.box(158, 30, bz - 3, 166, 31, bz + 3, PAL.ironDark, MAT_METAL);
    }
  }

  clothRaw.push({
    gx: 176.5,
    gy: 56,
    gz: MID_Z,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(46 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0xd4c3a1,
    pin: 'top',
    amplitude: 0.04,
  });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_river_barge_slip_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_river_barge_slip_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const isStringId = typeof idOrCtx === 'string';
  const resolvedId = isStringId ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (isStringId ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lod >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildRiverQuayAndFoundation(g);
  buildWarehouseAndInterior(g, frames, isLod1, panesRaw, clothRaw);
  buildRoofAndWatersideCrane(g, isLod1);
  buildLandwardCanopyAndEastPorch(g, isLod1, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xdff2ec,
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
        phase: +(idx * 0.73).toFixed(2),
      }),
    ),
  );

  const halfWM = +(((180 - 6 + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((140 - 18 + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(resolvedId, g, { ...ctx, lodLevel: lod, lodStep: isLod1 ? 2 : 1 }, {
    interiorMeta,
    facadePlan,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    fluidContainer,
  });

  // Shift vertex buffers directly in Y by ORIGIN_Y (`-grade * vs`) so bufMinY === bounds.min.y === -1.0m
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,11,7.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.474,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.122,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.474,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.122,"z":0,"hx":2.278,"hz":2.8675,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.298,"z":-1.329,"hx":2.102,"hz":1.5385,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.298,"z":1.5585,"hx":2.102,"hz":1.3091,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.122,"z":0,"hx":2.278,"hz":2.8675,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.298,"z":0,"hx":2.102,"hz":2.8675,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7552,0,-1.329],[1.0368,0,-1.329]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.298,0,-0.4059],[2.298,0,0.773]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7552,4.2,0],[1.0368,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.122,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.298,0,-1.329]},{"id":"target_f0_goods_vault","kind":"room","at":[2.298,0,1.5585]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.122,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.298,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.474,"z":0,"hx":1.926,"hz":2.8675,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.946,"z":-1.5585,"hx":2.454,"hz":1.3091,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.946,"z":1.3291,"hx":2.454,"hz":1.5385,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.474,"z":0,"hx":1.926,"hz":2.8675,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.946,"z":0,"hx":2.454,"hz":2.8675,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.3184,0,-1.5585],[0.4736,0,-1.5585]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.946,0,-0.773],[1.946,0,0.406]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.3184,4.2,0],[0.4736,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.474,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.946,0,-1.5585]},{"id":"target_f0_goods_vault","kind":"room","at":[1.946,0,1.3291]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.474,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.946,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1484,"y":0.25,"z":0.1734},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1484,"y":0.25,"z":-0.5766},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1484,"y":0.25,"z":0.1734},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1484,"y":0.25,"z":1.0959},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0.25,"z":0.3459},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0.25,"z":1.0959},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1484,"y":0.25,"z":0.0081},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0.25,"z":-0.6919},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0.25,"z":0.0081},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.4938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.6438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.4938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1484,0.25,-0.5766],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1484,0.25,0.3459]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1484,0.25,-0.6919],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.6438]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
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
