/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4s2_twin_wagon_caravan_camp.js
 * Phase 4 (Wave P4B03 Seat neon04) Complex Precinct Upgrade Module:
 * `c9_blp_twin_wagon_caravan_camp` (Twin-Wagon Caravan Camp / 双篷车行商营)
 *
 * Complex Precinct Architecture & Craft Systems:
 *  1. Grounded Compacted-Earth & Cobble Caravan Camp Apron (y = 0..4, flush bufMinY === 0):
 *     Full-perimeter camp base with timber hitching rails, cargo crates, and an unobstructed
 *     South (+Z) timber caravan entrance archway flanked by hanging camp lanterns.
 *  2. North Double-Tiered Timber Trading Pavilion (x = 34..126, z = 14..56):
 *     Stone foundation plinth, dark-oak corner columns, recessed mullion wind-screen windows
 *     (`glassPanes`), carved merchant ledger counter, spice sacks, watertight terracotta-and-copper
 *     double-tiered hipped roof with illuminated clerestory cupola (`emissive_glow`) and rotating
 *     brass caravan wind-vane (`caravan_camp_vane`).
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

export const entryId = 'c9_blp_twin_wagon_caravan_camp';

const VS = 0.1; // 0.10m per voxel -> 15.2m x 9.6m x 14.0m caravan camp precinct
const DIM_X = 160;
const DIM_Y = 104;
const DIM_Z = 148;

// Exact occupied outer bounds: x = 4..155, y = 0..95, z = 4..143
const OCC_MIN_X = 4;
const OCC_MAX_X = 155;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 143;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 80.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 74.0

// Key structural elevations (voxels)
const DECK_Y = 4; // 0.40m compacted earth & cobble camp yard
const EAVES_Y = 42; // 4.20m trading pavilion eaves plate
const CUPOLA_Y = 66; // 6.60m clerestory cupola sill
const ROOF_TOP = 88; // 8.80m cupola peak
const VANE_Y = 92; // 9.20m wind-vane pivot

// Main camp compound envelope
const PLAN_A = 12;
const PLAN_B = 148;
const PLAN_C = 14;
const PLAN_D = 138;
const MID_X = 80;

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_WATER = 'water_surface';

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
    x: toLX(80),
    y: toLY(DECK_Y + 1),
    z: toLZ(136),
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
        minX: toLX(36),
        maxX: toLX(124),
        minZ: toLZ(18),
        maxZ: toLZ(132),
      }),
    }),
  ]),
});

// WaterLayout v2: timber horse-watering trough (x = 98..116, z = 100..112) + raised water-cask spout
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'caravan_watering_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(98), toLZ(100)]),
        Object.freeze([toLX(116), toLZ(100)]),
        Object.freeze([toLX(116), toLZ(112)]),
        Object.freeze([toLX(98), toLZ(112)]),
      ]),
      bottomY: 0.5,
      levelY: 0.92,
      rimY: 1.15,
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'water_cask_spout',
      kind: 'pour',
      source: Object.freeze([toLX(116), 1.45, toLZ(106)]),
      receiver: 'caravan_watering_trough',
      landingXZ: Object.freeze([toLX(111), toLZ(106)]),
      widthM: 0.22,
    }),
  ]),
});

// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_wagon_tailgate',
    node: 'west_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(24), toLY(DECK_Y + 8), toLZ(64)]),
    position: Object.freeze([toLX(24), toLY(DECK_Y + 8), toLZ(64)]),
    rangeRad: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'east_wagon_tailgate',
    node: 'east_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(136), toLY(DECK_Y + 8), toLZ(64)]),
    position: Object.freeze([toLX(136), toLY(DECK_Y + 8), toLZ(64)]),
    rangeRad: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'camp_hearth_cauldron',
    node: 'camp_hearth_cauldron',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(80), toLY(DECK_Y + 21), toLZ(86)]),
    position: Object.freeze([toLX(80), toLY(DECK_Y + 21), toLZ(86)]),
    amplitudeRad: 0.08,
    speed: 0.7,
  }),
  Object.freeze({
    id: 'caravan_camp_vane',
    node: 'caravan_camp_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(80), toLY(VANE_Y), toLZ(35)]),
    position: Object.freeze([toLX(80), toLY(VANE_Y), toLZ(35)]),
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
      toLX(80), toLY(DECK_Y + 1), toLZ(56),
      toLX(80), toLY(DECK_Y + 1), toLZ(48),
      toLX(80), toLY(DECK_Y + 1), toLZ(58),
    ),
    makeSocket(
      'sock_cargo_vault',
      toLX(56), toLY(DECK_Y + 1), toLZ(44),
      toLX(52), toLY(DECK_Y + 1), toLZ(34),
      toLX(56), toLY(DECK_Y + 1), toLZ(46),
    ),
    makeSocket(
      'sock_west_tailgate',
      toLX(24), toLY(DECK_Y + 1), toLZ(56),
      toLX(24), toLY(DECK_Y + 1), toLZ(62),
      toLX(24), toLY(DECK_Y + 1), toLZ(54),
      'west_wagon_tailgate',
    ),
    makeSocket(
      'sock_east_tailgate',
      toLX(136), toLY(DECK_Y + 1), toLZ(56),
      toLX(136), toLY(DECK_Y + 1), toLZ(62),
      toLX(136), toLY(DECK_Y + 1), toLZ(54),
      'east_wagon_tailgate',
    ),
    makeSocket(
      'sock_watering_trough',
      toLX(92), toLY(DECK_Y + 1), toLZ(106),
      toLX(97), toLY(DECK_Y + 1), toLZ(106),
      toLX(90), toLY(DECK_Y + 1), toLZ(106),
    ),
    makeSocket(
      'sock_campfire_hearth',
      toLX(80), toLY(DECK_Y + 1), toLZ(98),
      toLX(80), toLY(DECK_Y + 1), toLZ(92),
      toLX(80), toLY(DECK_Y + 1), toLZ(100),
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
      at: Object.freeze([toLX(80), toLY(DECK_Y + 10), toLZ(44)]),
    }),
    Object.freeze({
      id: 'port_caravan_cargo',
      kind: 'storage',
      socket: 'sock_cargo_vault',
      at: Object.freeze([toLX(48), toLY(DECK_Y + 8), toLZ(30)]),
      accepts: Object.freeze(['cargo', 'spice', 'crate', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_west_wagon_door',
      kind: 'door',
      socket: 'sock_west_tailgate',
      node: 'west_wagon_tailgate',
      at: Object.freeze([toLX(24), toLY(DECK_Y + 8), toLZ(64)]),
    }),
    Object.freeze({
      id: 'port_east_wagon_hatch',
      kind: 'control',
      socket: 'sock_east_tailgate',
      node: 'east_wagon_tailgate',
      at: Object.freeze([toLX(136), toLY(DECK_Y + 8), toLZ(64)]),
    }),
    Object.freeze({
      id: 'port_horse_trough',
      kind: 'water',
      socket: 'sock_watering_trough',
      at: Object.freeze([toLX(107), toLY(DECK_Y + 6), toLZ(106)]),
    }),
    Object.freeze({
      id: 'port_campfire_hearth',
      kind: 'light',
      socket: 'sock_campfire_hearth',
      at: Object.freeze([toLX(80), toLY(DECK_Y + 6), toLZ(86)]),
    }),
  ]),
});

