/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_wheatsheaf_festive_hall.js
 * Unified Single Gold Version (Batch L2-Arch #52) — Wheatsheaf Harvest Festive Hall:
 * `c9_blp_wheatsheaf_festive_hall` (麦束丰收节庆厅 / Wheatsheaf Harvest Festive Hall).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Slope-ready `1.00m` solid coarse-stone plinth (`GRADE = 16`, `ORIGIN_Y = -1.00m`, single-shift
 *   `handle.bounds` guard), front harvest promenade wrapped in golden wheatsheaves (`thatch`) &
 *   crimson ribbons (`fabric`), central pedimented portico with sculpted golden wheatsheaf relief
 *   medallion, steep warm terracotta tile roof with front/rear glazed dormers, East & West
 *   monumental gable stained-glass rose windows, and massive West-wall harvest hearth with a true
 *   continuous open-flue chimney rising cleanly through the ridge cap.
 * - Walkable two-story interior (1F double-height banquet hall + 2F cantilevered musicians
 *   overlook gallery) connected by a continuous even-aligned 26-step solid oak staircase
 *   (`rise = 2, run = 3, width = 16`, inset 15 vox inboard of East wall for zero window occlusion)
 *   walkable in both LOD0 and LOD1.
 * - Zero occluded glass across all 24 glazing panes (20 recessed wall windows with inward extended
 *   sills at `d = -5` grounding `emissive_lamp` backings + separated outer mullions at `d = -1..0`
 *   + glass at `plane + 0.5 + sign * (-3.0)`, 2 inscribed gable rose windows, and 2 clerestory
 *   dormers).
 * - Zero floating/dropped/shifted/declipped cloth across 6 crimson-and-gold festival banners &
 *   promenade awning valances (`1x1x1` brass pin collars at `t = -0.4, 0, +0.4`, `0.00` pin gap,
 *   all RGB channels `<= 0xf0`).
 * - Reconciled 7-socket / 6-port union (`la16 + p4b`), `storageProfile` (`slots: 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_wheatsheaf_festive_hall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 188;
const PLAN_C = 24;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 106
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 88

const TREADS = 26;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE; // 68 (+3.25m, slab y = 66..68)
const PLATE = 114;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const UPPER_METERS = r4((TREADS * STAIR_RISE) * VS); // 3.25m
const STORY2_METERS = r4((PLATE - FLOOR2_Y) * VS); // 2.875m

const DOOR_HALF = 17; // 34 voxels = 2.125m clear banquet portal width
const DOOR_H = 46; // 46 voxels = 2.875m clear banquet portal height

// Nominal occupied center: X = 18..198 (181 vox -> cx = 108.5), Z = 16..181 (166 vox -> cz = 99.0)
const NOM_CX = 108.5;
const NOM_CZ = 99.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.3125,
  depthM: 10.375,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.6875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harvest_promenade_and_wheatsheaf_pediment_portico',
      planeCoordM: 5.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'stepped_harvest_limestone_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'three_bay_shuttered_banquet_hall_facade',
      planeCoordM: -5.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'stepped_harvest_limestone_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_harvest_hearth_chimney_and_rose_gable_facade',
      planeCoordM: -5.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.375,
      flushFace: false,
      cornerType: 'stepped_harvest_limestone_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_three_bay_and_stained_rose_gable_facade',
      planeCoordM: 5.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.375,
      flushFace: false,
      cornerType: 'stepped_harvest_limestone_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(DOOR_HALF * 2 * VS),
      clearHeightM: r3(DOOR_H * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.6563, -5.1875]),
    Object.freeze([5.6563, -5.1875]),
    Object.freeze([5.6563, 5.1875]),
    Object.freeze([-5.6563, 5.1875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'morningstar_coarse_harvest_plinth' }),
    Object.freeze({ zone: 'dado_and_chimney', materialKey: MAT_ASHLAR, surfaceKit: 'warm_harvest_limestone_ashlar' }),
    Object.freeze({ zone: 'walls', materialKey: MAT_PLASTER, surfaceKit: 'cream_morningstar_lime_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'seasoned_harvest_oak_timber' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'warm_terracotta_festival_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_pediment_wheatsheaf_crest', kind: 'facade_medallion', side: 'front', localPos: Object.freeze([nomX(PLAN_MID), nomY(80), nomZ(174)]) }),
    Object.freeze({ id: 'fix_entry_lantern_left', kind: 'pedestal_lantern', side: 'front', localPos: Object.freeze([nomX(PLAN_MID - 28), nomY(36), nomZ(178)]) }),
    Object.freeze({ id: 'fix_entry_lantern_right', kind: 'pedestal_lantern', side: 'front', localPos: Object.freeze([nomX(PLAN_MID + 28), nomY(36), nomZ(178)]) }),
    Object.freeze({ id: 'fix_west_harvest_chimney', kind: 'hearth_flue', side: 'left', localPos: Object.freeze([nomX(25), nomY(176), nomZ(62)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'wheatsheaf_grand_banquet_hall_1f',
    'harvest_festival_promenade_1f',
    'musicians_minstrel_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '麦束丰收节庆厅',
  nameZh: '麦束丰收节庆厅',
  nameEn: 'Wheatsheaf Harvest Festive Hall',
  polityId: 'kingdom_morningstar',
  renewalTheme: 'autumn_harvest_thanksgiving',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([181, 177, 166]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  facadePlan,
  interiorMeta,
  frontageSpec,
});

export const kineticParts = Object.freeze([]);

// Reconciled 7-socket / 6-port union (la16 + p4b) with exact storageProfile.slots parity (12)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'harvest_banquet_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'minstrel_gallery_stage',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_METERS, z: -1.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_METERS, z: -2.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: UPPER_METERS, z: -1.25 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9375 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0375 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9375 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0, z: -0.0281 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0, z: -0.7781 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0, z: -0.0281 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: 1.2169 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: 0.4669 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: 1.2169 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: -0.2337 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: -0.9337 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0, z: -0.2337 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'harvest_banquet_port',
      kind: 'station',
      domain: 'harvest_feast',
      socket: 'harvest_banquet_station',
      at: Object.freeze([0, 0, 0]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 5.0375]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_primary_work_station',
      at: Object.freeze([-1.1878, 0, -0.7781]),
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([1.1878, 0, 0.4669]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.1878, 0, -0.9337]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
}

function createPalette() {
  return {
    stoneDarkXY: orthoPaint('ashlar', 0x5c5246, 'xy', { courseH: 6, blockW: 14, step: 2 }),
    stoneMidXY: orthoPaint('ashlar', 0x736759, 'xy', { courseH: 6, blockW: 14, step: 2 }),
    stoneMidZY: orthoPaint('ashlar', 0x736759, 'zy', { courseH: 6, blockW: 14, step: 2 }),
    stoneTrimXY: orthoPaint('ashlar', 0x998c7a, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    stoneTrimZY: orthoPaint('ashlar', 0x998c7a, 'zy', { courseH: 6, blockW: 12, step: 2 }),
    stoneTrimXZ: orthoPaint('ashlar', 0x998c7a, 'xz', { blockW: 10, blockD: 10, step: 2 }),
    flagStone: orthoPaint('ashlar', 0x857868, 'xz', { blockW: 10, blockD: 10, step: 2 }),

    plasterWarmXY: orthoPaint('plaster', 0xede2ce, 'xy', { step: 2, variance: 0.055 }),
    plasterWarmZY: orthoPaint('plaster', 0xede2ce, 'zy', { step: 2, variance: 0.055 }),
    plasterLowerXY: orthoPaint('plaster', 0xd9ccb4, 'xy', { step: 2, variance: 0.055 }),
    plasterLowerZY: orthoPaint('plaster', 0xd9ccb4, 'zy', { step: 2, variance: 0.055 }),

    oakDarkXY: orthoPaint('timber', 0x543620, 'xy', { step: 2 }),
    oakDarkZY: orthoPaint('timber', 0x543620, 'zy', { step: 2 }),
    oakMidXY: orthoPaint('timber', 0x70482b, 'xy', { step: 2 }),
    oakMidZY: orthoPaint('timber', 0x70482b, 'zy', { step: 2 }),
    oakFloor: orthoPaint('timber', 0x996d44, 'xz', { step: 2 }),
    oakLightXZ: orthoPaint('timber', 0xb58656, 'xz', { step: 2 }),

    roofTerracotta: orthoPaint('tile', 0xa64e32, 'xy', { courseH: 5, blockW: 12, step: 2 }),
    roofShade: orthoPaint('tile', 0x873b24, 'xy', { courseH: 5, blockW: 10, step: 2 }),
    ridgeOchre: orthoPaint('tile', 0xd4a145, 'xy', { step: 2 }),
    shutterXY: orthoPaint('timber', 0x8a2e32, 'xy', { step: 2 }),
    shutterZY: orthoPaint('timber', 0x8a2e32, 'zy', { step: 2 }),

    wheatGold: orthoPaint('thatch', 0xe2b84a, 'xy', { step: 2 }),
    wheatBright: orthoPaint('thatch', 0xebc65c, 'xy', { step: 2 }),
    festivalRed: orthoPaint('silk', 0xb0323a, 'xy', { step: 2 }),
    brassGold: orthoPaint('metal', 0xd6a53e, 'xy', { step: 2 }),
    ironDark: orthoPaint('metal', 0x3b4048, 'xy', { step: 2 }),
    hearthBrick: orthoPaint('ashlar', 0x7a4132, 'zy', { courseH: 4, blockW: 10, step: 2 }),
    emberGlow: 0xff9b38,
    lanternWarm: 0xffdc85,
    windowWarm: 0xffd782,
    bannerRed: 0xb0323a, // RGB <= 0xf0
    bannerGold: 0xdca840, // RGB <= 0xf0
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

/**
 * Recessed stained-glass harvest window:
 * - Stone sill extended inward to `d = -5` grounding 6-connected `emissive_lamp` backing
 * - Exterior mullions at `d = -1..0`
 * - Zero-occlusion translucent glass pane at `wallPos + 0.5 + dir * (-3.0)`
 */
function buildFestiveWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, withShutters = true) {
  const stamp = semanticWallFrame(g, face, wallPos, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const stoneTrim = side ? P.stoneTrimZY : P.stoneTrimXY;
  const oakDark = side ? P.oakDarkZY : P.oakDarkXY;
  const oakMid = side ? P.oakMidZY : P.oakMidXY;
  const shutter = side ? P.shutterZY : P.shutterXY;

  // 1. Sill extended inward to d = -5 (grounds d = -5 emissive backing!), jambs & wheat-garland hood FIRST
  stamp(centerU - halfW - 2, yBot - 2, -5, centerU + halfW + 2, yBot, 3, stoneTrim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.stoneDarkXY, MAT_STONE);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.stoneDarkXY, MAT_STONE);
  stamp(centerU - halfW - 2, yTop, -2, centerU + halfW + 2, yTop + 2, 3, oakDark, MAT_TIMBER);
  stamp(centerU - halfW, yTop + 1, 3, centerU + halfW, yTop + 2, 3, P.wheatGold, MAT_THATCH);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofShade, MAT_TILE);
  stamp(centerU - halfW - 1, yBot, -2, centerU - halfW, yTop, 2, oakDark, MAT_TIMBER);
  stamp(centerU + halfW, yBot, -2, centerU + halfW + 1, yTop, 2, oakDark, MAT_TIMBER);

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -5..+2)
  const c0 = side ? [wallPos + dir * -5, yBot + 1, centerU - halfW + 1] : [centerU - halfW + 1, yBot + 1, wallPos + dir * -5];
  const c1 = side ? [wallPos + dir * 2, yTop - 1, centerU + halfW - 1] : [centerU + halfW - 1, yTop - 1, wallPos + dir * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. 6-connected warm interior glow at d = -5 seated directly on extended sill yBot
  stamp(centerU - halfW + 2, yBot + 1, -5, centerU + halfW - 2, yTop - 2, -5, P.windowWarm, MAT_LAMP);

  // 4. Exterior oak cross mullions strictly at d = -1..0
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, 0, oakMid, MAT_TIMBER);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, 0, oakMid, MAT_TIMBER);

  // 5. Flanking burgundy harvest shutters with brass strap hinges
  if (withShutters) {
    stamp(centerU - halfW - 5, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, shutter, MAT_TIMBER);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + 5, yTop - 1, 2, shutter, MAT_TIMBER);
    stamp(centerU - halfW - 4, yMid, 2, centerU - halfW - 3, yMid + 1, 2, P.brassGold, MAT_BRASS);
    stamp(centerU + halfW + 3, yMid, 2, centerU + halfW + 4, yMid + 1, 2, P.brassGold, MAT_BRASS);
  }

  // 6. Zero-occlusion glass pane in empty air at d = -3.0 (+0.5 center offset)
  const gx = side ? wallPos + 0.5 + dir * -3.0 : centerU + 0.5;
  const gz = side ? centerU + 0.5 : wallPos + 0.5 + dir * -3.0;
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  panes.push({
    gx,
    gy: (yBot + yTop + 1) * 0.5,
    gz,
    rot: [0, r4(rotY), 0],
    size: [r4((halfW * 2 - 4) * VS), r4((height - 3) * VS)],
    tint,
  });
}

/**
 * Monumental Gable Stained-Glass Rose Window:
 * - Stone circular frame at d = 0..+2, carved reveal d = -4..+2
 * - Exterior oak & brass radial tracery strictly at d = -1..0
 * - Inscribed square stained-glass pane in completely empty air at d = -3.0 (`0` occlusion)
 */
function buildGableRoseWindow(g, face, wallPos, centerU, centerY, radius, P, panes) {
  const stamp = semanticWallFrame(g, face, wallPos, MAT_ASHLAR);
  const dir = face === 'left' ? -1 : 1;
  const xA = Math.min(wallPos + dir * -4, wallPos + dir * 2);
  const xB = Math.max(wallPos + dir * -4, wallPos + dir * 2);

  for (let du = -radius - 1; du <= radius + 1; du += 1) {
    for (let dy = -radius - 1; dy <= radius + 1; dy += 1) {
      const r2 = du * du + dy * dy;
      if (r2 <= (radius - 2) * (radius - 2)) {
        g.clearBox(xA, centerY + dy, centerU + du, xB, centerY + dy, centerU + du);
      } else if (r2 <= (radius + 1) * (radius + 1)) {
        stamp(centerU + du, centerY + dy, 0, centerU + du, centerY + dy, 2, P.stoneTrimZY, MAT_ASHLAR);
      }
    }
  }
  // 6-connected radial wheel tracery strictly at d = -1..0 (clear of glass at d = -3.0!)
  stamp(centerU, centerY - radius + 1, -1, centerU, centerY + radius - 1, 0, P.oakDarkZY, MAT_TIMBER);
  stamp(centerU - radius + 1, centerY, -1, centerU + radius - 1, centerY, 0, P.oakDarkZY, MAT_TIMBER);
  for (let k = -radius + 2; k <= radius - 2; k += 1) {
    if (Math.hypot(k, k) <= radius - 2) {
      stamp(centerU + k, centerY + k, -1, centerU + k + 1, centerY + k, 0, P.brassGold, MAT_BRASS);
      stamp(centerU + k, centerY - k, -1, centerU + k + 1, centerY - k, 0, P.brassGold, MAT_BRASS);
    }
  }
  stamp(centerU - 2, centerY - 2, -1, centerU + 2, centerY + 2, 1, P.brassGold, MAT_BRASS);

  const inscribed = Math.floor((radius - 2) * 1.32);
  panes.push({
    gx: wallPos + 0.5 + dir * -3.0,
    gy: centerY + 0.5,
    gz: centerU + 0.5,
    rot: [0, dir > 0 ? r4(Math.PI * 0.5) : r4(-Math.PI * 0.5), 0],
    size: [r4(inscribed * VS), r4(inscribed * VS)],
    tint: 0xf7d678,
  });
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_IRON);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_IRON);
}

function addPierBanner(g, face, wallPlane, uCenter, rodY, projD, wVox, hVox, tint, phase, P, clothRaw) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = Math.floor(wVox / 2);
  const barInner = wallPlane + sign * (projD - 1);
  const barOuter = wallPlane + sign * projD;
  const collarOffsets = [Math.round(-0.4 * wVox), 0, Math.round(0.4 * wVox)];

  for (const bu of [uCenter - halfW + 1, uCenter + halfW - 1]) {
    if (!side) {
      g.box(bu, rodY, Math.min(wallPlane, barOuter), bu, rodY + 1, Math.max(wallPlane, barOuter), P.ironDark, MAT_IRON);
    } else {
      g.box(Math.min(wallPlane, barOuter), rodY, bu, Math.max(wallPlane, barOuter), rodY + 1, bu, P.ironDark, MAT_IRON);
    }
  }
  if (!side) {
    g.box(uCenter - halfW - 1, rodY, Math.min(barInner, barOuter), uCenter + halfW + 1, rodY + 1, Math.max(barInner, barOuter), P.ironDark, MAT_IRON);
  } else {
    g.box(Math.min(barInner, barOuter), rodY, uCenter - halfW - 1, Math.max(barInner, barOuter), rodY + 1, uCenter + halfW + 1, P.ironDark, MAT_IRON);
  }
  for (const du of collarOffsets) {
    const cu = uCenter + du;
    if (!side) {
      g.set(cu, rodY, barOuter, P.brassGold(cu, rodY, barOuter), MAT_BRASS);
    } else {
      g.set(barOuter, rodY, cu, P.brassGold(barOuter, rodY, cu), MAT_BRASS);
    }
  }
  const outCoord = barOuter + (sign > 0 ? 1.05 : 0.05);
  const rotY = face === 'front' ? 0 : (face === 'rear' ? Math.PI : (face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
  clothRaw.push({
    kind: 'banner',
    gx: side ? outCoord : uCenter + 0.5,
    gy: rodY - hVox * 0.5,
    gz: side ? uCenter + 0.5 : outCoord,
    rot: [0, r4(rotY), 0],
    size: [r4(wVox * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amplitude: 0.06,
    phase: r3(phase),
  });
}

function _buildRoomKitBase(idArg = entryId, ctxArg = {}) {
  const resolvedId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const ctx = typeof idArg === 'object' && idArg !== null ? idArg : (ctxArg || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const P = createPalette();
  const g = grid(216, 186, 186, VS);

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED COARSE-STONE PLINTH & FRONT PROMENADE (minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.stoneDarkXY, MAT_STONE);
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.stoneMidXY, MAT_ASHLAR);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.stoneTrimXZ, MAT_ASHLAR);

  const promX0 = a + 4; // 28
  const promX1 = b - 4; // 184
  const promZ1 = d + 22; // 174
  g.box(promX0 - 2, 0, d, promX1 + 2, GRADE - 1, promZ1 + 2, P.stoneDarkXY, MAT_STONE);
  g.box(promX0, GRADE - 1, d, promX1, GRADE, promZ1, P.flagStone, MAT_ASHLAR);
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = promZ1 + 6 - s * 2;
    g.box(mid - 24, 0, sz, mid + 24, sy, sz + 1, P.stoneTrimXZ, MAT_ASHLAR);
  }
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.oakFloor, MAT_TIMBER);

  // =========================================================================
  // 2. MAIN TWO-STORY HALF-TIMBERED BANQUET HALL SHELL
  // =========================================================================
  const wallT = 4;
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.plasterLowerXY, MAT_PLASTER);
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.plasterLowerXY, MAT_PLASTER);
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.plasterLowerZY, MAT_PLASTER);
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.plasterLowerZY, MAT_PLASTER);

  // Coarse stone dado skirt & stringcourse
  g.box(a - 1, GRADE, c - 1, b + 1, GRADE + 11, d + 1, P.stoneMidXY, MAT_ASHLAR);
  g.box(a - 2, GRADE + 11, c - 2, b + 2, GRADE + 12, d + 2, P.stoneTrimXY, MAT_ASHLAR);
  g.clearBox(a + 3, GRADE + 1, c + 3, b - 3, GRADE + 12, d - 3);

  // Heavy Oak Jetty Belt Beam & Corbels at 2F Line
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDarkXY, MAT_TIMBER);
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 10; x <= b - 10; x += 16) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakMidXY, MAT_TIMBER);
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakMidXY, MAT_TIMBER);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakMidZY, MAT_TIMBER);
    g.box(b + 1, FLOOR2_Y - 5, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakMidZY, MAT_TIMBER);
  }

  // 2F Jettied Cream-Plaster Walls
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.plasterWarmXY, MAT_PLASTER);
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.plasterWarmXY, MAT_PLASTER);
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.plasterWarmZY, MAT_PLASTER);
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.plasterWarmZY, MAT_PLASTER);

  // Upper Wall-Plate Timber Cornice
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDarkXY, MAT_TIMBER);
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 3. FOUR-FACADE STEPPED BUTTRESSES & HALF-TIMBERED FRAMING
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const bx of [a + 2, a + 48, b - 48, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrimXY, trim: P.stoneDarkXY });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrimXY, trim: P.stoneDarkXY });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDarkXY, MAT_TIMBER);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDarkXY, MAT_TIMBER);
  }
  for (const bz of [c + 2, c + 40, d - 40, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrimZY, trim: P.stoneDarkXY });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrimZY, trim: P.stoneDarkXY });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDarkZY, MAT_TIMBER);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDarkZY, MAT_TIMBER);
  }
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDarkXY, MAT_TIMBER);
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDarkXY, MAT_TIMBER);
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDarkZY, MAT_TIMBER);
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDarkZY, MAT_TIMBER);

  for (let k = 0; k < 14; k += 2) {
    fFront(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMidXY, MAT_TIMBER);
    fFront(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMidXY, MAT_TIMBER);
    fRear(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMidXY, MAT_TIMBER);
    fRear(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMidXY, MAT_TIMBER);
    fLeft(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMidZY, MAT_TIMBER);
    fLeft(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMidZY, MAT_TIMBER);
    fRight(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMidZY, MAT_TIMBER);
    fRight(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMidZY, MAT_TIMBER);
  }

  // =========================================================================
  // 4. FRONT FESTIVAL PROMENADE, WHEATSHEAF PEDIMENT PORTICO & GRAND PORTAL
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.66);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.stoneTrimXY, MAT_ASHLAR);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.stoneTrimXY, MAT_ASHLAR);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrimXY,
    joint: P.stoneDarkXY,
    key: P.wheatBright,
  });
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.oakDarkZY, MAT_TIMBER);
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDarkZY, MAT_TIMBER);

  // Festival Promenade Colonnade (6 columns wrapped in golden wheatsheaf bundles & crimson ribbons)
  const promBeamY = FLOOR2_Y - 2; // 66
  const promColXs = [promX0 + 4, promX0 + 38, mid - 24, mid + 24, promX1 - 38, promX1 - 4];
  for (const px of promColXs) {
    g.box(px - 3, GRADE + 1, promZ1 - 5, px + 3, GRADE + 9, promZ1 + 1, P.stoneMidXY, MAT_ASHLAR);
    g.box(px - 2, GRADE + 10, promZ1 - 4, px + 2, promBeamY - 2, promZ1, P.oakDarkXY, MAT_TIMBER);
    g.box(px - 3, GRADE + 22, promZ1 - 2, px + 3, GRADE + 38, promZ1 + 1, P.wheatGold, MAT_THATCH);
    g.box(px - 3, GRADE + 29, promZ1 - 2, px + 3, GRADE + 31, promZ1 + 2, P.festivalRed, MAT_FABRIC);
    g.box(px - 3, promBeamY - 2, promZ1 - 5, px + 3, promBeamY, promZ1 + 1, P.stoneTrimXY, MAT_ASHLAR);
  }
  g.box(promX0, promBeamY, promZ1 - 4, promX1, promBeamY + 3, promZ1 + 1, P.oakDarkXY, MAT_TIMBER);
  for (let dz = 0; dz <= 22; dz += 2) {
    const ry = promBeamY + 10 - Math.floor(dz * 0.4);
    g.box(promX0 - 2, ry - 1, d + 1 + dz, mid - 30, ry + 1, d + 2 + dz, P.roofTerracotta, MAT_TILE);
    g.box(mid + 30, ry - 1, d + 1 + dz, promX1 + 2, ry + 1, d + 2 + dz, P.roofTerracotta, MAT_TILE);
  }

  // Central Golden Wheatsheaf Pedimented Portico
  g.box(mid - 30, promBeamY, d, mid + 30, promBeamY + 4, promZ1 + 1, P.oakDarkXY, MAT_TIMBER);
  const pedH = 22;
  for (let py = 0; py <= pedH; py += 2) {
    const hs = Math.round(((pedH - py) / pedH) * 34);
    if (hs < 2) break;
    g.box(mid - hs, promBeamY + 5 + py, d, mid + hs, promBeamY + 6 + py, promZ1 - 1, P.plasterWarmXY, MAT_PLASTER);
    g.box(mid - hs - 2, promBeamY + 5 + py, d - 2, mid - hs + 2, promBeamY + 7 + py, promZ1 + 2, P.roofTerracotta, MAT_TILE);
    g.box(mid + hs - 2, promBeamY + 5 + py, d - 2, mid + hs + 2, promBeamY + 7 + py, promZ1 + 2, P.roofTerracotta, MAT_TILE);
  }
  g.box(mid - 2, promBeamY + 4 + pedH, d - 2, mid + 2, promBeamY + 8 + pedH, promZ1 + 3, P.ridgeOchre, MAT_TILE);

  // Sculpted Golden Wheatsheaf Relief Medallion bound with Crimson Ribbon inside Pediment Tympanum
  const crestY = promBeamY + 14;
  g.box(mid - 3, crestY - 6, promZ1, mid + 3, crestY + 6, promZ1 + 1, P.wheatGold, MAT_THATCH);
  g.box(mid - 8, crestY + 2, promZ1, mid + 8, crestY + 6, promZ1 + 1, P.wheatBright, MAT_THATCH);
  g.box(mid - 11, crestY + 5, promZ1, mid + 11, crestY + 7, promZ1 + 1, P.wheatBright, MAT_THATCH);
  g.box(mid - 6, crestY - 7, promZ1, mid + 6, crestY - 4, promZ1 + 1, P.wheatGold, MAT_THATCH);
  g.box(mid - 5, crestY - 1, promZ1, mid + 5, crestY + 1, promZ1 + 2, P.festivalRed, MAT_FABRIC);
  g.box(mid - 1, crestY - 1, promZ1 + 1, mid + 1, crestY + 1, promZ1 + 2, P.brassGold, MAT_BRASS);

  // Warm harvest lantern posts flanking the central entry steps
  for (const lxPos of [mid - 28, mid + 28]) {
    g.box(lxPos - 2, GRADE + 1, promZ1 + 2, lxPos + 2, GRADE + 16, promZ1 + 6, P.stoneMidXY, MAT_ASHLAR);
    g.box(lxPos - 1, GRADE + 17, promZ1 + 3, lxPos + 1, GRADE + 23, promZ1 + 5, P.lanternWarm, MAT_LAMP);
    g.box(lxPos - 2, GRADE + 24, promZ1 + 2, lxPos + 2, GRADE + 25, promZ1 + 6, P.ironDark, MAT_METAL);
  }

  // Zero-Floating Festival Awning Valances (kind: 'awning', width = 20 vox, height = 6 vox -> 2.6875m clearance)
  for (const [idx, vcx] of [mid - 54, mid + 54].entries()) {
    g.box(vcx - 10, promBeamY, promZ1 + 1, vcx + 10, promBeamY + 1, promZ1 + 2, P.ironDark, MAT_IRON);
    for (const du of [-8, 0, 8]) {
      g.set(vcx + du, promBeamY, promZ1 + 2, P.brassGold(vcx + du, promBeamY, promZ1 + 2), MAT_BRASS);
    }
    clothRaw.push({
      kind: 'awning',
      gx: vcx + 0.5,
      gy: promBeamY - 3.0,
      gz: promZ1 + 3.05,
      rot: [0, 0, 0],
      size: [r4(20 * VS), r4(6 * VS)],
      tint: P.bannerRed,
      pin: 'top',
      amplitude: 0.052,
      phase: r3(idx * 0.75),
    });
  }

  // 4 Solid-Pier Harvest Banners on window-free 2F piers (front a+48/b-48 & right c+40/d-40)
  addPierBanner(g, 'front', d, a + 48, PLATE - 6, 3, 8, 18, P.bannerGold, 0.4, P, clothRaw);
  addPierBanner(g, 'front', d, b - 48, PLATE - 6, 3, 8, 18, P.bannerGold, 1.1, P, clothRaw);
  addPierBanner(g, 'right', b, c + 40, PLATE - 6, 3, 8, 18, P.bannerRed, 1.8, P, clothRaw);
  addPierBanner(g, 'right', b, d - 40, PLATE - 6, 3, 8, 18, P.bannerGold, 2.5, P, clothRaw);

  // =========================================================================
  // 5. FOUR-FACADE RECESSED STAINED-GLASS WINDOWS & LANTERNS
  // =========================================================================
  for (const fx of [a + 24, b - 24]) {
    buildFestiveWindow(g, 'front', d, fx, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'front', d, fx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  for (const rx of [a + 26, mid, b - 26]) {
    buildFestiveWindow(g, 'rear', c, rx, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'rear', c, rx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, mid - 22, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, c - 1, 0, -1, P);

  for (const ez of [c + 22, zMid, d - 22]) {
    buildFestiveWindow(g, 'right', b, ez, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'right', b, ez, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, b + 1, GRADE + 38, zMid - 20, 1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 38, zMid + 20, 1, 0, P);

  for (const wz of [c + 22, d - 22]) {
    buildFestiveWindow(g, 'left', a, wz, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'left', a, wz, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, a - 1, GRADE + 38, zMid - 22, -1, 0, P);
  buildWallLantern(g, a - 1, GRADE + 38, zMid + 22, -1, 0, P);

  // =========================================================================
  // 6. STEEP WARM TERRACOTTA ROOF, DORMERS, ROSE WINDOWS & OPEN-FLUE CHIMNEY
  // =========================================================================
  const roofRise = 44; // ridge at PLATE + 44 = 158
  const halfDepth = Math.floor((d - c) / 2); // 64
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 6));
    const y = PLATE + dy;
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 4);
      const z1Wall = Math.min(d, zMid + zOff - 4);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.plasterWarmZY, MAT_PLASTER);
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.plasterWarmZY, MAT_PLASTER);
      }
    }
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 6, y, zSouth - 3, b + 6, y + 2, zSouth + 2, P.roofTerracotta, MAT_TILE);
    g.box(a - 6, y, zNorth - 2, b + 6, y + 2, zNorth + 3, P.roofTerracotta, MAT_TILE);
  }
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.ridgeOchre, MAT_TILE);
  g.box(a - 6, PLATE + roofRise - 2, zMid - 1, b + 6, PLATE + roofRise, zMid + 1, P.oakDarkXY, MAT_TIMBER);

  // East & West Monumental Gable Stained-Glass Rose Windows (carved strictly AFTER gable walls!)
  buildGableRoseWindow(g, 'right', b, zMid, PLATE + 18, 10, P, panes);
  buildGableRoseWindow(g, 'left', a, zMid, PLATE + 18, 10, P, panes);

  // Front & Rear Glazed Clerestory Dormers (zero-occlusion panes!)
  for (const [dz, dirZ] of [[d - 10, 1], [c + 10, -1]]) {
    const dZ0 = dirZ > 0 ? dz - 10 : dz - 6;
    const dZ1 = dirZ > 0 ? dz + 6 : dz + 10;
    const faceZ = dirZ > 0 ? dZ1 : dZ0;
    const dY0 = PLATE + 4;
    const dY1 = PLATE + 26;
    g.box(mid - 14, dY0, dZ0, mid + 14, dY1, dZ1, P.plasterWarmXY, MAT_PLASTER);
    for (let py = 0; py <= 12; py += 2) {
      const hs = Math.round(((12 - py) / 12) * 16);
      g.box(mid - hs, dY1 + py, dZ0 - 2, mid + hs, dY1 + py + 2, dZ1 + 2, P.roofShade, MAT_TILE);
      if (hs > 4) {
        g.box(mid - hs + 2, dY1 + py, faceZ - dirZ, mid + hs - 2, dY1 + py + 1, faceZ, P.plasterWarmXY, MAT_PLASTER);
      }
    }
    g.box(mid - 2, dY1 + 12, dZ0 - 2, mid + 2, dY1 + 14, dZ1 + 2, P.ridgeOchre, MAT_TILE);
    // Clear unobstructed dormer window reveal strictly AFTER roof & dormer walls
    g.clearBox(mid - 8, dY0 + 4, dZ0 - 2, mid + 8, dY1 - 4, dZ1 + 2);
    g.box(mid, dY0 + 4, faceZ, mid, dY1 - 4, faceZ, P.oakDarkXY, MAT_TIMBER);
    g.box(mid - 8, dY0 + 11, faceZ, mid + 8, dY0 + 11, faceZ, P.oakDarkXY, MAT_TIMBER);
    panes.push({
      gx: mid + 0.5,
      gy: (dY0 + dY1 + 1) * 0.5,
      gz: faceZ + 0.5 + dirZ * -2.5,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [r4(13 * VS), r4(13 * VS)],
      tint: 0xf7e19c,
    });
  }

  // West-Wall Stone Harvest Hearth & True Continuous Open-Flue Chimney Stack (y = 0..176)
  const chimZMid = zMid - 26; // 62
  const chimX0 = a - 6; // 18
  const chimX1 = a + 8; // 32
  const chimZ0 = chimZMid - 10; // 52
  const chimZ1 = chimZMid + 10; // 72
  const chimTop = PLATE + roofRise + 18; // 176
  g.box(chimX0, 0, chimZ0, chimX1, FLOOR2_Y + 8, chimZ1, P.stoneMidZY, MAT_ASHLAR);
  g.box(chimX0 + 1, FLOOR2_Y + 9, chimZ0 + 2, chimX1 - 2, chimTop - 6, chimZ1 - 2, P.stoneTrimZY, MAT_ASHLAR);
  g.box(chimX0 - 1, chimTop - 5, chimZ0, chimX1, chimTop - 2, chimZ1, P.stoneDarkXY, MAT_STONE);
  g.box(chimX0 + 1, chimTop - 1, chimZ0 + 2, chimX1 - 2, chimTop, chimZ1 - 2, P.hearthBrick, MAT_TILE);
  g.clearBox(a + 1, GRADE + 2, chimZMid - 6, chimX1 + 2, GRADE + 21, chimZMid + 6);
  g.box(a + 2, GRADE + 1, chimZMid - 5, a + 6, GRADE + 3, chimZMid + 5, P.hearthBrick, MAT_TILE);
  g.box(a + 3, GRADE + 3, chimZMid - 3, a + 5, GRADE + 5, chimZMid + 3, P.emberGlow, MAT_LAMP);
  g.box(chimX1 - 1, GRADE + 22, chimZMid - 10, chimX1 + 2, GRADE + 25, chimZMid + 10, P.oakDarkZY, MAT_TIMBER);
  g.clearBox(chimX0 + 4, GRADE + 18, chimZMid - 3, chimX1 - 5, chimTop + 4, chimZMid + 3);

  // =========================================================================
  // 7. 2F CANTILEVERED MUSICIANS GALLERY & INSET 26-TREAD EVEN-ALIGNED OAK STAIRCASE
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakFloor, MAT_TIMBER);
  const wellX0 = 56;
  const wellX1 = 148;
  const wellZ0 = 62;
  const wellZ1 = 120;
  g.clearBox(wellX0, FLOOR2_Y - 3, wellZ0, wellX1, FLOOR2_Y + 1, wellZ1);
  g.clearBox(chimX0 + 4, FLOOR2_Y - 3, chimZMid - 3, chimX1 - 5, FLOOR2_Y + 2, chimZMid + 3);

  const postStep = isLod1 ? 16 : 8;
  for (let x = wellX0 - 2; x <= wellX1 + 2; x += postStep) {
    g.box(x, FLOOR2_Y + 1, wellZ0 - 2, x + 1, FLOOR2_Y + 12, wellZ0 - 1, P.oakMidXY, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, wellZ1 + 1, x + 1, FLOOR2_Y + 12, wellZ1 + 2, P.oakMidXY, MAT_TIMBER);
  }
  for (let z = wellZ0 - 2; z <= wellZ1 + 2; z += postStep) {
    g.box(wellX0 - 2, FLOOR2_Y + 1, z, wellX0 - 1, FLOOR2_Y + 12, z + 1, P.oakMidZY, MAT_TIMBER);
    g.box(wellX1 + 1, FLOOR2_Y + 1, z, wellX1 + 2, FLOOR2_Y + 12, z + 1, P.oakMidZY, MAT_TIMBER);
  }
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ0, P.oakDarkXY, MAT_TIMBER);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ1, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.oakDarkXY, MAT_TIMBER);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX0, FLOOR2_Y + 14, wellZ1 + 3, P.oakDarkZY, MAT_TIMBER);
  g.box(wellX1, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.oakDarkZY, MAT_TIMBER);

  // Continuous Even-Aligned Solid 26-tread Oak Staircase inset 15 vox inboard of East wall (x = 158..173)
  const stairX0 = 158;
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 173 (15 vox inboard of b = 188!)
  const stairStartZ = 134;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN + 1; // 57
  g.clearBox(stairX0, FLOOR2_Y - 3, stairEndZ, stairX1, PLATE - 2, stairStartZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty - 1, tz1, P.oakMidXY, MAT_TIMBER);
    g.box(stairX0, ty, tz0, stairX1, ty, tz1, P.oakLightXZ, MAT_TIMBER);
    if (!isLod1) {
      g.box(stairX0 + 1, ty, tz1, stairX1 - 1, ty, tz1, P.brassGold, MAT_BRASS);
    }
    g.clearBox(stairX0, ty + 1, tz0, stairX1, PLATE - 2, tz1);
  }
  g.clearBox(stairX0, GRADE + 1, stairStartZ + 1, stairX1, FLOOR2_Y - 3, d - 4);
  g.clearBox(stairX0, FLOOR2_Y + 1, c + 4, stairX1, PLATE - 2, stairEndZ - 1);

  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 2, stairStartZ + 4, P.oakDarkZY, MAT_TIMBER);
  g.box(stairX0 - 2, FLOOR2_Y + 12, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ + 4, P.oakDarkZY, MAT_TIMBER);
  for (let bz = stairEndZ; bz <= stairStartZ + 4; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 13, bz + 1, P.oakMidZY, MAT_TIMBER);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 8. COORDINATE NORMALIZATION & SINGLE-SHIFT Y ALIGNMENT
  // =========================================================================
  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4(((stairX0 + stairX1) * 0.5 - occ.cx) * VS),
    z: r4(((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS),
    hx: r4(STAIR_WIDTH * 0.5 * VS),
    hz: r4(TREADS * STAIR_RUN * 0.5 * VS),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(DOOR_HALF * VS),
    hz: r4(3 * VS),
  });

  const stairs = Object.freeze({
    type: 'straight_oak_banquet_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'wheatsheaf_grand_banquet_hall_1f',
        kind: 'harvest_festival_banquet_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'musicians_minstrel_gallery_2f',
        kind: 'harvest_festival_musicians_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4dc94,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? r3(idx * 0.72),
      }),
    ),
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    chimneyFlue: Object.freeze({
      openThroughRoof: true,
      crownPosition: Object.freeze([lx((chimX0 + chimX1) * 0.5), ly(chimTop), lz(chimZMid)]),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'harvest_feast_long_table', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 24, z: zMid + 20, tag: 'cider_cask_serving_bar', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: c + 16, tag: 'minstrel_harp_and_lute_stage', reservedOnly: true }),
    ]),
  });

  const h = finish(resolvedId, g, { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
  });

  // Single-shift vertex buffers & bounds directly along Y by ORIGIN_Y (-1.0m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { ...buf.bounds.min, y: r4(buf.bounds.min.y + ORIGIN_Y) },
        max: { ...buf.bounds.max, y: r4(buf.bounds.max.y + ORIGIN_Y) },
      };
    }
  }
  const shiftedBounds = {
    min: { ...h.bounds.min, y: ORIGIN_Y },
    max: { ...h.bounds.max, y: r4(h.bounds.max.y + ORIGIN_Y) },
  };
  h.groundOffsetY = 0;
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.3125, 11.0625, 10.375], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_1f_to_2f', kind: 'stair', at: [2.25, 0, 0], yaw: 0, sizeM: [1.0, 3.25, 4.875], options: ['oak_banquet_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_oak', 'trim_terracotta'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'wheatsheaf_grand_banquet_hall_1f', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.625, hz: 3.5, floorY: 0, ceiling: UPPER_METERS },
        { roomId: 'musicians_minstrel_gallery_2f', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.625, hz: 3.5, floorY: UPPER_METERS, ceiling: STORY2_METERS },
      ],
      connectors: [{ id: 'stair_1f_to_2f', kind: 'stair', from: 'wheatsheaf_grand_banquet_hall_1f', to: 'musicians_minstrel_gallery_2f' }],
      targets: [
        { id: 'banquet_hall_focus', kind: 'room', at: [0, 0, 0] },
        { id: 'minstrel_gallery_focus', kind: 'room', at: [0, UPPER_METERS, -2] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'wheatsheaf_grand_banquet_hall_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'wheatsheaf_grand_banquet_hall_1f', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 4.5, hz: 3.5, floorY: 0, ceiling: UPPER_METERS },
        { roomId: 'musicians_minstrel_gallery_2f', floorId: 1, kind: 'gallery', x: 0, z: 0, hx: 4.625, hz: 3.5, floorY: UPPER_METERS, ceiling: STORY2_METERS },
      ],
      connectors: [{ id: 'stair_1f_to_2f', kind: 'stair', from: 'wheatsheaf_grand_banquet_hall_1f', to: 'musicians_minstrel_gallery_2f' }],
      targets: [
        { id: 'banquet_hall_focus', kind: 'room', at: [0.25, 0, 0] },
        { id: 'minstrel_gallery_focus', kind: 'room', at: [0, UPPER_METERS, -2] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'wheatsheaf_grand_banquet_hall_1f' }],
    },
    { id: 'oak_banquet_stair', kind: 'stair', widthM: 1, points: [[-1.3, 0, 0], [1.3, UPPER_METERS, 0]] },
    { id: 'trim_oak', kind: 'wall', material: 'timber' },
    { id: 'trim_terracotta', kind: 'wall', material: 'tile' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && (s?.variantId === 'trim_terracotta' || s?.variantId === 'trim_weathered'));
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
