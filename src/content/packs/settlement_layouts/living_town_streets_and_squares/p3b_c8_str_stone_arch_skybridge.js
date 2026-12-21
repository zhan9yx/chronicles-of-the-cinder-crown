/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_stone_arch_skybridge.js
 * Phase 3 (S2_PHASE3) Wave P3B35 Seat 3 (`neon01`, Unified Variant B, VS = 0.0625m):
 * `c8_str_stone_arch_skybridge` (石拱过街天桥 / 石拱过街楼 / Vaulted Stone-Arch Alley Skybridge)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the East Bridge Tower
 *     with continuous solid-riser ashlar stone steps connecting the street-level carriage vault & twin
 *     bridge towers (`0.0m`) to the 2F enclosed skybridge gallery & viewing pavilion (`3.625m`).
 *  2. Stone-Arch Skybridge Heritage & Relief: Rusticated limestone twin bridge towers with `steppedPier`
 *     buttresses, arched tower portals (`archRing`), true curved barrel-vault stone street arch with
 *     projecting voussoirs and bronze keystones, corbel-jettied 2F half-timber & carved stone gallery,
 *     blue-slate & terracotta-trimmed pitched roof with exposed endgrain rafters and central bronze
 *     clock-bell cupola spire, 12 warm-lit leaded-glass gallery windows (`glassPanes`), 6 heraldic
 *     bridge banners (`clothParts`), and nighttime cast-iron arch-pier wall sconces & gallery lanterns.
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: `skybridge_vault_lantern` &
 *     `skybridge_cupola_bell` resolvable via `handle.object3D.getObjectByName(node)`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_stone_arch_skybridge';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 244;
const H = 183;
const D = 148;

const MID_X = 122;
const MID_Z = 74;

const PLAN_A = sc(14); // 22
const PLAN_B = sc(138); // 221
const PLAN_C = sc(18); // 29
const PLAN_D = sc(74); // 118

const ARCH_X0 = sc(56); // 90
const ARCH_X1 = sc(96); // 154

const GRADE = 0;
const FLOOR2 = sc(36); // 58 (3.625m)
const EAVES = sc(66); // 106 (6.625m)
const RIDGE = sc(90); // 144 (9.00m)
const CUPOLA_TOP = sc(108); // 173 (10.8125m)

// Continuous interior ashlar stone staircase in East Bridge Tower
const ST_X0 = sc(114); // 182
const ST_X1 = sc(128); // 205

const NOMINAL_CX = 122.0;
const NOMINAL_CZ = 74.0;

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

