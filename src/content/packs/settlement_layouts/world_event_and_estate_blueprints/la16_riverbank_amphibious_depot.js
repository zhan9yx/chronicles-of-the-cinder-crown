/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_riverbank_amphibious_depot.js
 * Session 4 LA16 Batch A Seat 2 Dedicated Mastercraft Architecture Module:
 * `c9_blp_riverbank_amphibious_depot` (Riverbank Amphibious Freight Depot / 河岸水陆转运仓)
 *
 * Emerald Bough Riverine Barge-to-Wagon Logistics Depot:
 *  1. Deep Underwater Stone Foundation & Cutwater Piers (`minY = -1.0m`): solid basalt-and-
 *     granite riverbed apron with twin battered upstream/downstream cutwater piers, oak fender
 *     strakes, and iron mooring rings descending continuously to `gy = 0`.
 *  2. Dry-Masonry River Barge Slip Basin (ZERO baked water voxels or planes): cleanly carved
 *     recessed stone slipway cavity along the west waterside dock with exact `floorY`, `rimY`,
 *     `waterLevelY`, `bounds`, berth coordinates, and crane drop point recorded in both
 *     `spec.waterBasin` and `interiorMeta.waterBasins` for Turn 14 procedural 3D water hookup.
 *  3. Dual-Mode Amphibious Architecture: cantilevered 2F heavy-timber cargo crane boom with
 *     iron pulley sheave and hanging hook over the barge berth; landward cobblestone wagon
 *     loading dock with heavy timber rain canopy; wide unobstructed waterside and landward
 *     arched freight portals aligned for through-haul cargo transfer.
 *  4. Walkable 2-Story Freight Hall & Ledger Loft: 1F through-freight transit hall with solid
 *     interior oak staircase ascending to the 2F ledger accounting office and dry-goods loft
 *     (`interiorMeta.rooms`, `storyHeightsMeters`, `plan`), plus four-sided high-relief
 *     `steppedPier` pilasters, `archRing` portals, half-timbered upper bays, 16 deep-recessed
 *     timber-mullioned tall windows (`glassPanes`), and 6 guild pennants & awnings (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_riverbank_amphibious_depot';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid submerged stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 148;

const PLAN_A = 48; // Waterside west facade overlooking the dry barge slip
const PLAN_B = 152; // East facade facing crate staging porch
const PLAN_C = 28; // North rear facade
const PLAN_D = 114; // South landward facade facing cobblestone wagon dock
const MID_X = 100;
const MID_Z = 71;

const FLOOR_1_Y = 20; // +0.25m main freight hall deck
const FLOOR_2_Y = 68; // +3.25m 2F ledger office & dry-goods loft
const PLATE = 114; // +6.125m eaves plate

const HALF_X = 93.5; // matches occupied mesh bounds [6..180] centered by finish()
const HALF_Z = 79.5; // matches occupied mesh bounds [18..140] centered by finish()
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

/**
 * Exact 3D dry-masonry river barge slip cavity & berth coordinates (world meters)
 * for Turn 14 procedural 3D water hookup. Zero water voxels are baked in the mesh.
 */
const BARGE_SLIP_BASIN = Object.freeze({
  id: 'west_river_barge_slip',
  kind: 'river_barge_dock_channel',
  floorY: toY(4),
  rimY: toY(20),
  waterLevelY: toY(14),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(8), y: toY(4), z: toZ(36) }),
    max: Object.freeze({ x: toX(44), y: toY(20), z: toZ(110) }),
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
        min: Object.freeze({ x: toX(106), y: FLOOR2_M, z: toZ(32) }),
        max: Object.freeze({ x: toX(148), y: toY(PLATE), z: toZ(110) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'rear_east_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(118), y: FLOOR1_M, z: toZ(38) }),
      end: Object.freeze({ x: toX(144), y: FLOOR2_M, z: toZ(38) }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'cargo_weighing_scale', role: 'workbench', x: toX(74), y: FLOOR1_M, z: toZ(48) }),
    Object.freeze({ id: 'crate_staging_stack', role: 'storage', x: toX(132), y: FLOOR1_M, z: toZ(92) }),
    Object.freeze({ id: 'clerk_ledger_desk', role: 'desk', x: toX(130), y: FLOOR2_M, z: toZ(86) }),
  ]),
  waterBasins: Object.freeze([BARGE_SLIP_BASIN]),
});

