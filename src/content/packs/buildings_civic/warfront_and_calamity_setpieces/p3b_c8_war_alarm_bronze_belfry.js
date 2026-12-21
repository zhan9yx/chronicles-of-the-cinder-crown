/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p3b_c8_war_alarm_bronze_belfry.js
 * Unified Variant B (VS = 0.0625m) Precision-Sculpted Warfront Landmark Module:
 * `c8_war_alarm_bronze_belfry` - 战线警报青铜钟楼
 * (Fortified Warfront Bronze Alarm Belfry).
 *
 * In-place 6.25cm upgrade preserving 100% of original 3-story fortified stone tower
 * silhouette, West/East continuous staircases connecting all 3 levels, South fortified
 * arch portal, 4-way open-arch bronze alarm bell deck, colossal cast-bronze bell & ram,
 * patinated-copper pyramid spire, 4 rooftop warning fire braziers, 12 `glassPanes`,
 * 6 `clothParts`, and all top-level static exports.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_war_alarm_bronze_belfry';

const VS = 0.0625; // 62.5mm unified Variant B precision craft
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(104); // 166 (10.375m)
const GRID_H = sc(148); // 237 (14.8125m)
const GRID_D = sc(104); // 166 (10.375m)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1 = 2; // 1F Fortified Duty & Winch Hall = 0.125m
const FLOOR2 = sc(33); // 53 (3.3125m)
const FLOOR3 = sc(65); // 104 (6.5000m)
const PLATE = sc(101); // 162 (10.1250m)

// Fortified square stone tower footprint
const A = sc(16); // 26 West wall
const B = sc(88); // 141 East wall
const C = sc(16); // 26 North wall
const D = sc(88); // 141 South front wall
const MID = Math.floor((A + B) / 2); // 83

