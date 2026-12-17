/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_housing_rowhouse_t2.js
 * Phase 3 (Wave P3B15 Seat 2) Standalone Territory Town Building Kit Module:
 * `c7_town_housing_rowhouse_t2` - 工匠联排舍
 * (Artisan Half-Timber Rowhouses T2).
 *
 * Phase 3 P3B15 Engineering & Tier-2 Town Rowhouse Guarantees:
 *  1. Resolves `levels_disconnected`: connects both West and East 1F hearth halls (`0.0m`)
 *     to the 2F artisan family bedroom floor (`3.40m`) via twin continuous 17-step solid
 *     oak interior staircases (`1.20m` wide, rise `0.20m`, tread `0.30m`) with unobstructed
 *     stairwells (`>= 2.60m` headroom at every step and landing), plus wide clear portals
 *     carved via `g.clearBox` (West & East South Street Portals `2.00m x 2.60m`, Twin Rear
 *     Courtyard Doors `1.60m x 2.40m`, 1F/2F Party-Wall Archways, zero glass in passages,
 *     `detached_cells = 0`).
 *  2. Heritage Tier-2 Town Rowhouse Silhouette: grounded grey limestone plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), half-timbered white lime-plaster walls with
 *     dark oak framing, steep red terracotta-tile gable roof with twin front dormers,
 *     shuttered multipane windows with blooming red-and-gold window flowerboxes, front stone
 *     entry stoops, rear stone patio, and shared central brick twin-hearth fireplace with a
 *     true continuous hollow vertical chimney flue.
 *  3. Nocturnal Warm Window Glow & Porch Awnings: moderate warm amber porch, patio, hall,
 *     and bedroom lanterns (`emissive_lamp`) plus hearth embers and warm amber-tinted window
 *     panes (`glassPanes: 8`); twin striped entry porch awnings (`pin: 'top'`) anchored
 *     strictly below solid oak porch lintel beams.
 *  4. Real separable named movable child submesh `rowhouse_guild_lantern` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_housing_rowhouse_t2';

const VS = 0.10; // 100mm grey limestone, white lime-plaster, dark oak & red terracotta tile grain
const GRID_W = 124; // 12.40m dual-unit rowhouse width
const GRID_H = 104; // 10.40m height
const GRID_D = 96; // 9.60m depth (rear patio + rowhouse + front stoops)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F artisan bedroom floor deck = 3.40m
const PLATE = 62; // Terracotta-tile gable roof eave plate = 6.20m

// Dual-unit rowhouse masonry footprint
const A = 10; // West outer wall
const B = 114; // East outer wall
const C = 14; // North rear courtyard wall
const D = 80; // South street facade wall
const MID_X = Math.floor((A + B) / 2); // 62 (shared party wall)
const MID_W = 38; // West unit South portal center
const MID_E = 86; // East unit South portal center

// Main South Street Portals (`2.00m` wide x `2.60m` tall)
const DOOR_W = 20;
const DOOR_H = 26;

// Shared central party-wall brick twin-hearth fireplace & continuous hollow chimney flue
const HEARTH_CX = MID_X; // 62
const HEARTH_CZ = 36;
const FLUE_TOP = 96;

// Real separable named movable child submesh: wrought-iron artisan street lantern on central pier
const LANTERN_NODE = 'rowhouse_guild_lantern';
const LANTERN_VX = MID_X; // 62 (between West & East street doors)
const LANTERN_VY = 26; // Center at 2.60m (2.10m..3.10m)
const LANTERN_VZ = D + 5; // 85

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const LANTERN_CENTER_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY),
  toLocalZ(LANTERN_VZ),
]);

