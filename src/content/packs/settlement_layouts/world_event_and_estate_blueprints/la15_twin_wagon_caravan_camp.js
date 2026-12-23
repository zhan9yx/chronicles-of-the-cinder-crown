/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_twin_wagon_caravan_camp.js
 * Session 2 Unified Variant B (VS = 0.0625m) In-Place Micro-Voxel Upgrade:
 * `c9_blp_twin_wagon_caravan_camp` (Twin-Wagon Caravan Camp / 双篷车行商营)
 *
 * Complex Precinct Architecture & Craft Systems:
 *  1. Grounded Compacted-Earth & Cobble Caravan Camp Apron (y = 0..DECK_Y, flush bufMinY === 0):
 *     Full-perimeter camp base with timber hitching rails, cargo crates, and an unobstructed
 *     South (+Z) timber caravan entrance archway flanked by hanging camp lanterns and
 *     ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`).
 *  2. North Double-Tiered Timber Trading Pavilion:
 *     Stone foundation plinth, dark-oak corner columns with `steppedPier` and `archRing` relief,
 *     recessed mullion wind-screen windows (`glassPanes`), carved merchant ledger counter,
 *     spice sacks, watertight terracotta-and-copper double-tiered hipped roof with illuminated
 *     clerestory cupola (`emissive_glow`) and rotating brass caravan wind-vane (`caravan_camp_vane`).
 *  3. Twin Heavy Covered Merchant Wagons Flanking West & East Courtyard:
 *     Grounded spoked oak wheels with forged-iron rims, forward draft shafts, arched watertight
 *     canvas canopies (cream sailcloth & crimson trade stripes), side glazed windows (`glassPanes`),
 *     wrought-iron coach lanterns (`emissive_glow`), and hinged oak cargo tailgates
 *     (`west_wagon_tailgate`, `east_wagon_tailgate`).
 *  4. Central Stone Campfire Hearth & Horse-Watering Trough (WaterLayout v2):
 *     Fieldstone hearth ring with forged-iron tripod, glowing ember core (`emissive_glow`),
 *     oscillating iron stew cauldron (`camp_hearth_cauldron`), and timber watering trough
 *     (`caravan_watering_trough`) fed by a raised water-cask spout (`water_cask_spout`).
 *  5. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_twin_wagon_caravan_camp';

// Unified Variant B micro-voxel lattice (VS = 0.0625m, S = 0.10 / 0.0625 = 1.6)
const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 256;
const DIM_Y = 168;
const DIM_Z = 238;

// Exact occupied outer bounds: x = 6..248 (15.1875m), z = 6..229 (14.0m)
const OCC_MIN_X = sc(4); // 6
const OCC_MAX_X = sc(155); // 248
const OCC_MIN_Z = sc(4); // 6
const OCC_MAX_Z = sc(143); // 229
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 127.5
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 118.0

// Key structural elevations (voxels)
const DECK_Y = sc(4); // 6 (0.375m compacted earth & cobble camp yard)
const EAVES_Y = sc(42); // 67 (4.1875m trading pavilion eaves plate)
const CUPOLA_Y = sc(66); // 106 (6.625m clerestory cupola sill)
const ROOF_TOP = sc(88); // 141 (8.8125m cupola peak)
const VANE_Y = sc(92); // 147 (9.1875m wind-vane pivot)

// Main camp compound envelope
const PLAN_A = sc(12); // 19
const PLAN_B = sc(148); // 237
const PLAN_C = sc(14); // 22
const PLAN_D = sc(138); // 221
const MID_X = sc(80); // 128

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
// [dry-container] MAT_WATER removed

// Immediate paint() calls with integer hex values (>= 12 distinct colors)
const PAL = Object.freeze({
  earthPacked: 0x9c8668,
  cobbleRoad: 0x847b6e,
  fieldstone: 0x6f7378,
  paleStone: 0xd9cfb8,
  darkOak: 0x4b2f1c,
  warmCedar: 0x7e502d,
  pineCrate: 0xba8b50,
  canvasCream: 0xe6d8c3,
  canvasShade: 0xcab89e,
  crimsonTrade: 0x9e3d29,
  terracottaTile: 0xb34d34,
  copperPatina: 0x4b8779,
  wroughtIron: 0x363b42,
  brassTrim: 0xcf9e42,
  troughWater: 0x2b7e96,
  emberGlow: 0xff9e3d,
  lanternGlow: 0xffd275,
  bannerSaffron: 0xd99b26,
  bannerTeal: 0x236a78,
});

const PAINT_EARTH = paint('ashlar', PAL.earthPacked);
const PAINT_COBBLE = paint('ashlar', PAL.cobbleRoad);
const PAINT_FIELD = paint('ashlar', PAL.fieldstone);
const PAINT_STONE = paint('ashlar', PAL.paleStone);
const PAINT_OAK = paint('timber', PAL.darkOak);
const PAINT_CEDAR = paint('timber', PAL.warmCedar);
const PAINT_PINE = paint('timber', PAL.pineCrate);
const PAINT_CANVAS = paint('silk', PAL.canvasCream);
const PAINT_CANVAS_SH = paint('silk', PAL.canvasShade);
const PAINT_CRIMSON = paint('silk', PAL.crimsonTrade);
const PAINT_TILE = paint('tile', PAL.terracottaTile);
const PAINT_COPPER = paint('tile', PAL.copperPatina);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_BRASS = paint('metal', PAL.brassTrim);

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
  plate: EAVES_Y,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_wagon_caravan_camp',
  category: 'complex',
  stories: 1,
  voxelSizeMeters: VS,
  grade: DECK_Y,
  plate: EAVES_Y,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.8]),
  door: Object.freeze({
    face: 'front',
    x: toLX(MID_X),
    y: toLY(DECK_Y + 1),
    z: toLZ(sc(136)),
    widthMeters: 3.8,
    heightMeters: 3.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'caravan_trading_pavilion_court',
      name: '商队中央交易木亭与双篷车集市营院',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(EAVES_Y - 1),
      bounds: Object.freeze({
        minX: toLX(sc(36)),
        maxX: toLX(sc(124)),
        minZ: toLZ(sc(18)),
        maxZ: toLZ(sc(132)),
      }),
    }),
  ]),
});

// WaterLayout v2: timber horse-watering trough + raised water-cask spout


// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_wagon_tailgate',
    node: 'west_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(sc(24)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    position: Object.freeze([toLX(sc(24)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    rangeRad: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'east_wagon_tailgate',
    node: 'east_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(sc(136)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    position: Object.freeze([toLX(sc(136)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    rangeRad: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'camp_hearth_cauldron',
    node: 'camp_hearth_cauldron',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(MID_X), toLY(DECK_Y + sc(21)), toLZ(sc(86))]),
    position: Object.freeze([toLX(MID_X), toLY(DECK_Y + sc(21)), toLZ(sc(86))]),
    amplitudeRad: 0.08,
    speed: 0.7,
  }),
  Object.freeze({
    id: 'caravan_camp_vane',
    node: 'caravan_camp_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(sc(35))]),
    position: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(sc(35))]),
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
      'sock_trade_counter',
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(56)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(48)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(58)),
    ),
    makeSocket(
      'sock_cargo_vault',
      toLX(sc(56)), toLY(DECK_Y + 1), toLZ(sc(44)),
      toLX(sc(52)), toLY(DECK_Y + 1), toLZ(sc(34)),
      toLX(sc(56)), toLY(DECK_Y + 1), toLZ(sc(46)),
    ),
    makeSocket(
      'sock_west_tailgate',
      toLX(sc(24)), toLY(DECK_Y + 1), toLZ(sc(56)),
      toLX(sc(24)), toLY(DECK_Y + 1), toLZ(sc(62)),
      toLX(sc(24)), toLY(DECK_Y + 1), toLZ(sc(54)),
      'west_wagon_tailgate',
    ),
    makeSocket(
      'sock_east_tailgate',
      toLX(sc(136)), toLY(DECK_Y + 1), toLZ(sc(56)),
      toLX(sc(136)), toLY(DECK_Y + 1), toLZ(sc(62)),
      toLX(sc(136)), toLY(DECK_Y + 1), toLZ(sc(54)),
      'east_wagon_tailgate',
    ),
    makeSocket(
      'sock_watering_trough',
      toLX(sc(92)), toLY(DECK_Y + 1), toLZ(sc(106)),
      toLX(sc(97)), toLY(DECK_Y + 1), toLZ(sc(106)),
      toLX(sc(90)), toLY(DECK_Y + 1), toLZ(sc(106)),
    ),
    makeSocket(
      'sock_campfire_hearth',
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(98)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(92)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(sc(100)),
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_trade_counter',
      kind: 'counter',
      socket: 'sock_trade_counter',
      at: Object.freeze([toLX(MID_X), toLY(DECK_Y + sc(10)), toLZ(sc(44))]),
    }),
    Object.freeze({
      id: 'port_caravan_cargo',
      kind: 'storage',
      socket: 'sock_cargo_vault',
      at: Object.freeze([toLX(sc(48)), toLY(DECK_Y + sc(8)), toLZ(sc(30))]),
      accepts: Object.freeze(['cargo', 'spice', 'crate', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_west_wagon_door',
      kind: 'door',
      socket: 'sock_west_tailgate',
      node: 'west_wagon_tailgate',
      at: Object.freeze([toLX(sc(24)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    }),
    Object.freeze({
      id: 'port_east_wagon_hatch',
      kind: 'control',
      socket: 'sock_east_tailgate',
      node: 'east_wagon_tailgate',
      at: Object.freeze([toLX(sc(136)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    }),
    Object.freeze({
      id: 'port_horse_trough',
      kind: 'water',
      socket: 'sock_watering_trough',
      at: Object.freeze([toLX(sc(107)), toLY(DECK_Y + sc(6)), toLZ(sc(106))]),
    }),
    Object.freeze({
      id: 'port_campfire_hearth',
      kind: 'light',
      socket: 'sock_campfire_hearth',
      at: Object.freeze([toLX(MID_X), toLY(DECK_Y + sc(6)), toLZ(sc(86))]),
    }),
  ]),
});

function buildCampGroundHearthAndArch(g) {
  // Full-perimeter compacted-earth & cobble camp base (y = 0..DECK_Y)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_EARTH, MAT_STONE);
  // Central cobble trade lane from South entrance archway to Trading Pavilion
  g.box(sc(60), DECK_Y, sc(54), sc(100), DECK_Y, sc(141), PAINT_COBBLE, MAT_STONE);

  // Low fieldstone & timber perimeter hitching fence (North, West, East, and South flanks)
  const fenceTop = DECK_Y + sc(6);
  g.box(sc(8), DECK_Y + 1, sc(7), sc(151), fenceTop, sc(10), PAINT_FIELD, MAT_STONE);
  for (const fx of [sc(8), sc(149)]) {
    g.box(fx, DECK_Y + 1, sc(10), fx + 3, fenceTop, sc(138), PAINT_FIELD, MAT_STONE);
  }
  g.box(sc(8), DECK_Y + 1, sc(136), sc(56), fenceTop, sc(139), PAINT_FIELD, MAT_STONE);
  g.box(sc(104), DECK_Y + 1, sc(136), sc(151), fenceTop, sc(139), PAINT_FIELD, MAT_STONE);

  // South (+Z) Timber Caravan Entrance Archway (3.80m clear opening) + ArchitecturalRelief
  const archZ0 = sc(134);
  const archZ1 = sc(140);
  const archSpring = DECK_Y + sc(22);
  const archBeamY = DECK_Y + sc(32);
  for (const ax of [sc(56), sc(101)]) {
    g.box(ax, DECK_Y + 1, archZ0, ax + sc(3), DECK_Y + sc(8), archZ1, PAINT_FIELD, MAT_STONE);
    g.box(ax + 1, DECK_Y + sc(9), sc(136), ax + sc(3) - 1, DECK_Y + sc(34), sc(138), PAINT_OAK, MAT_WOOD);
  }
  // 6.25cm steppedPier & archRing relief on the South entrance archway
  const archStamp = wallFrame(g, 'front', archZ1);
  for (const pc of [sc(58), sc(103)]) {
    steppedPier(archStamp, {
      center: pc,
      base: DECK_Y + 1,
      spring: archBeamY,
      half: 3,
      stone: PAINT_OAK,
      trim: PAINT_STONE,
    });
  }
  archRing(archStamp, {
    center: MID_X,
    spring: archSpring,
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: PAINT_OAK,
    joint: PAINT_IRON,
    key: PAINT_BRASS,
  });

  // Archway crossbeam & pitched copper-tile lintel hood
  g.box(sc(54), archBeamY, sc(135), sc(106), DECK_Y + sc(35), sc(139), PAINT_OAK, MAT_WOOD);
  g.box(sc(52), DECK_Y + sc(36), archZ0, sc(108), DECK_Y + sc(38), archZ1, PAINT_TILE, MAT_STONE);
  g.box(sc(55), DECK_Y + sc(39), sc(135), sc(105), DECK_Y + sc(40), sc(139), PAINT_TILE, MAT_STONE);
  g.box(sc(77), DECK_Y + sc(33), sc(139), sc(83), DECK_Y + sc(37), sc(141), PAINT_BRASS, MAT_METAL);
  // Twin hanging gatehouse lanterns (4x4x4 emissive_glow attached via iron rods to crossbeam)
  for (const lx of [sc(63), sc(97)]) {
    g.box(lx, DECK_Y + sc(28), sc(137), lx + 1, archBeamY, sc(137), PAINT_IRON, MAT_METAL);
    g.box(lx - 1, DECK_Y + sc(25), sc(136), lx + 2, DECK_Y + sc(27), sc(138), PAL.lanternGlow, MAT_GLOW);
  }

  // Central Courtyard Stone Campfire Hearth Ring & Iron Tripod (cx = MID_X, cz = sc(86))
  const hZ = sc(86);
  const hRMin = 5.2 * S;
  const hRMax = 8.2 * S;
  for (let x = sc(72); x <= sc(88); x += 1) {
    for (let z = sc(78); z <= sc(94); z += 1) {
      const r = Math.hypot(x - MID_X, z - hZ);
      if (r >= hRMin && r <= hRMax) {
        g.box(x, DECK_Y + 1, z, x, DECK_Y + sc(4), z, PAINT_FIELD, MAT_STONE);
      }
    }
  }
  // Glowing hearth ember bed (emissive_glow seated on camp ground)
  g.box(sc(78), DECK_Y + 1, sc(84), sc(82), DECK_Y + sc(2), sc(88), PAL.emberGlow, MAT_GLOW);
  // Forged-iron tripod legs converging at apex
  const tripodSteps = sc(18);
  for (const [lx, lz] of [[sc(73), sc(81)], [sc(87), sc(81)], [MID_X, sc(93)]]) {
    for (let s = 0; s <= tripodSteps; s += 1) {
      const t = s / tripodSteps;
      const px = Math.round(lx + (MID_X - lx) * t);
      const py = DECK_Y + sc(4) + s;
      const pz = Math.round(lz + (hZ - lz) * t);
      g.box(px, py, pz, px + 1, py, pz + 1, PAINT_IRON, MAT_METAL);
    }
  }
  g.box(MID_X - 1, DECK_Y + sc(22), hZ - 1, MID_X + 1, DECK_Y + sc(23), hZ + 1, PAINT_BRASS, MAT_METAL);

  // East-Court Timber Horse-Watering Trough & Raised Water Cask
  g.box(sc(96), DECK_Y + 1, sc(98), sc(118), DECK_Y + sc(7), sc(114), PAINT_OAK, MAT_WOOD);
  g.clearBox(sc(98), DECK_Y + sc(2), sc(100), sc(116), DECK_Y + sc(8), sc(112));
  // [dry-container] static water_surface voxel removed
  // Raised water barrel stand & brass spout on East end of trough
  g.box(sc(117), DECK_Y + 1, sc(103), sc(122), DECK_Y + sc(7), sc(109), PAINT_OAK, MAT_WOOD);
  g.box(sc(117), DECK_Y + sc(8), sc(103), sc(122), DECK_Y + sc(15), sc(109), PAINT_CEDAR, MAT_WOOD);
  g.box(sc(117), DECK_Y + sc(9), sc(103), sc(122), DECK_Y + sc(10), sc(109), PAINT_IRON, MAT_METAL);
  g.box(sc(117), DECK_Y + sc(13), sc(103), sc(122), DECK_Y + sc(14), sc(109), PAINT_IRON, MAT_METAL);
  g.box(sc(115), DECK_Y + sc(10), sc(105), sc(117), DECK_Y + sc(11), sc(107), PAINT_BRASS, MAT_METAL);

  // West-Court Timber Hitching Rail & Stacked Trade Crates
  g.box(sc(46), DECK_Y + 1, sc(104), sc(54), DECK_Y + sc(8), sc(112), PAINT_PINE, MAT_WOOD);
  g.box(sc(47), DECK_Y + sc(9), sc(105), sc(53), DECK_Y + sc(14), sc(111), PAINT_CRIMSON, MAT_WOOD);
}

function carvePavilionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe4a6 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  if (isSide) {
    g.clearBox(plane - 4, v0, u0, plane + 4, v1, u1);
    g.box(plane - 2, v0 - 3, u0 - 3, plane + outSign * 3, v0 - 1, u1 + 3, PAINT_OAK, MAT_WOOD);
    g.box(plane - 2, v1 + 1, u0 - 3, plane + outSign * 3, v1 + 3, u1 + 3, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u0 - 2, plane + outSign * 2, v1, u0 - 1, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign * 2, v1, u1 + 2, PAINT_OAK, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 4, u1, v1, plane + 4);
    g.box(u0 - 3, v0 - 3, plane - 2, u1 + 3, v0 - 1, plane + outSign * 3, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 3, v1 + 1, plane - 2, u1 + 3, v1 + 3, plane + outSign * 3, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 2, v0, plane, u0 - 1, v1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 2, v1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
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

function buildTradingPavilion(g, glassPanes) {
  // North Double-Tiered Caravan Trading Pavilion
  const pavX0 = sc(34);
  const pavX1 = sc(126);
  const pavZ0 = sc(14);
  const pavZ1 = sc(56);
  g.box(pavX0, DECK_Y + 1, pavZ0, pavX1, DECK_Y + sc(10), pavZ1, PAINT_STONE, MAT_STONE);
  g.box(pavX0, DECK_Y + sc(11), pavZ0, pavX1, EAVES_Y, pavZ1, PAINT_CEDAR, MAT_WOOD);
  // Hollow walkable 1F trading hall
  g.clearBox(sc(38), DECK_Y + 1, sc(18), sc(122), EAVES_Y - 3, sc(52));

  // Wide Open South (+Z) Pavilion Colonnade Entrance
  g.clearBox(sc(46), DECK_Y + 1, sc(51), sc(114), DECK_Y + sc(30), sc(58));
  // Supporting oak colonnade posts framing the wide South opening
  for (const px of [sc(34), sc(44), sc(66), sc(94), sc(116), sc(124)]) {
    g.box(px, DECK_Y + 1, sc(54), px + 3, EAVES_Y, sc(57), PAINT_OAK, MAT_WOOD);
    g.box(px, DECK_Y + 1, sc(13), px + 3, EAVES_Y, sc(15), PAINT_OAK, MAT_WOOD);
  }
  // Eaves beam cornice
  g.box(sc(32), EAVES_Y - 3, sc(12), sc(128), EAVES_Y, sc(58), PAINT_OAK, MAT_WOOD);

  // 6.25cm ArchitecturalRelief on Pavilion South, North, West, East facades
  const frontStamp = wallFrame(g, 'front', pavZ1);
  for (const pc of [sc(45), sc(67), sc(95), sc(117)]) {
    steppedPier(frontStamp, {
      center: pc,
      base: DECK_Y + 1,
      spring: EAVES_Y - 5,
      half: 2,
      stone: PAINT_OAK,
      trim: PAINT_STONE,
    });
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: DECK_Y + sc(20),
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: PAINT_OAK,
    joint: PAINT_IRON,
    key: PAINT_BRASS,
  });

  const rearStamp = wallFrame(g, 'rear', pavZ0);
  for (const pc of [sc(36), sc(66), sc(95), sc(124)]) {
    steppedPier(rearStamp, {
      center: pc,
      base: DECK_Y + 1,
      spring: EAVES_Y - 5,
      half: 2,
      stone: PAINT_STONE,
      trim: PAINT_OAK,
    });
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: sc(29),
    radius: sc(6),
    thickness: 2,
    depth: 2,
    stone: PAINT_STONE,
    joint: PAINT_FIELD,
    key: PAINT_BRASS,
  });

  // Recessed Mullion Wind-Screen Windows on North, West, East facades (7 panes)
  const wV0 = sc(17);
  const wV1 = sc(30);
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: sc(46), u1: sc(58), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: sc(74), u1: sc(86), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: sc(102), u1: sc(114), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'left', plane: sc(35), u0: sc(24), u1: sc(36), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'left', plane: sc(35), u0: sc(40), u1: sc(48), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'right', plane: sc(125), u0: sc(24), u1: sc(36), v0: wV0, v1: wV1 });
  carvePavilionWindow(g, glassPanes, { face: 'right', plane: sc(125), u0: sc(40), u1: sc(48), v0: wV0, v1: wV1 });

  // Fixed Trading Pavilion Counter, Spice Sacks & Cargo Crates inside
  g.box(sc(66), DECK_Y + 1, sc(38), sc(94), DECK_Y + sc(9), sc(44), PAINT_OAK, MAT_WOOD);
  g.box(sc(65), DECK_Y + sc(10), sc(37), sc(95), DECK_Y + sc(10) + 1, sc(45), PAINT_PINE, MAT_WOOD);
  g.box(sc(42), DECK_Y + 1, sc(22), sc(54), DECK_Y + sc(10), sc(34), PAINT_PINE, MAT_WOOD);
  g.box(sc(106), DECK_Y + 1, sc(22), sc(118), DECK_Y + sc(11), sc(34), PAINT_CRIMSON, MAT_WOOD);
  // Pavilion interior hanging lantern (emissive_glow with iron chain to ceiling)
  g.box(MID_X, EAVES_Y - 3, sc(35), MID_X + 1, EAVES_Y, sc(35), PAINT_IRON, MAT_METAL);
  g.box(MID_X - 2, EAVES_Y - 7, sc(34), MID_X + 2, EAVES_Y - 4, sc(36), PAL.lanternGlow, MAT_GLOW);

  // Watertight Lower Terracotta-Tile Hipped Roof (solid attic core above EAVES_Y..CUPOLA_Y)
  const lowerH = CUPOLA_Y - EAVES_Y;
  for (let dy = 0; dy <= lowerH; dy += 2) {
    const t = dy / lowerH;
    const ix = Math.floor(t * sc(28));
    const iz = Math.floor(t * sc(16));
    const x0 = sc(28) + ix;
    const x1 = sc(132) - ix;
    const z0 = sc(8) + iz;
    const z1 = sc(62) - iz;
    const ry = EAVES_Y + dy;
    const ryTop = Math.min(CUPOLA_Y, ry + 1);
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_TILE : PAINT_CRIMSON;
    g.box(x0, ry, z0, x1, ryTop, z1, colFn, MAT_STONE);
    // Copper hip-rafter ribs
    if (x1 - x0 > 10 && z1 - z0 > 6) {
      g.box(x0, ry, z0, x0 + 2, ryTop, z0 + 2, PAINT_COPPER, MAT_METAL);
      g.box(x1 - 2, ry, z0, x1, ryTop, z0 + 2, PAINT_COPPER, MAT_METAL);
      g.box(x0, ry, z1 - 2, x0 + 2, ryTop, z1, PAINT_COPPER, MAT_METAL);
      g.box(x1 - 2, ry, z1 - 2, x1, ryTop, z1, PAINT_COPPER, MAT_METAL);
    }
  }

  // Clerestory Lantern Cupola
  const cupTop = CUPOLA_Y + sc(10);
  for (const [cx, cz] of [[sc(65), sc(26)], [sc(94), sc(26)], [sc(65), sc(43)], [sc(94), sc(43)]]) {
    g.box(cx, CUPOLA_Y + 1, cz, cx + 2, cupTop, cz + 2, PAINT_OAK, MAT_WOOD);
  }
  // Glowing Cupola Beacon Core (emissive_glow on solid pedestal)
  g.box(sc(77), CUPOLA_Y + 1, sc(32), sc(83), CUPOLA_Y + sc(3), sc(38), PAINT_BRASS, MAT_METAL);
  g.box(sc(78), CUPOLA_Y + sc(4), sc(33), sc(82), CUPOLA_Y + sc(8), sc(37), PAL.lanternGlow, MAT_GLOW);

  // Upper Copper-Tile Cupola Roof (solid core)
  const capH = ROOF_TOP - cupTop;
  for (let dy = 0; dy <= capH; dy += 2) {
    const t = dy / capH;
    const ix = Math.floor(t * sc(17));
    const iz = Math.floor(t * sc(11));
    const ry = cupTop + dy;
    const ryTop = Math.min(ROOF_TOP, ry + 1);
    g.box(sc(61) + ix, ry, sc(22) + iz, sc(99) - ix, ryTop, sc(48) - iz, PAINT_COPPER, MAT_METAL);
  }
  // Central brass finial mast supporting rotating caravan wind vane
  g.box(MID_X - 1, ROOF_TOP + 1, sc(34), MID_X + 1, VANE_Y, sc(36), PAINT_BRASS, MAT_METAL);
}

function buildMerchantWagon(g, glassPanes, opts) {
  const { cxRaw, stripeCrimson } = opts;
  const cx = sc(cxRaw);
  const x0 = sc(cxRaw - 10);
  const x1 = sc(cxRaw + 10);
  const z0 = sc(64);
  const z1 = sc(116);

  // 4 Spoked Oak Wheels with Iron Rims grounded on DECK_Y + 1 (front & rear axles)
  for (const wzRaw of [74, 106]) {
    const wz = sc(wzRaw);
    g.box(x0 - 3, DECK_Y + sc(5), wz - 1, x1 + 3, DECK_Y + sc(7), wz + 1, PAINT_IRON, MAT_METAL);
    for (const wx of [x0 - 3, x1 + 1]) {
      g.box(wx, DECK_Y + 1, wz - sc(5), wx + 2, DECK_Y + sc(11), wz + sc(5), PAINT_OAK, MAT_WOOD);
      g.box(wx, DECK_Y + sc(4), wz - sc(2), wx + 2, DECK_Y + sc(8), wz + sc(2), PAINT_IRON, MAT_METAL);
    }
  }

  // Forward Draft Shafts extending South (+Z) with ground support prop
  for (const sx of [cx - sc(5), cx + sc(4)]) {
    g.box(sx, DECK_Y + sc(7), z1, sx + 2, DECK_Y + sc(8), z1 + sc(12), PAINT_OAK, MAT_WOOD);
    g.box(sx, DECK_Y + 1, z1 + sc(10), sx + 2, DECK_Y + sc(7), z1 + sc(11), PAINT_OAK, MAT_WOOD);
  }

  // Timber Coach Chassis & Side Walls
  g.box(x0, DECK_Y + sc(8), z0, x1, DECK_Y + sc(22), z1, PAINT_CEDAR, MAT_WOOD);
  g.clearBox(x0 + 3, DECK_Y + sc(10), z0 - 1, x1 - 3, DECK_Y + sc(22), z1 - 3);
  // Iron corner straps & brass trim rails
  g.box(x0 - 1, DECK_Y + sc(8), z0, x1 + 1, DECK_Y + sc(10), z1, PAINT_OAK, MAT_WOOD);
  g.box(x0 - 1, DECK_Y + sc(21), z0, x1 + 1, DECK_Y + sc(22), z1, PAINT_IRON, MAT_METAL);

  // Side Glazed Coach Windows (2 per wagon = 4 panes total)
  const wPlaneLeft = x0;
  const wPlaneRight = x1;
  g.clearBox(wPlaneLeft - 2, DECK_Y + sc(13), sc(84), wPlaneLeft + 3, DECK_Y + sc(19), sc(96));
  g.clearBox(wPlaneRight - 3, DECK_Y + sc(13), sc(84), wPlaneRight + 2, DECK_Y + sc(19), sc(96));
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLX(wPlaneLeft + 0.5), toLY(DECK_Y + sc(16.5)), toLZ(sc(90.5))]),
      size: Object.freeze([1.2, 0.7]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(wPlaneRight + 0.5), toLY(DECK_Y + sc(16.5)), toLZ(sc(90.5))]),
      size: Object.freeze([1.2, 0.7]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
  );

  // Watertight Arched Ribbed Canvas Canopy (solid arch shell)
  const archH = sc(16);
  for (let dy = 0; dy <= archH; dy += 2) {
    const t = dy / archH;
    const halfW = Math.max(3, Math.round(sc(11) * Math.cos(t * Math.PI * 0.48)));
    const ry = DECK_Y + sc(22) + dy;
    const ryTop = Math.min(DECK_Y + sc(38), ry + 1);
    const colFn = (stripeCrimson && ((dy >> 1) % 2 === 1))
      ? PAINT_CRIMSON
      : (((dy >> 1) % 2 === 0) ? PAINT_CANVAS : PAINT_CANVAS_SH);
    g.box(cx - halfW, ry, z0 - 1, cx + halfW, ryTop, z1 + 1, colFn, MAT_WOOD);
    // Dark oak rib hoops along canopy length
    for (const rz of [sc(68), sc(82), sc(96), sc(110)]) {
      g.box(cx - halfW, ry, rz, cx + halfW, ryTop, rz + 1, PAINT_OAK, MAT_WOOD);
    }
  }

  // Front Coach Lantern (emissive_glow mounted via iron bracket on front of wagon)
  g.box(cx, DECK_Y + sc(18), z1 + 1, cx + 1, DECK_Y + sc(19), z1 + sc(4), PAINT_IRON, MAT_METAL);
  g.box(cx - 2, DECK_Y + sc(15), z1 + sc(2), cx + 2, DECK_Y + sc(17), z1 + sc(4), PAL.lanternGlow, MAT_GLOW);
}

function buildClothParts() {
  return Object.freeze([
    // South archway banners
    Object.freeze({
      position: Object.freeze([toLX(sc(55)), toLY(sc(32)), toLZ(sc(140.2))]),
      size: Object.freeze([0.7, 1.7]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonTrade,
      pin: 'top',
      amplitude: 0.065,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(sc(105)), toLY(sc(32)), toLZ(sc(140.2))]),
      size: Object.freeze([0.7, 1.7]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.065,
      phase: 0.7,
    }),
    // Trading pavilion South colonnade pennants
    Object.freeze({
      position: Object.freeze([toLX(sc(45)), toLY(sc(34)), toLZ(sc(58.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(sc(67)), toLY(sc(34)), toLZ(sc(58.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLX(sc(95)), toLY(sc(34)), toLZ(sc(58.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonTrade,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(sc(117)), toLY(sc(34)), toLZ(sc(58.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 3.5,
    }),
    // Wagon side merchant guild flags
    Object.freeze({
      position: Object.freeze([toLX(sc(36.2)), toLY(sc(28)), toLZ(sc(90))]),
      size: Object.freeze([0.7, 1.3]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.055,
      phase: 4.2,
    }),
    Object.freeze({
      position: Object.freeze([toLX(sc(123.8)), toLY(sc(28)), toLZ(sc(90))]),
      size: Object.freeze([0.7, 1.3]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: PAL.crimsonTrade,
      pin: 'top',
      amplitude: 0.055,
      phase: 4.9,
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

  // 1 & 2. Hinged Oak Wagon Tailgates (pivot at bottom hinge y = 0, extending up +Y)
  const buildTailgate = () => buildLocalSubmeshBuffers(29, 19, 6, 14.5, 0, 3, (sg) => {
    sg.box(2, 0, 2, 26, 16, 3, PAINT_OAK, MAT_WOOD);
    sg.box(2, 3, 1, 26, 5, 4, PAINT_IRON, MAT_METAL);
    sg.box(2, 13, 1, 26, 15, 4, PAINT_IRON, MAT_METAL);
    sg.box(13, 8, 1, 15, 10, 4, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 3. Oscillating Iron Stew Cauldron hanging from Tripod Apex (pivot at top hook y = 22)
  const cauldronBufs = buildLocalSubmeshBuffers(16, 26, 16, 8, 22, 8, (sg) => {
    sg.box(7, 11, 7, 8, 22, 8, PAINT_IRON, MAT_METAL);
    sg.box(3, 2, 3, 13, 10, 13, PAINT_IRON, MAT_METAL);
    sg.box(5, 10, 5, 11, 10, 11, PAINT_CRIMSON, MAT_STONE);
  }, isLod1);

  // 4. Summit Brass Caravan Wind Vane (pivot at cupola finial tip)
  const vaneBufs = buildLocalSubmeshBuffers(22, 10, 6, 11, 2, 3, (sg) => {
    sg.box(2, 3, 2, 19, 5, 3, PAINT_BRASS, MAT_METAL);
    sg.box(16, 2, 2, 19, 6, 3, PAINT_BRASS, MAT_METAL);
    sg.box(2, 2, 2, 5, 6, 3, PAINT_IRON, MAT_METAL);
  }, isLod1);

  const defs = [
    { kp: kineticParts[0], buffers: buildTailgate() },
    { kp: kineticParts[1], buffers: buildTailgate() },
    { kp: kineticParts[2], buffers: cauldronBufs },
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
    id: "caravan_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1399,
    spillRimY: 1.15,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "caravan_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.75,
          y: 1.15,
          z: 3.2188,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.475,
      }),
      Object.freeze({
        id: "caravan_watering_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.75,
          y: 1.3,
          z: 2.775,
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
    id: "caravan_watering_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.75,
      y: 1.4,
      z: 3.2188,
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

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildCampGroundHearthAndArch(g);
  buildTradingPavilion(g, glassPanes);
  buildMerchantWagon(g, glassPanes, { cxRaw: 24, stripeCrimson: false });
  buildMerchantWagon(g, glassPanes, { cxRaw: 136, stripeCrimson: true });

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

function __m18RawBuildVisual(ctx = {}) {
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.25,9.25,14],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.1,"hz":5.6,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function buildVisual(ctx = {}) { return __m18SanitizeHandle(__m18RawBuildVisual(ctx)); }
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'caravan_camp_south_archway',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

