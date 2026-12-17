/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_market_depot_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 2 (`neon01`) Dedicated Rework Module:
 * `c7_town_market_depot_t2` (领地城镇二级集市货栈 / 行商卸货坪 / Caravan Freight Unloading Yard)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the West-North bay
 *     with 36 continuous solid-riser oak steps (1.40m wide, >= 3.0m headroom) connecting the 1F
 *     freight unloading hall & counting house (`0.0m`) to the 2F dry-goods storage loft (`3.60m`);
 *     South main freight archway (2.80m x 2.80m), West/East merchant arcade doorways (1.60m x 2.50m),
 *     North rear freight door (2.00m x 2.60m), and 2F gable hoist loft portal hollowed via
 *     `g.clearBox` with zero glass in passage.
 *  2. Tier-2 Market Depot Heritage & Nighttime Glow: Preserves cut-bluestone plinth, warm plaster &
 *     half-timber arcade facades, ochre-terracotta pitched tile roof with South gable hoist dormer,
 *     East-rear counting-house hearth with true continuous hollow brick chimney flue, striped market
 *     awnings & guild banners (`clothParts`), front cargo unloading yard with crates/casks, hanging
 *     arcade lanterns, counting-house desk lamp, and 10 warm-lit depot windows (`glassPanes`).
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Cantilevered gable bronze hoist
 *     pulley (`depot_gable_hoist_pulley`, `spin`) and South arcade merchant lantern
 *     (`depot_arcade_sign_lantern`, `swing`) resolvable via `handle.object3D.getObjectByName(node)`
 *     with real geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_market_depot_t2';

const VS = 0.10;
const W = 152;
const H = 114;
const D = 120;

const MID_X = 76;
const MID_Z = 57;

const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 22;
const PLAN_D = 92;

const PORTAL_X0 = 62;
const PORTAL_X1 = 90;

const GRADE = 0;
const FLOOR2 = 36;    // 3.60m 2F dry-goods loft deck
const EAVES = 68;     // 6.80m 2F half-timber eaves plate
const RIDGE = 96;     // 9.60m ochre-terracotta roof ridge
const CHIM_TOP = 108; // 10.80m counting-house hollow brick chimney crown

// Continuous interior oak staircase in West-North bay: x = 26..40, ascending South (z=72, y=1) -> North (z=37, y=36)
const ST_X0 = 26;
const ST_X1 = 40;

