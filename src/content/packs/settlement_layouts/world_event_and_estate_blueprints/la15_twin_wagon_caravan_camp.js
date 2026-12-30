/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_twin_wagon_caravan_camp.js
 * Unified Single Gold Version (`VS = 0.0625m`, Zero-`matte_voxel` PBR):
 * `c9_blp_twin_wagon_caravan_camp` (Twin-Wagon Caravan Camp / 双篷车行商营)
 *
 * Complex Precinct Architecture & Craft Systems:
 *  1. Grounded Compacted-Earth & Cobble Caravan Camp Apron (`soil`/`stone`, `bufMinY === 0`):
 *     Full-perimeter camp base with fieldstone curb, cargo crates, and an unobstructed
 *     South (+Z) timber caravan entrance archway flanked by hanging camp lanterns (`emissive_lamp`),
 *     4 symmetric pinned banners (`clothParts`, `0.00 vox` pin gap), and 6.25cm ArchitecturalRelief.
 *  2. North Double-Tiered Timber Trading Pavilion:
 *     Ashlar plinth (`ashlar`), dark-oak colonnade columns (`timber`) with `steppedPier` and
 *     `archRing` relief, 7 unobstructed mullion windows (`glassPanes`), carved merchant ledger
 *     counter, watertight terracotta-tile (`tile`) and verdigris-copper (`brass`) double-tiered
 *     hipped roof with illuminated clerestory cupola and rotating brass wind-vane (`caravan_camp_vane`).
 *  3. Twin Heavy Covered Merchant Wagons Flanking West & East Courtyard:
 *     Grounded spoked oak wheels with forged-iron rims (`timber`/`iron`), forward draft shafts,
 *     watertight arched canvas canopies (`fabric`, cream sailcloth & crimson trade stripes) with
 *     oak hoops, side glazed windows (`glassPanes`), coach lanterns, pinned wagon guild flags,
 *     and hinged oak cargo tailgates (`west_wagon_tailgate`, `east_wagon_tailgate`).
 *  4. Central Stone Campfire Hearth & Strictly DRY Timber Horse-Watering Trough:
 *     Fieldstone hearth ring with forged-iron tripod, glowing ember core, oscillating iron stew
 *     cauldron (`camp_hearth_cauldron`), and dry closed-shell timber watering trough with raised
 *     water-cask spout (`fluidContainers` + `fluidSources`, zero static baked water voxels).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_twin_wagon_caravan_camp';
export const entryId = id;

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 256;
const DIM_Y = 168;
const DIM_Z = 238;

// Exact occupied outer bounds: x = 6..248 (span 243 -> 15.1875m), z = 6..229 (span 224 -> 14.0m)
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

// Canonical semantic materials (docs/architecture_research/semantic_material_table.json)
const MAT_SOIL = 'soil';
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_FABRIC = 'fabric';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Exact integer root voxel offsets for all 4 kinetic child subgrids
const WEST_TAILGATE_OFFSET = Object.freeze([sc(24) - 14, DECK_Y + sc(8), sc(64) - 3]);
const EAST_TAILGATE_OFFSET = Object.freeze([sc(136) - 14, DECK_Y + sc(8), sc(64) - 3]);
const CAULDRON_OFFSET = Object.freeze([MID_X - 8, DECK_Y + sc(21) - 22, sc(86) - 8]);
const VANE_OFFSET = Object.freeze([MID_X - 11, VANE_Y - 2, sc(35) - 3]);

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
  emberGlow: 0xff9e3d,
  lanternGlow: 0xffd275,
  bannerSaffron: 0xd99b26,
  bannerTeal: 0x236a78,
});