function buildCampGroundHearthAndArch(g) {
  // Full-perimeter compacted-earth & cobble camp base (y = 0..DECK_Y, exact bounds 4..155, 4..143)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_EARTH, MAT_STONE);
  // Central cobble trade lane from South entrance archway (z = 143) to Trading Pavilion (z = 56)
  g.box(60, DECK_Y, 54, 100, DECK_Y, 141, PAINT_COBBLE, MAT_STONE);

  // Low fieldstone & timber perimeter hitching fence (North, West, East, and South flanks)
  g.box(8, DECK_Y + 1, 7, 151, DECK_Y + 6, 10, PAINT_FIELD, MAT_STONE);
  for (const fx of [8, 149]) {
    g.box(fx, DECK_Y + 1, 10, fx + 2, DECK_Y + 6, 138, PAINT_FIELD, MAT_STONE);
  }
  g.box(8, DECK_Y + 1, 136, 56, DECK_Y + 6, 139, PAINT_FIELD, MAT_STONE);
  g.box(104, DECK_Y + 1, 136, 151, DECK_Y + 6, 139, PAINT_FIELD, MAT_STONE);

  // South (+Z) Timber Caravan Entrance Archway (x = 56..104, z = 135..140, 3.80m clear opening)
  for (const ax of [56, 101]) {
    g.box(ax, DECK_Y + 1, 134, ax + 3, DECK_Y + 8, 140, PAINT_FIELD, MAT_STONE);
    g.box(ax + 1, DECK_Y + 9, 136, ax + 2, DECK_Y + 34, 138, PAINT_OAK, MAT_WOOD);
  }
  // Archway crossbeam & pitched copper-tile lintel hood (y = 37..44)
  g.box(54, DECK_Y + 32, 135, 106, DECK_Y + 35, 139, PAINT_OAK, MAT_WOOD);
  g.box(52, DECK_Y + 36, 134, 108, DECK_Y + 38, 140, PAINT_TILE, MAT_STONE);
  g.box(55, DECK_Y + 39, 135, 105, DECK_Y + 40, 139, PAINT_TILE, MAT_STONE);
  g.box(77, DECK_Y + 33, 139, 83, DECK_Y + 37, 141, PAINT_BRASS, MAT_METAL);
  // Twin hanging gatehouse lanterns (3x3x3 emissive_glow attached via iron rods to crossbeam)
  for (const lx of [63, 97]) {
    g.box(lx, DECK_Y + 28, 137, lx, DECK_Y + 32, 137, PAINT_IRON, MAT_METAL);
    g.box(lx - 1, DECK_Y + 25, 136, lx + 1, DECK_Y + 27, 138, PAL.lanternGlow, MAT_GLOW);
  }

  // Central Courtyard Stone Campfire Hearth Ring & Iron Tripod (cx = 80, cz = 86)
  for (let x = 72; x <= 88; x += 1) {
    for (let z = 78; z <= 94; z += 1) {
      const r = Math.hypot(x - 80, z - 86);
      if (r >= 5.2 && r <= 8.2) {
        g.box(x, DECK_Y + 1, z, x, DECK_Y + 4, z, PAINT_FIELD, MAT_STONE);
      }
    }
  }
  // Glowing hearth ember bed (5x2x5 emissive_glow seated on camp ground)
  g.box(78, DECK_Y + 1, 84, 82, DECK_Y + 2, 88, PAL.emberGlow, MAT_GLOW);
  // Forged-iron tripod legs converging at apex (80, DECK_Y + 22, 86)
  for (const [lx, lz] of [[73, 81], [87, 81], [80, 93]]) {
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const px = Math.round(lx + (80 - lx) * t);
      const py = DECK_Y + 4 + s;
      const pz = Math.round(lz + (86 - lz) * t);
      g.box(px, py, pz, px + 1, py, pz + 1, PAINT_IRON, MAT_METAL);
    }
  }
  g.box(79, DECK_Y + 22, 85, 81, DECK_Y + 23, 87, PAINT_BRASS, MAT_METAL);

  // East-Court Timber Horse-Watering Trough (x = 96..118, z = 98..114) & Raised Water Cask
  g.box(96, DECK_Y + 1, 98, 118, DECK_Y + 7, 114, PAINT_OAK, MAT_WOOD);
  g.clearBox(98, DECK_Y + 2, 100, 116, DECK_Y + 8, 112);
  g.box(98, DECK_Y + 2, 100, 116, DECK_Y + 5, 112, PAL.troughWater, MAT_WATER);
  // Raised water barrel stand & brass spout on East end of trough (x = 117..122, z = 103..109)
  g.box(117, DECK_Y + 1, 103, 122, DECK_Y + 7, 109, PAINT_OAK, MAT_WOOD);
  g.box(117, DECK_Y + 8, 103, 122, DECK_Y + 15, 109, PAINT_CEDAR, MAT_WOOD);
  g.box(117, DECK_Y + 9, 103, 122, DECK_Y + 10, 109, PAINT_IRON, MAT_METAL);
  g.box(117, DECK_Y + 13, 103, 122, DECK_Y + 14, 109, PAINT_IRON, MAT_METAL);
  g.box(115, DECK_Y + 10, 105, 117, DECK_Y + 11, 107, PAINT_BRASS, MAT_METAL);

  // West-Court Timber Hitching Rail & Stacked Trade Crates (x = 44..56, z = 102..116)
  g.box(46, DECK_Y + 1, 104, 54, DECK_Y + 8, 112, PAINT_PINE, MAT_WOOD);
  g.box(47, DECK_Y + 9, 105, 53, DECK_Y + 14, 111, PAINT_CRIMSON, MAT_WOOD);
}

function carvePavilionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe4a6 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  if (isSide) {
    g.clearBox(plane - 3, v0, u0, plane + 3, v1, u1);
    g.box(plane - 1, v0 - 2, u0 - 2, plane + outSign * 2, v0 - 1, u1 + 2, PAINT_OAK, MAT_WOOD);
    g.box(plane - 1, v1 + 1, u0 - 2, plane + outSign * 2, v1 + 2, u1 + 2, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u0 - 1, plane + outSign, v1, u0 - 1, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign, v1, u1 + 1, PAINT_OAK, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 3, u1, v1, plane + 3);
    g.box(u0 - 2, v0 - 2, plane - 1, u1 + 2, v0 - 1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 2, v1 + 1, plane - 1, u1 + 2, v1 + 2, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 1, v0, plane, u0 - 1, v1, plane + outSign, PAINT_OAK, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 1, v1, plane + outSign, PAINT_OAK, MAT_WOOD);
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
  // North Double-Tiered Caravan Trading Pavilion (x = 34..126, z = 14..56, y = 5..EAVES_Y)
  g.box(34, DECK_Y + 1, 14, 126, DECK_Y + 10, 56, PAINT_STONE, MAT_STONE);
  g.box(34, DECK_Y + 11, 14, 126, EAVES_Y, 56, PAINT_CEDAR, MAT_WOOD);
  // Hollow walkable 1F trading hall (x = 38..122, z = 18..52, y = 5..EAVES_Y-2)
  g.clearBox(38, DECK_Y + 1, 18, 122, EAVES_Y - 2, 52);

  // Wide Open South (+Z) Pavilion Colonnade Entrance (x = 46..114, y = 5..34, z = 51..58)
  g.clearBox(46, DECK_Y + 1, 51, 114, DECK_Y + 30, 58);
  // Supporting oak colonnade posts framing the wide South opening
  for (const px of [34, 44, 66, 94, 116, 124]) {
    g.box(px, DECK_Y + 1, 54, px + 2, EAVES_Y, 57, PAINT_OAK, MAT_WOOD);
    g.box(px, DECK_Y + 1, 13, px + 2, EAVES_Y, 15, PAINT_OAK, MAT_WOOD);
  }
  // Eaves beam cornice
  g.box(32, EAVES_Y - 2, 12, 128, EAVES_Y, 58, PAINT_OAK, MAT_WOOD);

  // Recessed Mullion Wind-Screen Windows on North, West, East facades (7 panes)
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 46, u1: 58, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 74, u1: 86, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 102, u1: 114, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'left', plane: 35, u0: 24, u1: 36, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'left', plane: 35, u0: 40, u1: 48, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'right', plane: 125, u0: 24, u1: 36, v0: 17, v1: 30 });
  carvePavilionWindow(g, glassPanes, { face: 'right', plane: 125, u0: 40, u1: 48, v0: 17, v1: 30 });

  // Fixed Trading Pavilion Counter, Spice Sacks & Cargo Crates inside
  g.box(66, DECK_Y + 1, 38, 94, DECK_Y + 9, 44, PAINT_OAK, MAT_WOOD);
  g.box(65, DECK_Y + 10, 37, 95, DECK_Y + 10, 45, PAINT_PINE, MAT_WOOD);
  g.box(42, DECK_Y + 1, 22, 54, DECK_Y + 10, 34, PAINT_PINE, MAT_WOOD);
  g.box(106, DECK_Y + 1, 22, 118, DECK_Y + 11, 34, PAINT_CRIMSON, MAT_WOOD);
  // Pavilion interior hanging lantern (3x3x3 emissive_glow with iron chain to ceiling)
  g.box(80, EAVES_Y - 2, 35, 80, EAVES_Y, 35, PAINT_IRON, MAT_METAL);
  g.box(79, EAVES_Y - 5, 34, 81, EAVES_Y - 3, 36, PAL.lanternGlow, MAT_GLOW);

  // Watertight Lower Terracotta-Tile Hipped Roof (solid attic core above EAVES_Y..CUPOLA_Y)
  const lowerH = CUPOLA_Y - EAVES_Y; // 24
  for (let dy = 0; dy <= lowerH; dy += 2) {
    const t = dy / lowerH;
    const ix = Math.floor(t * 28);
    const iz = Math.floor(t * 16);
    const x0 = 28 + ix;
    const x1 = 132 - ix;
    const z0 = 8 + iz;
    const z1 = 62 - iz;
    const ry = EAVES_Y + dy;
    const ryTop = Math.min(CUPOLA_Y, ry + 1);
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_TILE : PAINT_CRIMSON;
    g.box(x0, ry, z0, x1, ryTop, z1, colFn, MAT_STONE);
    // Copper hip-rafter ribs
    if (x1 - x0 > 6 && z1 - z0 > 4) {
      g.box(x0, ry, z0, x0 + 1, ryTop, z0 + 1, PAINT_COPPER, MAT_METAL);
      g.box(x1 - 1, ry, z0, x1, ryTop, z0 + 1, PAINT_COPPER, MAT_METAL);
      g.box(x0, ry, z1 - 1, x0 + 1, ryTop, z1, PAINT_COPPER, MAT_METAL);
      g.box(x1 - 1, ry, z1 - 1, x1, ryTop, z1, PAINT_COPPER, MAT_METAL);
    }
  }

  // Clerestory Lantern Cupola (x = 64..96, z = 25..45, y = CUPOLA_Y..CUPOLA_Y+10)
  for (const [cx, cz] of [[65, 26], [94, 26], [65, 43], [94, 43]]) {
    g.box(cx, CUPOLA_Y + 1, cz, cx + 1, CUPOLA_Y + 10, cz + 1, PAINT_OAK, MAT_WOOD);
  }
  // Glowing Cupola Beacon Core (5x5x5 emissive_glow on solid pedestal)
  g.box(77, CUPOLA_Y + 1, 32, 83, CUPOLA_Y + 3, 38, PAINT_BRASS, MAT_METAL);
  g.box(78, CUPOLA_Y + 4, 33, 82, CUPOLA_Y + 8, 37, PAL.lanternGlow, MAT_GLOW);

  // Upper Copper-Tile Cupola Roof (y = CUPOLA_Y+10..ROOF_TOP, solid core)
  const capH = ROOF_TOP - (CUPOLA_Y + 10); // 12
  for (let dy = 0; dy <= capH; dy += 2) {
    const t = dy / capH;
    const ix = Math.floor(t * 17);
    const iz = Math.floor(t * 11);
    const ry = CUPOLA_Y + 10 + dy;
    const ryTop = Math.min(ROOF_TOP, ry + 1);
    g.box(61 + ix, ry, 22 + iz, 99 - ix, ryTop, 48 - iz, PAINT_COPPER, MAT_METAL);
  }
  // Central brass finial mast supporting rotating caravan wind vane
  g.box(79, ROOF_TOP + 1, 34, 81, VANE_Y, 36, PAINT_BRASS, MAT_METAL);
}

