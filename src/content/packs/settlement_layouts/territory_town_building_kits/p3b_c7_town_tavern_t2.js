/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_tavern_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B33 Seat 1 Dedicated Rework Module (Unified Variant B VS = 0.0625m):
 * `c7_town_tavern_t2` (领地城镇二级石木大酒馆 / 暖炉大酒馆 / Warm-Hearth Timber Inn)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the North-East bay
 *     with 54 continuous solid-riser oak steps (1.40m wide, >= 3.0m headroom) connecting the 1F
 *     taproom, bar counter & hearth hall (`0.0m`) to the 2F six-bed lodging gallery and South
 *     cantilevered timber viewing balcony (`3.375m`).
 *  2. Unified Variant B 6.25cm Craft: All masonry, plaster, timber, brick, and slate/terracotta
 *     roof surfaces upgraded with `paint()` from `VoxelV3SurfaceCraft.js`, plus `ArchitecturalRelief`
 *     (`archRing` tavern portal voussoirs & `steppedPier` stone pilasters), exposed eaves rafters,
 *     mullioned windows, and stepped twin chimney caps.
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Wrought-iron swinging golden
 *     tankard signboard (`tavern_tankard_signboard`) and 2F balcony brass lantern
 *     (`tavern_balcony_lantern`) resolvable via `handle.object3D.getObjectByName(node)`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_tavern_t2';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 250;
const H = 184;
const D = 186;

const MID_X = sc(78); // 125
const MID_Z = sc(56); // 90

const PLAN_A = sc(22); // 35
const PLAN_B = sc(132); // 211
const PLAN_C = sc(22); // 35
const PLAN_D = sc(90); // 144

const DOOR_X0 = sc(68); // 109
const DOOR_X1 = sc(88); // 141

const GRADE = 0;
const FLOOR2 = sc(34);    // 54 (3.375m 2F guest lodging & viewing balcony deck)
const EAVES = sc(66);     // 106 (6.625m 2F half-timber eaves plate)
const RIDGE = sc(94);     // 150 (9.375m terracotta-and-slate gable ridge)
const CHIM_TOP = sc(108); // 173 (10.875m West great hearth chimney crown)

// Continuous interior oak staircase in North-East bay: x = 170..192, ascending South (z=112, y=1) -> North (z=59, y=54)
const ST_X0 = sc(106); // 170
const ST_X1 = sc(120); // 192
const ST_Z_START = sc(70); // 112
const ST_Z_END = ST_Z_START - (FLOOR2 - 1); // 59

const NOMINAL_CX = 125.0;
const NOMINAL_CZ = 93.0;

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

const SIGN_NODE = 'tavern_tankard_signboard';
const LANTERN_NODE = 'tavern_balcony_lantern';

const MAT_SIGN = 'kinetic_tankard_signboard';
const MAT_LANTERN = 'kinetic_balcony_lantern';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  plinthDark: 0x4b5159,
  plinthMid: 0x5d646e,
  plinthLight: 0x7a828f,
  cobbleDark: 0x5b5e63,
  cobbleMid: 0x6e7175,
  cobbleLight: 0x85898e,
  plasterWarm: 0xdfd6c5,
  plasterShade: 0xc5bca9,
  oakDark: 0x4a3423,
  oakMid: 0x6e4f37,
  oakLight: 0x8d6746,
  plankDeck: 0xa67c52,
  roofMain: 0x8c4734,
  roofAlt: 0x733828,
  roofSlate: 0x495866,
  roofRidge: 0x454e59,
  brickA: 0x844b3b,
  brickB: 0x6d3b2e,
  shutterBlue: 0x3b596e,
  bannerAmber: 0xd4963a,
  bannerCrimson: 0x9b2f26,
  quiltBlue: 0x3f647a,
  quiltCream: 0xe3dccb,
  ironDark: 0x2a2f37,
  ironMid: 0x444b56,
  bronzeGold: 0xc89a42,
  hearthGlow: 0xff621f,
  emberCore: 0xffbc4c,
  lanternWarm: 0xffd27a,
});