// Whitebirch riverside timber-and-stone palette (from estateAndBranchBlueprints & mastercraftPart2)
const PAL = Object.freeze({
  riverBedA: paint('ashlar', 0x3a434a),
  riverBedB: 0x4c5861,
  tideMossA: paint('scale', 0x2f5a44),
  tideMossB: paint('scale', 0x417358),
  quayDark: paint('ashlar', 0x5c6369),
  quayMid: paint('ashlar', 0x767d82),
  quayLight: paint('ashlar', 0x959ca1),
  ashlarA: paint('ashlar', 0xc8c4b8),
  ashlarB: paint('ashlar', 0xb7b2a4),
  birchPlasterA: paint('plaster', 0xe6dfd0),
  birchPlasterB: paint('plaster', 0xd6cebe),
  timberDark: paint('timber', 0x4a3220),
  timberMid: paint('timber', 0x6e4a2f),
  timberLight: paint('timber', 0x8f6542),
  plankDeck: paint('timber', 0x9c724c),
  roofSlateA: paint('tile', 0x365269),
  roofSlateB: paint('tile', 0x2b4357),
  roofRidge: paint('tile', 0x516e85),
  shutterEmerald: paint('timber', 0x355c4d),
  ironDark: paint('metal', 0x323842),
  ironMid: paint('metal', 0x49515e),
  brassMid: paint('metal', 0xb88b3a),
  brassBright: paint('metal', 0xd9ad4e),
  crateWood: paint('timber', 0xb08452),
  ropeHemp: paint('silk', 0xc9b07d),
  lampGlow: 0xffebb8,
});

function quayStone(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.quayDark;
  if (h === 1) return PAL.quayMid;
  return PAL.quayLight;
}

function ashlarWall(_x, y, _z) {
  return Math.floor(y / 6) % 2 === 0 ? PAL.ashlarA : PAL.ashlarB;
}

function slateRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
}

/**
 * 1. Deep Underwater Foundation (`minY = -1.0m`), Dry-Masonry River Barge Slip,
 *    Twin Cutwater Stone Piers, and Landward Cobblestone Wagon Apron.
 */
