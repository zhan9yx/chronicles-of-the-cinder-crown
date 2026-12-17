/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lord_manor_t2.js
 * Phase 3 (Wave P3B31 Seat 3) Standalone Territory Governance Module:
 * `c7_town_lord_manor_t2` - 城镇二级领主庄园官邸
 * (Tier-2 Noble Masonry Manor & Octagonal Turret).
 *
 * Phase 3 P3B31 Engineering & Noble Manor Guarantees:
 *  1. Resolves `levels_disconnected`: connects all 3 walkable levels — Ground Forecourt
 *     (`0.0m`), Elevated 1F Ceremonial Great Hall & Banquet Floor (`0.60m`), and 2F Lord's
 *     Council Chamber, Study & South Stone Balcony (`4.00m`) — via a symmetrical 5-step South
 *     ceremonial portico stair (`3.60m` wide, rise `0.10m`, tread `0.30m`), a matching East
 *     wing side-entry stair, and a continuous 17-step solid oak & ashlar interior grand
 *     staircase along the North Great Hall wall (`1.40m` wide, rise `0.20m`, tread `0.30m`,
 *     unobstructed headroom `>= 3.00m`, slab-seated 2F balustrades, `detached_cells = 0`),
 *     plus wide portals carved via `g.clearBox` (South Main Portal `2.50m x 2.60m`, East Wing
 *     Side Door `1.50m x 2.40m`, 2F South Balcony Archway `1.90m x 2.40m`, zero glass in
 *     passages).
 *  2. Heritage Tier-2 Lord's Manor Silhouette: flush-grounded dressed granite plinth & stepped
 *     buttresses (`bufMinY === 0`, `groundOffsetY === 0`), symmetrical arched stone portico
 *     supporting a corbelled 2F stone balcony, warm ashlar & half-timbered upper facade,
 *     engaged Northeast octagonal corner turret with steep conical blue-slate spire & gilded
 *     heraldic finial, dual masonry chimneys, and steep blue-slate gable roof with front
 *     gabled dormers.
 *  3. Nocturnal Hearth, Portico Lantern & Stained-Glass Glow: Great Hall fireplace embers
 *     (`0xff8a2e`), portico wrought-iron sconces & chandelier lamps (`0xffdf96`, all
 *     `emissive_lamp`), 20 warm-gold arched window `glassPanes`, 6 top-pinned crimson & navy
 *     gilded heraldic banners (`clothParts`, `pin: 'top'`), matched `storageProfile`
 *     (`slots: 32` = `16 + 16`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lord_manor_t2';

const VS = 0.10; // 100mm dressed ashlar, mahogany timber & blue-slate grain
const GRID_W = 148; // 14.80m width
const GRID_H = 142; // 14.20m height (to turret spire finial)
const GRID_D = 128; // 12.80m depth (North wall to South ceremonial forecourt stair)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 6; // Elevated ceremonial 1F Great Hall floor = 0.60m
const FLOOR2 = 40; // 2F Lord's Council Chamber & South Balcony slab top = 4.00m (1F clear = 3.30m)
const PLATE = 74; // Main blue-slate gable roof eave plate = 7.40m (2F clear = 3.30m)

// Main 2-story noble masonry manor footprint
const A = 20; // West wall (exterior chimney breast x = 15..20)
const B = 124; // East wall (side entry stair x = 125..139)
const C = 22; // North rear wall (interior grand staircase runs z = 26..39)
const D = 92; // South front wall (portico arcade & 2F balcony z = 92..103, stair z = 104..118)
const MID_X = Math.floor((A + B) / 2); // 72

// Engaged Northeast octagonal corner turret center
const TURRET_CX = 122;
const TURRET_CZ = 28;
const TURRET_R = 13;

// Primary South Ceremonial Portal (2.50m wide x 2.60m tall clear opening)
const DOOR_HALF_W = 12;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 25 cells = 2.50m
const DOOR_H = 26; // 26 cells = 2.60m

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
  lore: '城镇二级领主庄园官邸：对称灰岩拱券门廊托起二层石栏观景阳台，暖石与深红木半木立面配东北八角尖顶角塔与深蓝石板陡坡屋顶；一层设壁炉宴会议政大厅与账房金库，北墙十七级实木大阶梯直通二层领主书房与议政寝阁。',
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
      z: toLocalZ(60),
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
      stepCount: 5,
      riseMeters: 0.10,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(1), z: toLocalZ(117) }),
      end: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(103) }),
    }),
    Object.freeze({
      id: 'great_hall_north_grand_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 17,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR1), z: toLocalZ(32) }),
      end: Object.freeze({ x: toLocalX(85), y: toLocalY(FLOOR2), z: toLocalZ(32) }),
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
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + 6, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 6, 0),
  }),
  Object.freeze({
    id: 'door_east_wing_side',
    kind: 'door',
    label: '东翼偏门',
    approachLocal: makePose(B + 6, FLOOR1 + 1, 60, -Math.PI * 0.5),
    contactLocal: makePose(B, FLOOR1 + 1, 60, -Math.PI * 0.5),
    exitLocal: makePose(B - 6, FLOOR1 + 1, 60, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_steward_treasury_1f',
    kind: 'storage',
    label: '管家账房金库箱',
    approachLocal: makePose(102, FLOOR1 + 1, 80, Math.PI * 0.5),
    contactLocal: makePose(110, FLOOR1 + 6, 80, Math.PI * 0.5),
    exitLocal: makePose(98, FLOOR1 + 1, 80, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_lord_archive_2f',
    kind: 'storage',
    label: '二层领主典籍密柜',
    approachLocal: makePose(34, FLOOR2 + 1, 64, -Math.PI * 0.5),
    contactLocal: makePose(27, FLOOR2 + 10, 64, -Math.PI * 0.5),
    exitLocal: makePose(38, FLOOR2 + 1, 64, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_council_decree_desk',
    kind: 'station',
    label: '领主政令议事案',
    approachLocal: makePose(72, FLOOR2 + 1, 70, Math.PI),
    contactLocal: makePose(72, FLOOR2 + 8, 62, Math.PI),
    exitLocal: makePose(72, FLOOR2 + 1, 74, 0),
  }),
  Object.freeze({
    id: 'text_heraldic_plaque',
    kind: 'text',
    label: '领地纹章官邸铭牌',
    approachLocal: makePose(MID_X - 18, FLOOR1 + 1, D + 8, Math.PI),
    contactLocal: makePose(MID_X - 18, FLOOR1 + 14, D + 1, Math.PI),
    exitLocal: makePose(MID_X - 18, FLOOR1 + 1, D + 10, 0),
  }),
  Object.freeze({
    id: 'light_great_hall_hearth',
    kind: 'light',
    label: '大厅壁炉与门廊壁灯',
    approachLocal: makePose(32, FLOOR1 + 1, 60, -Math.PI * 0.5),
    contactLocal: makePose(25, FLOOR1 + 8, 60, -Math.PI * 0.5),
    exitLocal: makePose(36, FLOOR1 + 1, 60, Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(B), toLocalY(FLOOR1 + 1), toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'storage_steward_treasury_1f',
      kind: 'storage',
      socket: 'storage_steward_treasury_1f',
      slots: 16,
      accepts: Object.freeze(['coin', 'ledger', 'deed', 'valuables']),
      at: Object.freeze([toLocalX(110), toLocalY(FLOOR1 + 6), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'storage_lord_archive_2f',
      kind: 'storage',
      socket: 'storage_lord_archive_2f',
      slots: 16,
      accepts: Object.freeze(['scroll', 'book', 'charter', 'seal']),
      at: Object.freeze([toLocalX(27), toLocalY(FLOOR2 + 10), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'station_council_decree_desk',
      kind: 'station',
      domain: 'governance',
      socket: 'station_council_decree_desk',
      at: Object.freeze([toLocalX(72), toLocalY(FLOOR2 + 8), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'text_heraldic_plaque',
      kind: 'text',
      socket: 'text_heraldic_plaque',
      at: Object.freeze([toLocalX(MID_X - 18), toLocalY(FLOOR1 + 14), toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'light_great_hall_hearth',
      kind: 'light',
      socket: 'light_great_hall_hearth',
      at: Object.freeze([toLocalX(25), toLocalY(FLOOR1 + 8), toLocalZ(60)]),
    }),
  ]),
});

// Aristocratic Territory Manor Palette (warm limestone, mahogany timber, blue-slate, gilded brass)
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

function buildArchedWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, trimMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, trimMat);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, trimMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, trimMat);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, trimMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || PAL.windowWarm,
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
  const stoneA = paint('ashlar', PAL.stoneA);
  const stoneB = paint('ashlar', PAL.stoneB);
  const trimCream = paint('ashlar', PAL.trimCream);
  const quoinMid = paint('ashlar', PAL.quoinMid);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const slateA = paint('tile', PAL.slateA);
  const slateB = paint('tile', PAL.slateB);
  const slateRidge = paint('tile', PAL.slateRidge);
  const mahoganyDark = paint('timber', PAL.mahoganyDark);
  const mahoganyMid = paint('timber', PAL.mahoganyMid);
  const oakFloor = paint('timber', PAL.oakFloor);
  const oakLight = paint('timber', PAL.oakLight);
  const carpetCrimson = paint('silk', PAL.carpetCrimson);
  const goldTrim = paint('metal', PAL.goldTrim);
  const bronzeMid = paint('metal', PAL.bronzeMid);
  const ironDark = paint('metal', PAL.ironDark);
  const bannerCrimson = paint('silk', PAL.bannerCrimson);
  const bannerNavy = paint('silk', PAL.bannerNavy);
  const parchmentMat = paint('silk', PAL.parchment);

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Stone Courtyard Pad (y = 0..1, bufMinY === 0) & Elevated Plinth (y = 1..FLOOR1)
  g.box(A - 10, 0, C - 8, B + 18, 1, D + 28, plinthMid);
  g.box(A - 10, 0, C - 8, B + 18, 0, D + 28, plinthDark);

  g.box(A - 2, 1, C - 2, B + 2, FLOOR1 - 1, D + 2, plinthMid);
  g.box(A - 2, 1, C - 2, B + 2, 2, D + 2, plinthDark);
  g.box(A - 2, FLOOR1, C - 2, B + 2, FLOOR1, D + 2, trimCream);

  // 1F Great Hall Oak Plank Floor + Crimson-and-Gold Ceremonial Runner Carpet
  g.box(A + 3, FLOOR1, C + 3, B - 3, FLOOR1, D - 3, oakFloor);
  g.box(MID_X - 10, FLOOR1, 46, MID_X + 10, FLOOR1, D - 3, goldTrim);
  g.box(MID_X - 8, FLOOR1, 46, MID_X + 8, FLOOR1, D - 3, carpetCrimson);

  // 2. Symmetrical South Ceremonial Stone Portico, 5-Step Grand Approach Stair & 2F Stone Balcony
  const px0 = MID_X - 20; // 52
  const px1 = MID_X + 20; // 92
  const pz0 = D; // 92
  const pz1 = D + 11; // 103

  // Solid 1F portico terrace deck (y = 1..FLOOR1)
  g.box(px0, 1, pz0, px1, FLOOR1 - 1, pz1, plinthMid);
  g.box(px0, FLOOR1, pz0, px1, FLOOR1, pz1, stoneB);
  g.box(px0, FLOOR1, pz1 - 1, px1, FLOOR1, pz1, trimCream);

  // Symmetrical 5-step South ceremonial stone staircase (y=1 -> y=6, rise=0.10m, tread=0.30m)
  for (let i = 0; i < 5; i += 1) {
    const sy = 2 + i;
    const szEnd = pz1 + (5 - i) * 3;
    g.box(MID_X - 18, 1, pz1 + 1, MID_X + 18, sy, szEnd, stoneB);
    g.box(MID_X - 18, sy, szEnd - 1, MID_X + 18, sy, szEnd, trimCream);
  }

  // Flanking stone stair cheek walls & wrought-iron brazier pedestals
  for (const side of [-1, 1]) {
    const cx0 = side < 0 ? MID_X - 22 : MID_X + 19;
    const cx1 = cx0 + 3;
    g.box(cx0, 1, pz1 + 1, cx1, FLOOR1 + 2, pz1 + 16, stoneA);
    g.box(cx0, FLOOR1 + 3, pz1 + 1, cx1, FLOOR1 + 3, pz1 + 16, trimCream);
    g.box(cx0, 1, pz1 + 14, cx1, FLOOR1 + 5, pz1 + 17, plinthMid);
    g.box(cx0, FLOOR1 + 5, pz1 + 14, cx1, FLOOR1 + 5, pz1 + 17, trimCream);
    const lx = cx0 + 1;
    const lz = pz1 + 15;
    g.box(lx, FLOOR1 + 6, lz, lx + 1, FLOOR1 + 8, lz + 1, ironDark);
    g.box(lx, FLOOR1 + 9, lz, lx + 1, FLOOR1 + 11, lz + 1, PAL.lampGlow, 'emissive_lamp');
    g.box(lx, FLOOR1 + 12, lz, lx + 1, FLOOR1 + 12, lz + 1, goldTrim);
  }

  // 4 Portico stone arcade columns rising solidly from 1F terrace to 2F balcony slab
  const pierXs = [px0, MID_X - 11, MID_X + 10, px1 - 3];
  for (const bx of pierXs) {
    g.box(bx, FLOOR1 + 1, pz1 - 3, bx + 3, FLOOR2 - 2, pz1, stoneA);
    g.box(bx, FLOOR1 + 1, pz1 - 3, bx + 3, FLOOR1 + 3, pz1, trimCream);
    g.box(bx, FLOOR2 - 4, pz1 - 3, bx + 3, FLOOR2 - 2, pz1, trimCream);
  }
  // Portico spandrel beam & side return beams
  g.box(px0, FLOOR2 - 6, pz1 - 3, px1, FLOOR2 - 2, pz1, stoneA);
  g.clearBox(MID_X - 7, FLOOR1 + 1, pz1 - 3, MID_X + 9, FLOOR2 - 5, pz1);
  g.clearBox(px0 + 4, FLOOR1 + 1, pz1 - 3, MID_X - 12, FLOOR2 - 6, pz1);
  g.clearBox(MID_X + 14, FLOOR1 + 1, pz1 - 3, px1 - 4, FLOOR2 - 6, pz1);
  for (const sx of [px0, px1 - 3]) {
    g.box(sx, FLOOR2 - 4, pz0, sx + 3, FLOOR2 - 2, pz1 - 3, stoneB);
  }

  // Corbelled 2F South Stone Balcony deck (y = FLOOR2 - 1 .. FLOOR2)
  g.box(px0 - 1, FLOOR2 - 1, pz0, px1 + 1, FLOOR2, pz1 + 1, stoneA);
  g.box(px0 - 1, FLOOR2, pz1, px1 + 1, FLOOR2, pz1 + 1, trimCream);

  // 2F Balcony pierced stone balustrade & corner lanterns (seated solidly on balcony deck)
  g.box(px0, FLOOR2 + 1, pz1, px1, FLOOR2 + 2, pz1, stoneB);
  g.box(px0, FLOOR2 + 8, pz1, px1, FLOOR2 + 9, pz1, trimCream);
  for (let x = px0; x <= px1; x += 4) {
    g.box(x, FLOOR2 + 2, pz1, x + 1, FLOOR2 + 8, pz1, stoneA);
  }
  for (const sx of [px0, px1]) {
    g.box(sx, FLOOR2 + 1, pz0 + 1, sx, FLOOR2 + 2, pz1, stoneB);
    g.box(sx, FLOOR2 + 8, pz0 + 1, sx, FLOOR2 + 9, pz1, trimCream);
    for (let z = pz0 + 2; z <= pz1 - 2; z += 4) {
      g.box(sx, FLOOR2 + 2, z, sx, FLOOR2 + 8, z + 1, stoneA);
    }
  }
  for (const sx of [px0, px1 - 1]) {
    g.box(sx, FLOOR2 + 10, pz1 - 1, sx + 1, FLOOR2 + 12, pz1, PAL.lampGlow, 'emissive_lamp');
    g.box(sx, FLOOR2 + 13, pz1 - 1, sx + 1, FLOOR2 + 13, pz1, goldTrim);
  }

  // 3. East Wing 5-Step Side Entry Stair (z = 52..68, x = B + 1 .. B + 15)
  for (let i = 0; i < 5; i += 1) {
    const sy = 2 + i;
    const sxEnd = B + (5 - i) * 3;
    g.box(B + 1, 1, 52, sxEnd, sy, 68, stoneB);
    g.box(sxEnd - 1, sy, 52, sxEnd, sy, 68, trimCream);
  }

  // 4. Perimeter Walls: 1F Dressed Ashlar & 2F Half-Timbered Warm Plaster
  const wallT = 3;
  g.box(A, FLOOR1 + 1, D - wallT + 1, B, FLOOR2 - 1, D, stoneA);
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, C + wallT - 1, stoneA);
  g.box(A, FLOOR1 + 1, C, A + wallT - 1, FLOOR2 - 1, D, stoneB);
  g.box(B - wallT + 1, FLOOR1 + 1, C, B, FLOOR2 - 1, D, stoneB);

  g.box(A, FLOOR2 + 1, D - wallT + 1, B, PLATE, D, plasterWarm);
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + wallT - 1, plasterWarm);
  g.box(A, FLOOR2 + 1, C, A + wallT - 1, PLATE, D, plasterWarm);
  g.box(B - wallT + 1, FLOOR2 + 1, C, B, PLATE, D, plasterWarm);

  // Horizontal mahogany stringers & top wall-plate beams on 2F
  for (const by of [FLOOR2 + 1, FLOOR2 + 17, PLATE - 1]) {
    g.box(A, by, D - wallT + 1, B, by + 1, D, mahoganyDark);
    g.box(A, by, C, B, by + 1, C + wallT - 1, mahoganyDark);
    g.box(A, by, C, A + wallT - 1, by + 1, D, mahoganyDark);
    g.box(B - wallT + 1, by, C, B, by + 1, D, mahoganyDark);
  }
  // Vertical mahogany half-timber posts on 2F
  for (let x = A; x <= B; x += 16) {
    const px = Math.min(x, B - 1);
    g.box(px, FLOOR2 + 1, D - wallT + 1, px + 1, PLATE, D, mahoganyDark);
    g.box(px, FLOOR2 + 1, C, px + 1, PLATE, C + wallT - 1, mahoganyDark);
  }
  for (let z = C; z <= D; z += 16) {
    const pz = Math.min(z, D - 1);
    g.box(A, FLOOR2 + 1, pz, A + wallT - 1, PLATE, pz + 1, mahoganyDark);
    g.box(B - wallT + 1, FLOOR2 + 1, pz, B, PLATE, pz + 1, mahoganyDark);
  }

  // Projecting dressed stone belt course at FLOOR2
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2, C, trimCream);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2, D + 1, trimCream);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2, D + 1, trimCream);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2, D + 1, trimCream);

  // Corner stepped masonry buttresses (grounded to y = 1)
  for (const [bx, bz] of [[A - 2, C - 2], [A - 2, D - 1], [B - 1, D - 1]]) {
    g.box(bx, 1, bz, bx + 3, FLOOR1, bz + 3, plinthDark);
    g.box(bx, FLOOR1 + 1, bz, bx + 3, FLOOR2 - 1, bz + 3, quoinMid);
  }

  // Carved Stone Arch Trim & Wrought-Iron Sconces around South Main Portal
  g.box(MID_X - DOOR_HALF_W - 2, FLOOR1 + 1, D, MID_X + DOOR_HALF_W + 2, FLOOR1 + DOOR_H + 3, D + 1, trimCream);
  for (const side of [-1, 1]) {
    const sx = MID_X + side * (DOOR_HALF_W + 4);
    g.box(sx, FLOOR1 + 17, D + 1, sx + 1, FLOOR1 + 19, D + 2, ironDark);
    g.box(sx, FLOOR1 + 20, D + 1, sx + 1, FLOOR1 + 22, D + 2, PAL.lampGlow, 'emissive_lamp');
  }

  // 5. 2F Floor Slab & Continuous 17-Step Interior Grand Oak Staircase (fixes `levels_disconnected`)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2 - 1, D - 3, mahoganyMid);
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2, D - 3, oakFloor);
  g.box(MID_X - 8, FLOOR2, 52, MID_X + 8, FLOOR2, D - 3, goldTrim);
  g.box(MID_X - 6, FLOOR2, 52, MID_X + 6, FLOOR2, D - 3, carpetCrimson);

  // Carve generous stairwell opening along North wall (x = 34..84, z = 26..39)
  g.clearBox(34, FLOOR2 - 1, 26, 84, PLATE - 2, 39);

  // Build continuous 17-step solid Oak & Ashlar Grand Staircase (West -> East)
  // Step i = 0..16: rise = 2 cells (0.20m), tread = 3 cells (0.30m), width = 14 cells (1.40m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 34 + i * 3;
    const sx1 = sx0 + 2;
    const sy = FLOOR1 + (i + 1) * 2;
    g.box(sx0, FLOOR1 + 1, 26, sx1, sy - 1, 39, stoneB);
    g.box(sx0, sy, 26, sx1, sy, 39, oakLight);
    g.box(sx0, sy, 29, sx1, sy, 36, carpetCrimson);
    g.box(sx0, sy + 1, 39, sx1, sy + 5, 39, mahoganyDark);
    g.box(sx0, sy + 6, 39, sx1, sy + 6, 39, goldTrim);
  }

  // 2F Stairwell Protective Mahogany Balustrade — seated 1 cell OUTSIDE cutout on UNCUT 2F slab!
  g.box(33, FLOOR2 + 1, 40, 84, FLOOR2 + 2, 40, mahoganyDark);
  g.box(33, FLOOR2 + 8, 40, 84, FLOOR2 + 9, 40, goldTrim);
  for (let x = 33; x <= 84; x += 5) {
    g.box(x, FLOOR2 + 2, 40, x + 1, FLOOR2 + 8, 40, mahoganyMid);
  }
  g.box(33, FLOOR2 + 1, 26, 33, FLOOR2 + 2, 40, mahoganyDark);
  g.box(33, FLOOR2 + 8, 26, 33, FLOOR2 + 9, 40, goldTrim);
  for (let z = 26; z <= 39; z += 4) {
    g.box(33, FLOOR2 + 2, z, 33, FLOOR2 + 8, z + 1, mahoganyMid);
  }

  // 6. Steep Blue-Slate Gable Roof, Triangular Half-Timber Gables & Front Dormers
  const overhang = 3;
  const rx0 = A - overhang;
  const rx1 = B + overhang;
  const rz0 = C - overhang;
  const rz1 = D + overhang;
  const ridgeZ = Math.floor((C + D) / 2); // 57
  const halfSpan = Math.max(ridgeZ - rz0, rz1 - ridgeZ); // 38
  const peakH = 34; // Ridge at PLATE + 34 = 108

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = PLATE + Math.round((halfSpan - dz) * (peakH / halfSpan));
    const slopeMat = (dz & 1) === 0 ? slateA : slateB;
    for (const z of [ridgeZ - dz, ridgeZ + dz]) {
      if (z < rz0 || z > rz1) continue;
      g.box(rx0, ry - 1, z, rx1, ry + 1, z, slopeMat);
      g.box(rx0, ry - 1, z, rx0 + 1, ry + 1, z, mahoganyDark);
      g.box(rx1 - 1, ry - 1, z, rx1, ry + 1, z, mahoganyDark);
      if (dz <= 1) {
        g.box(rx0 + 2, ry + 1, z, rx1 - 2, ry + 1, z, goldTrim);
      }
    }
  }

  for (let y = PLATE + 1; y <= PLATE + peakH; y += 1) {
    const frac = 1 - (y - PLATE) / peakH;
    const spanZ = Math.max(0, Math.floor(frac * (D - C) * 0.5));
    const gz0 = ridgeZ - spanZ;
    const gz1 = ridgeZ + spanZ;
    if (gz1 < gz0) continue;
    const mat = y % 10 === 0 ? mahoganyDark : plasterWarm;
    g.box(A, y, gz0, A + 2, y, gz1, mat);
    g.box(B - 2, y, gz0, B, y, gz1, mat);
    g.box(A, y, ridgeZ - 1, A + 2, y, ridgeZ + 1, mahoganyDark);
    g.box(B - 2, y, ridgeZ - 1, B, y, ridgeZ + 1, mahoganyDark);
  }

  // Two South Gabled Dormer Windows
  for (const dx of [44, 100]) {
    g.box(dx - 6, PLATE + 4, D - 10, dx + 6, PLATE + 16, D - 1, plasterWarm);
    g.box(dx - 6, PLATE + 4, D - 10, dx - 5, PLATE + 16, D - 1, mahoganyDark);
    g.box(dx + 5, PLATE + 4, D - 10, dx + 6, PLATE + 16, D - 1, mahoganyDark);
    for (let s = 0; s <= 6; s += 1) {
      g.box(dx - 7 + s, PLATE + 16 + s, D - 12, dx + 7 - s, PLATE + 17 + s, D, s === 6 ? slateRidge : slateA);
    }
    g.box(dx - 3, PLATE + 7, D - 2, dx + 3, PLATE + 13, D - 1, PAL.windowWarm, 'emissive_lamp');
  }

  // 7. Engaged Northeast Octagonal Corner Turret & Steep Conical Blue-Slate Spire
  const cx = TURRET_CX;
  const cz = TURRET_CZ;
  const rOut = TURRET_R; // 13
  const rIn = rOut - 3; // 10
  const eaveY = PLATE + 20; // 94
  const inOctagon = (dx, dz, rad) => {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return ax <= rad && az <= rad && ax + az <= Math.round(rad * 1.42);
  };

  for (let y = 0; y <= eaveY; y += 1) {
    const bandMat = y <= 2 ? plinthDark : y <= FLOOR1 ? plinthMid : (y === FLOOR2 || y >= eaveY - 2) ? trimCream : (Math.floor(y / 3) % 2 === 0 ? stoneA : stoneB);
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        const isWall = y <= FLOOR1 || y === FLOOR2 || y >= eaveY - 2 || !inOctagon(dx, dz, rIn);
        if (!isWall) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (gx >= 1 && gx < GRID_W - 1 && gz >= 1 && gz < GRID_D - 1) {
          g.set(gx, y, gz, bandMat);
        }
      }
    }
  }

  const spireH = 38;
  for (let s = 0; s <= spireH; s += 1) {
    const rad = Math.max(1, Math.round((rOut + 2) * (1 - s / spireH)));
    const y = eaveY + 1 + s;
    if (y >= GRID_H - 8) break;
    const mat = (s & 1) === 0 ? slateA : slateB;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (!inOctagon(dx, dz, rad)) continue;
        if (rad > 2 && inOctagon(dx, dz, rad - 2)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (gx >= 1 && gx < GRID_W - 1 && gz >= 1 && gz < GRID_D - 1) {
          g.set(gx, y, gz, mat);
        }
      }
    }
  }
  g.box(cx - 1, eaveY + spireH - 2, cz - 1, cx + 1, eaveY + spireH + 3, cz + 1, bronzeMid);
  g.box(cx - 1, eaveY + spireH + 4, cz - 1, cx + 1, eaveY + spireH + 7, cz + 1, goldTrim);
  g.box(cx + 2, eaveY + spireH + 3, cz, cx + 7, eaveY + spireH + 6, cz, goldTrim);

  // 8. Dual Masonry Chimneys & Great Hall Glowing Hearth
  g.box(A - 5, 0, 54, A, FLOOR1, 66, plinthDark);
  g.box(A - 5, FLOOR1 + 1, 54, A, 111, 66, stoneB);
  g.box(A - 6, 112, 53, A + 1, 114, 67, trimCream);

  g.box(A + 3, FLOOR1 + 1, 53, A + 7, FLOOR1 + 16, 67, stoneA);
  g.box(A + 3, FLOOR1 + 16, 53, A + 8, FLOOR1 + 18, 67, trimCream);
  g.clearBox(A + 3, FLOOR1 + 2, 56, A + 7, FLOOR1 + 13, 64);
  g.box(A + 3, FLOOR1 + 2, 57, A + 5, FLOOR1 + 4, 63, PAL.emberGlow, 'emissive_lamp');
  for (let z = 57; z <= 63; z += 2) {
    g.box(A + 6, FLOOR1 + 2, z, A + 6, FLOOR1 + 5, z, ironDark);
  }

  g.box(B, 0, 68, B + 4, FLOOR1, 78, plinthDark);
  g.box(B, FLOOR1 + 1, 68, B + 4, 109, 78, stoneB);
  g.box(B - 1, 110, 67, B + 5, 112, 79, trimCream);

  // 9. Arched Stained-Glass Windows (`glassPanes = 20`, strictly outside door passages)
  for (const wx of [36, 108]) {
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR1 + 10, halfW: 4, height: 15, tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 10, halfW: 4, height: 14, tint: PAL.windowAmber, trimMat: mahoganyDark }, isLod1);
  }
  for (const wx of [56, 88]) {
    buildArchedWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 10, halfW: 3, height: 13, tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wx of [44, 72, 98]) {
    buildArchedWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 10, halfW: 4, height: 14, tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wz of [38, 78]) {
    buildArchedWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR1 + 10, halfW: 4, height: 14, tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
    buildArchedWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 14, tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  for (const wz of [48, 76]) {
    buildArchedWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 10, halfW: 4, height: 14, tint: PAL.windowWarm, trimMat: mahoganyDark }, isLod1);
  }
  buildArchedWindow(g, paneRecords, { face: 'east', plane: cx + rOut - 1, centerU: cz, y0: FLOOR2 + 12, halfW: 2, height: 11, tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'north', plane: cz - rOut + 1, centerU: cx, y0: FLOOR2 + 12, halfW: 2, height: 11, tint: PAL.windowAmber, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'east', plane: cx + rOut - 1, centerU: cz, y0: PLATE + 4, halfW: 2, height: 10, tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
  buildArchedWindow(g, paneRecords, { face: 'north', plane: cz - rOut + 1, centerU: cx, y0: PLATE + 4, halfW: 2, height: 10, tint: PAL.windowWarm, trimMat: trimCream }, isLod1);
  paneRecords.push({
    x: MID_X,
    y: PLATE + 14,
    z: D - 1,
    w: 0.6,
    h: 1.0,
    rotation: [0, 0, 0],
    tint: PAL.windowAmber,
  });

  // 10. Heraldic Lord's Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: MID_X - 20, y: FLOOR2 - 14, z: D + 12, w: 0.9, h: 2.2, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: MID_X + 20, y: FLOOR2 - 14, z: D + 12, w: 0.9, h: 2.2, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: MID_X - 15, y: FLOOR2 + 18, z: D + 1, w: 0.8, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerNavy },
    { x: MID_X + 15, y: FLOOR2 + 18, z: D + 1, w: 0.8, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerNavy },
    { x: 44, y: FLOOR2 - 14, z: C + 4, w: 1.0, h: 2.0, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: 98, y: FLOOR2 - 14, z: C + 4, w: 1.0, h: 2.0, rotation: [0, 0, 0], tint: PAL.bannerNavy },
  );

  // 11. Interior Furnishings & Nocturnal Chandeliers (LOD0 full detail)
  if (!isLod1) {
    // 1F Grand Mahogany Banquet & Council Table (x = 50..88, z = 54..64)
    g.box(50, FLOOR1 + 7, 54, 88, FLOOR1 + 8, 64, mahoganyMid);
    g.box(50, FLOOR1 + 8, 58, 88, FLOOR1 + 8, 60, carpetCrimson);
    for (const lx of [52, 69, 86]) {
      g.box(lx, FLOOR1 + 1, 55, lx + 2, FLOOR1 + 6, 63, mahoganyDark);
    }
    for (const cxLamp of [58, 70, 82]) {
      g.box(cxLamp, FLOOR1 + 9, 59, cxLamp + 1, FLOOR1 + 11, 59, goldTrim);
      g.set(cxLamp, FLOOR1 + 12, 59, PAL.lampGlow, 'emissive_lamp');
    }

    // 1F East Wing Steward Tax Ledger Desk & Locked Treasury Chests
    g.box(102, FLOOR1 + 1, 68, 114, FLOOR1 + 6, 74, mahoganyDark);
    g.box(102, FLOOR1 + 7, 68, 114, FLOOR1 + 7, 74, mahoganyMid);
    g.box(105, FLOOR1 + 8, 70, 111, FLOOR1 + 8, 72, parchmentMat);
    for (const czChest of [77, 82]) {
      g.box(106, FLOOR1 + 1, czChest, 115, FLOOR1 + 5, czChest + 4, mahoganyDark);
      g.box(106, FLOOR1 + 6, czChest, 115, FLOOR1 + 6, czChest + 4, goldTrim);
    }

    // 1F Great Hall Suspended Iron & Warm Lamp Chandelier (solid cross-spokes bonded to ceiling rod)
    g.box(MID_X - 1, FLOOR2 - 13, 58, MID_X, FLOOR2 - 1, 59, ironDark);
    g.box(MID_X - 6, FLOOR2 - 13, 53, MID_X + 6, FLOOR2 - 12, 64, bronzeMid);
    g.clearBox(MID_X - 4, FLOOR2 - 13, 55, MID_X + 4, FLOOR2 - 12, 62);
    g.box(MID_X - 6, FLOOR2 - 13, 58, MID_X + 6, FLOOR2 - 12, 59, bronzeMid);
    g.box(MID_X - 1, FLOOR2 - 13, 53, MID_X, FLOOR2 - 12, 64, bronzeMid);
    for (const [lx, lz] of [[MID_X - 6, 58], [MID_X + 6, 58], [MID_X, 53], [MID_X, 64]]) {
      g.box(lx, FLOOR2 - 11, lz, lx, FLOOR2 - 10, lz, PAL.lampGlow, 'emissive_lamp');
    }

    // 2F Lord's Study & Council Decree Desk (x = 60..84, z = 56..66)
    g.box(60, FLOOR2 + 1, 56, 84, FLOOR2 + 6, 66, mahoganyDark);
    g.box(60, FLOOR2 + 7, 56, 84, FLOOR2 + 7, 66, mahoganyMid);
    g.box(66, FLOOR2 + 8, 59, 78, FLOOR2 + 8, 63, parchmentMat);
    g.box(80, FLOOR2 + 8, 58, 81, FLOOR2 + 10, 59, PAL.lampGlow, 'emissive_lamp');

    // 2F West Study Tall Archive Bookshelves (x = 24..29, z = 48..80)
    g.box(24, FLOOR2 + 1, 48, 29, FLOOR2 + 22, 80, mahoganyDark);
    for (let sy = FLOOR2 + 3; sy <= FLOOR2 + 19; sy += 6) {
      g.box(26, sy, 50, 29, sy + 3, 60, bannerCrimson);
      g.box(26, sy, 62, 29, sy + 3, 70, bannerNavy);
      g.box(26, sy, 72, 29, sy + 3, 78, goldTrim);
    }

    // 2F East Suite Lord's Canopy State Bed (x = 102..118, z = 54..70)
    g.box(102, FLOOR2 + 1, 54, 118, FLOOR2 + 4, 70, mahoganyDark);
    g.box(102, FLOOR2 + 5, 54, 118, FLOOR2 + 6, 70, carpetCrimson);
    g.box(104, FLOOR2 + 7, 55, 116, FLOOR2 + 8, 59, parchmentMat);
    for (const [bx, bz] of [[102, 54], [117, 54], [102, 69], [117, 69]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 1, FLOOR2 + 20, bz + 1, mahoganyDark);
    }
    g.box(102, FLOOR2 + 20, 54, 118, FLOOR2 + 21, 70, bannerCrimson);

    // 2F Hanging Chandelier (solid cross-spokes bonded to overhead tie-beam)
    g.box(A + 3, PLATE - 2, 60, B - 3, PLATE - 1, 61, mahoganyDark);
    g.box(MID_X - 1, PLATE - 11, 60, MID_X, PLATE - 2, 61, ironDark);
    g.box(MID_X - 5, PLATE - 11, 56, MID_X + 5, PLATE - 10, 65, goldTrim);
    g.clearBox(MID_X - 3, PLATE - 11, 58, MID_X + 3, PLATE - 10, 63);
    g.box(MID_X - 5, PLATE - 11, 60, MID_X + 5, PLATE - 10, 61, goldTrim);
    g.box(MID_X - 1, PLATE - 11, 56, MID_X, PLATE - 10, 65, goldTrim);
    for (const [lx, lz] of [[MID_X - 5, 60], [MID_X + 5, 60], [MID_X, 56], [MID_X, 65]]) {
      g.box(lx, PLATE - 9, lz, lx, PLATE - 8, lz, PAL.lampGlow, 'emissive_lamp');
    }
  }

  // 12. Carve All Primary & Secondary Portals Cleanly (zero glass in passages)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 4, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 3);
  g.clearBox(B - 4, FLOOR1 + 1, 53, B + 3, FLOOR1 + 24, 67);
  g.clearBox(MID_X - 9, FLOOR2 + 1, D - 4, MID_X + 9, FLOOR2 + 24, D + 3);
  g.clearBox(B - 5, FLOOR2 + 1, C + 4, B + 3, FLOOR2 + 22, C + 14);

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
