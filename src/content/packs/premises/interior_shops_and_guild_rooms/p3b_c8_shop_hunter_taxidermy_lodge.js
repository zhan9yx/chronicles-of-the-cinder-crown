/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_hunter_taxidermy_lodge.js
 * Phase 3 (S2_PHASE3) Wave P3B34 Seat 1 (`neon01`) Dedicated Rework Module:
 * `c8_shop_hunter_taxidermy_lodge` (猎人标本工坊 / 猎人标本馆与狩猎战利品木屋 / Hunter Taxidermy Lodge)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the West-North bay
 *     with 34 continuous solid-riser pine-log steps (1.40m wide, >= 2.8m headroom) connecting the 1F
 *     taxidermy workshop, trophy hall & commission counter (`0.0m`) to the 2F rare specimen & pelt
 *     gallery loft and South timber balcony (`3.40m`); South main lodge portal (2.00m x 2.60m),
 *     North pelt-drying yard doorway (1.60m x 2.50m), and 2F balcony doorway (1.60m x 2.30m)
 *     hollowed via `g.clearBox` with zero glass in passage.
 *  2. Woodland Hunter Lodge Heritage & Nighttime Glow: Preserves mossy rough-fieldstone wainscot,
 *     interlocked heavy-log walls with notched corner log tails, monumental bone-ivory stag antler
 *     crests on porch & gable, East battered fieldstone fireplace with true continuous hollow smoke
 *     flue, cedar-shake gable roof, outdoor stretched-pelt drying racks & hound kennel, firewood
 *     lean-to, 6 pelt/banner cloth parts (`clothParts`), 10 warm-amber shuttered windows (`glassPanes`),
 *     and nighttime hearth embers & porch/loft iron lanterns.
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Forged-iron bow-and-antler
 *     signboard (`lodge_bow_arrow_signboard`, `swing`) and South porch iron lantern
 *     (`lodge_porch_iron_lantern`, `swing`) resolvable via `handle.object3D.getObjectByName(node)`
 *     with real geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_hunter_taxidermy_lodge';

const OLD_VS = 0.10;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const W = 144;
const H = 112;
const D = 114;
const FINE_W = Math.round(W * SCALE); // 230
const FINE_H = Math.round(H * SCALE); // 179
const FINE_D = Math.round(D * SCALE); // 182

const MID_X = 72;
const MID_Z = 54;

const PLAN_A = 20;
const PLAN_B = 122;
const PLAN_C = 20;
const PLAN_D = 88;

const DOOR_X0 = 62;
const DOOR_X1 = 82;

const GRADE = 0;
const FLOOR2 = 34;    // 3.40m 2F trophy & pelt gallery loft deck
const EAVES = 64;     // 6.40m heavy-log eaves plate
const RIDGE = 92;     // 9.20m cedar-shake gable roof ridge
const CHIM_TOP = 106; // 10.60m East battered fieldstone chimney crown

// Continuous interior log staircase in West-North bay: x = 26..40, ascending South (z=68, y=1) -> North (z=35, y=34)
const ST_X0 = 26;
const ST_X1 = 40;

const NOMINAL_CX = 72.0;
const NOMINAL_CZ = 57.0;

function toM(cells) {
  return +(cells * OLD_VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * OLD_VS).toFixed(4);
}
function ly(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * OLD_VS).toFixed(4);
}

const SIGN_NODE = 'lodge_bow_arrow_signboard';
const LANTERN_NODE = 'lodge_porch_iron_lantern';

const MAT_SIGN = 'kinetic_bow_arrow_signboard';
const MAT_LANTERN = 'kinetic_porch_iron_lantern';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  foundDark: 0x383633,
  foundMid: 0x4c4a46,
  stoneQuoin: 0x736f68,
  stoneLight: 0x999389,
  mossStone: 0x496142,
  logLight: 0xa68565,
  logMid: 0x8a6c4f,
  timberDark: 0x4d3421,
  floorOakA: 0x8f7153,
  floorOakB: 0x70573e,
  shutterGreen: 0x3e523c,
  bannerGreen: 0x48613f,
  antlerBone: 0xded6c3,
  peltTan: 0xb87642,
  peltCream: 0xdfd4bd,
  roofDark: 0x4a4037,
  roofMid: 0x5e5146,
  roofRidge: 0x786552,
  ironDark: 0x2b2926,
  ironSteel: 0x7f8791,
  brassGold: 0xc29342,
  lanternGlow: 0xffba4a,
  hearthFlame: 0xff6e20,
  emberCore: 0xffc052,
});

const PAINT_MAP = new Map([
  [PAL.foundDark, paint('ashlar', PAL.foundDark)],
  [PAL.foundMid, paint('ashlar', PAL.foundMid)],
  [PAL.stoneQuoin, paint('ashlar', PAL.stoneQuoin)],
  [PAL.stoneLight, paint('ashlar', PAL.stoneLight)],
  [PAL.mossStone, paint('ashlar', PAL.mossStone)],
  [PAL.logLight, paint('timber', PAL.logLight)],
  [PAL.logMid, paint('timber', PAL.logMid)],
  [PAL.timberDark, paint('timber', PAL.timberDark)],
  [PAL.floorOakA, paint('timber', PAL.floorOakA)],
  [PAL.floorOakB, paint('timber', PAL.floorOakB)],
  [PAL.shutterGreen, paint('timber', PAL.shutterGreen)],
  [PAL.antlerBone, paint('plaster', PAL.antlerBone)],
  [PAL.peltTan, paint('fur', PAL.peltTan)],
  [PAL.peltCream, paint('fur', PAL.peltCream)],
  [PAL.roofDark, paint('thatch', PAL.roofDark)],
  [PAL.roofMid, paint('thatch', PAL.roofMid)],
  [PAL.roofRidge, paint('timber', PAL.roofRidge)],
  [PAL.ironDark, paint('metal', PAL.ironDark)],
  [PAL.ironSteel, paint('metal', PAL.ironSteel)],
  [PAL.brassGold, paint('metal', PAL.brassGold)],
]);