const PAINT_EARTH = paint('plaster', PAL.earthPacked);
const PAINT_COBBLE = paint('ashlar', PAL.cobbleRoad);
const PAINT_FIELD = paint('ashlar', PAL.fieldstone);
const PAINT_STONE = paint('ashlar', PAL.paleStone);
const PAINT_OAK = paint('timber', PAL.darkOak);
const PAINT_CEDAR = paint('timber', PAL.warmCedar);
const PAINT_PINE = paint('timber', PAL.pineCrate);
const PAINT_CANVAS = paint('plaster', PAL.canvasCream);
const PAINT_CANVAS_SH = paint('plaster', PAL.canvasShade);
const PAINT_CRIMSON = paint('plaster', PAL.crimsonTrade);
const PAINT_TILE = paint('tile', PAL.terracottaTile);
const PAINT_COPPER = paint('metal', PAL.copperPatina);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_BRASS = paint('metal', PAL.brassTrim);

const r4 = (n) => +n.toFixed(4);
function toLX(gx, cx = CENTER_X) {
  return r4((gx - cx) * VS);
}
function toLY(gy, minY = 0) {
  return r4((gy - minY) * VS);
}
function toLZ(gz, cz = CENTER_Z) {
  return r4((gz - cz) * VS);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'caravan_watering_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1399,
    spillRimY: 1.15,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'caravan_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.75, y: 1.15, z: 3.2188 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.475,
      }),
      Object.freeze({
        id: 'caravan_watering_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 2.75, y: 1.3, z: 2.775 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'caravan_watering_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: 2.75, y: 1.4, z: 3.2188 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.15,
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: r4((OCC_MAX_X - OCC_MIN_X + 1) * VS),
  depthM: r4((OCC_MAX_Z - OCC_MIN_Z + 1) * VS),
  storeyHeightsM: Object.freeze([3.8]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'open_caravan_camp', offsetM: toLX(OCC_MIN_X) }),
    Object.freeze({ side: 'right', kind: 'open_caravan_camp', offsetM: toLX(OCC_MAX_X + 1) }),
  ]),
  entranceSockets: Object.freeze(['sock_trade_counter']),
  foundationFootprint: Object.freeze([
    Object.freeze([toLX(OCC_MIN_X), toLZ(OCC_MIN_Z)]),
    Object.freeze([toLX(OCC_MAX_X + 1), toLZ(OCC_MIN_Z)]),
    Object.freeze([toLX(OCC_MAX_X + 1), toLZ(OCC_MAX_Z + 1)]),
    Object.freeze([toLX(OCC_MIN_X), toLZ(OCC_MAX_Z + 1)]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ face: 'front', material: MAT_TIMBER, relief: 'caravan_gate_archway' }),
    Object.freeze({ face: 'rear', material: MAT_ASHLAR, relief: 'double_tier_trading_pavilion' }),
  ]),
  fixtureSockets: Object.freeze(['sock_watering_trough', 'sock_campfire_hearth']),
  awningClearanceM: r4(43 * VS),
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
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.8]),
  fluidContainers,
  fluidSources,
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

// 4 canonical kinetic parts (rotate/oscillate/actuator — no 'wind' mode per Skill 24 v2.20)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_wagon_tailgate',
    node: 'west_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(sc(24)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    amplitude: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'east_wagon_tailgate',
    node: 'east_wagon_tailgate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(sc(136)), toLY(DECK_Y + sc(8)), toLZ(sc(64))]),
    amplitude: 1.25,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'camp_hearth_cauldron',
    node: 'camp_hearth_cauldron',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(MID_X), toLY(DECK_Y + sc(21)), toLZ(sc(86))]),
    amplitude: 0.08,
    speed: 0.7,
  }),
  Object.freeze({
    id: 'caravan_camp_vane',
    node: 'caravan_camp_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(sc(35))]),
    speed: 0.85,
  }),
]);

function makeSocket(sockId, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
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
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ slots: 24 }),
  interactionSockets,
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

