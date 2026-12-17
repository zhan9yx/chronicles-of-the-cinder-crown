/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p3b_c8_war_alarm_bronze_belfry.js
 * Phase 3 (Wave P3B35 Seat 4) Standalone Warfront Landmark Module:
 * `c8_war_alarm_bronze_belfry` - 战线警报青铜钟楼
 * (Fortified Warfront Bronze Alarm Belfry).
 *
 * Phase 3 P3B35 Engineering & Warfront Belfry Guarantees:
 *  1. Resolves `levels_disconnected`: connects all 3 walkable tower levels — 1F Fortified
 *     Duty & Winch Hall (`0.10m`), 2F Courier & Signal Chamber (`3.30m`), and 3F Four-Way
 *     Open-Arch Bronze Alarm Bell Deck (`6.50m`) — via two continuous 16-step solid stone &
 *     iron-wood interior staircases (West wall 1F->2F & East wall 2F->3F, `1.20m` wide each,
 *     rise `0.20m`, tread `0.30m`, unobstructed headroom `>= 2.90m`, slab-seated stairwell
 *     balustrades, `detached_cells = 0`), plus wide clear openings carved via `g.clearBox`
 *     (South Fortified Arch Portal `2.10m x 2.50m` and 4 top-level open bell arches, zero
 *     glass in passages).
 *  2. Heritage Warfront Bronze Belfry Silhouette: flush-grounded battered ashlar plinth &
 *     stepped corner buttresses (`bufMinY === 0`, `groundOffsetY === 0`), forged-iron hoop
 *     bands wrapping the cold-stone tower shaft, crenellated battlements, four-way open-arch
 *     bell chamber housing a colossal suspended cast-bronze alarm bell with iron-capped
 *     striking ram, and steep patinated-copper pyramid spire with gilded hip ribs and
 *     lightning-rod finial.
 *  3. Nocturnal Warning Beacon & Embrasure Glow: 4 corner rooftop alarm fire braziers
 *     (`0xff7a24`), portico & duty-room forged-iron wall lanterns (`0xffd26e`, all
 *     `emissive_lamp`), 12 warm-amber arrow-slit & duty-room `glassPanes`, 6 top-pinned
 *     crimson warfront alarm banners (`clothParts`, `pin: 'top'`), matched `storageProfile`
 *     (`slots: 20`), and static top-level exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_alarm_bronze_belfry';

const VS = 0.10; // 100mm fortified ashlar, dark iron & cast-bronze grain
const GRID_W = 104; // 10.40m width
const GRID_H = 148; // 14.80m height (to patinated-copper spire lightning-rod finial)
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 1; // 1F Fortified Duty & Winch Hall = 0.10m
const FLOOR2 = 33; // 2F Courier & Signal Chamber = 3.30m (1F clear = 3.00m)
const FLOOR3 = 65; // 3F Four-Way Open-Arch Bronze Alarm Bell Deck = 6.50m (2F clear = 3.00m)
const PLATE = 101; // Bell-chamber corbelled eave plate = 10.10m (3F clear = 3.40m)

// Fortified square stone tower footprint
const A = 16; // West wall (interior x = 20..84)
const B = 88; // East wall
const C = 16; // North wall (interior z = 20..84)
const D = 88; // South front wall
const MID = Math.floor((A + B) / 2); // 52