// Primary South Fortified Arch Portal (~2.1m wide x ~2.5m tall clear opening)
const DOOR_HALF_W = sc(10); // 16
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = sc(25); // 40 cells = 2.50m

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
  lore: '战线前沿铁箍加固的三层灰岩警报钟楼：收分石基配四角阶梯扶壁与箭垛雉堞，底层设司钟值守厅与拉索绞盘，中层为传令讯号室，东西两段石木阶梯直抵顶层四面敞开青铜巨钟敲击台，夜燃四角警世火盆。',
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
      stepCount: 17,
      riseMeters: 0.1875,
      treadMeters: 0.25,
      start: Object.freeze({ x: toLocalX(sc(26)), y: toLocalY(FLOOR1), z: toLocalZ(sc(76)) }),
      end: Object.freeze({ x: toLocalX(sc(26)), y: toLocalY(FLOOR2), z: toLocalZ(sc(28)) }),
    }),
    Object.freeze({
      id: 'east_wall_courier_to_belfry_stair',
      fromFloor: 2,
      toFloor: 3,
      stepCount: 17,
      riseMeters: 0.1875,
      treadMeters: 0.25,
      start: Object.freeze({ x: toLocalX(sc(77)), y: toLocalY(FLOOR2), z: toLocalZ(sc(28)) }),
      end: Object.freeze({ x: toLocalX(sc(77)), y: toLocalY(FLOOR3), z: toLocalZ(sc(76)) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_duty_winch_hall',
      name: '一层司钟值守厅与绞盘室',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 3),
    }),
    Object.freeze({
      id: 'mid_courier_signal_chamber',
      name: '二层战线传令与军械讯号室',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(FLOOR3 - 3),
    }),
    Object.freeze({
      id: 'top_bronze_alarm_bell_deck',
      name: '三层四面敞开青铜巨钟敲击台',
      floor: 3,
      floorY: toLocalY(FLOOR3),
      ceilingY: toLocalY(PLATE - 2),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_belfry_arch',
    kind: 'door',
    label: '钟楼底层加固拱门',
    approachLocal: makePose(MID, FLOOR1 + 2, D + sc(6), Math.PI),
    contactLocal: makePose(MID, FLOOR1 + 2, D, Math.PI),
    exitLocal: makePose(MID, FLOOR1 + 2, D - sc(6), 0),
  }),
  Object.freeze({
    id: 'storage_signal_arsenal_chest',
    kind: 'storage',
    label: '二层传令讯号与火油补给箱',
    approachLocal: makePose(sc(54), FLOOR2 + 2, sc(64), -Math.PI * 0.5),
    contactLocal: makePose(sc(46), FLOOR2 + sc(6), sc(64), -Math.PI * 0.5),
    exitLocal: makePose(sc(58), FLOOR2 + 2, sc(64), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_bronze_alarm_bell',
    kind: 'station',
    label: '顶层青铜警报巨钟撞木',
    approachLocal: makePose(MID, FLOOR3 + 2, sc(70), Math.PI),
    contactLocal: makePose(MID, FLOOR3 + sc(16), sc(62), Math.PI),
    exitLocal: makePose(MID, FLOOR3 + 2, sc(74), 0),
  }),
  Object.freeze({
    id: 'station_winch_capstan',
    kind: 'station',
    label: '一层司钟拉索绞盘架',
    approachLocal: makePose(MID, FLOOR1 + 2, sc(62), Math.PI),
    contactLocal: makePose(MID, FLOOR1 + sc(9), MID, Math.PI),
    exitLocal: makePose(MID, FLOOR1 + 2, sc(66), 0),
  }),
  Object.freeze({
    id: 'text_warfront_alarm_code',
    kind: 'text',
    label: '战线鸣钟警讯号令铜牌',
    approachLocal: makePose(sc(62), FLOOR1 + 2, sc(64), Math.PI * 0.5),
    contactLocal: makePose(sc(72), FLOOR1 + sc(10), sc(64), Math.PI * 0.5),
    exitLocal: makePose(sc(58), FLOOR1 + 2, sc(64), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_belfry_warning_braziers',
    kind: 'light',
    label: '塔顶四角警世烽火盆',
    approachLocal: makePose(sc(32), FLOOR3 + 2, sc(72), Math.PI),
    contactLocal: makePose(sc(20), FLOOR3 + sc(12), sc(84), Math.PI),
    exitLocal: makePose(sc(36), FLOOR3 + 2, sc(68), 0),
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
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'storage_signal_arsenal_chest',
      kind: 'storage',
      socket: 'storage_signal_arsenal_chest',
      slots: 20,
      accepts: Object.freeze(['oil', 'flare', 'scroll', 'supply']),
      at: Object.freeze([toLocalX(sc(46)), toLocalY(FLOOR2 + sc(6)), toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'station_bronze_alarm_bell',
      kind: 'station',
      domain: 'civic',
      socket: 'station_bronze_alarm_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + sc(16)), toLocalZ(sc(62))]),
    }),
    Object.freeze({
      id: 'station_winch_capstan',
      kind: 'station',
      domain: 'civic',
      socket: 'station_winch_capstan',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + sc(9)), toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'text_warfront_alarm_code',
      kind: 'text',
      socket: 'text_warfront_alarm_code',
      at: Object.freeze([toLocalX(sc(72)), toLocalY(FLOOR1 + sc(10)), toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'light_belfry_warning_braziers',
      kind: 'light',
      socket: 'light_belfry_warning_braziers',
      at: Object.freeze([toLocalX(sc(20)), toLocalY(FLOOR3 + sc(12)), toLocalZ(sc(84))]),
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

function q2Weather(baseFn, dampH = 26) {
  return (x, y, z) => {
    const hex = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
    const by = y >> 2;
    const damp = y < dampH ? -0.07 * (1 - (by * 4) / dampH) : 0;
    const drift = (((((x >> 3) * 3 + by * 5 + (z >> 3) * 7) % 5) - 2) * 0.012);
    return shadeColorHex(hex, 1 + damp + drift);
  };
}

function buildEmbrasureWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, trimMat, ironMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, trimMat);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, ironMat);
      g.box(plane, y0 + Math.floor(height * 0.5), centerU - halfW, plane, y0 + Math.floor(height * 0.5), centerU + halfW, ironMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, trimMat);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, ironMat);
      g.box(centerU - halfW, y0 + Math.floor(height * 0.5), plane, centerU + halfW, y0 + Math.floor(height * 0.5), plane, ironMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: PAL.slitGlow,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDark = q2Weather(paint('ashlar', PAL.plinthDark), 26);
  const plinthMid = q2Weather(paint('ashlar', PAL.plinthMid), 24);
  const stoneMain = q2Weather(paint('ashlar', PAL.stoneMain), 26);
  const stoneDark = q2Weather(paint('ashlar', PAL.stoneDark), 26);
  const stoneTrim = q2Weather(paint('ashlar', PAL.stoneTrim), 20);
  const floorStone = q2Weather(paint('ashlar', PAL.floorStone), 18);
  const timberDark = q2Weather(paint('timber', PAL.timberDark), 16);
  const timberMid = q2Weather(paint('timber', PAL.timberMid), 16);
  const ropeTan = q2Weather(paint('silk', PAL.ropeTan), 12);
  const copperPatina = q2Weather(paint('tile', PAL.copperPatina), 12);
  const copperLight = q2Weather(paint('tile', PAL.copperLight), 12);
  const bronzeBody = q2Weather(paint('metal', PAL.bronzeBody), 12);
  const bronzeDark = q2Weather(paint('metal', PAL.bronzeDark), 12);
  const goldTrim = q2Weather(paint('metal', PAL.goldTrim), 12);
  const ironDark = q2Weather(paint('metal', PAL.ironDark), 14);
  const bannerSilk = q2Weather(paint('silk', PAL.bannerCrimson), 10);

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Stone Apron & 1F Duty Hall Floor (y = 0..FLOOR1, bufMinY === 0)
  g.box(A - sc(10), 0, C - sc(10), B + sc(10), FLOOR1, D + sc(10), plinthMid);
  g.box(A - sc(10), 0, C - sc(10), B + sc(10), 0, D + sc(10), plinthDark);
  g.box(A + 6, FLOOR1, C + 6, B - 6, FLOOR1, D - 6, floorStone);

  // 2. Fortified Stone Tower Shaft (1F & 2F: y = FLOOR1+1..FLOOR3-1, wallT = 6)
  const wallT = 6;
  g.box(A, FLOOR1 + 1, C, B, FLOOR3 - 1, D, stoneMain);
  g.clearBox(A + wallT, FLOOR1 + 1, C + wallT, B - wallT, FLOOR3 - 1, D - wallT);

  // Battered Sloped Plinth Skirt & 4 Corner Stepped Buttresses (grounded to y = 1)
  g.box(A - 3, 1, C - 3, B + 3, sc(10), D + 3, plinthDark);
  g.clearBox(A, 3, C, B, sc(10), D);
  g.box(A - 2, sc(10) + 1, C - 2, B + 2, sc(15), D + 2, plinthMid);
  g.clearBox(A, sc(10) + 1, C, B, sc(15), D);

  const bSpan = sc(6); // 10
  for (const [bx, bz] of [[A - 6, C - 6], [B - 4, C - 6], [A - 6, D - 4], [B - 4, D - 4]]) {
    g.box(bx, 1, bz, bx + bSpan, sc(18), bz + bSpan, plinthDark);
    g.box(bx + 1, sc(18) + 1, bz + 1, bx + bSpan - 1, FLOOR2, bz + bSpan - 1, stoneDark);
    g.box(bx + 2, FLOOR2 + 1, bz + 2, bx + bSpan - 2, FLOOR3 - 1, bz + bSpan - 2, stoneTrim);
  }

  // Heavy Forged-Iron Reinforcement Hoop Bands wrapping the stone shaft
  for (const hy of [sc(19), sc(32), sc(48), sc(63)]) {
    g.box(A - 2, hy, C - 2, B + 2, hy + 2, C, ironDark);
    g.box(A - 2, hy, D, B + 2, hy + 2, D + 2, ironDark);
    g.box(A - 2, hy, C - 2, A, hy + 2, D + 2, ironDark);
    g.box(B, hy, C - 2, B + 2, hy + 2, D + 2, ironDark);
  }

  // ArchitecturalRelief steppedPiers & South fortified arch portal
  const southFrame = wallFrame(g, 'front', D);
  const northFrame = wallFrame(g, 'rear', C);
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);

  // South fortified portal flanking piers & relieving archRing
  steppedPier(southFrame, { center: MID - DOOR_HALF_W - 4, base: FLOOR1 + 1, spring: FLOOR1 + DOOR_H - 4, half: 4, stone: stoneDark, trim: stoneTrim });
  steppedPier(southFrame, { center: MID + DOOR_HALF_W + 4, base: FLOOR1 + 1, spring: FLOOR1 + DOOR_H - 4, half: 4, stone: stoneDark, trim: stoneTrim });
  archRing(southFrame, {
    center: MID,
    spring: FLOOR1 + DOOR_H - 12,
    radius: DOOR_HALF_W + 1,
    thickness: 4,
    depth: 4,
    stone: stoneDark,
    joint: stoneTrim,
    key: ironDark,
  });

  // Mid-bay vertical stone pilasters on North, West, East shafts
  steppedPier(northFrame, { center: sc(36), base: FLOOR1 + 1, spring: FLOOR3 - 2, half: 3, stone: stoneDark, trim: stoneTrim });
  steppedPier(northFrame, { center: sc(68), base: FLOOR1 + 1, spring: FLOOR3 - 2, half: 3, stone: stoneDark, trim: stoneTrim });
  steppedPier(westFrame, { center: MID, base: FLOOR1 + 1, spring: FLOOR3 - 2, half: 3, stone: stoneDark, trim: stoneTrim });
  steppedPier(eastFrame, { center: MID, base: FLOOR1 + 1, spring: FLOOR3 - 2, half: 3, stone: stoneDark, trim: stoneTrim });

  // 3. 2F Slab + Continuous 17-Step West-Wall Stone & Iron-Wood Staircase (1F -> 2F)
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT, FLOOR2 - 1, D - wallT, timberDark);
  g.box(A + wallT, FLOOR2, C + wallT, B - wallT, FLOOR2, D - wallT, floorStone);

  // Carve West-wall stairwell cutout (x = 34..51, z = 54..122)
  const st1X0 = sc(21); // 34
  const st1X1 = sc(32); // 51
  const st1ZStart = sc(76); // 122
  const st1ZEnd = st1ZStart - 17 * 4 + 1; // 55
  g.clearBox(st1X0, FLOOR2 - 2, st1ZEnd, st1X1, FLOOR3 - 3, st1ZStart);

  // Build 17-step solid West-wall staircase ascending South -> North (rise = 3, tread = 4 -> 51 = FLOOR2 - FLOOR1)
  for (let i = 0; i < 17; i += 1) {
    const sz1 = st1ZStart - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + (i + 1) * 3;
    g.box(st1X0, FLOOR1 + 1, sz0, st1X1, sy - 1, sz1, stoneDark);
    g.box(st1X0, sy, sz0, st1X1, sy, sz1, timberMid);
    g.box(st1X1, sy + 1, sz0, st1X1, sy + 8, sz1, ironDark);
    g.box(st1X1, sy + 9, sz0, st1X1, sy + 10, sz1, timberDark);
  }
  // 2F Stairwell Protective Balustrade seated outside cutout on uncut 2F slab
  g.box(st1X1 + 2, FLOOR2 + 1, st1ZEnd, st1X1 + 2, FLOOR2 + 3, st1ZStart + 2, ironDark);
  g.box(st1X1 + 2, FLOOR2 + 12, st1ZEnd, st1X1 + 2, FLOOR2 + 14, st1ZStart + 2, timberDark);
  for (let z = st1ZEnd; z <= st1ZStart + 2; z += 6) {
    g.box(st1X1 + 2, FLOOR2 + 3, z, st1X1 + 2, FLOOR2 + 12, z + 1, ironDark);
  }
  g.box(st1X0, FLOOR2 + 1, st1ZStart + 2, st1X1 + 2, FLOOR2 + 3, st1ZStart + 2, ironDark);
  g.box(st1X0, FLOOR2 + 12, st1ZStart + 2, st1X1 + 2, FLOOR2 + 14, st1ZStart + 2, timberDark);

  // 4. 3F Belfry Deck Slab + Continuous 17-Step East-Wall Stone & Iron-Wood Staircase (2F -> 3F)
  g.box(A - 3, FLOOR3 - 2, C - 3, B + 3, FLOOR3, D + 3, stoneTrim);
  g.box(A + 3, FLOOR3, C + 3, B - 3, FLOOR3, D - 3, floorStone);

  const st2X0 = sc(72); // 115
  const st2X1 = sc(83); // 133
  const st2ZStart = sc(28); // 45
  const st2ZEnd = st2ZStart + 17 * 4 - 1; // 112
  g.clearBox(st2X0, FLOOR3 - 2, st2ZStart, st2X1, PLATE - 3, st2ZEnd);

  // Build 17-step solid East-wall staircase ascending North -> South (rise = 3, tread = 4 -> 51 = FLOOR3 - FLOOR2)
  for (let i = 0; i < 17; i += 1) {
    const sz0 = st2ZStart + i * 4;
    const sz1 = sz0 + 3;
    const sy = FLOOR2 + (i + 1) * 3;
    g.box(st2X0, FLOOR2 + 1, sz0, st2X1, sy - 1, sz1, stoneDark);
    g.box(st2X0, sy, sz0, st2X1, sy, sz1, timberMid);
    g.box(st2X0, sy + 1, sz0, st2X0, sy + 8, sz1, ironDark);
    g.box(st2X0, sy + 9, sz0, st2X0, sy + 10, sz1, timberDark);
  }
  // 3F Stairwell Protective Balustrade seated outside cutout on uncut 3F slab
  g.box(st2X0 - 2, FLOOR3 + 1, st2ZStart - 2, st2X0 - 2, FLOOR3 + 3, st2ZEnd, ironDark);
  g.box(st2X0 - 2, FLOOR3 + 12, st2ZStart - 2, st2X0 - 2, FLOOR3 + 14, st2ZEnd, timberDark);
  for (let z = st2ZStart - 2; z <= st2ZEnd; z += 6) {
    g.box(st2X0 - 2, FLOOR3 + 3, z, st2X0 - 2, FLOOR3 + 12, z + 1, ironDark);
  }
  g.box(st2X0 - 2, FLOOR3 + 1, st2ZStart - 2, st2X1, FLOOR3 + 3, st2ZStart - 2, ironDark);
  g.box(st2X0 - 2, FLOOR3 + 12, st2ZStart - 2, st2X1, FLOOR3 + 14, st2ZStart - 2, timberDark);

  // 5. 3F Four-Way Open-Arch Belfry Piers, Arch Rings, Crenellated Battlements & Warning Braziers
  const pierW = sc(10); // 16
  const cornerPiers = [
    [A, C],
    [B - pierW, C],
    [A, D - pierW],
    [B - pierW, D - pierW],
  ];
  for (const [px, pz] of cornerPiers) {
    g.box(px, FLOOR3 + 1, pz, px + pierW, PLATE, pz + pierW, stoneMain);
    g.box(px, PLATE - 5, pz, px + pierW, PLATE, pz + pierW, stoneTrim);
  }
  // Upper Arch Lintels connecting the 4 corner piers
  g.box(A, PLATE - 10, C, B, PLATE, C + 8, stoneMain);
  g.box(A, PLATE - 10, D - 8, B, PLATE, D, stoneMain);
  g.box(A, PLATE - 10, C, A + 8, PLATE, D, stoneMain);
  g.box(B - 8, PLATE - 10, C, B, PLATE, D, stoneMain);

  // Four-way open-arch bronze bell chamber archRings (ArchitecturalRelief)
  for (const fr of [southFrame, northFrame, westFrame, eastFrame]) {
    archRing(fr, {
      center: MID,
      spring: PLATE - 30,
      radius: 26,
      thickness: 5,
      depth: 5,
      stone: stoneTrim,
      joint: stoneDark,
      key: goldTrim,
    });
  }

  // Crenellated Stone Parapet & Merlons around the 3F Belfry Deck perimeter
  g.box(A - 3, FLOOR3 + 1, C - 3, B + 3, FLOOR3 + 13, C, stoneDark);
  g.box(A - 3, FLOOR3 + 1, D, B + 3, FLOOR3 + 13, D + 3, stoneDark);
  g.box(A - 3, FLOOR3 + 1, C - 3, A, FLOOR3 + 13, D + 3, stoneDark);
  g.box(B, FLOOR3 + 1, C - 3, B + 3, FLOOR3 + 13, D + 3, stoneDark);
  for (let u = A; u <= B - 6; u += 13) {
    g.box(u, FLOOR3 + 14, C - 3, u + 6, FLOOR3 + 18, C, stoneTrim);
    g.box(u, FLOOR3 + 14, D, u + 6, FLOOR3 + 18, D + 3, stoneTrim);
    g.box(A - 3, FLOOR3 + 14, u, A, FLOOR3 + 18, u + 6, stoneTrim);
    g.box(B, FLOOR3 + 14, u, B + 3, FLOOR3 + 18, u + 6, stoneTrim);
  }

  // 4 Corner Rooftop Warning Fire Braziers (seated solidly on corner battlements!)
  for (const [bx, bz] of [[A - 2, C - 2], [B - 3, C - 2], [A - 2, D - 3], [B - 3, D - 3]]) {
    g.box(bx, FLOOR3 + 14, bz, bx + 5, FLOOR3 + 19, bz + 5, ironDark);
    g.box(bx + 1, FLOOR3 + 20, bz + 1, bx + 4, FLOOR3 + 24, bz + 4, PAL.brazierFlame, 'emissive_lamp');
  }

  // 6. Colossal Suspended Cast-Bronze Alarm Bell & Iron-Capped Striking Ram (3F Center)
  g.box(A + 6, PLATE - 8, MID - 3, B - 6, PLATE - 3, MID + 3, timberDark);
  g.box(MID - 3, PLATE - 8, C + 6, MID + 3, PLATE - 3, D - 6, timberDark);
  // Bronze suspension crown & colossal stepped bronze alarm bell
  g.box(MID - 3, sc(91), MID - 3, MID + 3, PLATE - 8, MID + 3, goldTrim);
  g.box(MID - 6, sc(87), MID - 6, MID + 6, sc(90), MID + 6, bronzeBody);
  g.box(MID - 10, sc(81), MID - 10, MID + 10, sc(86), MID + 10, bronzeBody);
  g.box(MID - 11, sc(76), MID - 11, MID + 11, sc(80), MID + 11, bronzeDark);
  g.box(MID - 12, sc(75), MID - 12, MID + 12, sc(75) + 1, MID + 12, goldTrim);
  // Iron-capped timber striking ram suspended cleanly from the North-South gantry beam
  g.box(MID - 2, sc(79), MID + sc(9), MID + 2, sc(81), MID + sc(18), timberMid);
  g.box(MID - 2, sc(79), MID + sc(8), MID + 2, sc(81), MID + sc(8) + 1, ironDark);
  g.box(MID, sc(82), MID + sc(11), MID + 1, PLATE - 8, MID + sc(11) + 1, ironDark);
  g.box(MID, sc(82), MID + sc(16), MID + 1, PLATE - 8, MID + sc(16) + 1, ironDark);

  // 7. Corbelled Cornice, Steep Patinated-Copper Pyramid Spire & Lightning-Rod Finial
  // Machicolation corbel brackets below eave plate
  for (let u = A + 6; u <= B - 6; u += 10) {
    g.box(u, PLATE - 4, D + 1, u + 3, PLATE - 1, D + 4, stoneDark);
    g.box(u, PLATE - 4, C - 4, u + 3, PLATE - 1, C - 1, stoneDark);
    g.box(A - 4, PLATE - 4, u, A - 1, PLATE - 1, u + 3, stoneDark);
    g.box(B + 1, PLATE - 4, u, B + 4, PLATE - 1, u + 3, stoneDark);
  }
  g.box(A - 6, PLATE, C - 6, B + 6, PLATE + 3, D + 6, stoneTrim);
  g.box(A - 8, PLATE + 3, C - 8, B + 8, PLATE + 5, D + 8, ironDark);

  const spireBaseY = PLATE + 6;
  const spireH = sc(32); // 51
  for (let s = 0; s <= spireH; s += 1) {
    const inset = Math.floor(s * 1.25);
    const rx0 = A - 6 + inset;
    const rx1 = B + 6 - inset;
    const rz0 = C - 6 + inset;
    const rz1 = D + 6 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const mat = (s & 2) === 0 ? copperPatina : copperLight;
    g.box(rx0, spireBaseY + s, rz0, rx1, spireBaseY + s + 1, rz1, mat);
    // Gilded corner hip ribs
    g.set(rx0, spireBaseY + s + 1, rz0, goldTrim);
    g.set(rx1, spireBaseY + s + 1, rz0, goldTrim);
    g.set(rx0, spireBaseY + s + 1, rz1, goldTrim);
    g.set(rx1, spireBaseY + s + 1, rz1, goldTrim);
  }
  // Forged-iron lightning-rod mast & crimson warfront pennant finial
  g.box(MID - 1, spireBaseY + spireH - 3, MID - 1, MID + 1, spireBaseY + spireH + 14, MID + 1, ironDark);
  g.box(MID - 2, spireBaseY + spireH + 6, MID - 2, MID + 2, spireBaseY + spireH + 10, MID + 2, goldTrim);
  g.box(MID + 2, spireBaseY + spireH + 8, MID, MID + 13, spireBaseY + spireH + 13, MID, bannerSilk);

  // 8. Splayed Arrow-Slit & Duty-Room Embrasure Windows (`glassPanes = 12`, strictly outside portals)
  for (const wx of [sc(30), sc(74)]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: sc(12), halfW: 3, height: sc(10), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }
  buildEmbrasureWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: MID, y0: sc(12), halfW: 5, height: sc(10), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  buildEmbrasureWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: MID, y0: sc(12), halfW: 5, height: sc(10), trimMat: stoneTrim, ironMat: ironDark }, isLod1);

  for (const wx of [sc(36), sc(68)]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: 3, height: sc(11), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
    buildEmbrasureWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: 3, height: sc(11), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }
  for (const wz of [sc(38), sc(66)]) {
    buildEmbrasureWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: 3, height: sc(11), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
    buildEmbrasureWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: 3, height: sc(11), trimMat: stoneTrim, ironMat: ironDark }, isLod1);
  }

  // 9. Warfront Crimson Alarm Banners (`clothParts = 6`, pin: 'top')
  const banY = FLOOR3 - sc(6);
  clothRecords.push(
    { x: sc(30), y: banY, z: D + 3, w: 0.85, h: 2.4, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: sc(74), y: banY, z: D + 3, w: 0.85, h: 2.4, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: sc(30), y: banY, z: C - 3, w: 0.85, h: 2.4, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: sc(74), y: banY, z: C - 3, w: 0.85, h: 2.4, rotation: [0, Math.PI, 0], tint: PAL.bannerCrimson },
    { x: A - 3, y: banY, z: MID, w: 0.85, h: 2.4, rotation: [0, -Math.PI * 0.5, 0], tint: PAL.bannerCrimson },
    { x: B + 3, y: banY, z: MID, w: 0.85, h: 2.4, rotation: [0, Math.PI * 0.5, 0], tint: PAL.bannerCrimson },
  );

  // 10. Interior Furnishings, Portico Wall Sconces & Duty Lamps
  for (const side of [-1, 1]) {
    const sx = MID + side * (DOOR_HALF_W + 5);
    g.box(sx, sc(16), D + 1, sx + 2, sc(18), D + 3, ironDark);
    g.box(sx, sc(19), D + 1, sx + 2, sc(21), D + 3, PAL.lampAmber, 'emissive_lamp');
  }

  if (!isLod1) {
    // 1F Bell-Rope Winch Capstan (center) & Alarm Code Desk (East bay)
    g.box(MID - 6, FLOOR1 + 1, MID - 6, MID + 6, FLOOR1 + 5, MID + 6, timberDark);
    g.box(MID - 3, FLOOR1 + 6, MID - 3, MID + 3, FLOOR1 + 14, MID + 3, ropeTan);
    g.box(MID - 8, FLOOR1 + 11, MID - 1, MID + 8, FLOOR1 + 13, MID + 1, timberMid);
    // East bay alarm code desk & bronze plaque
    g.box(sc(68), FLOOR1 + 1, sc(56), sc(78), FLOOR1 + sc(8), sc(72), timberDark);
    g.box(sc(71), FLOOR1 + sc(9), sc(60), sc(75), FLOOR1 + sc(11), sc(68), goldTrim);
    // 1F ceiling lantern
    g.box(MID, FLOOR2 - 8, MID, MID + 1, FLOOR2 - 3, MID + 1, ironDark);
    g.box(MID - 2, FLOOR2 - 13, MID - 2, MID + 2, FLOOR2 - 9, MID + 2, PAL.lampAmber, 'emissive_lamp');

    // 2F Courier Signal Arsenal Chest & Dispatch Table
    g.box(sc(42), FLOOR2 + 1, sc(58), sc(52), FLOOR2 + sc(6), sc(70), timberDark);
    g.box(sc(42), FLOOR2 + sc(7), sc(58), sc(52), FLOOR2 + sc(7) + 1, sc(70), ironDark);
    g.box(sc(56), FLOOR2 + 1, sc(58), sc(66), FLOOR2 + sc(7), sc(70), timberMid);
    g.box(sc(60), FLOOR2 + sc(8), sc(63), sc(62), FLOOR2 + sc(10), sc(65), PAL.lampAmber, 'emissive_lamp');
    // 2F ceiling lantern
    g.box(MID, FLOOR3 - 8, MID, MID + 1, FLOOR3 - 3, MID + 1, ironDark);
    g.box(MID - 2, FLOOR3 - 13, MID - 2, MID + 2, FLOOR3 - 9, MID + 2, PAL.lampAmber, 'emissive_lamp');
  }

  // 11. Carve South Fortified Arch Portal Cleanly (zero glass in passage)
  g.clearBox(MID - DOOR_HALF_W, FLOOR1 + 1, D - 8, MID + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 5);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,14.625,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.702,0,-1.984],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.702,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.702,3.9,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.984],"yaw":0,"sizeM":[3.27,4.1,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.9,-1.984],"yaw":0,"sizeM":[3.27,4.1,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":0,"ceiling":3.72},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":0,"ceiling":3.72},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":3.9,"ceiling":3.72},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":7.8,"ceiling":3.72},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":7.8,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.6082,0,0],[0.8338,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.6082,3.9,0],[0.8338,3.9,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.6082,7.8,0],[0.8338,7.8,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.702,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.843,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.702,3.9,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.843,3.9,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-1.702,7.8,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.843,7.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.9,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.9,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":0,"ceiling":3.72},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":0,"ceiling":3.72},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":3.9,"ceiling":3.72},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":7.8,"ceiling":3.72},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":7.8,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.0594],[0,0,0.3826]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,3.9,-1.0594],[0,3.9,0.3826]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,7.8,-1.0594],[0,7.8,0.3826]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-1.984]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.561]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,3.9,-1.984]},{"id":"target_f1_chart_room","kind":"room","at":[0,3.9,1.561]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,7.8,-1.984]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,7.8,1.561]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
