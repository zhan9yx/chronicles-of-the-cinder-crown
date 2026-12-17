/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_stone_arch_skybridge.js
 * Phase 3 (S2_PHASE3) Wave P3B35 Seat 3 (`neon01`) Dedicated Rework Module:
 * `c8_str_stone_arch_skybridge` (石拱过街天桥 / 石拱过街楼 / Vaulted Stone-Arch Alley Skybridge)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the East Bridge Tower
 *     with 36 continuous solid-riser ashlar stone steps (1.40m wide, >= 2.80m headroom) connecting
 *     the street-level carriage vault & twin bridge towers (`0.0m`) to the 2F enclosed skybridge
 *     gallery & viewing pavilion (`3.60m`); South-to-North grand street vault archway (4.00m wide x
 *     3.00m central clear height) and all West/East tower portals hollowed via `g.clearBox` with
 *     zero glass in passage.
 *  2. Stone-Arch Skybridge Heritage & Nighttime Glow: Preserves rusticated limestone twin bridge
 *     towers, true curved barrel-vault stone street arch with projecting voussoirs and keystones,
 *     corbel-jettied 2F half-timber & carved stone gallery, blue-slate & terracotta-trimmed pitched
 *     roof with central bronze clock-bell cupola spire (`10.80m`), 12 warm-lit leaded-glass gallery
 *     windows (`glassPanes`), 6 heraldic bridge banners (`clothParts`), and nighttime cast-iron
 *     arch-pier wall sconces & gallery hanging lanterns.
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Central vault-crown windproof
 *     iron lantern (`skybridge_vault_lantern`, `swing`) and cupola bronze timekeeping bell
 *     (`skybridge_cupola_bell`, `swing`) resolvable via `handle.object3D.getObjectByName(node)`
 *     with real geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_stone_arch_skybridge';

const VS = 0.10;
const W = 152;
const H = 114;
const D = 92;

const MID_X = 76;
const MID_Z = 46;

const PLAN_A = 14;
const PLAN_B = 138;
const PLAN_C = 18;
const PLAN_D = 74;

const ARCH_X0 = 56;
const ARCH_X1 = 96; // 4.00m clear street carriage vault

const GRADE = 0;
const FLOOR2 = 36;     // 3.60m 2F skybridge gallery deck
const EAVES = 66;      // 6.60m gallery eaves plate
const RIDGE = 90;      // 9.00m pitched slate roof ridge
const CUPOLA_TOP = 108; // 10.80m central bronze cupola spire finial

// Continuous interior ashlar stone staircase in East Bridge Tower: x = 114..128, ascending South (z=66, y=1) -> North (z=31, y=36)
const ST_X0 = 114;
const ST_X1 = 128;

const NOMINAL_CX = 76.0;
const NOMINAL_CZ = 46.0;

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

const LANTERN_NODE = 'skybridge_vault_lantern';
const BELL_NODE = 'skybridge_cupola_bell';