// Primary South Fortified Arch Portal (2.10m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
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
  mid: MID,
  grade: GRADE,
  floor1: FLOOR1,
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const spec = Object.freeze({
  id: entryId,
  name: '战线警报青铜钟楼',
  nameZh: '战线警报青铜钟楼',
  nameEn: 'Fortified Warfront Bronze Alarm Belfry',
  shortName: 'war_alarm_bronze_belfry',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'warfront_alarm_belfry',
  massingTopology: 'three_story_fortified_stone_belfry_tower',
  roofStyle: 'patinated_copper_pyramid_spire',
  lore: '战线前沿铁箍加固的三层灰岩警报钟楼：收分石基配四角阶梯扶壁与箭垛雉堞，底层设司钟值守厅与拉索绞盘，中层为传令讯号室，东西两段十六级石木阶梯直抵顶层四面敞开青铜巨钟敲击台，夜燃四角警世火盆。',
  stories: 3,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  floor3: FLOOR3,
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
    +((FLOOR3 - FLOOR2) * VS).toFixed(2),
    +((PLATE - FLOOR3) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1 + 1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_belfry_arch_portal',
      side: 'south',
      x: toLocalX(MID),
      y: toLocalY(FLOOR1),
      z: toLocalZ(D),
      clearWidthM: +(DOOR_W * VS).toFixed(2),
      clearHeightM: +(DOOR_H * VS).toFixed(2),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_wall_duty_to_courier_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 16,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(26), y: toLocalY(FLOOR1), z: toLocalZ(76) }),
      end: Object.freeze({ x: toLocalX(26), y: toLocalY(FLOOR2), z: toLocalZ(28) }),
    }),
    Object.freeze({
      id: 'east_wall_courier_to_belfry_stair',
      fromFloor: 2,
      toFloor: 3,
      stepCount: 16,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(77), y: toLocalY(FLOOR2), z: toLocalZ(28) }),
      end: Object.freeze({ x: toLocalX(77), y: toLocalY(FLOOR3), z: toLocalZ(76) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_duty_winch_hall',
      name: '一层司钟值守厅与绞盘室',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 2),
    }),
    Object.freeze({
      id: 'mid_courier_signal_chamber',
      name: '二层战线传令与军械讯号室',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(FLOOR3 - 2),
    }),
    Object.freeze({
      id: 'top_bronze_alarm_bell_deck',
      name: '三层四面敞开青铜巨钟敲击台',
      floor: 3,
      floorY: toLocalY(FLOOR3),
      ceilingY: toLocalY(PLATE - 1),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_belfry_arch',
    kind: 'door',
    label: '钟楼底层加固拱门',
    approachLocal: makePose(MID, FLOOR1 + 1, D + 6, Math.PI),
    contactLocal: makePose(MID, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID, FLOOR1 + 1, D - 6, 0),
  }),
  Object.freeze({
    id: 'storage_signal_arsenal_chest',
    kind: 'storage',
    label: '二层传令讯号与火油补给箱',
    approachLocal: makePose(54, FLOOR2 + 1, 64, -Math.PI * 0.5),
    contactLocal: makePose(46, FLOOR2 + 6, 64, -Math.PI * 0.5),
    exitLocal: makePose(58, FLOOR2 + 1, 64, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_bronze_alarm_bell',
    kind: 'station',
    label: '顶层青铜警报巨钟撞木',
    approachLocal: makePose(MID, FLOOR3 + 1, 70, Math.PI),
    contactLocal: makePose(MID, FLOOR3 + 16, 62, Math.PI),
    exitLocal: makePose(MID, FLOOR3 + 1, 74, 0),
  }),
  Object.freeze({
    id: 'station_winch_capstan',
    kind: 'station',
    label: '一层司钟拉索绞盘架',
    approachLocal: makePose(MID, FLOOR1 + 1, 62, Math.PI),
    contactLocal: makePose(MID, FLOOR1 + 9, 52, Math.PI),
    exitLocal: makePose(MID, FLOOR1 + 1, 66, 0),
  }),
  Object.freeze({
    id: 'text_warfront_alarm_code',
    kind: 'text',
    label: '战线鸣钟警讯号令铜牌',
    approachLocal: makePose(62, FLOOR1 + 1, 64, Math.PI * 0.5),
    contactLocal: makePose(72, FLOOR1 + 10, 64, Math.PI * 0.5),
    exitLocal: makePose(58, FLOOR1 + 1, 64, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_belfry_warning_braziers',
    kind: 'light',
    label: '塔顶四角警世烽火盆',
    approachLocal: makePose(32, FLOOR3 + 1, 72, Math.PI),
    contactLocal: makePose(20, FLOOR3 + 12, 84, Math.PI),
    exitLocal: makePose(36, FLOOR3 + 1, 68, 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'warfront_alarm_bronze_belfry',
  storageProfile: Object.freeze({
    kind: 'belfry_signal_arsenal',
    slots: 20,
  }),
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'battered_stone_buttress_plinth',
    'forged_iron_hoop_bands',
    'bell_rope_winch_capstan',
    'courier_signal_dispatch_desk',
    'colossal_cast_bronze_alarm_bell',
    'iron_capped_striking_ram',
    'rooftop_warning_fire_braziers',
    'patinated_copper_pyramid_spire',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_belfry_arch',
      kind: 'door',
      socket: 'door_south_belfry_arch',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'storage_signal_arsenal_chest',
      kind: 'storage',
      socket: 'storage_signal_arsenal_chest',
      slots: 20,
      accepts: Object.freeze(['oil', 'flare', 'scroll', 'supply']),
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR2 + 6), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'station_bronze_alarm_bell',
      kind: 'station',
      domain: 'civic',
      socket: 'station_bronze_alarm_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 16), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'station_winch_capstan',
      kind: 'station',
      domain: 'civic',
      socket: 'station_winch_capstan',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 9), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'text_warfront_alarm_code',
      kind: 'text',
      socket: 'text_warfront_alarm_code',
      at: Object.freeze([toLocalX(72), toLocalY(FLOOR1 + 10), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'light_belfry_warning_braziers',
      kind: 'light',
      socket: 'light_belfry_warning_braziers',
      at: Object.freeze([toLocalX(20), toLocalY(FLOOR3 + 12), toLocalZ(84)]),
    }),
  ]),
});