// VoxelV3SurfaceCraft procedural painters
const P = Object.freeze({
  plinthDark: paint('ashlar', PAL.plinthDark),
  plinthMid: paint('ashlar', PAL.plinthMid),
  plinthWarm: paint('ashlar', 0x69707a),
  plinthLight: paint('ashlar', PAL.plinthLight),
  cobbleDark: paint('ashlar', PAL.cobbleDark),
  cobbleMid: paint('ashlar', PAL.cobbleMid),
  cobbleLight: paint('ashlar', PAL.cobbleLight),
  plasterWarm: paint('plaster', PAL.plasterWarm),
  plasterShade: paint('plaster', PAL.plasterShade),
  oakDark: paint('timber', PAL.oakDark),
  oakMid: paint('timber', PAL.oakMid),
  oakLight: paint('timber', PAL.oakLight),
  plankDeck: paint('timber', PAL.plankDeck),
  roofMain: paint('tile', PAL.roofMain),
  roofAlt: paint('tile', PAL.roofAlt),
  roofWarm: paint('tile', 0x9e543e),
  roofSlate: paint('tile', PAL.roofSlate),
  roofRidge: paint('tile', PAL.roofRidge),
  brickA: paint('ashlar', PAL.brickA),
  brickB: paint('ashlar', PAL.brickB),
  shutterBlue: paint('timber', PAL.shutterBlue),
  bannerCrimson: paint('silk', PAL.bannerCrimson),
  quiltBlue: paint('silk', PAL.quiltBlue),
  quiltCream: paint('silk', PAL.quiltCream),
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
  ownerNum: 714,
  name: '领地城镇二级石木大酒馆',
  nameEn: 'Warm-Hearth Timber Inn (Tier 2)',
  districtId: 'territory_town_hospitality_quarter',
  paletteKey: 'territory_warmstone_oak_amber',
  buildingRole: 'territory_tavern_t2',
  upgradeLineId: 'town_tavern',
  tier: 2,
  stories: 2,
  residentBeds: 6,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: EAVES,
  ridge: RIDGE,
  chimneyTop: CHIM_TOP,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: toM(DOOR_X1 - DOOR_X0),
  doorH: toM(sc(26)),
  doorClearWidthM: toM(DOOR_X1 - DOOR_X0),
  doorClearHeightM: toM(sc(26)),
  tags: Object.freeze(['territory_kit', 'town_tavern', 'tier_2', 'hearth_inn', 'recruitment']),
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
    widthCells: DOOR_X1 - DOOR_X0,
    heightCells: sc(26),
  }),
  doorClearanceMeters: toM(DOOR_X1 - DOOR_X0),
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
      id: 'south_tavern_main_door',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(DOOR_X1 - DOOR_X0),
      clearHeightM: toM(sc(26)),
    }),
    Object.freeze({
      id: 'north_kitchen_service_door',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(sc(16)),
      clearHeightM: toM(sc(25)),
    }),
    Object.freeze({
      id: 'east_ale_yard_door',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(sc(59)),
      clearWidthM: toM(sc(14)),
      clearHeightM: toM(sc(25)),
    }),
    Object.freeze({
      id: 'south_2f_balcony_door',
      side: 'south',
      x: lx(MID_X),
      y: ly(FLOOR2),
      z: lz(PLAN_D),
      clearWidthM: toM(sc(16)),
      clearHeightM: toM(sc(24)),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_oak_grand_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(sc(113)), y: 0, z: lz(ST_Z_START) }),
      end: Object.freeze({ x: lx(sc(113)), y: ly(FLOOR2), z: lz(ST_Z_END) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_taproom_hall_1f',
      name: '一层暖炉酒馆大厅与吧台',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(32)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(25)), y: 0, z: lz(sc(25)) }),
        max: Object.freeze({ x: lx(sc(129)), y: ly(sc(32)), z: lz(sc(87)) }),
      }),
    }),
    Object.freeze({
      id: 'tavern_guest_lodging_2f',
      name: '二层工匠客房与雅座走廊',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(23)), y: ly(FLOOR2), z: lz(sc(23)) }),
        max: Object.freeze({ x: lx(sc(131)), y: ly(EAVES), z: lz(sc(89)) }),
      }),
    }),
    Object.freeze({
      id: 'tavern_south_viewing_balcony_2f',
      name: '二层南向观景木阳台',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(46)), y: ly(FLOOR2), z: lz(sc(92)) }),
        max: Object.freeze({ x: lx(sc(110)), y: ly(EAVES), z: lz(sc(102)) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.15,
    amplitude: 0.16,
    pivot: Object.freeze([lx(sc(56)), ly(sc(29)), lz(sc(100))]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.12,
    pivot: Object.freeze([lx(MID_X), ly(EAVES - 3), lz(sc(100))]),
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
    kind: 'tavern_ale_cellar_pantry',
    slots: 28,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_tavern_south_door',
      [lx(MID_X), 0, lz(PLAN_D + sc(10))],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + sc(14))]
    ),
    makeSocket(
      'sock_taproom_bar_counter',
      [lx(sc(76)), 0, lz(sc(44))],
      [lx(sc(76)), 0, lz(sc(36))],
      [lx(sc(76)), 0, lz(sc(48))]
    ),
    makeSocket(
      'sock_roasting_hearth',
      [lx(sc(34)), 0, lz(sc(56))],
      [lx(sc(26)), 0, lz(sc(56))],
      [lx(sc(38)), 0, lz(sc(56))]
    ),
    makeSocket(
      'sock_tavern_ale_pantry',
      [lx(sc(52)), 0, lz(sc(38))],
      [lx(sc(44)), 0, lz(sc(30))],
      [lx(sc(56)), 0, lz(sc(40))]
    ),
    makeSocket(
      'sock_tankard_signboard',
      [lx(sc(56)), 0, lz(sc(104))],
      [lx(sc(56)), ly(sc(26)), lz(sc(100))],
      [lx(sc(56)), 0, lz(sc(108))],
      SIGN_NODE
    ),
    makeSocket(
      'sock_balcony_lantern',
      [lx(MID_X), ly(FLOOR2), lz(sc(96))],
      [lx(MID_X), ly(EAVES - sc(6)), lz(sc(100))],
      [lx(MID_X), ly(FLOOR2), lz(sc(94))],
      LANTERN_NODE
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tavern_main_south',
      kind: 'door',
      socket: 'sock_tavern_south_door',
      at: Object.freeze([lx(MID_X), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_taproom_bar',
      kind: 'counter',
      socket: 'sock_taproom_bar_counter',
      at: Object.freeze([lx(sc(76)), 0, lz(sc(36))]),
    }),
    Object.freeze({
      id: 'station_roasting_hearth',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_roasting_hearth',
      at: Object.freeze([lx(sc(26)), 0, lz(sc(56))]),
    }),
    Object.freeze({
      id: 'storage_tavern_ale_pantry',
      kind: 'storage',
      socket: 'sock_tavern_ale_pantry',
      at: Object.freeze([lx(sc(44)), 0, lz(sc(30))]),
      slots: 28,
      accepts: Object.freeze(['food', 'drink', 'consumable']),
    }),
    Object.freeze({
      id: 'control_tankard_signboard',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_tankard_signboard',
      at: Object.freeze([lx(sc(56)), ly(sc(26)), lz(sc(100))]),
    }),
    Object.freeze({
      id: 'control_balcony_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_balcony_lantern',
      at: Object.freeze([lx(MID_X), ly(EAVES - sc(6)), lz(sc(100))]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(sc(44)), ly(sc(17)), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(sc(112)), ly(sc(17)), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(sc(48)), ly(sc(17)), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
  Object.freeze({ position: Object.freeze([lx(sc(106)), ly(sc(17)), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
  Object.freeze({ position: Object.freeze([lx(sc(38)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(118)), ly(FLOOR2 + sc(16)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(48)), ly(FLOOR2 + sc(16)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(sc(106)), ly(FLOOR2 + sc(16)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 3), ly(FLOOR2 + sc(16)), lz(sc(76))]), size: Object.freeze([0.08, 1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 3), ly(FLOOR2 + sc(16)), lz(sc(76))]), size: Object.freeze([0.08, 1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(sc(54)), ly(EAVES + sc(8)), lz(PLAN_D - 3)]), size: Object.freeze([1.0, 0.9, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(sc(102)), ly(EAVES + sc(8)), lz(PLAN_D - 3)]), size: Object.freeze([1.0, 0.9, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
]);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(sc(58)), ly(sc(54)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.8, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerAmber, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(98)), ly(sc(54)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.8, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerAmber, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(64)), ly(sc(26)), lz(PLAN_D + sc(12))]), size: Object.freeze([0.65, 1.3, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(92)), ly(sc(26)), lz(PLAN_D + sc(12))]), size: Object.freeze([0.65, 1.3, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + sc(5)), ly(sc(27)), lz(sc(44))]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, -0.38]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + sc(5)), ly(sc(27)), lz(sc(74))]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, -0.38]), tint: PAL.bannerAmber, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildFoundationAndApron(g) {
  const fx0 = sc(14); // 22
  const fx1 = sc(142); // 227 (206 * 0.0625 = 12.875m)
  const fz0 = sc(14); // 22
  const fz1 = sc(108); // 173 (152 * 0.0625 = 9.50m)
  g.box(fx0, 0, fz0, fx1, 0, fz1, P.cobbleMid);
  for (let x = fx0; x <= fx1; x += 9) {
    for (let z = PLAN_D; z <= fz1; z += 9) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.30 ? P.cobbleDark : n < 0.72 ? P.cobbleMid : P.cobbleLight;
      g.box(x, 0, z, Math.min(fx1, x + 8), 0, Math.min(fz1, z + 8), col);
    }
  }
  g.box(PLAN_A + 3, 0, PLAN_C + 3, PLAN_B - 3, 0, PLAN_D - 3, P.plankDeck);
  for (let x = PLAN_A + 6; x <= PLAN_B - 6; x += 12) {
    g.box(x, 0, PLAN_C + 3, x + 1, 0, PLAN_D - 3, P.oakMid);
  }
}

function buildFirstFloorStoneWallsAndPorches(g, isLod1) {
  const wallT = 4;
  const plinthH = sc(14); // 22
  const top1F = sc(32); // 51

  // 1F Cut-bluestone masonry ground story
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, plinthH, PLAN_C + wallT, P.plinthMid);
  g.box(PLAN_A, 1, PLAN_D - wallT, PLAN_B, plinthH, PLAN_D, P.plinthMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + wallT, plinthH, PLAN_D, P.plinthMid);
  g.box(PLAN_B - wallT, 1, PLAN_C, PLAN_B, plinthH, PLAN_D, P.plinthMid);

  // Heavy stone cap trim belt
  g.box(PLAN_A - 1, plinthH, PLAN_C - 1, PLAN_B + 1, plinthH + 1, PLAN_C + wallT, P.plinthLight);
  g.box(PLAN_A - 1, plinthH, PLAN_D - wallT, PLAN_B + 1, plinthH + 1, PLAN_D + 1, P.plinthLight);
  g.box(PLAN_A - 1, plinthH, PLAN_C - 1, PLAN_A + wallT, plinthH + 1, PLAN_D + 1, P.plinthLight);
  g.box(PLAN_B - wallT, plinthH, PLAN_C - 1, PLAN_B + 1, plinthH + 1, PLAN_D + 1, P.plinthLight);

  // Upper 1F warm stone-and-plaster belt
  g.box(PLAN_A, plinthH + 2, PLAN_C, PLAN_B, top1F, PLAN_C + wallT, P.plasterWarm);
  g.box(PLAN_A, plinthH + 2, PLAN_D - wallT, PLAN_B, top1F, PLAN_D, P.plasterWarm);
  g.box(PLAN_A, plinthH + 2, PLAN_C, PLAN_A + wallT, top1F, PLAN_D, P.plasterWarm);
  g.box(PLAN_B - wallT, plinthH + 2, PLAN_C, PLAN_B, top1F, PLAN_D, P.plasterWarm);

  // Corner bluestone quoins & 1F timber lintel plates
  for (const [cx, cz] of [[PLAN_A, PLAN_C], [PLAN_B - wallT, PLAN_C], [PLAN_A, PLAN_D - wallT], [PLAN_B - wallT, PLAN_D - wallT]]) {
    g.box(cx, 1, cz, cx + wallT, top1F, cz + wallT, P.plinthDark);
  }
  for (let x = PLAN_A + sc(14); x <= PLAN_B - sc(14); x += sc(14)) {
    g.box(x, plinthH + 2, PLAN_D - wallT, x + 2, top1F, PLAN_D, P.oakDark);
    g.box(x, plinthH + 2, PLAN_C, x + 2, top1F, PLAN_C + wallT, P.oakDark);
  }

  // ArchitecturalRelief 6.25cm stepped piers & arch rings on 1F stone facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  archRing(frontStamp, {
    center: MID_X,
    spring: sc(18),
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.plinthLight,
    joint: P.plinthDark,
    key: P.bronzeGold,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: sc(18),
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.plinthLight,
    joint: P.plinthDark,
    key: P.plinthMid,
  });
  if (!isLod1) {
    steppedPier(frontStamp, { center: DOOR_X0 - 4, base: 1, spring: top1F - 3, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(frontStamp, { center: DOOR_X1 + 4, base: 1, spring: top1F - 3, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rearStamp, { center: MID_X - 18, base: 1, spring: top1F - 3, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rearStamp, { center: MID_X + 18, base: 1, spring: top1F - 3, half: 3, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rightStamp, { center: sc(42), base: 1, spring: top1F - 3, half: 2, stone: P.plinthWarm, trim: P.plinthLight });
    steppedPier(rightStamp, { center: sc(74), base: 1, spring: top1F - 3, half: 2, stone: P.plinthWarm, trim: P.plinthLight });
  }

  // Front South Tavern Porch & 2F Viewing Balcony Support Columns
  const porchZ = sc(100); // 160
  for (const px of [sc(47), sc(65), sc(91), sc(109)]) {
    g.box(px - 2, 1, porchZ, px + 2, 10, porchZ + 3, P.plinthMid);
    g.box(px - 1, 11, porchZ, px + 1, FLOOR2 - 1, porchZ + 2, P.oakDark);
    g.box(px - 1, FLOOR2 - 4, PLAN_D, px + 1, FLOOR2 - 1, porchZ + 2, P.oakDark);
  }
  g.box(sc(46), FLOOR2 - 4, porchZ, sc(110), FLOOR2 - 1, porchZ + 3, P.oakDark);

  // Swung-Open Heavy Oak Doors outside portal jambs
  g.box(DOOR_X0 - 6, 1, PLAN_D + 2, DOOR_X0 - 3, sc(24), PLAN_D + 4, P.oakDark);
  g.box(DOOR_X1 + 3, 1, PLAN_D + 2, DOOR_X1 + 6, sc(24), PLAN_D + 4, P.oakDark);

  // East Ale-Barrel Porch Roof & Columns
  for (const pz of [sc(38), sc(60), sc(80)]) {
    g.box(sc(138), 1, pz, sc(139) + 1, sc(28), pz + 2, P.oakDark);
    g.box(PLAN_B, sc(27), pz, sc(139) + 1, sc(28), pz + 2, P.oakDark);
  }
  g.box(sc(138), sc(27), sc(37), sc(139) + 1, sc(29), sc(81), P.oakDark);
  g.box(PLAN_B, sc(29), sc(37), sc(139) + 1, sc(30) + 1, sc(81), P.roofMain);

  // Carve 1F South & North Window Openings matching GLASS_PANES
  for (const wx of [sc(44), sc(112)]) {
    g.clearBox(wx - 11, sc(11), PLAN_D - wallT - 1, wx + 11, sc(22), PLAN_D + 1);
    g.box(wx - 13, sc(10), PLAN_D - wallT, wx + 13, sc(10) + 1, PLAN_D + 2, P.oakLight);
    g.box(wx - 13, sc(23), PLAN_D - wallT, wx + 13, sc(23) + 1, PLAN_D + 2, P.oakDark);
    if (!isLod1) {
      g.box(wx, sc(11), PLAN_D - 1, wx, sc(22), PLAN_D - 1, P.oakDark);
      g.box(wx - 11, sc(17), PLAN_D - 1, wx + 11, sc(17), PLAN_D - 1, P.oakDark);
    }
    g.box(wx - 16, sc(11), PLAN_D + 1, wx - 13, sc(22), PLAN_D + 2, P.shutterBlue);
    g.box(wx + 13, sc(11), PLAN_D + 1, wx + 16, sc(22), PLAN_D + 2, P.shutterBlue);
  }
  for (const wx of [sc(48), sc(106)]) {
    g.clearBox(wx - 10, sc(11), PLAN_C - 1, wx + 10, sc(22), PLAN_C + wallT + 1);
    g.box(wx - 11, sc(10), PLAN_C - 2, wx + 11, sc(10) + 1, PLAN_C + wallT, P.oakLight);
    g.box(wx - 11, sc(23), PLAN_C - 2, wx + 11, sc(23) + 1, PLAN_C + wallT, P.oakDark);
    if (!isLod1) g.box(wx, sc(11), PLAN_C + 1, wx, sc(22), PLAN_C + 1, P.oakDark);
  }
}

function buildSecondFloorBalconyRoofAndChimneys(g, isLod1) {
  // 2F Jettied Corbels
  for (let x = PLAN_A; x <= PLAN_B; x += 14) {
    g.box(x, FLOOR2 - 5, PLAN_D + 1, x + 3, FLOOR2 - 2, PLAN_D + 4, P.oakDark);
    g.box(x, FLOOR2 - 5, PLAN_C - 4, x + 3, FLOOR2 - 2, PLAN_C - 1, P.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 14) {
    g.box(PLAN_A - 4, FLOOR2 - 5, z, PLAN_A - 1, FLOOR2 - 2, z + 3, P.oakDark);
    g.box(PLAN_B + 1, FLOOR2 - 5, z, PLAN_B + 4, FLOOR2 - 2, z + 3, P.oakDark);
  }

  // Continuous 2F Lodging Deck Slab
  g.box(PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2 - 1, PLAN_D + 3, P.oakDark);
  g.box(PLAN_A - 3, FLOOR2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, P.plankDeck);
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, FLOOR2, PLAN_C - 3, x + 1, FLOOR2, PLAN_D + 3, P.oakMid);
  }

  // 2F South Cantilevered Timber Viewing Balcony Deck & Balustrade
  const balZ = sc(102); // 163
  g.box(sc(46), FLOOR2 - 2, PLAN_D + 3, sc(110), FLOOR2 - 1, balZ, P.oakDark);
  g.box(sc(46), FLOOR2, PLAN_D + 3, sc(110), FLOOR2, balZ, P.plankDeck);
  for (const bx of [sc(46), sc(62), MID_X, sc(94), sc(110)]) {
    g.box(bx, FLOOR2 + 1, balZ - 2, bx + 2, FLOOR2 + 14, balZ, P.oakDark);
  }
  g.box(sc(46), FLOOR2 + 12, balZ - 2, sc(110) + 2, FLOOR2 + 14, balZ, P.oakLight);
  g.box(sc(46), FLOOR2 + 6, balZ - 2, sc(110) + 2, FLOOR2 + 8, balZ, P.oakMid);
  g.box(sc(46), FLOOR2 + 12, PLAN_D + 3, sc(46) + 2, FLOOR2 + 14, balZ, P.oakLight);
  g.box(sc(46), FLOOR2 + 6, PLAN_D + 3, sc(46) + 2, FLOOR2 + 8, balZ, P.oakMid);
  g.box(sc(110), FLOOR2 + 12, PLAN_D + 3, sc(110) + 2, FLOOR2 + 14, balZ, P.oakLight);
  g.box(sc(110), FLOOR2 + 6, PLAN_D + 3, sc(110) + 2, FLOOR2 + 8, balZ, P.oakMid);
  // Balcony overhead timber canopy beam & posts
  const porchZ = sc(100);
  g.box(sc(46), FLOOR2 + 15, porchZ, sc(46) + 2, EAVES, porchZ + 2, P.oakDark);
  g.box(sc(110), FLOOR2 + 15, porchZ, sc(110) + 2, EAVES, porchZ + 2, P.oakDark);
  g.box(sc(46), EAVES - 3, porchZ, sc(110) + 2, EAVES, porchZ + 2, P.oakDark);
  g.box(sc(46), EAVES - 1, PLAN_D + 3, sc(110) + 2, EAVES + 1, porchZ + 2, P.roofSlate);

  // 2F Half-Timber Walls (y = FLOOR2+1..EAVES-1)
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_C + 1, P.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_D - 1, PLAN_B + 3, EAVES - 1, PLAN_D + 3, P.plasterWarm);
  g.box(PLAN_A - 3, FLOOR2 + 1, PLAN_C - 3, PLAN_A + 1, EAVES - 1, PLAN_D + 3, P.plasterWarm);
  g.box(PLAN_B - 1, FLOOR2 + 1, PLAN_C - 3, PLAN_B + 3, EAVES - 1, PLAN_D + 3, P.plasterWarm);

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

  // Carve 2F Windows matching GLASS_PANES
  const wY0 = FLOOR2 + sc(10);
  const wY1 = FLOOR2 + sc(22);
  for (const wx of [sc(38), sc(118)]) {
    g.clearBox(wx - 10, wY0, PLAN_D - 2, wx + 10, wY1, PLAN_D + 4);
    g.box(wx - 11, wY0 - 2, PLAN_D - 1, wx + 11, wY0 - 1, PLAN_D + 5, P.oakLight);
    g.box(wx - 11, wY1 + 1, PLAN_D - 1, wx + 11, wY1 + 2, PLAN_D + 5, P.oakDark);
    if (!isLod1) g.box(wx, wY0, PLAN_D + 1, wx, wY1, PLAN_D + 1, P.oakDark);
  }
  for (const wx of [sc(48), sc(106)]) {
    g.clearBox(wx - 10, wY0, PLAN_C - 4, wx + 10, wY1, PLAN_C + 2);
    g.box(wx - 11, wY0 - 2, PLAN_C - 5, wx + 11, wY0 - 1, PLAN_C + 1, P.oakLight);
    g.box(wx - 11, wY1 + 1, PLAN_C - 5, wx + 11, wY1 + 2, PLAN_C + 1, P.oakDark);
    if (!isLod1) g.box(wx, wY0, PLAN_C - 1, wx, wY1, PLAN_C - 1, P.oakDark);
  }
  g.clearBox(PLAN_A - 4, wY0, sc(70), PLAN_A + 2, wY1, sc(82));
  g.box(PLAN_A - 5, wY0 - 2, sc(69), PLAN_A + 1, wY0 - 1, sc(83), P.oakLight);
  g.clearBox(PLAN_B - 2, wY0, sc(70), PLAN_B + 4, wY1, sc(82));
  g.box(PLAN_B - 1, wY0 - 2, sc(69), PLAN_B + 5, wY0 - 1, sc(83), P.oakLight);

  // Exposed eaves rafter tails
  if (!isLod1) {
    for (let x = PLAN_A - 6; x <= PLAN_B + 6; x += 10) {
      g.box(x, EAVES - 2, PLAN_C - 8, x + 2, EAVES, PLAN_C - 2, P.oakDark);
      g.box(x, EAVES - 2, PLAN_D + 2, x + 2, EAVES, PLAN_D + 8, P.oakDark);
    }
  }

  // Steep Terracotta-and-Slate Gable Roof (y = EAVES..RIDGE)
  const roofHalfZ = sc(39); // 62
  const roofH = RIDGE - EAVES; // 44
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 9;
    const x1 = PLAN_B + 9;
    const tileCol = dy < 6 ? P.roofSlate : (((dy >> 1) % 3 === 0) ? P.roofMain : (((dy >> 1) % 3 === 1) ? P.roofAlt : P.roofWarm));

    g.box(PLAN_A - 3, y, z0, PLAN_B + 3, yTop, z1, tileCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 6), tileCol);
    g.box(x0, y, Math.max(z0, z1 - 6), x1, yTop, z1, tileCol);

    if (z0 + 6 <= z1 - 6) {
      g.box(PLAN_A - 3, y, z0 + 6, PLAN_A - 1, yTop, z1 - 6, P.plasterShade);
      g.box(PLAN_B + 1, y, z0 + 6, PLAN_B + 3, yTop, z1 - 6, P.plasterShade);
    }
  }
  g.box(PLAN_A - 11, RIDGE, MID_Z - 2, PLAN_B + 11, RIDGE + 3, MID_Z + 2, P.roofRidge);

  // Twin South Roof Dormers
  for (const dx of [sc(54), sc(102)]) {
    g.box(dx - 11, EAVES + 3, PLAN_D - 13, dx + 11, EAVES + 19, PLAN_D - 2, P.plasterWarm);
    g.clearBox(dx - 8, EAVES + 6, PLAN_D - 5, dx + 8, EAVES + 17, PLAN_D);
    for (let ry = 0; ry <= 11; ry += 1) {
      const hw = Math.max(2, 13 - ry);
      g.box(dx - hw, EAVES + 18 + ry, PLAN_D - 16, dx + hw, EAVES + 18 + ry, PLAN_D, ry % 2 === 0 ? P.roofMain : P.roofAlt);
    }
  }

  // Twin Stone-and-Brick Fireplace Chimneys with Continuous Unobstructed Hollow Flues
  // 1. West Great Roasting Hearth & Chimney
  g.box(sc(16), 1, sc(50), sc(26), sc(36), sc(62), P.plinthMid);
  g.box(sc(17), sc(37), sc(51), sc(25), CHIM_TOP, sc(61), P.brickA);
  g.box(sc(16), sc(60), sc(50), sc(26), sc(61) + 1, sc(62), P.ironDark, MAT_METAL);
  g.box(sc(16) - 1, CHIM_TOP - 5, sc(50) - 1, sc(26) + 1, CHIM_TOP - 3, sc(62) + 1, P.plinthWarm);
  g.box(sc(16), CHIM_TOP - 3, sc(50), sc(26), CHIM_TOP, sc(62), P.plinthLight);
  g.clearBox(sc(20), 3, sc(53), sc(27), sc(13), sc(59));
  g.clearBox(sc(19), sc(10), sc(54), sc(23), CHIM_TOP, sc(58));
  g.box(sc(18), 1, sc(53), sc(25), 3, sc(59), P.plinthDark);
  g.box(sc(20), 3, sc(54), sc(23), 5, sc(58), PAL.hearthGlow, MAT_LAMP);
  g.box(sc(21), 6, sc(55), sc(22), 8, sc(57), PAL.emberCore, MAT_LAMP);

  // 2. East-Rear Kitchen Hearth & Secondary Chimney
  const chim2Top = CHIM_TOP - 6;
  g.box(sc(126), 1, sc(24), sc(134), sc(26), sc(32), P.plinthMid);
  g.box(sc(127), sc(27), sc(25), sc(133), chim2Top, sc(31), P.brickB);
  g.box(sc(126) - 1, chim2Top - 4, sc(24) - 1, sc(134) + 1, chim2Top - 2, sc(32) + 1, P.plinthWarm);
  g.box(sc(126), chim2Top - 2, sc(24), sc(134), chim2Top, sc(32), P.plinthLight);
  g.clearBox(sc(125), 3, sc(26), sc(131), sc(10), sc(30));
  g.clearBox(sc(129), sc(8), sc(27), sc(131), chim2Top, sc(29));
  g.box(sc(127), 1, sc(26), sc(131), 3, sc(30), P.plinthDark);
  g.box(sc(128), 3, sc(27), sc(130), 5, sc(29), PAL.hearthGlow, MAT_LAMP);
  g.box(sc(129), 6, sc(28), sc(129) + 1, 7, sc(28) + 1, PAL.emberCore, MAT_LAMP);
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Main Tavern Portal
  g.clearBox(DOOR_X0, 1, PLAN_D - 6, DOOR_X1, sc(26), PLAN_D + 10);
  // 2. North Rear Kitchen Service Doorway
  g.clearBox(MID_X - sc(8), 1, PLAN_C - 6, MID_X + sc(8), sc(25), PLAN_C + 6);
  g.box(MID_X - sc(9), sc(26), PLAN_C - 2, MID_X + sc(9), sc(27), PLAN_C + 5, P.oakDark);
  // 3. East Ale-Yard Side Doorway
  g.clearBox(PLAN_B - 6, 1, sc(52), PLAN_B + 6, sc(25), sc(66));
  g.box(PLAN_B - 5, sc(26), sc(51), PLAN_B + 2, sc(27), sc(67), P.oakDark);
  // 4. 2F South Viewing Balcony Doorway
  g.clearBox(MID_X - sc(8), FLOOR2 + 1, PLAN_D - 4, MID_X + sc(8), FLOOR2 + sc(25), PLAN_D + 6);
  g.box(MID_X - sc(9), FLOOR2 + sc(26), PLAN_D - 2, MID_X + sc(9), FLOOR2 + sc(27), PLAN_D + 5, P.oakDark);

  // 5. Full-height Stairwell Cutout in North-East Bay BEFORE placing steps
  g.clearBox(ST_X0, 1, ST_Z_END, ST_X1, EAVES - 3, ST_Z_START);

  // 6. Continuous 54-step solid-riser oak grand staircase: South -> North
  for (let i = 0; i < FLOOR2; i += 1) {
    const sy = 1 + i;
    const sz = ST_Z_START - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P.plankDeck);
    g.box(ST_X0, sy, sz, ST_X0 + 1, sy, sz, P.oakMid);
    g.box(ST_X1 - 1, sy, sz, ST_X1, sy, sz, P.oakMid);
  }
  // Ensure 2F North landing is flush & solid
  g.box(ST_X0 - 3, FLOOR2 - 2, sc(24), ST_X1 + 2, FLOOR2 - 1, ST_Z_END - 1, P.oakDark);
  g.box(ST_X0 - 3, FLOOR2, sc(24), ST_X1 + 2, FLOOR2, ST_Z_END - 1, P.plankDeck);

  // 7. 2F Stairwell safety guardrails seated cleanly on uncut FLOOR2 slab
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_END, ST_X0 - 1, FLOOR2 + 14, ST_Z_END + 2, P.oakDark);
  g.box(ST_X0 - 2, FLOOR2 + 1, Math.round((ST_Z_END + ST_Z_START) * 0.5), ST_X0 - 1, FLOOR2 + 14, Math.round((ST_Z_END + ST_Z_START) * 0.5) + 2, P.oakDark);
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_START, ST_X0 - 1, FLOOR2 + 14, ST_Z_START + 2, P.oakDark);
  g.box(ST_X0 - 2, FLOOR2 + 12, ST_Z_END, ST_X0 - 1, FLOOR2 + 14, ST_Z_START + 2, P.oakLight);
  g.box(ST_X0 - 2, FLOOR2 + 6, ST_Z_END, ST_X0 - 1, FLOOR2 + 8, ST_Z_START + 2, P.oakMid);
  g.box(ST_X0 - 2, FLOOR2 + 12, ST_Z_START + 1, ST_X1, FLOOR2 + 14, ST_Z_START + 2, P.oakLight);
  g.box(ST_X1 - 1, FLOOR2 + 1, ST_Z_START + 1, ST_X1, FLOOR2 + 14, ST_Z_START + 2, P.oakDark);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F Taproom Bar Counter, Ale Casks & Banquet Tables ---
  g.box(sc(56), 1, sc(34), sc(96), sc(9), sc(39), P.oakDark);
  g.box(sc(55), sc(10), sc(33), sc(97), sc(10) + 1, sc(40), P.plankDeck);
  for (const tx of [sc(62), sc(74), sc(86)]) {
    g.box(tx, sc(11), sc(36), tx + 2, sc(13), sc(37), P.bronzeGold, MAT_METAL);
  }

  // Ale Pantry Strongbox & Cask Rack
  g.box(sc(38), 1, sc(27), sc(48), sc(7), sc(33), P.oakMid);
  g.box(sc(38), sc(3), sc(27), sc(48), sc(3) + 1, sc(33), P.ironDark, MAT_METAL);
  g.box(sc(38), sc(6), sc(27), sc(48), sc(6) + 1, sc(33), P.ironDark, MAT_METAL);
  g.box(sc(42), sc(4), sc(33), sc(44), sc(6), sc(33) + 1, P.bronzeGold, MAT_METAL);

  // Two Oak Banquet Tables & Benches in 1F Taproom
  for (const [tx0, tz0] of [[sc(38), sc(60)], [sc(38), sc(76)]]) {
    g.box(tx0, 1, tz0, tx0 + sc(18), sc(7), tz0 + sc(8), P.oakDark);
    g.box(tx0 - 2, sc(8), tz0 - 2, tx0 + sc(19), sc(8) + 1, tz0 + sc(9), P.plankDeck);
    g.box(tx0 + 3, 1, tz0 - 6, tx0 + sc(16), sc(4), tz0 - 3, P.oakMid);
    g.box(tx0 + 3, 1, tz0 + sc(10), tx0 + sc(16), sc(4), tz0 + sc(12), P.oakMid);
  }

  // Exterior East Ale-Yard Cask Stack
  for (const cz of [sc(42), sc(72)]) {
    g.box(sc(133), 1, cz, sc(137), sc(7), cz + sc(6), P.oakMid);
    g.box(sc(133), sc(3), cz, sc(137), sc(3) + 1, cz + sc(6), P.ironDark, MAT_METAL);
    g.box(sc(133), sc(6), cz, sc(137), sc(6) + 1, cz + sc(6), P.ironDark, MAT_METAL);
  }

  // --- 2F Six-Bed Craftsman Lodging Hall ---
  const bedCoords = [
    [sc(28), sc(30)], [sc(28), sc(46)], [sc(28), sc(62)],
    [sc(54), sc(28)], [sc(74), sc(28)], [sc(90), sc(28)],
  ];
  for (let i = 0; i < bedCoords.length; i += 1) {
    const [bx, bz] = bedCoords[i];
    g.box(bx, FLOOR2 + 1, bz, bx + sc(10), FLOOR2 + 6, bz + sc(7), P.oakDark);
    g.box(bx + 2, FLOOR2 + 7, bz + 2, bx + sc(9), FLOOR2 + 9, bz + sc(6), i % 2 === 0 ? P.quiltBlue : P.bannerCrimson);
    g.box(bx + 2, FLOOR2 + 9, bz + 2, bx + 5, FLOOR2 + 11, bz + sc(6), P.quiltCream);
  }

  // --- Nighttime Porch, Taproom & Guest-Hall Lanterns ---
  const porchZ = sc(100);
  for (const lx0 of [sc(65), sc(91)]) {
    g.box(lx0, sc(27), porchZ - 3, lx0 + 1, FLOOR2 - 4, porchZ - 2, P.ironDark, MAT_METAL);
    g.box(lx0 - 1, sc(24), porchZ - 4, lx0 + 2, sc(26), porchZ - 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx0 - 1, sc(23), porchZ - 4, lx0 + 2, sc(23) + 1, porchZ - 1, P.ironDark, MAT_METAL);
  }

  for (const sx of [sc(64), sc(88)]) {
    g.box(sx, sc(20), PLAN_C + 4, sx + 1, sc(21), PLAN_C + 8, P.ironDark, MAT_METAL);
    g.box(sx - 1, sc(22), PLAN_C + 6, sx + 2, sc(24), PLAN_C + 10, PAL.lanternWarm, MAT_LAMP);
  }

  g.box(PLAN_A, FLOOR2 + sc(20), sc(54), PLAN_A + 5, FLOOR2 + sc(21), sc(54) + 1, P.ironDark, MAT_METAL);
  g.box(PLAN_A + 3, FLOOR2 + sc(17), sc(53), PLAN_A + 6, FLOOR2 + sc(19), sc(55), PAL.lanternWarm, MAT_LAMP);
  g.box(PLAN_B - 5, FLOOR2 + sc(20), sc(54), PLAN_B, FLOOR2 + sc(21), sc(54) + 1, P.ironDark, MAT_METAL);
  g.box(PLAN_B - 6, FLOOR2 + sc(17), sc(53), PLAN_B - 3, FLOOR2 + sc(19), sc(55), PAL.lanternWarm, MAT_LAMP);

  // Timber Banner Poles mounted solidly on South 2F wall & porch beams
  for (const bx of [sc(58), sc(98)]) {
    g.box(bx, sc(62), PLAN_D + 1, bx + 1, sc(62) + 1, PLAN_D + 6, P.oakDark);
    g.box(bx - 5, sc(62), PLAN_D + 6, bx + 5, sc(62) + 1, PLAN_D + 6, P.ironMid, MAT_METAL);
  }
  for (const bx of [sc(64), sc(92)]) {
    g.box(bx, FLOOR2 - 3, porchZ, bx + 1, FLOOR2 - 2, porchZ + 5, P.oakDark);
    g.box(bx - 3, FLOOR2 - 3, porchZ + 5, bx + 3, FLOOR2 - 2, porchZ + 5, P.ironMid, MAT_METAL);
  }

  // Support brackets for movable signboard & balcony lantern
  g.box(sc(56), sc(29), porchZ, sc(56) + 1, FLOOR2 - 4, porchZ + 1, P.ironDark, MAT_METAL);
  g.box(MID_X, EAVES - 5, porchZ, MID_X + 1, EAVES - 1, porchZ + 1, P.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  const porchZ = sc(100);
  // 1. Named Movable Wrought-Iron Golden Tankard Signboard (`tavern_tankard_signboard`)
  g.box(sc(56), sc(27), porchZ, sc(56) + 1, sc(29), porchZ + 1, P.ironDark, MAT_SIGN);
  g.box(sc(53), sc(21), porchZ, sc(59), sc(27), porchZ + 1, P.oakDark, MAT_SIGN);
  g.box(sc(54), sc(22), porchZ - 1, sc(58), sc(26), porchZ + 2, P.bronzeGold, MAT_SIGN);

  // 2. Named Movable 2F Viewing Balcony Brass Lantern (`tavern_balcony_lantern`)
  g.box(MID_X, EAVES - 8, porchZ, MID_X + 1, EAVES - 5, porchZ + 1, P.ironDark, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 10, porchZ - 2, MID_X + 2, EAVES - 9, porchZ + 2, P.ironMid, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 14, porchZ - 2, MID_X + 2, EAVES - 11, porchZ + 2, PAL.lanternWarm, MAT_LANTERN);
  g.box(MID_X - 2, EAVES - 16, porchZ - 2, MID_X + 2, EAVES - 15, porchZ + 2, P.ironDark, MAT_LANTERN);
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

  bindNode(SIGN_NODE, MAT_SIGN);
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

  buildFoundationAndApron(g);
  buildFirstFloorStoneWallsAndPorches(g, isLod1);
  buildSecondFloorBalconyRoofAndChimneys(g, isLod1);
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,10.875,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.999,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.572,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.999,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.572,"z":0,"hx":2.7655,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.7855,"z":-1.689,"hx":2.552,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.7855,"z":1.981,"hx":2.552,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.572,"z":0,"hx":2.7655,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.7855,"z":0,"hx":2.552,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.9127,0,-1.689],[1.2543,0,-1.689]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.7855,0,-0.5124],[2.7855,0,0.9796]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.9127,4.2,0],[1.2543,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.572,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.7855,0,-1.689]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.7855,0,1.981]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.572,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.7855,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.999,"z":0,"hx":2.3385,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.3585,"z":-1.981,"hx":2.979,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.3585,"z":1.689,"hx":2.979,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.999,"z":0,"hx":2.3385,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.3585,"z":0,"hx":2.979,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.5959,0,-1.981],[0.5711,0,-1.981]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.3585,0,-0.9796],[2.3585,0,0.5124]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.5959,4.2,0],[0.5711,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.999,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.3585,0,-1.981]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.3585,0,1.689]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.999,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.3585,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"tavern_horse_watering_trough","closedShell":true,"initialMass":0,"capacityL":380,"bounds":{"min":{"x":2.5,"y":0.1875,"z":3.625},"max":{"x":3.8125,"y":0.5625,"z":4.0625}}}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
