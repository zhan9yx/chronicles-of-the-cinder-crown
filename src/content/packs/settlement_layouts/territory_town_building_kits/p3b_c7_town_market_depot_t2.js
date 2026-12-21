/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_market_depot_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 2 Dedicated Rework Module (Unified Variant B VS = 0.0625m):
 * `c7_town_market_depot_t2` (领地城镇二级集市货栈 / 行商卸货坪 / Caravan Freight Unloading Yard)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the West-North bay
 *     with 58 continuous solid-riser oak steps (1.40m wide, >= 3.0m headroom) connecting the 1F
 *     freight unloading hall & counting house (`0.0m`) to the 2F dry-goods storage loft (`3.625m`).
 *  2. Unified Variant B 6.25cm Craft: All masonry, plaster, timber, and terracotta tile surfaces
 *     upgraded with `paint()` from `VoxelV3SurfaceCraft.js`, plus `ArchitecturalRelief` (`archRing`
 *     voussoir freight portals & `steppedPier` bluestone pilasters), exposed eaves rafters, mullioned
 *     windows, and stepped brick chimney cap.
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Cantilevered gable bronze hoist
 *     pulley (`depot_gable_hoist_pulley`, `spin`) and South arcade merchant lantern
 *     (`depot_arcade_sign_lantern`, `swing`) resolvable via `handle.object3D.getObjectByName(node)`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_market_depot_t2';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 244;
const H = 184;
const D = 192;

const MID_X = sc(76); // 122
const MID_Z = sc(57); // 91

const PLAN_A = sc(20); // 32
const PLAN_B = sc(132); // 211
const PLAN_C = sc(22); // 35
const PLAN_D = sc(92); // 147

const PORTAL_X0 = sc(62); // 99
const PORTAL_X1 = sc(90); // 144

const GRADE = 0;
const FLOOR2 = sc(36);    // 58 (3.625m 2F dry-goods loft deck)
const EAVES = sc(68);     // 109 (6.8125m 2F half-timber eaves plate)
const RIDGE = sc(96);     // 154 (9.625m ochre-terracotta roof ridge)
const CHIM_TOP = sc(108); // 173 (10.875m counting-house hollow brick chimney crown)

// Continuous interior oak staircase in West-North bay: x = 42..64, ascending South (z=115, y=1) -> North (z=58, y=58)
const ST_X0 = sc(26); // 42
const ST_X1 = sc(40); // 64
const ST_Z_START = sc(72); // 115
const ST_Z_END = ST_Z_START - (FLOOR2 - 1); // 58

const NOMINAL_CX = 122.0;
const NOMINAL_CZ = 96.0;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const PULLEY_NODE = 'depot_gable_hoist_pulley';
const LANTERN_NODE = 'depot_arcade_sign_lantern';

const MAT_PULLEY = 'kinetic_gable_hoist_pulley';
const MAT_LANTERN = 'kinetic_arcade_sign_lantern';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  plinthDark: 0x4b5159,
  plinthMid: 0x5d646e,
  plinthLight: 0x7a828f,
  cobbleDark: 0x5b5e63,
  cobbleMid: 0x6e7175,
  cobbleLight: 0x85898e,
  plasterWarm: 0xdcd4c4,
  plasterShade: 0xc4bba9,
  oakDark: 0x4a3423,
  oakMid: 0x6e4f37,
  oakLight: 0x8a6646,
  plankDeck: 0xa47b52,
  sackCloth: 0xc2b092,
  roofMain: 0x8c4734,
  roofAlt: 0x733828,
  roofRidge: 0x454e59,
  brickA: 0x824a3a,
  brickB: 0x6b3a2d,
  shutterBlue: 0x3b596e,
  awningRed: 0x9e3c2e,
  awningBlue: 0x3f647a,
  awningCream: 0xe3dccb,
  ironDark: 0x2b3038,
  ironMid: 0x454c57,
  bronzeGold: 0xc49844,
  hearthGlow: 0xff6620,
  emberCore: 0xffb84a,
  lanternWarm: 0xffd27a,
});