function resolvePaint(color) {
  if (typeof color === 'number' && PAINT_MAP.has(color)) return PAINT_MAP.get(color);
  return color;
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, resolvePaint(color), key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
  };
}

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
  name: '猎人标本工坊',
  nameEn: 'Hunter Taxidermy Lodge',
  districtId: 'interior_shops_and_guild_rooms',
  paletteKey: 'northern_woodland_log_fieldstone',
  premisesCategory: 'hunter_taxidermy_lodge',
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
  doorW: toM(DOOR_X1 - DOOR_X0),
  doorH: toM(26),
  doorClearWidthM: toM(DOOR_X1 - DOOR_X0),
  doorClearHeightM: toM(26),
  tags: Object.freeze(['premises', 'shop', 'taxidermy', 'hunter_lodge', 'leasable']),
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
      id: 'lodge_south_porch_door',
      side: 'south',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(DOOR_X1 - DOOR_X0),
      clearHeightM: toM(26),
    }),
    Object.freeze({
      id: 'lodge_north_pelt_yard_door',
      side: 'north',
      x: lx(MID_X),
      y: 0,
      z: lz(PLAN_C),
      clearWidthM: toM(16),
      clearHeightM: toM(25),
    }),
    Object.freeze({
      id: 'lodge_2f_balcony_door',
      side: 'south',
      x: lx(MID_X),
      y: ly(FLOOR2),
      z: lz(PLAN_D),
      clearWidthM: toM(16),
      clearHeightM: toM(23),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lodge_trophy_loft_log_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(33), y: 0, z: lz(68) }),
      end: Object.freeze({ x: lx(33), y: ly(FLOOR2), z: lz(35) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_taxidermy_and_hearth_hall',
      name: '一层战利品陈列与标本工坊厅',
      floor: 0,
      floorY: 0,
      ceilingY: ly(32),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(23), y: 0, z: lz(23) }),
        max: Object.freeze({ x: lx(118), y: ly(32), z: lz(85) }),
      }),
    }),
    Object.freeze({
      id: 'upper_trophy_and_pelt_gallery',
      name: '二层珍稀标本与毛皮储藏阁楼',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(22), y: ly(FLOOR2), z: lz(22) }),
        max: Object.freeze({ x: lx(120), y: ly(EAVES), z: lz(86) }),
      }),
    }),
    Object.freeze({
      id: 'south_covered_hunter_veranda',
      name: '南侧挑檐门廊与晾皮架',
      floor: 0,
      floorY: 0,
      ceilingY: ly(32),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(20), y: 0, z: lz(88) }),
        max: Object.freeze({ x: lx(122), y: ly(32), z: lz(102) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.1,
    amplitude: 0.16,
    pivot: Object.freeze([lx(54), ly(29), lz(98)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([lx(90), ly(29), lz(98)]),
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
    kind: 'hunter_pelt_trophy_vault',
    slots: 28,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_lodge_south_door',
      [lx(MID_X), 0, lz(PLAN_D + 12)],
      [lx(MID_X), 0, lz(PLAN_D)],
      [lx(MID_X), 0, lz(PLAN_D + 16)]
    ),
    makeSocket(
      'sock_trophy_commission_desk',
      [lx(86), 0, lz(72)],
      [lx(94), 0, lz(72)],
      [lx(82), 0, lz(72)]
    ),
    makeSocket(
      'sock_taxidermy_bench',
      [lx(72), 0, lz(58)],
      [lx(72), 0, lz(50)],
      [lx(72), 0, lz(62)]
    ),
    makeSocket(
      'sock_pelt_trophy_vault',
      [lx(90), ly(FLOOR2), lz(40)],
      [lx(98), ly(FLOOR2), lz(34)],
      [lx(86), ly(FLOOR2), lz(44)]
    ),
    makeSocket(
      'sock_bow_arrow_signboard',
      [lx(54), 0, lz(102)],
      [lx(54), ly(25), lz(98)],
      [lx(54), 0, lz(106)],
      SIGN_NODE
    ),
    makeSocket(
      'sock_porch_iron_lantern',
      [lx(90), 0, lz(102)],
      [lx(90), ly(25), lz(98)],
      [lx(90), 0, lz(106)],
      LANTERN_NODE
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_lodge_main_south',
      kind: 'door',
      socket: 'sock_lodge_south_door',
      at: Object.freeze([lx(MID_X), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_trophy_commission_desk',
      kind: 'counter',
      socket: 'sock_trophy_commission_desk',
      at: Object.freeze([lx(94), 0, lz(72)]),
    }),
    Object.freeze({
      id: 'station_taxidermy_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_taxidermy_bench',
      at: Object.freeze([lx(72), 0, lz(50)]),
    }),
    Object.freeze({
      id: 'storage_pelt_trophy_vault',
      kind: 'storage',
      socket: 'sock_pelt_trophy_vault',
      at: Object.freeze([lx(98), ly(FLOOR2), lz(34)]),
      slots: 28,
      accepts: Object.freeze(['material', 'trophy', 'pelt']),
    }),
    Object.freeze({
      id: 'control_bow_arrow_signboard',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_bow_arrow_signboard',
      at: Object.freeze([lx(54), ly(25), lz(98)]),
    }),
    Object.freeze({
      id: 'control_porch_iron_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_porch_iron_lantern',
      at: Object.freeze([lx(90), ly(25), lz(98)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 1F South lodge windows flanking main antler portal
  Object.freeze({ position: Object.freeze([lx(40), ly(17), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffba4a }),
  Object.freeze({ position: Object.freeze([lx(104), ly(17), lz(PLAN_D)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffba4a }),
  // 1F North workshop windows
  Object.freeze({ position: Object.freeze([lx(42), ly(17), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffb242 }),
  Object.freeze({ position: Object.freeze([lx(100), ly(17), lz(PLAN_C)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffb242 }),
  // 2F South flanking balcony windows
  Object.freeze({ position: Object.freeze([lx(36), ly(FLOOR2 + 15), lz(PLAN_D + 1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc460 }),
  Object.freeze({ position: Object.freeze([lx(108), ly(FLOOR2 + 15), lz(PLAN_D + 1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc460 }),
  // 2F North trophy gallery windows
  Object.freeze({ position: Object.freeze([lx(44), ly(FLOOR2 + 15), lz(PLAN_C - 1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffba4a }),
  Object.freeze({ position: Object.freeze([lx(100), ly(FLOOR2 + 15), lz(PLAN_C - 1)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, Math.PI, 0]), tint: 0xffba4a }),
  // 2F West & East gable-side loft windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A - 1), ly(FLOOR2 + 15), lz(72)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), tint: 0xffbe54 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_B + 1), ly(FLOOR2 + 15), lz(72)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xffbe54 }),
]);

const CLOTH_PARTS = Object.freeze([
  // South West porch stretched pelts on drying frame
  Object.freeze({ position: Object.freeze([lx(30), ly(13), lz(95)]), size: Object.freeze([1.1, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: PAL.peltTan, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(40), ly(13), lz(95)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: PAL.peltCream, pin: 'top' }),
  // North rear yard drying pelt
  Object.freeze({ position: Object.freeze([lx(48), ly(13), lz(15)]), size: Object.freeze([1.2, 1.3]), rotation: Object.freeze([0, Math.PI, 0]), tint: PAL.peltTan, pin: 'top' }),
  // South 2F hunter guild woodland banners flanking balcony
  Object.freeze({ position: Object.freeze([lx(52), ly(54), lz(PLAN_D + 3)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGreen, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(92), ly(54), lz(PLAN_D + 3)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGreen, pin: 'top' }),
  // 2F Interior hung trophy hide tapestry on North wall
  Object.freeze({ position: Object.freeze([lx(72), ly(52), lz(PLAN_C + 3)]), size: Object.freeze([1.4, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.peltTan, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildFoundationAndYard(g) {
  // Continuous ground-level rough-fieldstone foundation & porch deck (y = 0)
  g.box(12, 0, 12, 132, 0, 104, paint('ashlar', PAL.foundMid));
  for (let x = 12; x <= 132; x += 6) {
    for (let z = 88; z <= 104; z += 6) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.25 ? PAL.mossStone : n < 0.65 ? PAL.foundMid : PAL.stoneQuoin;
      g.box(x, 0, z, Math.min(132, x + 5), 0, Math.min(104, z + 5), col);
    }
  }
  // Interior 1F hewn-oak lodge plank floor
  g.box(PLAN_A + 2, 0, PLAN_C + 2, PLAN_B - 2, 0, PLAN_D - 2, PAL.floorOakA);
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 8) {
    g.box(x, 0, PLAN_C + 2, x, 0, PLAN_D - 2, PAL.floorOakB);
  }
}

function buildLogWallsPorchAndOutbuildings(g) {
  // 1F Mossy Fieldstone Wainscot Base (y = 1..11)
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 11, PLAN_C + 2, PAL.foundMid);
  g.box(PLAN_A, 1, PLAN_D - 2, PLAN_B, 11, PLAN_D, PAL.foundMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + 2, 11, PLAN_D, PAL.foundMid);
  g.box(PLAN_B - 2, 1, PLAN_C, PLAN_B, 11, PLAN_D, PAL.foundMid);
  // Moss & fieldstone cap trim at y = 11
  g.box(PLAN_A - 1, 11, PLAN_C - 1, PLAN_B + 1, 11, PLAN_C + 2, PAL.stoneQuoin);
  g.box(PLAN_A - 1, 11, PLAN_D - 2, PLAN_B + 1, 11, PLAN_D + 1, PAL.stoneQuoin);
  g.box(PLAN_A - 1, 11, PLAN_C - 1, PLAN_A + 2, 11, PLAN_D + 1, PAL.stoneQuoin);
  g.box(PLAN_B - 2, 11, PLAN_C - 1, PLAN_B + 1, 11, PLAN_D + 1, PAL.stoneQuoin);
  // Mossy stone patches along plinth base
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, 1, PLAN_D, Math.min(PLAN_B, x + 4), 4, PLAN_D, PAL.mossStone);
    g.box(x, 1, PLAN_C, Math.min(PLAN_B, x + 4), 4, PLAN_C, PAL.mossStone);
  }

  // 1F Horizontal Interlocked Heavy-Log Walls (y = 12..32)
  for (let y = 12; y <= 32; y++) {
    const logCol = (y % 3 === 0) ? PAL.timberDark : (y % 2 === 0 ? PAL.logMid : PAL.logLight);
    g.box(PLAN_A, y, PLAN_C, PLAN_B, y, PLAN_C + 2, logCol);
    g.box(PLAN_A, y, PLAN_D - 2, PLAN_B, y, PLAN_D, logCol);
    g.box(PLAN_A, y, PLAN_C, PLAN_A + 2, y, PLAN_D, logCol);
    g.box(PLAN_B - 2, y, PLAN_C, PLAN_B, y, PLAN_D, logCol);
    // Alternating notched corner log tails projecting beyond corners
    if (y % 4 === 0) {
      g.box(PLAN_A - 2, y, PLAN_C, PLAN_B + 2, y + 1, PLAN_C + 1, PAL.timberDark);
      g.box(PLAN_A - 2, y, PLAN_D - 1, PLAN_B + 2, y + 1, PLAN_D, PAL.timberDark);
    } else if (y % 4 === 2) {
      g.box(PLAN_A, y, PLAN_C - 2, PLAN_A + 1, y + 1, PLAN_D + 2, PAL.timberDark);
      g.box(PLAN_B - 1, y, PLAN_C - 2, PLAN_B, y + 1, PLAN_D + 2, PAL.timberDark);
    }
  }

  // South Covered Timber Veranda Porch Columns & Beams (x = 22..120, z = 88..100)
  for (const px of [22, 46, 62, 82, 98, 120]) {
    g.box(px - 1, 1, 98, px + 1, 5, 100, PAL.stoneQuoin);
    g.box(px, 6, 98, px + 1, 32, 99, PAL.timberDark);
    g.box(px, 30, PLAN_D, px + 1, 32, 99, PAL.timberDark);
  }
  g.box(21, 30, 98, 121, 32, 100, PAL.timberDark);
  // Sloped porch eaves roof on West & East flanking sections (center x=44..100 is 2F balcony!)
  g.box(21, 32, PLAN_D, 45, 34, 94, PAL.roofMid);
  g.box(21, 31, 95, 45, 33, 100, PAL.roofDark);
  g.box(99, 32, PLAN_D, 121, 34, 94, PAL.roofMid);
  g.box(99, 31, 95, 121, 33, 100, PAL.roofDark);

  // Monumental Bone-Ivory Stag Antler Crest above South Main Lodge Portal (y = 28..35, z = PLAN_D + 1)
  g.box(MID_X - 2, 28, PLAN_D + 1, MID_X + 2, 31, PLAN_D + 2, PAL.antlerBone);
  for (const dir of [-1, 1]) {
    g.box(MID_X + dir * 3, 29, PLAN_D + 1, MID_X + dir * 6, 30, PLAN_D + 2, PAL.antlerBone);
    g.box(MID_X + dir * 6, 30, PLAN_D + 1, MID_X + dir * 10, 32, PLAN_D + 2, PAL.antlerBone);
    g.box(MID_X + dir * 9, 32, PLAN_D + 1, MID_X + dir * 12, 35, PLAN_D + 2, PAL.antlerBone);
    g.box(MID_X + dir * 5, 31, PLAN_D + 1, MID_X + dir * 6, 34, PLAN_D + 2, PAL.antlerBone);
  }

  // Outdoor Stretched-Pelt Drying Frames (South-West Porch & North Rear Yard)
  // South-West porch frame (x = 24..45, z = 95, y = 1..20)
  g.box(24, 1, 95, 25, 20, 96, PAL.timberDark);
  g.box(44, 1, 95, 45, 20, 96, PAL.timberDark);
  g.box(24, 19, 95, 45, 20, 96, PAL.logMid);
  // North rear yard drying frame (x = 42..55, z = 15, y = 1..20)
  g.box(42, 1, 15, 43, 20, 16, PAL.timberDark);
  g.box(54, 1, 15, 55, 20, 16, PAL.timberDark);
  g.box(42, 19, 15, 55, 20, 16, PAL.logMid);

  // Hunting Hound Timber Kennel on South-East Porch (x = 104..116, z = 91..99, y = 1..12)
  g.box(104, 1, 91, 116, 8, 99, PAL.logMid);
  g.clearBox(107, 1, 93, 113, 6, 99);
  for (let dy = 0; dy <= 4; dy++) {
    g.box(103 + dy, 9 + dy, 90, 117 - dy, 9 + dy, 100, dy % 2 === 0 ? PAL.roofMid : PAL.roofDark);
  }

  // West Firewood Lean-To Shed (x = 13..20, z = 42..68, y = 1..18)
  g.box(13, 1, 42, 14, 16, 43, PAL.timberDark);
  g.box(13, 1, 67, 14, 16, 68, PAL.timberDark);
  g.box(13, 16, 42, PLAN_A, 18, 68, PAL.roofDark);
  g.box(15, 1, 45, 19, 10, 65, paint('timber', PAL.logLight)); // stacked split firewood logs

  // Carve 1F South & North Shuttered Window Openings
  for (const wx of [40, 104]) {
    g.clearBox(wx - 7, 12, PLAN_D - 2, wx + 7, 22, PLAN_D);
    g.box(wx - 8, 11, PLAN_D - 2, wx + 8, 11, PLAN_D + 1, PAL.logLight);
    g.box(wx - 8, 23, PLAN_D - 2, wx + 8, 23, PLAN_D + 1, PAL.timberDark);
    g.box(wx - 10, 12, PLAN_D + 1, wx - 8, 22, PLAN_D + 1, PAL.shutterGreen);
    g.box(wx + 8, 12, PLAN_D + 1, wx + 10, 22, PLAN_D + 1, PAL.shutterGreen);
  }
  for (const wx of [42, 100]) {
    g.clearBox(wx - 6, 12, PLAN_C, wx + 6, 22, PLAN_C + 2);
    g.box(wx - 7, 11, PLAN_C - 1, wx + 7, 11, PLAN_C + 2, PAL.logLight);
    g.box(wx - 7, 23, PLAN_C - 1, wx + 7, 23, PLAN_C + 2, PAL.timberDark);
  }
}

function buildSecondFloorRoofAndChimney(g) {
  // Continuous 2F Trophy Gallery Loft Deck Slab (y = 33..34, x = 19..123, z = 19..89)
  g.box(PLAN_A - 1, FLOOR2 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR2 - 1, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, FLOOR2, PLAN_C - 1, PLAN_B + 1, FLOOR2, PLAN_D + 1, PAL.floorOakA);
  for (let x = PLAN_A; x <= PLAN_B; x += 8) {
    g.box(x, FLOOR2, PLAN_C - 1, x, FLOOR2, PLAN_D + 1, PAL.floorOakB);
  }

  // 2F South Cantilevered Timber Balcony Deck & Log Balustrade (x = 44..100, z = 89..100)
  g.box(44, FLOOR2 - 1, PLAN_D + 1, 100, FLOOR2 - 1, 100, PAL.timberDark);
  g.box(44, FLOOR2, PLAN_D + 1, 100, FLOOR2, 100, PAL.floorOakA);
  for (const bx of [44, 58, 72, 86, 99]) {
    g.box(bx, FLOOR2 + 1, 99, bx + 1, FLOOR2 + 9, 100, PAL.timberDark);
  }
  g.box(44, FLOOR2 + 8, 99, 100, FLOOR2 + 9, 100, PAL.logLight);
  g.box(44, FLOOR2 + 4, 99, 100, FLOOR2 + 5, 100, PAL.logMid);
  g.box(44, FLOOR2 + 8, PLAN_D + 1, 45, FLOOR2 + 9, 100, PAL.logLight);
  g.box(99, FLOOR2 + 8, PLAN_D + 1, 100, FLOOR2 + 9, 100, PAL.logLight);

  // 2F Heavy-Log Walls (y = 35..63)
  for (let y = FLOOR2 + 1; y <= EAVES - 1; y++) {
    const logCol = (y % 3 === 0) ? PAL.timberDark : (y % 2 === 0 ? PAL.logMid : PAL.logLight);
    g.box(PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_C + 1, logCol);
    g.box(PLAN_A - 1, y, PLAN_D - 1, PLAN_B + 1, y, PLAN_D + 1, logCol);
    g.box(PLAN_A - 1, y, PLAN_C - 1, PLAN_A + 1, y, PLAN_D + 1, logCol);
    g.box(PLAN_B - 1, y, PLAN_C - 1, PLAN_B + 1, y, PLAN_D + 1, logCol);
  }

  // Carve 2F Window Openings matching GLASS_PANES
  for (const wx of [36, 108]) {
    g.clearBox(wx - 6, FLOOR2 + 9, PLAN_D - 1, wx + 6, FLOOR2 + 21, PLAN_D + 1);
    g.box(wx - 7, FLOOR2 + 8, PLAN_D - 1, wx + 7, FLOOR2 + 8, PLAN_D + 2, PAL.logLight);
    g.box(wx - 7, FLOOR2 + 22, PLAN_D - 1, wx + 7, FLOOR2 + 22, PLAN_D + 2, PAL.timberDark);
  }
  for (const wx of [44, 100]) {
    g.clearBox(wx - 6, FLOOR2 + 9, PLAN_C - 1, wx + 6, FLOOR2 + 21, PLAN_C + 1);
    g.box(wx - 7, FLOOR2 + 8, PLAN_C - 2, wx + 7, FLOOR2 + 8, PLAN_C + 1, PAL.logLight);
    g.box(wx - 7, FLOOR2 + 22, PLAN_C - 2, wx + 7, FLOOR2 + 22, PLAN_C + 1, PAL.timberDark);
  }
  g.clearBox(PLAN_A - 1, FLOOR2 + 9, 66, PLAN_A + 1, FLOOR2 + 21, 78);
  g.box(PLAN_A - 2, FLOOR2 + 8, 65, PLAN_A + 1, FLOOR2 + 8, 79, PAL.logLight);
  g.clearBox(PLAN_B - 1, FLOOR2 + 9, 66, PLAN_B + 1, FLOOR2 + 21, 78);
  g.box(PLAN_B - 1, FLOOR2 + 8, 65, PLAN_B + 2, FLOOR2 + 8, 79, PAL.logLight);

  // Steep Cedar-Shake Gable Roof (y = EAVES..RIDGE, ridge running East-West with deep eaves)
  const roofHalfZ = 39;
  const roofH = RIDGE - EAVES; // 28
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (MID_Z - roofHalfZ) + inset;
    const z1 = (MID_Z + roofHalfZ) - inset;
    const x0 = PLAN_A - 5;
    const x1 = PLAN_B + 5;
    const shakeCol = ((dy >> 1) % 2 === 0) ? PAL.roofMid : PAL.roofDark;

    g.box(PLAN_A - 1, y, z0, PLAN_B + 1, yTop, z1, shakeCol);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 4), shakeCol);
    g.box(x0, y, Math.max(z0, z1 - 4), x1, yTop, z1, shakeCol);

    if (z0 + 4 <= z1 - 4) {
      g.box(PLAN_A - 1, y, z0 + 4, PLAN_A, yTop, z1 - 4, PAL.logMid);
      g.box(PLAN_B, y, z0 + 4, PLAN_B + 1, yTop, z1 - 4, PAL.logMid);
    }
  }
  g.box(PLAN_A - 6, RIDGE, MID_Z - 1, PLAN_B + 6, RIDGE + 2, MID_Z + 1, PAL.roofRidge);

  // South Central Gable Dormer with Upper Bone-Ivory Antler Trophy Crest
  for (let dy = 0; dy <= 14; dy++) {
    const hw = Math.max(2, 12 - Math.floor((dy * 10) / 14));
    g.box(MID_X - hw, EAVES + dy, PLAN_D - 8, MID_X + hw, EAVES + dy, PLAN_D + 2, dy % 2 === 0 ? PAL.roofMid : PAL.roofDark);
    if (hw > 3) {
      g.box(MID_X - hw + 2, EAVES + dy, PLAN_D, MID_X + hw - 2, EAVES + dy, PLAN_D + 1, PAL.logLight);
    }
  }
  g.box(MID_X - 1, EAVES + 5, PLAN_D + 2, MID_X + 1, EAVES + 8, PLAN_D + 3, PAL.antlerBone);
  for (const dir of [-1, 1]) {
    g.box(MID_X + dir * 2, EAVES + 6, PLAN_D + 2, MID_X + dir * 7, EAVES + 9, PLAN_D + 3, PAL.antlerBone);
  }

  // Great East Battered Fieldstone Fireplace & Continuous Hollow Chimney Flue (x = 118..128, z = 48..60)
  g.box(118, 1, 48, 128, 36, 60, paint('ashlar', PAL.foundMid));
  g.box(119, 37, 49, 127, CHIM_TOP, 59, PAL.stoneQuoin);
  g.box(118, CHIM_TOP - 2, 48, 128, CHIM_TOP, 60, PAL.stoneLight);
  // Carve West-facing lodge hearth firebox & continuous hollow flue up to crown
  g.clearBox(117, 2, 51, 124, 13, 57);
  g.clearBox(121, 10, 52, 125, CHIM_TOP, 56);
  // Hearth ember bed & warm glowing logs
  g.box(119, 1, 51, 125, 2, 57, PAL.foundDark);
  g.box(120, 2, 52, 124, 3, 56, PAL.hearthFlame, MAT_LAMP);
  g.box(121, 4, 53, 123, 5, 55, PAL.emberCore, MAT_LAMP);
  // Mounted trophy plaque & antlers over the interior fireplace mantel (x = 117, y = 18..25)
  g.box(117, 17, 52, 118, 22, 56, PAL.timberDark);
  g.box(116, 19, 53, 117, 21, 55, PAL.antlerBone);
  g.box(116, 21, 50, 117, 24, 52, PAL.antlerBone);
  g.box(116, 21, 56, 117, 24, 58, PAL.antlerBone);
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Main Lodge Portal (2.00m wide x 2.60m tall)
  g.clearBox(DOOR_X0, 1, PLAN_D - 4, DOOR_X1, 26, PLAN_D + 6);
  g.box(DOOR_X0 - 1, 27, PLAN_D - 2, DOOR_X1 + 1, 28, PLAN_D + 1, PAL.timberDark);
  // Swung-open heavy plank lodge doors flanking outside portal
  g.box(DOOR_X0 - 3, 1, PLAN_D + 1, DOOR_X0 - 1, 24, PLAN_D + 2, PAL.timberDark);
  g.box(DOOR_X1 + 1, 1, PLAN_D + 1, DOOR_X1 + 3, 24, PLAN_D + 2, PAL.timberDark);

  // 2. North Rear Pelt-Drying Yard Doorway (1.60m wide x 2.50m tall)
  g.clearBox(MID_X - 8, 1, PLAN_C - 4, MID_X + 8, 25, PLAN_C + 4);
  g.box(MID_X - 9, 26, PLAN_C - 1, MID_X + 9, 27, PLAN_C + 3, PAL.timberDark);

  // 3. 2F South Timber Balcony Doorway (1.60m wide x 2.30m tall)
  g.clearBox(MID_X - 8, FLOOR2 + 1, PLAN_D - 2, MID_X + 8, FLOOR2 + 24, PLAN_D + 4);
  g.box(MID_X - 9, FLOOR2 + 25, PLAN_D - 1, MID_X + 9, FLOOR2 + 26, PLAN_D + 2, PAL.timberDark);

  // 4. Full-height Stairwell Cutout in West-North Bay BEFORE placing steps (exact width so rails sit on slab!)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 68);

  // 5. Continuous 34-step solid-riser pine-log staircase: South (z=68, y=1) -> North (z=35, y=34)
  for (let i = 0; i < 34; i++) {
    const sy = 1 + i;
    const sz = 68 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.timberDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.floorOakA);
    g.set(ST_X0, sy, sz, PAL.logMid);
    g.set(ST_X1, sy, sz, PAL.logMid);
  }
  // Ensure 2F North landing (z = 23..34) is flush & solid
  g.box(ST_X0 - 1, FLOOR2 - 1, 23, ST_X1 + 2, FLOOR2 - 1, 34, PAL.timberDark);
  g.box(ST_X0 - 1, FLOOR2, 23, ST_X1 + 2, FLOOR2, 34, PAL.floorOakA);

  // 6. 2F Stairwell safety guardrails seated cleanly on uncut FLOOR2 slab (x = ST_X1 + 1, z = 69)
  g.box(ST_X1 + 1, FLOOR2 + 1, 35, ST_X1 + 1, FLOOR2 + 9, 36, PAL.timberDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, 52, ST_X1 + 1, FLOOR2 + 9, 53, PAL.timberDark);
  g.box(ST_X1 + 1, FLOOR2 + 1, 68, ST_X1 + 1, FLOOR2 + 9, 69, PAL.timberDark);
  g.box(ST_X1 + 1, FLOOR2 + 8, 35, ST_X1 + 1, FLOOR2 + 9, 69, PAL.logLight);
  g.box(ST_X1 + 1, FLOOR2 + 4, 35, ST_X1 + 1, FLOOR2 + 5, 69, PAL.logMid);
  g.box(ST_X0, FLOOR2 + 8, 69, ST_X1 + 1, FLOOR2 + 9, 69, PAL.logLight);
  g.box(ST_X0, FLOOR2 + 1, 68, ST_X0, FLOOR2 + 9, 69, PAL.timberDark);
}

function buildInteriorFurnishingsAndLighting(g) {
  // --- 1F Taxidermy Prep Workbench, Commission Counter & Weapon Rack ---
  // Central Taxidermy Workbench (x = 64..80, z = 46..54, y = 1..10)
  g.box(64, 1, 46, 80, 9, 54, paint('timber', PAL.timberDark));
  g.box(63, 10, 45, 81, 10, 55, paint('timber', PAL.floorOakA));
  // Taxidermy tools, antler specimen & warm brass bench lamp
  g.box(67, 11, 48, 72, 13, 52, PAL.antlerBone);
  g.box(76, 11, 49, 78, 12, 51, PAL.brassGold, MAT_METAL);
  g.box(76, 13, 49, 78, 15, 51, PAL.lanternGlow, MAT_LAMP);

  // Reception & Commission Counter (East-South bay, x = 92..98, z = 64..80)
  g.box(92, 1, 64, 98, 9, 80, paint('timber', PAL.timberDark));
  g.box(91, 10, 63, 99, 10, 81, paint('timber', PAL.logLight));
  g.box(93, 11, 70, 96, 11, 75, PAL.peltCream); // commission ledger

  // North Wall Bow & Hunting Spear Rack (x = 84..104, z = 23..26)
  g.box(84, 1, 23, 104, 16, 25, paint('timber', PAL.timberDark));
  for (const sx of [88, 94, 100]) {
    g.box(sx, 2, 25, sx, 18, 25, PAL.logLight);
    g.box(sx, 19, 25, sx, 21, 25, PAL.ironSteel, MAT_METAL);
  }

  // Tanning Alum Barrels (NW interior corner, x = 44..56, z = 24..30)
  for (const bx of [45, 52]) {
    g.box(bx, 1, 24, bx + 5, 7, 29, PAL.logMid);
    g.box(bx, 3, 24, bx + 5, 3, 29, PAL.ironDark, MAT_METAL);
    g.box(bx, 6, 24, bx + 5, 6, 29, PAL.ironDark, MAT_METAL);
  }

  // --- 2F Rare Specimen Display Cabinets & Pelt Vault Chest ---
  // Iron-bound Pelt & Trophy Vault Chest (x = 94..104, z = 30..38)
  g.box(94, FLOOR2 + 1, 30, 104, FLOOR2 + 7, 38, PAL.timberDark);
  g.box(94, FLOOR2 + 8, 30, 104, FLOOR2 + 8, 38, PAL.logMid);
  g.box(94, FLOOR2 + 4, 30, 104, FLOOR2 + 4, 38, PAL.ironDark, MAT_METAL);
  g.box(98, FLOOR2 + 5, 38, 100, FLOOR2 + 7, 38, PAL.brassGold, MAT_METAL);

  // Two Trophy Specimen Display Plinths along 2F North & East gallery
  for (const dx of [54, 72]) {
    g.box(dx, FLOOR2 + 1, 28, dx + 10, FLOOR2 + 9, 34, PAL.timberDark);
    g.box(dx + 2, FLOOR2 + 10, 30, dx + 8, FLOOR2 + 14, 32, PAL.antlerBone);
  }

  // --- Nighttime Interior & Exterior Wall Lanterns (all solidly bridged!) ---
  // 2F Loft interior wall lanterns (bridged solidly to West & East walls)
  g.box(PLAN_A, FLOOR2 + 19, 52, PLAN_A + 3, FLOOR2 + 20, 52, PAL.ironDark, MAT_METAL);
  g.box(PLAN_A + 2, FLOOR2 + 16, 51, PLAN_A + 4, FLOOR2 + 18, 53, PAL.lanternGlow, MAT_LAMP);
  g.box(PLAN_B - 3, FLOOR2 + 19, 52, PLAN_B, FLOOR2 + 20, 52, PAL.ironDark, MAT_METAL);
  g.box(PLAN_B - 4, FLOOR2 + 16, 51, PLAN_B - 2, FLOOR2 + 18, 53, PAL.lanternGlow, MAT_LAMP);

  // 2F South Balcony wall sconce (bridged to South 2F wall)
  g.box(MID_X - 10, FLOOR2 + 16, PLAN_D, MID_X - 10, FLOOR2 + 17, PLAN_D + 3, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 11, FLOOR2 + 18, PLAN_D + 2, MID_X - 9, FLOOR2 + 20, PLAN_D + 4, PAL.lanternGlow, MAT_LAMP);

  // Timber Banner Poles mounted solidly on South 2F wall for clothParts banners
  for (const bx of [52, 92]) {
    g.box(bx, 61, PLAN_D, bx, 61, PLAN_D + 3, PAL.timberDark);
    g.box(bx - 3, 61, PLAN_D + 3, bx + 3, 61, PLAN_D + 3, PAL.ironDark, MAT_METAL);
  }

  // Iron Hanger Brackets under South Porch Beam (y = 29..30, z = 98) for the 2 movable submeshes
  g.box(54, 29, 98, 54, 31, 98, PAL.ironDark, MAT_METAL);
  g.box(90, 29, 98, 90, 31, 98, PAL.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Bow-and-Antler Signboard (`lodge_bow_arrow_signboard`)
  // Touches the iron bracket at (54, 29, 98) -> zero detached cells!
  g.box(54, 27, 98, 54, 28, 98, PAL.ironDark, MAT_SIGN);
  g.box(51, 21, 98, 57, 27, 98, PAL.timberDark, MAT_SIGN);
  g.box(52, 22, 97, 56, 26, 99, PAL.antlerBone, MAT_SIGN);
  g.box(53, 23, 97, 55, 25, 99, PAL.brassGold, MAT_SIGN);

  // 2. Named Movable South Porch Iron Lantern (`lodge_porch_iron_lantern`)
  // Touches the iron bracket at (90, 29, 98) -> zero detached cells!
  g.box(90, 27, 98, 90, 28, 98, PAL.ironDark, MAT_LANTERN);
  g.box(89, 26, 97, 91, 26, 99, PAL.ironSteel, MAT_LANTERN);
  g.box(89, 23, 97, 91, 25, 99, PAL.lanternGlow, MAT_LANTERN);
  g.box(89, 22, 97, 91, 22, 99, PAL.ironDark, MAT_LANTERN);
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
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);

  buildFoundationAndYard(g);
  buildLogWallsPorchAndOutbuildings(g);
  buildSecondFloorRoofAndChimney(g);
  carvePortalsAndBuildStairs(g);
  buildInteriorFurnishingsAndLighting(g);
  buildMovableSubmeshes(g);

  // Native 6.25cm ArchitecturalRelief & Timber/Fieldstone Lodge Detailing
  const fA = Math.round(PLAN_A * SCALE); // 32
  const fB = Math.round((PLAN_B + 1) * SCALE) - 1; // 196
  const fC = Math.round(PLAN_C * SCALE); // 32
  const fD = Math.round((PLAN_D + 1) * SCALE) - 1; // 141
  const fMidX = Math.round(MID_X * SCALE); // 115
  const fMidZ = Math.round(MID_Z * SCALE); // 86
  const fEaves = Math.round(EAVES * SCALE); // 102
  const pQuoin = PAINT_MAP.get(PAL.stoneQuoin);
  const pStoneLt = PAINT_MAP.get(PAL.stoneLight);
  const pTimberDk = PAINT_MAP.get(PAL.timberDark);

  const southFrame = wallFrame(fg, 'front', fD);
  steppedPier(southFrame, { center: fA + 4, base: 1, spring: fEaves - 4, half: 3, stone: pQuoin, trim: pStoneLt });
  steppedPier(southFrame, { center: fB - 4, base: 1, spring: fEaves - 4, half: 3, stone: pQuoin, trim: pStoneLt });
  archRing(southFrame, { center: fMidX, spring: 44, radius: 14, thickness: 3, depth: 3, stone: pStoneLt, joint: pTimberDk });

  const northFrame = wallFrame(fg, 'rear', fC);
  steppedPier(northFrame, { center: fA + 4, base: 1, spring: fEaves - 4, half: 3, stone: pQuoin, trim: pStoneLt });
  steppedPier(northFrame, { center: fB - 4, base: 1, spring: fEaves - 4, half: 3, stone: pQuoin, trim: pStoneLt });
  archRing(northFrame, { center: fMidX, spring: 46, radius: 10, thickness: 2, depth: 2, stone: pStoneLt, joint: pTimberDk });

  const westFrame = wallFrame(fg, 'left', fA);
  steppedPier(westFrame, { center: fC + 10, base: 1, spring: fEaves - 4, half: 2, stone: pQuoin, trim: pStoneLt });
  steppedPier(westFrame, { center: fD - 10, base: 1, spring: fEaves - 4, half: 2, stone: pQuoin, trim: pStoneLt });
  archRing(westFrame, { center: fMidZ, spring: 56, radius: 8, thickness: 2, depth: 2, stone: pStoneLt, joint: pTimberDk });

  const eastFrame = wallFrame(fg, 'right', fB);
  steppedPier(eastFrame, { center: fMidZ, base: 1, spring: 76, half: 4, stone: pQuoin, trim: pStoneLt });
  archRing(eastFrame, { center: fMidZ, spring: 112, radius: 6, thickness: 2, depth: 2, stone: pStoneLt, joint: pTimberDk });

  // Fine 6.25cm dark timber rafter tails along South & North eaves
  for (let fx = fA + 4; fx <= fB - 4; fx += 7) {
    fg.box(fx, fEaves - 3, fD + 1, fx + 1, fEaves - 1, fD + 4, pTimberDk);
    fg.box(fx, fEaves - 3, fC - 4, fx + 1, fEaves - 1, fC - 1, pTimberDk);
  }
  // Re-clear South lodge portal
  g.clearBox(DOOR_X0, 1, PLAN_D - 4, DOOR_X1, 26, PLAN_D + 4);

  effectiveCtx?.inspectGrid?.(fg, 'root');

  const handle = finish(effectiveId, fg, effectiveCtx, {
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.25,10.75,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.9,"hz":3.75,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
