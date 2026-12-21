/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lord_manor_t2.js
 * Phase 3 (Wave P3B31 Seat 3) Standalone Territory Governance Module (Unified Variant B, 6.25cm):
 * `c7_town_lord_manor_t2` - 城镇二级领主庄园官邸
 * (Tier-2 Noble Masonry Manor & Octagonal Turret).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lord_manor_t2';

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(148); // 237
const GRID_H = sc(142); // 227
const GRID_D = sc(128); // 205

const GRADE = 0;
const FLOOR1 = sc(6); // 10 (0.625m)
const FLOOR2 = sc(40); // 64 (4.00m)
const PLATE = sc(74); // 118 (7.375m)

// Main 2-story noble masonry manor footprint
const A = sc(20); // 32
const B = sc(124); // 198
const C = sc(22); // 35
const D = sc(92); // 147
const MID_X = Math.floor((A + B) / 2); // 115

// Engaged Northeast octagonal corner turret center
const TURRET_CX = sc(122); // 195
const TURRET_CZ = sc(28); // 45
const TURRET_R = sc(13); // 21

// Primary South Ceremonial Portal
const DOOR_HALF_W = sc(12); // 19
const DOOR_W = DOOR_HALF_W * 2 + 1; // 39
const DOOR_H = sc(26); // 42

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
  name: '城镇二级领主庄园官邸',
  nameZh: '城镇二级领主庄园官邸',
  nameEn: 'Noble Masonry Manor & Octagonal Turret (Tier 2)',
  shortName: 'town_lord_manor_t2',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_lord_manor_t2',
  massingTopology: 'symmetrical_portico_manor_with_octagonal_turret',
  roofStyle: 'steep_blue_slate_gable_with_conical_turret_spire',
  lore: '城镇二级领主庄园官邸：对称灰岩拱券门廊托起二层石栏观景阳台，暖石与深红木半木立面配东北八角尖顶角塔与深蓝石板陡坡屋顶；一层设壁炉宴会议政大厅与账房金库，北墙实木大阶梯直通二层领主书房与议政寝阁。',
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
      id: 'south_ceremonial_portal',
      side: 'south',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR1),
      z: toLocalZ(D),
      clearWidthM: +(DOOR_W * VS).toFixed(2),
      clearHeightM: +(DOOR_H * VS).toFixed(2),
    }),
    Object.freeze({
      id: 'east_wing_side_door',
      side: 'east',
      x: toLocalX(B),
      y: toLocalY(FLOOR1),
      z: toLocalZ(sc(60)),
      clearWidthM: 1.5,
      clearHeightM: 2.4,
    }),
    Object.freeze({
      id: 'south_balcony_archway',
      side: 'south',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR2),
      z: toLocalZ(D),
      clearWidthM: 1.9,
      clearHeightM: 2.4,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_ceremonial_portico_stair',
      fromFloor: 0,
      toFloor: 1,
      stepCount: 8,
      riseMeters: 0.0625,
      treadMeters: 0.1875,
      start: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(2), z: toLocalZ(sc(117)) }),
      end: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(103)) }),
    }),
    Object.freeze({
      id: 'great_hall_north_grand_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 27,
      riseMeters: 0.125,
      treadMeters: 0.1875,
      start: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR1), z: toLocalZ(sc(32)) }),
      end: Object.freeze({ x: toLocalX(sc(85)), y: toLocalY(FLOOR2), z: toLocalZ(sc(32)) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ceremonial_great_hall',
      name: '一层领主议政宴会厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 1),
    }),
    Object.freeze({
      id: 'east_steward_ledger_wing',
      name: '一层管家账房与金库翼厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 1),
    }),
    Object.freeze({
      id: 'lord_study_and_council_chamber',
      name: '二层领主书房与议政寝阁',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE - 1),
    }),
    Object.freeze({
      id: 'south_stone_balcony',
      name: '二层南侧石栏观景露台',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_ceremonial_portal',
    kind: 'door',
    label: '庄园仪礼正门',
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + sc(6), Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - sc(6), 0),
  }),
  Object.freeze({
    id: 'door_east_wing_side',
    kind: 'door',
    label: '东翼偏门',
    approachLocal: makePose(B + sc(6), FLOOR1 + 1, sc(60), -Math.PI * 0.5),
    contactLocal: makePose(B, FLOOR1 + 1, sc(60), -Math.PI * 0.5),
    exitLocal: makePose(B - sc(6), FLOOR1 + 1, sc(60), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_steward_treasury_1f',
    kind: 'storage',
    label: '管家账房金库箱',
    approachLocal: makePose(sc(102), FLOOR1 + 1, sc(80), Math.PI * 0.5),
    contactLocal: makePose(sc(110), FLOOR1 + sc(6), sc(80), Math.PI * 0.5),
    exitLocal: makePose(sc(98), FLOOR1 + 1, sc(80), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_lord_archive_2f',
    kind: 'storage',
    label: '二层领主典籍密柜',
    approachLocal: makePose(sc(34), FLOOR2 + 1, sc(64), -Math.PI * 0.5),
    contactLocal: makePose(sc(27), FLOOR2 + sc(10), sc(64), -Math.PI * 0.5),
    exitLocal: makePose(sc(38), FLOOR2 + 1, sc(64), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_council_decree_desk',
    kind: 'station',
    label: '领主政令议事案',
    approachLocal: makePose(MID_X, FLOOR2 + 1, sc(70), Math.PI),
    contactLocal: makePose(MID_X, FLOOR2 + sc(8), sc(62), Math.PI),
    exitLocal: makePose(MID_X, FLOOR2 + 1, sc(74), 0),
  }),
  Object.freeze({
    id: 'text_heraldic_plaque',
    kind: 'text',
    label: '领地纹章官邸铭牌',
    approachLocal: makePose(MID_X - sc(18), FLOOR1 + 1, D + sc(8), Math.PI),
    contactLocal: makePose(MID_X - sc(18), FLOOR1 + sc(14), D + 2, Math.PI),
    exitLocal: makePose(MID_X - sc(18), FLOOR1 + 1, D + sc(10), 0),
  }),
  Object.freeze({
    id: 'light_great_hall_hearth',
    kind: 'light',
    label: '大厅壁炉与门廊壁灯',
    approachLocal: makePose(sc(32), FLOOR1 + 1, sc(60), -Math.PI * 0.5),
    contactLocal: makePose(sc(25), FLOOR1 + sc(8), sc(60), -Math.PI * 0.5),
    exitLocal: makePose(sc(36), FLOOR1 + 1, sc(60), Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'noble_masonry_manor_t2',
  storageProfile: Object.freeze({
    kind: 'manor_treasury_archive',
    slots: 32,
  }),
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'symmetrical_portico_arcade',
    'corbelled_south_stone_balcony',
    'northeast_octagonal_turret_spire',
    'great_hall_fireplace_hearth',
    'mahogany_banquet_table',
    'steward_treasury_chests',
    'lord_council_decree_desk',
    'archive_bookshelves',
    'canopy_state_bed',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_ceremonial_portal',
      kind: 'door',
      socket: 'door_south_ceremonial_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_east_wing_side',
      kind: 'door',
      socket: 'door_east_wing_side',
      at: Object.freeze([toLocalX(B), toLocalY(FLOOR1 + 1), toLocalZ(sc(60))]),
    }),
    Object.freeze({
      id: 'storage_steward_treasury_1f',
      kind: 'storage',
      socket: 'storage_steward_treasury_1f',
      slots: 16,
      accepts: Object.freeze(['coin', 'ledger', 'deed', 'valuables']),
      at: Object.freeze([toLocalX(sc(110)), toLocalY(FLOOR1 + sc(6)), toLocalZ(sc(80))]),
    }),
    Object.freeze({
      id: 'storage_lord_archive_2f',
      kind: 'storage',
      socket: 'storage_lord_archive_2f',
      slots: 16,
      accepts: Object.freeze(['scroll', 'book', 'charter', 'seal']),
      at: Object.freeze([toLocalX(sc(27)), toLocalY(FLOOR2 + sc(10)), toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'station_council_decree_desk',
      kind: 'station',
      domain: 'governance',
      socket: 'station_council_decree_desk',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + sc(8)), toLocalZ(sc(62))]),
    }),
    Object.freeze({
      id: 'text_heraldic_plaque',
      kind: 'text',
      socket: 'text_heraldic_plaque',
      at: Object.freeze([toLocalX(MID_X - sc(18)), toLocalY(FLOOR1 + sc(14)), toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'light_great_hall_hearth',
      kind: 'light',
      socket: 'light_great_hall_hearth',
      at: Object.freeze([toLocalX(sc(25)), toLocalY(FLOOR1 + sc(8)), toLocalZ(sc(60))]),
    }),
  ]),
});

// Aristocratic Territory Manor Palette
const PAL = Object.freeze({
  plinthDark: 0x434952,
  plinthMid: 0x5c636d,
  stoneA: 0xd8d1c2,
  stoneB: 0xc6beb0,
  trimCream: 0xebe5d8,
  quoinMid: 0x8a8f92,
  plasterWarm: 0xe6dfd0,
  slateA: 0x31465c,
  slateB: 0x263749,
  slateRidge: 0x4c657e,
  mahoganyDark: 0x46281c,
  mahoganyMid: 0x6b3e2a,
  oakFloor: 0x8f6642,
  oakLight: 0xa87d52,
  carpetCrimson: 0x822227,
  goldTrim: 0xd4a442,
  bronzeMid: 0x9b7534,
  ironDark: 0x2d333c,
  emberGlow: 0xff8a2e,
  lampGlow: 0xffdf96,
  windowWarm: 0xffe39e,
  windowAmber: 0xffcf78,
  bannerCrimson: 0x8f2228,
  bannerNavy: 0x253e66,
  parchment: 0xe9ddb8,
});

function q2Weather(paintFn) {
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const hex = paintFn(qx, qy, qz);
    const band = Math.min(1, Math.max(0, qy / GRID_H));
    const lift = 0.93 + band * 0.14 + (((qx + qz) >> 4) & 1) * 0.02;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * (lift + 0.01))));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * lift)));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift - 0.01))));
    return (r << 16) | (g << 8) | b;
  };
}

function buildArchedWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, trimMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, trimMat);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, trimMat);
      g.box(plane, y0, centerU, plane + 1, y0 + height, centerU + 1, trimMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, trimMat);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, trimMat);
      g.box(centerU, y0, plane, centerU + 1, y0 + height, plane + 1, trimMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || PAL.windowWarm,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDark = q2Weather(paint('ashlar', PAL.plinthDark));
  const plinthMid = q2Weather(paint('ashlar', PAL.plinthMid));
  const stoneA = q2Weather(paint('ashlar', PAL.stoneA));
  const stoneB = q2Weather(paint('ashlar', PAL.stoneB));
  const trimCream = q2Weather(paint('ashlar', PAL.trimCream));
  const quoinMid = q2Weather(paint('ashlar', PAL.quoinMid));
  const plasterWarm = q2Weather(paint('plaster', PAL.plasterWarm));
  const slateA = q2Weather(paint('tile', PAL.slateA));
  const slateB = q2Weather(paint('tile', PAL.slateB));
  const slateRidge = q2Weather(paint('tile', PAL.slateRidge));
  const mahoganyDark = q2Weather(paint('timber', PAL.mahoganyDark));
  const mahoganyMid = q2Weather(paint('timber', PAL.mahoganyMid));
  const oakFloor = q2Weather(paint('timber', PAL.oakFloor));
  const oakLight = q2Weather(paint('timber', PAL.oakLight));
  const carpetCrimson = q2Weather(paint('silk', PAL.carpetCrimson));
  const goldTrim = q2Weather(paint('metal', PAL.goldTrim));
  const bronzeMid = q2Weather(paint('metal', PAL.bronzeMid));
  const ironDark = q2Weather(paint('metal', PAL.ironDark));
  const bannerCrimson = q2Weather(paint('silk', PAL.bannerCrimson));
  const bannerNavy = q2Weather(paint('silk', PAL.bannerNavy));
  const parchmentMat = q2Weather(paint('silk', PAL.parchment));

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Stone Courtyard Pad (y = 0..2) & Elevated Plinth (y = 2..FLOOR1)
  g.box(A - sc(10), 0, C - sc(8), B + sc(18), 2, D + sc(28), plinthMid);
  g.box(A - sc(10), 0, C - sc(8), B + sc(18), 0, D + sc(28), plinthDark);

  g.box(A - 3, 2, C - 3, B + 3, FLOOR1 - 1, D + 3, plinthMid);
  g.box(A - 3, 2, C - 3, B + 3, 4, D + 3, plinthDark);
  g.box(A - 3, FLOOR1, C - 3, B + 3, FLOOR1, D + 3, trimCream);

  // 1F Great Hall Oak Plank Floor + Crimson-and-Gold Ceremonial Runner Carpet
  g.box(A + 5, FLOOR1, C + 5, B - 5, FLOOR1, D - 5, oakFloor);
  g.box(MID_X - sc(10), FLOOR1, sc(46), MID_X + sc(10), FLOOR1, D - 5, goldTrim);
  g.box(MID_X - sc(8), FLOOR1, sc(46), MID_X + sc(8), FLOOR1, D - 5, carpetCrimson);

  // 2. Symmetrical South Ceremonial Stone Portico, 8-Step Grand Approach Stair & 2F Stone Balcony
  const px0 = MID_X - sc(20);
  const px1 = MID_X + sc(20);
  const pz0 = D;
  const pz1 = D + sc(11);

  g.box(px0, 2, pz0, px1, FLOOR1 - 1, pz1, plinthMid);
  g.box(px0, FLOOR1, pz0, px1, FLOOR1, pz1, stoneB);
  g.box(px0, FLOOR1, pz1 - 2, px1, FLOOR1, pz1, trimCream);

  // Symmetrical 8-step South ceremonial stone staircase (y=2 -> y=10)
  for (let i = 0; i < 8; i += 1) {
    const sy = 3 + i;
    const szEnd = pz1 + (8 - i) * 3;
    g.box(MID_X - sc(18), 2, pz1 + 1, MID_X + sc(18), sy, szEnd, stoneB);
    g.box(MID_X - sc(18), sy, szEnd - 1, MID_X + sc(18), sy, szEnd, trimCream);
  }

  // Flanking stone stair cheek walls & wrought-iron brazier pedestals
  for (const side of [-1, 1]) {
    const cx0 = side < 0 ? MID_X - sc(22) : MID_X + sc(19);
    const cx1 = cx0 + 5;
    g.box(cx0, 2, pz1 + 1, cx1, FLOOR1 + 3, pz1 + 25, stoneA);
    g.box(cx0, FLOOR1 + 4, pz1 + 1, cx1, FLOOR1 + 5, pz1 + 25, trimCream);
    g.box(cx0, 2, pz1 + 22, cx1, FLOOR1 + 8, pz1 + 27, plinthMid);
    g.box(cx0, FLOOR1 + 8, pz1 + 22, cx1, FLOOR1 + 9, pz1 + 27, trimCream);
    const lx = cx0 + 1;
    const lz = pz1 + 23;
    g.box(lx, FLOOR1 + 10, lz, lx + 2, FLOOR1 + 13, lz + 2, ironDark);
    g.box(lx, FLOOR1 + 14, lz, lx + 2, FLOOR1 + 17, lz + 2, PAL.lampGlow, 'emissive_lamp');
    g.box(lx, FLOOR1 + 18, lz, lx + 2, FLOOR1 + 19, lz + 2, goldTrim);
  }

  // 4 Portico stone arcade columns rising solidly from 1F terrace to 2F balcony slab
  const pierXs = [px0, MID_X - sc(11), MID_X + sc(10), px1 - 5];
  for (const bx of pierXs) {
    g.box(bx, FLOOR1 + 1, pz1 - 5, bx + 5, FLOOR2 - 3, pz1, stoneA);
    g.box(bx, FLOOR1 + 1, pz1 - 5, bx + 5, FLOOR1 + 5, pz1, trimCream);
    g.box(bx, FLOOR2 - 6, pz1 - 5, bx + 5, FLOOR2 - 3, pz1, trimCream);
  }
  g.box(px0, FLOOR2 - 10, pz1 - 5, px1, FLOOR2 - 3, pz1, stoneA);
  g.clearBox(MID_X - sc(7), FLOOR1 + 1, pz1 - 5, MID_X + sc(9), FLOOR2 - 8, pz1);
  g.clearBox(px0 + 6, FLOOR1 + 1, pz1 - 5, MID_X - sc(12), FLOOR2 - 10, pz1);
  g.clearBox(MID_X + sc(14), FLOOR1 + 1, pz1 - 5, px1 - 6, FLOOR2 - 10, pz1);
  for (const sx of [px0, px1 - 5]) {
    g.box(sx, FLOOR2 - 6, pz0, sx + 5, FLOOR2 - 3, pz1 - 5, stoneB);
  }

  // Corbelled 2F South Stone Balcony deck
  g.box(px0 - 2, FLOOR2 - 2, pz0, px1 + 2, FLOOR2, pz1 + 2, stoneA);
  g.box(px0 - 2, FLOOR2, pz1, px1 + 2, FLOOR2, pz1 + 2, trimCream);

  // 2F Balcony pierced stone balustrade & corner lanterns
  g.box(px0, FLOOR2 + 1, pz1, px1, FLOOR2 + 3, pz1 + 1, stoneB);
  g.box(px0, FLOOR2 + 13, pz1, px1, FLOOR2 + 14, pz1 + 1, trimCream);
  for (let x = px0; x <= px1; x += 6) {
    g.box(x, FLOOR2 + 3, pz1, x + 2, FLOOR2 + 13, pz1 + 1, stoneA);
  }
  for (const sx of [px0, px1 - 1]) {
    g.box(sx, FLOOR2 + 1, pz0 + 1, sx + 1, FLOOR2 + 3, pz1, stoneB);
    g.box(sx, FLOOR2 + 13, pz0 + 1, sx + 1, FLOOR2 + 14, pz1, trimCream);
    for (let z = pz0 + 3; z <= pz1 - 3; z += 6) {
      g.box(sx, FLOOR2 + 3, z, sx + 1, FLOOR2 + 13, z + 2, stoneA);
    }
  }
  for (const sx of [px0, px1 - 2]) {
    g.box(sx, FLOOR2 + 15, pz1 - 1, sx + 2, FLOOR2 + 19, pz1 + 1, PAL.lampGlow, 'emissive_lamp');
    g.box(sx, FLOOR2 + 20, pz1 - 1, sx + 2, FLOOR2 + 21, pz1 + 1, goldTrim);
  }

  // 3. East Wing 8-Step Side Entry Stair (y=2 -> y=10)
  for (let i = 0; i < 8; i += 1) {
    const sy = 3 + i;
    const sxEnd = B + (8 - i) * 3;
    g.box(B + 1, 2, sc(52), sxEnd, sy, sc(68), stoneB);
    g.box(sxEnd - 1, sy, sc(52), sxEnd, sy, sc(68), trimCream);
  }

  // 4. Perimeter Walls: 1F Dressed Ashlar & 2F Half-Timbered Warm Plaster
  const wallT = 5;
  g.box(A, FLOOR1 + 1, D - wallT + 1, B, FLOOR2 - 1, D, stoneA);
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, C + wallT - 1, stoneA);
  g.box(A, FLOOR1 + 1, C, A + wallT - 1, FLOOR2 - 1, D, stoneB);
  g.box(B - wallT + 1, FLOOR1 + 1, C, B, FLOOR2 - 1, D, stoneB);

  g.box(A, FLOOR2 + 1, D - wallT + 1, B, PLATE, D, plasterWarm);
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + wallT - 1, plasterWarm);
  g.box(A, FLOOR2 + 1, C, A + wallT - 1, PLATE, D, plasterWarm);
  g.box(B - wallT + 1, FLOOR2 + 1, C, B, PLATE, D, plasterWarm);

  // ArchitecturalRelief stepped piers & arched portals
  const stampS = wallFrame(g, 'front', D);
  const stampN = wallFrame(g, 'rear', C);
  const stampW = wallFrame(g, 'left', A);
  const stampE = wallFrame(g, 'right', B);

  for (const px of [sc(28), sc(116)]) {
    steppedPier(stampS, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinMid, trim: trimCream });
    steppedPier(stampN, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinMid, trim: trimCream });
  }
  for (const pz of [sc(30), sc(84)]) {
    steppedPier(stampW, { center: pz, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinMid, trim: trimCream });
  }
  steppedPier(stampE, { center: sc(82), base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: quoinMid, trim: trimCream });

  archRing(stampS, {
    center: MID_X,
    spring: FLOOR1 + sc(16),
    radius: DOOR_HALF_W,
    thickness: 4,
    depth: 3,
    stone: trimCream,
    joint: quoinMid,
    key: goldTrim,
  });
  archRing(stampS, {
    center: MID_X,
    spring: FLOOR2 + sc(16),
    radius: sc(9),
    thickness: 3,
    depth: 2,
    stone: trimCream,
    joint: mahoganyDark,
    key: goldTrim,
  });
  archRing(stampE, {
    center: sc(60),
    spring: FLOOR1 + sc(16),
    radius: sc(8),
    thickness: 3,
    depth: 2,
    stone: trimCream,
    joint: quoinMid,
    key: goldTrim,
  });

  // Horizontal mahogany stringers & top wall-plate beams on 2F
  for (const by of [FLOOR2 + 1, FLOOR2 + sc(17), PLATE - 2]) {
    g.box(A, by, D - wallT + 1, B, by + 2, D, mahoganyDark);
    g.box(A, by, C, B, by + 2, C + wallT - 1, mahoganyDark);
    g.box(A, by, C, A + wallT - 1, by + 2, D, mahoganyDark);
    g.box(B - wallT + 1, by, C, B, by + 2, D, mahoganyDark);
  }
  for (let x = A; x <= B; x += 26) {
    const px = Math.min(x, B - 2);
    g.box(px, FLOOR2 + 1, D - wallT + 1, px + 2, PLATE, D, mahoganyDark);
    g.box(px, FLOOR2 + 1, C, px + 2, PLATE, C + wallT - 1, mahoganyDark);
  }
  for (let z = C; z <= D; z += 26) {
    const pz = Math.min(z, D - 2);
    g.box(A, FLOOR2 + 1, pz, A + wallT - 1, PLATE, pz + 2, mahoganyDark);
    g.box(B - wallT + 1, FLOOR2 + 1, pz, B, PLATE, pz + 2, mahoganyDark);
  }

  // Projecting dressed stone belt course at FLOOR2
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2, C, trimCream);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2, D + 2, trimCream);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2, D + 2, trimCream);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2, D + 2, trimCream);

  // Corner stepped masonry buttresses
  for (const [bx, bz] of [[A - 3, C - 3], [A - 3, D - 2], [B - 2, D - 2]]) {
    g.box(bx, 2, bz, bx + 5, FLOOR1, bz + 5, plinthDark);
    g.box(bx, FLOOR1 + 1, bz, bx + 5, FLOOR2 - 1, bz + 5, quoinMid);
  }

  // Carved Stone Arch Trim & Wrought-Iron Sconces around South Main Portal
  for (const side of [-1, 1]) {
    const sx = MID_X + side * (DOOR_HALF_W + 6);
    g.box(sx, FLOOR1 + sc(17), D + 1, sx + 2, FLOOR1 + sc(19), D + 3, ironDark);
    g.box(sx, FLOOR1 + sc(20), D + 1, sx + 2, FLOOR1 + sc(22), D + 3, PAL.lampGlow, 'emissive_lamp');
  }

  // 5. 2F Floor Slab & Continuous 27-Step Interior Grand Oak Staircase (levels_disconnected = 0)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5, mahoganyMid);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2, D - 5, oakFloor);
  g.box(MID_X - sc(8), FLOOR2, sc(52), MID_X + sc(8), FLOOR2, D - 5, goldTrim);
  g.box(MID_X - sc(6), FLOOR2, sc(52), MID_X + sc(6), FLOOR2, D - 5, carpetCrimson);

  // Carve generous stairwell opening along North wall (x = 54..134, z = 42..62)
  const stX0 = sc(34); // 54
  const stZ0 = sc(26); // 42
  const stZ1 = sc(39); // 62
  g.clearBox(stX0, FLOOR2 - 2, stZ0, stX0 + 80, PLATE - 3, stZ1);

  for (let i = 0; i < 27; i += 1) {
    const sx0 = stX0 + i * 3;
    const sx1 = sx0 + 2;
    const sy = FLOOR1 + (i + 1) * 2; // 12..64
    g.box(sx0, FLOOR1 + 1, stZ0, sx1, sy - 1, stZ1, stoneB);
    g.box(sx0, sy, stZ0, sx1, sy, stZ1, oakLight);
    g.box(sx0, sy, stZ0 + 5, sx1, sy, stZ1 - 5, carpetCrimson);
    g.box(sx0, sy + 1, stZ1, sx1, sy + 8, stZ1, mahoganyDark);
    g.box(sx0, sy + 9, stZ1, sx1, sy + 9, stZ1, goldTrim);
  }

  // 2F Stairwell Protective Mahogany Balustrade seated outside cutout
  const balZ = stZ1 + 1;
  g.box(stX0 - 2, FLOOR2 + 1, balZ, stX0 + 80, FLOOR2 + 3, balZ + 1, mahoganyDark);
  g.box(stX0 - 2, FLOOR2 + 13, balZ, stX0 + 80, FLOOR2 + 14, balZ + 1, goldTrim);
  for (let x = stX0 - 2; x <= stX0 + 80; x += 8) {
    g.box(x, FLOOR2 + 3, balZ, x + 2, FLOOR2 + 13, balZ + 1, mahoganyMid);
  }
  g.box(stX0 - 2, FLOOR2 + 1, stZ0, stX0 - 1, FLOOR2 + 3, balZ + 1, mahoganyDark);
  g.box(stX0 - 2, FLOOR2 + 13, stZ0, stX0 - 1, FLOOR2 + 14, balZ + 1, goldTrim);
  for (let z = stZ0; z <= stZ1; z += 6) {
    g.box(stX0 - 2, FLOOR2 + 3, z, stX0 - 1, FLOOR2 + 13, z + 2, mahoganyMid);
  }

  // 6. Steep Blue-Slate Gable Roof, Triangular Half-Timber Gables & Front Dormers
  const overhang = 5;
  const rx0 = A - overhang;
  const rx1 = B + overhang;
  const rz0 = C - overhang;
  const rz1 = D + overhang;
  const ridgeZ = Math.floor((C + D) / 2);
  const halfSpan = Math.max(ridgeZ - rz0, rz1 - ridgeZ);
  const peakH = sc(34); // 54

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = PLATE + Math.round((halfSpan - dz) * (peakH / halfSpan));
    const slopeMat = ((dz >> 1) & 1) === 0 ? slateA : slateB;
    for (const z of [ridgeZ - dz, ridgeZ + dz]) {
      if (z < rz0 || z > rz1) continue;
      g.box(rx0, ry - 1, z, rx1, ry + 2, z, slopeMat);
      g.box(rx0, ry - 1, z, rx0 + 2, ry + 2, z, mahoganyDark);
      g.box(rx1 - 2, ry - 1, z, rx1, ry + 2, z, mahoganyDark);
      if (dz <= 2) {
        g.box(rx0 + 3, ry + 2, z, rx1 - 3, ry + 2, z, goldTrim);
      }
    }
  }

  for (let y = PLATE + 1; y <= PLATE + peakH; y += 1) {
    const frac = 1 - (y - PLATE) / peakH;
    const spanZ = Math.max(0, Math.floor(frac * (D - C) * 0.5));
    const gz0 = ridgeZ - spanZ;
    const gz1 = ridgeZ + spanZ;
    if (gz1 < gz0) continue;
    const mat = y % 16 === 0 ? mahoganyDark : plasterWarm;
    g.box(A, y, gz0, A + 3, y, gz1, mat);
    g.box(B - 3, y, gz0, B, y, gz1, mat);
    g.box(A, y, ridgeZ - 2, A + 3, y, ridgeZ + 2, mahoganyDark);
    g.box(B - 3, y, ridgeZ - 2, B, y, ridgeZ + 2, mahoganyDark);
  }

  // Two South Gabled Dormer Windows
  for (const dx of [sc(44), sc(100)]) {
    g.box(dx - 10, PLATE + 6, D - 16, dx + 10, PLATE + 26, D - 2, plasterWarm);
    g.box(dx - 10, PLATE + 6, D - 16, dx - 8, PLATE + 26, D - 2, mahoganyDark);
    g.box(dx + 8, PLATE + 6, D - 16, dx + 10, PLATE + 26, D - 2, mahoganyDark);
    for (let s = 0; s <= 10; s += 1) {
      g.box(dx - 11 + s, PLATE + 26 + s, D - 19, dx + 11 - s, PLATE + 28 + s, D, s === 10 ? slateRidge : slateA);
    }
    g.box(dx - 5, PLATE + 11, D - 3, dx + 5, PLATE + 21, D - 2, PAL.windowWarm, 'emissive_lamp');
  }

  // 7. Engaged Northeast Octagonal Corner Turret & Steep Conical Blue-Slate Spire
  const cx = TURRET_CX;
  const cz = TURRET_CZ;
  const rOut = TURRET_R; // 21
  const rIn = rOut - 5; // 16
  const eaveY = PLATE + sc(20); // 150
  const inOctagon = (dx, dz, rad) => {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return ax <= rad && az <= rad && ax + az <= Math.round(rad * 1.42);
  };

  for (let y = 0; y <= eaveY; y += 1) {
    const bandMat = y <= 3 ? plinthDark : y <= FLOOR1 ? plinthMid : (Math.abs(y - FLOOR2) <= 1 || y >= eaveY - 3) ? trimCream : (Math.floor(y / 5) % 2 === 0 ? stoneA : stoneB);
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        const isWall = y <= FLOOR1 || Math.abs(y - FLOOR2) <= 1 || y >= eaveY - 3 || !inOctagon(dx, dz, rIn);
        if (!isWall) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (gx >= 1 && gx < GRID_W - 1 && gz >= 1 && gz < GRID_D - 1) {
          g.set(gx, y, gz, bandMat);
        }
      }
    }
  }

  const spireH = sc(38); // 61
  for (let s = 0; s <= spireH; s += 1) {
    const rad = Math.max(2, Math.round((rOut + 3) * (1 - s / spireH)));
    const y = eaveY + 1 + s;
    if (y >= GRID_H - 12) break;
    const mat = ((s >> 1) & 1) === 0 ? slateA : slateB;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (!inOctagon(dx, dz, rad)) continue;
        if (rad > 3 && inOctagon(dx, dz, rad - 3)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (gx >= 1 && gx < GRID_W - 1 && gz >= 1 && gz < GRID_D - 1) {
          g.set(gx, y, gz, mat);
        }
      }
    }
  }
  const finY = Math.min(GRID_H - 12, eaveY + spireH);
  g.box(cx - 2, finY - 3, cz - 2, cx + 2, finY + 4, cz + 2, bronzeMid);
  g.box(cx - 2, finY + 5, cz - 2, cx + 2, finY + 10, cz + 2, goldTrim);
  g.box(cx + 3, finY + 4, cz, cx + 10, finY + 9, cz + 1, goldTrim);

  // 8. Dual Masonry Chimneys & Great Hall Glowing Hearth
  g.box(A - 8, 0, sc(54), A, FLOOR1, sc(66), plinthDark);
  g.box(A - 8, FLOOR1 + 1, sc(54), A, sc(111), sc(66), stoneB);
  g.box(A - 10, sc(112), sc(53), A + 2, sc(114) + 1, sc(67), trimCream);

  g.box(A + 5, FLOOR1 + 1, sc(53), A + 11, FLOOR1 + sc(16), sc(67), stoneA);
  g.box(A + 5, FLOOR1 + sc(16), sc(53), A + 13, FLOOR1 + sc(18), sc(67), trimCream);
  g.clearBox(A + 5, FLOOR1 + 3, sc(56), A + 11, FLOOR1 + sc(13), sc(64));
  g.box(A + 5, FLOOR1 + 3, sc(57), A + 8, FLOOR1 + 6, sc(63), PAL.emberGlow, 'emissive_lamp');
  for (let z = sc(57); z <= sc(63); z += 3) {
    g.box(A + 10, FLOOR1 + 3, z, A + 10, FLOOR1 + 8, z, ironDark);
  }

  g.box(B, 0, sc(68), B + 6, FLOOR1, sc(78), plinthDark);
  g.box(B, FLOOR1 + 1, sc(68), B + 6, sc(109), sc(78), stoneB);
  g.box(B - 2, sc(110), sc(67), B + 8, sc(112) + 1, sc(79), trimCream);

  // 9. Arched Stained-Glass Windows (`glassPanes = 20`)
  for (const wx of [sc(36), sc(108)]) {
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR1 + sc(10), halfW: sc(4), height: sc(15), tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(14), tint: PAL.windowAmber, trimMat: mahoganyDark }, isLod1);
  }
  for (const wx of [sc(56), sc(88)]) {
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: sc(3), height: sc(13), tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wx of [sc(44), MID_X, sc(98)]) {
    buildArchedWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(14), tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wz of [sc(38), sc(78)]) {
    buildArchedWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR1 + sc(10), halfW: sc(4), height: sc(14), tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
    buildArchedWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(14), tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wz of [sc(48), sc(76)]) {
    buildArchedWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(14), tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  buildArchedWindow(g, paneRecords, { face: 'east', plane: cx + rOut - 2, centerU: cz, y0: FLOOR2 + sc(12), halfW: 3, height: sc(11), tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'north', plane: cz - rOut + 2, centerU: cx, y0: FLOOR2 + sc(12), halfW: 3, height: sc(11), tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'east', plane: cx + rOut - 2, centerU: cz, y0: PLATE + 6, halfW: 3, height: sc(10), tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'north', plane: cz - rOut + 2, centerU: cx, y0: PLATE + 6, halfW: 3, height: sc(10), tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
  paneRecords.push({
    x: MID_X,
    y: PLATE + sc(14),
    z: D - 2,
    w: 0.6,
    h: 1.0,
    rotation: [0, 0, 0],
    tint: PAL.windowAmber,
  });

  // 10. Heraldic Lord's Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: MID_X - sc(20), y: FLOOR2 - sc(14), z: D + sc(12), w: 0.9, h: 2.2, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: MID_X + sc(20), y: FLOOR2 - sc(14), z: D + sc(12), w: 0.9, h: 2.2, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: MID_X - sc(15), y: FLOOR2 + sc(18), z: D + 2, w: 0.8, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerNavy },
    { x: MID_X + sc(15), y: FLOOR2 + sc(18), z: D + 2, w: 0.8, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerNavy },
    { x: sc(44), y: FLOOR2 - sc(14), z: C + 6, w: 1.0, h: 2.0, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: sc(98), y: FLOOR2 - sc(14), z: C + 6, w: 1.0, h: 2.0, rotation: [0, 0, 0], tint: PAL.bannerNavy },
  );

  // 11. Interior Furnishings & Nocturnal Chandeliers (LOD0 full detail)
  if (!isLod1) {
    // 1F Grand Mahogany Banquet & Council Table
    g.box(sc(50), FLOOR1 + sc(7), sc(54), sc(88), FLOOR1 + sc(8), sc(64), mahoganyMid);
    g.box(sc(50), FLOOR1 + sc(8), sc(58), sc(88), FLOOR1 + sc(8) + 1, sc(60), carpetCrimson);
    for (const lx of [sc(52), sc(69), sc(86)]) {
      g.box(lx, FLOOR1 + 1, sc(55), lx + 3, FLOOR1 + sc(6), sc(63), mahoganyDark);
    }
    for (const cxLamp of [sc(58), sc(70), sc(82)]) {
      g.box(cxLamp, FLOOR1 + sc(9), sc(59), cxLamp + 1, FLOOR1 + sc(11), sc(59) + 1, goldTrim);
      g.box(cxLamp, FLOOR1 + sc(12), sc(59), cxLamp + 1, FLOOR1 + sc(13), sc(59) + 1, PAL.lampGlow, 'emissive_lamp');
    }

    // 1F East Wing Steward Tax Ledger Desk & Locked Treasury Chests
    g.box(sc(102), FLOOR1 + 1, sc(68), sc(114), FLOOR1 + sc(6), sc(74), mahoganyDark);
    g.box(sc(102), FLOOR1 + sc(7), sc(68), sc(114), FLOOR1 + sc(7) + 1, sc(74), mahoganyMid);
    g.box(sc(105), FLOOR1 + sc(8), sc(70), sc(111), FLOOR1 + sc(8) + 1, sc(72), parchmentMat);
    for (const czChest of [sc(77), sc(82)]) {
      g.box(sc(106), FLOOR1 + 1, czChest, sc(115), FLOOR1 + sc(5), czChest + 6, mahoganyDark);
      g.box(sc(106), FLOOR1 + sc(6), czChest, sc(115), FLOOR1 + sc(6) + 1, czChest + 6, goldTrim);
    }

    // 1F Great Hall Suspended Iron & Warm Lamp Chandelier
    const chZ = sc(58);
    g.box(MID_X - 1, FLOOR2 - 21, chZ, MID_X + 1, FLOOR2 - 2, chZ + 1, ironDark);
    g.box(MID_X - 9, FLOOR2 - 21, chZ - 8, MID_X + 9, FLOOR2 - 19, chZ + 9, bronzeMid);
    g.clearBox(MID_X - 6, FLOOR2 - 21, chZ - 5, MID_X + 6, FLOOR2 - 19, chZ + 6);
    g.box(MID_X - 9, FLOOR2 - 21, chZ, MID_X + 9, FLOOR2 - 19, chZ + 1, bronzeMid);
    g.box(MID_X - 1, FLOOR2 - 21, chZ - 8, MID_X + 1, FLOOR2 - 19, chZ + 9, bronzeMid);
    for (const [lx, lz] of [[MID_X - 9, chZ], [MID_X + 9, chZ], [MID_X, chZ - 8], [MID_X, chZ + 9]]) {
      g.box(lx, FLOOR2 - 18, lz, lx + 1, FLOOR2 - 16, lz + 1, PAL.lampGlow, 'emissive_lamp');
    }

    // 2F Lord's Study & Council Decree Desk
    g.box(sc(60), FLOOR2 + 1, sc(56), sc(84), FLOOR2 + sc(6), sc(66), mahoganyDark);
    g.box(sc(60), FLOOR2 + sc(7), sc(56), sc(84), FLOOR2 + sc(7) + 1, sc(66), mahoganyMid);
    g.box(sc(66), FLOOR2 + sc(8), sc(59), sc(78), FLOOR2 + sc(8) + 1, sc(63), parchmentMat);
    g.box(sc(80), FLOOR2 + sc(8), sc(58), sc(81) + 1, FLOOR2 + sc(10), sc(59) + 1, PAL.lampGlow, 'emissive_lamp');

    // 2F West Study Tall Archive Bookshelves
    g.box(sc(24), FLOOR2 + 1, sc(48), sc(29), FLOOR2 + sc(22), sc(80), mahoganyDark);
    for (let sy = FLOOR2 + 5; sy <= FLOOR2 + sc(19); sy += 9) {
      g.box(sc(26), sy, sc(50), sc(29), sy + 5, sc(60), bannerCrimson);
      g.box(sc(26), sy, sc(62), sc(29), sy + 5, sc(70), bannerNavy);
      g.box(sc(26), sy, sc(72), sc(29), sy + 5, sc(78), goldTrim);
    }

    // 2F East Suite Lord's Canopy State Bed
    g.box(sc(102), FLOOR2 + 1, sc(54), sc(118), FLOOR2 + sc(4), sc(70), mahoganyDark);
    g.box(sc(102), FLOOR2 + sc(5), sc(54), sc(118), FLOOR2 + sc(6), sc(70), carpetCrimson);
    g.box(sc(104), FLOOR2 + sc(7), sc(55), sc(116), FLOOR2 + sc(8), sc(59), parchmentMat);
    for (const [bx, bz] of [[sc(102), sc(54)], [sc(117), sc(54)], [sc(102), sc(69)], [sc(117), sc(69)]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 2, FLOOR2 + sc(20), bz + 2, mahoganyDark);
    }
    g.box(sc(102), FLOOR2 + sc(20), sc(54), sc(118), FLOOR2 + sc(21) + 1, sc(70), bannerCrimson);

    // 2F Hanging Chandelier
    const ch2Z = sc(60);
    g.box(A + 5, PLATE - 3, ch2Z, B - 5, PLATE - 1, ch2Z + 1, mahoganyDark);
    g.box(MID_X - 1, PLATE - 18, ch2Z, MID_X + 1, PLATE - 3, ch2Z + 1, ironDark);
    g.box(MID_X - 8, PLATE - 18, ch2Z - 7, MID_X + 8, PLATE - 16, ch2Z + 8, goldTrim);
    g.clearBox(MID_X - 5, PLATE - 18, ch2Z - 4, MID_X + 5, PLATE - 16, ch2Z + 5);
    g.box(MID_X - 8, PLATE - 18, ch2Z, MID_X + 8, PLATE - 16, ch2Z + 1, goldTrim);
    g.box(MID_X - 1, PLATE - 18, ch2Z - 7, MID_X + 1, PLATE - 16, ch2Z + 8, goldTrim);
    for (const [lx, lz] of [[MID_X - 8, ch2Z], [MID_X + 8, ch2Z], [MID_X, ch2Z - 7], [MID_X, ch2Z + 8]]) {
      g.box(lx, PLATE - 15, lz, lx + 1, PLATE - 13, lz + 1, PAL.lampGlow, 'emissive_lamp');
    }
  }

  // 12. Carve All Primary & Secondary Portals Cleanly (zero glass in passages)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - wallT - 2, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 5);
  g.clearBox(B - wallT - 2, FLOOR1 + 1, sc(53), B + 5, FLOOR1 + sc(24), sc(67));
  g.clearBox(MID_X - sc(9), FLOOR2 + 1, D - wallT - 2, MID_X + sc(9), FLOOR2 + sc(24), D + 5);
  g.clearBox(B - 8, FLOOR2 + 1, C + 6, B + 5, FLOOR2 + sc(22), C + 22);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,13.875,10.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.104,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.104,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":4.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.883,"z":-2.0053,"hx":2.642,"hz":2.3323,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.883,"z":2.3523,"hx":2.642,"hz":1.9853,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.662,"z":0,"hx":2.863,"hz":4.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.883,"z":0,"hx":2.642,"hz":4.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9442,0,-2.0053],[1.2978,0,-2.0053]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.883,0,-0.6059],[2.883,0,1.1611]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9442,4.2,0],[1.2978,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.883,0,-2.0053]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.883,0,2.3523]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.662,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.883,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.104,"z":0,"hx":2.421,"hz":4.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.441,"z":-2.3523,"hx":3.084,"hz":1.9853,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.441,"z":2.0053,"hx":3.084,"hz":2.3323,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.104,"z":0,"hx":2.421,"hz":4.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.441,"z":0,"hx":3.084,"hz":4.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.6514,0,-2.3523],[0.5906,0,-2.3523]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.441,0,-1.1611],[2.441,0,0.6059]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.6514,4.2,0],[0.5906,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.104,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.441,0,-2.3523]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.441,0,2.0053]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.104,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.441,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
