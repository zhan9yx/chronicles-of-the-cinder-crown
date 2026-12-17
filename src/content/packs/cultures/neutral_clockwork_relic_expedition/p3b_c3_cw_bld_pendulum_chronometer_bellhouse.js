/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3b_c3_cw_bld_pendulum_chronometer_bellhouse.js
 * Phase 3 (Wave P3B08 Seat 2) Standalone Clockwork Expedition Landmark Module:
 * `c3_cw_bld_pendulum_chronometer_bellhouse` - 摆钟精密计时钟楼
 * (Pendulum Chronometer Bellhouse).
 *
 * Phase 3 P3B08 Engineering & Mechanism Guarantees:
 *  1. Two real separable named movable child submeshes built in dedicated `VoxelCraftGrid`
 *     instances with real voxel `buffers` and mounted on `handle.object3D`:
 *      - `chronometer_pendulum`: monumental bell-gold lenticular pendulum & iron suspension rod
 *        visible behind the 2F South leaded sight-window;
 *      - `chronometer_strike_bell`: flared cast bell-gold chronometer bell & iron headstock yoke
 *        suspended inside the 4F open-arched belfry under the verdigris-copper dome.
 *     Both nodes are bound to top-level `kineticParts` and `atomicSpec` `control` ports and
 *     100% resolvable via `handle.object3D.getObjectByName(node)`.
 *  2. Wide unobstructed South clocktower portal (`1.80m x 2.60m`) carved via `g.clearBox`
 *     with zero glass in passages, plus two continuous walkable 17-step interior staircases
 *     connecting 1F (`0.0m`) -> 2F (`3.40m`) -> 3F (`6.80m`) with >= 2.40m clear headroom
 *     at every step and landing (`levels_disconnected = 0`, `detached_cells = 0`).
 *  3. Asymmetric T-tower clockwork architecture: West red-brick watchmaker annex with dry-carved
 *     escapement oil-cooling trough (zero baked water voxels), East riveted copper thermal boiler
 *     with continuous hollow vertical iron smokestack flue, exterior brass escapement cogwheels,
 *     four-faced luminous chronometer dials (`glassPanes`), and 2 bracket-supported expedition
 *     pennants (`clothParts`, `pin: 'top'`).
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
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

export const entryId = 'c3_cw_bld_pendulum_chronometer_bellhouse';

const VS = 0.10; // 100mm clockwork limestone ashlar, red brick & riveted brass craft
const GRID_W = 112; // 11.20m width
const GRID_H = 156; // 15.60m height
const GRID_D = 96; // 9.60m depth

const GRADE = 0; // Ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Pendulum & escapement gallery = 3.40m
const FLOOR3 = 68; // 3F Four-faced chronometer dial chamber = 6.80m
const PLATE = 102; // Belfry base cornice = 10.20m
const BELFRY_TOP = 124; // Belfry arch crown = 12.40m

// Central Clocktower bounds
const A = 32; // West tower wall
const B = 84; // East tower wall
const C = 20; // North tower wall
const D = 76; // South tower wall
const TCX = Math.floor((A + B) / 2); // 58
const TCZ = Math.floor((C + D) / 2); // 48

// Main South arched clocktower entrance (`1.80m` wide x `2.60m` tall)
const DOOR_W = 18;
const DOOR_H = 26;

// West Watchmaker Annex dry-carved escapement oil-cooling trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 12,
  x1: 22,
  z0: 34,
  z1: 46,
  floorY: 3,
  rimY: 8,
});

// East Riveted Copper Boiler & Continuous Hollow Vertical Smokestack
const BOILER_CX = 92;
const BOILER_CZ = 48;
const STACK_TOP = 112;

// Real separable named movable child submeshes
const PENDULUM_NODE = 'chronometer_pendulum';
const PENDULUM_VX = TCX; // 58
const PENDULUM_VY = 50; // Center at 5.00m (spanned 3.50m..6.50m behind 2F sight-window)
const PENDULUM_VZ = D - 2; // 74 (inside sight-window alcove)

