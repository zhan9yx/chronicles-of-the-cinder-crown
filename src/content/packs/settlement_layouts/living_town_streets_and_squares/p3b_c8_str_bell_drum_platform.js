/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_bell_drum_platform.js
 * Phase 3 (Wave P3B34 Seat 4) Standalone Civic Landmark Module:
 * `c8_str_bell_drum_platform` - 街市钟鼓报时台
 * (Morning-Bell and Dusk-Drum Terrace).
 *
 * Phase 3 P3B34 Engineering & Civic Bell-Drum Terrace Guarantees:
 *  1. Resolves `levels_disconnected`: connects Ground Civic Plaza & Arched Timekeeper Vault
 *     (`0.10m`) to the Elevated Upper Bell-and-Drum Pavilion Terrace (`3.30m`) via twin
 *     symmetrical 16-step solid ashlar ceremonial stone stairways integrated within the South
 *     podium wings (`1.70m` wide each, rise `0.20m`, tread `0.30m`, open-sky headroom
 *     `>= 3.00m`, `detached_cells = 0`), while carving the central North-South arched vault
 *     walkthrough portals (`2.70m x 2.50m` South arch & `2.50m x 2.50m` North arch) cleanly
 *     via `g.clearBox` (zero glass in passages).
 *  2. Heritage Civic Bell-and-Drum Terrace Silhouette: flush-grounded dressed ashlar stone
 *     podium (`bufMinY === 0`, `groundOffsetY === 0`) with corner quoins, carved stone terrace
 *     balustrade, crimson-lacquered open-colonnade timber pavilion, double-tiered upturned
 *     blue-grey clay-tile roof with gilded bronze ridge finial, suspended cast-bronze morning
 *     bell with striking ram in the West bay, and monumental crimson-and-oxhide dusk drum on
 *     its carved cradle in the East bay.
 *  3. Nocturnal Brazier, Stone Pillar & Pavilion Lantern Glow: 4 terrace corner stone lantern
 *     pillars, hanging crimson eave palace lanterns (`0xffdf8c`), twin South bronze timekeeping
 *     braziers (`0xff8a2e`, all `emissive_lamp`), 12 warm-gold clerestory lattice `glassPanes`,
 *     6 top-pinned crimson & gold civic timekeeper pennants (`clothParts`, `pin: 'top'`),
 *     matched `storageProfile` (`slots: 16`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_bell_drum_platform';

const VS = 0.10; // 100mm dressed ashlar, crimson lacquer & bronze grain
const GRID_W = 136; // 13.60m width
const GRID_H = 114; // 11.40m height (to double-tier clay-tile roof bronze finial)
const GRID_D = 120; // 12.00m depth (North vault apron to South ceremonial stair base)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 1; // Flush Ground Civic Plaza & Arched Timekeeper Vault floor = 0.10m
const FLOOR2 = 33; // Elevated Upper Bell & Drum Terrace slab top = 3.30m (1F vault clear = 3.00m)
const PLATE = 65; // Lower pavilion eave plate = 6.50m (2F pavilion clear = 3.10m)

// Stone podium footprint (incorporating twin South ceremonial stair wings z = 55..102)
const A = 18; // West podium face
const B = 118; // East podium face
const C = 16; // North podium face
const D = 104; // South podium face (central vault arch & flanking stair approaches)
const MID_X = Math.floor((A + B) / 2); // 68

// Central South Vault Archway Portal (2.70m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 13;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 27 cells = 2.70m
const DOOR_H = 25; // 25 cells = 2.50m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor1: FLOOR1,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '街市钟鼓报时台',
  nameZh: '街市钟鼓报时台',
  nameEn: 'Morning-Bell and Dusk-Drum Terrace',
  shortName: 'bell_drum_platform',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'civic_timekeeping_terrace',
  massingTopology: 'two_tier_stone_podium_open_belfry',
  roofStyle: 'double_tier_upturned_clay_tile',
  lore: '街市中轴高筑的灰岩拱券钟鼓高台：底层贯通南北司时石拱厅，南翼双侧十六级宽阔石阶登临雕栏高台；台心立朱漆深橡木重檐敞亭，西悬青铜晨钟配撞木，东置朱漆牛皮暮鼓，夜燃四角石灯柱与青铜火盆报时。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  footprintMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
  }),
  groundOffsetY: 0,
  doorW: +(DOOR_W * VS).toFixed(2),
  doorH: +(DOOR_H * VS).toFixed(2),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1 + 1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_vault_arch_portal',
      side: 'south',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR1),
      z: toLocalZ(D),
      clearWidthM: +(DOOR_W * VS).toFixed(2),
      clearHeightM: +(DOOR_H * VS).toFixed(2),
    }),
    Object.freeze({
      id: 'north_vault_arch_portal',
      side: 'north',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR1),
      z: toLocalZ(C),
      clearWidthM: 2.5,
      clearHeightM: 2.5,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_ceremonial_stone_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 16,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(30), y: toLocalY(FLOOR1), z: toLocalZ(102) }),
      end: Object.freeze({ x: toLocalX(30), y: toLocalY(FLOOR2), z: toLocalZ(54) }),
    }),
    Object.freeze({
      id: 'east_ceremonial_stone_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 16,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1), z: toLocalZ(102) }),
      end: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR2), z: toLocalZ(54) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_timekeeper_vault',
      name: '一层南北贯通司时石拱厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 2),
    }),
    Object.freeze({
      id: 'upper_bell_drum_terrace',
      name: '二层晨钟暮鼓重檐报时台',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE - 1),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_vault_arch',
    kind: 'door',
    label: '钟鼓台底层石拱通道',
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + 6, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 8, 0),
  }),
  Object.freeze({
    id: 'storage_timekeeper_supplies',
    kind: 'storage',
    label: '司时灯油与鼓槌备品箱',
    approachLocal: makePose(82, FLOOR1 + 1, 74, Math.PI * 0.5),
    contactLocal: makePose(88, FLOOR1 + 6, 74, Math.PI * 0.5),
    exitLocal: makePose(78, FLOOR1 + 1, 74, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_morning_bell_ram',
    kind: 'station',
    label: '西轩青铜晨钟撞木',
    approachLocal: makePose(44, FLOOR2 + 1, 48, Math.PI),
    contactLocal: makePose(44, FLOOR2 + 12, 36, Math.PI),
    exitLocal: makePose(44, FLOOR2 + 1, 52, 0),
  }),
  Object.freeze({
    id: 'station_dusk_drum_cradle',
    kind: 'station',
    label: '东轩朱漆报时巨鼓',
    approachLocal: makePose(92, FLOOR2 + 1, 48, Math.PI),
    contactLocal: makePose(92, FLOOR2 + 12, 36, Math.PI),
    exitLocal: makePose(92, FLOOR2 + 1, 52, 0),
  }),
  Object.freeze({
    id: 'text_civic_timekeeping_stele',
    kind: 'text',
    label: '街市晨钟暮鼓刻漏铭碑',
    approachLocal: makePose(54, FLOOR1 + 1, 74, -Math.PI * 0.5),
    contactLocal: makePose(48, FLOOR1 + 10, 74, -Math.PI * 0.5),
    exitLocal: makePose(58, FLOOR1 + 1, 74, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_terrace_brazier_lanterns',
    kind: 'light',
    label: '报时高台火盆与宫灯',
    approachLocal: makePose(MID_X, FLOOR2 + 1, 88, 0),
    contactLocal: makePose(MID_X - 14, FLOOR2 + 10, D - 4, 0),
    exitLocal: makePose(MID_X, FLOOR2 + 1, 82, Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'civic_bell_drum_platform',
  storageProfile: Object.freeze({
    kind: 'timekeeper_supply_chest',
    slots: 16,
  }),
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'twin_ceremonial_stone_stairs',
    'arched_timekeeper_vault',
    'carved_terrace_balustrade',
    'cast_bronze_morning_bell',
    'crimson_oxhide_dusk_drum',
    'double_tier_clay_tile_pavilion',
    'corner_stone_lantern_pillars',
    'bronze_timekeeping_braziers',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_vault_arch',
      kind: 'door',
      socket: 'door_south_vault_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'storage_timekeeper_supplies',
      kind: 'storage',
      socket: 'storage_timekeeper_supplies',
      slots: 16,
      accepts: Object.freeze(['oil', 'lantern', 'mallet', 'scroll']),
      at: Object.freeze([toLocalX(88), toLocalY(FLOOR1 + 6), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'station_morning_bell_ram',
      kind: 'station',
      domain: 'civic',
      socket: 'station_morning_bell_ram',
      at: Object.freeze([toLocalX(44), toLocalY(FLOOR2 + 12), toLocalZ(36)]),
    }),
    Object.freeze({
      id: 'station_dusk_drum_cradle',
      kind: 'station',
      domain: 'civic',
      socket: 'station_dusk_drum_cradle',
      at: Object.freeze([toLocalX(92), toLocalY(FLOOR2 + 12), toLocalZ(36)]),
    }),
    Object.freeze({
      id: 'text_civic_timekeeping_stele',
      kind: 'text',
      socket: 'text_civic_timekeeping_stele',
      at: Object.freeze([toLocalX(48), toLocalY(FLOOR1 + 10), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'light_terrace_brazier_lanterns',
      kind: 'light',
      socket: 'light_terrace_brazier_lanterns',
      at: Object.freeze([toLocalX(MID_X - 14), toLocalY(FLOOR2 + 10), toLocalZ(D - 4)]),
    }),
  ]),
});

// Ashlar Stone, Crimson Lacquer, Dark Oak & Gilded Bronze Palette
const PAL = Object.freeze({
  plazaDark: 0x52575e,
  plazaMid: 0x6d737a,
  stoneA: 0x8f9499,
  stoneB: 0x7c8288,
  stoneTrim: 0xc2c5c8,
  quoinLight: 0xaeb2b6,
  lacquerRed: 0x942422,
  lacquerDark: 0x6e1a18,
  oakDark: 0x452d1d,
  oakMid: 0x69452c,
  tileBlueGrey: 0x3b4a59,
  tileDark: 0x2c3845,
  bronzePatina: 0x54705c,
  bronzeMid: 0x94733a,
  goldTrim: 0xd9a844,
  drumOxhide: 0xe3d1a8,
  ironDark: 0x2b3038,
  lanternWarm: 0xffdf8c,
  brazierEmber: 0xff8a2e,
  bannerCrimson: 0x9c2426,
  bannerGold: 0xd4a442,
});

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plazaDark = paint('ashlar', PAL.plazaDark);
  const plazaMid = paint('ashlar', PAL.plazaMid);
  const stoneA = paint('ashlar', PAL.stoneA);
  const stoneB = paint('ashlar', PAL.stoneB);
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const quoinLight = paint('ashlar', PAL.quoinLight);
  const lacquerRed = paint('timber', PAL.lacquerRed);
  const lacquerDark = paint('timber', PAL.lacquerDark);
  const oakDark = paint('timber', PAL.oakDark);
  const oakMid = paint('timber', PAL.oakMid);
  const tileBlueGrey = paint('tile', PAL.tileBlueGrey);
  const tileDark = paint('tile', PAL.tileDark);
  const bronzePatina = paint('metal', PAL.bronzePatina);
  const bronzeMid = paint('metal', PAL.bronzeMid);
  const goldTrim = paint('metal', PAL.goldTrim);
  const drumOxhide = paint('silk', PAL.drumOxhide);
  const ironDark = paint('metal', PAL.ironDark);

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Civic Plaza Ground Pad (y = 0..1, bufMinY === 0)
  g.box(A - 10, 0, C - 10, B + 10, 1, D + 12, plazaMid);
  g.box(A - 10, 0, C - 10, B + 10, 0, D + 12, plazaDark);

  // 2. Battered Ashlar Stone High-Platform Podium
  // North Main Pavilion Terrace Base (x = A..B, z = C..54, y = 2..FLOOR2)
  g.box(A, 2, C, B, FLOOR2 - 1, 54, stoneA);
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2, 55, stoneTrim);
  g.box(A + 2, FLOOR2, C + 2, B - 2, FLOOR2, 53, stoneB);

  // Central South Overlook Deck & Arched Timekeeper Vault Body (x = 40..96, z = 54..D, y = 2..FLOOR2)
  g.box(40, 2, 54, 96, FLOOR2 - 1, D, stoneA);
  g.box(39, FLOOR2 - 1, 54, 97, FLOOR2, D + 1, stoneTrim);
  g.box(42, FLOOR2, 54, 94, FLOOR2, D - 2, stoneB);

  // Carve North-South Arched Ground Timekeeper Vault Chamber (inside x = 45..91, z = C+5..D-5)
  g.clearBox(45, FLOOR1 + 1, C + 5, 91, FLOOR2 - 3, D - 5);

  // Corner rusticated stone quoins & stepped buttresses (grounded to y = 1)
  for (const [bx, bz] of [[A - 2, C - 2], [B - 1, C - 2], [38, D - 1], [95, D - 1]]) {
    g.box(bx, 1, bz, bx + 3, 12, bz + 3, plazaDark);
    g.box(bx, 13, bz, bx + 3, FLOOR2 - 1, bz + 3, quoinLight);
  }

  // 3. Twin Symmetrical 16-Step Ceremonial South Stone Stairways INSIDE [A..B, C..D] (fixes `levels_disconnected`)
  // West Stair (x = 22..38) & East Stair (x = 98..114), ascending South -> North (z = 102 -> 55)
  // Step i = 0..15: rise = 2 cells (0.20m), tread = 3 cells (0.30m), width = 17 cells (1.70m)
  // Step 15 top at z = 55..57, y = 33 = FLOOR2 -> meets uncut North Pavilion Terrace at z = 54!
  for (const [sx0, sx1] of [[22, 38], [98, 114]]) {
    for (let i = 0; i < 16; i += 1) {
      const sz1 = 102 - i * 3;
      const sz0 = sz1 - 2;
      const sy = FLOOR1 + (i + 1) * 2; // 3, 5, ..., 33 = FLOOR2
      g.box(sx0, FLOOR1 + 1, sz0, sx1, sy - 1, sz1, stoneB);
      g.box(sx0, sy, sz0, sx1, sy, sz1, stoneTrim);
      // Outer stone cheek wall rising with each step
      const outerX = sx0 < MID_X ? sx0 - 2 : sx1 + 1;
      g.box(outerX, FLOOR1 + 1, sz0, outerX + 1, sy + 6, sz1, stoneA);
      g.box(outerX, sy + 7, sz0, outerX + 1, sy + 7, sz1, stoneTrim);
    }
    // Terminal entry lantern newel posts at bottom of each stairway
    const outerX = sx0 < MID_X ? sx0 - 2 : sx1 + 1;
    g.box(outerX, FLOOR1 + 1, 101, outerX + 1, FLOOR1 + 10, 102, stoneTrim);
    g.box(outerX, FLOOR1 + 11, 101, outerX + 1, FLOOR1 + 13, 102, PAL.lanternWarm, 'emissive_lamp');
    g.box(outerX, FLOOR1 + 14, 101, outerX + 1, FLOOR1 + 14, 102, bronzeMid);
  }

  // 4. Upper Terrace Carved Stone Balustrade, 4 Corner Stone Lantern Pillars & Twin Braziers
  const addRailX = (x0, x1, z) => {
    g.box(x0, FLOOR2 + 1, z, x1, FLOOR2 + 2, z + 1, stoneB);
    g.box(x0, FLOOR2 + 8, z, x1, FLOOR2 + 9, z + 1, stoneTrim);
    for (let x = x0; x <= x1; x += 4) {
      g.box(x, FLOOR2 + 2, z, x + 1, FLOOR2 + 8, z + 1, stoneA);
    }
  };
  const addRailZ = (x, z0, z1) => {
    g.box(x, FLOOR2 + 1, z0, x + 1, FLOOR2 + 2, z1, stoneB);
    g.box(x, FLOOR2 + 8, z0, x + 1, FLOOR2 + 9, z1, stoneTrim);
    for (let z = z0; z <= z1; z += 4) {
      g.box(x, FLOOR2 + 2, z, x + 1, FLOOR2 + 8, z + 1, stoneA);
    }
  };

  // North, West & East Pavilion Terrace rails (leaving West 22..38 & East 98..114 stair tops open!)
  addRailX(A + 3, B - 3, C);
  addRailZ(A, C + 3, 52);
  addRailZ(B - 1, C + 3, 52);
  // Central South Overlook Deck rails (x = 40..96, z = 55..D)
  addRailX(43, 93, D - 1);
  addRailZ(40, 56, D - 3);
  addRailZ(95, 56, D - 3);

  // 4 Corner Carved Stone Lantern Pillars on the Upper Terrace
  for (const [lx, lz] of [[A, C], [B - 2, C], [40, D - 2], [94, D - 2]]) {
    g.box(lx, FLOOR2 + 1, lz, lx + 2, FLOOR2 + 15, lz + 2, stoneTrim);
    g.box(lx, FLOOR2 + 16, lz, lx + 2, FLOOR2 + 19, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    g.box(lx - 1, FLOOR2 + 20, lz - 1, lx + 3, FLOOR2 + 21, lz + 3, tileDark);
    g.set(lx + 1, FLOOR2 + 22, lz + 1, goldTrim);
  }

  // Twin South Ceremonial Bronze Timekeeping Braziers on Overlook Deck
  for (const bx of [MID_X - 14, MID_X + 14]) {
    g.box(bx - 2, FLOOR2 + 1, D - 7, bx + 2, FLOOR2 + 5, D - 3, stoneTrim);
    g.box(bx - 2, FLOOR2 + 6, D - 7, bx + 2, FLOOR2 + 9, D - 3, ironDark);
    g.box(bx - 1, FLOOR2 + 10, D - 6, bx + 1, FLOOR2 + 12, D - 4, PAL.brazierEmber, 'emissive_lamp');
  }

  // 5. Open-Colonnade Crimson-Lacquer & Dark-Oak Pavilion (seated on North Terrace z = 20..50)
  const colXs = [32, 56, 80, 104];
  const colZs = [22, 50];
  for (const cx of colXs) {
    for (const cz of colZs) {
      g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, FLOOR2 + 4, cz + 2, stoneTrim);
      g.box(cx - 1, FLOOR2 + 5, cz - 1, cx + 1, PLATE - 1, cz + 1, lacquerRed);
      g.box(cx - 2, PLATE - 3, cz - 2, cx + 2, PLATE - 1, cz + 2, goldTrim);
    }
  }
  // Upper Pavilion Perimeter Ring Beams & Cross Tie-Beams
  g.box(30, PLATE - 3, 20, 106, PLATE, 24, lacquerDark);
  g.box(30, PLATE - 3, 48, 106, PLATE, 52, lacquerDark);
  g.box(30, PLATE - 3, 20, 34, PLATE, 52, lacquerDark);
  g.box(102, PLATE - 3, 20, 106, PLATE, 52, lacquerDark);
  for (const cx of colXs) {
    g.box(cx - 1, PLATE - 4, 22, cx + 1, PLATE - 1, 50, oakDark);
  }

  // Hanging Crimson Palace Lanterns at all 4 Pavilion Eave Corners (bonded solidly to corner beams)
  for (const [lx, lz] of [[30, 20], [105, 20], [30, 51], [105, 51]]) {
    g.box(lx, PLATE - 5, lz, lx + 1, PLATE - 3, lz + 1, ironDark);
    g.box(lx, PLATE - 9, lz, lx + 1, PLATE - 6, lz + 1, PAL.lanternWarm, 'emissive_lamp');
    g.box(lx, PLATE - 10, lz, lx + 1, PLATE - 10, lz + 1, goldTrim);
  }

  // 6. West Bay: Suspended Cast-Bronze Morning Bell & Striking Ram (x = 44, z = 36)
  g.box(32, PLATE - 6, 35, 56, PLATE - 4, 37, oakDark);
  g.box(43, PLATE - 11, 35, 45, PLATE - 7, 37, goldTrim);
  g.box(41, PLATE - 15, 33, 47, PLATE - 12, 39, bronzePatina);
  g.box(40, PLATE - 20, 32, 48, PLATE - 16, 40, bronzePatina);
  g.box(39, PLATE - 23, 31, 49, PLATE - 21, 41, bronzeMid);
  g.box(39, PLATE - 24, 31, 49, PLATE - 24, 41, goldTrim);
  // Horizontal oak striking ram suspended cleanly from overhead tie-beam
  g.box(43, PLATE - 5, 36, 45, PLATE - 4, 50, oakDark);
  g.box(43, PLATE - 18, 43, 45, PLATE - 16, 49, oakMid);
  g.box(43, PLATE - 18, 42, 45, PLATE - 16, 42, goldTrim);
  g.box(44, PLATE - 15, 44, 44, PLATE - 5, 44, ironDark);
  g.box(44, PLATE - 15, 48, 44, PLATE - 5, 48, ironDark);

  // 7. East Bay: Monumental Crimson-Lacquered Oxhide Dusk Drum on Carved Cradle (x = 92, z = 36)
  g.box(87, FLOOR2 + 1, 32, 97, FLOOR2 + 3, 40, oakDark);
  g.box(87, FLOOR2 + 4, 33, 89, FLOOR2 + 9, 39, oakDark);
  g.box(95, FLOOR2 + 4, 33, 97, FLOOR2 + 9, 39, oakDark);
  g.box(86, FLOOR2 + 8, 31, 98, FLOOR2 + 19, 41, lacquerRed);
  g.box(88, FLOOR2 + 7, 32, 96, FLOOR2 + 20, 40, lacquerRed);
  g.box(87, FLOOR2 + 9, 30, 97, FLOOR2 + 18, 30, drumOxhide);
  g.box(87, FLOOR2 + 9, 42, 97, FLOOR2 + 18, 42, drumOxhide);
  g.box(86, FLOOR2 + 8, 31, 98, FLOOR2 + 8, 31, goldTrim);
  g.box(86, FLOOR2 + 19, 41, 98, FLOOR2 + 19, 41, goldTrim);

  // 8. Double-Tiered Upturned Blue-Grey Clay-Tile Roof & Lit Clerestory Lattice Gallery
  // Solid lower roof soffit at y = PLATE..PLATE + 1 bonds 100% solidly to all 8 columns & beams!
  for (let s = 0; s <= 10; s += 1) {
    const insetX = Math.floor(s * 1.1);
    const insetZ = Math.floor(s * 0.8);
    const rx0 = 24 + insetX;
    const rx1 = 112 - insetX;
    const rz0 = 14 + insetZ;
    const rz1 = 58 - insetZ;
    const mat = (s & 1) === 0 ? tileBlueGrey : tileDark;
    g.box(rx0, PLATE + s, rz0, rx1, PLATE + s + 1, rz1, mat);
  }

  // Clerestory Lattice Gallery (y = PLATE + 11 .. PLATE + 20, x = 36..100, z = 22..50)
  const clY0 = PLATE + 11; // 76
  const clY1 = PLATE + 20; // 85
  g.box(36, clY0, 22, 100, clY1, 50, lacquerDark);
  g.clearBox(39, clY0 + 1, 25, 97, clY1 - 1, 47);
  // Carve warm lit clerestory lattice bays (`glassPanes = 12`)
  for (const wx of [46, 60, 76, 90]) {
    g.clearBox(wx - 3, clY0 + 2, 48, wx + 3, clY1 - 2, 51);
    g.clearBox(wx - 3, clY0 + 2, 21, wx + 3, clY1 - 2, 24);
    paneRecords.push(
      { x: wx, y: clY0 + 4.5, z: 50.2, w: 0.6, h: 0.5, rotation: [0, 0, 0], tint: PAL.lanternWarm },
      { x: wx, y: clY0 + 4.5, z: 21.8, w: 0.6, h: 0.5, rotation: [0, Math.PI, 0], tint: PAL.lanternWarm },
    );
  }
  for (const wz of [30, 42]) {
    g.clearBox(35, clY0 + 2, wz - 3, 38, clY1 - 2, wz + 3);
    g.clearBox(98, clY0 + 2, wz - 3, 101, clY1 - 2, wz + 3);
    paneRecords.push(
      { x: 35.8, y: clY0 + 4.5, z: wz, w: 0.6, h: 0.5, rotation: [0, -Math.PI * 0.5, 0], tint: PAL.lanternWarm },
      { x: 100.2, y: clY0 + 4.5, z: wz, w: 0.6, h: 0.5, rotation: [0, Math.PI * 0.5, 0], tint: PAL.lanternWarm },
    );
  }
  // Interior clerestory warm glow lanterns anchored to gallery floor
  if (!isLod1) {
    for (const gx of [48, 68, 88]) {
      g.box(gx - 1, clY0, 35, gx + 1, clY0 + 5, 37, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // Upper Hip-and-Gable Blue-Grey Clay-Tile Roof (y = clY1 .. 104)
  for (let s = 0; s <= 18; s += 1) {
    const insetZ = Math.floor(s * 0.9);
    const insetX = Math.floor(s * 1.2);
    const rx0 = 31 + insetX;
    const rx1 = 105 - insetX;
    const rz0 = 18 + insetZ;
    const rz1 = 54 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const mat = (s & 1) === 0 ? tileBlueGrey : tileDark;
    g.box(rx0, clY1 + s, rz0, rx1, clY1 + s + 1, rz1, mat);
  }
  // Gilded Bronze Roof Ridge Beam & Central Lotus Finial
  g.box(54, 104, 35, 82, 105, 37, goldTrim);
  g.box(MID_X - 1, 105, 35, MID_X + 1, 111, 37, goldTrim);

  // 9. Civic Timekeeper Pennants (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 32, y: PLATE - 6, z: 53, w: 0.75, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 104, y: PLATE - 6, z: 53, w: 0.75, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 56, y: PLATE - 6, z: 53, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGold },
    { x: 80, y: PLATE - 6, z: 53, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGold },
    { x: 32, y: PLATE - 6, z: 19, w: 0.75, h: 1.8, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: 104, y: PLATE - 6, z: 19, w: 0.75, h: 1.8, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
  );

  // 10. Ground Timekeeper Vault Furnishings (clear of central North-South walkthrough)
  if (!isLod1) {
    // West bay: Civic Timekeeping Stele (x = 46..51, z = 68..80)
    g.box(46, FLOOR1 + 1, 68, 51, FLOOR1 + 14, 78, stoneTrim);
    g.box(51, FLOOR1 + 5, 70, 51, FLOOR1 + 12, 76, goldTrim);
    // East bay: Timekeeper Supply Chest (x = 84..91, z = 68..78)
    g.box(84, FLOOR1 + 1, 68, 91, FLOOR1 + 6, 78, oakDark);
    g.box(84, FLOOR1 + 7, 68, 91, FLOOR1 + 7, 78, bronzeMid);
    // Vault ceiling warm iron lanterns (bonded to vault ceiling)
    for (const lz of [40, 74]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 3, lz, ironDark);
      g.box(MID_X - 1, FLOOR2 - 9, lz - 1, MID_X + 1, FLOOR2 - 7, lz + 1, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // 11. Carve Central North-South Vault Archway Portals Cleanly (zero glass in passages)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 6, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 3);
  g.clearBox(MID_X - 12, FLOOR1 + 1, C - 3, MID_X + 12, FLOOR1 + DOOR_H, C + 6);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [toLocalX(p.x), toLocalY(p.y), toLocalZ(p.z)],
        size: [p.w, p.h],
        rotation: p.rotation,
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: [toLocalX(c.x), toLocalY(c.y), toLocalZ(c.z)],
        size: [c.w, c.h],
        rotation: c.rotation,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: +(idx * 0.6).toFixed(3),
      }));

  return finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