// Cold Warfront Ashlar, Dark Forged Iron, Cast Bronze & Crimson Flame Palette
const PAL = Object.freeze({
  plinthDark: 0x4b4f56,
  plinthMid: 0x62676f,
  stoneMain: 0x8e9299,
  stoneDark: 0x72767d,
  stoneTrim: 0xc2c4c7,
  floorStone: 0x7d8187,
  timberDark: 0x4a3220,
  timberMid: 0x6e4b30,
  ropeTan: 0xbda77e,
  copperPatina: 0x3b7d72,
  copperLight: 0x569c90,
  bronzeBody: 0x9c7238,
  bronzeDark: 0x725122,
  goldTrim: 0xdcb24c,
  ironDark: 0x2a2e36,
  bannerCrimson: 0x9c262b,
  lampAmber: 0xffd26e,
  brazierFlame: 0xff7a24,
  slitGlow: 0xffe096,
});

function buildEmbrasureWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, trimMat, ironMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, ironMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, ironMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: PAL.slitGlow,
  });
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDark = paint('ashlar', PAL.plinthDark);
  const plinthMid = paint('ashlar', PAL.plinthMid);
  const stoneMain = paint('ashlar', PAL.stoneMain);
  const stoneDark = paint('ashlar', PAL.stoneDark);
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const floorStone = paint('ashlar', PAL.floorStone);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const ropeTan = paint('silk', PAL.ropeTan);
  const copperPatina = paint('tile', PAL.copperPatina);
  const copperLight = paint('tile', PAL.copperLight);
  const bronzeBody = paint('metal', PAL.bronzeBody);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const goldTrim = paint('metal', PAL.goldTrim);
  const ironDark = paint('metal', PAL.ironDark);

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Stone Apron & 1F Duty Hall Floor (y = 0..1, bufMinY === 0)
  g.box(A - 10, 0, C - 10, B + 10, 1, D + 10, plinthMid);
  g.box(A - 10, 0, C - 10, B + 10, 0, D + 10, plinthDark);
  g.box(A + 4, FLOOR1, C + 4, B - 4, FLOOR1, D - 4, floorStone);

  // 2. Fortified Stone Tower Shaft (1F & 2F: y = 2..FLOOR3 - 1, wall thickness = 4 cells)
  const wallT = 4;
  g.box(A, FLOOR1 + 1, C, B, FLOOR3 - 1, D, stoneMain);
  g.clearBox(A + wallT, FLOOR1 + 1, C + wallT, B - wallT, FLOOR3 - 1, D - wallT);

  // Battered Sloped Plinth Skirt (y = 1..14) & 4 Corner Stepped Buttresses (grounded to y = 1)
  g.box(A - 2, 1, C - 2, B + 2, 10, D + 2, plinthDark);
  g.clearBox(A, 2, C, B, 10, D);
  g.box(A - 1, 11, C - 1, B + 1, 15, D + 1, plinthMid);
  g.clearBox(A, 11, C, B, 15, D);

  for (const [bx, bz] of [[A - 4, C - 4], [B - 2, C - 4], [A - 4, D - 2], [B - 2, D - 2]]) {
    g.box(bx, 1, bz, bx + 6, 18, bz + 6, plinthDark);
    g.box(bx + 1, 19, bz + 1, bx + 5, FLOOR2, bz + 5, stoneDark);
    g.box(bx + 1, FLOOR2 + 1, bz + 1, bx + 5, FLOOR3 - 1, bz + 5, stoneTrim);
  }

  // Heavy Forged-Iron Reinforcement Hoop Bands wrapping the stone shaft
  for (const hy of [19, 32, 48, 63]) {
    g.box(A - 1, hy, C - 1, B + 1, hy + 1, C, ironDark);
    g.box(A - 1, hy, D, B + 1, hy + 1, D + 1, ironDark);
    g.box(A - 1, hy, C - 1, A, hy + 1, D + 1, ironDark);
    g.box(B, hy, C - 1, B + 1, hy + 1, D + 1, ironDark);
  }

  // 3. 2F Slab + Continuous 16-Step West-Wall Stone & Iron-Wood Staircase (1F -> 2F)
  // Pour complete 2F floor slab FIRST (y = FLOOR2 - 1 .. FLOOR2)
  g.box(A + wallT, FLOOR2 - 1, C + wallT, B - wallT, FLOOR2 - 1, D - wallT, timberDark);
  g.box(A + wallT, FLOOR2, C + wallT, B - wallT, FLOOR2, D - wallT, floorStone);

  // Carve West-wall stairwell cutout (x = 21..32, z = 29..76)
  g.clearBox(21, FLOOR2 - 1, 29, 32, FLOOR3 - 2, 76);

  // Build 16-step solid West-wall staircase ascending South -> North (z = 76 -> 29)
  // Step i = 0..15: rise = 2 cells (0.20m), tread = 3 cells (0.30m), width = 12 cells (1.20m)
  // Step 15 top at z = 29..31, y = 33 = FLOOR2 -> meets uncut 2F slab at z = 20..28!
  for (let i = 0; i < 16; i += 1) {
    const sz1 = 76 - i * 3;
    const sz0 = sz1 - 2;
    const sy = FLOOR1 + (i + 1) * 2;
    g.box(21, FLOOR1 + 1, sz0, 32, sy - 1, sz1, stoneDark);
    g.box(21, sy, sz0, 32, sy, sz1, timberMid);
    g.box(32, sy + 1, sz0, 32, sy + 5, sz1, ironDark);
    g.box(32, sy + 6, sz0, 32, sy + 6, sz1, timberDark);
  }
  // 2F Stairwell Protective Balustrade — seated 1 cell OUTSIDE cutout on UNCUT 2F slab!
  g.box(33, FLOOR2 + 1, 29, 33, FLOOR2 + 2, 77, ironDark);
  g.box(33, FLOOR2 + 8, 29, 33, FLOOR2 + 9, 77, timberDark);
  for (let z = 29; z <= 77; z += 4) {
    g.box(33, FLOOR2 + 2, z, 33, FLOOR2 + 8, z + 1, ironDark);
  }
  g.box(21, FLOOR2 + 1, 77, 33, FLOOR2 + 2, 77, ironDark);
  g.box(21, FLOOR2 + 8, 77, 33, FLOOR2 + 9, 77, timberDark);

  // 4. 3F Belfry Deck Slab + Continuous 16-Step East-Wall Stone & Iron-Wood Staircase (2F -> 3F)
  // Pour complete 3F Belfry Deck Slab FIRST (y = FLOOR3 - 1 .. FLOOR3)
  g.box(A - 2, FLOOR3 - 1, C - 2, B + 2, FLOOR3, D + 2, stoneTrim);
  g.box(A + 2, FLOOR3, C + 2, B - 2, FLOOR3, D - 2, floorStone);

  // Carve East-wall stairwell cutout (x = 72..83, z = 28..75)
  g.clearBox(72, FLOOR3 - 1, 28, 83, PLATE - 2, 75);

  // Build 16-step solid East-wall staircase ascending North -> South (z = 28 -> 75)
  // Step 15 top at z = 73..75, y = 65 = FLOOR3 -> meets uncut 3F Belfry Deck at z = 76..84!
  for (let i = 0; i < 16; i += 1) {
    const sz0 = 28 + i * 3;
    const sz1 = sz0 + 2;
    const sy = FLOOR2 + (i + 1) * 2;
    g.box(72, FLOOR2 + 1, sz0, 83, sy - 1, sz1, stoneDark);
    g.box(72, sy, sz0, 83, sy, sz1, timberMid);
    g.box(72, sy + 1, sz0, 72, sy + 5, sz1, ironDark);
    g.box(72, sy + 6, sz0, 72, sy + 6, sz1, timberDark);
  }
  // 3F Stairwell Protective Balustrade — seated 1 cell OUTSIDE cutout on UNCUT 3F slab!
  g.box(71, FLOOR3 + 1, 27, 71, FLOOR3 + 2, 75, ironDark);
  g.box(71, FLOOR3 + 8, 27, 71, FLOOR3 + 9, 75, timberDark);
  for (let z = 27; z <= 75; z += 4) {
    g.box(71, FLOOR3 + 2, z, 71, FLOOR3 + 8, z + 1, ironDark);
  }
  g.box(71, FLOOR3 + 1, 27, 83, FLOOR3 + 2, 27, ironDark);
  g.box(71, FLOOR3 + 8, 27, 83, FLOOR3 + 9, 27, timberDark);

  // 5. 3F Four-Way Open-Arch Belfry Piers, Crenellated Battlements & Corner Warning Braziers
  // 4 Heavy Corner Masonry Piers rising solidly from FLOOR3 to PLATE
  const cornerPiers = [
    [A, C],
    [B - 10, C],
    [A, D - 10],
    [B - 10, D - 10],
  ];
  for (const [px, pz] of cornerPiers) {
    g.box(px, FLOOR3 + 1, pz, px + 10, PLATE, pz + 10, stoneMain);
    g.box(px, PLATE - 3, pz, px + 10, PLATE, pz + 10, stoneTrim);
  }
  // Upper Arch Lintels connecting the 4 corner piers (y = PLATE - 6 .. PLATE)
  g.box(A, PLATE - 6, C, B, PLATE, C + 5, stoneMain);
  g.box(A, PLATE - 6, D - 5, B, PLATE, D, stoneMain);
  g.box(A, PLATE - 6, C, A + 5, PLATE, D, stoneMain);
  g.box(B - 5, PLATE - 6, C, B, PLATE, D, stoneMain);

  // Crenellated Stone Parapet & Merlons around the 3F Belfry Deck perimeter
  g.box(A - 2, FLOOR3 + 1, C - 2, B + 2, FLOOR3 + 8, C, stoneDark);
  g.box(A - 2, FLOOR3 + 1, D, B + 2, FLOOR3 + 8, D + 2, stoneDark);
  g.box(A - 2, FLOOR3 + 1, C - 2, A, FLOOR3 + 8, D + 2, stoneDark);
  g.box(B, FLOOR3 + 1, C - 2, B + 2, FLOOR3 + 8, D + 2, stoneDark);
  for (let u = A; u <= B - 4; u += 8) {
    g.box(u, FLOOR3 + 9, C - 2, u + 4, FLOOR3 + 11, C, stoneTrim);
    g.box(u, FLOOR3 + 9, D, u + 4, FLOOR3 + 11, D + 2, stoneTrim);
    g.box(A - 2, FLOOR3 + 9, u, A, FLOOR3 + 11, u + 4, stoneTrim);
    g.box(B, FLOOR3 + 9, u, B + 2, FLOOR3 + 11, u + 4, stoneTrim);
  }

  // 4 Corner Rooftop Warning Fire Braziers (seated solidly on corner battlements!)
  for (const [bx, bz] of [[A - 1, C - 1], [B - 2, C - 1], [A - 1, D - 2], [B - 2, D - 2]]) {
    g.box(bx, FLOOR3 + 9, bz, bx + 3, FLOOR3 + 12, bz + 3, ironDark);
    g.box(bx + 1, FLOOR3 + 13, bz + 1, bx + 2, FLOOR3 + 15, bz + 2, PAL.brazierFlame, 'emissive_lamp');
  }

  // 6. Colossal Suspended Cast-Bronze Alarm Bell & Iron-Capped Striking Ram (3F Center)
  // Heavy crossed oak & iron gantry beams spanning pier-to-pier at y = PLATE - 5 .. PLATE - 2
  g.box(A + 4, PLATE - 5, MID - 2, B - 4, PLATE - 2, MID + 2, timberDark);
  g.box(MID - 2, PLATE - 5, C + 4, MID + 2, PLATE - 2, D - 4, timberDark);
  // Bronze suspension crown & colossal stepped hollow bronze alarm bell (y = 75..95)
  g.box(MID - 2, 91, MID - 2, MID + 2, PLATE - 5, MID + 2, goldTrim);
  g.box(MID - 4, 87, MID - 4, MID + 4, 90, MID + 4, bronzeBody);
  g.box(MID - 6, 81, MID - 6, MID + 6, 86, MID + 6, bronzeBody);
  g.box(MID - 7, 76, MID - 7, MID + 7, 80, MID + 7, bronzeDark);
  g.box(MID - 7, 75, MID - 7, MID + 7, 75, MID + 7, goldTrim);
  // Iron-capped timber striking ram suspended cleanly from the North-South gantry beam
  g.box(MID - 1, 79, MID + 9, MID + 1, 81, MID + 18, timberMid);
  g.box(MID - 1, 79, MID + 8, MID + 1, 81, MID + 8, ironDark);
  g.box(MID, 82, MID + 11, MID, PLATE - 5, MID + 11, ironDark);
  g.box(MID, 82, MID + 16, MID, PLATE - 5, MID + 16, ironDark);

  // 7. Corbelled Cornice, Steep Patinated-Copper Pyramid Spire & Warfront Lightning-Rod Finial
  // Solid roof ceiling/eave base at y = PLATE..PLATE + 2 bonds 100% solidly to all 4 corner piers
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 2, D + 4, stoneTrim);
  g.box(A - 5, PLATE + 2, C - 5, B + 5, PLATE + 3, D + 5, ironDark);

  const spireBaseY = PLATE + 4; // 105
  const spireH = 32; // Spire peak at 137
  for (let s = 0; s <= spireH; s += 1) {
    const inset = Math.floor(s * 1.25);
    const rx0 = A - 4 + inset;
    const rx1 = B + 4 - inset;
    const rz0 = C - 4 + inset;
    const rz1 = D + 4 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const mat = (s & 1) === 0 ? copperPatina : copperLight;
    g.box(rx0, spireBaseY + s, rz0, rx1, spireBaseY + s + 1, rz1, mat);
    // Gilded corner hip ribs
    g.set(rx0, spireBaseY + s + 1, rz0, goldTrim);
    g.set(rx1, spireBaseY + s + 1, rz0, goldTrim);
    g.set(rx0, spireBaseY + s + 1, rz1, goldTrim);
    g.set(rx1, spireBaseY + s + 1, rz1, goldTrim);
  }
  // Forged-iron lightning-rod mast & crimson warfront pennant finial (anchored into spire peak)
  g.box(MID - 1, spireBaseY + spireH - 2, MID - 1, MID + 1, spireBaseY + spireH + 9, MID + 1, ironDark);
  g.box(MID - 1, spireBaseY + spireH + 4, MID - 1, MID + 1, spireBaseY + spireH + 6, MID + 1, goldTrim);
  g.box(MID + 2, spireBaseY + spireH + 5, MID, MID + 8, spireBaseY + spireH + 8, MID, paint('silk', PAL.bannerCrimson));

  // 8. Splayed Arrow-Slit & Duty-Room Embrasure Windows (`glassPanes = 12`, strictly outside portals)
  // 1F flanking South portal & North/East embrasures (4 panes)
  for (const wx of [30, 74]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: 12, halfW: 2, height: 10, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }
  buildEmbrasureWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: MID, y0: 12, halfW: 3, height: 10, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  buildEmbrasureWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: MID, y0: 12, halfW: 3, height: 10, trimMat: stoneTrim, ironMat: ironDark }, isLod1);

  // 2F Courier Chamber embrasure windows on all 4 faces (8 panes -> total 12)
  for (const wx of [36, 68]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 10, halfW: 2, height: 11, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
    buildEmbrasureWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 10, halfW: 2, height: 11, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }
  for (const wz of [38, 66]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 10, halfW: 2, height: 11, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
    buildEmbrasureWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 10, halfW: 2, height: 11, trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }

  // 9. Warfront Crimson Alarm Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 30, y: FLOOR3 - 6, z: D + 2, w: 0.85, h: 2.4, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 74, y: FLOOR3 - 6, z: D + 2, w: 0.85, h: 2.4, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 30, y: FLOOR3 - 6, z: C - 2, w: 0.85, h: 2.4, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: 74, y: FLOOR3 - 6, z: C - 2, w: 0.85, h: 2.4, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: A - 2, y: FLOOR3 - 6, z: MID, w: 0.85, h: 2.4, rotation: [0, -Math.PI * 0.5, 0], tint: PAL.bannerCrimson },
    { x: B + 2, y: FLOOR3 - 6, z: MID, w: 0.85, h: 2.4, rotation: [0, Math.PI * 0.5, 0], tint: PAL.bannerCrimson },
  );

  // 10. Interior Furnishings, Portico Wall Sconces & Duty Lamps
  // South Portal Flanking Forged-Iron Wall Sconces (visible at all LODs)
  for (const side of [-1, 1]) {
    const sx = MID + side * (DOOR_HALF_W + 3);
    g.box(sx, 16, D + 1, sx + 1, 18, D + 2, ironDark);
    g.box(sx, 19, D + 1, sx + 1, 21, D + 2, PAL.lampAmber, 'emissive_lamp');
  }

  if (!isLod1) {
    // 1F Bell-Rope Winch Capstan (center) & Alarm Code Desk (East bay)
    g.box(MID - 4, FLOOR1 + 1, MID - 4, MID + 4, FLOOR1 + 3, MID + 4, timberDark);
    g.box(MID - 2, FLOOR1 + 4, MID - 2, MID + 2, FLOOR1 + 9, MID + 2, ropeTan);
    g.box(MID - 5, FLOOR1 + 7, MID, MID + 5, FLOOR1 + 8, MID, timberMid);
    // East bay alarm code desk & bronze plaque
    g.box(68, FLOOR1 + 1, 56, 78, FLOOR1 + 8, 72, timberDark);
    g.box(71, FLOOR1 + 9, 60, 75, FLOOR1 + 11, 68, goldTrim);
    // 1F ceiling lantern
    g.box(MID, FLOOR2 - 5, MID, MID, FLOOR2 - 2, MID, ironDark);
    g.box(MID - 1, FLOOR2 - 8, MID - 1, MID + 1, FLOOR2 - 6, MID + 1, PAL.lampAmber, 'emissive_lamp');

    // 2F Courier Signal Arsenal Chest & Dispatch Table (center-south, clear of both stairs)
    g.box(42, FLOOR2 + 1, 58, 52, FLOOR2 + 6, 70, timberDark);
    g.box(42, FLOOR2 + 7, 58, 52, FLOOR2 + 7, 70, ironDark);
    g.box(56, FLOOR2 + 1, 58, 66, FLOOR2 + 7, 70, timberMid);
    g.box(60, FLOOR2 + 8, 63, 62, FLOOR2 + 10, 65, PAL.lampAmber, 'emissive_lamp');
    // 2F ceiling lantern
    g.box(MID, FLOOR3 - 5, MID, MID, FLOOR3 - 2, MID, ironDark);
    g.box(MID - 1, FLOOR3 - 8, MID - 1, MID + 1, FLOOR3 - 6, MID + 1, PAL.lampAmber, 'emissive_lamp');
  }

  // 11. Carve South Fortified Arch Portal Cleanly (zero glass in passage)
  g.clearBox(MID - DOOR_HALF_W, FLOOR1 + 1, D - 5, MID + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 3);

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