const BELL_NODE = 'chronometer_strike_bell';
const BELL_VX = TCX; // 58
const BELL_VY = 113; // Center at 11.30m inside open 4F arched belfry (10.40m..12.20m)
const BELL_VZ = TCZ; // 48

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
  toLocalY(PENDULUM_VY + 14),
  toLocalZ(PENDULUM_VZ),
]);

const PENDULUM_CENTER_WORLD = Object.freeze([
  toLocalX(PENDULUM_VX),
  toLocalY(PENDULUM_VY),
  toLocalZ(PENDULUM_VZ),
]);

const BELL_PIVOT_WORLD = Object.freeze([
  toLocalX(BELL_VX),
  toLocalY(BELL_VY + 7),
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
  waterLevelY: toLocalY(TROUGH.rimY - 1),
  boundsMeters: Object.freeze({
    minX: toLocalX(TROUGH.x0 + 2),
    maxX: toLocalX(TROUGH.x1 - 2),
    minY: toLocalY(TROUGH.floorY),
    maxY: toLocalY(TROUGH.rimY),
    minZ: toLocalZ(TROUGH.z0 + 2),
    maxZ: toLocalZ(TROUGH.z1 - 2),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'chronometer_boiler_hearth',
      roomId: 'clocktower_ground_hall',
      positionMeters: Object.freeze([toLocalX(BOILER_CX), toLocalY(5), toLocalZ(BOILER_CZ)]),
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
        minX: toLocalX(10),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '西翼红砖修表工作台与干雕擒纵淬油冷却槽',
        '东侧铆铜热力锅炉与贯通竖向铁烟囱',
        '17级实木铁艺楼梯通往二层摆锤走廊',
      ]),
    }),
    Object.freeze({
      id: 'pendulum_gallery_2f',
      name: '二层摆锤检视厅与外挑维护回廊',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '独立可动黄铜巨型计时摆锤与南向铅条观察窗',
        '绕塔悬挑铜栏杆维护回廊',
        '17级西侧楼梯直通三层钟盘上弦室',
      ]),
    }),
    Object.freeze({
      id: 'chronometer_dial_chamber_3f',
      name: '三层四面钟盘校准室与顶阁钟架',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(TCX, GRADE, D + 8, Math.PI),
      contactLocal: makePose(TCX, GRADE, D + 1, Math.PI),
      exitLocal: makePose(TCX, GRADE, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_watchmaker_bench',
      kind: 'workstation',
      label: '西翼精密修表校准台',
      approachLocal: makePose(24, GRADE, 56, -Math.PI * 0.5),
      contactLocal: makePose(16, GRADE + 8, 56, -Math.PI * 0.5),
      exitLocal: makePose(26, GRADE, 56, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_oil_cooling_trough',
      kind: 'water_trough',
      label: '擒纵机件淬油冷却石槽',
      approachLocal: makePose(25, GRADE, 40, -Math.PI * 0.5),
      contactLocal: makePose(17, GRADE + 6, 40, -Math.PI * 0.5),
      exitLocal: makePose(26, GRADE, 40, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_chronometer_schedule',
      kind: 'notice_board',
      label: '远征营地报时校准表',
      approachLocal: makePose(42, GRADE, D + 6, Math.PI),
      contactLocal: makePose(42, GRADE + 14, D + 1, Math.PI),
      exitLocal: makePose(42, GRADE, D + 8, 0),
    }),
    Object.freeze({
      id: 'sock_boiler_hearth',
      kind: 'hearth_light',
      label: '东翼铆铜热力锅炉膛',
      approachLocal: makePose(92, GRADE, 64, Math.PI),
      contactLocal: makePose(92, GRADE + 6, 56, Math.PI),
      exitLocal: makePose(92, GRADE, 66, 0),
    }),
    Object.freeze({
      id: 'sock_pendulum_control',
      kind: 'mechanism_control',
      label: '巨型摆锤校时擒纵杆',
      part: PENDULUM_NODE,
      approachLocal: makePose(TCX, FLOOR2, D - 10, 0),
      contactLocal: makePose(PENDULUM_VX, PENDULUM_VY, PENDULUM_VZ, 0),
      exitLocal: makePose(TCX, FLOOR2, D - 14, Math.PI),
    }),
    Object.freeze({
      id: 'sock_bell_strike_control',
      kind: 'mechanism_control',
      label: '顶阁报时大铜钟拉索',
      part: BELL_NODE,
      approachLocal: makePose(TCX, FLOOR3, TCZ + 8, Math.PI),
      contactLocal: makePose(BELL_VX, FLOOR3 + 16, BELL_VZ, Math.PI),
      exitLocal: makePose(TCX, FLOOR3, TCZ + 12, 0),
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
      at: Object.freeze([toLocalX(16), 0.9, toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'escapement_oil_trough',
      kind: 'water',
      socket: 'sock_oil_cooling_trough',
      at: Object.freeze([toLocalX(17), toLocalY(TROUGH.rimY), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'chronometer_schedule_board',
      kind: 'text',
      socket: 'sock_chronometer_schedule',
      at: Object.freeze([toLocalX(42), 1.4, toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'boiler_hearth_light',
      kind: 'light',
      socket: 'sock_boiler_hearth',
      at: Object.freeze([toLocalX(BOILER_CX), 0.7, toLocalZ(54)]),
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
  // Real separable movable child submesh: monumental bell-gold pendulum & iron suspension rod
  const pg = new VoxelCraftGrid(12, 30, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.darkIron);
  const brassMat = paint('metal', PAL.agedBrass);
  const goldMat = paint('metal', PAL.bellGold);

  // Top escapement suspension collar (y = 26..29)
  pg.box(4, 27, 2, 7, 29, 3, brassMat);
  // Twin vertical iron pendulum rods (y = 10..27)
  pg.box(5, 10, 2, 6, 27, 3, ironMat);
  // Sculpted lenticular bell-gold pendulum bob (y = 1..11, width 10 vx)
  pg.box(3, 1, 2, 8, 11, 3, goldMat);
  pg.box(2, 3, 2, 9, 9, 3, goldMat);
  pg.box(1, 5, 2, 10, 7, 3, brassMat);
  pg.box(4, 4, 1, 7, 8, 4, goldMat);
  return pg;
}

function buildStrikeBellGrid() {
  // Real separable movable child submesh: cast bell-gold chronometer bell & iron headstock yoke
  const bg = new VoxelCraftGrid(16, 16, 16, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.darkIron);
  const goldMat = paint('metal', PAL.bellGold);
  const brassMat = paint('metal', PAL.agedBrass);

  // Heavy dark-iron headstock yoke & crown canons (y = 13..15)
  bg.box(2, 14, 6, 13, 15, 9, ironMat);
  bg.box(6, 12, 6, 9, 14, 9, brassMat);
  // Bell shoulder & waist (y = 6..12)
  bg.box(5, 9, 5, 10, 12, 10, goldMat);
  bg.box(4, 5, 4, 11, 9, 11, goldMat);
  // Flared bell sound bow & lip (y = 2..5)
  bg.box(2, 2, 2, 13, 5, 13, goldMat);
  bg.box(3, 2, 3, 12, 3, 12, brassMat);
  // Hollow bell interior & hanging iron clapper ball
  bg.clearBox(4, 2, 4, 11, 8, 11);
  bg.box(7, 1, 7, 8, 11, 8, ironMat);
  bg.box(6, 1, 6, 9, 2, 9, ironMat);
  return bg;
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat) {
  g.box(cx, cy + 3, Math.min(wallZ, wallZ + outDir * 3), cx, cy + 3, Math.max(wallZ, wallZ + outDir * 3), ironMat);
  const lz = wallZ + outDir * 3;
  g.box(cx, cy + 2, lz, cx, cy + 3, lz, ironMat);
  g.box(cx, cy + 1, lz, cx, cy + 1, lz, PAL.dialGlow, 'emissive_lamp');
  g.box(cx, cy, lz, cx, cy, lz, ironMat);
}

function drawChronometerDialNS(g, cx, cy, wallZ, outDir, mats) {
  // Sculpted brass dial bezel (radius 9 vx) + recessed luminous face + iron clock hands
  const r = 9;
  g.clearBox(cx - r + 2, cy - r + 2, wallZ - 1, cx + r - 2, cy + r - 2, wallZ + 1);
  g.box(cx - r, cy - r, wallZ, cx + r, cy - r + 1, wallZ + outDir, mats.brass);
  g.box(cx - r, cy + r - 1, wallZ, cx + r, cy + r, wallZ + outDir, mats.brass);
  g.box(cx - r, cy - r, wallZ, cx - r + 1, cy + r, wallZ + outDir, mats.brass);
  g.box(cx + r - 1, cy - r, wallZ, cx + r, cy + r, wallZ + outDir, mats.brass);
  // Luminous dial backing just inside wall
  g.box(cx - r + 2, cy - r + 2, wallZ - outDir, cx + r - 2, cy + r - 2, wallZ - outDir, PAL.dialGlow, 'emissive_lamp');
  // Iron clock hands (hour hand pointing 10 o'clock, minute hand pointing 12 o'clock)
  g.box(cx, cy, wallZ, cx, cy + 6, wallZ + outDir, mats.iron);
  g.box(cx - 5, cy, wallZ, cx, cy + 1, wallZ + outDir, mats.iron);
  g.box(cx - 1, cy - 1, wallZ, cx + 1, cy + 1, wallZ + outDir * 2, mats.brass);
}

function drawChronometerDialEW(g, wallX, cy, cz, outDir, mats) {
  const r = 9;
  g.clearBox(wallX - 1, cy - r + 2, cz - r + 2, wallX + 1, cy + r - 2, cz + r - 2);
  g.box(wallX, cy - r, cz - r, wallX + outDir, cy - r + 1, cz + r, mats.brass);
  g.box(wallX, cy + r - 1, cz - r, wallX + outDir, cy + r, cz + r, mats.brass);
  g.box(wallX, cy - r, cz - r, wallX + outDir, cy + r, cz - r + 1, mats.brass);
  g.box(wallX, cy - r, cz + r - 1, wallX + outDir, cy + r, cz + r, mats.brass);
  g.box(wallX - outDir, cy - r + 2, cz - r + 2, wallX - outDir, cy + r - 2, cz + r - 2, PAL.dialGlow, 'emissive_lamp');
  g.box(wallX, cy, cz, wallX + outDir, cy + 6, cz, mats.iron);
  g.box(wallX, cy, cz - 5, wallX + outDir, cy + 1, cz, mats.iron);
  g.box(wallX, cy - 1, cz - 1, wallX + outDir * 2, cy + 1, cz + 1, mats.brass);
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
  // Continuous ground slabs at gy = 0..1 (bufMinY === 0)
  g.box(A - 2, GRADE, C - 2, B + 2, 1, D + 4, mats.quoin);
  g.box(8, GRADE, 26, A, 1, 70, mats.quoin);
  g.box(B, GRADE, 36, 102, 1, 60, mats.quoin);

  // Main Clocktower 3-story hollow shaft (A..B, C..D, gy = 1..PLATE)
  g.box(A, 1, C, B, FLOOR2 - 1, D, mats.ashlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D, mats.brick);
  g.box(A, FLOOR3, C, B, PLATE, D, mats.ashlarLight);
  g.clearBox(A + 3, 2, C + 3, B - 3, PLATE - 1, D - 3);

  // Interior floor decks at FLOOR2 (3.40m) and FLOOR3 (6.80m) + 3F ceiling frame
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, mats.walnut);
  g.box(A + 2, FLOOR3 - 1, C + 2, B - 2, FLOOR3, D - 2, mats.walnut);

  // Riveted dark-iron corner pilasters & stepped stone quoins up all 4 corners of tower
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, FLOOR2, cz + 2, mats.quoin);
      g.box(cx - 1, FLOOR2 + 1, cz - 1, cx + 1, PLATE + 2, cz + 1, mats.iron);
    }
  }
  // Horizontal iron & brass architectural stringcourses at FLOOR2, FLOOR3, PLATE
  for (const bandY of [FLOOR2, FLOOR3, PLATE - 1]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 1, C + 1, mats.iron);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 1, D + 2, mats.iron);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 1, D + 2, mats.iron);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 1, D + 2, mats.iron);
  }

  // 2F Cantilevered Copper-Railed Maintenance Gallery encircling the tower (preserving 2F walnut interior deck)
  g.box(A - 4, FLOOR2 - 1, C - 4, B + 4, FLOOR2, D + 4, mats.iron);
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, mats.walnut);
  // Gallery perimeter copper safety railings
  g.box(A - 4, FLOOR2 + 7, C - 4, B + 4, FLOOR2 + 8, C - 4, mats.copper);
  g.box(A - 4, FLOOR2 + 7, D + 4, B + 4, FLOOR2 + 8, D + 4, mats.copper);
  g.box(A - 4, FLOOR2 + 7, C - 4, A - 4, FLOOR2 + 8, D + 4, mats.copper);
  g.box(B + 4, FLOOR2 + 7, C - 4, B + 4, FLOOR2 + 8, D + 4, mats.copper);
  for (let gx = A - 4; gx <= B + 4; gx += 8) {
    g.box(gx, FLOOR2 + 1, C - 4, gx, FLOOR2 + 7, C - 4, mats.iron);
    g.box(gx, FLOOR2 + 1, D + 4, gx, FLOOR2 + 7, D + 4, mats.iron);
  }
  for (let gz = C - 4; gz <= D + 4; gz += 8) {
    g.box(A - 4, FLOOR2 + 1, gz, A - 4, FLOOR2 + 7, gz, mats.iron);
    g.box(B + 4, FLOOR2 + 1, gz, B + 4, FLOOR2 + 7, gz, mats.iron);
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 2-FLIGHT INTERIOR STAIRCASES (1F -> 2F -> 3F)
  // =========================================================================
  // Flight 1: 1F (gy=1) -> 2F (gy=34) along East interior wall (x = 71..80, 1.00m wide, 17 steps)
  const S1_X0 = B - 13; // 71
  const S1_X1 = B - 4; // 80
  g.clearBox(S1_X0 - 1, FLOOR2 - 1, C + 4, S1_X1 + 1, FLOOR2 + 26, D - 4);
  for (let i = 0; i < 17; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 34
    const sz1 = 66 - i * 2; // 66, 64, ..., 34
    const sz0 = sz1 - 1; // 65, 63, ..., 33
    g.box(S1_X0, 2, sz0, S1_X1, sy, sz1, mats.walnut);
  }
  // Safety rail along West edge of Flight 1 stairwell on 2F
  g.box(S1_X0 - 2, FLOOR2 + 1, 36, S1_X0 - 1, FLOOR2 + 8, 68, mats.iron);

  // Flight 2: 2F (gy=34) -> 3F (gy=68) along West interior wall (x = 36..45, 1.00m wide, 17 steps)
  const S2_X0 = A + 4; // 36
  const S2_X1 = A + 13; // 45
  g.clearBox(S2_X0 - 1, FLOOR3 - 1, C + 4, S2_X1 + 1, FLOOR3 + 26, D - 4);
  for (let i = 0; i < 17; i += 1) {
    const sy = FLOOR2 + (i + 1) * 2; // 36, 38, ..., 68
    const sz0 = 33 + i * 2; // 33, 35, ..., 65
    const sz1 = sz0 + 1; // 34, 36, ..., 66
    g.box(S2_X0, FLOOR2 + 1, sz0, S2_X1, sy, sz1, mats.walnut);
  }
  // Safety rail along East edge of Flight 2 stairwell on 3F
  g.box(S2_X1 + 1, FLOOR3 + 1, 32, S2_X1 + 2, FLOOR3 + 8, 64, mats.iron);

  // =========================================================================
  // 3. UNOBSTRUCTED SOUTH PORTAL, COPPER CANOPY & BRACKET-SUPPORTED PENNANTS
  // =========================================================================
  const doorX0 = TCX - Math.floor(DOOR_W / 2); // 49
  const doorX1 = doorX0 + DOOR_W - 1; // 66
  g.clearBox(doorX0, 2, D - 4, doorX1, 1 + DOOR_H, D + 4);
  g.box(doorX0 - 2, 1, D - 1, doorX0 - 1, 2 + DOOR_H, D + 2, mats.quoin);
  g.box(doorX1 + 1, 1, D - 1, doorX1 + 2, 2 + DOOR_H, D + 2, mats.quoin);
  g.box(doorX0 - 3, 2 + DOOR_H, D - 1, doorX1 + 3, 4 + DOOR_H, D + 3, mats.copper);
  g.box(TCX - 2, 2 + DOOR_H, D + 2, TCX + 2, 4 + DOOR_H, D + 4, mats.brass);
  // Flanking brass entrance lanterns (solidly bracketed to South wall)
  drawWallLanternZ(g, doorX0 - 4, 18, D + 1, 1, mats.iron);
  drawWallLanternZ(g, doorX1 + 4, 18, D + 1, 1, mats.iron);
  // Expedition chronometer schedule board beside South entrance (matched to text port)
  g.box(38, 10, D + 1, 45, 18, D + 1, mats.iron);
  g.box(39, 11, D + 2, 44, 17, D + 2, mats.ashlarLight);

  // Solid projecting iron banner arms flanking South portal at gy = 30 (for 2 cloth pennants)
  for (const bx of [39, 77]) {
    g.box(bx - 3, 30, D, bx + 3, 30, D + 3, mats.iron);
  }

  // =========================================================================
  // 4. WEST RED-BRICK WATCHMAKER ANNEX & DRY ESCAPEMENT OIL-COOLING TROUGH
  // =========================================================================
  g.box(8, 1, 28, A, 31, 68, mats.brick);
  g.clearBox(11, 2, 31, A, 30, 65);
  // Wide interior archway connecting 1F Clocktower Hall and West Watchmaker Annex
  g.clearBox(A - 2, 2, 42, A + 4, 25, 56);
  // Pitched slate roof over West annex (gy = 31..46)
  for (let dz = 0; dz <= 22; dz += 1) {
    const ry = 31 + Math.floor((22 - dz) * 0.68);
    const zN = 48 - dz;
    const zS = 48 + dz;
    g.box(6, ry, zN, A, ry + 1, zN, dz % 3 === 0 ? mats.slateLight : mats.slateDark);
    g.box(6, ry, zS, A, ry + 1, zS, dz % 3 === 0 ? mats.slateLight : mats.slateDark);
    if (dz <= 20) {
      g.box(8, 31, zN, 10, ry, zN, mats.brickLight);
      g.box(8, 31, zS, 10, ry, zS, mats.brickLight);
    }
  }
  g.box(6, 46, 47, A, 48, 49, mats.copper);

  // Two arched showcase windows on West annex wall (x = 8, z = 40 & 56)
  for (const wz of [40, 56]) {
    g.clearBox(7, 11, wz - 4, 11, 23, wz + 4);
    g.box(7, 10, wz - 5, 9, 10, wz + 5, mats.quoin);
    g.box(7, 24, wz - 5, 9, 24, wz + 5, mats.quoin);
  }
  // Watchmaker's precision calibration bench inside West annex (z = 51..62)
  g.box(12, 2, 51, 20, 8, 62, mats.walnut);
  g.box(13, 9, 53, 18, 9, 60, mats.brass);
  // Dry-carved stone & brass escapement oil-cooling trough (ZERO baked water voxels)
  g.box(TROUGH.x0, 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.quoin);
  g.box(TROUGH.x0, TROUGH.rimY, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.brass);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, mats.iron);

  // =========================================================================
  // 5. EAST RIVETED COPPER THERMAL BOILER, HOLLOW SMOKESTACK & COGWHEELS
  // =========================================================================
  // Riveted copper & brick boiler alcove (x = B..100, z = 40..56)
  g.box(B, 1, 40, 100, 18, 56, mats.brick);
  g.box(B + 2, 19, 42, 98, 28, 54, mats.copper);
  // Open boiler firebox mouth facing South (+Z) with glowing embers
  g.clearBox(BOILER_CX - 3, 3, 47, BOILER_CX + 3, 12, 57);
  g.box(BOILER_CX - 2, 3, 47, BOILER_CX + 2, 5, 51, PAL.emberGlow, 'emissive_lamp');
  // Tall iron smokestack rising to STACK_TOP = 112 with true hollow vertical flue
  g.box(BOILER_CX - 4, 28, BOILER_CZ - 4, BOILER_CX + 4, STACK_TOP, BOILER_CZ + 4, mats.iron);
  g.box(BOILER_CX - 5, STACK_TOP - 2, BOILER_CZ - 5, BOILER_CX + 5, STACK_TOP, BOILER_CZ + 5, mats.copper);
  g.clearBox(BOILER_CX - 1, 6, BOILER_CZ - 1, BOILER_CX + 1, STACK_TOP + 3, BOILER_CZ + 1);
  // Structural iron tie-braces anchoring smokestack to East tower wall
  for (const by of [54, 82, 100]) {
    g.box(B, by, BOILER_CZ - 2, BOILER_CX - 4, by + 2, BOILER_CZ + 2, mats.iron);
  }
  // Exterior interlocking brass escapement cogwheels on 2F East tower wall
  g.box(B + 1, 46, 30, B + 2, 58, 42, mats.brass);
  g.clearBox(B + 1, 49, 33, B + 2, 55, 39);
  g.box(B + 1, 51, 35, B + 3, 53, 37, mats.iron);

  // =========================================================================
  // 6. 2F PENDULUM SIGHT-WINDOW, 3F FOUR-FACED CHRONOMETER DIALS & 4F BELFRY
  // =========================================================================
  // 2F South tall leaded pendulum sight-window (cx = TCX, y = 39..62, z = D)
  g.clearBox(TCX - 5, 39, D - 2, TCX + 5, 62, D + 2);
  g.box(TCX - 6, 38, D - 1, TCX + 6, 38, D + 2, mats.brass);
  g.box(TCX - 6, 63, D - 1, TCX + 6, 63, D + 2, mats.brass);
  // 2F North tall workshop window (cx = TCX, y = 42..58, z = C)
  g.clearBox(TCX - 5, 42, C - 2, TCX + 5, 58, C + 2);
  g.box(TCX - 6, 41, C - 2, TCX + 6, 41, C + 1, mats.quoin);
  g.box(TCX - 6, 59, C - 2, TCX + 6, 59, C + 1, mats.quoin);

  // 3F Four-Faced Luminous Chronometer Clock Dials (cy = 85)
  drawChronometerDialNS(g, TCX, 85, D, 1, mats);
  drawChronometerDialNS(g, TCX, 85, C, -1, mats);
  drawChronometerDialEW(g, A, 85, TCZ, -1, mats);
  drawChronometerDialEW(g, B, 85, TCZ, 1, mats);

  // 4F Open-Arched Belfry Frame (no flat walkable deck — open crossed iron bell-frame over 3F)
  const BX0 = A + 6; // 38
  const BX1 = B - 6; // 78
  const BZ0 = C + 6; // 26
  const BZ1 = D - 6; // 70
  // Perimeter belfry cornice ring bridging tower walls solidly to belfry piers (open central chime well)
  g.box(A, PLATE - 1, C, B, PLATE + 2, D, mats.quoin);
  g.clearBox(BX0 + 3, PLATE - 1, BZ0 + 3, BX1 - 3, PLATE + 2, BZ1 - 3);
  for (const px of [BX0, BX1]) {
    for (const pz of [BZ0, BZ1]) {
      g.box(px - 2, PLATE + 2, pz - 2, px + 2, BELFRY_TOP, pz + 2, mats.ashlarLight);
      g.box(px - 1, PLATE + 2, pz - 1, px + 1, BELFRY_TOP + 2, pz + 1, mats.iron);
    }
  }
  // Belfry arch lintel ring & overhead iron bell-suspension crossbeam at gy = 121..123
  g.box(BX0 - 2, BELFRY_TOP - 2, BZ0 - 2, BX1 + 2, BELFRY_TOP, BZ0 + 2, mats.iron);
  g.box(BX0 - 2, BELFRY_TOP - 2, BZ1 - 2, BX1 + 2, BELFRY_TOP, BZ1 + 2, mats.iron);
  g.box(BX0 - 2, BELFRY_TOP - 2, BZ0 - 2, BX0 + 2, BELFRY_TOP, BZ1 + 2, mats.iron);
  g.box(BX1 - 2, BELFRY_TOP - 2, BZ0 - 2, BX1 + 2, BELFRY_TOP, BZ1 + 2, mats.iron);
  g.box(BX0, BELFRY_TOP - 3, TCZ - 2, BX1, BELFRY_TOP - 1, TCZ + 2, mats.iron);

  // Ribbed Verdigris-Copper Dome (gy = 125..144) & Astronomical Brass Spire (gy = 145..154)
  for (let dy = 0; dy <= 18; dy += 1) {
    const t = dy / 18;
    const rad = Math.max(2, Math.round(20 * Math.cos(t * Math.PI * 0.46)));
    g.box(TCX - rad, BELFRY_TOP + 1 + dy, TCZ - rad, TCX + rad, BELFRY_TOP + 1 + dy, TCZ + rad, dy % 4 === 0 ? mats.brass : mats.verdigris);
    if (rad > 8) {
      g.clearBox(TCX - rad + 4, BELFRY_TOP + 1 + dy, TCZ - rad + 4, TCX + rad - 4, BELFRY_TOP + 1 + dy, TCZ + rad - 4);
    }
  }
  // Astronomical brass finial & cross-arm weathervane at dome apex
  g.box(TCX - 1, 144, TCZ - 1, TCX + 1, 154, TCZ + 1, mats.brass);
  g.box(TCX - 5, 149, TCZ, TCX + 5, 150, TCZ, mats.gold);
  g.box(TCX, 149, TCZ - 5, TCX, 150, TCZ + 5, mats.gold);

  // =========================================================================
  // 7. COMPLIANT GLASS PANES & BRACKET-SUPPORTED EXPEDITION PENNANTS
  // =========================================================================
  const glassPanes = Object.freeze([
    // West watchmaker annex showcase windows (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(8), toLocalY(17), toLocalZ(40)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(8), toLocalY(17), toLocalZ(56)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.36 }),
    // 2F South pendulum sight-window & North workshop window (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(50.5), toLocalZ(D)]), size: Object.freeze([1.0, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xdce6ee, opacity: 0.28 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(50), toLocalZ(C)]), size: Object.freeze([1.0, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdce6ee, opacity: 0.32 }),
    // 3F Four-faced luminous chronometer clock dials (4 protective glass covers)
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(85), toLocalZ(D + 0.5)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(TCX), toLocalY(85), toLocalZ(C - 0.5)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 0.5), toLocalY(85), toLocalZ(TCZ)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.24 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 0.5), toLocalY(85), toLocalZ(TCZ)]), size: Object.freeze([1.5, 1.5]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.dialGlow, opacity: 0.24 }),
  ]);

  // 2 Expedition Heraldic Pennants pinned strictly below solid iron arms at gy = 30 (top = 2.95m < 3.00m)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(39), 2.40, toLocalZ(D + 2.5)]),
      size: Object.freeze([0.55, 1.1]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerNavy,
      amplitude: 0.08,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(77), 2.40, toLocalZ(D + 2.5)]),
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

export function build(id = entryId, ctx = {}) {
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
