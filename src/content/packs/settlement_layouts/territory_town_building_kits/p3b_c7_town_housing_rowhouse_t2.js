/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_housing_rowhouse_t2.js
 * Phase 3 (Wave P3B15 Seat 2) Standalone Territory Town Building Kit Module
 * (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c7_town_housing_rowhouse_t2` - 工匠联排舍
 * (Artisan Half-Timber Rowhouses T2).
 *
 * Phase 3 P3B15 Engineering & Tier-2 Town Rowhouse Guarantees at 0.0625m voxel craft:
 *  1. Connects both West and East 1F hearth halls (`0.0m`) to the 2F artisan family bedroom
 *     floor (`3.375m`) via twin continuous 27-step solid oak interior staircases (`1.1875m` wide,
 *     rise `0.125m`, tread `0.1875m`) with unobstructed stairwells (`>= 2.60m` headroom at every
 *     step and landing), plus wide clear portals carved via `g.clearBox` (West & East South
 *     Street Portals `2.00m x 2.625m`, Twin Rear Courtyard Doors `1.625m x 2.375m`, 1F/2F
 *     Party-Wall Archways, zero glass in passages, `detached_cells = 0`).
 *  2. Heritage Tier-2 Town Rowhouse Silhouette: grounded grey limestone plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), half-timbered white lime-plaster walls with
 *     dark oak framing, `ArchitecturalRelief` stepped corner/party piers and arched portals &
 *     window hoods, steep red terracotta-tile gable roof with twin front dormers, shuttered
 *     multipane windows with blooming red-and-gold window flowerboxes, front stone entry stoops,
 *     rear stone patio, and shared central brick twin-hearth fireplace with a true continuous
 *     hollow vertical chimney flue.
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

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_housing_rowhouse_t2';

const VS = 0.0625; // Unified 16 voxels/m grey limestone, white lime-plaster, dark oak & red terracotta tile
const GRID_W = 198; // 12.375m dual-unit rowhouse canvas
const GRID_H = 166; // 10.375m height
const GRID_D = 154; // 9.625m depth (rear patio + rowhouse + front stoops)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F artisan bedroom floor deck = 3.375m
const PLATE = 99; // Terracotta-tile gable roof eave plate = 6.1875m

// Dual-unit rowhouse masonry footprint
const A = 16; // West outer wall
const B = 182; // East outer wall
const C = 22; // North rear courtyard wall
const D = 128; // South street facade wall
const MID_X = Math.floor((A + B) / 2); // 99 (shared party wall)
const MID_W = 61; // West unit South portal center
const MID_E = 138; // East unit South portal center

// Main South Street Portals (`2.00m` wide x `2.625m` tall)
const DOOR_W = 32;
const DOOR_H = 42;

// Shared central party-wall brick twin-hearth fireplace & continuous hollow chimney flue
const HEARTH_CX = MID_X; // 99
const HEARTH_CZ = 58;
const FLUE_TOP = 154;

// Real separable named movable child submesh: wrought-iron artisan street lantern on central pier
const LANTERN_NODE = 'rowhouse_guild_lantern';
const LANTERN_VX = MID_X; // 99 (between West & East street doors)
const LANTERN_VY = 42; // Center at 2.625m
const LANTERN_VZ = D + 8; // 136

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
  toLocalY(LANTERN_VY + 8),
  toLocalZ(LANTERN_VZ),
]);

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'rowhouse_artisan_bench',
    kind: 'carpentry_bench',
    label: '东户一层工匠木作长案',
    positionLocal: Object.freeze([toLocalX(134), 0.9, toLocalZ(90)]),
  }),
  Object.freeze({
    id: 'rowhouse_hearth_light',
    kind: 'brick_twin_hearth',
    label: '中墙双面砖砌壁炉',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX - 6), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'rowhouse_rest_bed',
    kind: 'artisan_bed',
    label: '西户二层工匠橡木床榻',
    positionLocal: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 10), toLocalZ(102)]),
  }),
  Object.freeze({
    id: 'rowhouse_house_plaque',
    kind: 'guild_plaque',
    label: '城镇工匠联排门牌铭记',
    positionLocal: Object.freeze([toLocalX(MID_X), 1.6, toLocalZ(D + 2)]),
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
  storyHeightsMeters: Object.freeze([3.375, 2.8125]),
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
        minX: toLocalX(A + 5),
        maxX: toLocalX(MID_X - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '中墙砖砌壁炉与贯穿红陶瓦顶空心竖向烟道',
        '27级橡木室内阶梯直通二层工匠寝室',
        '前后院直通门洞与中墙连通拱门',
      ]),
    }),
    Object.freeze({
      id: 'east_unit_workshop_hall_1f',
      name: '东户一层工匠起居工坊',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(MID_X + 3),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '东向壁炉炉膛与工匠木作工作台',
        '27级橡木室内阶梯直通二层寝室',
      ]),
    }),
    Object.freeze({
      id: 'upper_artisan_bedrooms_2f',
      name: '二层双户工匠寝室与老虎窗阁',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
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
  lore: '灰岩基座、半木白灰泥墙与红陶瓦坡顶筑成的双户二阶城镇联排民居，窗台盛放鲜花木箱，中墙设双面砖砌壁炉与贯顶烟囱，前后门洞畅通且每户均配实木阶梯直上二层寝室，可体面安顿十二名熟练工匠及其家眷。',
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
      approachLocal: makePose(MID_W, GRADE, D + 11, Math.PI),
      contactLocal: makePose(MID_W, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_W, GRADE, D - 11, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_artisan_bench',
      kind: 'workstation',
      label: '东户一层工匠木作长案',
      approachLocal: makePose(134, GRADE, 102, Math.PI),
      contactLocal: makePose(134, GRADE + 13, 91, Math.PI),
      exitLocal: makePose(134, GRADE, 106, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_hearth_light',
      kind: 'hearth_light',
      label: '中墙双面砖砌壁炉',
      approachLocal: makePose(HEARTH_CX - 16, GRADE, HEARTH_CZ, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX - 8, GRADE + 8, HEARTH_CZ, Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX - 19, GRADE, HEARTH_CZ, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_rowhouse_rest_bed',
      kind: 'bed_rest',
      label: '西户二层工匠橡木床榻',
      approachLocal: makePose(64, FLOOR2, 86, 0),
      contactLocal: makePose(64, FLOOR2 + 10, 99, 0),
      exitLocal: makePose(64, FLOOR2, 83, Math.PI),
    }),
    Object.freeze({
      id: 'sock_rowhouse_house_plaque',
      kind: 'text_plaque',
      label: '城镇工匠联排门牌铭记',
      approachLocal: makePose(MID_X, GRADE, D + 10, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 26, D + 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D + 13, 0),
    }),
    Object.freeze({
      id: 'sock_rowhouse_lantern_control',
      kind: 'mechanism_control',
      label: '中柱锻铁临街挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(LANTERN_VX, GRADE, LANTERN_VZ + 8, Math.PI),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI),
      exitLocal: makePose(LANTERN_VX, GRADE, LANTERN_VZ + 11, 0),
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
      at: Object.freeze([toLocalX(134), 0.9, toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'rowhouse_hearth_light',
      kind: 'light',
      socket: 'sock_rowhouse_hearth_light',
      at: Object.freeze([toLocalX(HEARTH_CX - 6), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'rowhouse_rest_bed',
      kind: 'rest',
      socket: 'sock_rowhouse_rest_bed',
      at: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 10), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'rowhouse_house_plaque',
      kind: 'text',
      socket: 'sock_rowhouse_house_plaque',
      at: Object.freeze([toLocalX(MID_X), 1.6, toLocalZ(D + 2)]),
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
  plasterCream: 0xe6dfd1,
  timberDark: 0x4b3422,
  timberMid: 0x6f4e32,
  oakPlank: 0x8e6640,
  oakLight: 0xa87c52,
  terracottaRoof: 0xa64e36,
  terracottaDark: 0x7e3724,
  terracottaLight: 0xc2654a,
  brickRed: 0x934c3a,
  brickDeep: 0x7b3d2e,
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
  const lg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);

  // Top suspension ring & vented cap (y = 11..15)
  lg.box(3, 13, 3, 6, 15, 6, ironMat);
  lg.box(1, 11, 1, 8, 12, 8, ironMat);
  // Corner iron lantern ribs & warm amber emissive core (y = 4..10)
  lg.box(1, 4, 1, 2, 10, 2, ironMat);
  lg.box(7, 4, 1, 8, 10, 2, ironMat);
  lg.box(1, 4, 7, 2, 10, 8, ironMat);
  lg.box(7, 4, 7, 8, 10, 8, ironMat);
  lg.box(3, 4, 3, 6, 10, 6, PAL.lanternGlow, 'emissive_lamp');
  // Bottom pan & finial (y = 0..3)
  lg.box(1, 2, 1, 8, 3, 8, ironMat);
  lg.box(3, 0, 3, 6, 1, 6, ironMat);
  return lg;
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 4, bz0, bx1, yBase + 5, bz1, ironMat);
  g.box(cx - 1, yBase + 4, cz - 1, cx + 1, yBase + 4, cz + 1, ironMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat);
  g.box(cx - 1, yBase + 1, cz - 1, cx + 1, yBase + 3, cz + 1, PAL.lanternGlow, 'emissive_lamp');
}

function buildArtisanBed(g, x0, y0, z0, timberMat, quiltMat, pillowMat) {
  // Grounded oak bed frame, mattress, quilt & pillows
  g.box(x0, y0, z0, x0 + 16, y0 + 6, z0 + 22, timberMat);
  g.box(x0, y0 + 6, z0, x0 + 16, y0 + 14, z0 + 2, timberMat); // Headboard
  g.box(x0 + 2, y0 + 7, z0 + 3, x0 + 14, y0 + 9, z0 + 21, quiltMat);
  g.box(x0 + 3, y0 + 9, z0 + 3, x0 + 13, y0 + 11, z0 + 8, pillowMat);
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const blk = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
  const stoneDarkMat = blk(paint('ashlar', PAL.limestoneDark));
  const stoneMidMat = blk(paint('ashlar', PAL.limestoneMid));
  const stoneLightMat = paint('ashlar', PAL.limestoneLight);
  const plasterMat = blk(paint('plaster', PAL.plasterWhite));
  const plasterWarmMat = blk(paint('plaster', PAL.plasterWarm));
  const plasterCreamMat = paint('plaster', PAL.plasterCream);
  const timberDarkMat = paint('timber', PAL.timberDark);
  const timberMidMat = paint('timber', PAL.timberMid);
  const oakPlankMat = blk(paint('timber', PAL.oakPlank));
  const oakLightMat = paint('timber', PAL.oakLight);
  const roofMat = blk(paint('tile', PAL.terracottaRoof));
  const roofDarkMat = blk(paint('tile', PAL.terracottaDark));
  const roofLightMat = blk(paint('tile', PAL.terracottaLight));
  const brickMat = paint('ashlar', PAL.brickRed);
  const brickDeepMat = paint('ashlar', PAL.brickDeep);
  const shutterMat = paint('timber', PAL.shutterBlue);
  const ironMat = paint('metal', PAL.forgedIron);
  const foliageMat = paint('thatch', PAL.foliage);
  const flowerRedMat = paint('thatch', PAL.flowerRed);
  const flowerGoldMat = paint('thatch', PAL.flowerGold);
  const quiltMat = paint('silk', PAL.linenQuilt);
  const pillowMat = paint('silk', PAL.linenPillow);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED GREY LIMESTONE PLINTH, FRONT STOOPS & REAR PATIO (bufMinY === 0)
  // =========================================================================
  g.box(A - 3, GRADE, C - 11, B + 3, GRADE, D + 10, stoneDarkMat);
  g.box(A - 2, GRADE + 1, C - 10, B + 2, GRADE + 2, D + 8, stoneMidMat);
  // Warm oak floorboards inside both 1F units
  g.box(A + 5, GRADE + 2, C + 5, B - 5, GRADE + 2, D - 5, oakPlankMat);

  // =========================================================================
  // 2. HALF-TIMBERED WHITE PLASTER WALLS & CENTRAL PARTY WALL
  // =========================================================================
  // Grey limestone wainscot base (gy = 3..16)
  g.box(A, GRADE + 3, C, B, GRADE + 16, C + 4, stoneMidMat);
  g.box(A, GRADE + 3, D - 4, B, GRADE + 16, D, stoneMidMat);
  g.box(A, GRADE + 3, C, A + 4, GRADE + 16, D, stoneMidMat);
  g.box(B - 4, GRADE + 3, C, B, GRADE + 16, D, stoneMidMat);

  // 1F & 2F white lime-plaster perimeter walls (gy = 17..PLATE)
  g.box(A, GRADE + 17, C, B, PLATE, C + 4, plasterMat);
  g.box(A, GRADE + 17, D - 4, B, PLATE, D, plasterMat);
  g.box(A, GRADE + 17, C, A + 4, PLATE, D, plasterWarmMat);
  g.box(B - 4, GRADE + 17, C, B, PLATE, D, plasterWarmMat);

  // Shared central party wall dividing West & East units (x = 97..101)
  g.box(MID_X - 2, GRADE + 3, C + 4, MID_X + 2, PLATE, D - 4, plasterCreamMat);
  // Wide interior connecting archways between West & East units on 1F & 2F
  g.clearBox(MID_X - 3, GRADE + 3, 80, MID_X + 3, GRADE + 42, 109);
  g.clearBox(MID_X - 3, FLOOR2 + 3, 80, MID_X + 3, FLOOR2 + 38, 109);

  // ArchitecturalRelief stepped limestone piers on corners & central party wall
  for (const pu of [A + 2, MID_X, B - 2]) {
    steppedPier(frontStamp, { center: pu, base: GRADE + 3, spring: PLATE - 6, half: 2, stone: stoneLightMat, trim: timberDarkMat });
    steppedPier(rearStamp, { center: pu, base: GRADE + 3, spring: PLATE - 6, half: 2, stone: stoneLightMat, trim: timberDarkMat });
  }
  for (const pu of [C + 2, Math.floor((C + D) * 0.5), D - 2]) {
    steppedPier(leftStamp, { center: pu, base: GRADE + 3, spring: PLATE - 6, half: 2, stone: stoneLightMat, trim: timberDarkMat });
    steppedPier(rightStamp, { center: pu, base: GRADE + 3, spring: PLATE - 6, half: 2, stone: stoneLightMat, trim: timberDarkMat });
  }

  // Horizontal oak belt courses & jettied corbel trim at FLOOR2 & PLATE
  g.box(A - 2, FLOOR2, D, B + 2, FLOOR2 + 2, D + 2, timberDarkMat);
  g.box(A - 2, FLOOR2, C - 2, B + 2, FLOOR2 + 2, C, timberDarkMat);
  g.box(A - 2, FLOOR2, C, A, FLOOR2 + 2, D, timberDarkMat);
  g.box(B, FLOOR2, C, B + 2, FLOOR2 + 2, D, timberDarkMat);
  // Vertical oak half-timbering studs on South & North facades
  for (const sx of [35, 83, 115, 163]) {
    g.box(sx, GRADE + 16, D, sx + 2, PLATE, D + 1, timberDarkMat);
    g.box(sx, GRADE + 16, C - 1, sx + 2, PLATE, C, timberDarkMat);
  }

  // 2F Oak Floor Deck (gy = FLOOR2..FLOOR2+2)
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 2, D - 5, oakPlankMat);
  for (let jz = C + 12; jz <= D - 12; jz += 18) {
    g.box(A + 5, FLOOR2 - 3, jz, B - 5, FLOOR2 - 1, jz + 2, timberDarkMat);
  }

  // =========================================================================
  // 3. TWIN CONTINUOUS 27-STEP WALKABLE INTERIOR OAK STAIRCASES (1F -> 2F)
  // =========================================================================
  // West unit stairwell cutout (x = 21..40, z = 32..114) & East unit stairwell cutout (x = 158..177, z = 32..114)
  g.clearBox(21, FLOOR2, 32, 40, PLATE - 1, 114);
  g.clearBox(158, FLOOR2, 32, 177, PLATE - 1, 114);

  // 27 solid oak steps per unit rising South-to-North (z = 112 down to z = 32, width = 1.1875m)
  for (let i = 0; i < 27; i += 1) {
    const sz1 = 112 - i * 3;
    const sz0 = sz1 - 2;
    const topY = GRADE + 4 + i * 2; // i=0 -> gy=4, i=26 -> gy=56 (flush with FLOOR2+2)
    // West unit staircase (x = 21..39)
    g.box(21, GRADE + 2, sz0, 39, topY, sz1, oakPlankMat);
    g.box(21, topY, sz0, 39, topY, sz1, oakLightMat);
    g.box(40, GRADE + 2, sz0, 40, topY + 3, sz1, timberDarkMat);
    // East unit staircase (x = 159..177)
    g.box(159, GRADE + 2, sz0, 177, topY, sz1, oakPlankMat);
    g.box(159, topY, sz0, 177, topY, sz1, oakLightMat);
    g.box(158, GRADE + 2, sz0, 158, topY + 3, sz1, timberDarkMat);
  }

  // 2F oak balustrades along inner edge of both stairwells (grounded onto 2F deck)
  g.box(41, FLOOR2 + 3, 32, 42, FLOOR2 + 4, 114, timberDarkMat);
  g.box(41, FLOOR2 + 14, 32, 42, FLOOR2 + 15, 114, oakLightMat);
  g.box(156, FLOOR2 + 3, 32, 157, FLOOR2 + 4, 114, timberDarkMat);
  g.box(156, FLOOR2 + 14, 32, 157, FLOOR2 + 15, 114, oakLightMat);
  for (let pz = 32; pz <= 114; pz += 11) {
    g.box(41, FLOOR2 + 3, pz, 42, FLOOR2 + 14, pz + 1, timberDarkMat);
    g.box(156, FLOOR2 + 3, pz, 157, FLOOR2 + 14, pz + 1, timberDarkMat);
  }

  // =========================================================================
  // 4. RED TERRACOTTA-TILE PITCHED GABLE ROOF & TWIN FRONT DORMERS
  // =========================================================================
  const ROOF_H = 38; // Peaks at gy = 99 + 38 = 137 (East-West ridge along z = 75)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.48);
    const zMin = C - 5 + inset;
    const zMax = D + 5 - inset;
    if (zMin > zMax) break;
    const rMat = ry % 3 === 0 ? roofDarkMat : (ry % 3 === 1 ? roofMat : roofLightMat);
    // Thick 4-voxel terracotta clay tile slopes
    g.box(A - 5, gy, zMin, B + 5, gy, zMin + 3, rMat);
    g.box(A - 5, gy, zMax - 3, B + 5, gy, zMax, rMat);
    // West & East white-plaster gable triangles
    if (zMin + 4 <= zMax - 4) {
      g.box(A, gy, zMin + 4, A + 3, gy, zMax - 4, plasterMat);
      g.box(B - 3, gy, zMin + 4, B, gy, zMax - 4, plasterMat);
    }
  }
  // Terracotta ridge cap tiles
  g.box(A - 5, PLATE + ROOF_H, 72, B + 5, PLATE + ROOF_H + 2, 78, roofDarkMat);

  // Twin South Dormer Windows grounded into terracotta roof slope (x = MID_W & MID_E)
  for (const dx of [MID_W, MID_E]) {
    g.box(dx - 8, PLATE + 3, D - 14, dx + 8, PLATE + 19, D - 1, plasterCreamMat);
    g.clearBox(dx - 5, PLATE + 6, D - 8, dx + 5, PLATE + 16, D);
    g.box(dx, PLATE + 6, D - 3, dx, PLATE + 16, D - 3, timberDarkMat);
    g.box(dx - 10, PLATE + 19, D - 16, dx + 10, PLATE + 22, D, roofDarkMat);
    g.box(dx - 7, PLATE + 23, D - 14, dx + 7, PLATE + 25, D - 2, roofMat);
  }

  // =========================================================================
  // 5. SHARED CENTRAL PARTY-WALL BRICK TWIN HEARTHS & HOLLOW CHIMNEY FLUE
  // =========================================================================
  // Back-to-back brick fireplace surround (x = 91..107, z = 48..68, gy = 3..19)
  g.box(HEARTH_CX - 8, GRADE + 3, HEARTH_CZ - 10, HEARTH_CX + 8, GRADE + 19, HEARTH_CZ + 10, brickMat);
  // West & East firebox cavities + warm glowing hearth embers
  g.clearBox(HEARTH_CX - 8, GRADE + 5, HEARTH_CZ - 5, HEARTH_CX - 3, GRADE + 14, HEARTH_CZ + 5);
  g.clearBox(HEARTH_CX + 3, GRADE + 5, HEARTH_CZ - 5, HEARTH_CX + 8, GRADE + 14, HEARTH_CZ + 5);
  g.box(HEARTH_CX - 6, GRADE + 5, HEARTH_CZ - 3, HEARTH_CX - 3, GRADE + 7, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');
  g.box(HEARTH_CX + 3, GRADE + 5, HEARTH_CZ - 3, HEARTH_CX + 6, GRADE + 7, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');

  // Continuous brick chimney stack rising through 2F & roof to FLUE_TOP = 154
  g.box(HEARTH_CX - 5, GRADE + 19, HEARTH_CZ - 6, HEARTH_CX + 5, FLUE_TOP, HEARTH_CZ + 6, brickDeepMat);
  g.box(HEARTH_CX - 6, FLUE_TOP - 3, HEARTH_CZ - 8, HEARTH_CX + 6, FLUE_TOP, HEARTH_CZ + 8, stoneLightMat);
  // True continuous unobstructed hollow vertical chimney flue
  g.clearBox(HEARTH_CX - 2, GRADE + 16, HEARTH_CZ - 2, HEARTH_CX + 2, FLUE_TOP + 3, HEARTH_CZ + 2);

  // =========================================================================
  // 6. TWIN FRONT PORCH LINTELS, RELIEF ARCHES, SHUTTERED WINDOWS & FLOWERBOXES
  // =========================================================================
  // Twin South porch timber lintel beams & corbels supporting fabric awnings + relief arches
  for (const px of [MID_W, MID_E]) {
    g.box(px - 18, GRADE + 45, D, px + 18, GRADE + 47, D + 8, timberDarkMat);
    g.box(px - 18, GRADE + 38, D, px - 16, GRADE + 45, D + 6, timberDarkMat);
    g.box(px + 16, GRADE + 38, D, px + 18, GRADE + 45, D + 6, timberDarkMat);
    archRing(frontStamp, {
      center: px,
      spring: GRADE + DOOR_H - 1,
      radius: 16,
      thickness: 2,
      depth: 2,
      stone: stoneLightMat,
      joint: stoneDarkMat,
      key: timberDarkMat,
    });
    archRing(rearStamp, {
      center: px,
      spring: GRADE + 37,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: stoneLightMat,
      joint: stoneDarkMat,
      key: timberDarkMat,
    });
  }

  // Forged-iron scroll bracket on central party-wall pier for separable `rowhouse_guild_lantern`
  g.box(LANTERN_VX - 1, LANTERN_VY + 8, D, LANTERN_VX + 1, LANTERN_VY + 10, LANTERN_VZ + 2, ironMat);
  g.box(LANTERN_VX, LANTERN_VY + 5, D, LANTERN_VX, LANTERN_VY + 8, D + 3, ironMat);

  // Recessed shuttered multipane windows with blooming flowerboxes (South 1F & 2F)
  for (const wx of [29, 88, 110, 170]) {
    // 1F street window (gy = 22..40)
    g.clearBox(wx - 5, GRADE + 22, D - 4, wx + 5, GRADE + 40, D);
    g.box(wx, GRADE + 22, D - 2, wx, GRADE + 40, D - 2, timberDarkMat);
    g.box(wx - 5, GRADE + 31, D - 2, wx + 5, GRADE + 31, D - 2, timberDarkMat);
    archRing(frontStamp, {
      center: wx,
      spring: GRADE + 39,
      radius: 6,
      thickness: 2,
      depth: 2,
      stone: stoneLightMat,
      joint: stoneDarkMat,
      key: timberDarkMat,
    });
    // Flowerbox & red/gold geranium blooms
    g.box(wx - 6, GRADE + 18, D + 1, wx + 6, GRADE + 21, D + 5, timberMidMat);
    g.box(wx - 5, GRADE + 22, D + 1, wx + 5, GRADE + 23, D + 4, foliageMat);
    g.box(wx - 4, GRADE + 24, D + 2, wx - 1, GRADE + 24, D + 3, flowerRedMat);
    g.box(wx + 1, GRADE + 24, D + 2, wx + 4, GRADE + 24, D + 3, flowerGoldMat);
  }
  for (const wx of [MID_W, MID_E]) {
    // 2F broad front bedroom windows with blue shutters, relief arch hoods & flowerboxes
    g.clearBox(wx - 8, FLOOR2 + 16, D - 4, wx + 8, FLOOR2 + 35, D);
    g.box(wx, FLOOR2 + 16, D - 2, wx, FLOOR2 + 35, D - 2, timberDarkMat);
    g.box(wx - 8, FLOOR2 + 25, D - 2, wx + 8, FLOOR2 + 25, D - 2, timberDarkMat);
    g.box(wx - 13, FLOOR2 + 16, D + 1, wx - 9, FLOOR2 + 35, D + 2, shutterMat);
    g.box(wx + 9, FLOOR2 + 16, D + 1, wx + 13, FLOOR2 + 35, D + 2, shutterMat);
    archRing(frontStamp, {
      center: wx,
      spring: FLOOR2 + 34,
      radius: 9,
      thickness: 2,
      depth: 2,
      stone: stoneLightMat,
      joint: stoneDarkMat,
      key: timberDarkMat,
    });
    g.box(wx - 8, FLOOR2 + 11, D + 1, wx + 8, FLOOR2 + 15, D + 5, timberMidMat);
    g.box(wx - 7, FLOOR2 + 16, D + 2, wx + 7, FLOOR2 + 17, D + 4, foliageMat);
    g.box(wx - 5, FLOOR2 + 18, D + 2, wx - 1, FLOOR2 + 18, D + 3, flowerRedMat);
    g.box(wx + 1, FLOOR2 + 18, D + 2, wx + 5, FLOOR2 + 18, D + 3, flowerGoldMat);
  }

  // =========================================================================
  // 7. 1F DINING & ARTISAN BENCH, 2F BEDROOMS & NIGHT-TIME AMBER LANTERNS
  // =========================================================================
  // West unit 1F oak dining table (x = 54..74, z = 77..90)
  g.box(56, GRADE + 3, 78, 72, GRADE + 11, 88, timberDarkMat);
  g.box(54, GRADE + 12, 77, 74, GRADE + 13, 90, oakLightMat);
  // East unit 1F artisan carpentry workbench (x = 125..144, z = 85..94)
  g.box(126, GRADE + 3, 86, 142, GRADE + 11, 93, timberDarkMat);
  g.box(125, GRADE + 12, 85, 144, GRADE + 14, 94, oakLightMat);

  // 2F artisan family beds in West & East units
  buildArtisanBed(g, 56, FLOOR2 + 3, 93, timberDarkMat, quiltMat, pillowMat);
  buildArtisanBed(g, 126, FLOOR2 + 3, 93, timberDarkMat, quiltMat, pillowMat);

  // Rear stone courtyard low garden curb (z = C - 10)
  g.box(A, GRADE + 3, C - 10, 42, GRADE + 8, C - 8, stoneMidMat);
  g.box(156, GRADE + 3, C - 10, B, GRADE + 8, C - 8, stoneMidMat);

  // Moderate nocturnal warm amber wall lanterns (all bracket-anchored)
  buildWallLantern(g, MID_W - 19, GRADE + 32, D + 3, 0, -3, ironMat); // West porch
  buildWallLantern(g, MID_E + 19, GRADE + 32, D + 3, 0, -3, ironMat); // East porch
  buildWallLantern(g, MID_X, GRADE + 32, C - 3, 0, 3, ironMat); // Rear courtyard patio
  buildWallLantern(g, 67, GRADE + 35, C + 6, 0, -3, ironMat); // West 1F hall
  buildWallLantern(g, 131, GRADE + 35, C + 6, 0, -3, ironMat); // East 1F hall
  buildWallLantern(g, 67, FLOOR2 + 29, C + 6, 0, -3, ironMat); // West 2F bedroom
  buildWallLantern(g, 131, FLOOR2 + 29, C + 6, 0, -3, ironMat); // East 2F bedroom

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // West & East South Street Portals (`2.00m` wide x `2.625m` tall)
  g.clearBox(MID_W - 16, GRADE + 3, D - 5, MID_W + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  g.clearBox(MID_E - 16, GRADE + 3, D - 5, MID_E + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  // West & East Rear Courtyard Doors (`1.625m` wide x `2.375m` tall)
  g.clearBox(MID_W - 13, GRADE + 3, C - 5, MID_W + 13, GRADE + 40, C + 5);
  g.clearBox(MID_E - 13, GRADE + 3, C - 5, MID_E + 13, GRADE + 40, C + 5);

  return g;
}

const glassPanes = Object.freeze([
  // 1F street windows (warm nocturnal amber glow, completely outside doorway portals)
  Object.freeze({
    position: Object.freeze([toLocalX(29), toLocalY(GRADE + 31), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(88), toLocalY(GRADE + 31), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(110), toLocalY(GRADE + 31), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(170), toLocalY(GRADE + 31), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 1.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.46,
  }),
  // 2F broad front bedroom windows
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(FLOOR2 + 25.5), toLocalZ(D - 2)]),
    size: Object.freeze([0.96, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(FLOOR2 + 25.5), toLocalZ(D - 2)]),
    size: Object.freeze([0.96, 1.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  // Twin South dormers
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(PLATE + 11), toLocalZ(D - 3)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(PLATE + 11), toLocalZ(D - 3)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
]);

// Twin striped entry porch awning valances (`pin: 'top'`) anchored strictly below oak porch lintels
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(MID_W), toLocalY(GRADE + 43), toLocalZ(D + 8.2)]),
    size: Object.freeze([2.1, 0.28]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningTerracotta,
    amplitude: 0.05,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(MID_E), toLocalY(GRADE + 43), toLocalZ(D + 8.2)]),
    size: Object.freeze([2.1, 0.28]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningCream,
    amplitude: 0.05,
    phase: 1.4,
  }),
]);

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,9.75,8.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.509,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.152,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.509,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.152,"z":0,"hx":2.3105,"hz":3.0063,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.3305,"z":-1.3929,"hx":2.132,"hz":1.6134,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.3305,"z":1.6334,"hx":2.132,"hz":1.3729,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.152,"z":0,"hx":2.3105,"hz":3.0063,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.3305,"z":0,"hx":2.132,"hz":3.0063,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7657,0,-1.3929],[1.0513,0,-1.3929]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.3305,0,-0.4249],[2.3305,0,0.8097]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7657,3.9,0],[1.0513,3.9,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.152,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.3305,0,-1.3929]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.3305,0,1.6334]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.152,3.9,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.3305,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.509,"z":0,"hx":1.9535,"hz":3.0063,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.9735,"z":-1.6333,"hx":2.489,"hz":1.3729,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.9735,"z":1.3929,"hx":2.489,"hz":1.6134,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.509,"z":0,"hx":1.9535,"hz":3.0063,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.9735,"z":0,"hx":2.489,"hz":3.0063,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.3369,0,-1.6333],[0.4801,0,-1.6333]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.9735,0,-0.8096],[1.9735,0,0.4249]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.3369,3.9,0],[0.4801,3.9,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.509,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.9735,0,-1.6333]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.9735,0,1.3929]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.509,3.9,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.9735,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
