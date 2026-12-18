/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_bell_drum_platform.js
 * Phase 3 (Wave P3B34 Seat 4) Standalone Civic Landmark Module
 * Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c8_str_bell_drum_platform` - 街市钟鼓报时台
 * (Morning-Bell and Dusk-Drum Terrace).
 *
 * Engineering & Civic Bell-Drum Terrace Guarantees:
 *  1. Resolves `levels_disconnected`: connects Ground Civic Plaza & Arched Timekeeper Vault
 *     (`0.125m`) to the Elevated Upper Bell-and-Drum Pavilion Terrace (`3.3125m`) via twin
 *     symmetrical solid ashlar ceremonial stone stairways integrated within the South
 *     podium wings, while carving the central North-South arched vault walkthrough portals
 *     cleanly via `g.clearBox` (zero glass in passages) and dressing all 4 podium facades
 *     with ArchitecturalRelief stepped piers & carved vault arch rings.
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
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_bell_drum_platform';

const VS = 0.0625;
const S = 1.6;
const s = (v) => Math.round(v * S);

const GRID_W = 218; // 13.625m width
const GRID_H = 184; // 11.50m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0;
const FLOOR1 = 2;      // 0.125m
const FLOOR2 = s(33);  // 53 (3.3125m)
const PLATE = s(65);   // 104 (6.50m)

// Stone podium footprint
const A = s(18);   // 29
const B = s(118);  // 189
const C = s(16);   // 26
const D = s(104);  // 166
const MID_X = Math.floor((A + B) / 2); // 109

// Central South Vault Archway Portal
const DOOR_HALF_W = s(13); // 21
const DOOR_W = DOOR_HALF_W * 2 + 1; // 43 cells = 2.6875m
const DOOR_H = s(25); // 40 cells = 2.50m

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
  lore: '街市中轴高筑的灰岩拱券钟鼓高台：底层贯通南北司时石拱厅，南翼双侧宽阔石阶登临雕栏高台；台心立朱漆深橡木重檐敞亭，西悬青铜晨钟配撞木，东置朱漆牛皮暮鼓，夜燃四角石灯柱与青铜火盆报时。',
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
      stepCount: 25,
      riseMeters: 0.125,
      treadMeters: 0.1875,
      start: Object.freeze({ x: toLocalX(s(30)), y: toLocalY(FLOOR1), z: toLocalZ(s(102)) }),
      end: Object.freeze({ x: toLocalX(s(30)), y: toLocalY(FLOOR2), z: toLocalZ(s(54)) }),
    }),
    Object.freeze({
      id: 'east_ceremonial_stone_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 25,
      riseMeters: 0.125,
      treadMeters: 0.1875,
      start: Object.freeze({ x: toLocalX(s(106)), y: toLocalY(FLOOR1), z: toLocalZ(s(102)) }),
      end: Object.freeze({ x: toLocalX(s(106)), y: toLocalY(FLOOR2), z: toLocalZ(s(54)) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_timekeeper_vault',
      name: '一层南北贯通司时石拱厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 3),
    }),
    Object.freeze({
      id: 'upper_bell_drum_terrace',
      name: '二层晨钟暮鼓重檐报时台',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE - 2),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_vault_arch',
    kind: 'door',
    label: '钟鼓台底层石拱通道',
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + 10, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 13, 0),
  }),
  Object.freeze({
    id: 'storage_timekeeper_supplies',
    kind: 'storage',
    label: '司时灯油与鼓槌备品箱',
    approachLocal: makePose(s(82), FLOOR1 + 1, s(74), Math.PI * 0.5),
    contactLocal: makePose(s(88), FLOOR1 + 10, s(74), Math.PI * 0.5),
    exitLocal: makePose(s(78), FLOOR1 + 1, s(74), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_morning_bell_ram',
    kind: 'station',
    label: '西轩青铜晨钟撞木',
    approachLocal: makePose(s(44), FLOOR2 + 1, s(48), Math.PI),
    contactLocal: makePose(s(44), FLOOR2 + 19, s(36), Math.PI),
    exitLocal: makePose(s(44), FLOOR2 + 1, s(52), 0),
  }),
  Object.freeze({
    id: 'station_dusk_drum_cradle',
    kind: 'station',
    label: '东轩朱漆报时巨鼓',
    approachLocal: makePose(s(92), FLOOR2 + 1, s(48), Math.PI),
    contactLocal: makePose(s(92), FLOOR2 + 19, s(36), Math.PI),
    exitLocal: makePose(s(92), FLOOR2 + 1, s(52), 0),
  }),
  Object.freeze({
    id: 'text_civic_timekeeping_stele',
    kind: 'text',
    label: '街市晨钟暮鼓刻漏铭碑',
    approachLocal: makePose(s(54), FLOOR1 + 1, s(74), -Math.PI * 0.5),
    contactLocal: makePose(s(48), FLOOR1 + 16, s(74), -Math.PI * 0.5),
    exitLocal: makePose(s(58), FLOOR1 + 1, s(74), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_terrace_brazier_lanterns',
    kind: 'light',
    label: '报时高台火盆与宫灯',
    approachLocal: makePose(MID_X, FLOOR2 + 1, s(88), 0),
    contactLocal: makePose(MID_X - s(14), FLOOR2 + 16, D - 6, 0),
    exitLocal: makePose(MID_X, FLOOR2 + 1, s(82), Math.PI),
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
      at: Object.freeze([toLocalX(s(88)), toLocalY(FLOOR1 + 10), toLocalZ(s(74))]),
    }),
    Object.freeze({
      id: 'station_morning_bell_ram',
      kind: 'station',
      domain: 'civic',
      socket: 'station_morning_bell_ram',
      at: Object.freeze([toLocalX(s(44)), toLocalY(FLOOR2 + 19), toLocalZ(s(36))]),
    }),
    Object.freeze({
      id: 'station_dusk_drum_cradle',
      kind: 'station',
      domain: 'civic',
      socket: 'station_dusk_drum_cradle',
      at: Object.freeze([toLocalX(s(92)), toLocalY(FLOOR2 + 19), toLocalZ(s(36))]),
    }),
    Object.freeze({
      id: 'text_civic_timekeeping_stele',
      kind: 'text',
      socket: 'text_civic_timekeeping_stele',
      at: Object.freeze([toLocalX(s(48)), toLocalY(FLOOR1 + 16), toLocalZ(s(74))]),
    }),
    Object.freeze({
      id: 'light_terrace_brazier_lanterns',
      kind: 'light',
      socket: 'light_terrace_brazier_lanterns',
      at: Object.freeze([toLocalX(MID_X - s(14)), toLocalY(FLOOR2 + 16), toLocalZ(D - 6)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

  // 1. Flush Civic Plaza Ground Pad (y = 0..2, bufMinY === 0)
  g.box(A - s(10), 0, C - s(10), B + s(10), FLOOR1, D + s(12), plazaMid);
  g.box(A - s(10), 0, C - s(10), B + s(10), 0, D + s(12), plazaDark);

  // 2. Battered Ashlar Stone High-Platform Podium
  const midDeckZ = s(54); // 86
  // North Main Pavilion Terrace Base (x = A..B, z = C..86, y = FLOOR1+1..FLOOR2)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, midDeckZ, stoneA);
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2, midDeckZ + 2, stoneTrim);
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2, midDeckZ - 2, stoneB);

  // Central South Overlook Deck & Arched Timekeeper Vault Body
  const ovX0 = s(40); // 64
  const ovX1 = s(96); // 154
  g.box(ovX0, FLOOR1 + 1, midDeckZ, ovX1, FLOOR2 - 1, D, stoneA);
  g.box(ovX0 - 2, FLOOR2 - 2, midDeckZ, ovX1 + 2, FLOOR2, D + 2, stoneTrim);
  g.box(ovX0 + 3, FLOOR2, midDeckZ, ovX1 - 3, FLOOR2, D - 3, stoneB);

  // Carve North-South Arched Ground Timekeeper Vault Chamber
  g.clearBox(s(45), FLOOR1 + 1, C + 8, s(91), FLOOR2 - 4, D - 8);

  // Corner rusticated stone quoins & stepped buttresses (grounded to y = FLOOR1)
  for (const [bx, bz] of [[A - 3, C - 3], [B - 2, C - 3], [ovX0 - 3, D - 2], [ovX1 - 2, D - 2]]) {
    g.box(bx, FLOOR1, bz, bx + 5, s(12), bz + 5, plazaDark);
    g.box(bx, s(12) + 1, bz, bx + 5, FLOOR2 - 1, bz + 5, quoinLight);
  }

  // ArchitecturalRelief: stepped piers & carved vault arch rings on podium facades
  const frontFrame = wallFrame(g, 'front', D);
  for (const pu of [ovX0 + 4, s(53), s(83), ovX1 - 4]) {
    steppedPier(frontFrame, { center: pu, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinLight, trim: stoneTrim });
  }
  archRing(frontFrame, { center: MID_X, spring: FLOOR1 + 24, radius: 21, thickness: 4, depth: 3, stone: quoinLight, joint: stoneB, key: stoneTrim });

  const rearFrame = wallFrame(g, 'rear', C);
  for (const pu of [A + 5, s(54), s(82), B - 5]) {
    steppedPier(rearFrame, { center: pu, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinLight, trim: stoneTrim });
  }
  archRing(rearFrame, { center: MID_X, spring: FLOOR1 + 24, radius: 19, thickness: 4, depth: 3, stone: quoinLight, joint: stoneB, key: stoneTrim });

  const leftFrame = wallFrame(g, 'left', A);
  for (const pu of [C + 5, s(35), midDeckZ - 5]) {
    steppedPier(leftFrame, { center: pu, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinLight, trim: stoneTrim });
  }

  const rightFrame = wallFrame(g, 'right', B);
  for (const pu of [C + 5, s(35), midDeckZ - 5]) {
    steppedPier(rightFrame, { center: pu, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinLight, trim: stoneTrim });
  }

  // 3. Twin Symmetrical 25-Step Ceremonial South Stone Stairways INSIDE [A..B, C..D]
  for (const [sx0, sx1] of [[s(22), s(38)], [s(98), s(114)]]) {
    for (let i = 0; i < 25; i += 1) {
      const sz1 = s(102) - i * 3;
      const sz0 = sz1 - 2;
      const sy = Math.min(FLOOR2, FLOOR1 + (i + 1) * 2 + (i === 24 ? 1 : 0));
      g.box(sx0, FLOOR1 + 1, sz0, sx1, sy - 1, sz1, stoneB);
      g.box(sx0, sy, sz0, sx1, sy, sz1, stoneTrim);
      // Outer stone cheek wall rising with each step
      const outerX = sx0 < MID_X ? sx0 - 3 : sx1 + 1;
      g.box(outerX, FLOOR1 + 1, sz0, outerX + 2, sy + 9, sz1, stoneA);
      g.box(outerX, sy + 10, sz0, outerX + 2, sy + 11, sz1, stoneTrim);
    }
    // Terminal entry lantern newel posts at bottom of each stairway
    const outerX = sx0 < MID_X ? sx0 - 3 : sx1 + 1;
    g.box(outerX, FLOOR1 + 1, s(101), outerX + 2, FLOOR1 + 16, s(102) + 1, stoneTrim);
    g.box(outerX, FLOOR1 + 17, s(101), outerX + 2, FLOOR1 + 21, s(102) + 1, PAL.lanternWarm, 'emissive_lamp');
    g.box(outerX, FLOOR1 + 22, s(101), outerX + 2, FLOOR1 + 23, s(102) + 1, bronzeMid);
  }

  // 4. Upper Terrace Carved Stone Balustrade, 4 Corner Stone Lantern Pillars & Twin Braziers
  const addRailX = (x0, x1, z) => {
    g.box(x0, FLOOR2 + 1, z, x1, FLOOR2 + 3, z + 2, stoneB);
    g.box(x0, FLOOR2 + 12, z, x1, FLOOR2 + 14, z + 2, stoneTrim);
    for (let x = x0; x <= x1; x += 6) {
      g.box(x, FLOOR2 + 3, z, x + 2, FLOOR2 + 12, z + 2, stoneA);
    }
  };
  const addRailZ = (x, z0, z1) => {
    g.box(x, FLOOR2 + 1, z0, x + 2, FLOOR2 + 3, z1, stoneB);
    g.box(x, FLOOR2 + 12, z0, x + 2, FLOOR2 + 14, z1, stoneTrim);
    for (let z = z0; z <= z1; z += 6) {
      g.box(x, FLOOR2 + 3, z, x + 2, FLOOR2 + 12, z + 2, stoneA);
    }
  };

  addRailX(A + 5, B - 5, C);
  addRailZ(A, C + 5, s(52));
  addRailZ(B - 2, C + 5, s(52));
  addRailX(ovX0 + 5, ovX1 - 5, D - 2);
  addRailZ(ovX0, s(56), D - 5);
  addRailZ(ovX1 - 2, s(56), D - 5);

  // 4 Corner Carved Stone Lantern Pillars on the Upper Terrace
  for (const [lx, lz] of [[A, C], [B - 4, C], [ovX0, D - 4], [ovX1 - 4, D - 4]]) {
    g.box(lx, FLOOR2 + 1, lz, lx + 4, FLOOR2 + 24, lz + 4, stoneTrim);
    g.box(lx, FLOOR2 + 25, lz, lx + 4, FLOOR2 + 30, lz + 4, PAL.lanternWarm, 'emissive_lamp');
    g.box(lx - 2, FLOOR2 + 31, lz - 2, lx + 6, FLOOR2 + 33, lz + 6, tileDark);
    g.box(lx + 1, FLOOR2 + 34, lz + 1, lx + 3, FLOOR2 + 35, lz + 3, goldTrim);
  }

  // Twin South Ceremonial Bronze Timekeeping Braziers on Overlook Deck
  for (const bx of [MID_X - s(14), MID_X + s(14)]) {
    g.box(bx - 3, FLOOR2 + 1, D - 11, bx + 3, FLOOR2 + 8, D - 5, stoneTrim);
    g.box(bx - 3, FLOOR2 + 9, D - 11, bx + 3, FLOOR2 + 14, D - 5, ironDark);
    g.box(bx - 2, FLOOR2 + 15, D - 10, bx + 2, FLOOR2 + 19, D - 6, PAL.brazierEmber, 'emissive_lamp');
  }

  // 5. Open-Colonnade Crimson-Lacquer & Dark-Oak Pavilion (seated on North Terrace)
  const colXs = [32, 56, 80, 104].map(s);
  const colZs = [22, 50].map(s);
  for (const cx of colXs) {
    for (const cz of colZs) {
      g.box(cx - 3, FLOOR2 + 1, cz - 3, cx + 3, FLOOR2 + 6, cz + 3, stoneTrim);
      g.box(cx - 2, FLOOR2 + 7, cz - 2, cx + 2, PLATE - 1, cz + 2, lacquerRed);
      g.box(cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 1, cz + 3, goldTrim);
    }
  }
  // Upper Pavilion Perimeter Ring Beams & Cross Tie-Beams
  g.box(s(30), PLATE - 5, s(20), s(106), PLATE, s(24), lacquerDark);
  g.box(s(30), PLATE - 5, s(48), s(106), PLATE, s(52), lacquerDark);
  g.box(s(30), PLATE - 5, s(20), s(34), PLATE, s(52), lacquerDark);
  g.box(s(102), PLATE - 5, s(20), s(106), PLATE, s(52), lacquerDark);
  for (const cx of colXs) {
    g.box(cx - 2, PLATE - 6, colZs[0], cx + 2, PLATE - 1, colZs[1], oakDark);
  }

  // Hanging Crimson Palace Lanterns at all 4 Pavilion Eave Corners
  for (const [lx, lz] of [[s(30), s(20)], [s(105), s(20)], [s(30), s(51)], [s(105), s(51)]]) {
    g.box(lx, PLATE - 8, lz, lx + 2, PLATE - 4, lz + 2, ironDark);
    g.box(lx, PLATE - 14, lz, lx + 2, PLATE - 9, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    g.box(lx, PLATE - 16, lz, lx + 2, PLATE - 15, lz + 2, goldTrim);
  }

  // 6. West Bay: Suspended Cast-Bronze Morning Bell & Striking Ram
  const bellX = s(44);
  const bellZ = s(36);
  g.box(s(32), PLATE - 10, bellZ - 2, s(56), PLATE - 6, bellZ + 2, oakDark);
  g.box(bellX - 2, PLATE - 18, bellZ - 2, bellX + 2, PLATE - 11, bellZ + 2, goldTrim);
  g.box(bellX - 5, PLATE - 24, bellZ - 5, bellX + 5, PLATE - 19, bellZ + 5, bronzePatina);
  g.box(bellX - 6, PLATE - 32, bellZ - 6, bellX + 6, PLATE - 25, bellZ + 6, bronzePatina);
  g.box(bellX - 8, PLATE - 37, bellZ - 8, bellX + 8, PLATE - 33, bellZ + 8, bronzeMid);
  g.box(bellX - 8, PLATE - 39, bellZ - 8, bellX + 8, PLATE - 38, bellZ + 8, goldTrim);
  // Horizontal oak striking ram suspended cleanly from overhead tie-beam
  g.box(bellX - 2, PLATE - 8, bellZ, bellX + 2, PLATE - 6, s(50), oakDark);
  g.box(bellX - 2, PLATE - 29, s(43), bellX + 2, PLATE - 25, s(49), oakMid);
  g.box(bellX - 2, PLATE - 29, s(42), bellX + 2, PLATE - 25, s(42) + 1, goldTrim);
  g.box(bellX, PLATE - 24, s(44), bellX + 1, PLATE - 8, s(44) + 1, ironDark);
  g.box(bellX, PLATE - 24, s(48), bellX + 1, PLATE - 8, s(48) + 1, ironDark);

  // 7. East Bay: Monumental Crimson-Lacquered Oxhide Dusk Drum on Carved Cradle
  const drumX = s(92);
  g.box(drumX - 8, FLOOR2 + 1, bellZ - 6, drumX + 8, FLOOR2 + 5, bellZ + 6, oakDark);
  g.box(drumX - 8, FLOOR2 + 6, bellZ - 5, drumX - 5, FLOOR2 + 14, bellZ + 5, oakDark);
  g.box(drumX + 5, FLOOR2 + 6, bellZ - 5, drumX + 8, FLOOR2 + 14, bellZ + 5, oakDark);
  g.box(drumX - 10, FLOOR2 + 13, bellZ - 8, drumX + 10, FLOOR2 + 30, bellZ + 8, lacquerRed);
  g.box(drumX - 6, FLOOR2 + 11, bellZ - 6, drumX + 6, FLOOR2 + 32, bellZ + 6, lacquerRed);
  g.box(drumX - 8, FLOOR2 + 14, bellZ - 10, drumX + 8, FLOOR2 + 29, bellZ - 9, drumOxhide);
  g.box(drumX - 8, FLOOR2 + 14, bellZ + 9, drumX + 8, FLOOR2 + 29, bellZ + 10, drumOxhide);
  g.box(drumX - 10, FLOOR2 + 13, bellZ - 8, drumX + 10, FLOOR2 + 14, bellZ - 7, goldTrim);
  g.box(drumX - 10, FLOOR2 + 30, bellZ + 7, drumX + 10, FLOOR2 + 31, bellZ + 8, goldTrim);

  // 8. Double-Tiered Upturned Blue-Grey Clay-Tile Roof & Lit Clerestory Lattice Gallery
  const lowerRoofSteps = s(10); // 16
  for (let st = 0; st <= lowerRoofSteps; st += 1) {
    const insetX = Math.floor(st * 1.1);
    const insetZ = Math.floor(st * 0.8);
    const rx0 = s(24) + insetX;
    const rx1 = s(112) - insetX;
    const rz0 = s(14) + insetZ;
    const rz1 = s(58) - insetZ;
    const mat = (st & 1) === 0 ? tileBlueGrey : tileDark;
    g.box(rx0, PLATE + st, rz0, rx1, PLATE + st + 1, rz1, mat);
  }

  // Clerestory Lattice Gallery
  const clY0 = PLATE + lowerRoofSteps + 2;
  const clY1 = PLATE + s(20);
  g.box(s(36), clY0, s(22), s(100), clY1, s(50), lacquerDark);
  g.clearBox(s(39), clY0 + 2, s(25), s(97), clY1 - 2, s(47));
  // Carve warm lit clerestory lattice bays (`glassPanes = 12`)
  for (const oldWx of [46, 60, 76, 90]) {
    const wx = s(oldWx);
    g.clearBox(wx - 5, clY0 + 3, s(48), wx + 5, clY1 - 3, s(51));
    g.clearBox(wx - 5, clY0 + 3, s(21), wx + 5, clY1 - 3, s(24));
    paneRecords.push(
      { x: wx, y: (clY0 + clY1) * 0.5, z: s(50) + 0.3, w: 0.6, h: 0.5, rotation: [0, 0, 0], tint: PAL.lanternWarm },
      { x: wx, y: (clY0 + clY1) * 0.5, z: s(22) - 0.3, w: 0.6, h: 0.5, rotation: [0, Math.PI, 0], tint: PAL.lanternWarm },
    );
  }
  for (const oldWz of [30, 42]) {
    const wz = s(oldWz);
    g.clearBox(s(35), clY0 + 3, wz - 5, s(38), clY1 - 3, wz + 5);
    g.clearBox(s(98), clY0 + 3, wz - 5, s(101), clY1 - 3, wz + 5);
    paneRecords.push(
      { x: s(36) - 0.3, y: (clY0 + clY1) * 0.5, z: wz, w: 0.6, h: 0.5, rotation: [0, -Math.PI * 0.5, 0], tint: PAL.lanternWarm },
      { x: s(100) + 0.3, y: (clY0 + clY1) * 0.5, z: wz, w: 0.6, h: 0.5, rotation: [0, Math.PI * 0.5, 0], tint: PAL.lanternWarm },
    );
  }
  if (!isLod1) {
    for (const gx of [48, 68, 88].map(s)) {
      g.box(gx - 2, clY0, bellZ - 2, gx + 2, clY0 + 8, bellZ + 2, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // Upper Hip-and-Gable Blue-Grey Clay-Tile Roof
  const upperSteps = s(18); // 29
  for (let st = 0; st <= upperSteps; st += 1) {
    const insetZ = Math.floor(st * 0.9);
    const insetX = Math.floor(st * 1.2);
    const rx0 = s(31) + insetX;
    const rx1 = s(105) - insetX;
    const rz0 = s(18) + insetZ;
    const rz1 = s(54) - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const mat = (st & 1) === 0 ? tileBlueGrey : tileDark;
    g.box(rx0, clY1 + st, rz0, rx1, clY1 + st + 1, rz1, mat);
  }
  // Gilded Bronze Roof Ridge Beam & Central Lotus Finial (peaks at y = s(111) = 178 -> 11.1875m)
  const ridgeY = s(104); // 166
  g.box(s(54), ridgeY, bellZ - 2, s(82), ridgeY + 2, bellZ + 2, goldTrim);
  g.box(MID_X - 2, ridgeY + 2, bellZ - 2, MID_X + 2, s(111), bellZ + 2, goldTrim);

  // 9. Civic Timekeeper Pennants (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: s(32), y: PLATE - 10, z: s(53), w: 0.75, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: s(104), y: PLATE - 10, z: s(53), w: 0.75, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: s(56), y: PLATE - 10, z: s(53), w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGold },
    { x: s(80), y: PLATE - 10, z: s(53), w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGold },
    { x: s(32), y: PLATE - 10, z: s(19), w: 0.75, h: 1.8, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: s(104), y: PLATE - 10, z: s(19), w: 0.75, h: 1.8, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
  );

  // 10. Ground Timekeeper Vault Furnishings (clear of central North-South walkthrough)
  if (!isLod1) {
    g.box(s(46), FLOOR1 + 1, s(68), s(51), FLOOR1 + 22, s(78), stoneTrim);
    g.box(s(51), FLOOR1 + 8, s(70), s(51) + 1, FLOOR1 + 19, s(76), goldTrim);
    g.box(s(84), FLOOR1 + 1, s(68), s(91), FLOOR1 + 10, s(78), oakDark);
    g.box(s(84), FLOOR1 + 11, s(68), s(91), FLOOR1 + 12, s(78), bronzeMid);
    for (const lz of [s(40), s(74)]) {
      g.box(MID_X, FLOOR2 - 10, lz, MID_X + 1, FLOOR2 - 4, lz + 1, ironDark);
      g.box(MID_X - 2, FLOOR2 - 15, lz - 2, MID_X + 2, FLOOR2 - 11, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // 11. Carve Central North-South Vault Archway Portals Cleanly (zero glass in passages)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 10, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 5);
  g.clearBox(MID_X - s(12), FLOOR1 + 1, C - 5, MID_X + s(12), FLOOR1 + DOOR_H, C + 10);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,11.25,11],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.85,"hz":4.4,"floorY":0,"ceiling":9.5625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