function buildCampGroundHearthAndArch(g, clothSpecs) {
  // Full-perimeter compacted-earth & cobble camp base (y = 0..DECK_Y)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_EARTH, MAT_SOIL);
  g.box(sc(60), DECK_Y, sc(54), sc(100), DECK_Y, sc(141), PAINT_COBBLE, MAT_STONE);

  // Low fieldstone perimeter hitching fence
  const fenceTop = DECK_Y + sc(6);
  g.box(sc(8), DECK_Y + 1, sc(7), sc(151), fenceTop, sc(10), PAINT_FIELD, MAT_STONE);
  for (const fx of [sc(8), sc(149)]) {
    g.box(fx, DECK_Y + 1, sc(10), fx + 3, fenceTop, sc(138), PAINT_FIELD, MAT_STONE);
  }
  g.box(sc(8), DECK_Y + 1, sc(136), sc(56), fenceTop, sc(139), PAINT_FIELD, MAT_STONE);
  g.box(sc(104), DECK_Y + 1, sc(136), sc(151), fenceTop, sc(139), PAINT_FIELD, MAT_STONE);

  // South (+Z) Timber Caravan Entrance Archway (3.80m clear opening)
  const archZ0 = sc(134);
  const archZ1 = sc(140); // 224
  const archSpring = DECK_Y + sc(22);
  const archBeamY = DECK_Y + sc(32); // 57
  for (const ax of [sc(56), sc(101)]) {
    g.box(ax, DECK_Y + 1, archZ0, ax + sc(3), DECK_Y + sc(8), archZ1, PAINT_FIELD, MAT_STONE);
    g.box(ax + 1, DECK_Y + sc(9), sc(136), ax + sc(3) - 1, DECK_Y + sc(34), sc(138), PAINT_OAK, MAT_TIMBER);
  }

  const archStamp = semanticWallFrame(g, 'front', archZ1, MAT_TIMBER);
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

  // Archway crossbeam & pitched terracotta-tile lintel hood
  g.box(sc(54), archBeamY, sc(135), sc(106), DECK_Y + sc(35), sc(139), PAINT_OAK, MAT_TIMBER);
  g.box(sc(52), DECK_Y + sc(36), archZ0, sc(108), DECK_Y + sc(38), archZ1, PAINT_TILE, MAT_TILE);
  g.box(sc(55), DECK_Y + sc(39), sc(135), sc(105), DECK_Y + sc(40), sc(139), PAINT_TILE, MAT_TILE);
  g.box(sc(77), DECK_Y + sc(33), sc(139), sc(83), DECK_Y + sc(37), sc(141), PAINT_BRASS, MAT_BRASS);

  // Twin hanging gatehouse lanterns attached via iron rods to archway crossbeam
  for (const lx of [sc(63), sc(97)]) {
    g.box(lx, DECK_Y + sc(28), sc(137), lx + 1, archBeamY, sc(137), PAINT_IRON, MAT_IRON);
    g.box(lx - 1, DECK_Y + sc(25), sc(136), lx + 2, DECK_Y + sc(27), sc(138), PAL.lanternGlow, MAT_LAMP);
  }

  // 4 Symmetric South Archway Banners (2 outer crimson/saffron on piers + 2 inner teal beneath beam; 0.00 vox pin gap!)
  // steppedPier projects to archZ1 + 4 = 228 -> extend crossbars to archBarZ = 229 (d = +5) per Skill 24 v2.11!
  const archBarZ = archZ1 + 5; // 229
  for (const [bx, hVox, tint, phase] of [
    [sc(58), 24, PAL.crimsonTrade, 0.0],
    [sc(69), 14, PAL.bannerTeal, 0.4],
    [sc(91), 14, PAL.bannerTeal, 1.5],
    [sc(103), 24, PAL.bannerSaffron, 0.7],
  ]) {
    g.box(bx - 5, archBeamY, sc(139), bx + 5, archBeamY + 1, archBarZ, PAINT_IRON, MAT_IRON);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, archBeamY, archBarZ, PAINT_BRASS(bx + dx, archBeamY, archBarZ), MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      gx: bx + 0.5,
      gy: archBeamY - hVox * 0.5,
      gz: archBarZ + 1.05,
      size: [r4(10 * VS), r4(hVox * VS)],
      rot: [0, 0, 0],
      tint,
      phase,
    });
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
  g.box(sc(78), DECK_Y + 1, sc(84), sc(82), DECK_Y + sc(2), sc(88), PAL.emberGlow, MAT_LAMP);
  const tripodSteps = sc(18);
  for (const [lx, lz] of [[sc(73), sc(81)], [sc(87), sc(81)], [MID_X, sc(93)]]) {
    for (let s = 0; s <= tripodSteps; s += 1) {
      const t = s / tripodSteps;
      const px = Math.round(lx + (MID_X - lx) * t);
      const py = DECK_Y + sc(4) + s;
      const pz = Math.round(lz + (hZ - lz) * t);
      g.box(px, py, pz, px + 1, py, pz + 1, PAINT_IRON, MAT_IRON);
    }
  }
  g.box(MID_X - 1, DECK_Y + sc(22), hZ - 1, MID_X + 1, DECK_Y + sc(23), hZ + 1, PAINT_BRASS, MAT_BRASS);

  // East-Court Strictly DRY Timber Horse-Watering Trough & Raised Water Cask (zero static water!)
  g.box(sc(96), DECK_Y + 1, sc(98), sc(118), DECK_Y + sc(7), sc(114), PAINT_OAK, MAT_TIMBER);
  g.clearBox(sc(98), DECK_Y + sc(2), sc(100), sc(116), DECK_Y + sc(8), sc(112));
  g.box(sc(117), DECK_Y + 1, sc(103), sc(122), DECK_Y + sc(7), sc(109), PAINT_OAK, MAT_TIMBER);
  g.box(sc(117), DECK_Y + sc(8), sc(103), sc(122), DECK_Y + sc(15), sc(109), PAINT_CEDAR, MAT_TIMBER);
  g.box(sc(117), DECK_Y + sc(9), sc(103), sc(122), DECK_Y + sc(10), sc(109), PAINT_IRON, MAT_IRON);
  g.box(sc(117), DECK_Y + sc(13), sc(103), sc(122), DECK_Y + sc(14), sc(109), PAINT_IRON, MAT_IRON);
  g.box(sc(115), DECK_Y + sc(10), sc(105), sc(117), DECK_Y + sc(11), sc(107), PAINT_BRASS, MAT_BRASS);

  // West-Court Stacked Trade Crates & Cloth Sacks
  g.box(sc(46), DECK_Y + 1, sc(104), sc(54), DECK_Y + sc(8), sc(112), PAINT_PINE, MAT_TIMBER);
  g.box(sc(47), DECK_Y + sc(9), sc(105), sc(53), DECK_Y + sc(14), sc(111), PAINT_CRIMSON, MAT_FABRIC);
}

function carvePavilionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe4a6 } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  if (isSide) {
    g.clearBox(plane - 4, v0, u0, plane + 4, v1, u1);
    g.box(plane - 2, v0 - 3, u0 - 3, plane + outSign * 3, v0 - 1, u1 + 3, PAINT_OAK, MAT_TIMBER);
    g.box(plane - 2, v1 + 1, u0 - 3, plane + outSign * 3, v1 + 3, u1 + 3, PAINT_OAK, MAT_TIMBER);
    g.box(plane, v0, u0 - 2, plane + outSign * 2, v1, u0 - 1, PAINT_OAK, MAT_TIMBER);
    g.box(plane, v0, u1 + 1, plane + outSign * 2, v1, u1 + 2, PAINT_OAK, MAT_TIMBER);
  } else {
    g.clearBox(u0, v0, plane - 4, u1, v1, plane + 4);
    g.box(u0 - 3, v0 - 3, plane - 2, u1 + 3, v0 - 1, plane + outSign * 3, PAINT_OAK, MAT_TIMBER);
    g.box(u0 - 3, v1 + 1, plane - 2, u1 + 3, v1 + 3, plane + outSign * 3, PAINT_OAK, MAT_TIMBER);
    g.box(u0 - 2, v0, plane, u0 - 1, v1, plane + outSign * 2, PAINT_OAK, MAT_TIMBER);
    g.box(u1 + 1, v0, plane, u1 + 2, v1, plane + outSign * 2, PAINT_OAK, MAT_TIMBER);
  }

  const wM = r4((u1 - u0 - 1) * VS);
  const hM = r4((v1 - v0 - 1) * VS);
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

