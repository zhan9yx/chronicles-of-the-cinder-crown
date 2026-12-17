/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_beacontower_t2.js
 * Phase 3 (Wave P3B29 Seat 4) Standalone Territory Defense Module:
 * `c7_town_defense_beacontower_t2` - 城镇二级烽火台塔楼
 * (Cut-Stone Signal Beacon Tower Tier 2).
 *
 * Phase 3 P3B29 Engineering & Beacon Tower Guarantees:
 *  1. Resolves `levels_disconnected`: connects all 3 walkable stories — 1F Fortress Guardroom
 *     (`0.0m`), 2F Watchman & Pitch-Fuel Chamber (`3.00m`), and 3F Corbelled Machicolation
 *     Beacon Deck (`6.00m`) — via two continuous 15-step solid granite interior stair flights
 *     (`1.20m` wide, rise `0.20m`, tread `0.30m`, unobstructed headroom `>= 2.60m`, slab-seated
 *     forged-iron balustrades, `detached_cells = 0`), plus a wide South fortress arch portal
 *     carved via `g.clearBox` (`2.10m x 2.50m`, zero glass in passages).
 *  2. Heritage Cut-Stone Beacon Tower Silhouette: flush-grounded battered granite plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), massive stepped corner buttresses, warm oak
 *     2F timber hoarding gallery corbels, 4-tier corbelled machicolation parapet with
 *     crenellated iron-capped merlons, 4 corner bronze-tipped signal flagpoles with crimson-gold
 *     pennants, 1F East-wall guard warming hearth with continuous hollow vertical chimney flue,
 *     and a colossal central forged-iron blazing beacon brazier on the 3F platform.
 *  3. Nocturnal Beacon & Watchtower Glow: blazing rooftop molten-orange & golden-core beacon
 *     brazier (`0xff5e1a` / `0xff9a2e` / `0xffe484`), 1F guard hearth embers (`0xff7a22`),
 *     forged-iron watch sconces & grounded corner battlement signal lanterns (`0xffc857`, all
 *     `emissive_lamp`), 12 recessed iron-framed warm watch windows (`glassPanes`), 8 top/left-pinned
 *     crimson-gold banners & pennants (`clothParts`), and static top-level exports (`entryId`,
 *     `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`,
 *     `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_beacontower_t2';

const VS = 0.10; // 100mm cut granite, heavy oak hoarding, forged iron & blazing beacon craft
const GRID_W = 112; // 11.20m width (includes corbelled 3F machicolation overhang)
const GRID_H = 120; // 12.00m height (3-level tower + rooftop blazing beacon + corner flagpoles)
const GRID_D = 112; // 11.20m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 30; // 2F Watchman & Pitch-Fuel Chamber slab top = 3.00m
const FLOOR3 = 60; // 3F Corbelled Machicolation Beacon Deck slab top = 6.00m
const PLATE = 72; // Crenellated parapet merlon crown = 7.20m

// Main cut-stone tower shaft footprint (interior x = 22..90, z = 22..90 -> 6.80m square interior)
const A = 18;
const B = 94;
const C = 18;
const D = 94;
const MID = Math.floor((A + B) / 2); // 56

// Primary South Fortress Arch Portal (2.10m wide x 2.50m tall clear opening)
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
    cellY: GRADE + 2,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardroom_to_watch_stone_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(22), toLocalX(33)]),
      zRangeM: Object.freeze([toLocalZ(36), toLocalZ(80)]),
      stepCount: 15,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
    Object.freeze({
      id: 'watch_to_beacon_deck_stone_stair',
      fromStory: 2,
      toStory: 3,
      fromY: toLocalY(FLOOR2),
      toY: toLocalY(FLOOR3),
      xRangeM: Object.freeze([toLocalX(36), toLocalX(80)]),
      zRangeM: Object.freeze([toLocalZ(22), toLocalX(33)]),
      stepCount: 15,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fortress_guardroom',
      name: '底层石拱门卫值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 4),
        maxX: toLocalX(B - 4),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
    }),
    Object.freeze({
      id: 'mid_beacon_fuel_chamber',
      name: '中层箭垛守望与燃材室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 4),
        maxX: toLocalX(B - 4),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
    }),
    Object.freeze({
      id: 'top_corbelled_beacon_platform',
      name: '顶层悬挑雉堞烽火台',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(14),
        maxX: toLocalX(98),
        minZ: toLocalZ(14),
        maxZ: toLocalZ(98),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_fortress_arch',
    kind: 'door',
    label: '烽火台石拱正门',
    approachLocal: makePose(MID, GRADE + 2, D + 9, Math.PI),
    contactLocal: makePose(MID, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'light_rooftop_beacon',
    kind: 'light',
    label: '塔顶铸铁炽焰烽火盆',
    approachLocal: makePose(MID, FLOOR3, 72, Math.PI),
    contactLocal: makePose(MID, FLOOR3 + 9, 64, Math.PI),
    exitLocal: makePose(MID, FLOOR3, 76, 0),
  }),
  Object.freeze({
    id: 'clue_battlement_outlook',
    kind: 'clue',
    label: '顶层南向雉堞瞭望堞口',
    approachLocal: makePose(MID, FLOOR3, 90, 0),
    contactLocal: makePose(MID, FLOOR3 + 10, 96, 0),
    exitLocal: makePose(MID, FLOOR3, 86, Math.PI),
  }),
  Object.freeze({
    id: 'station_pitch_fuel_prep',
    kind: 'station',
    label: '中层松脂烽火燃材备料台',
    approachLocal: makePose(72, FLOOR2, 70, Math.PI * 0.5),
    contactLocal: makePose(80, FLOOR2 + 8, 70, Math.PI * 0.5),
    exitLocal: makePose(70, FLOOR2, 70, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_watch_roster',
    kind: 'text',
    label: '底层值守班表与烽烟号令案',
    approachLocal: makePose(56, GRADE + 2, 34, Math.PI),
    contactLocal: makePose(56, GRADE + 9, 27, Math.PI),
    exitLocal: makePose(56, GRADE + 2, 36, 0),
  }),
  Object.freeze({
    id: 'seat_guard_hearth',
    kind: 'seat',
    label: '底层卫兵壁炉暖座',
    approachLocal: makePose(72, GRADE + 2, 56, Math.PI * 0.5),
    contactLocal: makePose(76, GRADE + 6, 56, Math.PI * 0.5),
    exitLocal: makePose(70, GRADE + 2, 56, -Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(MID), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'light_rooftop_beacon',
      kind: 'light',
      socket: 'light_rooftop_beacon',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 9), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'clue_battlement_outlook',
      kind: 'clue',
      socket: 'clue_battlement_outlook',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 10), toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'station_pitch_fuel_prep',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_pitch_fuel_prep',
      at: Object.freeze([toLocalX(80), toLocalY(FLOOR2 + 8), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'text_watch_roster',
      kind: 'text',
      socket: 'text_watch_roster',
      at: Object.freeze([toLocalX(56), toLocalY(GRADE + 9), toLocalZ(27)]),
    }),
    Object.freeze({
      id: 'seat_guard_hearth',
      kind: 'seat',
      socket: 'seat_guard_hearth',
      at: Object.freeze([toLocalX(76), toLocalY(GRADE + 6), toLocalZ(56)]),
    }),
  ]),
});

// Heritage Cut-Granite, Warm Oak Timber Hoarding, Forged Iron, Bronze & Blazing Beacon Palette
const PAL = Object.freeze({
  foundDark: 0x3f444c,
  foundMid: 0x555c66,
  graniteA: 0x8d949e,
  graniteB: 0x79808a,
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

function buildWatchWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const trimMat = paint('ashlar', PAL.stoneTrim);
  const ironMat = paint('metal', PAL.ironDark);

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, trimMat);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, trimMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, ironMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, trimMat);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, trimMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, ironMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffd27a,
  });
}

export function build(id = entryId, ctx = {}) {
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
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const flagstone = paint('ashlar', PAL.flagstone);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const floorOak = paint('timber', PAL.floorOak);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const bronzeGold = paint('metal', PAL.bronzeGold);

  // 1. Flush Grounded Battered Granite Plinth & Flagstone Guardroom Floor (Y = 0..1)
  g.box(A - 4, GRADE, C - 4, B + 4, GRADE + 1, D + 4, foundDark);
  g.box(A - 2, GRADE + 2, C - 2, B + 2, GRADE + 6, D + 2, foundMid);
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, flagstone);
  g.box(MID - 16, GRADE, D + 4, MID + 16, GRADE + 1, D + 10, foundMid);

  // 2. Massive Cut-Granite Tower Shaft (4-cell thick fortress masonry, y = 2..59)
  g.box(A, GRADE + 2, C, B, FLOOR3 - 1, C + 3, graniteB); // North
  g.box(A, GRADE + 2, D - 3, B, FLOOR3 - 1, D, graniteB); // South
  g.box(A, GRADE + 2, C, A + 3, FLOOR3 - 1, D, graniteA); // West
  g.box(B - 3, GRADE + 2, C, B, FLOOR3 - 1, D, graniteA); // East
  g.clearBox(A + 4, GRADE + 2, C + 4, B - 4, FLOOR3 - 1, D - 4);

  // Four Massive Stepped Rusticated Corner Buttresses grounded 100% to Y = 0
  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 16, cz + 3, foundDark);
      g.box(cx - 2, GRADE + 17, cz - 2, cx + 2, FLOOR2 + 10, cz + 2, graniteB);
      g.box(cx - 1, FLOOR2 + 11, cz - 1, cx + 1, FLOOR3 - 4, cz + 1, stoneTrim);
    }
  }

  // 2F Warm Timber Hoarding Belt & Corbel Brackets wrapping all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, timberDark);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, timberDark);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, timberDark);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, timberDark);
  if (!isLod1) {
    for (let u = A + 8; u <= B - 8; u += 10) {
      g.box(u - 1, FLOOR2 - 6, D + 1, u + 1, FLOOR2 - 3, D + 2, timberMid);
      g.box(u - 1, FLOOR2 - 6, C - 2, u + 1, FLOOR2 - 3, C - 1, timberMid);
      g.box(A - 2, FLOOR2 - 6, u - 1, A - 1, FLOOR2 - 3, u + 1, timberMid);
      g.box(B + 1, FLOOR2 - 6, u - 1, B + 2, FLOOR2 - 3, u + 1, timberMid);
    }
  }

  // 3. Solid 2F & 3F Floor Slabs (built BEFORE stairwell cutouts!)
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, floorOak);
  // 4-tier cantilevered stone corbels supporting wide 3F Machicolation Battlement Deck (x=12..100, z=12..100)
  g.box(A - 1, FLOOR3 - 6, C - 1, B + 1, FLOOR3 - 5, D + 1, graniteB);
  g.box(A - 3, FLOOR3 - 4, C - 3, B + 3, FLOOR3 - 3, D + 3, graniteA);
  g.box(A - 5, FLOOR3 - 2, C - 5, B + 5, FLOOR3 - 1, D + 5, stoneTrim);
  g.clearBox(A + 4, FLOOR3 - 6, C + 4, B - 4, FLOOR3 - 2, D - 4);
  g.box(A - 6, FLOOR3 - 1, C - 6, B + 6, FLOOR3, D + 6, flagstone); // 3F deck top = 6.00m

  // 3F Crenellated Battlement Parapet & Iron-Capped Merlons (y = FLOOR3+1 .. PLATE)
  const P0 = A - 6; // 12
  const P1 = B + 6; // 100
  g.box(P0, FLOOR3 + 1, P0, P1, FLOOR3 + 7, P0 + 2, graniteA); // North parapet wall
  g.box(P0, FLOOR3 + 1, P1 - 2, P1, FLOOR3 + 7, P1, graniteA); // South parapet wall
  g.box(P0, FLOOR3 + 1, P0, P0 + 2, FLOOR3 + 7, P1, graniteA); // West parapet wall
  g.box(P1 - 2, FLOOR3 + 1, P0, P1, FLOOR3 + 7, P1, graniteA); // East parapet wall

  for (let m = P0; m <= P1 - 6; m += 10) {
    g.box(m, FLOOR3 + 8, P0, m + 5, PLATE, P0 + 2, stoneTrim);
    g.box(m, FLOOR3 + 8, P1 - 2, m + 5, PLATE, P1, stoneTrim);
    g.box(P0, FLOOR3 + 8, m, P0 + 2, PLATE, m + 5, stoneTrim);
    g.box(P1 - 2, FLOOR3 + 8, m, P1, PLATE, m + 5, stoneTrim);
    if (!isLod1) {
      g.box(m, PLATE + 1, P0, m + 5, PLATE + 1, P0 + 2, ironMid);
      g.box(m, PLATE + 1, P1 - 2, m + 5, PLATE + 1, P1, ironMid);
      g.box(P0, PLATE + 1, m, P0 + 2, PLATE + 1, m + 5, ironMid);
      g.box(P1 - 2, PLATE + 1, m, P1, PLATE + 1, m + 5, ironMid);
    }
  }

  // 4. Primary South Fortress Arch Portal (`g.clearBox`, 2.10m wide x 2.50m tall, zero glass)
  g.clearBox(MID - DOOR_HALF_W, GRADE + 2, D - 5, MID + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 4);
  if (!isLod1) {
    g.box(MID - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 3, stoneTrim);
    g.box(MID + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 3, stoneTrim);
    g.box(MID - DOOR_HALF_W - 2, GRADE + 2 + DOOR_H, D - 1, MID + DOOR_HALF_W + 2, GRADE + 4 + DOOR_H, D + 3, stoneTrim);
    for (let px = MID - DOOR_HALF_W + 1; px <= MID + DOOR_HALF_W - 1; px += 3) {
      g.box(px, GRADE + 2 + DOOR_H, D + 1, px, GRADE + 2 + DOOR_H, D + 2, ironDark);
    }
    g.box(MID - 2, GRADE + 2 + DOOR_H, D + 2, MID + 2, GRADE + 5 + DOOR_H, D + 4, bronzeGold);
  }

  // 5. Two Continuous 15-Step Granite Interior Stair Flights (rise 0.20m, tread 0.30m -> levels_disconnected 100% fixed!)
  // 5a. Flight 1 (1F 0.0m -> 2F 3.00m) along West wall (x = 22..33, z = 80 -> 36)
  g.clearBox(22, FLOOR2 - 1, 38, 33, FLOOR2 + 12, 81);
  for (let s = 0; s < 15; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..30
    const zBack = 80 - s * 3;
    const zFront = zBack - 2;
    g.box(22, GRADE + 2, zFront, 33, stepTop, zBack, graniteB);
    if (!isLod1) {
      g.box(22, stepTop, zBack, 33, stepTop, zBack, stoneTrim);
    }
  }
  if (!isLod1) {
    // 2F stairwell iron balustrades seated cleanly on uncut 2F slab (x=34..35, z=82..83)
    g.box(34, FLOOR2 + 1, 38, 35, FLOOR2 + 9, 39, ironDark);
    g.box(34, FLOOR2 + 1, 82, 35, FLOOR2 + 9, 83, ironDark);
    g.box(22, FLOOR2 + 1, 82, 23, FLOOR2 + 9, 83, ironDark);
    g.box(34, FLOOR2 + 8, 38, 35, FLOOR2 + 9, 83, ironMid);
    g.box(22, FLOOR2 + 8, 82, 35, FLOOR2 + 9, 83, ironMid);
    for (let bz = 42; bz <= 78; bz += 4) {
      g.box(34, FLOOR2 + 1, bz, 34, FLOOR2 + 7, bz, ironDark);
    }
  }

  // 5b. Flight 2 (2F 3.00m -> 3F 6.00m) along North wall (z = 22..33, x = 36 -> 80)
  g.clearBox(36, FLOOR3 - 1, 22, 78, FLOOR3 + 14, 33);
  for (let s = 0; s < 15; s++) {
    const stepTop = FLOOR2 + 2 + s * 2; // 32..60
    const xStart = 36 + s * 3;
    const xEnd = xStart + 2;
    g.box(xStart, FLOOR2 + 1, 22, xEnd, stepTop, 33, graniteB);
    if (!isLod1) {
      g.box(xStart, stepTop, 22, xStart, stepTop, 33, stoneTrim);
    }
  }
  if (!isLod1) {
    // 3F stairwell iron balustrades seated cleanly on uncut 3F deck slab (z=34..35, x=34..35)
    g.box(34, FLOOR3 + 1, 22, 35, FLOOR3 + 9, 23, ironDark);
    g.box(34, FLOOR3 + 1, 34, 35, FLOOR3 + 9, 35, ironDark);
    g.box(79, FLOOR3 + 1, 34, 80, FLOOR3 + 9, 35, ironDark);
    g.box(34, FLOOR3 + 8, 34, 80, FLOOR3 + 9, 35, ironMid);
    g.box(34, FLOOR3 + 8, 22, 35, FLOOR3 + 9, 35, ironMid);
    for (let bx = 38; bx <= 75; bx += 4) {
      g.box(bx, FLOOR3 + 1, 34, bx, FLOOR3 + 7, 34, ironDark);
    }
  }

  // 6. 1F East-Wall Guard Warming Hearth & Continuous Hollow Vertical Chimney Flue (x=84..90, z=50..62)
  g.box(84, GRADE + 2, 50, 90, FLOOR2 - 1, 62, foundDark);
  g.clearBox(83, GRADE + 3, 53, 88, GRADE + 10, 59); // West-facing hearth firebox
  g.box(85, GRADE + 3, 53, 88, GRADE + 4, 59, PAL.hearthEmber, 'emissive_lamp');
  // Continuous hollow vertical flue rising cleanly through 2F & 3F East parapet (y=10..77)
  g.box(85, FLOOR2, 52, 91, PLATE + 5, 60, graniteB);
  g.clearBox(87, GRADE + 10, 54, 89, PLATE + 6, 58);

  // 7. Colossal Rooftop Forged-Iron Signal Beacon Brazier & Four Corner Signal Flagpoles (3F Deck)
  // Stepped granite beacon altar at center (x=48..64, z=48..64, clear of North stairwell z=22..33)
  g.box(48, FLOOR3 + 1, 48, 64, FLOOR3 + 3, 64, graniteB);
  g.box(50, FLOOR3 + 4, 50, 62, FLOOR3 + 6, 62, stoneTrim);
  // Huge ribbed forged-iron brazier cauldron (y = 67..73)
  g.box(51, FLOOR3 + 7, 51, 61, FLOOR3 + 13, 61, ironDark);
  g.clearBox(53, FLOOR3 + 9, 53, 59, FLOOR3 + 13, 59);
  if (!isLod1) {
    g.box(50, FLOOR3 + 12, 50, 62, FLOOR3 + 13, 62, ironMid);
    g.clearBox(53, FLOOR3 + 12, 53, 59, FLOOR3 + 13, 59);
  }
  // Blazing nocturnal beacon fire (6-connected stacked molten flame core)
  g.box(53, FLOOR3 + 9, 53, 59, FLOOR3 + 14, 59, PAL.flameDeep, 'emissive_lamp');
  g.box(54, FLOOR3 + 15, 54, 58, FLOOR3 + 18, 58, PAL.flameMid, 'emissive_lamp');
  g.box(55, FLOOR3 + 19, 55, 57, FLOOR3 + 22, 57, PAL.flameCore, 'emissive_lamp');

  // Four corner bronze-tipped signal flagpoles & grounded corner battlement lanterns
  for (const [fx, fz] of [[P0 + 1, P0 + 1], [P1 - 1, P0 + 1], [P0 + 1, P1 - 1], [P1 - 1, P1 - 1]]) {
    g.box(fx - 1, FLOOR3 + 7, fz - 1, fx + 1, PLATE, fz + 1, stoneTrim);
    g.box(fx, FLOOR3 + 7, fz, fx, 108, fz, timberDark);
    g.box(fx, 109, fz, fx, 111, fz, bronzeGold);
    if (!isLod1) {
      // Corner battlement signal lantern mounted on grounded iron post seated on 3F deck
      const lx = fx < MID ? P0 + 3 : P1 - 4;
      const lz = fz < MID ? P0 + 3 : P1 - 4;
      g.box(lx, FLOOR3 + 1, lz, lx + 1, FLOOR3 + 7, lz + 1, ironDark);
      g.box(lx, FLOOR3 + 8, lz, lx + 1, FLOOR3 + 10, lz + 1, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // 8. Recessed Iron-Framed Watch Windows & Arrow Slits (12 glassPanes, clear of South portal)
  for (const wx of [34, MID, 78]) {
    buildWatchWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  }
  buildWatchWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: MID, y0: GRADE + 10, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  for (const wx of [34, 78]) {
    buildWatchWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  }
  buildWatchWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: MID, y0: GRADE + 10, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  for (const wz of [36, 76]) {
    buildWatchWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 9, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  }
  buildWatchWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 34, y0: GRADE + 10, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  for (const wz of [36, 76]) {
    buildWatchWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 9, halfW: 3, height: 11, tint: 0xffd27a }, isLod1);
  }

  // 9. Crimson-Gold Fortress Banners & Rooftop Signal Pennants (`clothParts = 8`, pin: 'top'/'left')
  clothRecords.push(
    { x: 36, y: 50, z: D + 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'top' },
    { x: 76, y: 50, z: D + 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'top' },
    { x: 36, y: 50, z: C - 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'top' },
    { x: 76, y: 50, z: C - 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'top' },
    { x: P0 + 5, y: 104, z: P0 + 1, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'left' },
    { x: P1 + 3, y: 104, z: P0 + 1, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'left' },
    { x: P0 + 5, y: 104, z: P1 - 1, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerGold, pin: 'left' },
    { x: P1 + 3, y: 104, z: P1 - 1, w: 0.9, h: 0.55, rotation: [0, 0, 0], tint: PAL.bannerCrimson, pin: 'left' },
  );

  // 10. Interior Guardroom & Pitch-Fuel Furnishings + Nocturnal Wall Sconces
  if (!isLod1) {
    // 1F Watch Roster Desk & Guard Bench near Hearth
    g.box(50, GRADE + 2, 24, 62, GRADE + 8, 30, timberDark);
    g.box(51, GRADE + 9, 25, 61, GRADE + 9, 29, floorOak);
    g.box(74, GRADE + 2, 52, 79, GRADE + 5, 60, timberMid);
    g.box(78, GRADE + 2, 24, 87, GRADE + 14, 34, timberDark);

    // 2F Pitch-Fuel Casks & Prep Table (SE corner, clear of both stairwells)
    g.box(76, FLOOR2 + 1, 62, 86, FLOOR2 + 9, 78, timberMid);
    g.box(78, FLOOR2 + 10, 66, 84, FLOOR2 + 14, 74, ironDark);

    // 1F & 2F Hanging Iron Chandeliers (bonded to ceiling beams)
    g.box(MID, FLOOR2 - 5, MID, MID, FLOOR2 - 1, MID, ironDark);
    g.box(MID - 1, FLOOR2 - 7, MID - 1, MID + 1, FLOOR2 - 5, MID + 1, PAL.lanternWarm, 'emissive_lamp');
    g.box(MID, FLOOR3 - 5, MID, MID, FLOOR3 - 1, MID, ironDark);
    g.box(MID - 1, FLOOR3 - 7, MID - 1, MID + 1, FLOOR3 - 5, MID + 1, PAL.lanternWarm, 'emissive_lamp');
  }

  // South Fortress Portal Flanking Iron Wall Sconces (visible at all LODs)
  for (const lx of [42, 70]) {
    g.box(lx, GRADE + 19, D + 1, lx + 1, GRADE + 20, D + 2, ironDark);
    g.box(lx, GRADE + 16, D + 1, lx + 1, GRADE + 18, D + 2, PAL.lanternWarm, 'emissive_lamp');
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