function buildMerchantWagon(g, glassPanes, opts) {
  const { cx, stripeCrimson } = opts;
  const x0 = cx - 10;
  const x1 = cx + 10;
  const z0 = 64;
  const z1 = 116;

  // 4 Spoked Oak Wheels with Iron Rims grounded on DECK_Y + 1 (front & rear axles)
  for (const wz of [74, 106]) {
    // Solid axle beam connecting left & right wheels
    g.box(x0 - 2, DECK_Y + 5, wz - 1, x1 + 2, DECK_Y + 7, wz + 1, PAINT_IRON, MAT_METAL);
    for (const wx of [x0 - 2, x1 + 1]) {
      g.box(wx, DECK_Y + 1, wz - 5, wx + 1, DECK_Y + 11, wz + 5, PAINT_OAK, MAT_WOOD);
      g.box(wx, DECK_Y + 4, wz - 2, wx + 1, DECK_Y + 8, wz + 2, PAINT_IRON, MAT_METAL);
    }
  }

  // Forward Draft Shafts extending South (+Z) to z = 128 with ground support prop
  for (const sx of [cx - 5, cx + 4]) {
    g.box(sx, DECK_Y + 7, z1, sx + 1, DECK_Y + 8, z1 + 12, PAINT_OAK, MAT_WOOD);
    g.box(sx, DECK_Y + 1, z1 + 10, sx + 1, DECK_Y + 7, z1 + 11, PAINT_OAK, MAT_WOOD);
  }

  // Timber Coach Chassis & Side Walls (y = DECK_Y+8 .. DECK_Y+22)
  g.box(x0, DECK_Y + 8, z0, x1, DECK_Y + 22, z1, PAINT_CEDAR, MAT_WOOD);
  g.clearBox(x0 + 2, DECK_Y + 10, z0 - 1, x1 - 2, DECK_Y + 22, z1 - 2);
  // Iron corner straps & brass trim rails
  g.box(x0 - 1, DECK_Y + 8, z0, x1 + 1, DECK_Y + 10, z1, PAINT_OAK, MAT_WOOD);
  g.box(x0 - 1, DECK_Y + 21, z0, x1 + 1, DECK_Y + 22, z1, PAINT_IRON, MAT_METAL);

  // Side Glazed Coach Windows (2 per wagon = 4 panes total)
  const wPlaneLeft = x0;
  const wPlaneRight = x1;
  g.clearBox(wPlaneLeft - 1, DECK_Y + 13, 84, wPlaneLeft + 2, DECK_Y + 19, 96);
  g.clearBox(wPlaneRight - 2, DECK_Y + 13, 84, wPlaneRight + 1, DECK_Y + 19, 96);
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLX(wPlaneLeft + 0.5), toLY(DECK_Y + 16.5), toLZ(90.5)]),
      size: Object.freeze([1.2, 0.7]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(wPlaneRight + 0.5), toLY(DECK_Y + 16.5), toLZ(90.5)]),
      size: Object.freeze([1.2, 0.7]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
  );

  // Watertight Arched Ribbed Canvas Canopy (y = DECK_Y+22 .. DECK_Y+38, solid arch shell)
  for (let dy = 0; dy <= 16; dy += 2) {
    const t = dy / 16;
    const halfW = Math.max(2, Math.round(11 * Math.cos(t * Math.PI * 0.48)));
    const ry = DECK_Y + 22 + dy;
    const ryTop = Math.min(DECK_Y + 38, ry + 1);
    const colFn = (stripeCrimson && ((dy >> 1) % 2 === 1))
      ? PAINT_CRIMSON
      : (((dy >> 1) % 2 === 0) ? PAINT_CANVAS : PAINT_CANVAS_SH);
    g.box(cx - halfW, ry, z0 - 1, cx + halfW, ryTop, z1 + 1, colFn, MAT_WOOD);
    // Dark oak rib hoops along canopy length
    for (const rz of [68, 82, 96, 110]) {
      g.box(cx - halfW, ry, rz, cx + halfW, ryTop, rz, PAINT_OAK, MAT_WOOD);
    }
  }

  // Front Coach Lantern (3x3x3 emissive_glow mounted via iron bracket on front of wagon)
  g.box(cx, DECK_Y + 18, z1 + 1, cx, DECK_Y + 19, z1 + 4, PAINT_IRON, MAT_METAL);
  g.box(cx - 1, DECK_Y + 15, z1 + 2, cx + 1, DECK_Y + 17, z1 + 4, PAL.lanternGlow, MAT_GLOW);
}

