/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_castle_turret_ruin.js
 * Phase 3 (Wave P3B09 Seat 2) Standalone Ancient Ruins Module:
 * `c10_run_castle_turret_ruin` - 古堡断壁角塔遗迹
 * (Creeper-Clad Bastion Turret Base).
 *
 * Phase 3 P3B09 Engineering & Ruin-Heritage Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F granite guardroom (`0.0m`) to the 2F
 *     open-air ruined battlement lookout (`3.40m`) via a continuous 17-step solid dressed-stone
 *     interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with an unobstructed open
 *     stairwell (`>= 2.60m` headroom at every step and landing), plus zero detached cells.
 *  2. Preserves the iconic First-Age weathered granite bastion silhouette: battered stone plinth,
 *     four-sided stepped buttresses, projecting South barbican gatehouse piers with wide clear
 *     portcullis archway (`1.80m x 2.60m`) and East curtain-wall breach (`1.60m x 2.40m`) carved
 *     via `g.clearBox` with zero glass in passages, intact NW watch turret crown, dramatic SE
 *     collapsed parapet with grounded rubble, and 3D moss & crimson creeper vines.
 *  3. Atmospheric night-time micro-glow: 2F battlement fire brazier, recessed wall-niche lantern
 *     sconces, NW watch beacon, and NE ruined garrison hearth with a true unobstructed hollow
 *     vertical chimney flue, plus SW dry-carved granite rainwater cistern (zero baked water voxels).
 *  4. Real separable named movable child submesh `turret_hanging_brazier_cage` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with top-level
 *     static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()` statically without
 *     calling `build()`.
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

export const entryId = 'c10_run_castle_turret_ruin';

const VS = 0.10; // 100mm weathered granite ashlar, moss & battlement stonework
const GRID_W = 104; // 10.40m width
const GRID_H = 104; // 10.40m height
const GRID_D = 96; // 9.60m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F open-air ruined battlement lookout = 3.40m
const PLATE = 62; // Parapet merlon collar = 6.20m

// Main granite bastion footprint
const A = 16; // West wall
const B = 88; // East wall
const C = 14; // North rear wall
const D = 80; // South barbican front wall
const MID_X = Math.floor((A + B) / 2); // 52
const MID_Z = Math.floor((C + D) / 2); // 47

// Main South barbican portcullis archway (`1.80m` wide x `2.60m` tall)
const DOOR_W = 18;
const DOOR_H = 26;

// Southwest dry-carved granite rainwater catch-cistern (zero baked water voxels)
const CISTERN = Object.freeze({
  x0: 6,
  x1: 14,
  z0: 54,
  z1: 70,
  floorY: 3,
  rimY: 7,
});

// Northeast ruined garrison hearth & continuous hollow vertical flue
const HEARTH_CX = 79;
const HEARTH_CZ = 22;
const FLUE_TOP = 84;

// Real separable named movable child submesh: rusted wrought-iron hanging brazier cage
const BRAZIER_NODE = 'turret_hanging_brazier_cage';
const BRAZIER_VX = MID_X; // 52
const BRAZIER_VY = 38; // Center at 3.80m (3.20m..4.40m), suspended high above 2.60m portal
const BRAZIER_VZ = D + 4; // 84

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const BRAZIER_CENTER_WORLD = Object.freeze([
  toLocalX(BRAZIER_VX),
  toLocalY(BRAZIER_VY),
  toLocalZ(BRAZIER_VZ),
]);

const BRAZIER_PIVOT_WORLD = Object.freeze([
  toLocalX(BRAZIER_VX),
  toLocalY(BRAZIER_VY + 5),
  toLocalZ(BRAZIER_VZ),
]);

const RAIN_CISTERN_BASIN = Object.freeze({
  id: 'sw_bastion_rainwater_cistern',
  kind: 'stone_rain_cistern',
  dryCarved: true,
  bakedWaterVoxels: 0,
  floorY: toLocalY(CISTERN.floorY),
  rimY: toLocalY(CISTERN.rimY),
  waterLevelY: toLocalY(CISTERN.rimY - 1),
  boundsMeters: Object.freeze({
    minX: toLocalX(CISTERN.x0 + 2),
    maxX: toLocalX(CISTERN.x1 - 2),
    minY: toLocalY(CISTERN.floorY),
    maxY: toLocalY(CISTERN.rimY),
    minZ: toLocalZ(CISTERN.z0 + 2),
    maxZ: toLocalZ(CISTERN.z1 - 2),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'ruined_garrison_hearth',
      roomId: 'bastion_guardroom',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(4), toLocalZ(HEARTH_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLUE_TOP), toLocalZ(HEARTH_CZ)]),
      throughFlue: true,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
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
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([RAIN_CISTERN_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'bastion_guardroom',
      name: '一层花岗岩残堡卫兵厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '南向瓮城闸门拱洞与东墙残缺豁口',
        '东北驻军残壁火塘与贯通竖向烟道',
        '17级实心花岗岩室内直跑石阶通往二层垛口',
        '第一纪元铭文石碑与夜间壁龛微光灯盏',
      ]),
    }),
    Object.freeze({
      id: 'bastion_battlement_lookout',
      name: '二层断壁残垛瞭望台',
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
        '露天残缺雉堞垛口与西北完好角楼哨塔冠',
        '东南坍塌断壁与夜间瞭望石火盆微光',
        '青苔与绯红爬山虎覆壁风化立面',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '古堡断壁角塔遗迹',
  nameEn: 'Creeper-Clad Bastion Turret Base',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'castle_turret_ruin',
  massingTopology: 'ruin_bastion_turret',
  lore: '历尽沧桑的第一纪元花岗岩古堡角塔遗迹，苔藓与绯红爬山虎沿残破扶壁攀缘而上；底层瓮城拱门与东墙豁口敞开可通，室内十七级实心石阶直抵二层残缺雉堞瞭望台，夜色中石火盆、壁龛灯盏与悬吊铁笼火盆透出微弱余晖。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: RAIN_CISTERN_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'ancient_ruins',
    'castle_turret_ruin',
    'bastion',
    'moss_creeper',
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
    node: BRAZIER_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: BRAZIER_PIVOT_WORLD,
    amplitudeRad: 0.14,
    frequencyHz: 0.32,
    phaseRad: 0.5,
    description: 'Weathered wrought-iron hanging fire-brazier cage swaying gently from the South barbican iron gallows arm.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_turret_portcullis_door',
      kind: 'door_entry',
      label: '瓮城残闸南向拱门',
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_turret_lookout_brazier',
      kind: 'hearth_light',
      label: '二层残垛夜间瞭望火盆',
      approachLocal: makePose(58, FLOOR2, 50, Math.PI),
      contactLocal: makePose(58, FLOOR2 + 5, 42, Math.PI),
      exitLocal: makePose(58, FLOOR2, 52, 0),
    }),
    Object.freeze({
      id: 'sock_turret_rainwater_cistern',
      kind: 'water_trough',
      label: '西南角干砌雨水石槽',
      approachLocal: makePose(10, GRADE, 74, Math.PI),
      contactLocal: makePose(10, GRADE + 5, 64, Math.PI),
      exitLocal: makePose(10, GRADE, 76, 0),
    }),
    Object.freeze({
      id: 'sock_turret_relic_tablet',
      kind: 'relic_clue',
      label: '第一纪元残堡驻军铭文碑',
      approachLocal: makePose(52, GRADE, 26, Math.PI),
      contactLocal: makePose(52, GRADE + 10, 19, Math.PI),
      exitLocal: makePose(52, GRADE, 28, 0),
    }),
    Object.freeze({
      id: 'sock_turret_watch_bench',
      kind: 'stone_seat',
      label: '二层岗哨残石长凳',
      approachLocal: makePose(72, FLOOR2, 38, Math.PI * 0.5),
      contactLocal: makePose(78, FLOOR2 + 4, 38, Math.PI * 0.5),
      exitLocal: makePose(70, FLOOR2, 38, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_hanging_brazier_control',
      kind: 'mechanism_control',
      label: '瓮城悬吊铁笼火盆拉链',
      part: BRAZIER_NODE,
      approachLocal: makePose(MID_X + 10, GRADE, D + 7, Math.PI),
      contactLocal: makePose(BRAZIER_VX, BRAZIER_VY, BRAZIER_VZ, Math.PI),
      exitLocal: makePose(MID_X + 10, GRADE, D + 9, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'turret_portcullis_door',
      kind: 'door',
      socket: 'sock_turret_portcullis_door',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'garrison_lookout_brazier',
      kind: 'light',
      socket: 'sock_turret_lookout_brazier',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR2 + 6), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'ruin_rainwater_cistern',
      kind: 'water',
      socket: 'sock_turret_rainwater_cistern',
      at: Object.freeze([toLocalX(10), toLocalY(CISTERN.rimY), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'bastion_relic_inscription',
      kind: 'clue',
      socket: 'sock_turret_relic_tablet',
      at: Object.freeze([toLocalX(52), 1.2, toLocalZ(18)]),
    }),
    Object.freeze({
      id: 'turret_watch_bench',
      kind: 'seat',
      socket: 'sock_turret_watch_bench',
      at: Object.freeze([toLocalX(78), toLocalY(FLOOR2 + 5), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'hanging_brazier_control',
      kind: 'control',
      node: BRAZIER_NODE,
      socket: 'sock_hanging_brazier_control',
      at: BRAZIER_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  graniteDark: 0x55585c,
  graniteMid: 0x717478,
  graniteLight: 0x8d9092,
  graniteMoss: 0x62705d,
  mossDark: 0x3b5938,
  mossBright: 0x567a48,
  creeperRed: 0x8f332c,
  creeperBright: 0xb24436,
  rustedIron: 0x3c3431,
  weatheredOak: 0x5b4634,
  bannerCrimson: 0x862c28,
  bannerLinen: 0xc2b294,
  emberGlow: 0xff8a30,
  sconceGlow: 0xffc66e,
});

function buildHangingBrazierCageGrid() {
  // Real separable movable child submesh: rusted wrought-iron hanging brazier cage with embers
  const bg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.rustedIron);

  // Suspension chain link at top (y = 8..11)
  bg.box(3, 8, 3, 4, 11, 4, ironMat);
  // Cage top ring & bottom fire pan
  bg.box(1, 7, 1, 6, 8, 6, ironMat);
  bg.box(2, 1, 2, 5, 2, 5, ironMat);
  // Four corner iron cage ribs
  bg.box(1, 2, 1, 2, 7, 2, ironMat);
  bg.box(5, 2, 1, 6, 7, 2, ironMat);
  bg.box(1, 2, 5, 2, 7, 6, ironMat);
  bg.box(5, 2, 5, 6, 7, 6, ironMat);
  // Glowing charcoal embers inside cage
  bg.box(2, 3, 2, 5, 5, 5, PAL.emberGlow, 'emissive_lamp');
  return bg;
}

function drawWallSconceZ(g, cx, cy, wallZ, outDir, ironMat) {
  g.box(cx, cy, Math.min(wallZ, wallZ + outDir * 2), cx, cy + 1, Math.max(wallZ, wallZ + outDir * 2), ironMat);
  const lz = wallZ + outDir * 2;
  g.box(cx, cy + 2, lz, cx, cy + 3, lz, PAL.sconceGlow, 'emissive_lamp');
}

function buildTurretRuinVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    graniteDark: paint('ashlar', PAL.graniteDark),
    graniteMid: paint('ashlar', PAL.graniteMid),
    graniteLight: paint('ashlar', PAL.graniteLight),
    graniteMoss: paint('ashlar', PAL.graniteMoss),
    mossDark: paint('plaster', PAL.mossDark),
    mossBright: paint('plaster', PAL.mossBright),
    creeperRed: paint('plaster', PAL.creeperRed),
    creeperBright: paint('plaster', PAL.creeperBright),
    iron: paint('metal', PAL.rustedIron),
    oak: paint('timber', PAL.weatheredOak),
  };

  // =========================================================================
  // 1. GROUNDED GRANITE APRON, BATTERED BASTION PLINTH & TWO-STORY WALLS
  // =========================================================================
  // Continuous ground flagstone slab (gy = 0..1 -> bufMinY === 0)
  g.box(A - 4, GRADE, C - 4, B + 4, 1, D + 6, mats.graniteDark);
  g.box(CISTERN.x0 - 1, GRADE, CISTERN.z0 - 1, A, 1, CISTERN.z1 + 1, mats.graniteDark);

  // Battered lower stone plinth skirt (gy = 1..8)
  g.box(A - 2, 1, C - 2, B + 2, 5, D + 2, mats.graniteDark);
  g.box(A - 1, 6, C - 1, B + 1, 9, D + 1, mats.graniteMid);

  // Main thick weathered granite bastion shell (gy = 1..PLATE, 4-voxel thick walls)
  g.box(A, 1, C, B, FLOOR2 - 1, D, mats.graniteMid);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.graniteLight);
  // Hollow 1F guardroom & open-air 2F battlement lookout
  g.clearBox(A + 4, 2, C + 4, B - 4, FLOOR2 - 1, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE + 4, D - 4);
  // Solid 2F dressed-stone lookout deck at gy = FLOOR2 - 1..FLOOR2
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, mats.graniteMid);

  // Four-sided stepped stone corner & mid-wall buttresses
  for (const bx of [A, MID_X, B]) {
    g.box(bx - 3, 1, C - 4, bx + 3, 24, C - 1, mats.graniteDark);
    g.box(bx - 2, 25, C - 3, bx + 2, 52, C - 1, mats.graniteMid);
  }
  for (const bz of [C, MID_Z, D]) {
    g.box(A - 4, 1, bz - 3, A - 1, 24, bz + 3, mats.graniteDark);
    g.box(A - 3, 25, bz - 2, A - 1, 52, bz + 2, mats.graniteMid);
    g.box(B + 1, 1, bz - 3, B + 4, 24, bz + 3, mats.graniteDark);
    g.box(B + 1, 25, bz - 2, B + 3, 52, bz + 2, mats.graniteMid);
  }

  // Corbelled machicolation parapet collar at gy = 54..57 & crenelated merlons at gy = 58..65
  for (let mx = A - 1; mx <= B + 1; mx += 6) {
    g.box(mx, 54, D + 1, mx + 2, 57, D + 2, mats.graniteDark);
    g.box(mx, 54, C - 2, mx + 2, 57, C - 1, mats.graniteDark);
    g.box(mx, PLATE + 1, D - 2, mx + 3, PLATE + 4, D + 1, mats.graniteLight);
    g.box(mx, PLATE + 1, C - 1, mx + 3, PLATE + 4, C + 2, mats.graniteLight);
  }
  for (let mz = C - 1; mz <= D + 1; mz += 6) {
    g.box(A - 2, 54, mz, A - 1, 57, mz + 2, mats.graniteDark);
    g.box(B + 1, 54, mz, B + 2, 57, mz + 2, mats.graniteDark);
    g.box(A - 1, PLATE + 1, mz, A + 2, PLATE + 4, mz + 3, mats.graniteLight);
    g.box(B - 2, PLATE + 1, mz, B + 1, PLATE + 4, mz + 3, mats.graniteLight);
  }

  // =========================================================================
  // 2. INTACT NW WATCH TURRET CROWN & DRAMATIC SE COLLAPSED PARAPET RUIN
  // =========================================================================
  // Intact Northwest Watch Turret Crown (x = 14..36, z = 12..32, rising to gy = 84)
  g.box(14, PLATE, 12, 36, 82, 32, mats.graniteMid);
  g.clearBox(18, PLATE, 16, 32, 84, 28);
  // NW Turret top battlements & warm night-time beacon lantern
  for (const tx of [14, 22, 30]) {
    g.box(tx, 83, 12, tx + 4, 86, 15, mats.graniteLight);
    g.box(tx, 83, 29, tx + 4, 86, 32, mats.graniteLight);
  }
  g.box(23, 81, 13, 27, 83, 16, mats.iron);
  g.box(24, 84, 14, 26, 86, 15, PAL.sconceGlow, 'emissive_lamp');

  // Dramatic Southeast Ruined Parapet Breach (carving jagged ruined profile into SE corner)
  g.clearBox(68, 48, 62, B + 5, PLATE + 8, D + 5);
  g.clearBox(74, 42, 68, B + 5, 49, D + 5);
  // Grounded fallen granite rubble blocks outside SE corner (anchored solidly to gy = 0)
  g.box(B + 2, GRADE, 68, B + 9, 5, 76, mats.graniteDark);
  g.box(B + 4, 6, 70, B + 8, 8, 74, mats.graniteMoss);
  g.box(72, GRADE, D + 3, 82, 4, D + 9, mats.graniteMid);
  g.box(75, 5, D + 4, 80, 7, D + 8, mats.mossDark);

  // =========================================================================
  // 3. SOUTH BARBICAN PORTCULLIS ARCHWAY, EAST BREACH & CONTINUOUS STAIRCASE
  // =========================================================================
  // Projecting South barbican gatehouse piers & machicolated brow
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 43
  const doorX1 = doorX0 + DOOR_W - 1; // 60
  g.box(doorX0 - 6, 1, D, doorX0 - 1, 56, D + 5, mats.graniteDark);
  g.box(doorX1 + 1, 1, D, doorX1 + 6, 56, D + 5, mats.graniteDark);
  g.box(doorX0 - 6, 32, D, doorX1 + 6, 46, D + 5, mats.graniteMid);
  // Clear unobstructed South portcullis archway (`1.80m` wide x `2.60m` tall, zero glass)
  g.clearBox(doorX0, 2, D - 5, doorX1, 1 + DOOR_H, D + 6);
  // Rusted iron portcullis teeth raised high at gy = 28..31 (strictly above 2.60m passage)
  g.box(doorX0, 30, D + 1, doorX1, 31, D + 2, mats.iron);
  for (let tx = doorX0 + 2; tx <= doorX1 - 2; tx += 4) {
    g.box(tx, 28, D + 1, tx, 30, D + 2, mats.iron);
  }
  // Solid iron gallows arm projecting from South barbican brow at gy = 43..44 for hanging brazier
  g.box(BRAZIER_VX - 1, 43, D + 4, BRAZIER_VX + 1, 44, BRAZIER_VZ + 2, mats.iron);
  // Flanking barbican wall-niche sconce lanterns (night-time micro-glow)
  drawWallSconceZ(g, doorX0 - 3, 16, D + 5, 1, mats.iron);
  drawWallSconceZ(g, doorX1 + 3, 16, D + 5, 1, mats.iron);

  // Secondary East Curtain-Wall Breach (`1.60m` wide x `2.40m` tall, zero glass)
  g.clearBox(B - 5, 2, 50, B + 5, 25, 65);
  g.box(B - 1, 26, 49, B + 2, 28, 66, mats.graniteDark);

  // 17-Step Solid Granite Interior Staircase along West interior wall (FLOOR1 -> FLOOR2 = 34)
  // Width = 12 voxels (1.20m), rise = 2 voxels (0.20m), tread = 3 voxels (0.30m), solid masonry under-support
  const ST_X0 = A + 4; // 20
  const ST_X1 = A + 15; // 31
  // Clear unobstructed stairwell cutout through 2F lookout deck (`>= 2.60m` headroom along all steps)
  g.clearBox(ST_X0 - 1, FLOOR2 - 1, C + 6, ST_X1 + 1, FLOOR2 + 28, D - 6);
  for (let i = 0; i < 17; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 34
    const sz1 = 71 - i * 3; // 71, 68, ..., 23
    const sz0 = sz1 - 2; // 69, 66, ..., 21
    g.box(ST_X0, 2, sz0, ST_X1, sy, sz1, mats.graniteMid);
  }
  // Low dressed-stone stairwell balustrade along East edge on 2F lookout
  g.box(ST_X1 + 1, FLOOR2 + 1, 24, ST_X1 + 2, FLOOR2 + 8, 70, mats.graniteLight);

  // =========================================================================
  // 4. INTERIOR GUARDROOM FEATURES, GARRISON HEARTH FLUE & 2F LOOKOUT BRAZIER
  // =========================================================================
  // First-Age carved granite relic inscription tablet against North 1F wall (matched to clue port)
  g.box(46, 2, C + 4, 58, 20, C + 6, mats.graniteLight);
  g.box(48, 6, C + 6, 56, 16, C + 6, mats.graniteMoss);
  // Guardroom interior warm sconce sconces on North wall (night-time micro-glow)
  drawWallSconceZ(g, 42, 16, C + 4, 1, mats.iron);
  drawWallSconceZ(g, 62, 16, C + 4, 1, mats.iron);

  // Northeast Ruined Garrison Hearth & Continuous Unobstructed 3x3 Hollow Vertical Chimney Flue
  g.box(HEARTH_CX - 5, 2, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP, HEARTH_CZ + 5, mats.graniteDark);
  g.clearBox(HEARTH_CX - 2, 2, HEARTH_CZ - 1, HEARTH_CX + 2, 11, HEARTH_CZ + 6);
  g.box(HEARTH_CX - 1, 2, HEARTH_CZ - 1, HEARTH_CX + 1, 4, HEARTH_CZ + 1, PAL.emberGlow, 'emissive_lamp');
  g.clearBox(HEARTH_CX - 1, 5, HEARTH_CZ - 1, HEARTH_CX + 1, FLUE_TOP + 3, HEARTH_CZ + 1);

  // Southwest Exterior Dry-Carved Granite Rainwater Catch-Cistern (ZERO baked water voxels)
  g.box(CISTERN.x0, 2, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z1, mats.graniteMid);
  g.box(CISTERN.x0, CISTERN.rimY, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z1, mats.graniteMoss);
  g.clearBox(CISTERN.x0 + 2, CISTERN.floorY + 1, CISTERN.z0 + 2, CISTERN.x1 - 2, CISTERN.rimY + 2, CISTERN.z1 - 2);
  g.box(CISTERN.x0 + 2, CISTERN.floorY, CISTERN.z0 + 2, CISTERN.x1 - 2, CISTERN.floorY, CISTERN.z1 - 2, mats.graniteDark);

  // 2F Open-Air Battlement Lookout Stone Fire Brazier (night-time glow) & Watch Bench
  g.box(55, FLOOR2 + 1, 39, 61, FLOOR2 + 5, 45, mats.graniteDark);
  g.box(56, FLOOR2 + 5, 40, 60, FLOOR2 + 6, 44, mats.iron);
  g.box(57, FLOOR2 + 6, 41, 59, FLOOR2 + 7, 43, PAL.emberGlow, 'emissive_lamp');
  // 2F Stone Watch Bench near East parapet (matched to seat port)
  g.box(75, FLOOR2 + 1, 33, 81, FLOOR2 + 5, 44, mats.graniteLight);

  // =========================================================================
  // 5. 3D MOSS PATCHES, CRIMSON CREEPER VINES, LANCET WINDOWS & BANNER ARMS
  // =========================================================================
  // Grounded & wall-attached moss + crimson creeper cascades (100% attached to masonry!)
  g.box(A - 1, 10, 22, A, 46, 32, mats.mossDark);
  g.box(A - 1, 24, 24, A, 54, 29, mats.creeperRed);
  g.box(A - 1, 30, 25, A, 48, 27, mats.creeperBright);
  g.box(22, 12, D, 34, 48, D + 1, mats.mossBright);
  g.box(24, 18, D, 31, 42, D + 1, mats.creeperRed);
  g.box(68, 10, D, 78, 38, D + 1, mats.mossDark);
  g.box(70, 14, D, 75, 32, D + 1, mats.creeperBright);
  g.box(B, 14, 24, B + 1, 50, 36, mats.mossBright);
  g.box(B, 22, 26, B + 1, 44, 33, mats.creeperRed);

  // 4 Recessed Arrow-Slit Lancet Windows (strictly away from portals)
  for (const wx of [34, 66]) {
    g.clearBox(wx - 2, 13, C - 1, wx + 2, 25, C + 4);
    g.box(wx - 3, 12, C - 1, wx + 3, 12, C + 1, mats.graniteDark);
  }
  for (const wz of [34, 62]) {
    g.clearBox(A - 1, 13, wz - 2, A + 4, 25, wz + 2);
    g.box(A - 1, 12, wz - 3, A + 1, 12, wz + 3, mats.graniteDark);
  }

  // Solid projecting wrought-iron banner arms for 4 weathered heraldic banners
  // South barbican flank arms at gy = 46 (z = D..D + 3)
  for (const bx of [32, 72]) {
    g.box(bx - 3, 46, D, bx + 3, 46, D + 3, mats.iron);
  }
  // North & West upper battlement arms at gy = 50
  g.box(46, 50, C - 3, 52, 50, C, mats.iron);
  g.box(A - 3, 50, 44, A, 50, 50, mats.iron);

  // =========================================================================
  // 6. COMPLIANT GLASS PANES & BRACKET-SUPPORTED HERALDIC BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(34), toLocalY(19), toLocalZ(C + 1)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(66), toLocalY(19), toLocalZ(C + 1)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A + 1), toLocalY(19), toLocalZ(34)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A + 1), toLocalY(19), toLocalZ(62)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xc2d0d4, opacity: 0.34 }),
  ]);

  // 4 Weathered Heraldic Banners pinned strictly below solid iron banner arms (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(32), 3.95, toLocalZ(D + 2.5)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.bannerCrimson, amplitude: 0.09, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(72), 3.95, toLocalZ(D + 2.5)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.bannerLinen, amplitude: 0.09, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(49), 4.35, toLocalZ(C - 2.5)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.bannerCrimson, amplitude: 0.09, phase: 2.5 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 2.5), 4.35, toLocalZ(47)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.bannerLinen, amplitude: 0.09, phase: 3.7 }),
  ]);

  return { g, glassPanes, clothParts };
}

export function build(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildTurretRuinVoxels();
  const brazierGrid = buildHangingBrazierCageGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(brazierGrid, BRAZIER_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.88,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `turret_hanging_brazier_cage` child mesh with real buffers
  const brazierHandle = buildCraftAssetHandle(BRAZIER_NODE, brazierGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = BRAZIER_CENTER_WORLD;
  for (const buf of brazierHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const brazierGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: BRAZIER_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: brazierHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: BRAZIER_NODE,
      pivotLocal: BRAZIER_PIVOT_WORLD,
      bounds: brazierHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(brazierGroup);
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