function buildRiverQuayAndFoundation(g) {
  // Deep underwater riverbed slab across full footprint (`y = 0..4`)
  g.box(6, 0, 18, 180, 4, 140, paint('ashlar', 0x3a434a), 'stone');

  // Main warehouse & landward cobblestone wagon apron solid foundation (`x = 44..180, y = 5..19`)
  g.box(44, 5, 22, 180, 13, 140, paint('ashlar', PAL.riverBedB), 'stone');
  g.box(44, 14, 22, 180, 15, 140, paint('scale', 0x2f5a44), 'stone');
  g.box(44, 16, 22, 180, 18, 140, quayStone, 'ashlar');
  g.box(44, 19, 22, 180, 19, 140, paint('ashlar', 0x959ca1), 'ashlar');

  // Main 1F warehouse flagstone deck (`y = 20`)
  g.box(PLAN_A, 20, PLAN_C, PLAN_B, 20, PLAN_D, PAL.ashlarB, 'ashlar');

  // West Dry-Masonry Barge Slip Cavity (`x = 8..44, z = 36..110`):
  // Cleanly excavated down to dry stone bed at y = 4 (ZERO baked water voxels!)
  g.clear(8, 5, 36, 43, 24, 110);
  // Subtle dry cobbled riverbed stone texture at y = 4
  for (let gx = 10; gx <= 42; gx += 4) {
    for (let gz = 38; gz <= 108; gz += 4) {
      if (((gx + gz) & 4) === 0) g.set(gx, 4, gz, PAL.riverBedB, 'stone');
    }
  }

  // Twin Battered Granite Cutwater Stone Piers framing the barge slip (North z = 22..36, South z = 110..124)
  for (const [pz0, pz1] of [[22, 36], [110, 124]]) {
    g.box(10, 5, pz0, 44, 13, pz1, PAL.riverBedB, 'stone');
    g.box(10, 14, pz0, 44, 15, pz1, PAL.tideMossA, 'stone');
    g.box(10, 16, pz0, 44, 19, pz1, quayStone, 'ashlar');
    g.box(10, 20, pz0, 44, 20, pz1, PAL.quayLight, 'ashlar');
    // Pointed west cutwater nose (`x = 6..10`)
    for (let dx = 0; dx < 4; dx++) {
      g.box(10 - dx, 5, pz0 + dx * 2, 10 - dx, 19, pz1 - dx * 2, quayStone, 'ashlar');
    }
    // Timber fender strakes facing the barge channel
    const fz = pz0 === 22 ? pz1 + 1 : pz0 - 1;
    g.box(12, 10, fz, 43, 18, fz, PAL.timberDark, 'timber');
    // Oak mooring bollard with bronze cap
    g.box(17, 21, pz0 + 6, 19, 24, pz0 + 8, PAL.timberDark, 'timber');
    g.box(17, 25, pz0 + 6, 19, 25, pz0 + 8, PAL.brassMid, MAT_METAL);
  }

  // Waterside Quay Timber Fender Wall & Unloading Apron (`x = 40..48, z = 36..110`)
  g.box(44, 5, 36, 48, 19, 110, quayStone, 'ashlar');
  g.box(43, 10, 38, 43, 18, 108, paint('timber', 0x4a3220), 'timber'); // vertical oak rubbing strake
  // Cantilevered timber unloading boardwalk overhanging slip (`x = 39..48, y = 20`)
  g.box(39, 20, 36, 48, 20, 110, paint('timber', 0x9c724c), 'timber');
  for (let gz = 40; gz <= 106; gz += 12) {
    g.box(40, 16, gz, 44, 19, gz + 2, PAL.timberMid, 'timber'); // under-deck knee struts
  }
  // Two quay mooring bollards on unloading apron
  for (const bz of [42, 102]) {
    g.box(42, 21, bz - 1, 44, 24, bz + 1, PAL.timberDark, 'timber');
    g.box(42, 25, bz - 1, 44, 25, bz + 1, PAL.brassBright, MAT_METAL);
  }

  // Landward Cobblestone Wagon Apron & Wheel-Guard Curbs (`z = 115..138`)
  g.box(50, 20, 115, 150, 20, 138, paint('ashlar', 0x767d82), 'ashlar');
  for (let gx = 54; gx <= 146; gx += 6) {
    g.box(gx, 20, 118, gx + 3, 20, 135, PAL.quayLight, 'ashlar');
  }
  // Flanking stone bollards / wagon wheel guards at front portal
  for (const bx of [76, 122]) {
    g.box(bx, 21, 116, bx + 2, 26, 118, PAL.quayDark, 'ashlar');
    g.box(bx, 27, 116, bx + 2, 27, 118, PAL.ironMid, MAT_METAL);
  }
}

/**
 * 2. Two-Story Stone & Half-Timbered Warehouse Shell, Walkable Freight Hall,
 *    2F Ledger Office & Dry-Goods Loft, Solid Oak Staircase, and Four-Sided Relief.
 */