const NOMINAL_CX = 76.0;
const NOMINAL_CZ = 60.0;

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
  doorH: toM(28),
  doorClearWidthM: toM(PORTAL_X1 - PORTAL_X0),
  doorClearHeightM: toM(28),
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
    heightCells: 28,
  }),
  doorClearanceMeters: toM(PORTAL_X1 - PORTAL_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 3),
    maxX: lx(PLAN_B - 3),
    minZ: lz(PLAN_C + 3),
    maxZ: lz(PLAN_D - 3),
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
      clearHeightM: toM(28),
    }),
    Object.freeze({
      id: 'north_rear_freight_door',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(20),
      clearHeightM: toM(26),
    }),
    Object.freeze({
      id: 'west_arcade_side_door',
      side: 'west',
      x: lx(PLAN_A),
      y: 0,
      z: lz(58),
      clearWidthM: toM(16),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'east_counting_side_door',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(58),
      clearWidthM: toM(16),
      clearHeightM: toM(25),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_depot_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(33), y: 0, z: lz(72) }),
      end: Object.freeze({ x: lx(33), y: ly(FLOOR2), z: lz(37) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'freight_unloading_hall_1f',
      name: '一层集市交易与装卸大厅',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(23), y: 0, z: lz(25) }),
        max: Object.freeze({ x: lx(98), y: ly(34), z: lz(89) }),
      }),
    }),
    Object.freeze({
      id: 'merchant_counting_house_1f',
      name: '一层商会过磅账房',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(98), y: 0, z: lz(25) }),
        max: Object.freeze({ x: lx(129), y: ly(34), z: lz(89) }),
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
        min: Object.freeze({ x: lx(21), y: ly(FLOOR2), z: lz(23) }),
        max: Object.freeze({ x: lx(131), y: ly(EAVES), z: lz(91) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.55,
    pivot: Object.freeze([lx(MID_X), ly(EAVES + 5), lz(PLAN_D + 8)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'swing',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.25,
    amplitude: 0.14,
    pivot: Object.freeze([lx(104), ly(31), lz(PLAN_D + 8)]),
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
      [lx(MID_X), 0, lz(PLAN_D + 10)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 14)]
    ),
    makeSocket(
      'sock_merchant_weigh_counter',
      [lx(104), 0, lz(68)],
      [lx(112), 0, lz(68)],
      [lx(100), 0, lz(68)]
    ),
    makeSocket(
      'sock_depot_cargo_vault',
      [lx(92), ly(FLOOR2), lz(44)],
      [lx(102), ly(FLOOR2), lz(38)],
      [lx(88), ly(FLOOR2), lz(48)]
    ),
    makeSocket(
      'sock_packing_workbench',
      [lx(60), ly(FLOOR2), lz(56)],
      [lx(52), ly(FLOOR2), lz(56)],
      [lx(64), ly(FLOOR2), lz(56)]
    ),
    makeSocket(
      'sock_gable_hoist_pulley',
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 8)],
      [lx(MID_X), ly(EAVES + 5), lz(PLAN_D + 8)],
      [lx(MID_X), ly(FLOOR2), lz(PLAN_D - 12)],
      PULLEY_NODE
    ),
    makeSocket(
      'sock_arcade_sign_lantern',
      [lx(104), 0, lz(PLAN_D + 12)],
      [lx(104), ly(27), lz(PLAN_D + 8)],
      [lx(104), 0, lz(PLAN_D + 16)],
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
      at: Object.freeze([lx(112), 0, lz(68)]),
    }),
    Object.freeze({
      id: 'station_packing_workbench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_packing_workbench',
      at: Object.freeze([lx(52), ly(FLOOR2), lz(56)]),
    }),
    Object.freeze({
      id: 'storage_depot_cargo_vault',
      kind: 'storage',
      socket: 'sock_depot_cargo_vault',
      at: Object.freeze([lx(102), ly(FLOOR2), lz(38)]),
      slots: 36,
      accepts: Object.freeze(['material', 'consumable', 'trade_good']),
    }),
    Object.freeze({
      id: 'control_gable_hoist_pulley',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'sock_gable_hoist_pulley',
      at: Object.freeze([lx(MID_X), ly(EAVES + 5), lz(PLAN_D + 8)]),
    }),
    Object.freeze({
      id: 'control_arcade_sign_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_arcade_sign_lantern',
      at: Object.freeze([lx(104), ly(27), lz(PLAN_D + 8)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 1F South merchant shopfront windows (West & East of main freight arch)
  Object.freeze({ position: Object.freeze([lx(40), ly(18), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(112), ly(18), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  // 2F South dry-goods loft windows (flanking central hoist dormer)
  Object.freeze({ position: Object.freeze([lx(36), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(52), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(100), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(116), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  // 2F North loft windows
  Object.freeze({ position: Object.freeze([lx(48), ly(FLOOR2 + 16), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(104), ly(FLOOR2 + 16), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  // 2F West & East gable-side loft windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 2), ly(FLOOR2 + 16), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 2), ly(FLOOR2 + 16), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
]);

const CLOTH_PARTS = Object.freeze([
  // Striped front market stall awnings (West & East front bays)
  Object.freeze({ position: Object.freeze([lx(40), ly(28), lz(PLAN_D + 8)]), size: Object.freeze([2.8, 1.1, 0.08]), rotation: Object.freeze([-0.42, 0, 0]), tint: PAL.awningRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(112), ly(28), lz(PLAN_D + 8)]), size: Object.freeze([2.8, 1.1, 0.08]), rotation: Object.freeze([-0.42, 0, 0]), tint: PAL.awningBlue, pin: 'top' }),
  // West merchant arcade side awning
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 5), ly(27), lz(72)]), size: Object.freeze([0.08, 1.1, 2.4]), rotation: Object.freeze([0, 0, 0.40]), tint: PAL.awningRed, pin: 'top' }),
  // East guild weigh-in porch awning
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 5), ly(27), lz(72)]), size: Object.freeze([0.08, 1.1, 2.4]), rotation: Object.freeze([0, 0, -0.40]), tint: PAL.awningBlue, pin: 'top' }),
  // South 2F merchant guild banners flanking the hoist dormer
  Object.freeze({ position: Object.freeze([lx(62), ly(58), lz(PLAN_D + 4)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.awningRed, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(90), ly(58), lz(PLAN_D + 4)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.awningCream, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildFoundationAndYard(g) {
  // Continuous ground-level cut-bluestone plinth & front cobble freight yard (y = 0)
  g.box(12, 0, 14, 140, 0, 112, PAL.cobbleMid);
  for (let x = 12; x <= 140; x += 6) {
    for (let z = 92; z <= 112; z += 6) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.32 ? PAL.cobbleDark : n < 0.72 ? PAL.cobbleMid : PAL.cobbleLight;
      g.box(x, 0, z, Math.min(140, x + 5), 0, Math.min(112, z + 5), col);
    }
  }
  // Interior 1F oak plank floor across main hall & counting house
  g.box(PLAN_A + 2, 0, PLAN_C + 2, PLAN_B - 2, 0, PLAN_D - 2, PAL.plankDeck);
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 8) {
    g.box(x, 0, PLAN_C + 2, x, 0, PLAN_D - 2, PAL.oakMid);
  }
  // Stone cart bollards flanking front loading yard approach
  for (const bx of [54, 98]) {
    g.box(bx - 1, 1, 108, bx + 1, 5, 110, PAL.plinthLight);
    g.box(bx, 6, 109, bx, 6, 109, PAL.ironMid, MAT_METAL);
  }
}

function buildFirstFloorAndArcades(g) {
  // 1F Cut-bluestone lower plinth walls (y = 1..10)
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 10, PLAN_C + 2, PAL.plinthMid);
  g.box(PLAN_A, 1, PLAN_D - 2, PLAN_B, 10, PLAN_D, PAL.plinthMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + 2, 10, PLAN_D, PAL.plinthMid);
  g.box(PLAN_B - 2, 1, PLAN_C, PLAN_B, 10, PLAN_D, PAL.plinthMid);
  // Plinth cap trim course at y = 10
  g.box(PLAN_A - 1, 10, PLAN_C - 1, PLAN_B + 1, 10, PLAN_C + 2, PAL.plinthLight);
  g.box(PLAN_A - 1, 10, PLAN_D - 2, PLAN_B + 1, 10, PLAN_D + 1, PAL.plinthLight);
  g.box(PLAN_A - 1, 10, PLAN_C - 1, PLAN_A + 2, 10, PLAN_D + 1, PAL.plinthLight);
  g.box(PLAN_B - 2, 10, PLAN_C - 1, PLAN_B + 1, 10, PLAN_D + 1, PAL.plinthLight);

  // 1F Warm plaster & timber-framed upper walls (y = 11..34)
  g.box(PLAN_A, 11, PLAN_C, PLAN_B, 34, PLAN_C + 2, PAL.plasterWarm);
  g.box(PLAN_A, 11, PLAN_D - 2, PLAN_B, 34, PLAN_D, PAL.plasterWarm);
  g.box(PLAN_A, 11, PLAN_C, PLAN_A + 2, 34, PLAN_D, PAL.plasterWarm);
  g.box(PLAN_B - 2, 11, PLAN_C, PLAN_B, 34, PLAN_D, PAL.plasterWarm);

  // Corner bluestone quoins & timber structural posts
  for (const [cx, cz] of [[PLAN_A, PLAN_C], [PLAN_B - 2, PLAN_C], [PLAN_A, PLAN_D - 2], [PLAN_B - 2, PLAN_D - 2]]) {
    g.box(cx, 1, cz, cx + 2, 34, cz + 2, PAL.plinthDark);
  }
  for (let x = PLAN_A + 14; x <= PLAN_B - 14; x += 14) {
    g.box(x, 11, PLAN_D - 2, x + 1, 34, PLAN_D, PAL.oakDark);
    g.box(x, 11, PLAN_C, x + 1, 34, PLAN_C + 2, PAL.oakDark);
  }
  // Horizontal timber tie-beams at y = 24 and y = 33..34
  for (const ry of [24, 33, 34]) {
    g.box(PLAN_A, ry, PLAN_C, PLAN_B, ry, PLAN_C + 2, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_D - 2, PLAN_B, ry, PLAN_D, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + 2, ry, PLAN_D, PAL.oakDark);
    g.box(PLAN_B - 2, ry, PLAN_C, PLAN_B, ry, PLAN_D, PAL.oakDark);
  }

  // Interior partition separating 1F Freight Hall from East Counting House (x = 98, wide open arch z = 54..72)
  g.box(98, 1, PLAN_C + 3, 99, 34, 53, PAL.oakMid);
  g.box(98, 1, 73, 99, 34, PLAN_D - 3, PAL.oakMid);
  g.box(98, 26, 54, 99, 34, 72, PAL.oakDark);

  // Front South Covered Merchant Arcade Porch Pillars & Canopy Beams (West x=22..56 & East x=96..130, z=92..102)
  for (const px of [24, 40, 56, 96, 112, 128]) {
    g.box(px - 1, 1, 100, px + 1, 6, 102, PAL.plinthMid);
    g.box(px, 7, 100, px + 1, 31, 101, PAL.oakDark);
    // Horizontal tie-beam back to South facade
    g.box(px, 29, PLAN_D, px + 1, 31, 101, PAL.oakDark);
  }
  // Front arcade fascia beams
  g.box(23, 29, 100, 57, 32, 102, PAL.oakDark);
  g.box(95, 29, 100, 129, 32, 102, PAL.oakDark);
  // Sloped timber canopy decks over front arcades (z = 93..102, y = 32..34)
  g.box(23, 33, 93, 57, 34, 97, PAL.roofMain);
  g.box(23, 32, 98, 57, 33, 102, PAL.roofAlt);
  g.box(95, 33, 93, 129, 34, 97, PAL.roofMain);
  g.box(95, 32, 98, 129, 33, 102, PAL.roofAlt);

  // West & East Side Covered Stall Porches (x = 12..20 and x = 132..140, z = 44..84)
  for (const pz of [46, 64, 82]) {
    g.box(13, 1, pz, 14, 29, pz + 1, PAL.oakDark);
    g.box(13, 28, pz, PLAN_A, 29, pz + 1, PAL.oakDark);
    g.box(138, 1, pz, 139, 29, pz + 1, PAL.oakDark);
    g.box(PLAN_B, 28, pz, 139, 29, pz + 1, PAL.oakDark);
  }
  g.box(13, 28, 45, 14, 30, 83, PAL.oakDark);
  g.box(13, 30, 45, PLAN_A, 31, 83, PAL.roofMain);
  g.box(138, 28, 45, 139, 30, 83, PAL.oakDark);
  g.box(PLAN_B, 30, 45, 139, 31, 83, PAL.roofMain);

  // Main South Freight Archway Stone Voussoir Frame & Folded-Open Iron-Strapped Doors
  g.box(PORTAL_X0 - 2, 1, PLAN_D - 2, PORTAL_X0 - 1, 30, PLAN_D + 1, PAL.plinthLight);
  g.box(PORTAL_X1 + 1, 1, PLAN_D - 2, PORTAL_X1 + 2, 30, PLAN_D + 1, PAL.plinthLight);
  g.box(PORTAL_X0 - 2, 29, PLAN_D - 2, PORTAL_X1 + 2, 32, PLAN_D + 1, PAL.plinthLight);
  // Folded-open heavy oak warehouse doors outside archway jambs (x = 56..60 and x = 92..96)
  g.box(58, 1, PLAN_D + 1, 60, 26, PLAN_D + 2, PAL.oakDark);
  g.box(92, 1, PLAN_D + 1, 94, 26, PLAN_D + 2, PAL.oakDark);
  for (const hy of [6, 15, 22]) {
    g.box(58, hy, PLAN_D + 2, 60, hy + 1, PLAN_D + 2, PAL.ironDark, MAT_METAL);
    g.box(92, hy, PLAN_D + 2, 94, hy + 1, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  }

  // 1F South Shopfront Window Openings (x = 33..47 and x = 105..119, y = 12..23)
  for (const wx of [40, 112]) {
    g.clearBox(wx - 7, 12, PLAN_D - 2, wx + 7, 23, PLAN_D);
    g.box(wx - 8, 11, PLAN_D - 2, wx + 8, 11, PLAN_D + 1, PAL.oakLight);
    g.box(wx - 8, 24, PLAN_D - 2, wx + 8, 24, PLAN_D + 1, PAL.oakDark);
    // Painted blue merchant shutters flanking window
    g.box(wx - 10, 12, PLAN_D + 1, wx - 8, 23, PLAN_D + 1, PAL.shutterBlue);
    g.box(wx + 8, 12, PLAN_D + 1, wx + 10, 23, PLAN_D + 1, PAL.shutterBlue);
  }
}

function buildSecondFloorRoofAndChimney(g) {
  // 2F Jettied Corbel Brackets (y = 33..35)
  for (let x = PLAN_A; x <= PLAN_B; x += 10) {
    g.box(x, 33, PLAN_D + 1, x + 2, 35, PLAN_D + 2, PAL.oakDark);
    g.box(x, 33, PLAN_C - 2, x + 2, 35, PLAN_C - 1, PAL.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 10) {
    g.box(PLAN_A - 2, 33, z, PLAN_A - 1, 35, z + 2, PAL.oakDark);
    g.box(PLAN_B + 1, 33, z, PLAN_B + 2, 35, z + 2, PAL.oakDark);
  }

  // Continuous 2F Dry-Goods Loft Deck Slab (y = 35..36, x = 18..134, z = 20..94)
  g.box(PLAN_A - 2, FLOOR2 - 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 - 1, PLAN_D + 2, PAL.oakDark);
  g.box(PLAN_A - 2, FLOOR2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_D + 2, PAL.plankDeck);
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, FLOOR2, PLAN_C - 2, x, FLOOR2, PLAN_D + 2, PAL.oakMid);
  }

  // 2F Half-Timber Walls (y = 37..67)
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_C, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_D, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_A, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_B, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);

  // Horizontal & vertical timber framing on 2F
  for (const ry of [FLOOR2 + 1, FLOOR2 + 10, EAVES - 2, EAVES - 1]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_C, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
  }
  for (let x = PLAN_A - 2; x <= PLAN_B + 2; x += 14) {
    g.box(x, FLOOR2 + 1, PLAN_C - 2, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_C, PAL.oakDark);
    g.box(x, FLOOR2 + 1, PLAN_D, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_D + 2, PAL.oakDark);
  }
  for (let z = PLAN_C - 2; z <= PLAN_D + 2; z += 14) {
    g.box(PLAN_A - 2, FLOOR2 + 1, z, PLAN_A, EAVES - 1, Math.min(PLAN_D + 2, z + 1), PAL.oakDark);
    g.box(PLAN_B, FLOOR2 + 1, z, PLAN_B + 2, EAVES - 1, Math.min(PLAN_D + 2, z + 1), PAL.oakDark);
  }

  // Carve 2F Window Openings matching GLASS_PANES
  for (const [wx, hw] of [[36, 6], [52, 5], [100, 5], [116, 6]]) {
    g.clearBox(wx - hw, FLOOR2 + 10, PLAN_D, wx + hw, FLOOR2 + 22, PLAN_D + 2);
    g.box(wx - hw - 1, FLOOR2 + 9, PLAN_D, wx + hw + 1, FLOOR2 + 9, PLAN_D + 3, PAL.oakLight);
    g.box(wx - hw - 1, FLOOR2 + 23, PLAN_D, wx + hw + 1, FLOOR2 + 23, PLAN_D + 3, PAL.oakDark);
  }
  for (const wx of [48, 104]) {
    g.clearBox(wx - 6, FLOOR2 + 10, PLAN_C - 2, wx + 6, FLOOR2 + 22, PLAN_C);
    g.box(wx - 7, FLOOR2 + 9, PLAN_C - 3, wx + 7, FLOOR2 + 9, PLAN_C, PAL.oakLight);
    g.box(wx - 7, FLOOR2 + 23, PLAN_C - 3, wx + 7, FLOOR2 + 23, PLAN_C, PAL.oakDark);
  }
  g.clearBox(PLAN_A - 2, FLOOR2 + 10, MID_Z - 7, PLAN_A, FLOOR2 + 22, MID_Z + 7);
  g.box(PLAN_A - 3, FLOOR2 + 9, MID_Z - 8, PLAN_A, FLOOR2 + 9, MID_Z + 8, PAL.oakLight);
  g.clearBox(PLAN_B, FLOOR2 + 10, MID_Z - 7, PLAN_B + 2, FLOOR2 + 22, MID_Z + 7);
  g.box(PLAN_B, FLOOR2 + 9, MID_Z - 8, PLAN_B + 3, FLOOR2 + 9, MID_Z + 8, PAL.oakLight);

  // Steep Ochre-Terracotta Tiled Gable Roof (y = EAVES..RIDGE)
  const roofHalfZ = 40; // z = 17..97 at eaves
  const roofH = RIDGE - EAVES; // 28
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 6;
    const x1 = PLAN_B + 6;
    const tileCol = ((dy >> 1) % 2 === 0) ? PAL.roofMain : PAL.roofAlt;

    g.box(PLAN_A - 2, y, z0, PLAN_B + 2, yTop, z1, tileCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 4), tileCol);
    g.box(x0, y, Math.max(z0, z1 - 4), x1, yTop, z1, tileCol);

    if (z0 + 4 <= z1 - 4) {
      g.box(PLAN_A - 2, y, z0 + 4, PLAN_A - 1, yTop, z1 - 4, PAL.plasterShade);
      g.box(PLAN_B + 1, y, z0 + 4, PLAN_B + 2, yTop, z1 - 4, PAL.plasterShade);
    }
  }
  // Roof ridge cap
  g.box(PLAN_A - 7, RIDGE, MID_Z - 1, PLAN_B + 7, RIDGE + 2, MID_Z + 1, PAL.roofRidge);

  // South Central Gable Hoist Dormer & Cantilevered Oak Hoist Beam (x = 64..88, y = EAVES..EAVES+16)
  for (let dy = 0; dy <= 14; dy++) {
    const hw = Math.max(2, 12 - Math.floor((dy * 10) / 14));
    g.box(MID_X - hw, EAVES + dy, PLAN_D - 6, MID_X + hw, EAVES + dy, PLAN_D + 3, dy % 2 === 0 ? PAL.roofMain : PAL.roofAlt);
    if (hw > 3) {
      g.box(MID_X - hw + 2, EAVES + dy, PLAN_D + 1, MID_X + hw - 2, EAVES + dy, PLAN_D + 2, PAL.plasterWarm);
    }
  }
  // Cantilevered oak hoist beam protruding cleanly from gable dormer to z = PLAN_D + 10
  g.box(MID_X - 1, EAVES + 7, PLAN_D - 4, MID_X + 1, EAVES + 9, PLAN_D + 10, PAL.oakDark);
  g.box(MID_X - 1, EAVES + 6, PLAN_D + 2, MID_X + 1, EAVES + 7, PLAN_D + 5, PAL.oakMid); // diagonal brace

  // East-Rear Counting-House Brick Hearth & Continuous Hollow Chimney Flue (x = 122..130, z = 25..33)
  g.box(122, 1, 25, 130, 20, 33, PAL.brickA);
  g.box(123, 21, 26, 129, CHIM_TOP, 32, PAL.brickB);
  g.box(122, CHIM_TOP - 2, 25, 130, CHIM_TOP, 33, PAL.plinthLight); // chimney crown cap
  // Carve firebox opening (facing West into counting house) & continuous hollow smoke flue to crown
  g.clearBox(122, 2, 27, 128, 12, 31);
  g.clearBox(125, 10, 28, 127, CHIM_TOP, 30);
  // Glowing hearth embers inside firebox
  g.box(124, 1, 27, 128, 2, 31, PAL.plinthDark);
  g.box(125, 2, 28, 127, 3, 30, PAL.hearthGlow, MAT_LAMP);
  g.set(126, 4, 29, PAL.emberCore, MAT_LAMP);
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Main Freight Archway (2.80m wide x 2.80m tall, unobstructed)
  g.clearBox(PORTAL_X0, 1, PLAN_D - 4, PORTAL_X1, 28, PLAN_D + 8);
  // 2. North Rear Freight Doorway (2.00m wide x 2.60m tall)
  g.clearBox(MID_X - 10, 1, PLAN_C - 4, MID_X + 10, 26, PLAN_C + 4);
  g.box(MID_X - 11, 27, PLAN_C - 1, MID_X + 11, 28, PLAN_C + 3, PAL.oakDark);
  // 3. West & East Side Arcade Doorways (1.60m wide x 2.50m tall)
  g.clearBox(PLAN_A - 4, 1, 50, PLAN_A + 4, 25, 66);
  g.box(PLAN_A - 1, 26, 49, PLAN_A + 3, 27, 67, PAL.oakDark);
  g.clearBox(PLAN_B - 4, 1, 50, PLAN_B + 4, 25, 66);
  g.box(PLAN_B - 3, 26, 49, PLAN_B + 1, 27, 67, PAL.oakDark);
  // 4. 2F South Gable Hoist Loft Doorway (1.60m wide x 2.30m tall)
  g.clearBox(MID_X - 8, FLOOR2 + 1, PLAN_D - 2, MID_X + 8, FLOOR2 + 24, PLAN_D + 4);
  g.box(MID_X - 9, FLOOR2 + 25, PLAN_D - 1, MID_X + 9, FLOOR2 + 26, PLAN_D + 3, PAL.oakDark);

  // 5. Full-height Stairwell Cutout in West-North Bay BEFORE placing steps (exact width so rails sit on slab!)
  g.clearBox(ST_X0, 1, 37, ST_X1, EAVES - 2, 72);

  // 6. Continuous 36-step solid-riser oak warehouse staircase: South (z=72, y=1) -> North (z=37, y=36)
  for (let i = 0; i < 36; i++) {
    const sy = 1 + i;
    const sz = 72 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.plankDeck);
    g.set(ST_X0, sy, sz, PAL.oakMid);
    g.set(ST_X1, sy, sz, PAL.oakMid);
  }
  // Ensure 2F North landing (z = 24..36) is flush & solid
  g.box(ST_X0 - 1, FLOOR2 - 1, 24, ST_X1 + 2, FLOOR2 - 1, 36, PAL.oakDark);
  g.box(ST_X0 - 1, FLOOR2, 24, ST_X1 + 2, FLOOR2, 36, PAL.plankDeck);

  // 7. 2F Stairwell safety guardrails on East (x = ST_X1 + 1) & South (z = 73) seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, 37, ST_X1 + 1, FLOOR2 + 9, 38, PAL.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, 55, ST_X1 + 1, FLOOR2 + 9, 56, PAL.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, 72, ST_X1 + 1, FLOOR2 + 9, 73, PAL.oakDark);
  g.box(ST_X1 + 1, FLOOR2 + 8, 37, ST_X1 + 1, FLOOR2 + 9, 73, PAL.oakLight);
  g.box(ST_X1 + 1, FLOOR2 + 4, 37, ST_X1 + 1, FLOOR2 + 5, 73, PAL.oakMid);
  g.box(ST_X0, FLOOR2 + 8, 73, ST_X1 + 1, FLOOR2 + 9, 73, PAL.oakLight);
  g.box(ST_X0, FLOOR2 + 1, 72, ST_X0, FLOOR2 + 9, 73, PAL.oakDark);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F East Counting-House Weigh-In Desk & Desk Lamp ---
  g.box(110, 1, 60, 115, 9, 76, PAL.oakDark);
  g.box(109, 10, 59, 116, 10, 77, PAL.plankDeck);
  // Brass balance scale & ledger book
  g.box(112, 11, 64, 113, 15, 65, PAL.bronzeGold, MAT_METAL);
  g.box(111, 14, 62, 114, 14, 67, PAL.bronzeGold, MAT_METAL);
  g.box(111, 11, 70, 114, 11, 74, PAL.awningCream);
  // Warm counting-house desk lamp
  g.box(112, 11, 75, 113, 12, 76, PAL.ironDark, MAT_METAL);
  g.box(112, 13, 75, 113, 14, 76, PAL.lanternWarm, MAT_LAMP);

  // --- 1F Freight Hall Stacked Cargo Crates & Burlap Sacks (South-West & Front Yard) ---
  // Interior SW crates (clear of stairs & doorways)
  g.box(46, 1, 76, 54, 8, 84, PAL.oakLight);
  g.box(46, 4, 76, 54, 4, 84, PAL.oakDark);
  g.box(48, 9, 78, 53, 14, 83, PAL.sackCloth);
  // Exterior front yard unloading crates & ale casks
  g.box(28, 1, 96, 36, 7, 103, PAL.oakLight);
  g.box(38, 1, 97, 44, 6, 102, PAL.sackCloth);
  g.box(118, 1, 96, 125, 8, 103, PAL.oakMid);
  g.box(118, 3, 96, 125, 3, 103, PAL.ironDark, MAT_METAL);
  g.box(118, 6, 96, 125, 6, 103, PAL.ironDark, MAT_METAL);

  // --- 2F Dry-Goods Loft Vault Chests & Packing Workbench ---
  // Packing workbench (x = 48..56, z = 50..64)
  g.box(48, FLOOR2 + 1, 50, 56, FLOOR2 + 9, 64, PAL.oakDark);
  g.box(47, FLOOR2 + 10, 49, 57, FLOOR2 + 10, 65, PAL.plankDeck);
  g.box(50, FLOOR2 + 11, 54, 54, FLOOR2 + 13, 59, PAL.sackCloth);

  // Iron-bound merchant strongboxes & dry-goods racks (x = 98..112, z = 32..44)
  g.box(98, FLOOR2 + 1, 34, 108, FLOOR2 + 7, 42, PAL.oakDark);
  g.box(98, FLOOR2 + 8, 34, 108, FLOOR2 + 8, 42, PAL.oakMid);
  g.box(98, FLOOR2 + 4, 34, 108, FLOOR2 + 4, 42, PAL.ironDark, MAT_METAL);
  g.box(102, FLOOR2 + 5, 42, 104, FLOOR2 + 7, 42, PAL.bronzeGold, MAT_METAL);
  g.box(112, FLOOR2 + 1, 34, 120, FLOOR2 + 9, 42, PAL.oakLight);

  // --- Nighttime Arcade & Interior Hanging Lanterns (all solidly bridged to beams/walls) ---
  // West front arcade hanging lantern (bridged down from front fascia beam at y = 29, z = 100)
  g.box(44, 26, 100, 44, 29, 100, PAL.ironDark, MAT_METAL);
  g.box(43, 23, 99, 45, 25, 101, PAL.lanternWarm, MAT_LAMP);
  g.box(43, 22, 99, 45, 22, 101, PAL.ironDark, MAT_METAL);

  // Main archway flanking wall sconces (bridged directly into South facade z = PLAN_D)
  for (const sx of [57, 95]) {
    g.box(sx, 20, PLAN_D, sx, 21, PLAN_D + 3, PAL.ironDark, MAT_METAL);
    g.box(sx - 1, 22, PLAN_D + 2, sx + 1, 24, PLAN_D + 4, PAL.lanternWarm, MAT_LAMP);
    g.box(sx - 1, 25, PLAN_D + 2, sx + 1, 25, PLAN_D + 4, PAL.ironDark, MAT_METAL);
  }

  // 2F Loft interior wall lanterns (bridged solidly to West & East walls)
  g.box(PLAN_A, FLOOR2 + 21, 56, PLAN_A + 3, FLOOR2 + 22, 56, PAL.ironDark, MAT_METAL);
  g.box(PLAN_A + 2, FLOOR2 + 18, 55, PLAN_A + 4, FLOOR2 + 20, 57, PAL.lanternWarm, MAT_LAMP);
  g.box(PLAN_B - 3, FLOOR2 + 21, 56, PLAN_B, FLOOR2 + 22, 56, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B - 4, FLOOR2 + 18, 55, PLAN_B - 2, FLOOR2 + 20, 57, PAL.lanternWarm, MAT_LAMP);

  // Timber Banner Poles mounted solidly on South 2F wall for clothParts banners
  for (const bx of [62, 90]) {
    g.box(bx, 66, PLAN_D + 1, bx, 66, PLAN_D + 4, PAL.oakDark);
    g.box(bx - 3, 66, PLAN_D + 4, bx + 3, 66, PLAN_D + 4, PAL.ironMid, MAT_METAL);
  }

  // Support bracket under East front arcade beam for the movable lantern (`depot_arcade_sign_lantern`)
  g.box(104, 29, 100, 104, 31, 100, PAL.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Cantilevered Gable Hoist Pulley (`depot_gable_hoist_pulley`)
  // Touches the cantilevered oak hoist beam at (MID_X, EAVES + 7, PLAN_D + 8) -> zero detached cells!
  const pz = PLAN_D + 8;
  g.box(MID_X - 1, EAVES + 5, pz - 1, MID_X + 1, EAVES + 6, pz + 1, PAL.ironDark, MAT_PULLEY);
  g.box(MID_X - 2, EAVES + 3, pz - 2, MID_X + 2, EAVES + 5, pz + 2, PAL.bronzeGold, MAT_PULLEY);
  g.box(MID_X, EAVES - 2, pz, MID_X, EAVES + 2, pz, PAL.sackCloth, MAT_PULLEY); // hoist rope stub

  // 2. Named Movable South Arcade Merchant Lantern (`depot_arcade_sign_lantern`)
  // Touches the iron bracket at (104, 29, 100) -> zero detached cells!
  g.box(104, 27, 100, 104, 28, 100, PAL.ironDark, MAT_LANTERN);
  g.box(103, 26, 99, 105, 26, 101, PAL.ironMid, MAT_LANTERN);
  g.box(103, 23, 99, 105, 25, 101, PAL.lanternWarm, MAT_LANTERN);
  g.box(103, 22, 99, 105, 22, 101, PAL.ironDark, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.children.push({
      name: nodeName,
      buffers: matched,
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

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndYard(g);
  buildFirstFloorAndArcades(g);
  buildSecondFloorRoofAndChimney(g);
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