function buildClothParts() {
  return Object.freeze([
    // South archway banners
    Object.freeze({
      position: Object.freeze([toLX(55), toLY(32), toLZ(140.2)]),
      size: Object.freeze([0.7, 1.7]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonTrade,
      pin: 'top',
      amplitude: 0.065,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(105), toLY(32), toLZ(140.2)]),
      size: Object.freeze([0.7, 1.7]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.065,
      phase: 0.7,
    }),
    // Trading pavilion South colonnade pennants
    Object.freeze({
      position: Object.freeze([toLX(45), toLY(34), toLZ(58.2)]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(67), toLY(34), toLZ(58.2)]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLX(95), toLY(34), toLZ(58.2)]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.crimsonTrade,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(117), toLY(34), toLZ(58.2)]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 3.5,
    }),
    // Wagon side merchant guild flags
    Object.freeze({
      position: Object.freeze([toLX(36.2), toLY(28), toLZ(90)]),
      size: Object.freeze([0.7, 1.3]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.055,
      phase: 4.2,
    }),
    Object.freeze({
      position: Object.freeze([toLX(123.8), toLY(28), toLZ(90)]),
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
  const buildTailgate = () => buildLocalSubmeshBuffers(18, 12, 4, 9, 0, 2, (sg) => {
    sg.box(1, 0, 1, 16, 10, 2, PAINT_OAK, MAT_WOOD);
    sg.box(1, 2, 0, 16, 3, 3, PAINT_IRON, MAT_METAL);
    sg.box(1, 8, 0, 16, 9, 3, PAINT_IRON, MAT_METAL);
    sg.box(8, 5, 0, 9, 6, 3, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 3. Oscillating Iron Stew Cauldron hanging from Tripod Apex (pivot at top hook y = 14)
  const cauldronBufs = buildLocalSubmeshBuffers(10, 16, 10, 5, 14, 5, (sg) => {
    sg.box(5, 7, 5, 5, 14, 5, PAINT_IRON, MAT_METAL);
    sg.box(2, 1, 2, 8, 6, 8, PAINT_IRON, MAT_METAL);
    sg.box(3, 6, 3, 7, 6, 7, PAINT_CRIMSON, MAT_STONE);
  }, isLod1);

  // 4. Summit Brass Caravan Wind Vane (pivot at cupola finial tip)
  const vaneBufs = buildLocalSubmeshBuffers(14, 6, 4, 7, 1, 2, (sg) => {
    sg.box(1, 2, 1, 12, 3, 2, PAINT_BRASS, MAT_METAL);
    sg.box(10, 1, 1, 12, 4, 2, PAINT_BRASS, MAT_METAL);
    sg.box(1, 1, 1, 3, 4, 2, PAINT_IRON, MAT_METAL);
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

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildCampGroundHearthAndArch(g);
  buildTradingPavilion(g, glassPanes);
  buildMerchantWagon(g, glassPanes, { cx: 24, stripeCrimson: false });
  buildMerchantWagon(g, glassPanes, { cx: 136, stripeCrimson: true });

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