function buildTradingPavilion(g, glassPanes, clothSpecs) {
  const pavX0 = sc(34);
  const pavX1 = sc(126);
  const pavZ0 = sc(14);
  const pavZ1 = sc(56);
  g.box(pavX0, DECK_Y + 1, pavZ0, pavX1, DECK_Y + sc(10), pavZ1, PAINT_STONE, MAT_ASHLAR);
  g.box(pavX0, DECK_Y + sc(11), pavZ0, pavX1, EAVES_Y, pavZ1, PAINT_CEDAR, MAT_TIMBER);
  g.clearBox(sc(38), DECK_Y + 1, sc(18), sc(122), EAVES_Y - 3, sc(52));

  // Wide Open South (+Z) Pavilion Colonnade Entrance
  g.clearBox(sc(46), DECK_Y + 1, sc(51), sc(114), DECK_Y + sc(30), sc(58));
  for (const px of [sc(34), sc(44), sc(66), sc(94), sc(116), sc(124)]) {
    g.box(px, DECK_Y + 1, sc(54), px + 3, EAVES_Y, sc(57), PAINT_OAK, MAT_TIMBER);
    g.box(px, DECK_Y + 1, sc(13), px + 3, EAVES_Y, sc(15), PAINT_OAK, MAT_TIMBER);
  }
  g.box(sc(32), EAVES_Y - 3, sc(12), sc(128), EAVES_Y, sc(58), PAINT_OAK, MAT_TIMBER);

  const frontStamp = semanticWallFrame(g, 'front', pavZ1, MAT_TIMBER);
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

  // 4 Trading Pavilion South Colonnade Pennants (`0.00 vox` pin gap on iron crossbars!)
  const pavBarZ = sc(58) + 2; // 95
  const pavRodY = EAVES_Y - 3; // 64
  for (const [bx, tint, phase] of [
    [sc(45), PAL.bannerTeal, 1.4],
    [sc(67), PAL.bannerSaffron, 2.1],
    [sc(95), PAL.crimsonTrade, 2.8],
    [sc(117), PAL.bannerTeal, 3.5],
  ]) {
    g.box(bx - 5, pavRodY, sc(57), bx + 5, pavRodY + 1, pavBarZ, PAINT_IRON, MAT_IRON);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, pavRodY, pavBarZ, PAINT_BRASS(bx + dx, pavRodY, pavBarZ), MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      gx: bx + 0.5,
      gy: pavRodY - 10,
      gz: pavBarZ + 1.05,
      size: [r4(10 * VS), r4(20 * VS)],
      rot: [0, 0, 0],
      tint,
      phase,
    });
  }

  const rearStamp = semanticWallFrame(g, 'rear', pavZ0, MAT_ASHLAR);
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
  g.box(sc(66), DECK_Y + 1, sc(38), sc(94), DECK_Y + sc(9), sc(44), PAINT_OAK, MAT_TIMBER);
  g.box(sc(65), DECK_Y + sc(10), sc(37), sc(95), DECK_Y + sc(10) + 1, sc(45), PAINT_PINE, MAT_TIMBER);
  g.box(sc(42), DECK_Y + 1, sc(22), sc(54), DECK_Y + sc(10), sc(34), PAINT_PINE, MAT_TIMBER);
  g.box(sc(106), DECK_Y + 1, sc(22), sc(118), DECK_Y + sc(11), sc(34), PAINT_CRIMSON, MAT_FABRIC);
  g.box(MID_X, EAVES_Y - 3, sc(35), MID_X + 1, EAVES_Y, sc(35), PAINT_IRON, MAT_IRON);
  g.box(MID_X - 2, EAVES_Y - 7, sc(34), MID_X + 2, EAVES_Y - 4, sc(36), PAL.lanternGlow, MAT_LAMP);

  // Watertight Lower Terracotta-Tile Hipped Roof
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
    g.box(x0, ry, z0, x1, ryTop, z1, colFn, MAT_TILE);
    if (x1 - x0 > 10 && z1 - z0 > 6) {
      g.box(x0, ry, z0, x0 + 2, ryTop, z0 + 2, PAINT_COPPER, MAT_BRASS);
      g.box(x1 - 2, ry, z0, x1, ryTop, z0 + 2, PAINT_COPPER, MAT_BRASS);
      g.box(x0, ry, z1 - 2, x0 + 2, ryTop, z1, PAINT_COPPER, MAT_BRASS);
      g.box(x1 - 2, ry, z1 - 2, x1, ryTop, z1, PAINT_COPPER, MAT_BRASS);
    }
  }

  // Clerestory Lantern Cupola
  const cupTop = CUPOLA_Y + sc(10);
  for (const [cx, cz] of [[sc(65), sc(26)], [sc(94), sc(26)], [sc(65), sc(43)], [sc(94), sc(43)]]) {
    g.box(cx, CUPOLA_Y + 1, cz, cx + 2, cupTop, cz + 2, PAINT_OAK, MAT_TIMBER);
  }
  g.box(sc(77), CUPOLA_Y + 1, sc(32), sc(83), CUPOLA_Y + sc(3), sc(38), PAINT_BRASS, MAT_BRASS);
  g.box(sc(78), CUPOLA_Y + sc(4), sc(33), sc(82), CUPOLA_Y + sc(8), sc(37), PAL.lanternGlow, MAT_LAMP);

  // Upper Verdigris-Copper Cupola Roof (MAT_BRASS)
  const capH = ROOF_TOP - cupTop;
  for (let dy = 0; dy <= capH; dy += 2) {
    const t = dy / capH;
    const ix = Math.floor(t * sc(17));
    const iz = Math.floor(t * sc(11));
    const ry = cupTop + dy;
    const ryTop = Math.min(ROOF_TOP, ry + 1);
    g.box(sc(61) + ix, ry, sc(22) + iz, sc(99) - ix, ryTop, sc(48) - iz, PAINT_COPPER, MAT_BRASS);
  }
  g.box(MID_X - 1, ROOF_TOP + 1, sc(34), MID_X + 1, VANE_Y, sc(36), PAINT_BRASS, MAT_BRASS);
}