const LANTERN_PIVOT_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY + 5),
  toLocalZ(LANTERN_VZ),
]);

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'rowhouse_artisan_bench',
    kind: 'carpentry_bench',
    label: '东户一层工匠木作长案',
    positionLocal: Object.freeze([toLocalX(84), 0.9, toLocalZ(56)]),
  }),
  Object.freeze({
    id: 'rowhouse_hearth_light',
    kind: 'brick_twin_hearth',
    label: '中墙双面砖砌壁炉',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX - 4), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'rowhouse_rest_bed',
    kind: 'artisan_bed',
    label: '西户二层工匠橡木床榻',
    positionLocal: Object.freeze([toLocalX(40), toLocalY(FLOOR2 + 6), toLocalZ(64)]),
  }),
  Object.freeze({
    id: 'rowhouse_house_plaque',
    kind: 'guild_plaque',
    label: '城镇工匠联排门牌铭记',
    positionLocal: Object.freeze([toLocalX(MID_X), 1.6, toLocalZ(D + 1)]),
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_W,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_W,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_unit_hearth_hall_1f',
      name: '西户一层壁炉起居厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(MID_X - 2),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '中墙砖砌壁炉与贯穿红陶瓦顶空心竖向烟道',
        '17级橡木室内阶梯直通二层工匠寝室',
        '前后院直通门洞与中墙连通拱门',
      ]),
    }),
    Object.freeze({
      id: 'east_unit_workshop_hall_1f',
      name: '东户一层工匠起居工坊',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(MID_X + 2),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '东向壁炉炉膛与工匠木作工作台',
        '17级橡木室内阶梯直通二层寝室',
      ]),
    }),
    Object.freeze({
      id: 'upper_artisan_bedrooms_2f',
      name: '二层双户工匠寝室与老虎窗阁',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '双老虎窗采光与橡木床榻书案',
        '双梯井橡木护栏与夜间暖琥珀挂灯',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 729,
  name: '工匠联排舍',
  nameEn: 'Artisan Half-Timber Rowhouses',
  category: 'complex',
  baseClass: 'SettlementLayoutPlannerBase',
  buildingRole: 'territory_housing_rowhouse_t2',
  massingTopology: 'attached_dual_rowhouse',
  lore: '灰岩基座、半木白灰泥墙与红陶瓦坡顶筑成的双户二阶城镇联排民居，窗台盛放鲜花木箱，中墙设双面砖砌壁炉与贯顶烟囱，前后门洞畅通且每户均配十七级实木阶梯直上二层寝室，可体面安顿十二名熟练工匠及其家眷。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  facilities: FACILITIES,
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 2,
    maxTier: 2,
    prerequisiteId: 'c7_town_housing_cottage_t1',
    buildCostGp: 340,
    timberUnits: 62,
    stoneUnits: 68,
    ironUnits: 18,
    residentBeds: 12,
    jobSlots: 3,
    jobRoleTag: 'settler',
    defenseRating: 18,
  }),
  tags: Object.freeze([
    'territory_kit',
    'resident_housing',
    'tier_2',
    'artisan_rowhouse',
    'night_glow',
    'p3b_rework',
  ]),
});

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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: LANTERN_PIVOT_WORLD,
    amplitudeRad: 0.1,
    frequencyHz: 0.36,
    phaseRad: 0.2,
    description: 'Swinging wrought-iron street guild lantern suspended from the central party-wall bracket.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rowhouse_west_portal',
      kind: 'door_entry',
      label: '西户临街门廊主入口',
      approachLocal: makePose(MID_W, GRADE, D + 7, Math.PI),
      contactLocal: makePose(MID_W, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_W, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_artisan_bench',
      kind: 'workstation',
      label: '东户一层工匠木作长案',
      approachLocal: makePose(84, GRADE, 64, Math.PI),
      contactLocal: makePose(84, GRADE + 8, 57, Math.PI),
      exitLocal: makePose(84, GRADE, 66, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_hearth_light',
      kind: 'hearth_light',
      label: '中墙双面砖砌壁炉',
      approachLocal: makePose(HEARTH_CX - 10, GRADE, HEARTH_CZ, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX - 5, GRADE + 5, HEARTH_CZ, Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX - 12, GRADE, HEARTH_CZ, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_rowhouse_rest_bed',
      kind: 'bed_rest',
      label: '西户二层工匠橡木床榻',
      approachLocal: makePose(40, FLOOR2, 54, 0),
      contactLocal: makePose(40, FLOOR2 + 6, 62, 0),
      exitLocal: makePose(40, FLOOR2, 52, Math.PI),
    }),
    Object.freeze({
      id: 'sock_rowhouse_house_plaque',
      kind: 'text_plaque',
      label: '城镇工匠联排门牌铭记',
      approachLocal: makePose(MID_X, GRADE, D + 6, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 16, D + 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D + 8, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_lantern_control',
      kind: 'mechanism_control',
      label: '中柱锻铁临街挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(LANTERN_VX, GRADE, LANTERN_VZ + 5, Math.PI),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI),
      exitLocal: makePose(LANTERN_VX, GRADE, LANTERN_VZ + 7, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rowhouse_west_portal',
      kind: 'door',
      socket: 'sock_rowhouse_west_portal',
      at: Object.freeze([toLocalX(MID_W), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'rowhouse_artisan_bench',
      kind: 'station',
      domain: 'carpentry',
      socket: 'sock_rowhouse_artisan_bench',
      at: Object.freeze([toLocalX(84), 0.9, toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'rowhouse_hearth_light',
      kind: 'light',
      socket: 'sock_rowhouse_hearth_light',
      at: Object.freeze([toLocalX(HEARTH_CX - 4), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'rowhouse_rest_bed',
      kind: 'rest',
      socket: 'sock_rowhouse_rest_bed',
      at: Object.freeze([toLocalX(40), toLocalY(FLOOR2 + 6), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'rowhouse_house_plaque',
      kind: 'text',
      socket: 'sock_rowhouse_house_plaque',
      at: Object.freeze([toLocalX(MID_X), 1.6, toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'rowhouse_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_rowhouse_lantern_control',
      at: LANTERN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  limestoneDark: 0x5c6066,
  limestoneMid: 0x7e838a,
  limestoneLight: 0xa2a7ae,
  plasterWhite: 0xebe6db,
  plasterWarm: 0xe0d8c8,
  timberDark: 0x4b3422,
  timberMid: 0x6f4e32,
  oakPlank: 0x8e6640,
  oakLight: 0xa87c52,
  terracottaRoof: 0xa64e36,
  terracottaDark: 0x7e3724,
  terracottaLight: 0xc2654a,
  brickRed: 0x934c3a,
  shutterBlue: 0x3b5870,
  forgedIron: 0x2f333a,
  foliage: 0x437039,
  flowerRed: 0xc93b3b,
  flowerGold: 0xe8b93c,
  linenQuilt: 0xc45848,
  linenPillow: 0xf0eadc,
  awningTerracotta: 0xb34b36,
  awningCream: 0xe8dfd0,
  emberGlow: 0xff7b28,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf7d68e,
});

function buildGuildLanternGrid() {
  // Real separable movable child submesh: wrought-iron street lantern with warm amber core
  const lg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);

  // Top suspension ring & vented cap (y = 7..9)
  lg.box(2, 8, 2, 3, 9, 3, ironMat);
  lg.box(1, 7, 1, 4, 7, 4, ironMat);
  // Corner iron lantern ribs & warm amber emissive core (y = 3..6)
  lg.box(1, 3, 1, 1, 6, 1, ironMat);
  lg.box(4, 3, 1, 4, 6, 1, ironMat);
  lg.box(1, 3, 4, 1, 6, 4, ironMat);
  lg.box(4, 3, 4, 4, 6, 4, ironMat);
  lg.box(2, 3, 2, 3, 6, 3, PAL.lanternGlow, 'emissive_lamp');
  // Bottom pan & finial (y = 0..2)
  lg.box(1, 2, 1, 4, 2, 4, ironMat);
  lg.box(2, 0, 2, 3, 1, 3, ironMat);
  return lg;
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 3, bz0, bx1, yBase + 4, bz1, ironMat);
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, ironMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat);
  g.box(cx, yBase + 1, cz, cx, yBase + 2, cz, PAL.lanternGlow, 'emissive_lamp');
}

function buildArtisanBed(g, x0, y0, z0, timberMat, quiltMat, pillowMat) {
  // Grounded oak bed frame, mattress, quilt & pillows
  g.box(x0, y0, z0, x0 + 10, y0 + 4, z0 + 14, timberMat);
  g.box(x0, y0 + 4, z0, x0 + 10, y0 + 9, z0 + 1, timberMat); // Headboard
  g.box(x0 + 1, y0 + 5, z0 + 2, x0 + 9, y0 + 6, z0 + 13, quiltMat);
  g.box(x0 + 2, y0 + 6, z0 + 2, x0 + 8, y0 + 7, z0 + 5, pillowMat);
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneDarkMat = paint('ashlar', PAL.limestoneDark);
  const stoneMidMat = paint('ashlar', PAL.limestoneMid);
  const stoneLightMat = paint('ashlar', PAL.limestoneLight);
  const plasterMat = paint('plaster', PAL.plasterWhite);
  const plasterWarmMat = paint('plaster', PAL.plasterWarm);
  const timberDarkMat = paint('timber', PAL.timberDark);
  const timberMidMat = paint('timber', PAL.timberMid);
  const oakPlankMat = paint('timber', PAL.oakPlank);
  const oakLightMat = paint('timber', PAL.oakLight);
  const roofMat = paint('tile', PAL.terracottaRoof);
  const roofDarkMat = paint('tile', PAL.terracottaDark);
  const roofLightMat = paint('tile', PAL.terracottaLight);
  const brickMat = paint('ashlar', PAL.brickRed);
  const shutterMat = paint('timber', PAL.shutterBlue);
  const ironMat = paint('metal', PAL.forgedIron);
  const foliageMat = paint('thatch', PAL.foliage);
  const flowerRedMat = paint('thatch', PAL.flowerRed);
  const flowerGoldMat = paint('thatch', PAL.flowerGold);
  const quiltMat = paint('silk', PAL.linenQuilt);
  const pillowMat = paint('silk', PAL.linenPillow);

  // =========================================================================
  // 1. GROUNDED GREY LIMESTONE PLINTH, FRONT STOOPS & REAR PATIO (bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 7, B + 2, GRADE, D + 6, stoneDarkMat);
  g.box(A - 1, GRADE + 1, C - 6, B + 1, GRADE + 1, D + 5, stoneMidMat);
  // Warm oak floorboards inside both 1F units
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, oakPlankMat);

  // =========================================================================
  // 2. HALF-TIMBERED WHITE PLASTER WALLS & CENTRAL PARTY WALL
  // =========================================================================
  // Grey limestone wainscot base (gy = 2..10)
  g.box(A, GRADE + 2, C, B, GRADE + 10, C + 2, stoneMidMat);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 10, D, stoneMidMat);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 10, D, stoneMidMat);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 10, D, stoneMidMat);

  // 1F & 2F white lime-plaster perimeter walls (gy = 11..PLATE)
  g.box(A, GRADE + 11, C, B, PLATE, C + 2, plasterMat);
  g.box(A, GRADE + 11, D - 2, B, PLATE, D, plasterMat);
  g.box(A, GRADE + 11, C, A + 2, PLATE, D, plasterWarmMat);
  g.box(B - 2, GRADE + 11, C, B, PLATE, D, plasterWarmMat);

  // Shared central party wall dividing West & East units (x = 61..63)
  g.box(MID_X - 1, GRADE + 2, C + 2, MID_X + 1, PLATE, D - 2, plasterWarmMat);
  // Wide interior connecting archways between West & East units on 1F & 2F
  g.clearBox(MID_X - 2, GRADE + 2, 50, MID_X + 2, GRADE + 26, 68);
  g.clearBox(MID_X - 2, FLOOR2 + 2, 50, MID_X + 2, FLOOR2 + 24, 68);

  // Corner & party-wall limestone quoins + dark oak half-timbering posts & girts
  for (const qx of [A, MID_X - 1, B - 2]) {
    g.box(qx, GRADE + 2, D - 1, qx + 2, PLATE, D + 1, stoneLightMat);
    g.box(qx, GRADE + 2, C - 1, qx + 2, PLATE, C + 1, stoneLightMat);
  }
  // Horizontal oak belt courses & jettied corbel trim at FLOOR2
  g.box(A - 1, FLOOR2, D, B + 1, FLOOR2 + 1, D + 1, timberDarkMat);
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, C, timberDarkMat);
  g.box(A - 1, FLOOR2, C, A, FLOOR2 + 1, D, timberDarkMat);
  g.box(B, FLOOR2, C, B + 1, FLOOR2 + 1, D, timberDarkMat);
  // Vertical oak half-timbering studs on South & North facades
  for (const sx of [22, 52, 72, 102]) {
    g.box(sx, GRADE + 10, D, sx + 1, PLATE, D + 1, timberDarkMat);
    g.box(sx, GRADE + 10, C - 1, sx + 1, PLATE, C, timberDarkMat);
  }

  // 2F Oak Floor Deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, D - 3, oakPlankMat);
  for (let jz = C + 8; jz <= D - 8; jz += 12) {
    g.box(A + 3, FLOOR2 - 2, jz, B - 3, FLOOR2 - 1, jz + 1, timberDarkMat);
  }

  // =========================================================================
  // 3. TWIN CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASES (1F -> 2F)
  // =========================================================================
  // West unit stairwell cutout (x = 13..25, z = 20..71) & East unit stairwell cutout (x = 99..111, z = 20..71)
  g.clearBox(13, FLOOR2, 20, 25, PLATE - 1, 71);
  g.clearBox(99, FLOOR2, 20, 111, PLATE - 1, 71);

  // 17 solid oak steps per unit rising South-to-North (z = 70 down to z = 20, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sz1 = 70 - i * 3;
    const sz0 = sz1 - 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    // West unit staircase (x = 13..24)
    g.box(13, GRADE + 1, sz0, 24, topY, sz1, oakPlankMat);
    g.box(13, topY, sz0, 24, topY, sz1, oakLightMat);
    g.box(25, GRADE + 1, sz0, 25, topY + 2, sz1, timberDarkMat);
    // East unit staircase (x = 100..111)
    g.box(100, GRADE + 1, sz0, 111, topY, sz1, oakPlankMat);
    g.box(100, topY, sz0, 111, topY, sz1, oakLightMat);
    g.box(99, GRADE + 1, sz0, 99, topY + 2, sz1, timberDarkMat);
  }

  // 2F oak balustrades along inner edge of both stairwells (grounded onto 2F deck)
  g.box(26, FLOOR2 + 2, 20, 26, FLOOR2 + 2, 71, timberDarkMat);
  g.box(26, FLOOR2 + 9, 20, 26, FLOOR2 + 9, 71, oakLightMat);
  g.box(98, FLOOR2 + 2, 20, 98, FLOOR2 + 2, 71, timberDarkMat);
  g.box(98, FLOOR2 + 9, 20, 98, FLOOR2 + 9, 71, oakLightMat);
  for (let pz = 20; pz <= 71; pz += 7) {
    g.box(26, FLOOR2 + 2, pz, 26, FLOOR2 + 9, pz + 1, timberDarkMat);
    g.box(98, FLOOR2 + 2, pz, 98, FLOOR2 + 9, pz + 1, timberDarkMat);
  }

  // =========================================================================
  // 4. RED TERRACOTTA-TILE PITCHED GABLE ROOF & TWIN FRONT DORMERS
  // =========================================================================
  const ROOF_H = 24; // Peaks at gy = 62 + 24 = 86 (East-West ridge along z = 47)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.45);
    const zMin = C - 3 + inset;
    const zMax = D + 3 - inset;
    if (zMin > zMax) break;
    const rMat = ry % 3 === 0 ? roofDarkMat : (ry % 3 === 1 ? roofMat : roofLightMat);
    // Thick 3-voxel terracotta clay tile slopes
    g.box(A - 3, gy, zMin, B + 3, gy, zMin + 2, rMat);
    g.box(A - 3, gy, zMax - 2, B + 3, gy, zMax, rMat);
    // West & East white-plaster gable triangles
    if (zMin + 3 <= zMax - 3) {
      g.box(A, gy, zMin + 3, A + 2, gy, zMax - 3, plasterMat);
      g.box(B - 2, gy, zMin + 3, B, gy, zMax - 3, plasterMat);
    }
  }
  // Terracotta ridge cap tiles
  g.box(A - 3, PLATE + ROOF_H, 45, B + 3, PLATE + ROOF_H + 1, 49, roofDarkMat);

  // Twin South Dormer Windows grounded into terracotta roof slope (x = MID_W & MID_E)
  for (const dx of [MID_W, MID_E]) {
    g.box(dx - 5, PLATE + 2, D - 9, dx + 5, PLATE + 12, D - 1, plasterMat);
    g.clearBox(dx - 3, PLATE + 4, D - 5, dx + 3, PLATE + 10, D);
    g.box(dx, PLATE + 4, D - 2, dx, PLATE + 10, D - 2, timberDarkMat);
    g.box(dx - 6, PLATE + 12, D - 10, dx + 6, PLATE + 14, D, roofDarkMat);
    g.box(dx - 4, PLATE + 15, D - 9, dx + 4, PLATE + 16, D - 1, roofMat);
  }

  // =========================================================================
  // 5. SHARED CENTRAL PARTY-WALL BRICK TWIN HEARTHS & HOLLOW CHIMNEY FLUE
  // =========================================================================
  // Back-to-back brick fireplace surround (x = 57..67, z = 30..42, gy = 2..12)
  g.box(HEARTH_CX - 5, GRADE + 2, HEARTH_CZ - 6, HEARTH_CX + 5, GRADE + 12, HEARTH_CZ + 6, brickMat);
  // West & East firebox cavities + warm glowing hearth embers
  g.clearBox(HEARTH_CX - 5, GRADE + 3, HEARTH_CZ - 3, HEARTH_CX - 2, GRADE + 9, HEARTH_CZ + 3);
  g.clearBox(HEARTH_CX + 2, GRADE + 3, HEARTH_CZ - 3, HEARTH_CX + 5, GRADE + 9, HEARTH_CZ + 3);
  g.box(HEARTH_CX - 4, GRADE + 3, HEARTH_CZ - 2, HEARTH_CX - 2, GRADE + 4, HEARTH_CZ + 2, PAL.emberGlow, 'emissive_lamp');
  g.box(HEARTH_CX + 2, GRADE + 3, HEARTH_CZ - 2, HEARTH_CX + 4, GRADE + 4, HEARTH_CZ + 2, PAL.emberGlow, 'emissive_lamp');

  // Continuous brick chimney stack rising through 2F & roof to FLUE_TOP = 96
  g.box(HEARTH_CX - 3, GRADE + 12, HEARTH_CZ - 4, HEARTH_CX + 3, FLUE_TOP, HEARTH_CZ + 4, brickMat);
  g.box(HEARTH_CX - 4, FLUE_TOP - 2, HEARTH_CZ - 5, HEARTH_CX + 4, FLUE_TOP, HEARTH_CZ + 5, stoneLightMat);
  // True continuous unobstructed hollow vertical chimney flue
  g.clearBox(HEARTH_CX - 1, GRADE + 10, HEARTH_CZ - 1, HEARTH_CX + 1, FLUE_TOP + 2, HEARTH_CZ + 1);

  // =========================================================================
  // 6. TWIN FRONT PORCH LINTELS, SHUTTERED WINDOWS & BLOOMING FLOWERBOXES
  // =========================================================================
  // Twin South porch timber lintel beams & corbels supporting fabric awnings
  for (const px of [MID_W, MID_E]) {
    g.box(px - 11, GRADE + 28, D, px + 11, GRADE + 29, D + 5, timberDarkMat);
    g.box(px - 11, GRADE + 24, D, px - 10, GRADE + 28, D + 4, timberDarkMat);
    g.box(px + 10, GRADE + 24, D, px + 11, GRADE + 28, D + 4, timberDarkMat);
  }

  // Forged-iron scroll bracket on central party-wall pier for separable `rowhouse_guild_lantern`
  g.box(LANTERN_VX - 1, LANTERN_VY + 5, D, LANTERN_VX + 1, LANTERN_VY + 6, LANTERN_VZ + 1, ironMat);
  g.box(LANTERN_VX, LANTERN_VY + 3, D, LANTERN_VX, LANTERN_VY + 5, D + 2, ironMat);

  // Recessed shuttered multipane windows with blooming flowerboxes (South 1F & 2F)
  for (const wx of [18, 55, 69, 106]) {
    // 1F street window (gy = 14..25)
    g.clearBox(wx - 3, GRADE + 14, D - 2, wx + 3, GRADE + 25, D);
    g.box(wx, GRADE + 14, D - 1, wx, GRADE + 25, D - 1, timberDarkMat);
    g.box(wx - 3, GRADE + 19, D - 1, wx + 3, GRADE + 19, D - 1, timberDarkMat);
    // Flowerbox & red/gold geranium blooms
    g.box(wx - 4, GRADE + 11, D + 1, wx + 4, GRADE + 13, D + 3, timberMidMat);
    g.box(wx - 3, GRADE + 14, D + 1, wx + 3, GRADE + 14, D + 2, foliageMat);
    g.box(wx - 2, GRADE + 15, D + 2, wx, GRADE + 15, D + 2, flowerRedMat);
    g.box(wx + 1, GRADE + 15, D + 2, wx + 2, GRADE + 15, D + 2, flowerGoldMat);
  }
  for (const wx of [MID_W, MID_E]) {
    // 2F broad front bedroom windows with blue shutters & flowerboxes
    g.clearBox(wx - 5, FLOOR2 + 10, D - 2, wx + 5, FLOOR2 + 22, D);
    g.box(wx, FLOOR2 + 10, D - 1, wx, FLOOR2 + 22, D - 1, timberDarkMat);
    g.box(wx - 5, FLOOR2 + 16, D - 1, wx + 5, FLOOR2 + 16, D - 1, timberDarkMat);
    g.box(wx - 8, FLOOR2 + 10, D + 1, wx - 6, FLOOR2 + 22, D + 1, shutterMat);
    g.box(wx + 6, FLOOR2 + 10, D + 1, wx + 8, FLOOR2 + 22, D + 1, shutterMat);
    g.box(wx - 5, FLOOR2 + 7, D + 1, wx + 5, FLOOR2 + 9, D + 3, timberMidMat);
    g.box(wx - 4, FLOOR2 + 10, D + 2, wx + 4, FLOOR2 + 10, D + 2, foliageMat);
    g.box(wx - 3, FLOOR2 + 11, D + 2, wx - 1, FLOOR2 + 11, D + 2, flowerRedMat);
    g.box(wx + 1, FLOOR2 + 11, D + 2, wx + 3, FLOOR2 + 11, D + 2, flowerGoldMat);
  }

  // =========================================================================
  // 7. 1F DINING & ARTISAN BENCH, 2F BEDROOMS & NIGHT-TIME AMBER LANTERNS
  // =========================================================================
  // West unit 1F oak dining table (x = 34..46, z = 48..56)
  g.box(35, GRADE + 2, 49, 45, GRADE + 7, 55, timberDarkMat);
  g.box(34, GRADE + 8, 48, 46, GRADE + 8, 56, oakLightMat);
  // East unit 1F artisan carpentry workbench (x = 78..90, z = 53..59)
  g.box(79, GRADE + 2, 54, 89, GRADE + 7, 58, timberDarkMat);
  g.box(78, GRADE + 8, 53, 90, GRADE + 9, 59, oakLightMat);

  // 2F artisan family beds in West & East units
  buildArtisanBed(g, 35, FLOOR2 + 2, 58, timberDarkMat, quiltMat, pillowMat);
  buildArtisanBed(g, 79, FLOOR2 + 2, 58, timberDarkMat, quiltMat, pillowMat);

  // Rear stone courtyard low garden curb (z = C - 6)
  g.box(A, GRADE + 2, C - 6, 26, GRADE + 5, C - 5, stoneMidMat);
  g.box(98, GRADE + 2, C - 6, B, GRADE + 5, C - 5, stoneMidMat);

  // Moderate nocturnal warm amber wall lanterns (all bracket-anchored)
  buildWallLantern(g, MID_W - 12, GRADE + 20, D + 2, 0, -2, ironMat); // West porch
  buildWallLantern(g, MID_E + 12, GRADE + 20, D + 2, 0, -2, ironMat); // East porch
  buildWallLantern(g, MID_X, GRADE + 20, C - 2, 0, 2, ironMat); // Rear courtyard patio
  buildWallLantern(g, 42, GRADE + 22, C + 4, 0, -2, ironMat); // West 1F hall
  buildWallLantern(g, 82, GRADE + 22, C + 4, 0, -2, ironMat); // East 1F hall
  buildWallLantern(g, 42, FLOOR2 + 18, C + 4, 0, -2, ironMat); // West 2F bedroom
  buildWallLantern(g, 82, FLOOR2 + 18, C + 4, 0, -2, ironMat); // East 2F bedroom

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // West & East South Street Portals (`2.00m` wide x `2.60m` tall)
  g.clearBox(MID_W - 10, GRADE + 2, D - 3, MID_W + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  g.clearBox(MID_E - 10, GRADE + 2, D - 3, MID_E + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  // West & East Rear Courtyard Doors (`1.60m` wide x `2.40m` tall)
  g.clearBox(MID_W - 8, GRADE + 2, C - 3, MID_W + 8, GRADE + 25, C + 3);
  g.clearBox(MID_E - 8, GRADE + 2, C - 3, MID_E + 8, GRADE + 25, C + 3);

  return g;
}

const glassPanes = Object.freeze([
  // 1F street windows (warm nocturnal amber glow, completely outside doorway portals)
  Object.freeze({
    position: Object.freeze([toLocalX(18), toLocalY(GRADE + 19.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(55), toLocalY(GRADE + 19.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(69), toLocalY(GRADE + 19.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(106), toLocalY(GRADE + 19.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  // 2F broad front bedroom windows
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.96, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.96, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  // Twin South dormers
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(PLATE + 7), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(PLATE + 7), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
]);

// Twin striped entry porch awning valances (`pin: 'top'`) anchored strictly below oak porch lintels
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(GRADE + 26.8), toLocalZ(D + 5.2)]),
    size: Object.freeze([2.1, 0.28]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningTerracotta,
    amplitude: 0.05,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(GRADE + 26.8), toLocalZ(D + 5.2)]),
    size: Object.freeze([2.1, 0.28]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningCream,
    amplitude: 0.05,
    phase: 1.4,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const lanternGrid = buildGuildLanternGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(lanternGrid, LANTERN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `rowhouse_guild_lantern` child mesh with real buffers
  const lanternHandle = buildCraftAssetHandle(LANTERN_NODE, lanternGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = LANTERN_CENTER_WORLD;
  for (const buf of lanternHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const lanternGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: LANTERN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: lanternHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: LANTERN_NODE,
      pivotLocal: LANTERN_PIVOT_WORLD,
      bounds: lanternHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(lanternGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}
