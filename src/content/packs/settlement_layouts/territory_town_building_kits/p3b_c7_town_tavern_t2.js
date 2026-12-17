/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_tavern_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B33 Seat 1 (`neon01`) Dedicated Rework Module:
 * `c7_town_tavern_t2` (领地城镇二级石木大酒馆 / 暖炉大酒馆 / Warm-Hearth Timber Inn)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the North-East bay
 *     with 34 continuous solid-riser oak steps (1.40m wide, >= 3.0m headroom) connecting the 1F
 *     taproom, bar counter & hearth hall (`0.0m`) to the 2F six-bed lodging gallery and South
 *     cantilevered timber viewing balcony (`3.40m`); South main tavern portal (2.00m x 2.60m),
 *     North kitchen service door (1.60m x 2.50m), East ale-yard side door (1.40m x 2.50m), and 2F
 *     viewing balcony doorway (1.60m x 2.40m) hollowed via `g.clearBox` with zero glass in passage.
 *  2. Tier-2 Timber Inn Heritage & Nighttime Glow: Preserves cut-bluestone lower story, corbelled
 *     2F half-timber lodging story & viewing balcony, twin stone-and-brick fireplace chimneys with
 *     true continuous hollow smoke flues (West great roasting hearth & East kitchen hearth), steep
 *     terracotta-and-slate gable roof with twin dormers, amber/crimson tavern banners (`clothParts`),
 *     nighttime porch & balcony lanterns, hearth embers, and 12 warm-gold mullioned windows (`glassPanes`).
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Wrought-iron swinging golden
 *     tankard signboard (`tavern_tankard_signboard`) and 2F balcony brass lantern
 *     (`tavern_balcony_lantern`) resolvable via `handle.object3D.getObjectByName(node)` with real
 *     geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_tavern_t2';

const VS = 0.10;
const W = 156;
const H = 114;
const D = 116;

const MID_X = 78;
const MID_Z = 56;

const PLAN_A = 22;
const PLAN_B = 132;
const PLAN_C = 22;
const PLAN_D = 90;

const DOOR_X0 = 68;
const DOOR_X1 = 88;

const GRADE = 0;
const FLOOR2 = 34;    // 3.40m 2F guest lodging & viewing balcony deck
const EAVES = 66;     // 6.60m 2F half-timber eaves plate
const RIDGE = 94;     // 9.40m terracotta-and-slate gable ridge
const CHIM_TOP = 108; // 10.80m West great hearth chimney crown

// Continuous interior oak staircase in North-East bay: x = 106..120, ascending South (z=70, y=1) -> North (z=37, y=34)
const ST_X0 = 106;
const ST_X1 = 120;