// ---- Procedural surface shaders (`paint`) ----
const P_STONE_DEEP = paint('ashlar', PAL.stoneDeep);
const P_STONE_MID = paint('ashlar', PAL.stoneMid);
const P_STONE_LT = paint('ashlar', PAL.stoneLight);
const P_STONE_TRIM = paint('ashlar', PAL.stoneTrim);
const P_COBBLE_DK = paint('ashlar', PAL.cobbleDark);
const P_COBBLE_MID = paint('ashlar', PAL.cobbleMid);
const P_COBBLE_LT = paint('ashlar', PAL.cobbleLight);
const P_PLASTER = paint('plaster', PAL.plasterWarm);
const P_OAK_DK = paint('timber', PAL.oakDark);
const P_OAK_MID = paint('timber', PAL.oakMid);
const P_PLANK_DECK = paint('timber', PAL.plankDeck);
const P_ENDGRAIN = paint('endgrain', PAL.oakDark);
const P_SLATE_DK = paint('tile', PAL.slateDark);
const P_SLATE_MID = paint('tile', PAL.slateMid);
const P_TERRACOTTA = paint('tile', PAL.terracottaTrim);
const P_BRONZE_PAT = paint('metal', PAL.bronzePatina);
const P_BRONZE_GOLD = paint('metal', PAL.bronzeGold);
const P_IRON_DK = paint('metal', PAL.ironDark);
const P_IRON_MID = paint('metal', PAL.ironMid);
const P_LAMP = paint('glaze', PAL.lanternWarm);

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
  doorH: toM(sc(30)),
  doorClearWidthM: toM(ARCH_X1 - ARCH_X0),
  doorClearHeightM: toM(sc(30)),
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
    heightCells: sc(30),
  }),
  doorClearanceMeters: toM(ARCH_X1 - ARCH_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 5),
    maxX: lx(PLAN_B - 5),
    minZ: lz(PLAN_C + 5),
    maxZ: lz(PLAN_D - 5),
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
      clearHeightM: toM(sc(30)),
    }),
    Object.freeze({
      id: 'north_street_vault_arch',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(ARCH_X1 - ARCH_X0),
      clearHeightM: toM(sc(30)),
    }),
    Object.freeze({
      id: 'west_tower_outer_portal',
      side: 'west',
      x: lx(PLAN_A),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(sc(14)),
      clearHeightM: toM(sc(25)),
    }),
    Object.freeze({
      id: 'east_tower_outer_portal',
      side: 'east',
      x: lx(PLAN_B),
      y: 0,
      z: lz(MID_Z),
      clearWidthM: toM(sc(14)),
      clearHeightM: toM(sc(25)),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bridge_tower_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(sc(121)), y: 0, z: lz(sc(66)) }),
      end: Object.freeze({ x: lx(sc(121)), y: ly(FLOOR2), z: lz(sc(31)) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'under_arch_street_passage',
      name: '桥下跨街车马石拱通道',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(32)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(ARCH_X0), y: 0, z: lz(PLAN_C) }),
        max: Object.freeze({ x: lx(ARCH_X1), y: ly(sc(32)), z: lz(PLAN_D) }),
      }),
    }),
    Object.freeze({
      id: 'west_bridge_keeper_room_1f',
      name: '西翼桥塔值守与路税室',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(34)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(18)), y: 0, z: lz(sc(22)) }),
        max: Object.freeze({ x: lx(sc(52)), y: ly(sc(34)), z: lz(sc(70)) }),
      }),
    }),
    Object.freeze({
      id: 'east_bridge_stair_tower_1f',
      name: '东翼桥塔石阶登楼厅',
      floor: 0,
      floorY: 0,
      ceilingY: ly(sc(34)),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(sc(100)), y: 0, z: lz(sc(22)) }),
        max: Object.freeze({ x: lx(sc(134)), y: ly(sc(34)), z: lz(sc(70)) }),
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
        min: Object.freeze({ x: lx(sc(16)), y: ly(FLOOR2), z: lz(sc(20)) }),
        max: Object.freeze({ x: lx(sc(136)), y: ly(EAVES), z: lz(sc(72)) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.3,
    amplitude: 0.14,
    pivot: Object.freeze([lx(MID_X), ly(sc(32)), lz(PLAN_D - 3)]),
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
    amplitude: 0.22,
    pivot: Object.freeze([lx(MID_X), ly(sc(97)), lz(MID_Z)]),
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
      [lx(MID_X), 0, lz(PLAN_D + sc(8))],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + sc(12))]
    ),
    makeSocket(
      'sock_bridge_toll_desk',
      [lx(sc(42)), 0, lz(sc(38))],
      [lx(sc(34)), 0, lz(sc(38))],
      [lx(sc(46)), 0, lz(sc(38))]
    ),
    makeSocket(
      'sock_bridge_clockwork_bench',
      [lx(MID_X), ly(FLOOR2), lz(sc(44))],
      [lx(MID_X), ly(FLOOR2), lz(sc(34))],
      [lx(MID_X), ly(FLOOR2), lz(sc(48))]
    ),
    makeSocket(
      'sock_skybridge_keeper_chest',
      [lx(sc(34)), 0, lz(sc(58))],
      [lx(sc(26)), 0, lz(sc(64))],
      [lx(sc(38)), 0, lz(sc(54))]
    ),
    makeSocket(
      'sock_vault_lantern',
      [lx(MID_X), 0, lz(PLAN_D + sc(6))],
      [lx(MID_X), ly(sc(28)), lz(PLAN_D - 3)],
      [lx(MID_X), 0, lz(PLAN_D + sc(10))],
      LANTERN_NODE
    ),
    makeSocket(
      'sock_cupola_bell',
      [lx(MID_X), ly(FLOOR2), lz(MID_Z)],
      [lx(MID_X), ly(sc(93)), lz(MID_Z)],
      [lx(MID_X), ly(FLOOR2), lz(MID_Z + sc(4))],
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
      at: Object.freeze([lx(sc(34)), 0, lz(sc(38))]),
    }),
    Object.freeze({
      id: 'station_bridge_clockwork_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_bridge_clockwork_bench',
      at: Object.freeze([lx(MID_X), ly(FLOOR2), lz(sc(34))]),
    }),
    Object.freeze({
      id: 'storage_skybridge_keeper_chest',
      kind: 'storage',
      socket: 'sock_skybridge_keeper_chest',
      at: Object.freeze([lx(sc(26)), 0, lz(sc(64))]),
      slots: 20,
      accepts: Object.freeze(['material', 'tool', 'consumable']),
    }),
    Object.freeze({
      id: 'control_vault_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_vault_lantern',
      at: Object.freeze([lx(MID_X), ly(sc(28)), lz(PLAN_D - 3)]),
    }),
    Object.freeze({
      id: 'control_cupola_bell',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_cupola_bell',
      at: Object.freeze([lx(MID_X), ly(sc(93)), lz(MID_Z)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 2F South skybridge gallery leaded-glass windows
  Object.freeze({ position: Object.freeze([lx(sc(28)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(sc(48)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(sc(66)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd680 }),
  Object.freeze({ position: Object.freeze([lx(sc(86)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd680 }),
  Object.freeze({ position: Object.freeze([lx(sc(104)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(sc(124)), ly(FLOOR2 + sc(15)), lz(PLAN_D + 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  // 2F North skybridge gallery windows
  Object.freeze({ position: Object.freeze([lx(sc(36)), ly(FLOOR2 + sc(15)), lz(PLAN_C - 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(sc(66)), ly(FLOOR2 + sc(15)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(sc(86)), ly(FLOOR2 + sc(15)), lz(PLAN_C - 3)]), size: Object.freeze([1.2, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  Object.freeze({ position: Object.freeze([lx(sc(116)), ly(FLOOR2 + sc(15)), lz(PLAN_C - 3)]), size: Object.freeze([1.0, 1.2, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc864 }),
  // 2F West & East oriel gable windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 3), ly(FLOOR2 + sc(15)), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 3), ly(FLOOR2 + sc(15)), lz(MID_Z)]), size: Object.freeze([0.08, 1.2, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd072 }),
]);

const CLOTH_PARTS = Object.freeze([
  // South skybridge heraldic banners flanking the central arch & pavilion
  Object.freeze({ position: Object.freeze([lx(sc(38)), ly(sc(54)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerNavy, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(MID_X), ly(sc(54)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.85, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(114)), ly(sc(54)), lz(PLAN_D + sc(4))]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerNavy, pin: 'top' }),
  // North skybridge banners
  Object.freeze({ position: Object.freeze([lx(sc(52)), ly(sc(54)), lz(PLAN_C - sc(4))]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(MID_X), ly(sc(54)), lz(PLAN_C - sc(4))]), size: Object.freeze([0.85, 1.7, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(sc(100)), ly(sc(54)), lz(PLAN_C - sc(4))]), size: Object.freeze([0.75, 1.6, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerCrimson, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildStreetAndFoundations(g) {
  const fX0 = sc(10);
  const fX1 = sc(142);
  const fZ0 = sc(12);
  const fZ1 = sc(80);
  g.box(fX0, 0, fZ0, fX1, 0, fZ1, P_STONE_MID);
  for (let x = ARCH_X0 - 3; x <= ARCH_X1 + 3; x += 6) {
    for (let z = fZ0; z <= fZ1; z += 6) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.30 ? P_COBBLE_DK : n < 0.72 ? P_COBBLE_MID : P_COBBLE_LT;
      g.box(x, 0, z, Math.min(ARCH_X1 + 3, x + 5), 0, Math.min(fZ1, z + 5), col);
    }
  }
  // Raised granite curb stones flanking the street lane
  g.box(ARCH_X0 - 3, 0, fZ0, ARCH_X0 - 1, 1, fZ1, P_STONE_TRIM);
  g.box(ARCH_X1 + 1, 0, fZ0, ARCH_X1 + 3, 1, fZ1, P_STONE_TRIM);
}

function buildTwinBridgeTowersAndVault(g) {
  const towers = [
    { x0: PLAN_A, x1: ARCH_X0 },
    { x0: ARCH_X1, x1: PLAN_B },
  ];
  const yTowerTop = sc(34); // 54

  for (const t of towers) {
    // Rusticated ashlar stone tower walls
    g.box(t.x0, 1, PLAN_C, t.x1, yTowerTop, PLAN_C + 4, P_STONE_MID);
    g.box(t.x0, 1, PLAN_D - 4, t.x1, yTowerTop, PLAN_D, P_STONE_MID);
    g.box(t.x0, 1, PLAN_C, t.x0 + 4, yTowerTop, PLAN_D, P_STONE_MID);
    g.box(t.x1 - 4, 1, PLAN_C, t.x1, yTowerTop, PLAN_D, P_STONE_MID);

    // Horizontal ashlar plinth & stringcourse trim bands
    for (const tyRaw of [1, 2, 10, 22, 33, 34]) {
      const ty = sc(tyRaw);
      const col = (tyRaw <= 2) ? P_STONE_DEEP : P_STONE_TRIM;
      g.box(t.x0 - 1, ty, PLAN_C - 1, t.x1 + 1, ty + 1, PLAN_C + 4, col);
      g.box(t.x0 - 1, ty, PLAN_D - 4, t.x1 + 1, ty + 1, PLAN_D + 1, col);
      g.box(t.x0 - 1, ty, PLAN_C - 1, t.x0 + 4, ty + 1, PLAN_D + 1, col);
      g.box(t.x1 - 4, ty, PLAN_C - 1, t.x1 + 1, ty + 1, PLAN_D + 1, col);
    }

    // Interior 1F dressed flagstone floor (y = 0)
    g.box(t.x0 + 5, 0, PLAN_C + 5, t.x1 - 5, 0, PLAN_D - 5, P_STONE_LT);
  }

  // Architectural Relief: Stepped Corner & Arch-Flanking Buttresses (`steppedPier`)
  const southWall = wallFrame(g, 'front', PLAN_D);
  const northWall = wallFrame(g, 'rear', PLAN_C);
  for (const px of [PLAN_A + 3, ARCH_X0 - 3, ARCH_X1 + 3, PLAN_B - 3]) {
    steppedPier(southWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 6,
      half: 4,
      stone: P_STONE_LT,
      trim: P_STONE_TRIM,
    });
    steppedPier(northWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 6,
      half: 4,
      stone: P_STONE_LT,
      trim: P_STONE_TRIM,
    });
  }

  // Grand Barrel-Vaulted Stone Street Arch Spanning x = ARCH_X0..ARCH_X1, z = PLAN_C..PLAN_D
  const halfSpan = (ARCH_X1 - ARCH_X0) * 0.5; // 32
  const archBaseY = sc(20); // 32
  const archRise = sc(13); // 21
  for (let x = ARCH_X0; x <= ARCH_X1; x++) {
    const dx = (x - MID_X) / halfSpan;
    const archY = Math.round(archBaseY + archRise * Math.sqrt(Math.max(0, 1 - dx * dx)));
    for (let y = archY; y <= FLOOR2 - 1; y++) {
      const isVoussoir = y <= archY + 3;
      for (let z = PLAN_C; z <= PLAN_D; z++) {
        const isFace = z === PLAN_C || z === PLAN_D;
        const fn = isVoussoir ? (isFace ? P_STONE_TRIM : P_STONE_LT) : P_STONE_MID;
        g.set(x, y, z, fn(x, y, z));
      }
      // Projecting South & North voussoir arch ring relief
      if (isVoussoir) {
        g.set(x, y, PLAN_D + 1, P_STONE_TRIM(x, y, PLAN_D + 1));
        g.set(x, y, PLAN_D + 2, P_STONE_TRIM(x, y, PLAN_D + 2));
        g.set(x, y, PLAN_C - 1, P_STONE_TRIM(x, y, PLAN_C - 1));
        g.set(x, y, PLAN_C - 2, P_STONE_TRIM(x, y, PLAN_C - 2));
      }
    }
  }
  // Carved central bronze-accented keystones on South & North arch crowns
  g.box(MID_X - 3, sc(31), PLAN_D + 1, MID_X + 3, sc(35), PLAN_D + 3, P_STONE_TRIM);
  g.box(MID_X - 2, sc(32), PLAN_D + 3, MID_X + 2, sc(34), PLAN_D + 4, P_BRONZE_GOLD, MAT_METAL);
  g.box(MID_X - 3, sc(31), PLAN_C - 3, MID_X + 3, sc(35), PLAN_C - 1, P_STONE_TRIM);
  g.box(MID_X - 2, sc(32), PLAN_C - 4, MID_X + 2, sc(34), PLAN_C - 3, P_BRONZE_GOLD, MAT_METAL);
}

function buildSkybridgeGalleryRoofAndCupola(g) {
  // 2F Jettied Stone Corbel Brackets
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, FLOOR2 - 5, PLAN_D + 1, x + 3, FLOOR2 - 1, PLAN_D + 4, P_STONE_LT);
    g.box(x, FLOOR2 - 5, PLAN_C - 4, x + 3, FLOOR2 - 1, PLAN_C - 1, P_STONE_LT);
  }
  for (let z = PLAN_C; z <= PLAN_D; z += 12) {
    g.box(PLAN_A - 4, FLOOR2 - 5, z, PLAN_A - 1, FLOOR2 - 1, z + 3, P_STONE_LT);
    g.box(PLAN_B + 1, FLOOR2 - 5, z, PLAN_B + 4, FLOOR2 - 1, z + 3, P_STONE_LT);
  }

  // Continuous 2F Skybridge Gallery Deck Slab
  const gA = PLAN_A - 3;
  const gB = PLAN_B + 3;
  const gC = PLAN_C - 3;
  const gD = PLAN_D + 3;
  g.box(gA, FLOOR2 - 2, gC, gB, FLOOR2 - 1, gD, P_OAK_DK);
  g.box(gA, FLOOR2, gC, gB, FLOOR2, gD, P_PLANK_DECK);
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, FLOOR2, gC, x + 1, FLOOR2, gD, P_OAK_MID);
  }

  // 2F Half-Timber & Carved Stone Parapet Gallery Walls
  const yWain = FLOOR2 + sc(8); // 71
  g.box(gA, FLOOR2 + 1, gC, gB, yWain, gC + 3, P_STONE_LT);
  g.box(gA, FLOOR2 + 1, gD - 3, gB, yWain, gD, P_STONE_LT);
  g.box(gA, FLOOR2 + 1, gC, gA + 3, yWain, gD, P_STONE_LT);
  g.box(gB - 3, FLOOR2 + 1, gC, gB, yWain, gD, P_STONE_LT);

  // Upper 2F warm plaster & timber-framed gallery walls
  g.box(gA, yWain + 1, gC, gB, EAVES - 1, gC + 3, P_PLASTER);
  g.box(gA, yWain + 1, gD - 3, gB, EAVES - 1, gD, P_PLASTER);
  g.box(gA, yWain + 1, gC, gA + 3, EAVES - 1, gD, P_PLASTER);
  g.box(gB - 3, yWain + 1, gC, gB, EAVES - 1, gD, P_PLASTER);

  // Horizontal & vertical oak framing on 2F gallery
  for (const ry of [yWain + 1, EAVES - 3, EAVES - 1]) {
    g.box(gA, ry, gC, gB, ry + 1, gC + 3, P_OAK_DK);
    g.box(gA, ry, gD - 3, gB, ry + 1, gD, P_OAK_DK);
    g.box(gA, ry, gC, gA + 3, ry + 1, gD, P_OAK_DK);
    g.box(gB - 3, ry, gC, gB, ry + 1, gD, P_OAK_DK);
  }
  for (let x = gA; x <= gB; x += 18) {
    g.box(x, yWain + 1, gC, Math.min(gB, x + 2), EAVES - 1, gC + 3, P_OAK_DK);
    g.box(x, yWain + 1, gD - 3, Math.min(gB, x + 2), EAVES - 1, gD, P_OAK_DK);
  }

  // Carve 2F Leaded-Glass Gallery Window Openings matching GLASS_PANES
  const winY0 = FLOOR2 + sc(9);
  const winY1 = FLOOR2 + sc(21);
  for (const [wxRaw, hwRaw] of [[28, 5], [48, 5], [66, 6], [86, 6], [104, 5], [124, 5]]) {
    const wx = sc(wxRaw);
    const hw = sc(hwRaw);
    g.clearBox(wx - hw, winY0, gD - 4, wx + hw, winY1, gD + 1);
    g.box(wx - hw - 2, winY0 - 2, gD - 3, wx + hw + 2, winY0 - 1, gD + 2, P_STONE_TRIM);
    g.box(wx - hw - 2, winY1 + 1, gD - 3, wx + hw + 2, winY1 + 2, gD + 2, P_OAK_DK);
    g.box(wx, winY0, gD - 1, wx, winY1, gD - 1, P_OAK_DK);
  }
  for (const [wxRaw, hwRaw] of [[36, 5], [66, 6], [86, 6], [116, 5]]) {
    const wx = sc(wxRaw);
    const hw = sc(hwRaw);
    g.clearBox(wx - hw, winY0, gC - 1, wx + hw, winY1, gC + 4);
    g.box(wx - hw - 2, winY0 - 2, gC - 2, wx + hw + 2, winY0 - 1, gC + 3, P_STONE_TRIM);
    g.box(wx - hw - 2, winY1 + 1, gC - 2, wx + hw + 2, winY1 + 2, gC + 3, P_OAK_DK);
    g.box(wx, winY0, gC + 1, wx, winY1, gC + 1, P_OAK_DK);
  }
  const orielHw = sc(7);
  g.clearBox(gA - 1, winY0, MID_Z - orielHw, gA + 4, winY1, MID_Z + orielHw);
  g.box(gA - 2, winY0 - 2, MID_Z - orielHw - 2, gA + 3, winY0 - 1, MID_Z + orielHw + 2, P_STONE_TRIM);
  g.clearBox(gB - 4, winY0, MID_Z - orielHw, gB + 1, winY1, MID_Z + orielHw);
  g.box(gB - 3, winY0 - 2, MID_Z - orielHw - 2, gB + 2, winY0 - 1, MID_Z + orielHw + 2, P_STONE_TRIM);

  // Exposed endgrain rafter tails under North & South gallery eaves
  const roofHalfZ = sc(34); // 54
  const rx0 = PLAN_A - sc(5);
  const rx1 = PLAN_B + sc(5);
  for (let rx = rx0 + 6; rx <= rx1 - 6; rx += 10) {
    g.box(rx, EAVES - 2, MID_Z - roofHalfZ + 2, rx + 1, EAVES - 1, gC, P_ENDGRAIN);
    g.box(rx, EAVES - 2, gD, rx + 1, EAVES - 1, MID_Z + roofHalfZ - 2, P_ENDGRAIN);
  }

  // Pitched Blue-Slate & Terracotta-Trimmed Bridge Roof (solid core above EAVES for clean vertex count)
  const roofH = RIDGE - EAVES; // 38
  for (let dy = 0; dy <= roofH; dy++) {
    const y = EAVES + dy;
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const tileCol = dy < 4 ? P_TERRACOTTA : (dy % 3 === 0 ? P_SLATE_MID : P_SLATE_DK);

    g.box(rx0, y, z0, rx1, y, z1, tileCol);

    if (z0 + 3 <= z1 - 3) {
      g.box(gA, y, z0 + 3, gA + 2, y, z1 - 3, P_PLASTER);
      g.box(gB - 2, y, z0 + 3, gB, y, z1 - 3, P_PLASTER);
    }
  }
  // Terracotta ridge crest
  g.box(PLAN_A - sc(6), RIDGE, MID_Z - 2, PLAN_B + sc(6), RIDGE + 3, MID_Z + 2, P_TERRACOTTA);

  // Central Bronze Clock-Bell Cupola Spire Pavilion
  const cX0 = sc(66);
  const cX1 = sc(86);
  const cZ0 = sc(36);
  const cZ1 = sc(56);
  const yCupBase = sc(84);
  const yCupMid = sc(88);
  const yCupTop = sc(97);
  g.box(cX0, yCupBase, cZ0, cX1, yCupMid, cZ1, P_STONE_LT);
  // Brass clock medallions on South & North faces of cupola base
  g.box(MID_X - 5, yCupBase, cZ1, MID_X + 5, yCupMid, cZ1 + 2, P_BRONZE_GOLD, MAT_METAL);
  g.box(MID_X - 5, yCupBase, cZ0 - 2, MID_X + 5, yCupMid, cZ0, P_BRONZE_GOLD, MAT_METAL);
  // Four corner cupola columns
  for (const [px, pz] of [[cX0 + 2, cZ0 + 2], [cX1 - 4, cZ0 + 2], [cX0 + 2, cZ1 - 4], [cX1 - 4, cZ1 - 4]]) {
    g.box(px, yCupMid, pz, px + 2, yCupTop, pz + 2, P_OAK_DK);
  }
  // Iron bell yoke beam connecting cupola columns across center
  g.box(cX0 + 2, yCupTop, MID_Z - 2, cX1 - 2, yCupTop + 2, MID_Z + 2, P_IRON_DK, MAT_METAL);
  // Verdigris-bronze cupola spire cap + finial spear
  const spireH = sc(7); // 11
  for (let dy = 0; dy <= spireH; dy++) {
    const ri = Math.round(Math.max(1, sc(10) - dy * 1.35));
    g.box(MID_X - ri, yCupTop + dy, MID_Z - ri, MID_X + ri, yCupTop + dy, MID_Z + ri, dy % 2 === 0 ? P_BRONZE_PAT : P_SLATE_MID);
  }
  g.box(MID_X, yCupTop + spireH, MID_Z, MID_X + 1, CUPOLA_TOP, MID_Z + 1, P_BRONZE_GOLD, MAT_METAL);
}

function carvePortalsAndBuildStairs(g) {
  // 1. Central Street Vault Lower Carriage Clearance
  g.clearBox(ARCH_X0, 1, sc(12), ARCH_X1, sc(20), sc(80));

  // 2. West & East Bridge Tower Outer & Street-Side Portals with `archRing`
  const pZ0 = sc(40);
  const pZ1 = sc(54);
  const pTop = sc(25);
  const pSpring = sc(18);
  const pRad = sc(7);
  const leftOuter = wallFrame(g, 'left', PLAN_A);
  const rightOuter = wallFrame(g, 'right', PLAN_B);
  archRing(leftOuter, { center: MID_Z, spring: pSpring, radius: pRad, thickness: 3, depth: 3, stone: P_STONE_TRIM, joint: P_STONE_DEEP, key: P_BRONZE_GOLD });
  archRing(rightOuter, { center: MID_Z, spring: pSpring, radius: pRad, thickness: 3, depth: 3, stone: P_STONE_TRIM, joint: P_STONE_DEEP, key: P_BRONZE_GOLD });

  g.clearBox(PLAN_A - 4, 1, pZ0, PLAN_A + 6, pTop, pZ1);
  g.clearBox(ARCH_X0 - 6, 1, pZ0, ARCH_X0 + 3, pTop, pZ1);
  g.box(ARCH_X0 - 4, pTop + 1, pZ0 - 2, ARCH_X0, pTop + 3, pZ1 + 2, P_STONE_TRIM);

  g.clearBox(PLAN_B - 6, 1, pZ0, PLAN_B + 4, pTop, pZ1);
  g.clearBox(ARCH_X1 - 3, 1, pZ0, ARCH_X1 + 6, pTop, pZ1);
  g.box(ARCH_X1, pTop + 1, pZ0 - 2, ARCH_X1 + 4, pTop + 3, pZ1 + 2, P_STONE_TRIM);

  // 3. Full-height Stairwell Cutout in East Bridge Tower BEFORE placing steps
  const stZStart = sc(66); // 106
  const stZEnd = stZStart - (FLOOR2 - 1); // 49
  g.clearBox(ST_X0, 1, stZEnd, ST_X1, EAVES - 2, stZStart);

  // 4. Continuous 58-step solid-riser ashlar stone staircase: South -> North
  for (let i = 0; i < FLOOR2; i++) {
    const sy = 1 + i;
    const sz = stZStart - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P_STONE_MID);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P_STONE_TRIM);
    g.set(ST_X0, sy, sz, P_STONE_DEEP(ST_X0, sy, sz));
    g.set(ST_X1, sy, sz, P_STONE_DEEP(ST_X1, sy, sz));
  }
  // Flush 2F North landing
  g.box(ST_X0 - 3, FLOOR2 - 2, PLAN_C + 4, ST_X1 + 2, FLOOR2 - 1, stZEnd - 1, P_OAK_DK);
  g.box(ST_X0 - 3, FLOOR2, PLAN_C + 4, ST_X1 + 2, FLOOR2, stZEnd - 1, P_PLANK_DECK);

  // 5. 2F Stairwell carved stone guardrails
  const railTop = FLOOR2 + 14;
  g.box(ST_X0 - 2, FLOOR2 + 1, stZEnd, ST_X0 - 1, railTop, stZEnd + 2, P_STONE_LT);
  g.box(ST_X0 - 2, FLOOR2 + 1, Math.round((stZEnd + stZStart) * 0.5), ST_X0 - 1, railTop, Math.round((stZEnd + stZStart) * 0.5) + 2, P_STONE_LT);
  g.box(ST_X0 - 2, FLOOR2 + 1, stZStart, ST_X0 - 1, railTop, stZStart + 2, P_STONE_LT);
  g.box(ST_X0 - 2, railTop - 2, stZEnd, ST_X0 - 1, railTop, stZStart + 2, P_STONE_TRIM);
  g.box(ST_X0 - 2, FLOOR2 + 6, stZEnd, ST_X0 - 1, FLOOR2 + 8, stZStart + 2, P_STONE_MID);
  g.box(ST_X0 - 2, railTop - 2, stZStart + 1, ST_X1, railTop, stZStart + 2, P_STONE_TRIM);
  g.box(ST_X1 - 1, FLOOR2 + 1, stZStart, ST_X1, railTop, stZStart + 2, P_STONE_LT);
}

function buildFurnishingsAndLighting(g) {
  // 1F West Bridge Keeper Room: Toll Desk, Maintenance Chest & Desk Lamp
  g.box(sc(30), 1, sc(28), sc(38), sc(9), sc(44), P_OAK_DK);
  g.box(sc(29), sc(10), sc(27), sc(39), sc(10) + 1, sc(45), P_PLANK_DECK);
  g.box(sc(32), sc(11) + 1, sc(32), sc(36), sc(11) + 1, sc(37), P_PLASTER);
  g.box(sc(33), sc(11) + 1, sc(40), sc(34) + 1, sc(12) + 1, sc(41) + 1, P_BRONZE_GOLD, MAT_METAL);
  g.box(sc(33), sc(13) + 1, sc(40), sc(34) + 1, sc(14) + 1, sc(41) + 1, P_LAMP, MAT_LAMP);

  // Bridge Keeper Iron-Bound Maintenance Chest
  g.box(sc(22), 1, sc(60), sc(30), sc(7), sc(67), P_OAK_DK);
  g.box(sc(22), sc(4), sc(60), sc(30), sc(4) + 1, sc(67), P_IRON_DK, MAT_METAL);
  g.box(sc(25), sc(5), sc(60), sc(27), sc(6) + 1, sc(60) + 1, P_BRONZE_GOLD, MAT_METAL);

  // 2F Skybridge Viewing Pavilion Clockwork Bench & Oak Seating
  g.box(MID_X - sc(8), FLOOR2 + 1, sc(26), MID_X + sc(8), FLOOR2 + sc(9), sc(34), P_OAK_DK);
  g.box(MID_X - sc(9), FLOOR2 + sc(10), sc(25), MID_X + sc(9), FLOOR2 + sc(10) + 1, sc(35), P_PLANK_DECK);
  g.box(MID_X - sc(3), FLOOR2 + sc(11) + 1, sc(28), MID_X + sc(3), FLOOR2 + sc(14), sc(32), P_BRONZE_GOLD, MAT_METAL);

  // Two oak viewing benches along the 2F gallery
  g.box(sc(34), FLOOR2 + 1, sc(62), sc(50), FLOOR2 + sc(5), sc(66), P_OAK_MID);
  g.box(sc(88), FLOOR2 + 1, sc(62), sc(104), FLOOR2 + sc(5), sc(66), P_OAK_MID);

  // Nighttime Cast-Iron Arch-Pier Wall Sconces
  for (const sx of [ARCH_X0 - 5, ARCH_X1 + 5]) {
    g.box(sx, sc(20), PLAN_D, sx + 1, sc(21) + 1, PLAN_D + 5, P_IRON_DK, MAT_METAL);
    g.box(sx - 1, sc(22), PLAN_D + 3, sx + 2, sc(24), PLAN_D + 6, P_LAMP, MAT_LAMP);
    g.box(sx - 1, sc(25), PLAN_D + 3, sx + 2, sc(25) + 1, PLAN_D + 6, P_IRON_DK, MAT_METAL);
    g.box(sx, sc(20), PLAN_C - 5, sx + 1, sc(21) + 1, PLAN_C, P_IRON_DK, MAT_METAL);
    g.box(sx - 1, sc(22), PLAN_C - 6, sx + 2, sc(24), PLAN_C - 3, P_LAMP, MAT_LAMP);
    g.box(sx - 1, sc(25), PLAN_C - 6, sx + 2, sc(25) + 1, PLAN_C - 3, P_IRON_DK, MAT_METAL);
  }

  // 2F Skybridge Gallery Interior Wall Lanterns
  for (const gxRaw of [40, 76, 112]) {
    const gx = sc(gxRaw);
    g.box(gx, FLOOR2 + sc(20), PLAN_D - 5, gx + 1, FLOOR2 + sc(21) + 1, PLAN_D, P_IRON_DK, MAT_METAL);
    g.box(gx - 1, FLOOR2 + sc(17), PLAN_D - 6, gx + 2, FLOOR2 + sc(19), PLAN_D - 3, P_LAMP, MAT_LAMP);
  }

  // Banner Poles mounted solidly on South & North 2F gallery walls
  for (const bxRaw of [38, 76, 114]) {
    const bx = sc(bxRaw);
    g.box(bx, sc(62), PLAN_D + 2, bx + 1, sc(62) + 1, PLAN_D + sc(4), P_OAK_DK);
    g.box(bx - 5, sc(62), PLAN_D + sc(4), bx + 5, sc(62) + 1, PLAN_D + sc(4) + 1, P_BRONZE_GOLD, MAT_METAL);
  }
  for (const bxRaw of [52, 76, 100]) {
    const bx = sc(bxRaw);
    g.box(bx, sc(62), PLAN_C - sc(4), bx + 1, sc(62) + 1, PLAN_C - 2, P_OAK_DK);
    g.box(bx - 5, sc(62), PLAN_C - sc(4) - 1, bx + 5, sc(62) + 1, PLAN_C - sc(4), P_BRONZE_GOLD, MAT_METAL);
  }
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Central Street-Vault Windproof Lantern (`skybridge_vault_lantern`)
  const lz0 = PLAN_D - 3;
  g.box(MID_X, sc(31), lz0, MID_X + 1, sc(33), lz0 + 1, P_IRON_DK, MAT_LANTERN);
  g.box(MID_X - 2, sc(30), lz0 - 2, MID_X + 2, sc(30) + 1, lz0 + 2, P_IRON_MID, MAT_LANTERN);
  g.box(MID_X - 2, sc(27), lz0 - 2, MID_X + 2, sc(29), lz0 + 2, P_LAMP, MAT_LANTERN);
  g.box(MID_X - 2, sc(26), lz0 - 2, MID_X + 2, sc(26) + 1, lz0 + 2, P_IRON_DK, MAT_LANTERN);

  // 2. Named Movable Cupola Bronze Timekeeping Bell (`skybridge_cupola_bell`)
  g.box(MID_X, sc(95), MID_Z, MID_X + 1, sc(97), MID_Z + 1, P_IRON_DK, MAT_BELL);
  g.box(MID_X - 3, sc(92), MID_Z - 3, MID_X + 3, sc(94), MID_Z + 3, P_BRONZE_GOLD, MAT_BELL);
  g.box(MID_X - 4, sc(90), MID_Z - 4, MID_X + 4, sc(91), MID_Z + 4, P_BRONZE_PAT, MAT_BELL);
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

  bindNode(LANTERN_NODE, MAT_LANTERN);
  bindNode(BELL_NODE, MAT_BELL);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,10.875,7],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.5,"hz":2.8,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;