function buildMerchantWagon(g, glassPanes, clothSpecs, opts) {
  const { cxRaw, stripeCrimson, sideSign, flagTint, flagPhase } = opts;
  const cx = sc(cxRaw);
  const x0 = sc(cxRaw - 10);
  const x1 = sc(cxRaw + 10);
  const z0 = sc(64);
  const z1 = sc(116);

  // 4 Spoked Oak Wheels with Iron Rims grounded on DECK_Y + 1
  for (const wzRaw of [74, 106]) {
    const wz = sc(wzRaw);
    g.box(x0 - 3, DECK_Y + sc(5), wz - 1, x1 + 3, DECK_Y + sc(7), wz + 1, PAINT_IRON, MAT_IRON);
    for (const wx of [x0 - 3, x1 + 1]) {
      g.box(wx, DECK_Y + 1, wz - sc(5), wx + 2, DECK_Y + sc(11), wz + sc(5), PAINT_OAK, MAT_TIMBER);
      g.box(wx, DECK_Y + sc(4), wz - sc(2), wx + 2, DECK_Y + sc(8), wz + sc(2), PAINT_IRON, MAT_IRON);
    }
  }

  // Forward Draft Shafts extending South (+Z) with ground support prop
  for (const sx of [cx - sc(5), cx + sc(4)]) {
    g.box(sx, DECK_Y + sc(7), z1, sx + 2, DECK_Y + sc(8), z1 + sc(12), PAINT_OAK, MAT_TIMBER);
    g.box(sx, DECK_Y + 1, z1 + sc(10), sx + 2, DECK_Y + sc(7), z1 + sc(11), PAINT_OAK, MAT_TIMBER);
  }

  // Timber Coach Chassis & Side Walls
  g.box(x0, DECK_Y + sc(8), z0, x1, DECK_Y + sc(22), z1, PAINT_CEDAR, MAT_TIMBER);
  g.clearBox(x0 + 3, DECK_Y + sc(10), z0 - 1, x1 - 3, DECK_Y + sc(22), z1 - 3);
  g.box(x0 - 1, DECK_Y + sc(8), z0, x1 + 1, DECK_Y + sc(10), z1, PAINT_OAK, MAT_TIMBER);
  g.box(x0 - 1, DECK_Y + sc(21), z0, x1 + 1, DECK_Y + sc(22), z1, PAINT_IRON, MAT_IRON);

  // Side Glazed Coach Windows (2 per wagon = 4 panes total)
  const wPlaneLeft = x0;
  const wPlaneRight = x1;
  g.clearBox(wPlaneLeft - 2, DECK_Y + sc(13), sc(84), wPlaneLeft + 3, DECK_Y + sc(19), sc(96));
  g.clearBox(wPlaneRight - 3, DECK_Y + sc(13), sc(84), wPlaneRight + 2, DECK_Y + sc(19), sc(96));
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLX(wPlaneLeft + 0.5), toLY(DECK_Y + sc(16.5)), toLZ(sc(90.5))]),
      size: Object.freeze([1.1, 0.55]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(wPlaneRight + 0.5), toLY(DECK_Y + sc(16.5)), toLZ(sc(90.5))]),
      size: Object.freeze([1.1, 0.55]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xffe6a8,
    }),
  );

  // Watertight Arched Ribbed Canvas Canopy (`fabric` + `timber` rib hoops)
  const archH = sc(16);
  for (let dy = 0; dy <= archH; dy += 2) {
    const t = dy / archH;
    const halfW = Math.max(3, Math.round(sc(11) * Math.cos(t * Math.PI * 0.48)));
    const ry = DECK_Y + sc(22) + dy;
    const ryTop = Math.min(DECK_Y + sc(38), ry + 1);
    const colFn = (stripeCrimson && ((dy >> 1) % 2 === 1))
      ? PAINT_CRIMSON
      : (((dy >> 1) % 2 === 0) ? PAINT_CANVAS : PAINT_CANVAS_SH);
    g.box(cx - halfW, ry, z0 - 1, cx + halfW, ryTop, z1 + 1, colFn, MAT_FABRIC);
    for (const rz of [sc(68), sc(82), sc(96), sc(110)]) {
      g.box(cx - halfW, ry, rz, cx + halfW, ryTop, rz + 1, PAINT_OAK, MAT_TIMBER);
    }
  }

  // Pinned Wagon Guild Flag mounted cleanly on courtyard-facing timber rail forward of coach window (`0.00 vox` pin gap!)
  const flagZ = sc(106); // 170 (well forward of window 134..154, cleanly above wheel!)
  const flagRodY = DECK_Y + sc(21); // 40
  const wallX = sideSign > 0 ? x1 : x0;
  const barX = wallX + sideSign * 3;
  g.box(
    Math.min(wallX, barX), flagRodY, flagZ - 5,
    Math.max(wallX, barX), flagRodY + 1, flagZ + 5,
    PAINT_IRON, MAT_IRON,
  );
  for (const dz of [-4, 0, 4]) {
    g.set(barX, flagRodY, flagZ + dz, PAINT_BRASS(barX, flagRodY, flagZ + dz), MAT_BRASS);
  }
  clothSpecs.push({
    kind: 'bunting',
    gx: sideSign > 0 ? barX + 1.05 : barX + 0.05,
    gy: flagRodY - 7,
    gz: flagZ + 0.5,
    size: [r4(10 * VS), r4(14 * VS)],
    rot: [0, sideSign > 0 ? +(Math.PI * 0.5).toFixed(4) : -(Math.PI * 0.5).toFixed(4), 0],
    tint: flagTint,
    phase: flagPhase,
  });

  // Front Coach Lantern
  g.box(cx, DECK_Y + sc(18), z1 + 1, cx + 1, DECK_Y + sc(19), z1 + sc(4), PAINT_IRON, MAT_IRON);
  g.box(cx - 2, DECK_Y + sc(15), z1 + sc(2), cx + 2, DECK_Y + sc(17), z1 + sc(4), PAL.lanternGlow, MAT_LAMP);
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