// VoxelV3SurfaceCraft procedural painters
const P = Object.freeze({
  plinthDark: paint('ashlar', PAL.plinthDark),
  plinthMid: paint('ashlar', PAL.plinthMid),
  plinthLight: paint('ashlar', PAL.plinthLight),
  plinthWarm: paint('ashlar', 0x686f78),
  cobbleDark: paint('ashlar', PAL.cobbleDark),
  cobbleMid: paint('ashlar', PAL.cobbleMid),
  cobbleLight: paint('ashlar', PAL.cobbleLight),
  plasterWarm: paint('plaster', PAL.plasterWarm),
  plasterShade: paint('plaster', PAL.plasterShade),
  oakDark: paint('timber', PAL.oakDark),
  oakMid: paint('timber', PAL.oakMid),
  oakLight: paint('timber', PAL.oakLight),
  plankDeck: paint('timber', PAL.plankDeck),
  sackCloth: paint('thatch', PAL.sackCloth),
  roofMain: paint('tile', PAL.roofMain),
  roofAlt: paint('tile', PAL.roofAlt),
  roofWarm: paint('tile', 0x9c533e),
  roofRidge: paint('tile', PAL.roofRidge),
  brickA: paint('ashlar', PAL.brickA),
  brickB: paint('ashlar', PAL.brickB),
  shutterBlue: paint('timber', PAL.shutterBlue),
  awningCream: paint('silk', PAL.awningCream),
  ironDark: paint('metal', PAL.ironDark),
  ironMid: paint('metal', PAL.ironMid),
  bronzeGold: paint('metal', PAL.bronzeGold),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: EAVES,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 726,
  name: '领地城镇二级集市货栈',
  nameEn: 'Caravan Freight Unloading Yard (Tier 2)',
  districtId: 'territory_town_market_district',
  paletteKey: 'territory_bluestone_oak_ochre',
  buildingRole: 'territory_market_depot_t2',
  upgradeLineId: 'market_district',
  tier: 2,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: EAVES,
  ridge: RIDGE,
  chimneyTop: CHIM_TOP,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: toM(PORTAL_X1 - PORTAL_X0),
  doorH: toM(sc(28)),
  doorClearWidthM: toM(PORTAL_X1 - PORTAL_X0),
  doorClearHeightM: toM(sc(28)),
  tags: Object.freeze(['territory_kit', 'market_district', 'tier_2', 'freight_depot', 'commerce']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  door: Object.freeze({
    cellX: MID_X,
    cellY: 1,
    cellZ: PLAN_D,
    widthCells: PORTAL_X1 - PORTAL_X0,
    heightCells: sc(28),
  }),
  doorClearanceMeters: toM(PORTAL_X1 - PORTAL_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + sc(3)),
    maxX: lx(PLAN_B - sc(3)),
    minZ: lz(PLAN_C + sc(3)),
    maxZ: lz(PLAN_D - sc(3)),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: GRADE,
    plate: EAVES,
  }),
  storyHeightsMeters: Object.freeze([toM(FLOOR2), toM(EAVES - FLOOR2)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_main_freight_arch',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(PORTAL_X1 - PORTAL_X0),
      clearHeightM: toM(sc(28)),
    }),
    Object.freeze({
      id: 'north_rear_freight_door',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(sc(20)),
      clearHeightM: toM(sc(26)),
    }),
    Object.freeze({
      id: 'west_arcade_side_door',
      side: 'west',
      x: lx(PLAN_A),
      y: 0,
      z: lz(sc(58)),
      clearWidthM: toM(sc(16)),
      clearHeightM: toM(sc(25)),
    }),
    Object.freeze({
      id: 'east_counting_side_door',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(sc(58)),
      clearWidthM: toM(sc(16)),
      clearHeightM: toM(sc(25)),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_depot_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(sc(33)), y: 0, z: lz(ST_Z_START) }),
      end: Object.freeze({ x: lx(sc(33)), y: ly(FLOOR2), z: lz(ST_Z_END) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'freight_unloading_hall_1f',
      name: '一层集市交易与装卸大厅',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(34)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(23)), y: 0, z: lz(sc(25)) }),
        max: Object.freeze({ x: lx(sc(98)), y: ly(sc(34)), z: lz(sc(89)) }),
      }),
    }),
    Object.freeze({
      id: 'merchant_counting_house_1f',
      name: '一层商会过磅账房',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(34)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(98)), y: 0, z: lz(sc(25)) }),
        max: Object.freeze({ x: lx(sc(129)), y: ly(sc(34)), z: lz(sc(89)) }),
      }),
    }),
    Object.freeze({
      id: 'dry_goods_storage_loft_2f',
      name: '二层干货库房与账房阁楼',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(21)), y: ly(FLOOR2), z: lz(sc(23)) }),
        max: Object.freeze({ x: lx(sc(131)), y: ly(EAVES), z: lz(sc(91)) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.55,
    pivot: Object.freeze([lx(MID_X), ly(EAVES + sc(5)), lz(PLAN_D + sc(8))]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.25,
    amplitude: 0.14,
    pivot: Object.freeze([lx(sc(104)), ly(sc(31)), lz(PLAN_D + sc(8))]),
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'merchant_dry_goods_depot_vault',
    slots: 36,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_depot_south_arch',
      [lx(MID_X), 0, lz(PLAN_D + sc(10))],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + sc(14))]
    ),
    makeSocket(
      'sock_merchant_weigh_counter',
      [lx(sc(104)), 0, lz(sc(68))],
      [lx(sc(112)), 0, lz(sc(68))],
      [lx(sc(100)), 0, lz(sc(68))]
    ),
    makeSocket(
      'sock_depot_cargo_vault',
      [lx(sc(92)), ly(FLOOR2), lz(sc(44))],
      [lx(sc(102)), ly(FLOOR2), lz(sc(38))],
      [lx(sc(88)), ly(FLOOR2), lz(sc(48))]
    ),
    makeSocket(
      'sock_packing_workbench',
      [lx(sc(60)), ly(FLOOR2), lz(sc(56))],
      [lx(sc(52)), ly(FLOOR2), lz(sc(56))],
      [lx(sc(64)), ly(FLOOR2), lz(sc(56))]
    ),
    makeSocket(
      'sock_gable_hoist_pulley',
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - sc(8))],
      [lx(MID_X), ly(EAVES + sc(5)), lz(PLAN_D + sc(8))],
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - sc(12))],
      PULLEY_NODE
    ),
    makeSocket(
      'sock_arcade_sign_lantern',
      [lx(sc(104)), 0, lz(PLAN_D + sc(12))],
      [lx(sc(104)), ly(sc(27)), lz(PLAN_D + sc(8))],
      [lx(sc(104)), 0, lz(PLAN_D + sc(16))],
      LANTERN_NODE
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_depot_freight_south',
      kind: 'door',
      socket: 'sock_depot_south_arch',
      at: Object.freeze([lx(MID_X), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_merchant_weigh_desk',
      kind: 'counter',
      socket: 'sock_merchant_weigh_counter',
      at: Object.freeze([lx(sc(112)), 0, lz(sc(68))]),
    }),
    Object.freeze({
      id: 'station_packing_workbench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_packing_workbench',
      at: Object.freeze([lx(sc(52)), ly(FLOOR2), lz(sc(56))]),
    }),
    Object.freeze({
      id: 'storage_depot_cargo_vault',
      kind: 'storage',
      socket: 'sock_depot_cargo_vault',
      at: Object.freeze([lx(sc(102)), ly(FLOOR2), lz(sc(38))]),
      slots: 36,
      accepts: Object.freeze(['material', 'consumable', 'trade_good']),
    }),
    Object.freeze({
      id: 'control_gable_hoist_pulley',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'sock_gable_hoist_pulley',
      at: Object.freeze([lx(MID_X), ly(EAVES + sc(5)), lz(PLAN_D + sc(8))]),
    }),
    Object.freeze({
      id: 'control_arcade_sign_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_arcade_sign_lantern',
      at: Object.freeze([lx(sc(104)), ly(sc(27)), lz(PLAN_D + sc(8))]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(sc(40)), ly(sc(18)), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(sc(112)), ly(sc(18)), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(sc(36)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(52)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(100)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(116)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(48)), ly(FLOOR2 + sc(16)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(sc(104)), ly(FLOOR2 + sc(16)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 3), ly(FLOOR2 + sc(16)), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 3), ly(FLOOR2 + sc(16)), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
]);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(sc(40)), ly(sc(28)), lz(PLAN_D + sc(8))]), size: Object.freeze([2.8, 1.1, 0.08]), rotation: Object.freeze([-0.42, 0, 0]), tint: PAL.awningRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(112)), ly(sc(28)), lz(PLAN_D + sc(8))]), size: Object.freeze([2.8, 1.1, 0.08]), rotation: Object.freeze([-0.42, 0, 0]), tint: PAL.awningBlue, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A - sc(5)), ly(sc(27)), lz(sc(72))]), size: Object.freeze([0.08, 1.1, 2.4]), rotation: Object.freeze([0, 0, 0.40]), tint: PAL.awningRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + sc(5)), ly(sc(27)), lz(sc(72))]), size: Object.freeze([0.08, 1.1, 2.4]), rotation: Object.freeze([0, 0, -0.40]), tint: PAL.awningBlue, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(62)), ly(sc(58)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.awningRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(90)), ly(sc(58)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.awningCream, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildFoundationAndYard(g) {
  // Continuous ground-level cut-bluestone plinth & front cobble freight yard (y = 0)
  const fx0 = sc(12); // 19
  const fx1 = sc(140); // 224 (206 * 0.0625 = 12.875m)
  const fz0 = sc(14); // 22
  const fz1 = sc(112); // 179 (158 * 0.0625 = 9.875m)
  g.box(fx0, 0, fz0, fx1, 0, fz1, P.cobbleMid);
  for (let x = fx0; x <= fx1; x += 9) {
    for (let z = PLAN_D; z <= fz1; z += 9) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.32 ? P.cobbleDark : n < 0.72 ? P.cobbleMid : P.cobbleLight;
      g.box(x, 0, z, Math.min(fx1, x + 8), 0, Math.min(fz1, z + 8), col);
    }
  }
  // Interior 1F oak plank floor across main hall & counting house
  g.box(PLAN_A + 3, 0, PLAN_C + 3, PLAN_B - 3, 0, PLAN_D - 3, P.plankDeck);
  for (let x = PLAN_A + 6; x <= PLAN_B - 6; x += 12) {
    g.box(x, 0, PLAN_C + 3, x + 1, 0, PLAN_D - 3, P.oakMid);
  }
  // Stone cart bollards flanking front loading yard approach
  for (const bx of [sc(54), sc(98)]) {
    g.box(bx - 2, 1, sc(108), bx + 2, 8, sc(110), P.plinthLight);
    g.box(bx - 1, 9, sc(109), bx + 1, 10, sc(109), P.ironMid, MAT_METAL);
  }
}