const MAT_LANTERN = 'kinetic_vault_lantern';
const MAT_BELL = 'kinetic_cupola_bell';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  stoneDeep: 0x454a52,
  stoneMid: 0x6b717a,
  stoneLight: 0x8f959e,
  stoneTrim: 0xb2b7bf,
  cobbleDark: 0x565a60,
  cobbleMid: 0x6c7076,
  cobbleLight: 0x84888e,
  plasterWarm: 0xdfd7c7,
  oakDark: 0x4b3523,
  oakMid: 0x6d4f36,
  oakLight: 0x8c6745,
  plankDeck: 0xa47b52,
  slateDark: 0x3b4956,
  slateMid: 0x4c5d6d,
  terracottaTrim: 0x8f4936,
  bronzePatina: 0x567a6e,
  bronzeGold: 0xc59740,
  ironDark: 0x262a31,
  ironMid: 0x424954,
  bannerNavy: 0x2d4a66,
  bannerGold: 0xd4a448,
  bannerCrimson: 0x963228,
  lanternWarm: 0xffd072,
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
  ownerNum: 827,
  name: '石拱过街天桥',
  nameEn: 'Vaulted Stone-Arch Alley Skybridge',
  districtId: 'living_town_streets_and_squares',
  paletteKey: 'street_ashlar_oak_bronze',
  buildingRole: 'street_stone_arch_skybridge',
  tier: 2,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: EAVES,
  ridge: RIDGE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: toM(ARCH_X1 - ARCH_X0),
  doorH: toM(30),
  doorClearWidthM: toM(ARCH_X1 - ARCH_X0),
  doorClearHeightM: toM(30),
  tags: Object.freeze(['town_street', 'alley_corner', 'stone_skybridge', 'covered_passage']),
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
    widthCells: ARCH_X1 - ARCH_X0,
    heightCells: 30,
  }),
  doorClearanceMeters: toM(ARCH_X1 - ARCH_X0),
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
      id: 'south_street_vault_arch',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(ARCH_X1 - ARCH_X0),
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'north_street_vault_arch',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(ARCH_X1 - ARCH_X0),
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'west_tower_outer_portal',
      side: 'west',
      x: lx(PLAN_A),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(14),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'east_tower_outer_portal',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(14),
      clearHeightM: toM(25),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bridge_tower_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(121), y: 0, z: lz(66) }),
      end: Object.freeze({ x: lx(121), y: ly(FLOOR2), z: lz(31) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'under_arch_street_passage',
      name: '桥下跨街车马石拱通道',
      floor: 0,
      floorY: 0,
      ceilingY: ly(32),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(ARCH_X0), y: 0, z: lz(PLAN_C) }),
        max: Object.freeze({ x: lx(ARCH_X1), y: ly(32), z: lz(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'west_bridge_keeper_room_1f',
      name: '西翼桥塔值守与路税室',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(18), y: 0, z: lz(22) }),
        max: Object.freeze({ x: lx(52), y: ly(34), z: lz(70) }),
      }),
    }),
    Object.freeze({
      id: 'east_bridge_stair_tower_1f',
      name: '东翼桥塔石阶登楼厅',
      floor: 0,
      floorY: 0,
      ceilingY: ly(34),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(100), y: 0, z: lz(22) }),
        max: Object.freeze({ x: lx(134), y: ly(34), z: lz(70) }),
      }),
    }),
    Object.freeze({
      id: 'upper_skybridge_gallery_2f',
      name: '上层石拱天桥廊道与观景桥亭',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(16), y: ly(FLOOR2), z: lz(20) }),
        max: Object.freeze({ x: lx(136), y: ly(EAVES), z: lz(72) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'swing',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.3,
    amplitude: 0.14,
    pivot: Object.freeze([lx(MID_X), ly(32), lz(PLAN_D - 2)]),
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'swing',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
    amplitude: 0.22,
    pivot: Object.freeze([lx(MID_X), ly(97), lz(MID_Z)]),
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
    kind: 'skybridge_keeper_maintenance_chest',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_skybridge_street_vault',
      [lx(MID_X), 0, lz(PLAN_D + 8)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 12)]
    ),
    makeSocket(
      'sock_bridge_toll_desk',
      [lx(42), 0, lz(38)],
      [lx(34), 0, lz(38)],
      [lx(46), 0, lz(38)]
    ),
    makeSocket(
      'sock_bridge_clockwork_bench',
      [lx(MID_X), ly(FLOOR2), lz(44)],
      [lx(MID_X), ly(FLOOR2), lz(34)],
      [lx(MID_X), ly(FLOOR2), lz(48)]
    ),
    makeSocket(
      'sock_skybridge_keeper_chest',
      [lx(34), 0, lz(58)],
      [lx(26), 0, lz(64)],
      [lx(38), 0, lz(54)]
    ),
    makeSocket(
      'sock_vault_lantern',
      [lx(MID_X), 0, lz(PLAN_D + 6)],
      [lx(MID_X), ly(28), lz(PLAN_D - 2)],
      [lx(MID_X), 0, lz(PLAN_D + 10)],
      LANTERN_NODE
    ),
    makeSocket(
      'sock_cupola_bell',
      [lx(MID_X), ly(FLOOR2), lz(MID_Z)],
      [lx(MID_X), ly(93), lz(MID_Z)],
      [lx(MID_X), ly(FLOOR2), lz(MID_Z + 4)],
      BELL_NODE
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_skybridge_street_vault',
      kind: 'door',
      socket: 'sock_skybridge_street_vault',
      at: Object.freeze([lx(MID_X), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_bridge_toll_desk',
      kind: 'counter',
      socket: 'sock_bridge_toll_desk',
      at: Object.freeze([lx(34), 0, lz(38)]),
    }),
    Object.freeze({
      id: 'station_bridge_clockwork_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_bridge_clockwork_bench',
      at: Object.freeze([lx(MID_X), ly(FLOOR2), lz(34)]),
    }),
    Object.freeze({
      id: 'storage_skybridge_keeper_chest',
      kind: 'storage',
      socket: 'sock_skybridge_keeper_chest',
      at: Object.freeze([lx(26), 0, lz(64)]),
      slots: 20,
      accepts: Object.freeze(['material', 'tool', 'consumable']),
    }),
    Object.freeze({
      id: 'control_vault_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_vault_lantern',
      at: Object.freeze([lx(MID_X), ly(28), lz(PLAN_D - 2)]),
    }),
    Object.freeze({
      id: 'control_cupola_bell',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_cupola_bell',
      at: Object.freeze([lx(MID_X), ly(93), lz(MID_Z)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 2F South skybridge gallery leaded-glass windows
  Object.freeze({ position: Object.freeze([lx(28), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(48), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(66), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd680 }),
  Object.freeze({ position: Object.freeze([lx(86), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd680 }),
  Object.freeze({ position: Object.freeze([lx(104), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(124), ly(FLOOR2 + 15), lz(PLAN_D + 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  // 2F North skybridge gallery windows
  Object.freeze({ position: Object.freeze([lx(36), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(66), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(86), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(116), ly(FLOOR2 + 15), lz(PLAN_C - 2)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  // 2F West & East oriel gable windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 2), ly(FLOOR2 + 15), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 2), ly(FLOOR2 + 15), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
]);

const CLOTH_PARTS = Object.freeze([
  // South skybridge heraldic banners flanking the central arch & pavilion
  Object.freeze({ position: Object.freeze([lx(38), ly(54), lz(PLAN_D + 4)]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerNavy, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(76), ly(54), lz(PLAN_D + 4)]), size: Object.freeze([0.85, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(114), ly(54), lz(PLAN_D + 4)]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerNavy, pin: 'top' }),
  // North skybridge banners
  Object.freeze({ position: Object.freeze([lx(52), ly(54), lz(PLAN_C - 4)]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(76), ly(54), lz(PLAN_C - 4)]), size: Object.freeze([0.85, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(100), ly(54), lz(PLAN_C - 4)]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildStreetAndFoundations(g) {
  // Continuous ground-level granite foundation & cobble street lane (y = 0)
  g.box(10, 0, 12, 142, 0, 80, PAL.stoneMid);
  for (let x = ARCH_X0 - 2; x <= ARCH_X1 + 2; x += 4) {
    for (let z = 12; z <= 80; z += 4) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.30 ? PAL.cobbleDark : n < 0.72 ? PAL.cobbleMid : PAL.cobbleLight;
      g.box(x, 0, z, Math.min(ARCH_X1 + 2, x + 3), 0, Math.min(80, z + 3), col);
    }
  }
  // Raised granite curb stones flanking the street lane
  g.box(ARCH_X0 - 2, 0, 12, ARCH_X0 - 1, 1, 80, PAL.stoneTrim);
  g.box(ARCH_X1 + 1, 0, 12, ARCH_X1 + 2, 1, 80, PAL.stoneTrim);
}

function buildTwinBridgeTowersAndVault(g) {
  // West Bridge Tower (x = 14..56) and East Bridge Tower (x = 96..138), z = 18..74, y = 1..34
  const towers = [
    { x0: PLAN_A, x1: ARCH_X0 },
    { x0: ARCH_X1, x1: PLAN_B },
  ];

  for (const t of towers) {
    // Rusticated ashlar stone tower walls (y = 1..34)
    g.box(t.x0, 1, PLAN_C, t.x1, 34, PLAN_C + 2, PAL.stoneMid);
    g.box(t.x0, 1, PLAN_D - 2, t.x1, 34, PLAN_D, PAL.stoneMid);
    g.box(t.x0, 1, PLAN_C, t.x0 + 2, 34, PLAN_D, PAL.stoneMid);
    g.box(t.x1 - 2, 1, PLAN_C, t.x1, 34, PLAN_D, PAL.stoneMid);

    // Horizontal ashlar plinth & stringcourse trim bands
    for (const ty of [1, 2, 10, 22, 33, 34]) {
      const col = (ty <= 2) ? PAL.stoneDeep : PAL.stoneTrim;
      g.box(t.x0 - 1, ty, PLAN_C - 1, t.x1 + 1, ty, PLAN_C + 2, col);
      g.box(t.x0 - 1, ty, PLAN_D - 2, t.x1 + 1, ty, PLAN_D + 1, col);
      g.box(t.x0 - 1, ty, PLAN_C - 1, t.x0 + 2, ty, PLAN_D + 1, col);
      g.box(t.x1 - 2, ty, PLAN_C - 1, t.x1 + 1, ty, PLAN_D + 1, col);
    }

    // Corner stepped stone pilasters
    for (const [cx, cz] of [[t.x0 - 1, PLAN_C - 1], [t.x1 - 1, PLAN_C - 1], [t.x0 - 1, PLAN_D - 1], [t.x1 - 1, PLAN_D - 1]]) {
      g.box(cx, 1, cz, cx + 2, 34, cz + 2, PAL.stoneLight);
    }

    // Interior 1F dressed flagstone floor (y = 0)
    g.box(t.x0 + 3, 0, PLAN_C + 3, t.x1 - 3, 0, PLAN_D - 3, PAL.stoneLight);
  }

  // Grand Barrel-Vaulted Stone Street Arch Spanning x = ARCH_X0..ARCH_X1 (56..96), z = PLAN_C..PLAN_D
  // Spandrel stone masonry from y = 20..35, with curved elliptical intrados rising from y = 20 at piers to y = 33 at MID_X
  const halfSpan = (ARCH_X1 - ARCH_X0) * 0.5; // 20
  for (let x = ARCH_X0; x <= ARCH_X1; x++) {
    const dx = (x - MID_X) / halfSpan; // -1..1
    const archY = Math.round(20 + 13 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    for (let y = archY; y <= FLOOR2 - 1; y++) {
      const isVoussoir = y <= archY + 2;
      for (let z = PLAN_C; z <= PLAN_D; z++) {
        const isFace = z === PLAN_C || z === PLAN_D;
        g.set(x, y, z, isVoussoir ? (isFace ? PAL.stoneTrim : PAL.stoneLight) : PAL.stoneMid);
      }
      // Projecting South & North voussoir arch ring relief
      if (isVoussoir) {
        g.set(x, y, PLAN_D + 1, PAL.stoneTrim);
        g.set(x, y, PLAN_C - 1, PAL.stoneTrim);
      }
    }
  }
  // Carved central bronze-accented keystones on South & North arch crowns
  g.box(MID_X - 2, 31, PLAN_D + 1, MID_X + 2, 35, PLAN_D + 2, PAL.stoneTrim);
  g.box(MID_X - 1, 32, PLAN_D + 2, MID_X + 1, 34, PLAN_D + 2, PAL.bronzeGold, MAT_METAL);
  g.box(MID_X - 2, 31, PLAN_C - 2, MID_X + 2, 35, PLAN_C - 1, PAL.stoneTrim);
  g.box(MID_X - 1, 32, PLAN_C - 2, MID_X + 1, 34, PLAN_C - 2, PAL.bronzeGold, MAT_METAL);
}

function buildSkybridgeGalleryRoofAndCupola(g) {
  // 2F Jettied Stone Corbel Brackets (y = 33..35)
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, 33, PLAN_D + 1, x + 2, 35, PLAN_D + 2, PAL.stoneLight);
    g.box(x, 33, PLAN_C - 2, x + 2, 35, PLAN_C - 1, PAL.stoneLight);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 8) {
    g.box(PLAN_A - 2, 33, z, PLAN_A - 1, 35, z + 2, PAL.stoneLight);
    g.box(PLAN_B + 1, 33, z, PLAN_B + 2, 35, z + 2, PAL.stoneLight);
  }

  // Continuous 2F Skybridge Gallery Deck Slab (y = 35..36, x = 12..140, z = 16..76)
  g.box(PLAN_A - 2, FLOOR2 - 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 - 1, PLAN_D + 2, PAL.oakDark);
  g.box(PLAN_A - 2, FLOOR2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_D + 2, PAL.plankDeck);
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, FLOOR2, PLAN_C - 2, x, FLOOR2, PLAN_D + 2, PAL.oakMid);
  }

  // 2F Half-Timber & Carved Stone Parapet Gallery Walls (y = 37..65)
  // Lower carved stone gallery wainscot (y = 37..44)
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 + 8, PLAN_C, PAL.stoneLight);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_D, PLAN_B + 2, FLOOR2 + 8, PLAN_D + 2, PAL.stoneLight);
  g.box(PLAN_A - 2, FLOOR2 + 1, PLAN_C - 2, PLAN_A, FLOOR2 + 8, PLAN_D + 2, PAL.stoneLight);
  g.box(PLAN_B, FLOOR2 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR2 + 8, PLAN_D + 2, PAL.stoneLight);

  // Upper 2F warm plaster & timber-framed gallery walls (y = 45..65)
  g.box(PLAN_A - 2, FLOOR2 + 9, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_C, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 9, PLAN_D, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_A - 2, FLOOR2 + 9, PLAN_C - 2, PLAN_A, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);
  g.box(PLAN_B, FLOOR2 + 9, PLAN_C - 2, PLAN_B + 2, EAVES - 1, PLAN_D + 2, PAL.plasterWarm);

  // Horizontal & vertical oak framing on 2F gallery
  for (const ry of [FLOOR2 + 9, EAVES - 2, EAVES - 1]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_C, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry, PLAN_D + 2, PAL.oakDark);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry, PLAN_D + 2, PAL.oakDark);
  }
  for (let x = PLAN_A - 2; x <= PLAN_B + 2; x += 12) {
    g.box(x, FLOOR2 + 9, PLAN_C - 2, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_C, PAL.oakDark);
    g.box(x, FLOOR2 + 9, PLAN_D, Math.min(PLAN_B + 2, x + 1), EAVES - 1, PLAN_D + 2, PAL.oakDark);
  }

  // Carve 2F Leaded-Glass Gallery Window Openings matching GLASS_PANES
  for (const [wx, hw] of [[28, 5], [48, 5], [66, 6], [86, 6], [104, 5], [124, 5]]) {
    g.clearBox(wx - hw, FLOOR2 + 9, PLAN_D, wx + hw, FLOOR2 + 21, PLAN_D + 2);
    g.box(wx - hw - 1, FLOOR2 + 8, PLAN_D, wx + hw + 1, FLOOR2 + 8, PLAN_D + 3, PAL.stoneTrim);
    g.box(wx - hw - 1, FLOOR2 + 22, PLAN_D, wx + hw + 1, FLOOR2 + 22, PLAN_D + 3, PAL.oakDark);
  }
  for (const [wx, hw] of [[36, 5], [66, 6], [86, 6], [116, 5]]) {
    g.clearBox(wx - hw, FLOOR2 + 9, PLAN_C - 2, wx + hw, FLOOR2 + 21, PLAN_C);
    g.box(wx - hw - 1, FLOOR2 + 8, PLAN_C - 3, wx + hw + 1, FLOOR2 + 8, PLAN_C, PAL.stoneTrim);
    g.box(wx - hw - 1, FLOOR2 + 22, PLAN_C - 3, wx + hw + 1, FLOOR2 + 22, PLAN_C, PAL.oakDark);
  }
  g.clearBox(PLAN_A - 2, FLOOR2 + 9, MID_Z - 7, PLAN_A, FLOOR2 + 21, MID_Z + 7);
  g.box(PLAN_A - 3, FLOOR2 + 8, MID_Z - 8, PLAN_A, FLOOR2 + 8, MID_Z + 8, PAL.stoneTrim);
  g.clearBox(PLAN_B, FLOOR2 + 9, MID_Z - 7, PLAN_B + 2, FLOOR2 + 21, MID_Z + 7);
  g.box(PLAN_B, FLOOR2 + 8, MID_Z - 8, PLAN_B + 3, FLOOR2 + 8, MID_Z + 8, PAL.stoneTrim);

  // Pitched Blue-Slate & Terracotta-Trimmed Bridge Roof (y = EAVES..RIDGE)
  const roofHalfZ = 34; // z = 12..80 at eaves
  const roofH = RIDGE - EAVES; // 24
  for (let dy = 0; dy <= roofH; dy++) {
    const y = EAVES + dy;
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 5;
    const x1 = PLAN_B + 5;
    const tileCol = dy < 3 ? PAL.terracottaTrim : (dy % 2 === 0 ? PAL.slateMid : PAL.slateDark);

    g.box(x0, y, z0, x1, y, Math.min(z1, z0 + 1), tileCol);
    g.box(x0, y, Math.max(z0, z1 - 1), x1, y, z1, tileCol);

    if (z0 + 2 <= z1 - 2) {
      g.box(PLAN_A - 2, y, z0 + 2, PLAN_A - 1, y, z1 - 2, PAL.plasterWarm);
      g.box(PLAN_B + 1, y, z0 + 2, PLAN_B + 2, y, z1 - 2, PAL.plasterWarm);
    }
  }
  // Terracotta ridge crest
  g.box(PLAN_A - 6, RIDGE, MID_Z - 1, PLAN_B + 6, RIDGE + 2, MID_Z + 1, PAL.terracottaTrim);

  // Central Bronze Clock-Bell Cupola Spire Pavilion (x = 66..86, z = 36..56, y = 84..CUPOLA_TOP)
  g.box(66, 84, 36, 86, 88, 56, PAL.stoneLight); // stone cupola drum anchored into roof
  // Brass clock medallions on South & North faces of cupola base
  g.box(MID_X - 3, 84, 56, MID_X + 3, 88, 57, PAL.bronzeGold, MAT_METAL);
  g.box(MID_X - 3, 84, 35, MID_X + 3, 88, 36, PAL.bronzeGold, MAT_METAL);
  // Four corner cupola columns (y = 88..97)
  for (const [px, pz] of [[67, 37], [84, 37], [67, 54], [84, 54]]) {
    g.box(px, 88, pz, px + 1, 97, pz + 1, PAL.oakDark);
  }
  // Iron bell yoke beam at y = 97 connecting cupola columns across center (touches movable bell!)
  g.box(67, 97, MID_Z - 1, 85, 98, MID_Z + 1, PAL.ironDark, MAT_METAL);
  // Verdigris-bronze cupola spire cap (y = 97..104) + finial spear (104..108)
  for (let dy = 0; dy <= 7; dy++) {
    const ri = Math.round(Math.max(1, 10 - dy * 1.3));
    g.box(MID_X - ri, 97 + dy, MID_Z - ri, MID_X + ri, 97 + dy, MID_Z + ri, dy % 2 === 0 ? PAL.bronzePatina : PAL.slateMid);
  }
  g.box(MID_X, 104, MID_Z, MID_X, CUPOLA_TOP, MID_Z, PAL.bronzeGold, MAT_METAL);
}

function carvePortalsAndBuildStairs(g) {
  // 1. Central Street Vault Lower Carriage Clearance (already curved above y=20..33; ensure ground 1..20 clear)
  g.clearBox(ARCH_X0, 1, 12, ARCH_X1, 20, 80);

  // 2. West & East Bridge Tower Outer & Street-Side Portals (1.40m wide x 2.50m tall)
  // West tower outer portal & inner street portal
  g.clearBox(PLAN_A - 2, 1, 40, PLAN_A + 4, 25, 54);
  g.box(PLAN_A - 1, 26, 39, PLAN_A + 3, 27, 55, PAL.stoneTrim);
  g.clearBox(ARCH_X0 - 4, 1, 40, ARCH_X0 + 2, 25, 54);
  g.box(ARCH_X0 - 3, 26, 39, ARCH_X0, 27, 55, PAL.stoneTrim);

  // East tower outer portal & inner street portal
  g.clearBox(PLAN_B - 4, 1, 40, PLAN_B + 2, 25, 54);
  g.box(PLAN_B - 3, 26, 39, PLAN_B + 1, 27, 55, PAL.stoneTrim);
  g.clearBox(ARCH_X1 - 2, 1, 40, ARCH_X1 + 4, 25, 54);
  g.box(ARCH_X1, 26, 39, ARCH_X1 + 3, 27, 55, PAL.stoneTrim);

  // 3. Full-height Stairwell Cutout in East Bridge Tower BEFORE placing steps (exact width so rails sit on slab!)
  g.clearBox(ST_X0, 1, 31, ST_X1, EAVES - 2, 66);

  // 4. Continuous 36-step solid-riser ashlar stone staircase: South (z=66, y=1) -> North (z=31, y=36)
  for (let i = 0; i < 36; i++) {
    const sy = 1 + i;
    const sz = 66 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.stoneMid);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.stoneTrim);
    g.set(ST_X0, sy, sz, PAL.stoneDeep);
    g.set(ST_X1, sy, sz, PAL.stoneDeep);
  }
  // Ensure 2F North landing (z = 20..30) is flush & solid
  g.box(ST_X0 - 2, FLOOR2 - 1, 20, ST_X1 + 1, FLOOR2 - 1, 30, PAL.oakDark);
  g.box(ST_X0 - 2, FLOOR2, 20, ST_X1 + 1, FLOOR2, 30, PAL.plankDeck);

  // 5. 2F Stairwell carved stone guardrails seated cleanly on uncut FLOOR2 slab (x = ST_X0 - 1, z = 67)
  g.box(ST_X0 - 1, FLOOR2 + 1, 31, ST_X0 - 1, FLOOR2 + 9, 32, PAL.stoneLight);
  g.box(ST_X0 - 1, FLOOR2 + 1, 49, ST_X0 - 1, FLOOR2 + 9, 50, PAL.stoneLight);
  g.box(ST_X0 - 1, FLOOR2 + 1, 66, ST_X0 - 1, FLOOR2 + 9, 67, PAL.stoneLight);
  g.box(ST_X0 - 1, FLOOR2 + 8, 31, ST_X0 - 1, FLOOR2 + 9, 67, PAL.stoneTrim);
  g.box(ST_X0 - 1, FLOOR2 + 4, 31, ST_X0 - 1, FLOOR2 + 5, 67, PAL.stoneMid);
  g.box(ST_X0 - 1, FLOOR2 + 8, 67, ST_X1, FLOOR2 + 9, 67, PAL.stoneTrim);
  g.box(ST_X1, FLOOR2 + 1, 66, ST_X1, FLOOR2 + 9, 67, PAL.stoneLight);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F West Bridge Keeper Room: Toll Desk, Maintenance Chest & Desk Lamp ---
  g.box(30, 1, 28, 38, 9, 44, PAL.oakDark);
  g.box(29, 10, 27, 39, 10, 45, PAL.plankDeck);
  g.box(32, 11, 32, 36, 11, 37, PAL.plasterWarm); // bridge toll ledger
  g.box(33, 11, 40, 34, 12, 41, PAL.bronzeGold, MAT_METAL);
  g.box(33, 13, 40, 34, 14, 41, PAL.lanternWarm, MAT_LAMP);

  // Bridge Keeper Iron-Bound Maintenance Chest (x = 22..30, z = 60..67)
  g.box(22, 1, 60, 30, 7, 67, PAL.oakDark);
  g.box(22, 4, 60, 30, 4, 67, PAL.ironDark, MAT_METAL);
  g.box(25, 5, 60, 27, 6, 60, PAL.bronzeGold, MAT_METAL);

  // --- 2F Skybridge Viewing Pavilion Clockwork Bench & Oak Seating ---
  g.box(MID_X - 8, FLOOR2 + 1, 26, MID_X + 8, FLOOR2 + 9, 34, PAL.oakDark);
  g.box(MID_X - 9, FLOOR2 + 10, 25, MID_X + 9, FLOOR2 + 10, 35, PAL.plankDeck);
  g.box(MID_X - 3, FLOOR2 + 11, 28, MID_X + 3, FLOOR2 + 14, 32, PAL.bronzeGold, MAT_METAL); // clockwork gear housing

  // Two oak viewing benches along the 2F gallery
  g.box(34, FLOOR2 + 1, 62, 50, FLOOR2 + 5, 66, PAL.oakMid);
  g.box(88, FLOOR2 + 1, 62, 104, FLOOR2 + 5, 66, PAL.oakMid);

  // --- Nighttime Cast-Iron Arch-Pier Wall Sconces & 2F Gallery Lanterns (all solidly bridged!) ---
  // Four arch-pier wall sconces flanking South & North carriage vault entrances
  for (const sx of [ARCH_X0 - 3, ARCH_X1 + 3]) {
    // South face sconces (bridged into z = PLAN_D)
    g.box(sx, 20, PLAN_D, sx, 21, PLAN_D + 3, PAL.ironDark, MAT_METAL);
    g.box(sx - 1, 22, PLAN_D + 2, sx + 1, 24, PLAN_D + 4, PAL.lanternWarm, MAT_LAMP);
    g.box(sx - 1, 25, PLAN_D + 2, sx + 1, 25, PLAN_D + 4, PAL.ironDark, MAT_METAL);
    // North face sconces (bridged into z = PLAN_C)
    g.box(sx, 20, PLAN_C - 3, sx, 21, PLAN_C, PAL.ironDark, MAT_METAL);
    g.box(sx - 1, 22, PLAN_C - 4, sx + 1, 24, PLAN_C - 2, PAL.lanternWarm, MAT_LAMP);
    g.box(sx - 1, 25, PLAN_C - 4, sx + 1, 25, PLAN_C - 2, PAL.ironDark, MAT_METAL);
  }

  // 2F Skybridge Gallery Interior Wall Lanterns (bridged solidly to South & North 2F walls)
  for (const gx of [40, 76, 112]) {
    g.box(gx, FLOOR2 + 20, PLAN_D - 3, gx, FLOOR2 + 21, PLAN_D, PAL.ironDark, MAT_METAL);
    g.box(gx - 1, FLOOR2 + 17, PLAN_D - 4, gx + 1, FLOOR2 + 19, PLAN_D - 2, PAL.lanternWarm, MAT_LAMP);
  }

  // Banner Poles mounted solidly on South & North 2F gallery walls for clothParts
  for (const bx of [38, 76, 114]) {
    g.box(bx, 62, PLAN_D + 1, bx, 62, PLAN_D + 4, PAL.oakDark);
    g.box(bx - 3, 62, PLAN_D + 4, bx + 3, 62, PLAN_D + 4, PAL.bronzeGold, MAT_METAL);
  }
  for (const bx of [52, 76, 100]) {
    g.box(bx, 62, PLAN_C - 4, bx, 62, PLAN_C - 1, PAL.oakDark);
    g.box(bx - 3, 62, PLAN_C - 4, bx + 3, 62, PLAN_C - 4, PAL.bronzeGold, MAT_METAL);
  }
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Central Street-Vault Windproof Lantern (`skybridge_vault_lantern`)
  // Touches the stone vault crown at (MID_X, 33, PLAN_D - 2) -> zero detached cells!
  const lz0 = PLAN_D - 2;
  g.box(MID_X, 31, lz0, MID_X, 32, lz0, PAL.ironDark, MAT_LANTERN);
  g.box(MID_X - 1, 30, lz0 - 1, MID_X + 1, 30, lz0 + 1, PAL.ironMid, MAT_LANTERN);
  g.box(MID_X - 1, 27, lz0 - 1, MID_X + 1, 29, lz0 + 1, PAL.lanternWarm, MAT_LANTERN);
  g.box(MID_X - 1, 26, lz0 - 1, MID_X + 1, 26, lz0 + 1, PAL.ironDark, MAT_LANTERN);

  // 2. Named Movable Cupola Bronze Timekeeping Bell (`skybridge_cupola_bell`)
  // Touches the iron bell yoke at (MID_X, 97, MID_Z) -> zero detached cells!
  g.box(MID_X, 95, MID_Z, MID_X, 96, MID_Z, PAL.ironDark, MAT_BELL);
  g.box(MID_X - 2, 92, MID_Z - 2, MID_X + 2, 94, MID_Z + 2, PAL.bronzeGold, MAT_BELL);
  g.box(MID_X - 3, 90, MID_Z - 3, MID_X + 3, 91, MID_Z + 3, PAL.bronzePatina, MAT_BELL);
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

  bindNode(LANTERN_NODE, MAT_LANTERN);
  bindNode(BELL_NODE, MAT_BELL);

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

  buildStreetAndFoundations(g);
  buildTwinBridgeTowersAndVault(g);
  buildSkybridgeGalleryRoofAndCupola(g);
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
  }

  return handle;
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