function buildWarehouseAndInterior(g, frames, isLod1, panesRaw, clothRaw) {
  const wallT = 4;

  // Ground Story: Ashlar Stone Warehouse Shell (`y = 21..67`)
  g.box(PLAN_A, 21, PLAN_C, PLAN_B, FLOOR_2_Y - 1, PLAN_D, ashlarWall, 'ashlar');
  g.clear(PLAN_A + wallT, 21, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y - 1, PLAN_D - wallT);

  // Heavy Oak Bressummer Belt Beam & Stone Stringcourse at 2F Jetty (`y = 66..69`)
  g.box(PLAN_A - 2, 66, PLAN_C - 2, PLAN_B + 2, 67, PLAN_D + 2, PAL.quayLight, 'ashlar');
  g.box(PLAN_A - 2, 68, PLAN_C - 2, PLAN_B + 2, 70, PLAN_D + 2, PAL.timberDark, 'timber');

  // Upper Story (`y = 71..PLATE`): Jettied (+1v) Whitebirch Plaster & Oak Half-Timber Shell
  g.box(PLAN_A - 1, 71, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.birchPlasterA, 'plaster');
  g.clear(PLAN_A + wallT, 71, PLAN_C + wallT, PLAN_B - wallT, PLATE, PLAN_D - wallT);

  // Solid 2F Oak Plank Floor (`y = FLOOR_2_Y..FLOOR_2_Y + 1`)
  g.box(PLAN_A + wallT, FLOOR_2_Y, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y + 1, PLAN_D - wallT, PAL.plankDeck, 'timber');

  // 2F Interior Partition between Dry-Goods Loft (west) & Ledger Office (east) with open doorway
  g.box(104, FLOOR_2_Y + 2, PLAN_C + wallT, 106, PLATE - 2, PLAN_D - wallT, PAL.birchPlasterB, 'plaster');
  g.clear(103, FLOOR_2_Y + 2, 62, 107, FLOOR_2_Y + 36, 86);

  // Solid Interior Oak Staircase along rear-east wall (`x = 116..144, z = 34..46`)
  for (let s = 0; s < 16; s++) {
    const sx = 116 + s * 2;
    const sy = 21 + s * 3;
    g.box(sx, 21, 34, sx + 1, sy, 46, PAL.timberMid, 'timber');
    g.box(sx, sy + 1, 34, sx + 1, sy + 1, 46, PAL.plankDeck, 'timber');
  }
  // Open stairwell cutout in 2F floor
  g.clear(114, FLOOR_2_Y, 33, 146, FLOOR_2_Y + 2, 47);

  // 1F Freight Hall Furnishings: Cargo Weighing Scale & Stacked Freight Crates/Barrels
  g.box(68, 21, 42, 80, 24, 54, PAL.timberDark, 'timber'); // cargo scale platform
  g.box(73, 25, 42, 75, 42, 44, PAL.ironMid, MAT_METAL); // balance post
  g.box(68, 40, 42, 80, 41, 44, PAL.brassBright, MAT_METAL); // balance beam
  // Stacked cargo crates in SE corner of 1F hall
  g.box(126, 21, 86, 138, 33, 98, PAL.crateWood, 'timber');
  g.box(130, 34, 88, 140, 44, 98, PAL.timberLight, 'timber');
  g.box(138, 21, 74, 146, 33, 82, PAL.timberMid, 'timber');

  // 2F Ledger Office Oak Clerk Desk & Lamp
  g.box(124, FLOOR_2_Y + 2, 80, 138, FLOOR_2_Y + 13, 90, PAL.timberDark, 'timber');
  g.box(123, FLOOR_2_Y + 14, 79, 139, FLOOR_2_Y + 15, 91, PAL.timberLight, 'timber');
  g.box(134, FLOOR_2_Y + 16, 84, 136, FLOOR_2_Y + 20, 86, PAL.lampGlow, MAT_LAMP);

  // Four-Sided Deep Architectural Relief: Plinth, Stepped Pilasters, Dentil Cornices & Half-Timbering
  for (const [face, u0, u1, midPiers] of [
    ['front', PLAN_A + 2, PLAN_B - 2, [74, 126]],
    ['rear', PLAN_A + 2, PLAN_B - 2, [74, 100, 126]],
    ['left', PLAN_C + 2, PLAN_D - 2, [50, 92]],
    ['right', PLAN_C + 2, PLAN_D - 2, [56, 86]],
  ]) {
    const f = frames[face];
    // Battered stone plinth water-table (`y = 21..30`)
    f(u0 - 2, 21, 1, u1 + 2, 28, 2, quayStone);
    f(u0 - 2, 29, 1, u1 + 2, 30, 3, PAL.quayLight);

    // Projecting stone dentil stringcourse beneath 2F jetty (`y = 60..62`)
    for (let du = u0 + 2; du <= u1 - 2; du += 5) {
      f(du, 60, 1, du + 2, 62, 2, PAL.quayLight);
    }

    // Corner & mid-bay stepped stone pilasters on 1F
    steppedPier(f, { center: u0, base: 21, spring: 65, half: 3, stone: PAL.quayMid, trim: PAL.quayLight });
    steppedPier(f, { center: u1, base: 21, spring: 65, half: 3, stone: PAL.quayMid, trim: PAL.quayLight });
    for (const mp of midPiers) {
      steppedPier(f, { center: mp, base: 21, spring: 65, half: 2, stone: PAL.quayDark, trim: PAL.quayLight });
    }

    // Projecting oak half-timber framing, corbels & diagonal braces on 2F
    f(u0 - 3, 70, 1, u1 + 3, 72, 3, PAL.timberDark, 'timber');
    f(u0 - 3, 91, 1, u1 + 3, 93, 3, PAL.timberMid, 'timber');
    f(u0 - 3, PLATE - 2, 1, u1 + 3, PLATE, 4, PAL.timberDark, 'timber');

    const span = u1 - u0;
    const bays = face === 'front' || face === 'rear' ? 5 : 4;
    for (let i = 0; i <= bays; i++) {
      const pu = Math.round(u0 + (span * i) / bays);
      f(pu - 1, 70, 1, pu + 1, PLATE, 3, PAL.timberDark, 'timber');
      f(pu - 1, 62, 1, pu + 1, 67, 2, PAL.timberMid, 'timber');
      f(pu - 1, 65, 2, pu + 1, 68, 3, PAL.timberMid, 'timber');
      if (i < bays) {
        const nextU = Math.round(u0 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 8; k++) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          f(bu1, 73 + k * 2, 1, bu1 + 1, 74 + k * 2, 3, PAL.timberMid, 'timber');
          f(bu2 - 1, 73 + k * 2, 1, bu2, 74 + k * 2, 3, PAL.timberMid, 'timber');
        }
      }
    }
  }

  // Front Landward Arched Wagon Freight Portal (`x = 82..118, y = 21..62`)
  const frontR = 18;
  const frontSpring = 44;
  for (let dx = -frontR; dx <= frontR; dx++) {
    const topY = frontSpring + Math.floor(Math.sqrt(Math.max(0, frontR * frontR - dx * dx)));
    g.clear(MID_X + dx, 21, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 4);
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
    g.clear(PLAN_A - 4, 21, MID_Z + dz, PLAN_A + 5, topY, MID_Z + dz);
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

  // 2F Waterside Hoist Loading Doors above the Barge Portal (`z = 62..80, y = 71..102`)
  g.clear(PLAN_A - 3, 71, 63, PLAN_A + 5, 100, 79);
  g.box(PLAN_A - 3, 71, 59, PLAN_A - 1, 100, 62, PAL.shutterEmerald, 'timber'); // open left hoist door
  g.box(PLAN_A - 3, 71, 80, PLAN_A - 1, 100, 83, PAL.shutterEmerald, 'timber'); // open right hoist door
  g.box(PLAN_A - 3, 100, 60, PLAN_A, 103, 82, PAL.timberDark, 'timber');

  // Deep-Recessed Tall Timber-Mullioned Windows with Hinged Emerald Shutters on ALL 4 Faces
  const stampWindow = (face, u, v0, v1, halfW, withArch = false) => {
    const f = frames[face];
    f(u - halfW - 2, v0 - 3, 0, u + halfW + 2, v0, 4, PAL.quayLight);
    f(u - halfW - 2, v1, 0, u + halfW + 2, v1 + 2, 4, PAL.timberDark, 'timber');
    f(u - halfW - 2, v0, 0, u - halfW, v1, 3, PAL.timberDark, 'timber');
    f(u + halfW, v0, 0, u + halfW + 2, v1, 3, PAL.timberDark, 'timber');
    f(u - halfW - 6, v0 + 1, 1, u - halfW - 3, v1 - 1, 3, PAL.shutterEmerald, 'timber');
    f(u + halfW + 3, v0 + 1, 1, u + halfW + 6, v1 - 1, 3, PAL.shutterEmerald, 'timber');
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
    if (face === 'front') g.clear(u - halfW, v0, PLAN_D - 5, u + halfW, v1, PLAN_D + 1);
    else if (face === 'rear') g.clear(u - halfW, v0, PLAN_C - 1, u + halfW, v1, PLAN_C + 5);
    else if (face === 'left') g.clear(PLAN_A - 1, v0, u - halfW, PLAN_A + 5, v1, u + halfW);
    else g.clear(PLAN_B - 5, v0, u - halfW, PLAN_B + 1, v1, u + halfW);
    f(u, v0, 2, u, v1, 3, PAL.timberDark, 'timber');
    const vm = (v0 + v1) >> 1;
    f(u - halfW, vm, 2, u + halfW, vm, 3, PAL.timberDark, 'timber');
    f(u - halfW + 2, v0 + 2, -4, u + halfW - 2, v1 - 2, -4, PAL.lampGlow, MAT_LAMP);

    let gx = u;
    let gz = PLAN_D;
    let rotY = 0;
    if (face === 'front') { gx = u; gz = PLAN_D + 0.8; rotY = 0; }
    else if (face === 'rear') { gx = u; gz = PLAN_C + 0.2; rotY = 0; }
    else if (face === 'left') { gx = PLAN_A - 0.5; gz = u; rotY = Math.PI * 0.5; }
    else { gx = PLAN_B + 0.8; gz = u; rotY = Math.PI * 0.5; }

    panesRaw.push({
      gx,
      gy: (v0 + v1) * 0.5,
      gz,
      rot: [0, rotY, 0],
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

  // Hanging River-Barge Guild Pennants (`clothParts`) on Front, Rear, West, East
  const pennants = [
    { gx: 54, gy: 85, gz: PLAN_D + 3, rot: [0, 0, 0], size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0x355c4d, pin: 'top', amplitude: 0.055 },
    { gx: 146, gy: 85, gz: PLAN_D + 3, rot: [0, 0, 0], size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0xbd944a, pin: 'top', amplitude: 0.055 },
    { gx: MID_X, gy: 85, gz: PLAN_C - 1, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0x355c4d, pin: 'top', amplitude: 0.055 },
    { gx: PLAN_B + 1, gy: 85, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], size: [+(10 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0xbd944a, pin: 'top', amplitude: 0.055 },
  ];
  for (const p of pennants) {
    const topY = Math.round(p.gy + (p.size[1] * 0.5) / VS);
    const halfW = Math.ceil((p.size[0] * 0.5) / VS);
    if (p.gz > PLAN_D) {
      g.box(p.gx - halfW, topY - 1, PLAN_D - 1, p.gx + halfW, topY + 1, p.gz + 1, PAL.timberDark, 'timber');
      for (const px of [p.gx - 3, p.gx, p.gx + 3]) {
        g.box(px, topY - 1, p.gz, px, topY + 2, p.gz + 1, PAL.brassBright, MAT_METAL);
      }
    } else if (p.gz < PLAN_C) {
      g.box(p.gx - halfW, topY - 1, p.gz - 1, p.gx + halfW, topY + 1, PLAN_C + 1, PAL.timberDark, 'timber');
      for (const px of [p.gx - 3, p.gx, p.gx + 3]) {
        g.box(px, topY - 1, p.gz - 1, px, topY + 2, p.gz, PAL.brassBright, MAT_METAL);
      }
    } else if (p.gx > PLAN_B) {
      g.box(PLAN_B - 1, topY - 1, p.gz - halfW, p.gx + 1, topY + 1, p.gz + halfW, PAL.timberDark, 'timber');
      for (const pz of [p.gz - 3, p.gz, p.gz + 3]) {
        g.box(p.gx, topY - 1, pz, p.gx + 1, topY + 2, pz, PAL.brassBright, MAT_METAL);
      }
    }
    clothRaw.push(p);
  }

  if (!isLod1) {
    // Rear-wall river-gauge masonry tide-marker & iron wall lanterns
    g.box(98, 22, PLAN_C - 2, 102, 54, PLAN_C - 1, PAL.quayLight, 'ashlar');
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
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, slateRoof, 'tile');
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, slateRoof, 'tile');
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 2, ry, z1 - 3, PAL.birchPlasterA, 'plaster');
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.birchPlasterA, 'plaster');
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.timberDark, 'timber');
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.timberDark, 'timber');
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.timberDark, 'timber');
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.timberDark, 'timber');
    }
  }
  g.box(PLAN_A - overhangX, roofBaseY + roofH, MID_Z - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, MID_Z + 2, PAL.roofRidge, 'tile');

  // Projecting Waterside Cargo Crane Lucarne Hood (`x = 24..48, z = 60..82, y = 104..134`)
  for (let h = 0; h <= 14; h++) {
    const span = Math.max(1, 13 - h);
    g.box(24, 114 + h, MID_Z - span, 48, 114 + h, MID_Z - span + 2, slateRoof, 'tile');
    g.box(24, 114 + h, MID_Z + span - 2, 48, 114 + h, MID_Z + span, slateRoof, 'tile');
  }
  // Heavy Cantilevered Oak Crane Boom extending over the west barge slip (`x = 22..52`)
  g.box(22, 110, MID_Z - 2, 52, 114, MID_Z + 2, PAL.timberDark, 'timber');
  // Diagonal timber crane strut anchoring boom to west wall
  for (let k = 0; k < 18; k++) {
    g.box(46 - k, 92 + k, MID_Z - 1, 48 - k, 94 + k, MID_Z + 1, PAL.timberMid, 'timber');
  }
  // Forged-iron crane collar, pulley wheel, hemp hoist rope & cargo hook suspended above barge berth
  g.box(26, 108, MID_Z - 3, 30, 115, MID_Z + 3, PAL.ironDark, MAT_METAL);
  g.box(27, 102, MID_Z - 2, 29, 107, MID_Z + 2, PAL.brassMid, MAT_METAL); // pulley sheave
  const ropeTop = 101;
  const ropeBot = isLod1 ? 66 : 58;
  g.box(28, ropeBot, MID_Z, 28, ropeTop, MID_Z, PAL.ropeHemp, 'fabric');
  // Forged-iron cargo hook & timber pallet sling
  g.box(27, ropeBot - 4, MID_Z - 1, 29, ropeBot, MID_Z + 1, PAL.ironDark, MAT_METAL);
  g.box(26, ropeBot - 6, MID_Z - 2, 30, ropeBot - 4, MID_Z + 2, PAL.brassBright, MAT_METAL);

  // Ridge Dispatch Bell Cupola (`x = 92..108, z = 63..79, y = 152..172`)
  g.box(92, 152, 63, 108, 155, 79, paint('timber', 0x4a3220), 'timber');
  for (const [px, pz] of [[92, 63], [106, 63], [92, 77], [106, 77]]) {
    g.box(px, 155, pz, px + 2, 165, pz + 2, PAL.timberDark, 'timber');
  }
  // Hanging bronze river-dispatch bell inside cupola
  g.box(98, 158, 69, 102, 163, 73, PAL.brassBright, MAT_METAL);
  for (let h = 0; h <= 7; h++) {
    const ins = Math.floor(h * 1.3);
    g.box(90 + ins, 165 + h, 61 + ins, 110 - ins, 165 + h, 81 - ins, PAL.roofSlateA, 'tile');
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
    g.box(px, 21, 131, px + 3, 62, 134, PAL.timberDark, 'timber');
    g.box(px, 52, 126, px + 3, 56, 134, PAL.timberMid, 'timber'); // knee brace
  }
  g.box(56, 60, 131, 144, 63, 134, PAL.timberDark, 'timber');
  // Sloped slate lean-to canopy roof descending from y = 72 at front wall to y = 62 at posts
  for (let dz = 0; dz <= 20; dz++) {
    const ry = 72 - Math.floor(dz * 0.5);
    g.box(54, ry, 115 + dz, 146, ry + 2, 115 + dz, slateRoof, 'tile');
  }
  // Landward Wagon Canopy Weather-Canvas Valance (`clothParts`)
  for (const px of [MID_X - 30, MID_X, MID_X + 30]) {
    g.box(px - 1, 59, 134, px + 1, 61, 135, PAL.brassBright, MAT_METAL);
  }
  clothRaw.push({
    gx: MID_X,
    gy: 56,
    gz: 134.5,
    rot: [0, 0, 0],
    size: [+(76 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0xd4c3a1,
    pin: 'top',
    amplitude: 0.04,
  });

  // East Timber Crate-Staging Porch (`x = 153..176, z = 44..98`)
  for (const pz of [46, 70, 94]) {
    g.box(172, 21, pz, 175, 62, pz + 3, PAL.timberDark, 'timber');
    g.box(167, 52, pz, 175, 56, pz + 3, PAL.timberMid, 'timber');
  }
  g.box(172, 60, 44, 175, 63, 98, PAL.timberDark, 'timber');
  for (let dx = 0; dx <= 24; dx++) {
    const ry = 74 - Math.floor(dx * 0.5);
    g.box(153 + dx, ry, 42, 153 + dx, ry + 2, 100, slateRoof, 'tile');
  }
  // Stacked freight crates & banded oak barrels on east staging porch
  g.box(156, 21, 50, 168, 33, 62, PAL.crateWood, 'timber');
  g.box(158, 34, 52, 166, 42, 60, PAL.timberLight, 'timber');
  if (!isLod1) {
    for (const bz of [78, 88]) {
      g.box(158, 21, bz - 3, 166, 33, bz + 3, PAL.timberMid, 'timber');
      g.box(158, 24, bz - 3, 166, 25, bz + 3, PAL.ironDark, MAT_METAL);
      g.box(158, 30, bz - 3, 166, 31, bz + 3, PAL.ironDark, MAT_METAL);
    }
  }

  // East Staging Porch Canvas Valance (`clothParts`)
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wrapMat(wallFrame(g, 'front', PLAN_D), 'ashlar'),
    rear: wrapMat(wallFrame(g, 'rear', PLAN_C), 'ashlar'),
    left: wrapMat(wallFrame(g, 'left', PLAN_A), 'ashlar'),
    right: wrapMat(wallFrame(g, 'right', PLAN_B), 'ashlar'),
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_amphibious_depot_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_amphibious_depot_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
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
      id: 'riverbank_amphibious_depot_station',
      kind: 'station',
      domain: 'amphibious_depot',
      socket: 'sock_amphibious_depot_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_river_barge_slip',
    closedShell: true,
    initialMass: 0,
    shape: 'river_barge_dock_channel',
    floorY: -0.75,
    rimY: 0.25,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.5,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"freight_transit_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"freight_transit_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"freight_transit_hall","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"freight_transit_hall_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_freight_transit_hall_alcove","kind":"doorway","from":"freight_transit_hall","to":"freight_transit_hall_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"freight_transit_hall_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"freight_transit_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
