/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3b_c3_cw_bld_pendulum_chronometer_bellhouse.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c3_cw_bld_pendulum_chronometer_bellhouse` - 摆钟精密计时钟楼
 * (Pendulum Chronometer Bellhouse).
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_cw_bld_pendulum_chronometer_bellhouse';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.6 from 0.10m)
const s = (v) => Math.round(v * 1.6);

const GRID_W = s(112); // 179
const GRID_H = s(156); // 250
const GRID_D = s(96);  // 154

const GRADE = 0;            // Ground seating at Y = 0
const FLOOR2 = s(34);       // 54 (3.375m)
const FLOOR3 = s(68);       // 109 (6.8125m)
const PLATE = s(102);       // 163 (10.1875m)
const BELFRY_TOP = s(124);  // 198 (12.375m)

// Central Clocktower bounds
const A = s(32); // 51 West tower wall
const B = s(84); // 134 East tower wall
const C = s(20); // 32 North tower wall
const D = s(76); // 122 South tower wall
const TCX = Math.floor((A + B) / 2); // 92
const TCZ = Math.floor((C + D) / 2); // 77

// Main South arched clocktower entrance (`1.81m` wide x `2.625m` tall)
const DOOR_W = s(18); // 29
const DOOR_H = s(26); // 42

// West Watchmaker Annex dry-carved escapement oil-cooling trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: s(12),
  x1: s(22),
  z0: s(34),
  z1: s(46),
  floorY: s(3),
  rimY: s(8),
});

// East Riveted Copper Boiler & Continuous Hollow Vertical Smokestack
const BOILER_CX = s(92); // 147
const BOILER_CZ = s(48); // 77
const STACK_TOP = s(112);// 179

// Real separable named movable child submeshes
const PENDULUM_NODE = 'chronometer_pendulum';
const PENDULUM_VX = TCX;
const PENDULUM_VY = s(50); // 80
const PENDULUM_VZ = D - 3;

const BELL_NODE = 'chronometer_strike_bell';
const BELL_VX = TCX;
const BELL_VY = s(113); // 181
const BELL_VZ = TCZ;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const PENDULUM_PIVOT_WORLD = Object.freeze([
  toLocalX(PENDULUM_VX),
  toLocalY(PENDULUM_VY + s(14)),
  toLocalZ(PENDULUM_VZ),
]);

const PENDULUM_CENTER_WORLD = Object.freeze([
  toLocalX(PENDULUM_VX),
  toLocalY(PENDULUM_VY),
  toLocalZ(PENDULUM_VZ),
]);

const BELL_PIVOT_WORLD = Object.freeze([
  toLocalX(BELL_VX),
  toLocalY(BELL_VY + s(7)),
  toLocalZ(BELL_VZ),
]);

const BELL_CENTER_WORLD = Object.freeze([
  toLocalX(BELL_VX),
  toLocalY(BELL_VY),
  toLocalZ(BELL_VZ),
]);

const WATER_BASIN_DESC = Object.freeze({
  id: 'chronometer_oil_cooling_trough',
  kind: 'escapement_cooling_basin',
  dryCarved: true,
  bakedWaterVoxels: 0,
  floorY: toLocalY(TROUGH.floorY),
  rimY: toLocalY(TROUGH.rimY),
  waterLevelY: toLocalY(TROUGH.rimY - 2),
  boundsMeters: Object.freeze({
    minX: toLocalX(TROUGH.x0 + 3),
    maxX: toLocalX(TROUGH.x1 - 3),
    minY: toLocalY(TROUGH.floorY),
    maxY: toLocalY(TROUGH.rimY),
    minZ: toLocalZ(TROUGH.z0 + 3),
    maxZ: toLocalZ(TROUGH.z1 - 3),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'chronometer_boiler_hearth',
      roomId: 'clocktower_ground_hall',
      positionMeters: Object.freeze([toLocalX(BOILER_CX), toLocalY(s(5)), toLocalZ(BOILER_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(BOILER_CX), toLocalY(STACK_TOP), toLocalZ(BOILER_CZ)]),
      throughFlue: true,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: TCX,
  grade: GRADE,
  floor2: FLOOR2,
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([3.4, 3.4, 3.4]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: TCX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([WATER_BASIN_DESC]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'clocktower_ground_hall',
      name: '一层钟楼大厅与西翼修表坊',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(s(10)),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '西翼红砖修表工作台与干雕擒纵淬油冷却槽',
        '东侧铆铜热力锅炉与贯通竖向铁烟囱',
        '实木铁艺楼梯通往二层摆锤走廊',
      ]),
    }),
    Object.freeze({
      id: 'pendulum_gallery_2f',
      name: '二层摆锤检视厅与外挑维护回廊',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '独立可动黄铜巨型计时摆锤与南向铅条观察窗',
        '绕塔悬挑铜栏杆维护回廊',
        '西侧楼梯直通三层钟盘上弦室',
      ]),
    }),
    Object.freeze({
      id: 'chronometer_dial_chamber_3f',
      name: '三层四面钟盘校准室与顶阁钟架',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '四向发光精密黄铜钟盘与铁质时分指针',
        '直视顶部敞开拱券钟阁与独立可动报时大铜钟',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '摆钟精密计时钟楼',
  nameEn: 'Pendulum Chronometer Bellhouse',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  factionId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'tower_belfry_scaffold',
  massingTopology: 'T_tower_belfry',
  lore: '考工远征队校准全营时序的精密计时钟楼，深铁铆框嵌合红砖灰岩塔身，西附修表坊与干雕淬油石槽，东接铆铜锅炉与贯通烟囱，塔内双段楼梯直通三层四面发光黄铜钟盘室，中悬独立可动巨型摆锤，顶置铜绿穹顶敞开钟阁与报时大铜钟。',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: WATER_BASIN_DESC,
  facilities: FACILITIES,
  tags: Object.freeze([
    'clockwork_relic_expedition',
    'chronometer_bellhouse',
    'tower_belfry',
    'kinetic_pendulum',
    'kinetic_bell',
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
    node: PENDULUM_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: PENDULUM_PIVOT_WORLD,
    amplitudeRad: 0.22,
    frequencyHz: 0.5,
    phaseRad: 0.0,
    description: 'Monumental bell-gold chronometer pendulum bob swinging behind the 2F South leaded sight-window.',
  }),
  Object.freeze({
    node: BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT_WORLD,
    amplitudeRad: 0.28,
    frequencyHz: 0.36,
    phaseRad: 0.6,
    description: 'Cast bell-gold chronometer strike bell mounted on an iron headstock yoke inside the 4F arched belfry.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bellhouse_front_door',
      kind: 'door_entry',
      label: '计时钟楼南向拱门',
      approachLocal: makePose(TCX, GRADE, D + s(8), Math.PI),
      contactLocal: makePose(TCX, GRADE, D + 2, Math.PI),
      exitLocal: makePose(TCX, GRADE, D - s(8), Math.PI),
    }),
    Object.freeze({
      id: 'sock_watchmaker_bench',
      kind: 'workstation',
      label: '西翼精密修表校准台',
      approachLocal: makePose(s(24), GRADE, s(56), -Math.PI * 0.5),
      contactLocal: makePose(s(16), GRADE + s(8), s(56), -Math.PI * 0.5),
      exitLocal: makePose(s(26), GRADE, s(56), Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_oil_cooling_trough',
      kind: 'water_trough',
      label: '擒纵机件淬油冷却石槽',
      approachLocal: makePose(s(25), GRADE, s(40), -Math.PI * 0.5),
      contactLocal: makePose(s(17), GRADE + s(6), s(40), -Math.PI * 0.5),
      exitLocal: makePose(s(26), GRADE, s(40), Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_chronometer_schedule',
      kind: 'notice_board',
      label: '远征营地报时校准表',
      approachLocal: makePose(s(42), GRADE, D + s(6), Math.PI),
      contactLocal: makePose(s(42), GRADE + s(14), D + 2, Math.PI),
      exitLocal: makePose(s(42), GRADE, D + s(8), 0),
    }),
    Object.freeze({
      id: 'sock_boiler_hearth',
      kind: 'hearth_light',
      label: '东翼铆铜热力锅炉膛',
      approachLocal: makePose(BOILER_CX, GRADE, s(64), Math.PI),
      contactLocal: makePose(BOILER_CX, GRADE + s(6), s(56), Math.PI),
      exitLocal: makePose(BOILER_CX, GRADE, s(66), 0),
    }),
    Object.freeze({
      id: 'sock_pendulum_control',
      kind: 'mechanism_control',
      label: '巨型摆锤校时擒纵杆',
      part: PENDULUM_NODE,
      approachLocal: makePose(TCX, FLOOR2, D - s(10), 0),
      contactLocal: makePose(PENDULUM_VX, PENDULUM_VY, PENDULUM_VZ, 0),
      exitLocal: makePose(TCX, FLOOR2, D - s(14), Math.PI),
    }),
    Object.freeze({
      id: 'sock_bell_strike_control',
      kind: 'mechanism_control',
      label: '顶阁报时大铜钟拉索',
      part: BELL_NODE,
      approachLocal: makePose(TCX, FLOOR3, TCZ + s(8), Math.PI),
      contactLocal: makePose(BELL_VX, FLOOR3 + s(16), BELL_VZ, Math.PI),
      exitLocal: makePose(TCX, FLOOR3, TCZ + s(12), 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bellhouse_front_door',
      kind: 'door',
      socket: 'sock_bellhouse_front_door',
      at: Object.freeze([toLocalX(TCX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'watchmaker_calibration_bench',
      kind: 'station',
      domain: 'horology',
      socket: 'sock_watchmaker_bench',
      at: Object.freeze([toLocalX(s(16)), 0.9, toLocalZ(s(56))]),
    }),
    Object.freeze({
      id: 'escapement_oil_trough',
      kind: 'water',
      socket: 'sock_oil_cooling_trough',
      at: Object.freeze([toLocalX(s(17)), toLocalY(TROUGH.rimY), toLocalZ(s(40))]),
    }),
    Object.freeze({
      id: 'chronometer_schedule_board',
      kind: 'text',
      socket: 'sock_chronometer_schedule',
      at: Object.freeze([toLocalX(s(42)), 1.4, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'boiler_hearth_light',
      kind: 'light',
      socket: 'sock_boiler_hearth',
      at: Object.freeze([toLocalX(BOILER_CX), 0.7, toLocalZ(s(54))]),
    }),
    Object.freeze({
      id: 'chronometer_pendulum_control',
      kind: 'control',
      node: PENDULUM_NODE,
      socket: 'sock_pendulum_control',
      at: PENDULUM_PIVOT_WORLD,
    }),
    Object.freeze({
      id: 'chronometer_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_bell_strike_control',
      at: BELL_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  ashlarWall: 0xc2b7a6,
  ashlarLight: 0xd6ccb9,
  brickRed: 0x874c3c,
  brickLight: 0x9e5b49,
  quoinDark: 0x5b5963,
  darkIron: 0x333842,
  redCopper: 0xb86d3e,
  agedBrass: 0xd9a84a,
  bellGold: 0xebc05c,
  verdigris: 0x4b7d6f,
  walnut: 0x69462f,
  slateDark: 0x3f4650,
  slateLight: 0x525a66,
  dialGlow: 0xffe599,
  emberGlow: 0xff8232,
  bannerNavy: 0x2c4259,
});

function buildPendulumGrid() {
  // Real separable movable child submesh scaled 1.6x for VS = 0.0625
  const pg = new VoxelCraftGrid(20, 48, 10, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.darkIron);
  const brassMat = paint('metal', PAL.agedBrass);
  const goldMat = paint('metal', PAL.bellGold);

  // Top escapement suspension collar
  pg.box(6, 43, 3, 13, 47, 6, brassMat);
  // Twin vertical iron pendulum rods
  pg.box(8, 16, 4, 11, 43, 5, ironMat);
  // Sculpted lenticular bell-gold pendulum bob
  pg.box(5, 2, 3, 14, 18, 6, goldMat);
  pg.box(3, 5, 3, 16, 15, 6, goldMat);
  pg.box(1, 8, 3, 18, 12, 6, brassMat);
  pg.box(6, 6, 2, 13, 14, 7, goldMat);
  return pg;
}

function buildStrikeBellGrid() {
  // Real separable movable child submesh scaled 1.6x for VS = 0.0625
  const bg = new VoxelCraftGrid(26, 26, 26, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.darkIron);
  const goldMat = paint('metal', PAL.bellGold);
  const brassMat = paint('metal', PAL.agedBrass);

  // Heavy dark-iron headstock yoke & crown canons
  bg.box(3, 22, 10, 22, 25, 15, ironMat);
  bg.box(10, 19, 10, 15, 22, 15, brassMat);
  // Bell shoulder & waist
  bg.box(8, 14, 8, 17, 19, 17, goldMat);
  bg.box(6, 8, 6, 19, 14, 19, goldMat);
  // Flared bell sound bow & lip
  bg.box(3, 3, 3, 22, 8, 22, goldMat);
  bg.box(5, 3, 5, 20, 5, 20, brassMat);
  // Hollow bell interior & hanging iron clapper ball
  bg.clearBox(6, 3, 6, 19, 13, 19);
  bg.box(11, 2, 11, 14, 18, 14, ironMat);
  bg.box(10, 1, 10, 15, 4, 15, ironMat);
  return bg;
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat) {
  g.box(cx, cy + 5, Math.min(wallZ, wallZ + outDir * 5), cx + 1, cy + 5, Math.max(wallZ, wallZ + outDir * 5), ironMat);
  const lz = wallZ + outDir * 5;
  g.box(cx - 1, cy + 4, lz - 1, cx + 1, cy + 5, lz + 1, ironMat);
  g.box(cx - 1, cy + 1, lz - 1, cx + 1, cy + 3, lz + 1, PAL.dialGlow, 'emissive_lamp');
  g.box(cx - 1, cy, lz - 1, cx + 1, cy, lz + 1, ironMat);
}

function drawChronometerDialNS(g, cx, cy, wallZ, outDir, mats) {
  const r = s(9); // 14
  g.clearBox(cx - r + 3, cy - r + 3, wallZ - 2, cx + r - 3, cy + r - 3, wallZ + 2);
  g.box(cx - r, cy - r, wallZ, cx + r, cy - r + 2, wallZ + outDir * 2, mats.brass);
  g.box(cx - r, cy + r - 2, wallZ, cx + r, cy + r, wallZ + outDir * 2, mats.brass);
  g.box(cx - r, cy - r, wallZ, cx - r + 2, cy + r, wallZ + outDir * 2, mats.brass);
  g.box(cx + r - 2, cy - r, wallZ, cx + r, cy + r, wallZ + outDir * 2, mats.brass);
  g.box(cx - r + 3, cy - r + 3, wallZ - outDir * 2, cx + r - 3, cy + r - 3, wallZ - outDir * 2, PAL.dialGlow, 'emissive_lamp');
  // Iron clock hands
  g.box(cx - 1, cy, wallZ, cx + 1, cy + 10, wallZ + outDir * 2, mats.iron);
  g.box(cx - 8, cy - 1, wallZ, cx, cy + 1, wallZ + outDir * 2, mats.iron);
  g.box(cx - 2, cy - 2, wallZ, cx + 2, cy + 2, wallZ + outDir * 3, mats.brass);
}

function drawChronometerDialEW(g, wallX, cy, cz, outDir, mats) {
  const r = s(9); // 14
  g.clearBox(wallX - 2, cy - r + 3, cz - r + 3, wallX + 2, cy + r - 3, cz + r - 3);
  g.box(wallX, cy - r, cz - r, wallX + outDir * 2, cy - r + 2, cz + r, mats.brass);
  g.box(wallX, cy + r - 2, cz - r, wallX + outDir * 2, cy + r, cz + r, mats.brass);
  g.box(wallX, cy - r, cz - r, wallX + outDir * 2, cy + r, cz - r + 2, mats.brass);
  g.box(wallX, cy - r, cz + r - 2, wallX + outDir * 2, cy + r, cz + r, mats.brass);
  g.box(wallX - outDir * 2, cy - r + 3, cz - r + 3, wallX - outDir * 2, cy + r - 3, cz + r - 3, PAL.dialGlow, 'emissive_lamp');
  g.box(wallX, cy, cz - 1, wallX + outDir * 2, cy + 10, cz + 1, mats.iron);
  g.box(wallX, cy - 1, cz - 8, wallX + outDir * 2, cy + 1, cz, mats.iron);
  g.box(wallX, cy - 2, cz - 2, wallX + outDir * 3, cy + 2, cz + 2, mats.brass);
}

function buildBellhouseVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    ashlar: paint('ashlar', PAL.ashlarWall),
    ashlarLight: paint('ashlar', PAL.ashlarLight),
    brick: paint('ashlar', PAL.brickRed),
    brickLight: paint('ashlar', PAL.brickLight),
    quoin: paint('ashlar', PAL.quoinDark),
    iron: paint('metal', PAL.darkIron),
    copper: paint('metal', PAL.redCopper),
    brass: paint('metal', PAL.agedBrass),
    gold: paint('metal', PAL.bellGold),
    verdigris: paint('metal', PAL.verdigris),
    walnut: paint('timber', PAL.walnut),
    slateDark: paint('tile', PAL.slateDark),
    slateLight: paint('tile', PAL.slateLight),
  };

  // =========================================================================
  // 1. GROUNDED LIMESTONE ASHLAR PLINTH & 3-STORY CLOCKTOWER SHELL
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, B + 3, 2, D + 6, mats.quoin);
  g.box(s(8), GRADE, s(26), A, 2, s(70), mats.quoin);
  g.box(B, GRADE, s(36), s(102), 2, s(60), mats.quoin);

  // Main Clocktower 3-story hollow shaft
  g.box(A, 2, C, B, FLOOR2 - 1, D, mats.ashlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D, mats.brick);
  g.box(A, FLOOR3, C, B, PLATE, D, mats.ashlarLight);
  g.clearBox(A + 5, 3, C + 5, B - 5, PLATE - 2, D - 5);

  // Interior floor decks at FLOOR2 and FLOOR3
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, mats.walnut);
  g.box(A + 3, FLOOR3 - 2, C + 3, B - 3, FLOOR3, D - 3, mats.walnut);

  // ArchitecturalRelief: Four-facade stepped stone quoins, riveted iron pilasters & stringcourses
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [frontStamp, rearStamp]) {
    for (const bandY of [FLOOR2, FLOOR3, PLATE - 2]) {
      stamp(A - 2, bandY, 0, B + 2, bandY + 2, 3, mats.iron);
    }
    for (const u of [A + 3, B - 3]) {
      steppedPier(stamp, { center: u, base: 2, spring: FLOOR2 - 1, half: 3, stone: mats.quoin, trim: mats.iron });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: mats.iron, trim: mats.brass });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    for (const bandY of [FLOOR2, FLOOR3, PLATE - 2]) {
      stamp(C - 2, bandY, 0, D + 2, bandY + 2, 3, mats.iron);
    }
    for (const u of [C + 3, D - 3]) {
      steppedPier(stamp, { center: u, base: 2, spring: FLOOR2 - 1, half: 3, stone: mats.quoin, trim: mats.iron });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: mats.iron, trim: mats.brass });
    }
  }

  // 2F Cantilevered Copper-Railed Maintenance Gallery encircling the tower
  g.box(A - 6, FLOOR2 - 2, C - 6, B + 6, FLOOR2, D + 6, mats.iron);
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, mats.walnut);
  g.box(A - 6, FLOOR2 + 11, C - 6, B + 6, FLOOR2 + 13, C - 5, mats.copper);
  g.box(A - 6, FLOOR2 + 11, D + 5, B + 6, FLOOR2 + 13, D + 6, mats.copper);
  g.box(A - 6, FLOOR2 + 11, C - 6, A - 5, FLOOR2 + 13, D + 6, mats.copper);
  g.box(B + 5, FLOOR2 + 11, C - 6, B + 6, FLOOR2 + 13, D + 6, mats.copper);
  for (let gx = A - 6; gx <= B + 6; gx += 12) {
    g.box(gx, FLOOR2 + 1, C - 6, gx + 1, FLOOR2 + 11, C - 5, mats.iron);
    g.box(gx, FLOOR2 + 1, D + 5, gx + 1, FLOOR2 + 11, D + 6, mats.iron);
  }
  for (let gz = C - 6; gz <= D + 6; gz += 12) {
    g.box(A - 6, FLOOR2 + 1, gz, A - 5, FLOOR2 + 11, gz + 1, mats.iron);
    g.box(B + 5, FLOOR2 + 1, gz, B + 6, FLOOR2 + 11, gz + 1, mats.iron);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 2-FLIGHT INTERIOR STAIRCASES (1F -> 2F -> 3F)
  // =========================================================================
  const S1_X0 = B - s(13);
  const S1_X1 = B - 6;
  g.clearBox(S1_X0 - 2, FLOOR2 - 2, C + 6, S1_X1 + 1, FLOOR2 + s(26), D - 6);
  const f1Steps = 26;
  for (let i = 0; i < f1Steps; i += 1) {
    const sy = Math.min(FLOOR2, 3 + Math.round(((i + 1) * (FLOOR2 - 2)) / f1Steps));
    const sz1 = s(66) - i * 2;
    const sz0 = sz1 - 1;
    g.box(S1_X0, 3, sz0, S1_X1, sy, sz1, mats.walnut);
  }
  g.box(S1_X0 - 3, FLOOR2 + 1, s(36), S1_X0 - 2, FLOOR2 + s(8), s(68), mats.iron);

  const S2_X0 = A + 6;
  const S2_X1 = A + s(13);
  g.clearBox(S2_X0 - 1, FLOOR3 - 2, C + 6, S2_X1 + 2, FLOOR3 + s(26), D - 6);
  const f2Steps = 27;
  for (let i = 0; i < f2Steps; i += 1) {
    const sy = Math.min(FLOOR3, FLOOR2 + Math.round(((i + 1) * (FLOOR3 - FLOOR2)) / f2Steps));
    const sz0 = s(33) + i * 2;
    const sz1 = sz0 + 1;
    g.box(S2_X0, FLOOR2 + 1, sz0, S2_X1, sy, sz1, mats.walnut);
  }
  g.box(S2_X1 + 2, FLOOR3 + 1, s(32), S2_X1 + 3, FLOOR3 + s(8), s(64), mats.iron);

  // =========================================================================
  // 3. UNOBSTRUCTED SOUTH PORTAL, ARCHED RELIEF & BRACKET-SUPPORTED PENNANTS
  // =========================================================================
  const doorX0 = TCX - Math.floor(DOOR_W / 2);
  const doorX1 = doorX0 + DOOR_W - 1;
  g.clearBox(doorX0, 3, D - 6, doorX1, 2 + DOOR_H, D + 6);
  archRing(frontStamp, {
    center: TCX, spring: 2 + DOOR_H - 12, radius: Math.floor(DOOR_W / 2) + 1, thickness: 4, depth: 4,
    stone: mats.quoin, joint: mats.iron, key: mats.brass,
  });
  g.box(doorX0 - 3, 2, D - 2, doorX0 - 1, 3 + DOOR_H, D + 3, mats.quoin);
  g.box(doorX1 + 1, 2, D - 2, doorX1 + 3, 3 + DOOR_H, D + 3, mats.quoin);
  g.box(doorX0 - 5, 3 + DOOR_H, D - 2, doorX1 + 5, 6 + DOOR_H, D + 5, mats.copper);
  g.box(TCX - 3, 3 + DOOR_H, D + 3, TCX + 3, 6 + DOOR_H, D + 6, mats.brass);
  // Flanking brass entrance lanterns
  drawWallLanternZ(g, doorX0 - 6, s(18), D + 2, 1, mats.iron);
  drawWallLanternZ(g, doorX1 + 6, s(18), D + 2, 1, mats.iron);
  // Expedition chronometer schedule board beside South entrance
  g.box(s(38), s(10), D + 1, s(45), s(18), D + 2, mats.iron);
  g.box(s(39), s(11), D + 3, s(44), s(17), D + 3, mats.ashlarLight);

  // Solid projecting iron banner arms flanking South portal
  for (const bx of [s(39), s(77)]) {
    g.box(bx - 5, s(30), D, bx + 5, s(30) + 1, D + 5, mats.iron);
  }

  // =========================================================================
  // 4. WEST RED-BRICK WATCHMAKER ANNEX & DRY ESCAPEMENT OIL-COOLING TROUGH
  // =========================================================================
  g.box(s(8), 2, s(28), A, s(31), s(68), mats.brick);
  g.clearBox(s(11), 3, s(31), A, s(30), s(65));
  g.clearBox(A - 4, 3, s(42), A + 6, s(25), s(56));
  // Pitched slate roof over West annex
  const annexHalfZ = s(22);
  for (let dz = 0; dz <= annexHalfZ; dz += 1) {
    const ry = s(31) + Math.floor((annexHalfZ - dz) * 0.68);
    const zN = TCZ - dz;
    const zS = TCZ + dz;
    g.box(s(6), ry, zN, A, ry + 2, zN, dz % 4 === 0 ? mats.slateLight : mats.slateDark);
    g.box(s(6), ry, zS, A, ry + 2, zS, dz % 4 === 0 ? mats.slateLight : mats.slateDark);
    if (dz <= annexHalfZ - 3) {
      g.box(s(8), s(31), zN, s(10), ry, zN, mats.brickLight);
      g.box(s(8), s(31), zS, s(10), ry, zS, mats.brickLight);
    }
  }
  g.box(s(6), s(46), TCZ - 2, A, s(48), TCZ + 2, mats.copper);

  // Two arched showcase windows on West annex wall
  for (const wz of [s(40), s(56)]) {
    g.clearBox(s(7), s(11), wz - 6, s(11), s(23), wz + 6);
    g.box(s(7), s(10), wz - 8, s(9), s(10) + 1, wz + 8, mats.quoin);
    g.box(s(7), s(24), wz - 8, s(9), s(24) + 1, wz + 8, mats.quoin);
  }
  // Watchmaker's precision calibration bench inside West annex
  g.box(s(12), 3, s(51), s(20), s(8), s(62), mats.walnut);
  g.box(s(13), s(9), s(53), s(18), s(9) + 1, s(60), mats.brass);
  // Dry-carved stone & brass escapement oil-cooling trough
  g.box(TROUGH.x0, 3, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.quoin);
  g.box(TROUGH.x0, TROUGH.rimY, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.brass);
  g.clearBox(TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 3, TROUGH.z1 - 3);
  g.box(TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, mats.iron);

  // =========================================================================
  // 5. EAST RIVETED COPPER THERMAL BOILER, HOLLOW SMOKESTACK & COGWHEELS
  // =========================================================================
  g.box(B, 2, s(40), s(100), s(18), s(56), mats.brick);
  g.box(B + 3, s(19), s(42), s(98), s(28), s(54), mats.copper);
  g.clearBox(BOILER_CX - 5, s(3), s(47), BOILER_CX + 5, s(12), s(57));
  g.box(BOILER_CX - 3, s(3), s(47), BOILER_CX + 3, s(5), s(51), PAL.emberGlow, 'emissive_lamp');
  // Tall iron smokestack with true hollow vertical flue
  g.box(BOILER_CX - 6, s(28), BOILER_CZ - 6, BOILER_CX + 6, STACK_TOP, BOILER_CZ + 6, mats.iron);
  g.box(BOILER_CX - 8, STACK_TOP - 3, BOILER_CZ - 8, BOILER_CX + 8, STACK_TOP, BOILER_CZ + 8, mats.copper);
  g.clearBox(BOILER_CX - 2, s(6), BOILER_CZ - 2, BOILER_CX + 2, STACK_TOP + 4, BOILER_CZ + 2);
  for (const by of [s(54), s(82), s(100)]) {
    g.box(B, by, BOILER_CZ - 3, BOILER_CX - 6, by + 3, BOILER_CZ + 3, mats.iron);
  }
  // Exterior interlocking brass escapement cogwheels on 2F East tower wall
  g.box(B + 2, s(46), s(30), B + 4, s(58), s(42), mats.brass);
  g.clearBox(B + 2, s(49), s(33), B + 4, s(55), s(39));
  g.box(B + 2, s(51), s(35), B + 5, s(53), s(37), mats.iron);

  // =========================================================================
  // 6. 2F PENDULUM SIGHT-WINDOW, 3F FOUR-FACED CHRONOMETER DIALS & 4F BELFRY
  // =========================================================================
  g.clearBox(TCX - 8, s(39), D - 4, TCX + 8, s(62), D + 4);
  g.box(TCX - 10, s(38), D - 2, TCX + 10, s(38) + 1, D + 3, mats.brass);
  g.box(TCX - 10, s(63), D - 2, TCX + 10, s(63) + 1, D + 3, mats.brass);
  archRing(frontStamp, {
    center: TCX, spring: s(55), radius: 9, thickness: 3, depth: 3,
    stone: mats.brass, joint: mats.iron, key: mats.gold,
  });
  // 2F North tall workshop window
  g.clearBox(TCX - 8, s(42), C - 4, TCX + 8, s(58), C + 4);
  g.box(TCX - 10, s(41), C - 3, TCX + 10, s(41) + 1, C + 2, mats.quoin);
  g.box(TCX - 10, s(59), C - 3, TCX + 10, s(59) + 1, C + 2, mats.quoin);

  // 3F Four-Faced Luminous Chronometer Clock Dials
  drawChronometerDialNS(g, TCX, s(85), D, 1, mats);
  drawChronometerDialNS(g, TCX, s(85), C, -1, mats);
  drawChronometerDialEW(g, A, s(85), TCZ, -1, mats);
  drawChronometerDialEW(g, B, s(85), TCZ, 1, mats);

  // 4F Open-Arched Belfry Frame
  const BX0 = A + s(6);
  const BX1 = B - s(6);
  const BZ0 = C + s(6);
  const BZ1 = D - s(6);
  g.box(A, PLATE - 2, C, B, PLATE + 3, D, mats.quoin);
  g.clearBox(BX0 + 5, PLATE - 2, BZ0 + 5, BX1 - 5, PLATE + 3, BZ1 - 5);
  for (const px of [BX0, BX1]) {
    for (const pz of [BZ0, BZ1]) {
      g.box(px - 3, PLATE + 3, pz - 3, px + 3, BELFRY_TOP, pz + 3, mats.ashlarLight);
      g.box(px - 2, PLATE + 3, pz - 2, px + 2, BELFRY_TOP + 3, pz + 2, mats.iron);
    }
  }
  // Belfry arch lintel ring & overhead iron bell-suspension crossbeam
  g.box(BX0 - 3, BELFRY_TOP - 3, BZ0 - 3, BX1 + 3, BELFRY_TOP, BZ0 + 3, mats.iron);
  g.box(BX0 - 3, BELFRY_TOP - 3, BZ1 - 3, BX1 + 3, BELFRY_TOP, BZ1 + 3, mats.iron);
  g.box(BX0 - 3, BELFRY_TOP - 3, BZ0 - 3, BX0 + 3, BELFRY_TOP, BZ1 + 3, mats.iron);
  g.box(BX1 - 3, BELFRY_TOP - 3, BZ0 - 3, BX1 + 3, BELFRY_TOP, BZ1 + 3, mats.iron);
  g.box(BX0, BELFRY_TOP - 5, TCZ - 3, BX1, BELFRY_TOP - 2, TCZ + 3, mats.iron);

  // Ribbed Verdigris-Copper Dome & Astronomical Brass Spire
  const domeSteps = s(18); // 29
  for (let dy = 0; dy <= domeSteps; dy += 1) {
    const t = dy / domeSteps;
    const rad = Math.max(3, Math.round(s(20) * Math.cos(t * Math.PI * 0.46)));
    g.box(TCX - rad, BELFRY_TOP + 1 + dy, TCZ - rad, TCX + rad, BELFRY_TOP + 1 + dy, TCZ + rad, dy % 6 === 0 ? mats.brass : mats.verdigris);
    if (rad > 12) {
      g.clearBox(TCX - rad + 6, BELFRY_TOP + 1 + dy, TCZ - rad + 6, TCX + rad - 6, BELFRY_TOP + 1 + dy, TCZ + rad - 6);
    }
  }
  // Astronomical brass finial & cross-arm weathervane at dome apex
  g.box(TCX - 2, s(144), TCZ - 2, TCX + 2, s(154), TCZ + 2, mats.brass);
  g.box(TCX - 8, s(149), TCZ - 1, TCX + 8, s(150), TCZ + 1, mats.gold);
  g.box(TCX - 1, s(149), TCZ - 8, TCX + 1, s(150), TCZ + 8, mats.gold);

  // =========================================================================
  // 7. COMPLIANT GLASS PANES & BRACKET-SUPPORTED EXPEDITION PENNANTS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(s(8)), toLocalY(s(17)), toLocalZ(s(40))]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(s(8)), toLocalY(s(17)), toLocalZ(s(56))]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(s(50.5)), toLocalZ(D)]), size: Object.freeze([1.0, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xdce6ee, opacity: 0.28 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(s(50)), toLocalZ(C)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdce6ee, opacity: 0.32 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(s(85)), toLocalZ(D + 1)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(s(85)), toLocalZ(C - 1)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 1), toLocalY(s(85)), toLocalZ(TCZ)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 1), toLocalY(s(85)), toLocalZ(TCZ)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.24 }),
  ]);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(s(39)), 2.40, toLocalZ(D + 4)]),
      size: Object.freeze([0.55, 1.1]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerNavy,
      amplitude: 0.08,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(s(77)), 2.40, toLocalZ(D + 4)]),
      size: Object.freeze([0.55, 1.1]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerNavy,
      amplitude: 0.08,
      phase: 1.5,
    }),
  ]);

  return { g, glassPanes, clothParts };
}

function attachSeparableSubmesh(parentObj, nodeName, subGrid, centerWorld, pivotWorld, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel,
    pivotOrigin: 'center',
  });
  const [cx, cy, cz] = centerWorld;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += cx;
      pos[i + 1] += cy;
      pos[i + 2] += cz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: subHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: nodeName,
      pivotLocal: pivotWorld,
      bounds: subHandle.bounds,
    },
  };
  if (parentObj) {
    if (!Array.isArray(parentObj.children)) {
      parentObj.children = [];
    }
    parentObj.children.push(childGroup);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildBellhouseVoxels();
  const pendulumGrid = buildPendulumGrid();
  const bellGrid = buildStrikeBellGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(pendulumGrid, PENDULUM_NODE);
  ctx.inspectGrid?.(bellGrid, BELL_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.28,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  attachSeparableSubmesh(
    handle.object3D,
    PENDULUM_NODE,
    pendulumGrid,
    PENDULUM_CENTER_WORLD,
    PENDULUM_PIVOT_WORLD,
    effectiveCtx.lodLevel,
  );
  attachSeparableSubmesh(
    handle.object3D,
    BELL_NODE,
    bellGrid,
    BELL_CENTER_WORLD,
    BELL_PIVOT_WORLD,
    effectiveCtx.lodLevel,
  );

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,15.5,6.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.85,"hz":2.65,"floorY":0,"ceiling":13.175}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"chronometer_oil_cooling_trough","kind":"escapement_cooling_basin","closedShell":true,"initialMass":0,"floorY":0.4375,"rimY":0.875,"maxLevelY":0.75,"bounds":{"minX":-3.875,"maxX":-3.125,"minY":0.4375,"maxY":0.875,"minZ":-1.375,"maxZ":-0.75},"inlet":{"x":-3.8125,"y":1,"z":-1.0625,"source":"brass_quench_feed_pipe"},"outlet":{"x":-3.125,"y":0.5,"z":-1.0625,"target":"workshop_floor_drain_grate"}}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