const NOMINAL_CX = 78.0;
const NOMINAL_CZ = 58.0;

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
  doorH: toM(26),
  doorClearWidthM: toM(DOOR_X1 - DOOR_X0),
  doorClearHeightM: toM(26),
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
    heightCells: 26,
  }),
  doorClearanceMeters: toM(DOOR_X1 - DOOR_X0),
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
      id: 'south_tavern_main_door',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(DOOR_X1 - DOOR_X0),
      clearHeightM: toM(26),
    }),
    Object.freeze({
      id: 'north_kitchen_service_door',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(16),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'east_ale_yard_door',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(59),
      clearWidthM: toM(14),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'south_2f_balcony_door',
      side: 'south',
      x: lx(MID_X),
      y: ly(FLOOR2),
      z: lz(PLAN_D),
      clearWidthM: toM(16),
      clearHeightM: toM(24),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_oak_grand_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(113), y: 0, z: lz(70) }),
      end: Object.freeze({ x: lx(113), y: ly(FLOOR2), z: lz(37) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_taproom_hall_1f',
      name: '一层暖炉酒馆大厅与吧台',
      floor: 0,
      floorY: 0,
      ceilingY: ly(32),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(25), y: 0, z: lz(25) }),
        max: Object.freeze({ x: lx(129), y: ly(32), z: lz(87) }),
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
        min: Object.freeze({ x: lx(23), y: ly(FLOOR2), z: lz(23) }),
        max: Object.freeze({ x: lx(131), y: ly(EAVES), z: lz(89) }),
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
        min: Object.freeze({ x: lx(46), y: ly(FLOOR2), z: lz(92) }),
        max: Object.freeze({ x: lx(110), y: ly(EAVES), z: lz(102) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'swing',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.15,
    amplitude: 0.16,
    pivot: Object.freeze([lx(56), ly(29), lz(100)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'swing',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.12,
    pivot: Object.freeze([lx(MID_X), ly(EAVES - 2), lz(100)]),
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
      [lx(MID_X), 0, lz(PLAN_D + 10)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 14)]
    ),
    makeSocket(
      'sock_taproom_bar_counter',
      [lx(76), 0, lz(44)],
      [lx(76), 0, lz(36)],
      [lx(76), 0, lz(48)]
    ),
    makeSocket(
      'sock_roasting_hearth',
      [lx(34), 0, lz(56)],
      [lx(26), 0, lz(56)],
      [lx(38), 0, lz(56)]
    ),
    makeSocket(
      'sock_tavern_ale_pantry',
      [lx(52), 0, lz(38)],
      [lx(44), 0, lz(30)],
      [lx(56), 0, lz(40)]
    ),
    makeSocket(
      'sock_tankard_signboard',
      [lx(56), 0, lz(104)],
      [lx(56), ly(26), lz(100)],
      [lx(56), 0, lz(108)],
      SIGN_NODE
    ),
    makeSocket(
      'sock_balcony_lantern',
      [lx(MID_X), ly(FLOOR2), lz(96)],
      [lx(MID_X), ly(EAVES - 6), lz(100)],
      [lx(MID_X), ly(FLOOR2), lz(94)],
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
      at: Object.freeze([lx(76), 0, lz(36)]),
    }),
    Object.freeze({
      id: 'station_roasting_hearth',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_roasting_hearth',
      at: Object.freeze([lx(26), 0, lz(56)]),
    }),
    Object.freeze({
      id: 'storage_tavern_ale_pantry',
      kind: 'storage',
      socket: 'sock_tavern_ale_pantry',
      at: Object.freeze([lx(44), 0, lz(30)]),
      slots: 28,
      accepts: Object.freeze(['food', 'drink', 'consumable']),
    }),
    Object.freeze({
      id: 'control_tankard_signboard',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_tankard_signboard',
      at: Object.freeze([lx(56), ly(26), lz(100)]),
    }),
    Object.freeze({
      id: 'control_balcony_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_balcony_lantern',
      at: Object.freeze([lx(MID_X), ly(EAVES - 6), lz(100)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 1F South taproom bay windows
  Object.freeze({ position: Object.freeze([lx(44), ly(17), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  Object.freeze({ position: Object.freeze([lx(112), ly(17), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffca73 }),
  // 1F North kitchen & taproom windows
  Object.freeze({ position: Object.freeze([lx(48), ly(17), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
  Object.freeze({ position: Object.freeze([lx(106), ly(17), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc466 }),
  // 2F South flanking balcony windows
  Object.freeze({ position: Object.freeze([lx(38), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(118), ly(FLOOR2 + 16), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  // 2F North guest lodging windows
  Object.freeze({ position: Object.freeze([lx(48), ly(FLOOR2 + 16), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  Object.freeze({ position: Object.freeze([lx(106), ly(FLOOR2 + 16), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc86a }),
  // 2F West & East gable-side lodging windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 2), ly(FLOOR2 + 16), lz(76)]), size: Object.freeze([0.08, 1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 2), ly(FLOOR2 + 16), lz(76)]), size: Object.freeze([0.08, 1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffcf75 }),
  // South roof dormer attic windows
  Object.freeze({ position: Object.freeze([lx(54), ly(EAVES + 8), lz(PLAN_D - 2)]), size: Object.freeze([1.0, 0.9, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
  Object.freeze({ position: Object.freeze([lx(102), ly(EAVES + 8), lz(PLAN_D - 2)]), size: Object.freeze([1.0, 0.9, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a }),
]);

const CLOTH_PARTS = Object.freeze([
  // South 2F amber tavern banners flanking the balcony
  Object.freeze({ position: Object.freeze([lx(58), ly(54), lz(PLAN_D + 4)]), size: Object.freeze([0.8, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerAmber, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(98), ly(54), lz(PLAN_D + 4)]), size: Object.freeze([0.8, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerAmber, pin: 'top' }),
  // South porch crimson tavern pennants
  Object.freeze({ position: Object.freeze([lx(64), ly(26), lz(PLAN_D + 12)]), size: Object.freeze([0.65, 1.3, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(92), ly(26), lz(PLAN_D + 12)]), size: Object.freeze([0.65, 1.3, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  // East ale-barrel yard striped awnings
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 5), ly(27), lz(44)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, -0.38]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 5), ly(27), lz(74)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, -0.38]), tint: PAL.bannerAmber, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildFoundationAndApron(g) {
  // Continuous ground-level bluestone foundation & cobbled front tavern apron (y = 0)
  g.box(14, 0, 14, 142, 0, 108, PAL.cobbleMid);
  for (let x = 14; x <= 142; x += 6) {
    for (let z = 90; z <= 108; z += 6) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.30 ? PAL.cobbleDark : n < 0.72 ? PAL.cobbleMid : PAL.cobbleLight;
      g.box(x, 0, z, Math.min(142, x + 5), 0, Math.min(108, z + 5), col);
    }
  }
  // Interior 1F warm oak plank tavern floor
  g.box(PLAN_A + 2, 0, PLAN_C + 2, PLAN_B - 2, 0, PLAN_D - 2, PAL.plankDeck);
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 8) {
    g.box(x, 0, PLAN_C + 2, x, 0, PLAN_D - 2, PAL.oakMid);
  }
}

function buildFirstFloorStoneWallsAndPorches(g) {
  // 1F Cut-bluestone masonry ground story (y = 1..32)
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 14, PLAN_C + 2, PAL.plinthMid);
  g.box(PLAN_A, 1, PLAN_D - 2, PLAN_B, 14, PLAN_D, PAL.plinthMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + 2, 14, PLAN_D, PAL.plinthMid);
  g.box(PLAN_B - 2, 1, PLAN_C, PLAN_B, 14, PLAN_D, PAL.plinthMid);

  // Upper 1F warm stone-and-plaster belt (y = 15..32) with heavy stone cap trim
  g.box(PLAN_A - 1, 14, PLAN_C - 1, PLAN_B + 1, 14, PLAN_C + 2, PAL.plinthLight);
  g.box(PLAN_A - 1, 14, PLAN_D - 2, PLAN_B + 1, 14, PLAN_D + 1, PAL.plinthLight);
  g.box(PLAN_A - 1, 14, PLAN_C - 1, PLAN_A + 2, 14, PLAN_D + 1, PAL.plinthLight);
  g.box(PLAN_B - 2, 14, PLAN_C - 1, PLAN_B + 1, 14, PLAN_D + 1, PAL.plinthLight);

  g.box(PLAN_A, 15, PLAN_C, PLAN_B, 32, PLAN_C + 2, PAL.plasterWarm);
  g.box(PLAN_A, 15, PLAN_D - 2, PLAN_B, 32, PLAN_D, PAL.plasterWarm);
  g.box(PLAN_A, 15, PLAN_C, PLAN_A + 2, 32, PLAN_D, PAL.plasterWarm);
  g.box(PLAN_B - 2, 15, PLAN_C, PLAN_B, 32, PLAN_D, PAL.plasterWarm);

  // Corner bluestone quoins & 1F timber lintel plates
  for (const [cx, cz] of [[PLAN_A, PLAN_C], [PLAN_B - 2, PLAN_C], [PLAN_A, PLAN_D - 2], [PLAN_B - 2, PLAN_D - 2]]) {
    g.box(cx, 1, cz, cx + 2, 32, cz + 2, PAL.plinthDark);
  }
  for (let x = PLAN_A + 14; x <= PLAN_B - 14; x += 14) {
    g.box(x, 15, PLAN_D - 2, x + 1, 32, PLAN_D, PAL.oakDark);
    g.box(x, 15, PLAN_C, x + 1, 32, PLAN_C + 2, PAL.oakDark);
  }

  // Front South Tavern Porch & 2F Viewing Balcony Support Columns (x = 46..110, z = 90..102)
  for (const px of [47, 65, 91, 109]) {
    g.box(px - 1, 1, 100, px + 1, 6, 102, PAL.plinthMid);
    g.box(px, 7, 100, px + 1, 33, 101, PAL.oakDark);
    g.box(px, 31, PLAN_D, px + 1, 33, 101, PAL.oakDark);
  }
  // Front balcony support beam along z = 100..101
  g.box(46, 31, 100, 110, 33, 102, PAL.oakDark);

  // Main Tavern Portal Stone Arch Frame & Swung-Open Heavy Oak Doors
  g.box(DOOR_X0 - 2, 1, PLAN_D - 2, DOOR_X0 - 1, 28, PLAN_D + 1, PAL.plinthLight);
  g.box(DOOR_X1 + 1, 1, PLAN_D - 2, DOOR_X1 + 2, 28, PLAN_D + 1, PAL.plinthLight);
  g.box(DOOR_X0 - 2, 27, PLAN_D - 2, DOOR_X1 + 2, 29, PLAN_D + 1, PAL.plinthLight);
  g.box(DOOR_X0 - 4, 1, PLAN_D + 1, DOOR_X0 - 2, 24, PLAN_D + 2, PAL.oakDark);
  g.box(DOOR_X1 + 2, 1, PLAN_D + 1, DOOR_X1 + 4, 24, PLAN_D + 2, PAL.oakDark);

  // East Ale-Barrel Porch Roof & Columns (x = 132..140, z = 36..82)
  for (const pz of [38, 60, 80]) {
    g.box(138, 1, pz, 139, 28, pz + 1, PAL.oakDark);
    g.box(PLAN_B, 27, pz, 139, 28, pz + 1, PAL.oakDark);
  }
  g.box(138, 27, 37, 139, 29, 81, PAL.oakDark);
  g.box(PLAN_B, 29, 37, 139, 30, 81, PAL.roofMain);

  // Carve 1F South & North Window Openings matching GLASS_PANES
  for (const wx of [44, 112]) {
    g.clearBox(wx - 7, 11, PLAN_D - 2, wx + 7, 22, PLAN_D);
    g.box(wx - 8, 10, PLAN_D - 2, wx + 8, 10, PLAN_D + 1, PAL.oakLight);
    g.box(wx - 8, 23, PLAN_D - 2, wx + 8, 23, PLAN_D + 1, PAL.oakDark);
    g.box(wx - 10, 11, PLAN_D + 1, wx - 8, 22, PLAN_D + 1, PAL.shutterBlue);
    g.box(wx + 8, 11, PLAN_D + 1, wx + 10, 22, PLAN_D + 1, PAL.shutterBlue);
  }
  for (const wx of [48, 106]) {
    g.clearBox(wx - 6, 11, PLAN_C, wx + 6, 22, PLAN_C + 2);
    g.box(wx - 7, 10, PLAN_C - 1, wx + 7, 10, PLAN_C + 2, PAL.oakLight);
    g.box(wx - 7, 23, PLAN_C - 1, wx + 7, 23, PLAN_C + 2, PAL.oakDark);
  }
}

function buildSecondFloorBalconyRoofAndChimneys(g) {
  // 2F Jettied Corbels
  for (let x = PLAN_A; x <= PLAN_B; x += 10) {
    g.box(x, 31, PLAN_D + 1, x + 2, 33, PLAN_D + 2, PAL.oakDark);
    g.box(x, 31, PLAN_C - 2, x + 2, 33, PLAN_C - 1, PAL.oakDark);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 10) {
    g.box(PLAN_A - 2, 31, z, PLAN_A - 1, 33, z + 2, PAL.oakDark);
    g.box(PLAN_B + 1, 31, z, PLAN_B + 2, 33, z + 2, PAL.oakDark);
  }

  // Continuous 2F Lodging Deck Slab (y = 33..34, x = 20..134, z = 20..92)
  g.box(PLAN_A - 2, FLOOR2 - 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 - 1, PLAN_D + 2, PAL.oakDark);
  g.box(PLAN_A - 2, FLOOR2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_D + 2, PAL.plankDeck);
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, FLOOR2, PLAN_C - 2, x, FLOOR2, PLAN_D + 2, PAL.oakMid);
  }

  // 2F South Cantilevered Timber Viewing Balcony Deck & Balustrade (x = 46..110, z = 92..102)
  g.box(46, FLOOR2 - 1, PLAN_D + 2, 110, FLOOR2 - 1, 102, PAL.oakDark);
  g.box(46, FLOOR2, PLAN_D + 2, 110, FLOOR2, 102, PAL.plankDeck);
  // Balcony corner & rail posts (y = 35..43)
  for (const bx of [46, 62, 78, 94, 110]) {
    g.box(bx, FLOOR2 + 1, 101, bx + 1, FLOOR2 + 9, 102, PAL.oakDark);
  }
  g.box(46, FLOOR2 + 8, 101, 110, FLOOR2 + 9, 102, PAL.oakLight);
  g.box(46, FLOOR2 + 4, 101, 110, FLOOR2 + 5, 102, PAL.oakMid);
  // Balcony West & East return rails
  g.box(46, FLOOR2 + 8, PLAN_D + 2, 47, FLOOR2 + 9, 102, PAL.oakLight);
  g.box(46, FLOOR2 + 4, PLAN_D + 2, 47, FLOOR2 + 5, 102, PAL.oakMid);
  g.box(109, FLOOR2 + 8, PLAN_D + 2, 110, FLOOR2 + 9, 102, PAL.oakLight);
  g.box(109, FLOOR2 + 4, PLAN_D + 2, 110, FLOOR2 + 5, 102, PAL.oakMid);
  // Balcony overhead timber canopy beam & posts (at x = 46 and x = 110 up to eaves)
  g.box(46, FLOOR2 + 10, 100, 47, EAVES, 101, PAL.oakDark);
  g.box(109, FLOOR2 + 10, 100, 110, EAVES, 101, PAL.oakDark);
  g.box(46, EAVES - 2, 100, 110, EAVES, 101, PAL.oakDark);
  g.box(46, EAVES - 1, PLAN_D + 2, 110, EAVES, 101, PAL.roofSlate);

  // 2F Half-Timber Walls (y = 35..65)
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_C, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_D, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_A, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_B, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);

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

  // Carve 2F Windows matching GLASS_PANES
  for (const wx of [38, 118]) {
    g.clearBox(wx - 6, FLOOR2 + 10, PLAN_D, wx + 6, FLOOR2 + 22, PLAN_D + 2);
    g.box(wx - 7, FLOOR2 + 9, PLAN_D, wx + 7, FLOOR2 + 9, PLAN_D + 3, PAL.oakLight);
    g.box(wx - 7, FLOOR2 + 23, PLAN_D, wx + 7, FLOOR2 + 23, PLAN_D + 3, PAL.oakDark);
  }
  for (const wx of [48, 106]) {
    g.clearBox(wx - 6, FLOOR2 + 10, PLAN_C - 2, wx + 6, FLOOR2 + 22, PLAN_C);
    g.box(wx - 7, FLOOR2 + 9, PLAN_C - 3, wx + 7, FLOOR2 + 9, PLAN_C, PAL.oakLight);
    g.box(wx - 7, FLOOR2 + 23, PLAN_C - 3, wx + 7, FLOOR2 + 23, PLAN_C, PAL.oakDark);
  }
  g.clearBox(PLAN_A - 2, FLOOR2 + 10, 70, PLAN_A, FLOOR2 + 22, 82);
  g.box(PLAN_A - 3, FLOOR2 + 9, 69, PLAN_A, FLOOR2 + 9, 83, PAL.oakLight);
  g.clearBox(PLAN_B, FLOOR2 + 10, 70, PLAN_B + 2, FLOOR2 + 22, 82);
  g.box(PLAN_B, FLOOR2 + 9, 69, PLAN_B + 3, FLOOR2 + 9, 83, PAL.oakLight);

  // Steep Terracotta-and-Slate Gable Roof (y = EAVES..RIDGE)
  const roofHalfZ = 39; // z = 17..95 at eaves
  const roofH = RIDGE - EAVES; // 28
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 6;
    const x1 = PLAN_B + 6;
    const tileCol = dy < 4 ? PAL.roofSlate : (((dy >> 1) % 2 === 0) ? PAL.roofMain : PAL.roofAlt);

    g.box(PLAN_A - 2, y, z0, PLAN_B + 2, yTop, z1, tileCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 4), tileCol);
    g.box(x0, y, Math.max(z0, z1 - 4), x1, yTop, z1, tileCol);

    if (z0 + 4 <= z1 - 4) {
      g.box(PLAN_A - 2, y, z0 + 4, PLAN_A - 1, yTop, z1 - 4, PAL.plasterShade);
      g.box(PLAN_B + 1, y, z0 + 4, PLAN_B + 2, yTop, z1 - 4, PAL.plasterShade);
    }
  }
  g.box(PLAN_A - 7, RIDGE, MID_Z - 1, PLAN_B + 7, RIDGE + 2, MID_Z + 1, PAL.roofRidge);

  // Twin South Roof Dormers (centered at x = 54 and x = 102, y = EAVES + 2..EAVES + 16)
  for (const dx of [54, 102]) {
    g.box(dx - 7, EAVES + 2, PLAN_D - 8, dx + 7, EAVES + 12, PLAN_D - 1, PAL.plasterWarm);
    g.clearBox(dx - 5, EAVES + 4, PLAN_D - 3, dx + 5, EAVES + 11, PLAN_D);
    for (let ry = 0; ry <= 7; ry++) {
      const hw = Math.max(1, 8 - ry);
      g.box(dx - hw, EAVES + 11 + ry, PLAN_D - 10, dx + hw, EAVES + 11 + ry, PLAN_D, ry % 2 === 0 ? PAL.roofMain : PAL.roofAlt);
    }
  }

  // Twin Stone-and-Brick Fireplace Chimneys with Continuous Unobstructed Hollow Flues
  // 1. West Great Roasting Hearth & Chimney (x = 16..26, z = 50..62)
  g.box(16, 1, 50, 26, 36, 62, PAL.plinthMid);
  g.box(17, 37, 51, 25, CHIM_TOP, 61, PAL.brickA);
  g.box(16, 60, 50, 26, 61, 62, PAL.ironDark, MAT_METAL); // chimney iron tie-band
  g.box(16, CHIM_TOP - 2, 50, 26, CHIM_TOP, 62, PAL.plinthLight);
  g.clearBox(20, 2, 53, 27, 13, 59); // East-facing roasting firebox into 1F taproom
  g.clearBox(19, 10, 54, 23, CHIM_TOP, 58); // continuous hollow smoke bore
  g.box(18, 1, 53, 25, 2, 59, PAL.plinthDark);
  g.box(20, 2, 54, 23, 3, 58, PAL.hearthGlow, MAT_LAMP);
  g.box(21, 4, 55, 22, 5, 57, PAL.emberCore, MAT_LAMP);

  // 2. East-Rear Kitchen Hearth & Secondary Chimney (x = 126..134, z = 24..32)
  g.box(126, 1, 24, 134, 26, 32, PAL.plinthMid);
  g.box(127, 27, 25, 133, CHIM_TOP - 4, 31, PAL.brickB);
  g.box(126, CHIM_TOP - 6, 24, 134, CHIM_TOP - 4, 32, PAL.plinthLight);
  g.clearBox(125, 2, 26, 131, 10, 30); // West-facing kitchen hearth
  g.clearBox(129, 8, 27, 131, CHIM_TOP - 4, 29); // continuous hollow smoke bore
  g.box(127, 1, 26, 131, 2, 30, PAL.plinthDark);
  g.box(128, 2, 27, 130, 3, 29, PAL.hearthGlow, MAT_LAMP);
  g.set(129, 4, 28, PAL.emberCore, MAT_LAMP);
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Main Tavern Portal (2.00m wide x 2.60m tall)
  g.clearBox(DOOR_X0, 1, PLAN_D - 4, DOOR_X1, 26, PLAN_D + 6);
  // 2. North Rear Kitchen Service Doorway (1.60m wide x 2.50m tall)
  g.clearBox(MID_X - 8, 1, PLAN_C - 4, MID_X + 8, 25, PLAN_C + 4);
  g.box(MID_X - 9, 26, PLAN_C - 1, MID_X + 9, 27, PLAN_C + 3, PAL.oakDark);
  // 3. East Ale-Yard Side Doorway (1.40m wide x 2.50m tall)
  g.clearBox(PLAN_B - 4, 1, 52, PLAN_B + 4, 25, 66);
  g.box(PLAN_B - 3, 26, 51, PLAN_B + 1, 27, 67, PAL.oakDark);
  // 4. 2F South Viewing Balcony Doorway (1.60m wide x 2.40m tall)
  g.clearBox(MID_X - 8, FLOOR2 + 1, PLAN_D - 2, MID_X + 8, FLOOR2 + 25, PLAN_D + 4);
  g.box(MID_X - 9, FLOOR2 + 26, PLAN_D - 1, MID_X + 9, FLOOR2 + 27, PLAN_D + 3, PAL.oakDark);

  // 5. Full-height Stairwell Cutout in North-East Bay BEFORE placing steps (exact width so rails sit on slab!)
  g.clearBox(ST_X0, 1, 37, ST_X1, EAVES - 2, 70);

  // 6. Continuous 34-step solid-riser oak grand staircase: South (z=70, y=1) -> North (z=37, y=34)
  for (let i = 0; i < 34; i++) {
    const sy = 1 + i;
    const sz = 70 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.plankDeck);
    g.set(ST_X0, sy, sz, PAL.oakMid);
    g.set(ST_X1, sy, sz, PAL.oakMid);
  }
  // Ensure 2F North landing (z = 24..36) is flush & solid
  g.box(ST_X0 - 2, FLOOR2 - 1, 24, ST_X1 + 1, FLOOR2 - 1, 36, PAL.oakDark);
  g.box(ST_X0 - 2, FLOOR2, 24, ST_X1 + 1, FLOOR2, 36, PAL.plankDeck);

  // 7. 2F Stairwell safety guardrails seated cleanly on uncut FLOOR2 slab (x = ST_X0 - 1, z = 71)
  g.box(ST_X0 - 1, FLOOR2 + 1, 37, ST_X0 - 1, FLOOR2 + 9, 38, PAL.oakDark);
  g.box(ST_X0 - 1, FLOOR2 + 1, 54, ST_X0 - 1, FLOOR2 + 9, 55, PAL.oakDark);
  g.box(ST_X0 - 1, FLOOR2 + 1, 70, ST_X0 - 1, FLOOR2 + 9, 71, PAL.oakDark);
  g.box(ST_X0 - 1, FLOOR2 + 8, 37, ST_X0 - 1, FLOOR2 + 9, 71, PAL.oakLight);
  g.box(ST_X0 - 1, FLOOR2 + 4, 37, ST_X0 - 1, FLOOR2 + 5, 71, PAL.oakMid);
  g.box(ST_X0 - 1, FLOOR2 + 8, 71, ST_X1, FLOOR2 + 9, 71, PAL.oakLight);
  g.box(ST_X1, FLOOR2 + 1, 70, ST_X1, FLOOR2 + 9, 71, PAL.oakDark);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F Taproom Bar Counter, Ale Casks & Banquet Tables ---
  // Long oak bar counter facing South (x = 56..96, z = 34..40)
  g.box(56, 1, 34, 96, 9, 39, PAL.oakDark);
  g.box(55, 10, 33, 97, 10, 40, PAL.plankDeck);
  // Brass ale taps & tankards along bar top
  for (const tx of [62, 74, 86]) {
    g.box(tx, 11, 36, tx + 1, 13, 37, PAL.bronzeGold, MAT_METAL);
  }

  // Ale Pantry Strongbox & Cask Rack (NW corner, x = 36..48, z = 26..34)
  g.box(38, 1, 27, 48, 7, 33, PAL.oakMid);
  g.box(38, 3, 27, 48, 3, 33, PAL.ironDark, MAT_METAL);
  g.box(38, 6, 27, 48, 6, 33, PAL.ironDark, MAT_METAL);
  g.box(42, 4, 33, 44, 6, 33, PAL.bronzeGold, MAT_METAL);

  // Two Oak Banquet Tables & Benches in 1F Taproom (West & South-West)
  for (const [tx0, tz0] of [[38, 60], [38, 76]]) {
    g.box(tx0, 1, tz0, tx0 + 18, 7, tz0 + 8, PAL.oakDark);
    g.box(tx0 - 1, 8, tz0 - 1, tx0 + 19, 8, tz0 + 9, PAL.plankDeck);
    g.box(tx0 + 2, 1, tz0 - 4, tx0 + 16, 4, tz0 - 2, PAL.oakMid);
    g.box(tx0 + 2, 1, tz0 + 10, tx0 + 16, 4, tz0 + 12, PAL.oakMid);
  }

  // Exterior East Ale-Yard Cask Stack (x = 133..137, z = 40..48 and 70..78)
  for (const cz of [42, 72]) {
    g.box(133, 1, cz, 137, 7, cz + 6, PAL.oakMid);
    g.box(133, 3, cz, 137, 3, cz + 6, PAL.ironDark, MAT_METAL);
    g.box(133, 6, cz, 137, 6, cz + 6, PAL.ironDark, MAT_METAL);
  }

  // --- 2F Six-Bed Craftsman Lodging Hall ---
  const bedCoords = [
    [28, 30], [28, 46], [28, 62],
    [54, 28], [74, 28], [90, 28],
  ];
  for (let i = 0; i < bedCoords.length; i++) {
    const [bx, bz] = bedCoords[i];
    g.box(bx, FLOOR2 + 1, bz, bx + 10, FLOOR2 + 4, bz + 7, PAL.oakDark);
    g.box(bx + 1, FLOOR2 + 5, bz + 1, bx + 9, FLOOR2 + 6, bz + 6, i % 2 === 0 ? PAL.quiltBlue : PAL.bannerCrimson);
    g.box(bx + 1, FLOOR2 + 6, bz + 1, bx + 3, FLOOR2 + 7, bz + 6, PAL.quiltCream);
  }

  // --- Nighttime Porch, Taproom & Guest-Hall Lanterns (all solidly bridged!) ---
  // Twin South porch hanging lanterns flanking main door (bridged to front balcony beam at y = 31)
  for (const lx0 of [65, 91]) {
    g.box(lx0, 27, 98, lx0, 31, 98, PAL.ironDark, MAT_METAL);
    g.box(lx0 - 1, 24, 97, lx0 + 1, 26, 99, PAL.lanternWarm, MAT_LAMP);
    g.box(lx0 - 1, 23, 97, lx0 + 1, 23, 99, PAL.ironDark, MAT_METAL);
  }

  // 1F Taproom warm wall sconces behind bar (bridged to North wall z = PLAN_C + 2)
  for (const sx of [64, 88]) {
    g.box(sx, 20, PLAN_C + 2, sx, 21, PLAN_C + 5, PAL.ironDark, MAT_METAL);
    g.box(sx - 1, 22, PLAN_C + 4, sx + 1, 24, PLAN_C + 6, PAL.lanternWarm, MAT_LAMP);
  }

  // 2F Guest-hall interior lanterns (bridged to West & East 2F walls)
  g.box(PLAN_A, FLOOR2 + 20, 54, PLAN_A + 3, FLOOR2 + 21, 54, PAL.ironDark, MAT_METAL);
  g.box(PLAN_A + 2, FLOOR2 + 17, 53, PLAN_A + 4, FLOOR2 + 19, 55, PAL.lanternWarm, MAT_LAMP);
  g.box(PLAN_B - 3, FLOOR2 + 20, 54, PLAN_B, FLOOR2 + 21, 54, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B - 4, FLOOR2 + 17, 53, PLAN_B - 2, FLOOR2 + 19, 55, PAL.lanternWarm, MAT_LAMP);

  // Timber Banner Poles mounted solidly on South 2F wall & porch beams for clothParts
  for (const bx of [58, 98]) {
    g.box(bx, 62, PLAN_D + 1, bx, 62, PLAN_D + 4, PAL.oakDark);
    g.box(bx - 3, 62, PLAN_D + 4, bx + 3, 62, PLAN_D + 4, PAL.ironMid, MAT_METAL);
  }
  for (const bx of [64, 92]) {
    g.box(bx, 32, 100, bx, 32, 103, PAL.oakDark);
    g.box(bx - 2, 32, 103, bx + 2, 32, 103, PAL.ironMid, MAT_METAL);
  }

  // Support brackets for movable signboard (x = 56, y = 30..31, z = 100) & balcony lantern (x = MID_X, y = EAVES - 2, z = 100)
  g.box(56, 29, 100, 56, 31, 100, PAL.ironDark, MAT_METAL);
  g.box(MID_X, EAVES - 3, 100, MID_X, EAVES - 1, 100, PAL.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Wrought-Iron Golden Tankard Signboard (`tavern_tankard_signboard`)
  // Touches the iron bracket at (56, 29, 100) -> zero detached cells!
  g.box(56, 27, 100, 56, 28, 100, PAL.ironDark, MAT_SIGN);
  g.box(53, 21, 100, 59, 27, 100, PAL.oakDark, MAT_SIGN);
  g.box(54, 22, 99, 58, 26, 101, PAL.bronzeGold, MAT_SIGN); // gilded tankard emblem

  // 2. Named Movable 2F Viewing Balcony Brass Lantern (`tavern_balcony_lantern`)
  // Touches the iron bracket at (MID_X, EAVES - 3, 100) -> zero detached cells!
  g.box(MID_X, EAVES - 5, 100, MID_X, EAVES - 4, 100, PAL.ironDark, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 6, 99, MID_X + 1, EAVES - 6, 101, PAL.ironMid, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 9, 99, MID_X + 1, EAVES - 7, 101, PAL.lanternWarm, MAT_LANTERN);
  g.box(MID_X - 1, EAVES - 10, 99, MID_X + 1, EAVES - 10, 101, PAL.ironDark, MAT_LANTERN);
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

  bindNode(SIGN_NODE, MAT_SIGN);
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

  buildFoundationAndApron(g);
  buildFirstFloorStoneWallsAndPorches(g);
  buildSecondFloorBalconyRoofAndChimneys(g);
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