function buildTailgateSubGrid() {
  const sg = new VoxelCraftGrid(29, 19, 6, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 26, 16, 3, PAINT_OAK, MAT_TIMBER);
  sg.box(2, 3, 1, 26, 5, 4, PAINT_IRON, MAT_IRON);
  sg.box(2, 13, 1, 26, 15, 4, PAINT_IRON, MAT_IRON);
  sg.box(13, 8, 1, 15, 10, 4, PAINT_BRASS, MAT_BRASS);
  return sg;
}

function buildCauldronSubGrid() {
  const sg = new VoxelCraftGrid(16, 26, 16, { voxelSizeMeters: VS });
  sg.box(7, 11, 7, 8, 22, 8, PAINT_IRON, MAT_IRON);
  sg.box(3, 2, 3, 13, 10, 13, PAINT_IRON, MAT_IRON);
  sg.box(5, 10, 5, 11, 10, 11, PAINT_CRIMSON, MAT_FABRIC);
  return sg;
}

function buildVaneSubGrid() {
  const sg = new VoxelCraftGrid(22, 10, 6, { voxelSizeMeters: VS });
  sg.box(2, 3, 2, 19, 5, 3, PAINT_BRASS, MAT_BRASS);
  sg.box(16, 2, 2, 19, 6, 3, PAINT_BRASS, MAT_BRASS);
  sg.box(2, 2, 2, 5, 6, 3, PAINT_IRON, MAT_IRON);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  if (childBounds && handle.bounds?.max) {
    handle.bounds.max.y = Math.max(handle.bounds.max.y, +childBounds.max.y.toFixed(4));
  }
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

function _buildDryRaw(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = (typeof idArg === 'object' && idArg !== null && !Array.isArray(idArg)) ? idArg : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothSpecs = [];

  buildCampGroundHearthAndArch(g, clothSpecs);
  buildTradingPavilion(g, glassPanes, clothSpecs);
  buildMerchantWagon(g, glassPanes, clothSpecs, {
    cxRaw: 24,
    stripeCrimson: false,
    sideSign: 1,
    flagTint: PAL.bannerSaffron,
    flagPhase: 4.2,
  });
  buildMerchantWagon(g, glassPanes, clothSpecs, {
    cxRaw: 136,
    stripeCrimson: true,
    sideSign: -1,
    flagTint: PAL.crimsonTrade,
    flagPhase: 4.9,
  });

  const occ = measureOccupied(g);
  const clothParts = Object.freeze(
    clothSpecs.map((cp) => {
      const part = {
        position: Object.freeze([toLX(cp.gx, occ.cx), toLY(cp.gy, occ.minY), toLZ(cp.gz, occ.cz)]),
        size: Object.freeze([...cp.size]),
        rotation: Object.freeze([...cp.rot]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: cp.phase,
      };
      if (cp.kind) part.kind = cp.kind;
      return Object.freeze(part);
    }),
  );

  // Single root inspectGrid capture (Skill 24 v2.9)
  const runCtx = { ...effectiveCtx, lodLevel };
  runCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...runCtx, inspectGrid: undefined };

  const handle = finish(effectiveId, g, finishCtx, {
    entryId: effectiveId,
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    furnishingMeta,
    kineticParts,
    atomicSpec,
    fluidContainers,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    groundOffsetY: 0,
  });

  // Attach all 4 real separable kinetic submeshes (world-aligned + inspected for GLB)
  attachKineticChild(handle, 'west_wagon_tailgate', buildTailgateSubGrid(), WEST_TAILGATE_OFFSET, occ, runCtx);
  attachKineticChild(handle, 'east_wagon_tailgate', buildTailgateSubGrid(), EAST_TAILGATE_OFFSET, occ, runCtx);
  attachKineticChild(handle, 'camp_hearth_cauldron', buildCauldronSubGrid(), CAULDRON_OFFSET, occ, runCtx);
  attachKineticChild(handle, 'caravan_camp_vane', buildVaneSubGrid(), VANE_OFFSET, occ, runCtx);

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.bounds = handle.bounds;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'shell';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [15.1875, 9.5, 14.0], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.375, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 6.1, hz: 5.6, floorY: 0.375, ceiling: 7.8625 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0.375, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildDryRaw(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.roomKit = roomKit;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
  }
  return handle;
}
export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
