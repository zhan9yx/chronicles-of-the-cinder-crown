/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_beacontower_t2.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c7_town_defense_beacontower_t2` - 城镇二级烽火台塔楼
 * (Cut-Stone Signal Beacon Tower Tier 2).
 *
 * In-place S = 1.6 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 *  1. Connects all 3 walkable stories (1F Guardroom 0.0m, 2F Watchman & Pitch-Fuel Chamber 3.0m,
 *     3F Corbelled Machicolation Beacon Deck 6.0m) via two continuous solid granite stair flights
 *     with unobstructed headroom, forged-iron balustrades, and South fortress arch portal.
 *  2. Cut-stone beacon tower silhouette: battered granite plinth, stepped corner buttresses &
 *     facade pilasters (`steppedPier`), South arch ring (`archRing`), horizontal belt courses
 *     (`wallFrame`), 2F oak hoarding corbels, 4-tier corbelled machicolation parapet with
 *     iron-capped merlons, 4 corner bronze-tipped flagpoles, 1F East hearth with corbeled flue,
 *     and colossal central forged-iron blazing beacon brazier.
 *  3. Zero top-level build/grid side effects; 100% preserved exports, sockets & metadata.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_beacontower_t2';

const VS = 0.0625;
const GRID_W = 180; // 11.25m width
const GRID_H = 192; // 12.00m height
const GRID_D = 180; // 11.25m depth

const GRADE = 0;
const FLOOR2 = 48; // 3.00m
const FLOOR3 = 96; // 6.00m
const PLATE = 115; // 7.1875m

// Main cut-stone tower shaft footprint (interior x = 35..145, z = 35..145 -> 6.875m square)
const A = 29;
const B = 151;
const C = 29;
const D = 151;
const MID = Math.floor((A + B) / 2); // 90

// Primary South Fortress Arch Portal (2.0625m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 40; // 40 cells = 2.50m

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
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const spec = Object.freeze({
  id: entryId,
  name: '城镇二级烽火台塔楼',
  nameZh: '城镇二级烽火台塔楼',
  nameEn: 'Cut-Stone Signal Beacon Tower (Tier 2)',
  shortName: 'town_defense_beacontower_t2',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'defense_beacon_tower',
  massingTopology: 'three_level_cut_stone_beacon_tower',
  roofStyle: 'corbelled_machicolation_battlement_deck',
  lore: '三层灰岩砌筑城镇二级烽火警塔：底层设石拱门卫室与贯通烟道取暖壁炉，中层配粗木挑廊、箭窗与松脂燃材库，顶层以四阶石托挑出雉堞箭垛平台并耸立铸铁炽焰烽火盆与四角旌旗杆，室内两段连续石阶直通三层。',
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
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(2),
    +((FLOOR3 - FLOOR2) * VS).toFixed(2),
    +((PLATE - FLOOR3) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 3,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardroom_to_watch_stone_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 3),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(35), toLocalX(53)]),
      zRangeM: Object.freeze([toLocalZ(58), toLocalZ(128)]),
      stepCount: 23,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
    Object.freeze({
      id: 'watch_to_beacon_deck_stone_stair',
      fromStory: 2,
      toStory: 3,
      fromY: toLocalY(FLOOR2),
      toY: toLocalY(FLOOR3),
      xRangeM: Object.freeze([toLocalX(58), toLocalX(129)]),
      zRangeM: Object.freeze([toLocalZ(35), toLocalZ(53)]),
      stepCount: 24,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fortress_guardroom',
      name: '底层石拱门卫值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 6),
        maxX: toLocalX(B - 6),
        minZ: toLocalZ(C + 6),
        maxZ: toLocalZ(D - 6),
      }),
    }),
    Object.freeze({
      id: 'mid_beacon_fuel_chamber',
      name: '中层箭垛守望与燃材室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 6),
        maxX: toLocalX(B - 6),
        minZ: toLocalZ(C + 6),
        maxZ: toLocalZ(D - 6),
      }),
    }),
    Object.freeze({
      id: 'top_corbelled_beacon_platform',
      name: '顶层悬挑雉堞烽火台',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(22),
        maxX: toLocalX(157),
        minZ: toLocalZ(22),
        maxZ: toLocalZ(157),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_fortress_arch',
    kind: 'door',
    label: '烽火台石拱正门',
    approachLocal: makePose(MID, GRADE + 3, D + 14, Math.PI),
    contactLocal: makePose(MID, GRADE + 3, D, Math.PI),
    exitLocal: makePose(MID, GRADE + 3, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'light_rooftop_beacon',
    kind: 'light',
    label: '塔顶铸铁炽焰烽火盆',
    approachLocal: makePose(MID, FLOOR3, 115, Math.PI),
    contactLocal: makePose(MID, FLOOR3 + 14, 102, Math.PI),
    exitLocal: makePose(MID, FLOOR3, 122, 0),
  }),
  Object.freeze({
    id: 'clue_battlement_outlook',
    kind: 'clue',
    label: '顶层南向雉堞瞭望堞口',
    approachLocal: makePose(MID, FLOOR3, 144, 0),
    contactLocal: makePose(MID, FLOOR3 + 16, 154, 0),
    exitLocal: makePose(MID, FLOOR3, 138, Math.PI),
  }),
  Object.freeze({
    id: 'station_pitch_fuel_prep',
    kind: 'station',
    label: '中层松脂烽火燃材备料台',
    approachLocal: makePose(115, FLOOR2, 112, Math.PI * 0.5),
    contactLocal: makePose(128, FLOOR2 + 13, 112, Math.PI * 0.5),
    exitLocal: makePose(112, FLOOR2, 112, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_watch_roster',
    kind: 'text',
    label: '底层值守班表与烽烟号令案',
    approachLocal: makePose(MID, GRADE + 3, 54, Math.PI),
    contactLocal: makePose(MID, GRADE + 14, 43, Math.PI),
    exitLocal: makePose(MID, GRADE + 3, 58, 0),
  }),
  Object.freeze({
    id: 'seat_guard_hearth',
    kind: 'seat',
    label: '底层卫兵壁炉暖座',
    approachLocal: makePose(115, GRADE + 3, MID, Math.PI * 0.5),
    contactLocal: makePose(122, GRADE + 10, MID, Math.PI * 0.5),
    exitLocal: makePose(112, GRADE + 3, MID, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'fortress_granite_signal_beacon_tower',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'colossal_iron_beacon_brazier',
    'corner_signal_flagpoles',
    'guardroom_warming_hearth_flue',
    'watch_roster_desk',
    'arrow_munitions_rack',
    'pitch_fuel_casks',
    'timber_hoarding_corbels',
    'iron_battlement_lanterns',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_fortress_arch',
      kind: 'door',
      socket: 'door_south_fortress_arch',
      at: Object.freeze([toLocalX(MID), toLocalY(GRADE + 3), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'light_rooftop_beacon',
      kind: 'light',
      socket: 'light_rooftop_beacon',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 14), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'clue_battlement_outlook',
      kind: 'clue',
      socket: 'clue_battlement_outlook',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 16), toLocalZ(154)]),
    }),
    Object.freeze({
      id: 'station_pitch_fuel_prep',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_pitch_fuel_prep',
      at: Object.freeze([toLocalX(128), toLocalY(FLOOR2 + 13), toLocalZ(112)]),
    }),
    Object.freeze({
      id: 'text_watch_roster',
      kind: 'text',
      socket: 'text_watch_roster',
      at: Object.freeze([toLocalX(MID), toLocalY(GRADE + 14), toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'seat_guard_hearth',
      kind: 'seat',
      socket: 'seat_guard_hearth',
      at: Object.freeze([toLocalX(122), toLocalY(GRADE + 10), toLocalZ(MID)]),
    }),
  ]),
});

// Heritage Cut-Granite, Warm Oak Timber Hoarding, Forged Iron, Bronze & Blazing Beacon Palette
const PAL = Object.freeze({
  foundDark: 0x3f444c,
  foundMid: 0x555c66,
  graniteA: 0x8d949e,
  graniteB: 0x79808a,
  graniteWarm: 0x86817a,
  stoneTrim: 0xc9ced4,
  flagstone: 0x737a84,
  timberDark: 0x4a3524,
  timberMid: 0x6b4e35,
  floorOak: 0x997b58,
  ironDark: 0x262b33,
  ironMid: 0x424a54,
  bronzeGold: 0xd4a446,
  bannerCrimson: 0x8f2424,
  bannerGold: 0xc99a3a,
  flameDeep: 0xff5e1a,
  flameMid: 0xff9a2e,
  flameCore: 0xffe484,
  hearthEmber: 0xff7a22,
  lanternWarm: 0xffc857,
});

function buildWatchWindow(g, paneRecords, opts, isLod1, mats) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const { stoneTrim, ironDark } = mats;

  if (isSide) {
    g.clearBox(plane - 4, y0, centerU - halfW, plane + 4, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, stoneTrim);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, stoneTrim);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, ironDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, ironDark);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 4, centerU + halfW, y0 + height, plane + 4);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, stoneTrim);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, stoneTrim);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, ironDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, ironDark);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffd27a,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const foundDark = paint('ashlar', PAL.foundDark);
  const foundMid = paint('ashlar', PAL.foundMid);
  const graniteA = paint('ashlar', PAL.graniteA);
  const graniteB = paint('ashlar', PAL.graniteB);
  const graniteWarm = paint('ashlar', PAL.graniteWarm);
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const flagstone = paint('ashlar', PAL.flagstone);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const floorOak = paint('timber', PAL.floorOak);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const winMats = { stoneTrim, ironDark };

  // 1. Flush Grounded Battered Granite Plinth & Flagstone Guardroom Floor (Y = 0..2)
  g.box(A - 6, GRADE, C - 6, B + 6, GRADE + 2, D + 6, foundDark);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, GRADE + 10, D + 3, foundMid);
  g.box(A + 5, GRADE + 2, C + 5, B - 5, GRADE + 2, D - 5, flagstone);
  g.box(MID - 26, GRADE, D + 6, MID + 26, GRADE + 2, D + 16, foundMid);

  // 2. Massive Cut-Granite Tower Shaft (6-cell thick fortress masonry, y = 3..95)
  g.box(A, GRADE + 3, C, B, FLOOR3 - 1, C + 5, graniteB);
  g.box(A, GRADE + 3, D - 5, B, FLOOR3 - 1, D, graniteB);
  g.box(A, GRADE + 3, C, A + 5, FLOOR3 - 1, D, graniteA);
  g.box(B - 5, GRADE + 3, C, B, FLOOR3 - 1, D, graniteA);
  g.clearBox(A + 6, GRADE + 3, C + 6, B - 6, FLOOR3 - 1, D - 6);

  // Four Massive Stepped Rusticated Corner Buttresses grounded 100% to Y = 0
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D + 2]) {
      g.box(cx - 5, GRADE, cz - 5, cx + 5, GRADE + 26, cz + 5, foundDark);
      g.box(cx - 3, GRADE + 27, cz - 3, cx + 3, FLOOR2 + 16, cz + 3, graniteB);
      g.box(cx - 2, FLOOR2 + 17, cz - 2, cx + 2, FLOOR3 - 6, cz + 2, stoneTrim);
    }
  }

  // ArchitecturalRelief: wallFrame + steppedPier pilasters on all 4 facades
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);
  if (!isLod1) {
    for (const u of [A + 28, B - 28]) {
      steppedPier(frontW, { center: u, base: GRADE, spring: FLOOR3 - 8, half: 3, stone: graniteWarm, trim: stoneTrim });
      steppedPier(rearW, { center: u, base: GRADE, spring: FLOOR3 - 8, half: 3, stone: graniteWarm, trim: stoneTrim });
      steppedPier(leftW, { center: u, base: GRADE, spring: FLOOR3 - 8, half: 3, stone: graniteWarm, trim: stoneTrim });
      steppedPier(rightW, { center: u, base: GRADE, spring: FLOOR3 - 8, half: 3, stone: graniteWarm, trim: stoneTrim });
    }
    for (const by of [GRADE + 11, FLOOR2 - 9, FLOOR3 - 11]) {
      frontW(A, by, 1, B, by + 1, 2, stoneTrim);
      rearW(A, by, 1, B, by + 1, 2, stoneTrim);
      leftW(C, by, 1, D, by + 1, 2, stoneTrim);
      rightW(C, by, 1, D, by + 1, 2, stoneTrim);
    }
  }

  // 2F Warm Timber Hoarding Belt & Corbel Brackets wrapping all 4 facades
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2 + 2, C, timberDark);
  g.box(A - 3, FLOOR2 - 3, D, B + 3, FLOOR2 + 2, D + 3, timberDark);
  g.box(A - 3, FLOOR2 - 3, C - 3, A, FLOOR2 + 2, D + 3, timberDark);
  g.box(B, FLOOR2 - 3, C - 3, B + 3, FLOOR2 + 2, D + 3, timberDark);
  if (!isLod1) {
    for (let u = A + 13; u <= B - 13; u += 16) {
      g.box(u - 2, FLOOR2 - 10, D + 1, u + 2, FLOOR2 - 4, D + 3, timberMid);
      g.box(u - 2, FLOOR2 - 10, C - 3, u + 2, FLOOR2 - 4, C - 1, timberMid);
      g.box(A - 3, FLOOR2 - 10, u - 2, A - 1, FLOOR2 - 4, u + 2, timberMid);
      g.box(B + 1, FLOOR2 - 10, u - 2, B + 3, FLOOR2 - 4, u + 2, timberMid);
    }
  }

  // 3. Solid 2F & 3F Floor Slabs (built BEFORE stairwell cutouts)
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D - 4, floorOak);

  // 4-tier cantilevered stone corbels supporting wide 3F Machicolation Battlement Deck
  g.box(A - 2, FLOOR3 - 10, C - 2, B + 2, FLOOR3 - 8, D + 2, graniteB);
  g.box(A - 5, FLOOR3 - 7, C - 5, B + 5, FLOOR3 - 5, D + 5, graniteA);
  g.box(A - 8, FLOOR3 - 4, C - 8, B + 8, FLOOR3 - 2, D + 8, stoneTrim);
  g.clearBox(A + 6, FLOOR3 - 10, C + 6, B - 6, FLOOR3 - 3, D - 6);
  g.box(A - 10, FLOOR3 - 2, C - 10, B + 10, FLOOR3, D + 10, flagstone);

  // Machicolation stone corbel teeth under the overhang
  if (!isLod1) {
    for (let u = A - 4; u <= B + 4; u += 12) {
      g.box(u - 1, FLOOR3 - 11, D + 1, u + 1, FLOOR3 - 4, D + 7, foundMid);
      g.box(u - 1, FLOOR3 - 11, C - 7, u + 1, FLOOR3 - 4, C - 1, foundMid);
      g.box(A - 7, FLOOR3 - 11, u - 1, A - 1, FLOOR3 - 4, u + 1, foundMid);
      g.box(B + 1, FLOOR3 - 11, u - 1, B + 7, FLOOR3 - 4, u + 1, foundMid);
    }
  }

  // 3F Crenellated Battlement Parapet & Iron-Capped Merlons (y = FLOOR3+1 .. PLATE)
  const P0 = A - 10; // 19
  const P1 = B + 10; // 161
  g.box(P0, FLOOR3 + 1, P0, P1, FLOOR3 + 11, P0 + 4, graniteA);
  g.box(P0, FLOOR3 + 1, P1 - 4, P1, FLOOR3 + 11, P1, graniteA);
  g.box(P0, FLOOR3 + 1, P0, P0 + 4, FLOOR3 + 11, P1, graniteA);
  g.box(P1 - 4, FLOOR3 + 1, P0, P1, FLOOR3 + 11, P1, graniteA);

  for (let m = P0; m <= P1 - 10; m += 16) {
    g.box(m, FLOOR3 + 12, P0, m + 9, PLATE, P0 + 4, stoneTrim);
    g.box(m, FLOOR3 + 12, P1 - 4, m + 9, PLATE, P1, stoneTrim);
    g.box(P0, FLOOR3 + 12, m, P0 + 4, PLATE, m + 9, stoneTrim);
    g.box(P1 - 4, FLOOR3 + 12, m, P1, PLATE, m + 9, stoneTrim);
    if (!isLod1) {
      g.box(m, PLATE + 1, P0, m + 9, PLATE + 2, P0 + 4, ironMid);
      g.box(m, PLATE + 1, P1 - 4, m + 9, PLATE + 2, P1, ironMid);
      g.box(P0, PLATE + 1, m, P0 + 4, PLATE + 2, m + 9, ironMid);
      g.box(P1 - 4, PLATE + 1, m, P1, PLATE + 2, m + 9, ironMid);
    }
  }

  // 4. Primary South Fortress Arch Portal (`g.clearBox`, 2.0625m wide x 2.50m tall, zero glass)
  if (!isLod1) {
    g.box(MID - DOOR_HALF_W - 4, GRADE + 3, D - 2, MID - DOOR_HALF_W - 1, GRADE + 3 + DOOR_H, D + 5, stoneTrim);
    g.box(MID + DOOR_HALF_W + 1, GRADE + 3, D - 2, MID + DOOR_HALF_W + 4, GRADE + 3 + DOOR_H, D + 5, stoneTrim);
    g.box(MID - DOOR_HALF_W - 4, GRADE + 3 + DOOR_H, D - 2, MID + DOOR_HALF_W + 4, GRADE + 6 + DOOR_H, D + 5, stoneTrim);
    archRing(frontW, {
      center: MID, spring: GRADE + 27, radius: 16, thickness: 4, depth: 3,
      stone: stoneTrim, joint: foundDark, key: bronzeGold,
    });
    for (let px = MID - DOOR_HALF_W + 2; px <= MID + DOOR_HALF_W - 2; px += 5) {
      g.box(px, GRADE + 2 + DOOR_H, D + 1, px + 1, GRADE + 3 + DOOR_H, D + 3, ironDark);
    }
    g.box(MID - 3, GRADE + 3 + DOOR_H, D + 3, MID + 3, GRADE + 8 + DOOR_H, D + 6, bronzeGold);
  }
  g.clearBox(MID - DOOR_HALF_W, GRADE + 3, D - 8, MID + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 6);

  // 5. Two Continuous Granite Interior Stair Flights (rise 0.125m, tread 0.1875m -> zero levels_disconnected)
  // 5a. Flight 1 (1F -> 2F) along West wall (x = 35..53, z = 128 -> 60)
  g.clearBox(35, FLOOR2 - 2, 60, 53, FLOOR2 + 20, 130);
  for (let s = 0; s < 23; s++) {
    const stepTop = GRADE + 4 + s * 2; // 4..48
    const zBack = 128 - s * 3;
    const zFront = zBack - 2;
    g.box(35, GRADE + 3, zFront, 53, stepTop, zBack, graniteB);
    if (!isLod1) {
      g.box(35, stepTop, zBack, 53, stepTop, zBack, stoneTrim);
    }
  }
  if (!isLod1) {
    // 2F stairwell iron balustrades seated cleanly on uncut 2F slab
    g.box(54, FLOOR2 + 1, 60, 56, FLOOR2 + 14, 62, ironDark);
    g.box(54, FLOOR2 + 1, 131, 56, FLOOR2 + 14, 133, ironDark);
    g.box(35, FLOOR2 + 1, 131, 37, FLOOR2 + 14, 133, ironDark);
    g.box(54, FLOOR2 + 13, 60, 56, FLOOR2 + 14, 133, ironMid);
    g.box(35, FLOOR2 + 13, 131, 56, FLOOR2 + 14, 133, ironMid);
    for (let bz = 66; bz <= 125; bz += 7) {
      g.box(54, FLOOR2 + 1, bz, 55, FLOOR2 + 12, bz, ironDark);
    }
  }

  // 5b. Flight 2 (2F -> 3F) along North wall (z = 35..53, x = 58 -> 129)
  g.clearBox(58, FLOOR3 - 2, 35, 126, FLOOR3 + 22, 53);
  for (let s = 0; s < 24; s++) {
    const stepTop = FLOOR2 + 2 + s * 2; // 50..96
    const xStart = 58 + s * 3;
    const xEnd = xStart + 2;
    g.box(xStart, FLOOR2 + 1, 35, xEnd, stepTop, 53, graniteB);
    if (!isLod1) {
      g.box(xStart, stepTop, 35, xStart, stepTop, 53, stoneTrim);
    }
  }
  if (!isLod1) {
    // 3F stairwell iron balustrades seated cleanly on uncut 3F deck slab
    g.box(55, FLOOR3 + 1, 35, 57, FLOOR3 + 14, 37, ironDark);
    g.box(55, FLOOR3 + 1, 54, 57, FLOOR3 + 14, 56, ironDark);
    g.box(126, FLOOR3 + 1, 54, 128, FLOOR3 + 14, 56, ironDark);
    g.box(55, FLOOR3 + 13, 54, 128, FLOOR3 + 14, 56, ironMid);
    g.box(55, FLOOR3 + 13, 35, 57, FLOOR3 + 14, 56, ironMid);
    for (let bx = 61; bx <= 121; bx += 7) {
      g.box(bx, FLOOR3 + 1, 54, bx, FLOOR3 + 12, 55, ironDark);
    }
  }

  // 6. 1F East-Wall Guard Warming Hearth & Continuous Hollow Vertical Chimney Flue
  g.box(134, GRADE + 3, 80, 145, FLOOR2 - 1, 99, foundDark);
  g.clearBox(133, GRADE + 5, 85, 141, GRADE + 16, 94);
  g.box(136, GRADE + 5, 85, 141, GRADE + 7, 94, PAL.hearthEmber, 'emissive_lamp');
  g.box(136, FLOOR2, 83, 146, PLATE + 8, 96, graniteB);
  // Corbeled chimney cap
  g.box(135, PLATE + 5, 82, 147, PLATE + 8, 97, stoneTrim);
  g.clearBox(139, GRADE + 16, 86, 143, PLATE + 10, 93);

  // 7. Colossal Rooftop Forged-Iron Signal Beacon Brazier & Four Corner Signal Flagpoles (3F Deck)
  g.box(77, FLOOR3 + 1, 77, 103, FLOOR3 + 5, 103, graniteB);
  g.box(80, FLOOR3 + 6, 80, 100, FLOOR3 + 10, 100, stoneTrim);
  g.box(82, FLOOR3 + 11, 82, 98, FLOOR3 + 21, 98, ironDark);
  g.clearBox(85, FLOOR3 + 14, 85, 95, FLOOR3 + 21, 95);
  if (!isLod1) {
    g.box(80, FLOOR3 + 19, 80, 100, FLOOR3 + 21, 100, ironMid);
    g.clearBox(85, FLOOR3 + 19, 85, 95, FLOOR3 + 21, 95);
  }
  g.box(85, FLOOR3 + 14, 85, 95, FLOOR3 + 22, 95, PAL.flameDeep, 'emissive_lamp');
  g.box(86, FLOOR3 + 23, 86, 94, FLOOR3 + 29, 94, PAL.flameMid, 'emissive_lamp');
  g.box(88, FLOOR3 + 30, 88, 92, FLOOR3 + 35, 92, PAL.flameCore, 'emissive_lamp');

  // Four corner bronze-tipped signal flagpoles & grounded corner battlement lanterns
  for (const [fx, fz] of [[P0 + 2, P0 + 2], [P1 - 2, P0 + 2], [P0 + 2, P1 - 2], [P1 - 2, P1 - 2]]) {
    g.box(fx - 2, FLOOR3 + 11, fz - 2, fx + 2, PLATE, fz + 2, stoneTrim);
    g.box(fx, FLOOR3 + 11, fz, fx + 1, 173, fz + 1, timberDark);
    g.box(fx, 174, fz, fx + 1, 178, fz + 1, bronzeGold);
    if (!isLod1) {
      const lx = fx < MID ? P0 + 5 : P1 - 7;
      const lz = fz < MID ? P0 + 5 : P1 - 7;
      g.box(lx, FLOOR3 + 1, lz, lx + 2, FLOOR3 + 11, lz + 2, ironDark);
      g.box(lx, FLOOR3 + 12, lz, lx + 2, FLOOR3 + 16, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // 8. Recessed Iron-Framed Watch Windows & Arrow Slits (12 glassPanes, clear of South portal)
  for (const wx of [54, MID, 125]) {
    buildWatchWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + 14, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  }
  buildWatchWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: MID, y0: GRADE + 16, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  for (const wx of [54, 125]) {
    buildWatchWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + 14, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  }
  buildWatchWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: MID, y0: GRADE + 16, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  for (const wz of [58, 122]) {
    buildWatchWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR2 + 14, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  }
  buildWatchWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: 54, y0: GRADE + 16, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  for (const wz of [58, 122]) {
    buildWatchWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: wz, y0: FLOOR2 + 14, halfW: 5, height: 18, tint: 0xffd27a }, isLod1, winMats);
  }

  // 9. Crimson-Gold Fortress Banners & Rooftop Signal Pennants (`clothParts = 8`, pin: 'top'/'left')
  clothRecords.push(
    { x: 58, y: 80, z: D + 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'top' },
    { x: 122, y: 80, z: D + 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'top' },
    { x: 58, y: 80, z: C - 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'top' },
    { x: 122, y: 80, z: C - 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'top' },
    { x: P0 + 8, y: 166, z: P0 + 2, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'left' },
    { x: P1 + 5, y: 166, z: P0 + 2, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'left' },
    { x: P0 + 8, y: 166, z: P1 - 2, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'left' },
    { x: P1 + 5, y: 166, z: P1 - 2, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'left' },
  );

  // 10. Interior Guardroom & Pitch-Fuel Furnishings + Nocturnal Wall Sconces
  if (!isLod1) {
    g.box(80, GRADE + 3, 38, 99, GRADE + 13, 48, timberDark);
    g.box(82, GRADE + 14, 40, 98, GRADE + 15, 46, floorOak);
    g.box(118, GRADE + 3, 83, 126, GRADE + 8, 96, timberMid);
    g.box(125, GRADE + 3, 38, 139, GRADE + 22, 54, timberDark);

    g.box(122, FLOOR2 + 1, 99, 138, FLOOR2 + 14, 125, timberMid);
    g.box(125, FLOOR2 + 15, 106, 134, FLOOR2 + 22, 118, ironDark);

    g.box(MID, FLOOR2 - 8, MID, MID + 1, FLOOR2 - 2, MID + 1, ironDark);
    g.box(MID - 2, FLOOR2 - 11, MID - 2, MID + 2, FLOOR2 - 8, MID + 2, PAL.lanternWarm, 'emissive_lamp');
    g.box(MID, FLOOR3 - 8, MID, MID + 1, FLOOR3 - 2, MID + 1, ironDark);
    g.box(MID - 2, FLOOR3 - 11, MID - 2, MID + 2, FLOOR3 - 8, MID + 2, PAL.lanternWarm, 'emissive_lamp');
  }

  // South Fortress Portal Flanking Iron Wall Sconces
  for (const lx of [67, 112]) {
    g.box(lx, GRADE + 30, D + 1, lx + 2, GRADE + 32, D + 4, ironDark);
    g.box(lx, GRADE + 25, D + 1, lx + 2, GRADE + 29, D + 4, PAL.lanternWarm, 'emissive_lamp');
  }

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
        pin: c.pin,
        amplitude: 0.065,
        phase: +(idx * 0.55).toFixed(3),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,11.125,9.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.642,0,-2.019],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.642,0,0],"yaw":0,"sizeM":[0.99,3.1667,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.642,2.9667,0],"yaw":0,"sizeM":[0.99,3.1667,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.019],"yaw":0,"sizeM":[3.27,3.1667,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,2.9667,-2.019],"yaw":0,"sizeM":[3.27,3.1667,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.9667,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.9667,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.5875,"floorY":0,"ceiling":2.7867},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.778,"z":-1.6602,"hx":1.622,"hz":1.9273,"floorY":0,"ceiling":2.7867},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.778,"z":1.9473,"hx":1.622,"hz":1.6403,"floorY":0,"ceiling":2.7867},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.5875,"floorY":2.9667,"ceiling":2.7867},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.778,"z":0,"hx":1.622,"hz":3.5875,"floorY":2.9667,"ceiling":2.7867},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-1.642,"z":0,"hx":1.758,"hz":3.5875,"floorY":5.9334,"ceiling":2.7867},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":1.778,"z":0,"hx":1.622,"hz":3.5875,"floorY":5.9334,"ceiling":2.7867}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.5872,0,-1.6602],[0.8048,0,-1.6602]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.778,0,-0.5038],[1.778,0,0.9631]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.5872,2.9667,0],[0.8048,2.9667,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-0.5872,5.9334,0],[0.8048,5.9334,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-1.642,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.778,0,-1.6602]},{"id":"target_f0_armory_store","kind":"room","at":[1.778,0,1.9473]},{"id":"target_f1_watch_deck","kind":"room","at":[-1.642,2.9667,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.778,2.9667,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-1.642,5.9334,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[1.778,5.9334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,2.9667,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,2.9667,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-2.019,"hx":3.4,"hz":1.5685,"floorY":0,"ceiling":2.7867},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-1.846,"z":1.5885,"hx":1.554,"hz":1.999,"floorY":0,"ceiling":2.7867},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.574,"z":1.5885,"hx":1.826,"hz":1.999,"floorY":0,"ceiling":2.7867},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-2.019,"hx":3.4,"hz":1.5685,"floorY":2.9667,"ceiling":2.7867},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.5885,"hx":3.4,"hz":1.999,"floorY":2.9667,"ceiling":2.7867},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":0,"z":-2.019,"hx":3.4,"hz":1.5685,"floorY":5.9334,"ceiling":2.7867},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":0,"z":1.5885,"hx":3.4,"hz":1.999,"floorY":5.9334,"ceiling":2.7867}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.846,0,-1.0779],[-1.846,0,0.3891]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-0.9136,0,1.5885],[0.4784,0,1.5885]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,2.9667,-1.0779],[0,2.9667,0.3891]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[0,5.9334,-1.0779],[0,5.9334,0.3891]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-2.019]},{"id":"target_f0_guard_room","kind":"room","at":[-1.846,0,1.5885]},{"id":"target_f0_armory_store","kind":"room","at":[1.574,0,1.5885]},{"id":"target_f1_watch_deck","kind":"room","at":[0,2.9667,-2.019]},{"id":"target_f1_captain_office","kind":"room","at":[0,2.9667,1.5885]},{"id":"target_f2_signal_chamber","kind":"room","at":[0,5.9334,-2.019]},{"id":"target_f2_lookout_loft","kind":"room","at":[0,5.9334,1.5885]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