function buildFirstFloorAndArcades(g, isLod1) {
  const wallT = 4;
  const plinthH = sc(10); // 16
  const top1F = sc(34); // 54

  // 1F Cut-bluestone lower plinth walls (y = 1..16)
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, plinthH, PLAN_C + wallT, P.plinthMid);
  g.box(PLAN_A, 1, PLAN_D - wallT, PLAN_B, plinthH, PLAN_D, P.plinthMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + wallT, plinthH, PLAN_D, P.plinthMid);
  g.box(PLAN_B - wallT, 1, PLAN_C, PLAN_B, plinthH, PLAN_D, P.plinthMid);
  // Plinth cap trim course
  g.box(PLAN_A - 1, plinthH, PLAN_C - 1, PLAN_B + 1, plinthH + 1, PLAN_C + wallT, P.plinthLight);
  g.box(PLAN_A - 1, plinthH, PLAN_D - wallT, PLAN_B + 1, plinthH + 1, PLAN_D + 1, P.plinthLight);
  g.box(PLAN_A - 1, plinthH, PLAN_C - 1, PLAN_A + wallT, plinthH + 1, PLAN_D + 1, P.plinthLight);
  g.box(PLAN_B - wallT, plinthH, PLAN_C - 1, PLAN_B + 1, plinthH + 1, PLAN_D + 1, P.plinthLight);

  // 1F Warm plaster & timber-framed upper walls (y = 17..54)
  g.box(PLAN_A, plinthH + 2, PLAN_C, PLAN_B, top1F, PLAN_C + wallT, P.plasterWarm);
  g.box(PLAN_A, plinthH + 2, PLAN_D - wallT, PLAN_B, top1F, PLAN_D, P.plasterWarm);
  g.box(PLAN_A, plinthH + 2, PLAN_C, PLAN_A + wallT, top1F, PLAN_D, P.plasterWarm);
  g.box(PLAN_B - wallT, plinthH + 2, PLAN_C, PLAN_B, top1F, PLAN_D, P.plasterWarm);

  // Corner bluestone quoins & timber structural posts
  for (const [cx, cz] of [[PLAN_A, PLAN_C], [PLAN_B - wallT, PLAN_C], [PLAN_A, PLAN_D - wallT], [PLAN_B - wallT, PLAN_D - wallT]]) {
    g.box(cx, 1, cz, cx + wallT, top1F, cz + wallT, P.plinthDark);
  }
  for (let x = PLAN_A + sc(14); x <= PLAN_B - sc(14); x += sc(14)) {
    g.box(x, plinthH + 2, PLAN_D - wallT, x + 2, top1F, PLAN_D, P.oakDark);
    g.box(x, plinthH + 2, PLAN_C, x + 2, top1F, PLAN_C + wallT, P.oakDark);
  }
  for (const ry of [sc(24), top1F - 2, top1F]) {
    g.box(PLAN_A, ry, PLAN_C, PLAN_B, ry + 1, PLAN_C + wallT, P.oakDark);
    g.box(PLAN_A, ry, PLAN_D - wallT, PLAN_B, ry + 1, PLAN_D, P.oakDark);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + wallT, ry + 1, PLAN_D, P.oakDark);
    g.box(PLAN_B - wallT, ry, PLAN_C, PLAN_B, ry + 1, PLAN_D, P.oakDark);
  }

  // ArchitecturalRelief 6.25cm stepped piers on 1F stone facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  if (!isLod1) {
    steppedPier(frontStamp, { center: PORTAL_X0 - 4, base: 1, spring: top1F - 4, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(frontStamp, { center: PORTAL_X1 + 4, base: 1, spring: top1F - 4, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rearStamp, { center: MID_X - 20, base: 1, spring: top1F - 4, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rearStamp, { center: MID_X + 20, base: 1, spring: top1F - 4, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(leftStamp, { center: sc(36), base: 1, spring: top1F - 4, half: 2, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rightStamp, { center: sc(36), base: 1, spring: top1F - 4, half: 2, stone: P.plinthWarm, trim: P.plinthLight });
  }

  // Interior partition separating 1F Freight Hall from East Counting House
  const partX = sc(98);
  g.box(partX, 1, PLAN_C + 5, partX + 2, top1F, sc(53), P.oakMid);
  g.box(partX, 1, sc(73), partX + 2, top1F, PLAN_D - 5, P.oakMid);
  g.box(partX, sc(26), sc(54), partX + 2, top1F, sc(72), P.oakDark);

  // Front South Covered Merchant Arcade Porch Pillars & Canopy Beams
  const arcZ = sc(100); // 160
  for (const px of [sc(24), sc(40), sc(56), sc(96), sc(112), sc(128)]) {
    g.box(px - 2, 1, arcZ, px + 2, 10, arcZ + 3, P.plinthMid);
    g.box(px - 1, 11, arcZ, px + 1, sc(31), arcZ + 2, P.oakDark);
    g.box(px - 1, sc(29), PLAN_D, px + 1, sc(31), arcZ + 2, P.oakDark);
  }
  g.box(sc(23), sc(29), arcZ, sc(57), sc(32), arcZ + 3, P.oakDark);
  g.box(sc(95), sc(29), arcZ, sc(129), sc(32), arcZ + 3, P.oakDark);
  g.box(sc(23), sc(33), sc(93), sc(57), sc(34), sc(97), P.roofMain);
  g.box(sc(23), sc(32), sc(98), sc(57), sc(33), sc(102), P.roofAlt);
  g.box(sc(95), sc(33), sc(93), sc(129), sc(34), sc(97), P.roofMain);
  g.box(sc(95), sc(32), sc(98), sc(129), sc(33), sc(102), P.roofAlt);

  // West & East Side Covered Stall Porches
  for (const pz of [sc(46), sc(64), sc(82)]) {
    g.box(sc(13), 1, pz, sc(14) + 1, sc(29), pz + 2, P.oakDark);
    g.box(sc(13), sc(28), pz, PLAN_A, sc(29), pz + 2, P.oakDark);
    g.box(sc(138), 1, pz, sc(139) + 1, sc(29), pz + 2, P.oakDark);
    g.box(PLAN_B, sc(28), pz, sc(139) + 1, sc(29), pz + 2, P.oakDark);
  }
  g.box(sc(13), sc(28), sc(45), sc(14) + 1, sc(30), sc(83), P.oakDark);
  g.box(sc(13), sc(30), sc(45), PLAN_A, sc(31), sc(83), P.roofMain);
  g.box(sc(138), sc(28), sc(45), sc(139) + 1, sc(30), sc(83), P.oakDark);
  g.box(PLAN_B, sc(30), sc(45), sc(139) + 1, sc(31), sc(83), P.roofMain);

  // ArchitecturalRelief voussoir archRing over South Main Freight Archway & North Freight Door
  archRing(frontStamp, {
    center: MID_X,
    spring: sc(18),
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.plinthLight,
    joint: P.plinthDark,
    key: P.bronzeGold,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: sc(18),
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: P.plinthLight,
    joint: P.plinthDark,
    key: P.plinthMid,
  });

  // Folded-open heavy oak warehouse doors outside archway jambs
  g.box(sc(58), 1, PLAN_D + 2, sc(60), sc(26), PLAN_D + 4, P.oakDark);
  g.box(sc(92), 1, PLAN_D + 2, sc(94), sc(26), PLAN_D + 4, P.oakDark);
  for (const hy of [sc(6), sc(15), sc(22)]) {
    g.box(sc(58), hy, PLAN_D + 4, sc(60), hy + 2, PLAN_D + 4, P.ironDark, MAT_METAL);
    g.box(sc(92), hy, PLAN_D + 4, sc(94), hy + 2, PLAN_D + 4, P.ironDark, MAT_METAL);
  }

  // 1F South Shopfront Window Openings with sills, lintels, mullions & shutters
  for (const wx of [sc(40), sc(112)]) {
    g.clearBox(wx - 11, sc(12), PLAN_D - wallT - 1, wx + 11, sc(23), PLAN_D + 1);
    g.box(wx - 13, sc(11), PLAN_D - wallT, wx + 13, sc(11) + 1, PLAN_D + 2, P.oakLight);
    g.box(wx - 13, sc(24), PLAN_D - wallT, wx + 13, sc(24) + 1, PLAN_D + 2, P.oakDark);
    if (!isLod1) {
      g.box(wx, sc(12), PLAN_D - 1, wx, sc(23), PLAN_D - 1, P.oakDark);
      g.box(wx - 11, sc(18), PLAN_D - 1, wx + 11, sc(18), PLAN_D - 1, P.oakDark);
    }
    g.box(wx - 16, sc(12), PLAN_D + 1, wx - 13, sc(23), PLAN_D + 2, P.shutterBlue);
    g.box(wx + 13, sc(12), PLAN_D + 1, wx + 16, sc(23), PLAN_D + 2, P.shutterBlue);
  }
}

function buildSecondFloorRoofAndChimney(g, isLod1) {
  const wallT = 4;

  // 2F Jettied Corbel Brackets
  for (let x = PLAN_A; x <= PLAN_B; x += 14) {
    g.box(x, FLOOR2 - 5, PLAN_D + 1, x + 3, FLOOR2 - 2, PLAN_D + 4, P.oakDark);
    g.box(x, FLOOR2 - 5, PLAN_C - 4, x + 3, FLOOR2 - 2, PLAN_C - 1, P.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 14) {
    g.box(PLAN_A - 4, FLOOR2 - 5, z, PLAN_A - 1, FLOOR2 - 2, z + 3, P.oakDark);
    g.box(PLAN_B + 1, FLOOR2 - 5, z, PLAN_B + 4, FLOOR2 - 2, z + 3, P.oakDark);
  }

  // Continuous 2F Dry-Goods Loft Deck Slab
  g.box(PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2 - 1, PLAN_D + 3, P.oakDark);
  g.box(PLAN_A - 3, FLOOR2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, P.plankDeck);
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, FLOOR2, PLAN_C - 3, x + 1, FLOOR2, PLAN_D + 3, P.oakMid);
  }

  // 2F Half-Timber Walls (y = FLOOR2+1..EAVES-1)
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_C + 1, P.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_D - 1, PLAN_B + 3, EAVES - 1, PLAN_D + 3, P.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_A + 1, EAVES - 1, PLAN_D + 3, P.plasterWarm);
  g.box(PLAN_B - 1, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_D + 3, P.plasterWarm);

  // Horizontal & vertical timber framing on 2F
  for (const ry of [FLOOR2 + 1, FLOOR2 + sc(10), EAVES - 3, EAVES - 1]) {
    g.box(PLAN_A - 3, ry, PLAN_C - 3, PLAN_B + 3, ry + 1, PLAN_C + 1, P.oakDark);
    g.box(PLAN_A - 3, ry, PLAN_D - 1, PLAN_B + 3, ry + 1, PLAN_D + 3, P.oakDark);
    g.box(PLAN_A - 3, ry, PLAN_C - 3, PLAN_A + 1, ry + 1, PLAN_D + 3, P.oakDark);
    g.box(PLAN_B - 1, ry, PLAN_C - 3, PLAN_B + 3, ry + 1, PLAN_D + 3, P.oakDark);
  }
  for (let x = PLAN_A - 3; x <= PLAN_B + 3; x += sc(14)) {
    g.box(x, FLOOR2 + 1, PLAN_C - 3, Math.min(PLAN_B + 3, x + 2), EAVES - 1, PLAN_C + 1, P.oakDark);
    g.box(x, FLOOR2 + 1, PLAN_D - 1, Math.min(PLAN_B + 3, x + 2), EAVES - 1, PLAN_D + 3, P.oakDark);
  }
  for (let z = PLAN_C - 3; z <= PLAN_D + 3; z += sc(14)) {
    g.box(PLAN_A - 3, FLOOR2 + 1, z, PLAN_A + 1, EAVES - 1, Math.min(PLAN_D + 3, z + 2), P.oakDark);
    g.box(PLAN_B - 1, FLOOR2 + 1, z, PLAN_B + 3, EAVES - 1, Math.min(PLAN_D + 3, z + 2), P.oakDark);
  }

  // Carve 2F Window Openings matching GLASS_PANES with mullions & sills
  const wY0 = FLOOR2 + sc(10);
  const wY1 = FLOOR2 + sc(22);
  for (const [wx, hw] of [[sc(36), 10], [sc(52), 8], [sc(100), 8], [sc(116), 10]]) {
    g.clearBox(wx - hw, wY0, PLAN_D - 2, wx + hw, wY1, PLAN_D + 4);
    g.box(wx - hw - 2, wY0 - 2, PLAN_D - 1, wx + hw + 2, wY0 - 1, PLAN_D + 5, P.oakLight);
    g.box(wx - hw - 2, wY1 + 1, PLAN_D - 1, wx + hw + 2, wY1 + 2, PLAN_D + 5, P.oakDark);
    if (!isLod1) g.box(wx, wY0, PLAN_D + 1, wx, wY1, PLAN_D + 1, P.oakDark);
  }
  for (const wx of [sc(48), sc(104)]) {
    g.clearBox(wx - 10, wY0, PLAN_C - 4, wx + 10, wY1, PLAN_C + 2);
    g.box(wx - 11, wY0 - 2, PLAN_C - 5, wx + 11, wY0 - 1, PLAN_C + 1, P.oakLight);
    g.box(wx - 11, wY1 + 1, PLAN_C - 5, wx + 11, wY1 + 2, PLAN_C + 1, P.oakDark);
    if (!isLod1) g.box(wx, wY0, PLAN_C - 1, wx, wY1, PLAN_C - 1, P.oakDark);
  }
  g.clearBox(PLAN_A - 4, wY0, MID_Z - 11, PLAN_A + 2, wY1, MID_Z + 11);
  g.box(PLAN_A - 5, wY0 - 2, MID_Z - 13, PLAN_A + 1, wY0 - 1, MID_Z + 13, P.oakLight);
  g.clearBox(PLAN_B - 2, wY0, MID_Z - 11, PLAN_B + 4, wY1, MID_Z + 11);
  g.box(PLAN_B - 1, wY0 - 2, MID_Z - 13, PLAN_B + 5, wY0 - 1, MID_Z + 13, P.oakLight);

  // Exposed eaves rafter tails along North & South eaves
  if (!isLod1) {
    for (let x = PLAN_A - 6; x <= PLAN_B + 6; x += 10) {
      g.box(x, EAVES - 2, PLAN_C - 8, x + 2, EAVES, PLAN_C - 2, P.oakDark);
      g.box(x, EAVES - 2, PLAN_D + 2, x + 2, EAVES, PLAN_D + 8, P.oakDark);
    }
  }

  // Steep Ochre-Terracotta Tiled Gable Roof (y = EAVES..RIDGE)
  const roofHalfZ = sc(40); // 64
  const roofH = RIDGE - EAVES; // 45
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 9;
    const x1 = PLAN_B + 9;
    const tileCol = (dy >> 1) % 3 === 0 ? P.roofMain : ((dy >> 1) % 3 === 1 ? P.roofAlt : P.roofWarm);

    g.box(PLAN_A - 3, y, z0, PLAN_B + 3, yTop, z1, tileCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 6), tileCol);
    g.box(x0, y, Math.max(z0, z1 - 6), x1, yTop, z1, tileCol);

    if (z0 + 6 <= z1 - 6) {
      g.box(PLAN_A - 3, y, z0 + 6, PLAN_A - 1, yTop, z1 - 6, P.plasterShade);
      g.box(PLAN_B + 1, y, z0 + 6, PLAN_B + 3, yTop, z1 - 6, P.plasterShade);
    }
  }
  g.box(PLAN_A - 11, RIDGE, MID_Z - 2, PLAN_B + 11, RIDGE + 3, MID_Z + 2, P.roofRidge);

  // South Central Gable Hoist Dormer & Cantilevered Oak Hoist Beam
  for (let dy = 0; dy <= 22; dy += 1) {
    const hw = Math.max(3, 19 - Math.floor((dy * 16) / 22));
    g.box(MID_X - hw, EAVES + dy, PLAN_D - 10, MID_X + hw, EAVES + dy, PLAN_D + 5, dy % 2 === 0 ? P.roofMain : P.roofAlt);
    if (hw > 5) {
      g.box(MID_X - hw + 3, EAVES + dy, PLAN_D + 2, MID_X + hw - 3, EAVES + dy, PLAN_D + 3, P.plasterWarm);
    }
  }
  g.box(MID_X - 2, EAVES + sc(7), PLAN_D - 6, MID_X + 2, EAVES + sc(9), PLAN_D + sc(10), P.oakDark);
  g.box(MID_X - 2, EAVES + sc(6), PLAN_D + 3, MID_X + 2, EAVES + sc(7), PLAN_D + sc(5), P.oakMid);

  // East-Rear Counting-House Brick Hearth & Continuous Hollow Chimney Flue
  g.box(sc(122), 1, sc(25), sc(130), sc(20), sc(33), P.brickA);
  g.box(sc(123), sc(21), sc(26), sc(129), CHIM_TOP, sc(32), P.brickB);
  g.box(sc(122) - 1, CHIM_TOP - 4, sc(25) - 1, sc(130) + 1, CHIM_TOP - 2, sc(33) + 1, P.plinthWarm);
  g.box(sc(122), CHIM_TOP - 2, sc(25), sc(130), CHIM_TOP, sc(33), P.plinthLight);
  g.clearBox(sc(122), 3, sc(27), sc(128), sc(12), sc(31));
  g.clearBox(sc(125), sc(10), sc(28), sc(127), CHIM_TOP, sc(30));
  g.box(sc(124), 1, sc(27), sc(128), 3, sc(31), P.plinthDark);
  g.box(sc(125), 3, sc(28), sc(127), 5, sc(30), PAL.hearthGlow, MAT_LAMP);
  g.box(sc(126), 6, sc(29), sc(126) + 1, 7, sc(29) + 1, PAL.emberCore, MAT_LAMP);
  void wallT;
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Main Freight Archway (unobstructed)
  g.clearBox(PORTAL_X0, 1, PLAN_D - 6, PORTAL_X1, sc(28), PLAN_D + 12);
  // 2. North Rear Freight Doorway
  g.clearBox(MID_X - sc(10), 1, PLAN_C - 6, MID_X + sc(10), sc(26), PLAN_C + 6);
  g.box(MID_X - sc(11), sc(27), PLAN_C - 2, MID_X + sc(11), sc(28), PLAN_C + 5, P.oakDark);
  // 3. West & East Side Arcade Doorways
  g.clearBox(PLAN_A - 6, 1, sc(50), PLAN_A + 6, sc(25), sc(66));
  g.box(PLAN_A - 2, sc(26), sc(49), PLAN_A + 5, sc(27), sc(67), P.oakDark);
  g.clearBox(PLAN_B - 6, 1, sc(50), PLAN_B + 6, sc(25), sc(66));
  g.box(PLAN_B - 5, sc(26), sc(49), PLAN_B + 2, sc(27), sc(67), P.oakDark);
  // 4. 2F South Gable Hoist Loft Doorway
  g.clearBox(MID_X - sc(8), FLOOR2 + 1, PLAN_D - 4, MID_X + sc(8), FLOOR2 + sc(24), PLAN_D + 6);
  g.box(MID_X - sc(9), FLOOR2 + sc(25), PLAN_D - 2, MID_X + sc(9), FLOOR2 + sc(26), PLAN_D + 5, P.oakDark);

  // 5. Full-height Stairwell Cutout in West-North Bay BEFORE placing steps
  g.clearBox(ST_X0, 1, ST_Z_END, ST_X1, EAVES - 3, ST_Z_START);

  // 6. Continuous 58-step solid-riser oak warehouse staircase: South -> North
  for (let i = 0; i < FLOOR2; i += 1) {
    const sy = 1 + i;
    const sz = ST_Z_START - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P.plankDeck);
    g.box(ST_X0, sy, sz, ST_X0 + 1, sy, sz, P.oakMid);
    g.box(ST_X1 - 1, sy, sz, ST_X1, sy, sz, P.oakMid);
  }
  // Ensure 2F North landing is flush & solid
  g.box(ST_X0 - 2, FLOOR2 - 2, sc(24), ST_X1 + 3, FLOOR2 - 1, ST_Z_END - 1, P.oakDark);
  g.box(ST_X0 - 2, FLOOR2, sc(24), ST_X1 + 3, FLOOR2, ST_Z_END - 1, P.plankDeck);

  // 7. 2F Stairwell safety guardrails seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_END, ST_X1 + 2, FLOOR2 + 14, ST_Z_END + 2, P.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, Math.round((ST_Z_END + ST_Z_START) * 0.5), ST_X1 + 2, FLOOR2 + 14, Math.round((ST_Z_END + ST_Z_START) * 0.5) + 2, P.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START, ST_X1 + 2, FLOOR2 + 14, ST_Z_START + 2, P.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 12, ST_Z_END, ST_X1 + 2, FLOOR2 + 14, ST_Z_START + 2, P.oakLight);
  g.box(ST_X1 + 1, FLOOR2 + 6, ST_Z_END, ST_X1 + 2, FLOOR2 + 8, ST_Z_START + 2, P.oakMid);
  g.box(ST_X0, FLOOR2 + 12, ST_Z_START + 1, ST_X1 + 2, FLOOR2 + 14, ST_Z_START + 2, P.oakLight);
  g.box(ST_X0, FLOOR2 + 1, ST_Z_START + 1, ST_X0 + 1, FLOOR2 + 14, ST_Z_START + 2, P.oakDark);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F East Counting-House Weigh-In Desk & Desk Lamp ---
  g.box(sc(110), 1, sc(60), sc(115), sc(9), sc(76), P.oakDark);
  g.box(sc(109), sc(10), sc(59), sc(116), sc(10) + 1, sc(77), P.plankDeck);
  g.box(sc(112), sc(11), sc(64), sc(113), sc(15), sc(65), P.bronzeGold, MAT_METAL);
  g.box(sc(111), sc(14), sc(62), sc(114), sc(14) + 1, sc(67), P.bronzeGold, MAT_METAL);
  g.box(sc(111), sc(11), sc(70), sc(114), sc(11) + 1, sc(74), P.awningCream);
  g.box(sc(112), sc(11), sc(75), sc(113), sc(12), sc(76), P.ironDark, MAT_METAL);
  g.box(sc(112), sc(13), sc(75), sc(113), sc(14), sc(76), PAL.lanternWarm, MAT_LAMP);

  // --- 1F Freight Hall Stacked Cargo Crates & Burlap Sacks ---
  g.box(sc(46), 1, sc(76), sc(54), sc(8), sc(84), P.oakLight);
  g.box(sc(46), sc(4), sc(76), sc(54), sc(4) + 1, sc(84), P.oakDark);
  g.box(sc(48), sc(9), sc(78), sc(53), sc(14), sc(83), P.sackCloth);
  // Exterior front yard unloading crates & ale casks
  g.box(sc(28), 1, sc(96), sc(36), sc(7), sc(103), P.oakLight);
  g.box(sc(38), 1, sc(97), sc(44), sc(6), sc(102), P.sackCloth);
  g.box(sc(118), 1, sc(96), sc(125), sc(8), sc(103), P.oakMid);
  g.box(sc(118), sc(3), sc(96), sc(125), sc(3) + 1, sc(103), P.ironDark, MAT_METAL);
  g.box(sc(118), sc(6), sc(96), sc(125), sc(6) + 1, sc(103), P.ironDark, MAT_METAL);

  // --- 2F Dry-Goods Loft Vault Chests & Packing Workbench ---
  g.box(sc(48), FLOOR2 + 1, sc(50), sc(56), FLOOR2 + sc(9), sc(64), P.oakDark);
  g.box(sc(47), FLOOR2 + sc(10), sc(49), sc(57), FLOOR2 + sc(10) + 1, sc(65), P.plankDeck);
  g.box(sc(50), FLOOR2 + sc(11), sc(54), sc(54), FLOOR2 + sc(13), sc(59), P.sackCloth);

  g.box(sc(98), FLOOR2 + 1, sc(34), sc(108), FLOOR2 + sc(7), sc(42), P.oakDark);
  g.box(sc(98), FLOOR2 + sc(8), sc(34), sc(108), FLOOR2 + sc(8) + 1, sc(42), P.oakMid);
  g.box(sc(98), FLOOR2 + sc(4), sc(34), sc(108), FLOOR2 + sc(4) + 1, sc(42), P.ironDark, MAT_METAL);
  g.box(sc(102), FLOOR2 + sc(5), sc(42), sc(104), FLOOR2 + sc(7), sc(42) + 1, P.bronzeGold, MAT_METAL);
  g.box(sc(112), FLOOR2 + 1, sc(34), sc(120), FLOOR2 + sc(9), sc(42), P.oakLight);

  // --- Nighttime Arcade & Interior Hanging Lanterns ---
  const arcZ = sc(100);
  g.box(sc(44), sc(26), arcZ, sc(44) + 1, sc(29), arcZ + 1, P.ironDark, MAT_METAL);
  g.box(sc(43), sc(23), arcZ - 1, sc(45), sc(25), arcZ + 2, PAL.lanternWarm, MAT_LAMP);
  g.box(sc(43), sc(22), arcZ - 1, sc(45), sc(22) + 1, arcZ + 2, P.ironDark, MAT_METAL);

  for (const sx of [sc(57), sc(95)]) {
    g.box(sx, sc(20), PLAN_D, sx + 1, sc(21), PLAN_D + 5, P.ironDark, MAT_METAL);
    g.box(sx - 1, sc(22), PLAN_D + 3, sx + 2, sc(24), PLAN_D + 6, PAL.lanternWarm, MAT_LAMP);
    g.box(sx - 1, sc(25), PLAN_D + 3, sx + 2, sc(25) + 1, PLAN_D + 6, P.ironDark, MAT_METAL);
  }

  g.box(PLAN_A, FLOOR2 + sc(21), sc(56), PLAN_A + 5, FLOOR2 + sc(22), sc(56) + 1, P.ironDark, MAT_METAL);
  g.box(PLAN_A + 3, FLOOR2 + sc(18), sc(55), PLAN_A + 6, FLOOR2 + sc(20), sc(57), PAL.lanternWarm, MAT_LAMP);
  g.box(PLAN_B - 5, FLOOR2 + sc(21), sc(56), PLAN_B, FLOOR2 + sc(22), sc(56) + 1, P.ironDark, MAT_METAL);
  g.box(PLAN_B - 6, FLOOR2 + sc(18), sc(55), PLAN_B - 3, FLOOR2 + sc(20), sc(57), PAL.lanternWarm, MAT_LAMP);

  // Timber Banner Poles mounted solidly on South 2F wall for clothParts banners
  for (const bx of [sc(62), sc(90)]) {
    g.box(bx, sc(66), PLAN_D + 1, bx + 1, sc(66) + 1, PLAN_D + 6, P.oakDark);
    g.box(bx - 5, sc(66), PLAN_D + 6, bx + 5, sc(66) + 1, PLAN_D + 6, P.ironMid, MAT_METAL);
  }

  // Support bracket under East front arcade beam for movable lantern
  g.box(sc(104), sc(29), arcZ, sc(104) + 1, sc(31), arcZ + 1, P.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Cantilevered Gable Hoist Pulley (`depot_gable_hoist_pulley`)
  const pz = PLAN_D + sc(8);
  g.box(MID_X - 2, EAVES + sc(5), pz - 2, MID_X + 2, EAVES + sc(7), pz + 2, P.ironDark, MAT_PULLEY);
  g.box(MID_X - 3, EAVES + sc(3), pz - 3, MID_X + 3, EAVES + sc(5), pz + 3, P.bronzeGold, MAT_PULLEY);
  g.box(MID_X - 1, EAVES - 3, pz - 1, MID_X + 1, EAVES + sc(2), pz + 1, P.sackCloth, MAT_PULLEY);

  // 2. Named Movable South Arcade Merchant Lantern (`depot_arcade_sign_lantern`)
  const arcZ = sc(100);
  g.box(sc(104), sc(27), arcZ, sc(104) + 1, sc(29), arcZ + 1, P.ironDark, MAT_LANTERN);
  g.box(sc(103), sc(26), arcZ - 1, sc(105), sc(26) + 1, arcZ + 2, P.ironMid, MAT_LANTERN);
  g.box(sc(103), sc(23), arcZ - 1, sc(105), sc(25), arcZ + 2, PAL.lanternWarm, MAT_LANTERN);
  g.box(sc(103), sc(22), arcZ - 1, sc(105), sc(22) + 1, arcZ + 2, P.ironDark, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.buffers = obj.buffers.filter((b) => !matched.includes(b));
    obj.children.push({
      name: nodeName,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      buffers: matched.map((b, bi) => ({ ...b, name: b.name && b.name !== nodeName ? b.name : `${nodeName}_mesh_${bi}` })),
      children: [],
    });
  };

  bindNode(PULLEY_NODE, MAT_PULLEY);
  bindNode(LANTERN_NODE, MAT_LANTERN);

  const prevGetByName = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    const hit = obj.children.find((c) => c && c.name === name);
    if (hit) return hit;
    return prevGetByName ? prevGetByName(name) : null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndYard(g);
  buildFirstFloorAndArcades(g, isLod1);
  buildSecondFloorRoofAndChimney(g, isLod1);
  carvePortalsAndBuildStairs(g);
  buildFurnishingsAndLighting(g);
  buildMovableSubmeshes(g);

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: GLASS_PANES,
    clothParts: CLOTH_PARTS,
    kineticParts,
  });

  if (handle) {
    handle.groundOffsetY = 0;
    handle.spec = spec;
    handle.facadePlan = facadePlan;
    handle.interiorMeta = interiorMeta;
    handle.atomicSpec = atomicSpec;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.glassPanes = GLASS_PANES;
    handle.clothParts = CLOTH_PARTS;
    attachNamedKineticChildren(handle);
    fixInvertedWinding(handle.object3D);
  }

  return handle;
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

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10.875,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.034,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.602,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.034,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.818,"z":-1.7752,"hx":2.582,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.818,"z":2.0823,"hx":2.582,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.818,"z":0,"hx":2.582,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9232,0,-1.7752],[1.2688,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.818,0,-0.5378],[2.818,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9232,4.2,0],[1.2688,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.602,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.818,0,-1.7752]},{"id":"target_f0_goods_vault","kind":"room","at":[2.818,0,2.0823]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.602,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.818,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.386,"z":-2.0822,"hx":3.014,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.386,"z":1.7752,"hx":3.014,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.386,"z":0,"hx":3.014,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.6144,0,-2.0822],[0.5776,0,-2.0822]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.386,0,-1.029],[2.386,0,0.5378]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.6144,4.2,0],[0.5776,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.034,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.386,0,-2.0822]},{"id":"target_f0_goods_vault","kind":"room","at":[2.386,0,1.7752]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.034,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.386,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
