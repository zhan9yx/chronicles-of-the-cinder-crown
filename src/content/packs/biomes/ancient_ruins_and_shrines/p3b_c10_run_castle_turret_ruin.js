/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_castle_turret_ruin.js
 * Session 2 Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Upgrade:
 * `c10_run_castle_turret_ruin` - 古堡断壁角塔遗迹
 * (Creeper-Clad Bastion Turret Base).
 *
 * Preserves 100% of original silhouette, 2-story layout, exports, kineticParts,
 * interactionSockets, atomicSpec, glassPanes, clothParts, and unobstructed portal/stairwell
 * clearances while upgrading voxel resolution to 0.0625m (1/16m) with ArchitecturalRelief
 * pilasters, voussoir arches, quoins, corbelled machicolations, recessed lancet sills,
 * stepped chimney cap, and multi-layered paint() surface craft.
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

export const entryId = 'c10_run_castle_turret_ruin';

const VS = 0.0625; // 62.5mm (1/16m) weathered granite ashlar, moss & battlement stonework
const S = 1.6; // Scale factor from 0.10m -> 0.0625m
const sc = (v) => Math.round(v * S);

const GRID_W = sc(104); // 166 (10.375m width)
const GRID_H = sc(104); // 166 (10.375m height)
const GRID_D = sc(96); // 154 (9.625m depth)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = sc(34); // 54 -> 3.375m 2F open-air ruined battlement lookout
const PLATE = sc(62); // 99 -> 6.1875m parapet merlon collar

// Main granite bastion footprint
const A = sc(16); // 26 West wall
const B = sc(88); // 141 East wall
const C = sc(14); // 22 North rear wall
const D = sc(80); // 128 South barbican front wall
const MID_X = Math.floor((A + B) / 2); // 83
const MID_Z = Math.floor((C + D) / 2); // 75

// Main South barbican portcullis archway (`1.8125m` wide x `2.625m` tall)
const DOOR_W = sc(18); // 29
const DOOR_H = sc(26); // 42

// Southwest dry-carved granite rainwater catch-cistern (zero baked water voxels)
const CISTERN = Object.freeze({
  x0: sc(6),
  x1: sc(14),
  z0: sc(54),
  z1: sc(70),
  floorY: sc(3),
  rimY: sc(7),
});

// Northeast ruined garrison hearth & continuous hollow vertical flue
const HEARTH_CX = sc(79); // 126
const HEARTH_CZ = sc(22); // 35
const FLUE_TOP = sc(84); // 134

// Real separable named movable child submesh: rusted wrought-iron hanging brazier cage
const BRAZIER_NODE = 'turret_hanging_brazier_cage';
const BRAZIER_VX = MID_X; // 83
const BRAZIER_VY = sc(38); // 61 (3.8125m), suspended high above 2.625m portal
const BRAZIER_VZ = D + sc(4); // 134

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
  toLocalY(BRAZIER_VY + sc(5)),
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
    minX: toLocalX(CISTERN.x0 + 3),
    maxX: toLocalX(CISTERN.x1 - 3),
    minY: toLocalY(CISTERN.floorY),
    maxY: toLocalY(CISTERN.rimY),
    minZ: toLocalZ(CISTERN.z0 + 3),
    maxZ: toLocalZ(CISTERN.z1 - 3),
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'ruined_garrison_hearth',
      roomId: 'bastion_guardroom',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(sc(4)), toLocalZ(HEARTH_CZ)]),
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
  storyHeightsMeters: Object.freeze([toLocalY(FLOOR2), toLocalY(PLATE - FLOOR2)]),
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
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '南向瓮城闸门拱洞与东墙残缺豁口',
        '东北驻军残壁火塘与贯通竖向烟道',
        '实心花岗岩室内直跑石阶通往二层垛口',
        '第一纪元铭文石碑与夜间壁龛微光灯盏',
      ]),
    }),
    Object.freeze({
      id: 'bastion_battlement_lookout',
      name: '二层断壁残垛瞭望台',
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
  lore: '历尽沧桑的第一纪元花岗岩古堡角塔遗迹，苔藓与绯红爬山虎沿残破扶壁攀缘而上；底层瓮城拱门与东墙豁口敞开可通，室内实心石阶直抵二层残缺雉堞瞭望台，夜色中石火盆、壁龛灯盏与悬吊铁笼火盆透出微弱余晖。',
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
      approachLocal: makePose(MID_X, GRADE, D + sc(9), Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + sc(1), Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - sc(8), Math.PI),
    }),
    Object.freeze({
      id: 'sock_turret_lookout_brazier',
      kind: 'hearth_light',
      label: '二层残垛夜间瞭望火盆',
      approachLocal: makePose(sc(58), FLOOR2, sc(50), Math.PI),
      contactLocal: makePose(sc(58), FLOOR2 + sc(5), sc(42), Math.PI),
      exitLocal: makePose(sc(58), FLOOR2, sc(52), 0),
    }),
    Object.freeze({
      id: 'sock_turret_rainwater_cistern',
      kind: 'water_trough',
      label: '西南角干砌雨水石槽',
      approachLocal: makePose(sc(10), GRADE, sc(74), Math.PI),
      contactLocal: makePose(sc(10), GRADE + sc(5), sc(64), Math.PI),
      exitLocal: makePose(sc(10), GRADE, sc(76), 0),
    }),
    Object.freeze({
      id: 'sock_turret_relic_tablet',
      kind: 'relic_clue',
      label: '第一纪元残堡驻军铭文碑',
      approachLocal: makePose(sc(52), GRADE, sc(26), Math.PI),
      contactLocal: makePose(sc(52), GRADE + sc(10), sc(19), Math.PI),
      exitLocal: makePose(sc(52), GRADE, sc(28), 0),
    }),
    Object.freeze({
      id: 'sock_turret_watch_bench',
      kind: 'stone_seat',
      label: '二层岗哨残石长凳',
      approachLocal: makePose(sc(72), FLOOR2, sc(38), Math.PI * 0.5),
      contactLocal: makePose(sc(78), FLOOR2 + sc(4), sc(38), Math.PI * 0.5),
      exitLocal: makePose(sc(70), FLOOR2, sc(38), -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_hanging_brazier_control',
      kind: 'mechanism_control',
      label: '瓮城悬吊铁笼火盆拉链',
      part: BRAZIER_NODE,
      approachLocal: makePose(MID_X + sc(10), GRADE, D + sc(7), Math.PI),
      contactLocal: makePose(BRAZIER_VX, BRAZIER_VY, BRAZIER_VZ, Math.PI),
      exitLocal: makePose(MID_X + sc(10), GRADE, D + sc(9), 0),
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
      at: Object.freeze([toLocalX(sc(58)), toLocalY(FLOOR2 + sc(6)), toLocalZ(sc(42))]),
    }),
    Object.freeze({
      id: 'ruin_rainwater_cistern',
      kind: 'water',
      socket: 'sock_turret_rainwater_cistern',
      at: Object.freeze([toLocalX(sc(10)), toLocalY(CISTERN.rimY), toLocalZ(sc(62))]),
    }),
    Object.freeze({
      id: 'bastion_relic_inscription',
      kind: 'clue',
      socket: 'sock_turret_relic_tablet',
      at: Object.freeze([toLocalX(sc(52)), 1.2, toLocalZ(sc(18))]),
    }),
    Object.freeze({
      id: 'turret_watch_bench',
      kind: 'seat',
      socket: 'sock_turret_watch_bench',
      at: Object.freeze([toLocalX(sc(78)), toLocalY(FLOOR2 + sc(5)), toLocalZ(sc(38))]),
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
  graniteDamp: 0x45494d,
  graniteDark: 0x55585c,
  graniteMid: 0x717478,
  graniteLight: 0x8d9092,
  graniteTrim: 0x9e9a8f,
  graniteMoss: 0x62705d,
  mossDark: 0x385236,
  mossBright: 0x4f6e44,
  creeperRed: 0x614436,
  creeperBright: 0x765240,
  rustedIron: 0x3c3431,
  weatheredOak: 0x5b4634,
  bannerCrimson: 0x7a3430,
  bannerLinen: 0xc2b294,
  emberGlow: 0xff8a30,
  sconceGlow: 0xffc66e,
});

function buildHangingBrazierCageGrid() {
  // Real separable movable child submesh: rusted wrought-iron hanging brazier cage at 0.0625m
  const bg = new VoxelCraftGrid(13, 19, 13, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.rustedIron);

  // Suspension chain link at top (y = 13..18)
  bg.box(5, 13, 5, 7, 18, 7, ironMat);
  // Moulded cage top collar & bottom fire pan
  bg.box(1, 11, 1, 11, 13, 11, ironMat);
  bg.clearBox(3, 11, 3, 9, 13, 9);
  bg.box(3, 1, 3, 9, 3, 9, ironMat);
  bg.box(2, 3, 2, 10, 4, 10, ironMat);
  // Four corner iron cage ribs + mid-band
  bg.box(2, 4, 2, 3, 11, 3, ironMat);
  bg.box(9, 4, 2, 10, 11, 3, ironMat);
  bg.box(2, 4, 9, 3, 11, 10, ironMat);
  bg.box(9, 4, 9, 10, 11, 10, ironMat);
  bg.box(2, 7, 2, 10, 7, 3, ironMat);
  bg.box(2, 7, 9, 10, 7, 10, ironMat);
  // Glowing charcoal embers inside cage
  bg.box(4, 4, 4, 8, 9, 8, PAL.emberGlow, 'emissive_lamp');
  return bg;
}

function drawWallSconceZ(g, cx, cy, wallZ, outDir, ironMat) {
  g.box(cx - 1, cy, wallZ, cx + 1, cy + 3, wallZ, ironMat);
  g.box(cx, cy + 1, Math.min(wallZ, wallZ + outDir * 3), cx, cy + 2, Math.max(wallZ, wallZ + outDir * 3), ironMat);
  const lz = wallZ + outDir * 3;
  g.box(cx - 1, cy + 3, lz - 1, cx + 1, cy + 5, lz + 1, PAL.sconceGlow, 'emissive_lamp');
  g.box(cx - 1, cy + 6, lz - 1, cx + 1, cy + 6, lz + 1, ironMat);
}

function buildTurretRuinVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    graniteDamp: paint('ashlar', PAL.graniteDamp),
    graniteDark: paint('ashlar', PAL.graniteDark),
    graniteMid: paint('ashlar', PAL.graniteMid),
    graniteLight: paint('ashlar', PAL.graniteLight),
    graniteTrim: paint('ashlar', PAL.graniteTrim),
    graniteMoss: paint('ashlar', PAL.graniteMoss),
    mossDark: paint('fur', PAL.mossDark),
    mossBright: paint('fur', PAL.mossBright),
    creeperRed: paint('fur', PAL.creeperRed),
    creeperBright: paint('plaster', PAL.creeperBright),
    iron: paint('metal', PAL.rustedIron),
    oak: paint('timber', PAL.weatheredOak),
  };

  // =========================================================================
  // 1. GROUNDED GRANITE APRON, BATTERED BASTION PLINTH & TWO-STORY WALLS
  // =========================================================================
  // Continuous ground flagstone slab (gy = 0..2 -> bufMinY === 0)
  g.box(A - 6, GRADE, C - 6, B + 6, 2, D + 9, mats.graniteDamp);
  g.box(CISTERN.x0 - 2, GRADE, CISTERN.z0 - 2, A, 2, CISTERN.z1 + 2, mats.graniteDamp);

  // Battered lower stone plinth skirt with damp base shading (gy = 2..14)
  g.box(A - 3, 2, C - 3, B + 3, 8, D + 3, mats.graniteDamp);
  g.box(A - 2, 9, C - 2, B + 2, 14, D + 2, mats.graniteDark);
  g.box(A - 2, 14, C - 2, B + 2, 15, D + 2, mats.graniteTrim);

  // Main thick weathered granite bastion shell (gy = 2..PLATE, 6-voxel thick walls)
  g.box(A, 2, C, B, FLOOR2 - 1, D, mats.graniteMid);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.graniteLight);
  // Hollow 1F guardroom & open-air 2F battlement lookout
  g.clearBox(A + 6, 3, C + 6, B - 6, FLOOR2 - 1, D - 6);
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE + 6, D - 6);
  // Solid 2F dressed-stone lookout deck at gy = FLOOR2 - 2..FLOOR2
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, mats.graniteMid);

  // Exterior moulded belt stringcourse at FLOOR2 (y = 52..55)
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, mats.graniteTrim);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, mats.graniteTrim);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, mats.graniteTrim);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, mats.graniteTrim);

  // Alternating corner quoins (隅石) along all 4 bastion corners
  for (let qy = 16; qy < PLATE - 4; qy += 6) {
    const qCol = qy % 12 === 4 ? mats.graniteTrim : mats.graniteDark;
    const len = qy % 12 === 4 ? 7 : 4;
    g.box(A - 1, qy, C - 1, A + len, qy + 4, C + 2, qCol);
    g.box(B - len, qy, C - 1, B + 1, qy + 4, C + 2, qCol);
    g.box(A - 1, qy, D - 2, A + len, qy + 4, D + 1, qCol);
    g.box(B - len, qy, D - 2, B + 1, qy + 4, D + 1, qCol);
  }

  // Four-sided stepped stone corner & mid-wall buttresses
  for (const bx of [A, MID_X, B]) {
    g.box(bx - 5, 2, C - 6, bx + 5, 38, C - 1, mats.graniteDark);
    g.box(bx - 4, 39, C - 5, bx + 4, 40, C - 1, mats.graniteTrim);
    g.box(bx - 3, 41, C - 4, bx + 3, 83, C - 1, mats.graniteMid);
  }
  for (const bz of [C, MID_Z, D]) {
    g.box(A - 6, 2, bz - 5, A - 1, 38, bz + 5, mats.graniteDark);
    g.box(A - 5, 39, bz - 4, A - 1, 40, bz + 4, mats.graniteTrim);
    g.box(A - 4, 41, bz - 3, A - 1, 83, bz + 3, mats.graniteMid);
    g.box(B + 1, 2, bz - 5, B + 6, 38, bz + 5, mats.graniteDark);
    g.box(B + 1, 39, bz - 4, B + 5, 40, bz + 4, mats.graniteTrim);
    g.box(B + 1, 41, bz - 3, B + 4, 83, bz + 3, mats.graniteMid);
  }

  // ArchitecturalRelief engaged stepped piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 22, B - 22]) {
    steppedPier(rearStamp, { center: px, base: 3, spring: PLATE - 10, half: 3, stone: mats.graniteMid, trim: mats.graniteTrim });
  }
  for (const pz of [C + 22, D - 22]) {
    steppedPier(leftStamp, { center: pz, base: 3, spring: PLATE - 10, half: 3, stone: mats.graniteMid, trim: mats.graniteTrim });
  }
  steppedPier(rightStamp, { center: C + 22, base: 3, spring: PLATE - 10, half: 3, stone: mats.graniteMid, trim: mats.graniteTrim });

  // Corbelled machicolation parapet collar (gy = 86..92) & crenelated merlons (gy = 100..105)
  for (let mx = A - 2; mx <= B + 1; mx += 9) {
    g.box(mx, 86, D + 1, mx + 3, 91, D + 3, mats.graniteDark);
    g.box(mx, 92, D + 1, mx + 4, 93, D + 4, mats.graniteTrim);
    g.box(mx, 86, C - 3, mx + 3, 91, C - 1, mats.graniteDark);
    g.box(mx, 92, C - 4, mx + 4, 93, C - 1, mats.graniteTrim);
    g.box(mx, PLATE + 1, D - 3, mx + 5, PLATE + 6, D + 2, mats.graniteLight);
    g.box(mx, PLATE + 6, D - 3, mx + 5, PLATE + 7, D + 2, mats.graniteTrim);
    g.box(mx, PLATE + 1, C - 2, mx + 5, PLATE + 6, C + 3, mats.graniteLight);
    g.box(mx, PLATE + 6, C - 2, mx + 5, PLATE + 7, C + 3, mats.graniteTrim);
  }
  for (let mz = C - 2; mz <= D + 1; mz += 9) {
    g.box(A - 3, 86, mz, A - 1, 91, mz + 3, mats.graniteDark);
    g.box(A - 4, 92, mz, A - 1, 93, mz + 4, mats.graniteTrim);
    g.box(B + 1, 86, mz, B + 3, 91, mz + 3, mats.graniteDark);
    g.box(B + 1, 92, mz, B + 4, 93, mz + 4, mats.graniteTrim);
    g.box(A - 2, PLATE + 1, mz, A + 3, PLATE + 6, mz + 5, mats.graniteLight);
    g.box(B - 3, PLATE + 1, mz, B + 2, PLATE + 6, mz + 5, mats.graniteLight);
  }

  // =========================================================================
  // 2. INTACT NW WATCH TURRET CROWN & DRAMATIC SE COLLAPSED PARAPET RUIN
  // =========================================================================
  // Intact Northwest Watch Turret Crown (x = 22..58, z = 19..51, rising to gy = 132)
  g.box(22, PLATE, 19, 58, 131, 51, mats.graniteMid);
  g.box(21, 127, 18, 59, 129, 52, mats.graniteTrim);
  g.clearBox(28, PLATE, 25, 52, 134, 45);
  // NW Turret top battlements & warm night-time beacon lantern
  for (const tx of [22, 34, 48]) {
    g.box(tx, 132, 19, tx + 6, 137, 24, mats.graniteLight);
    g.box(tx, 137, 19, tx + 6, 138, 24, mats.graniteTrim);
    g.box(tx, 132, 46, tx + 6, 137, 51, mats.graniteLight);
    g.box(tx, 137, 46, tx + 6, 138, 51, mats.graniteTrim);
  }
  g.box(37, 129, 21, 43, 133, 26, mats.iron);
  g.box(38, 134, 22, 42, 138, 25, PAL.sconceGlow, 'emissive_lamp');

  // Dramatic Southeast Ruined Parapet Breach (carving jagged ruined profile into SE corner)
  g.clearBox(109, 77, 99, B + 8, PLATE + 12, D + 8);
  g.clearBox(118, 67, 109, B + 8, 79, D + 8);
  // Grounded fallen granite rubble blocks outside SE corner (anchored solidly to gy = 0)
  g.box(B + 3, GRADE, 109, B + 14, 8, 122, mats.graniteDamp);
  g.box(B + 6, 9, 112, B + 12, 13, 118, mats.graniteMoss);
  g.box(115, GRADE, D + 5, 131, 6, D + 14, mats.graniteMid);
  g.box(120, 7, D + 6, 128, 11, D + 12, mats.mossDark);

  // =========================================================================
  // 3. SOUTH BARBICAN PORTCULLIS ARCHWAY, EAST BREACH & CONTINUOUS STAIRCASE
  // =========================================================================
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 69
  const doorX1 = doorX0 + DOOR_W - 1; // 97
  g.box(doorX0 - 10, 2, D, doorX0 - 1, 90, D + 8, mats.graniteDark);
  g.box(doorX1 + 1, 2, D, doorX1 + 10, 90, D + 8, mats.graniteDark);
  g.box(doorX0 - 10, 51, D, doorX1 + 10, 74, D + 8, mats.graniteMid);
  // Moulded barbican piers & voussoir arch ring
  steppedPier(frontStamp, { center: doorX0 - 6, base: 3, spring: 84, half: 3, stone: mats.graniteDark, trim: mats.graniteTrim });
  steppedPier(frontStamp, { center: doorX1 + 6, base: 3, spring: 84, half: 3, stone: mats.graniteDark, trim: mats.graniteTrim });
  const barbicanStamp = wallFrame(g, 'front', D + 8);
  archRing(barbicanStamp, {
    center: MID_X,
    spring: 30,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: mats.graniteTrim,
    joint: mats.graniteDark,
    key: mats.graniteLight,
  });

  // Clear unobstructed South portcullis archway (`1.8125m` wide x `2.625m` tall, zero glass)
  g.clearBox(doorX0, 3, D - 8, doorX1, 2 + DOOR_H, D + 12);
  // Rusted iron portcullis teeth raised high at gy = 45..50 (strictly above 2.625m passage)
  g.box(doorX0, 48, D + 2, doorX1, 50, D + 3, mats.iron);
  for (let tx = doorX0 + 3; tx <= doorX1 - 3; tx += 6) {
    g.box(tx, 45, D + 2, tx + 1, 48, D + 3, mats.iron);
  }
  // Solid iron gallows arm projecting from South barbican brow at gy = 69..71 for hanging brazier
  g.box(BRAZIER_VX - 2, 69, D + 6, BRAZIER_VX + 2, 71, BRAZIER_VZ + 3, mats.iron);
  // Flanking barbican wall-niche sconce lanterns (night-time micro-glow)
  drawWallSconceZ(g, doorX0 - 5, 26, D + 8, 1, mats.iron);
  drawWallSconceZ(g, doorX1 + 5, 26, D + 8, 1, mats.iron);

  // Secondary East Curtain-Wall Breach (`1.625m` wide x `2.4375m` tall, zero glass) + arch crown
  archRing(rightStamp, {
    center: sc(58),
    spring: 29,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: mats.graniteTrim,
    joint: mats.graniteDark,
    key: mats.graniteLight,
  });
  g.clearBox(B - 8, 3, sc(50), B + 8, 41, sc(65));
  g.box(B - 2, 42, sc(49), B + 3, 45, sc(66), mats.graniteDark);

  // 27-Step Solid Granite Interior Staircase along West interior wall (FLOOR1 -> FLOOR2 = 54)
  // Width = 20 voxels (1.25m), rise = 2 voxels (0.125m), tread = 3 voxels (0.1875m), solid masonry under-support
  const ST_X0 = A + 6; // 32
  const ST_X1 = A + 25; // 51
  g.clearBox(ST_X0 - 1, FLOOR2 - 2, C + 9, ST_X1 + 1, FLOOR2 + 44, D - 9);
  for (let i = 0; i < 27; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 54
    const sz1 = 114 - i * 3; // 114, 111, ..., 36
    const sz0 = sz1 - 2; // 112, 109, ..., 34
    g.box(ST_X0, 3, sz0, ST_X1, sy - 1, sz1, mats.graniteDark);
    g.box(ST_X0, sy, sz0, ST_X1, sy, sz1, i % 2 === 0 ? mats.graniteMid : mats.graniteLight);
  }
  // Low dressed-stone stairwell balustrade along East edge on 2F lookout
  g.box(ST_X1 + 1, FLOOR2 + 1, 38, ST_X1 + 3, FLOOR2 + 12, 112, mats.graniteLight);
  g.box(ST_X1 + 1, FLOOR2 + 12, 38, ST_X1 + 3, FLOOR2 + 13, 112, mats.graniteTrim);

  // =========================================================================
  // 4. INTERIOR GUARDROOM FEATURES, GARRISON HEARTH FLUE & 2F LOOKOUT BRAZIER
  // =========================================================================
  // First-Age carved granite relic inscription tablet against North 1F wall
  g.box(74, 3, C + 6, 93, 32, C + 10, mats.graniteLight);
  g.box(73, 31, C + 6, 94, 33, C + 11, mats.graniteTrim);
  g.box(77, 10, C + 10, 90, 26, C + 10, mats.graniteMoss);
  drawWallSconceZ(g, 67, 26, C + 6, 1, mats.iron);
  drawWallSconceZ(g, 99, 26, C + 6, 1, mats.iron);

  // Northeast Ruined Garrison Hearth & Continuous Unobstructed 5x5 Hollow Vertical Chimney Flue
  g.box(HEARTH_CX - 8, 3, HEARTH_CZ - 8, HEARTH_CX + 8, FLUE_TOP, HEARTH_CZ + 8, mats.graniteDark);
  // Stepped corbelled chimney cap (烟囱叠涩帽)
  g.box(HEARTH_CX - 9, FLUE_TOP - 4, HEARTH_CZ - 9, HEARTH_CX + 9, FLUE_TOP - 2, HEARTH_CZ + 9, mats.graniteMid);
  g.box(HEARTH_CX - 10, FLUE_TOP - 1, HEARTH_CZ - 10, HEARTH_CX + 10, FLUE_TOP + 1, HEARTH_CZ + 10, mats.graniteTrim);
  g.clearBox(HEARTH_CX - 3, 3, HEARTH_CZ - 2, HEARTH_CX + 3, 18, HEARTH_CZ + 10);
  g.box(HEARTH_CX - 2, 3, HEARTH_CZ - 2, HEARTH_CX + 2, 6, HEARTH_CZ + 2, PAL.emberGlow, 'emissive_lamp');
  g.clearBox(HEARTH_CX - 2, 7, HEARTH_CZ - 2, HEARTH_CX + 2, FLUE_TOP + 4, HEARTH_CZ + 2);

  // Southwest Exterior Dry-Carved Granite Rainwater Catch-Cistern (ZERO baked water voxels)
  g.box(CISTERN.x0, 3, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z1, mats.graniteMid);
  g.box(CISTERN.x0, CISTERN.rimY, CISTERN.z0, CISTERN.x1, CISTERN.rimY + 1, CISTERN.z1, mats.graniteMoss);
  g.clearBox(CISTERN.x0 + 3, CISTERN.floorY + 1, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.rimY + 3, CISTERN.z1 - 3);
  g.box(CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.floorY, CISTERN.z1 - 3, mats.graniteDamp);

  // 2F Open-Air Battlement Lookout Stone Fire Brazier (night-time glow) & Watch Bench
  g.box(88, FLOOR2 + 1, 62, 98, FLOOR2 + 8, 72, mats.graniteDark);
  g.box(89, FLOOR2 + 8, 63, 97, FLOOR2 + 10, 71, mats.iron);
  g.box(91, FLOOR2 + 10, 65, 95, FLOOR2 + 12, 69, PAL.emberGlow, 'emissive_lamp');
  // 2F Stone Watch Bench near East parapet
  g.box(120, FLOOR2 + 1, 53, 130, FLOOR2 + 8, 70, mats.graniteLight);
  g.box(120, FLOOR2 + 8, 53, 130, FLOOR2 + 9, 70, mats.graniteTrim);

  // 2F Lookout Roof Deck Subtle Flagstone Relief, Moss Tufts & Fallen Masonry Rubble
  // Breaks up the plain flat grey checkerboard deck while keeping the brazier/bench/stairs clear.
  for (let rx = A + 6; rx <= B - 6; rx += 12) {
    for (let rz = C + 6; rz <= D - 6; rz += 12) {
      // Skip stairwell cutout, brazier footprint, and bench footprint
      if (rx < ST_X1 + 8 && rz > 30 && rz < 118) continue;
      if (rx > 80 && rx < 104 && rz > 56 && rz < 78) continue;
      if (rx > 114 && rz > 48 && rz < 76) continue;
      const hash = ((rx * 13 + rz * 7) % 11);
      if (hash < 4) {
        g.box(rx, FLOOR2, rz, Math.min(B - 7, rx + 9), FLOOR2, Math.min(D - 7, rz + 9), mats.graniteDark);
      } else if (hash === 5 || hash === 8) {
        g.box(rx + 1, FLOOR2 + 1, rz + 1, Math.min(B - 7, rx + 6), FLOOR2 + 1, Math.min(D - 7, rz + 5), mats.graniteLight);
      } else if (hash === 9) {
        g.box(rx + 2, FLOOR2, rz + 2, Math.min(B - 7, rx + 7), FLOOR2, Math.min(D - 7, rz + 6), mats.graniteMoss);
      }
    }
  }
  // Small moss cushions tucked in 2F parapet corners
  g.box(B - 14, FLOOR2 + 1, C + 6, B - 6, FLOOR2 + 1, C + 12, mats.mossDark);
  g.box(B - 10, FLOOR2 + 1, C + 7, B - 7, FLOOR2 + 2, C + 10, mats.mossBright);
  g.box(A + 28, FLOOR2 + 1, D - 11, A + 38, FLOOR2 + 1, D - 6, mats.mossDark);
  // Fallen rubble chunks scattered inside SE collapsed parapet corner (anchored flush on FLOOR2)
  g.box(112, FLOOR2 + 1, 98, 121, FLOOR2 + 4, 107, mats.graniteDark);
  g.box(115, FLOOR2 + 5, 101, 119, FLOOR2 + 6, 105, mats.graniteMoss);
  g.box(104, FLOOR2 + 1, 108, 111, FLOOR2 + 3, 114, mats.graniteMid);
  g.box(123, FLOOR2 + 1, 90, 129, FLOOR2 + 3, 96, mats.graniteLight);
  g.box(124, FLOOR2 + 4, 92, 127, FLOOR2 + 4, 95, mats.mossDark);

  // =========================================================================
  // 5. ORGANIC WEATHERED MOSS, SUBTLE RUSSET LICHEN, LANCET WINDOWS & BANNER ARMS
  // =========================================================================
  // Helper stamps organic vertical creeping moss/lichen tendrils instead of rigid stripes
  const stampOrganicPatch = (fixedAxis, fixedPos, outDir, uCenter, uHalf, yBot, yTop, seed) => {
    for (let u = uCenter - uHalf; u <= uCenter + uHalf; u += 1) {
      const nu = Math.abs(u - uCenter) / Math.max(1, uHalf);
      const waveTop = Math.round(5 * Math.sin(u * 0.45 + seed) + 3 * Math.cos(u * 0.9 - seed * 0.7));
      const waveBot = Math.round(4 * Math.cos(u * 0.38 + seed * 1.3));
      const py0 = Math.round(yBot + nu * 14 + waveBot);
      const py1 = Math.round(yTop - nu * 12 + waveTop);
      if (py1 <= py0) continue;
      for (let y = py0; y <= py1; y += 2) {
        const h = ((u * 31 + y * 17 + seed * 13) & 15);
        if (h > 10 && nu > 0.35) continue;
        const mat = h < 2
          ? mats.creeperRed
          : h === 2 && nu < 0.45
            ? mats.creeperBright
            : h < 7
              ? mats.mossDark
              : h < 11
                ? mats.graniteMoss
                : mats.mossBright;
        const depth = (h < 5 && nu < 0.55) ? 2 : 1;
        if (fixedAxis === 'x') {
          const x0 = outDir > 0 ? fixedPos : fixedPos - depth;
          const x1 = outDir > 0 ? fixedPos + depth : fixedPos;
          g.box(x0, y, u, x1, Math.min(py1, y + 1), u, mat);
        } else {
          const z0 = outDir > 0 ? fixedPos : fixedPos - depth;
          const z1 = outDir > 0 ? fixedPos + depth : fixedPos;
          g.box(u, y, z0, u, Math.min(py1, y + 1), z1, mat);
        }
      }
    }
  };

  // West wall (-X) subtle moss & weathered lichen creeping up masonry
  stampOrganicPatch('x', A, -1, 43, 8, 16, 68, 1.1);
  // South front wall (+Z) flanking barbican: cohesive moss + sparse muted rust accents
  stampOrganicPatch('z', D, 1, 45, 9, 14, 70, 2.7);
  stampOrganicPatch('z', D, 1, 117, 8, 14, 58, 4.3);
  // East wall (+X) organic moss around buttress and rear corner
  stampOrganicPatch('x', B, 1, 48, 10, 18, 72, 5.9);
  // North rear wall (-Z) subtle damp moss along lower/mid ashlar
  stampOrganicPatch('z', C, -1, 78, 9, 12, 54, 7.2);

  // 4 Deep-Recessed Arrow-Slit Lancet Windows with Moulded Sills, Lintels & Iron Mullions
  for (const wx of [sc(34), sc(66)]) {
    g.clearBox(wx - 3, 21, C - 2, wx + 3, 40, C + 6);
    g.box(wx - 5, 19, C - 3, wx + 5, 20, C + 2, mats.graniteTrim);
    g.box(wx - 5, 41, C - 3, wx + 5, 42, C + 2, mats.graniteTrim);
    g.box(wx, 21, C + 1, wx, 40, C + 1, mats.iron);
    g.box(wx - 3, 30, C + 1, wx + 3, 30, C + 1, mats.iron);
  }
  for (const wz of [sc(34), sc(62)]) {
    g.clearBox(A - 2, 21, wz - 3, A + 6, 40, wz + 3);
    g.box(A - 3, 19, wz - 5, A + 2, 20, wz + 5, mats.graniteTrim);
    g.box(A - 3, 41, wz - 5, A + 2, 42, wz + 5, mats.graniteTrim);
    g.box(A + 1, 21, wz, A + 1, 40, wz, mats.iron);
    g.box(A + 1, 30, wz - 3, A + 1, 30, wz + 3, mats.iron);
  }

  // Solid projecting wrought-iron banner arms for 4 weathered heraldic banners
  for (const bx of [sc(32), sc(72)]) {
    g.box(bx - 5, 74, D, bx + 5, 75, D + 5, mats.iron);
  }
  g.box(sc(46), 80, C - 5, sc(52), 81, C, mats.iron);
  g.box(A - 5, 80, sc(44), A, 81, sc(50), mats.iron);

  // =========================================================================
  // 6. COMPLIANT GLASS PANES & BRACKET-SUPPORTED HERALDIC BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(sc(34)), toLocalY(30.5), toLocalZ(C + 2)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(66)), toLocalY(30.5), toLocalZ(C + 2)]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A + 2), toLocalY(30.5), toLocalZ(sc(34))]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xc2d0d4, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A + 2), toLocalY(30.5), toLocalZ(sc(62))]), size: Object.freeze([0.45, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xc2d0d4, opacity: 0.34 }),
  ]);

  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(sc(32)), 3.95, toLocalZ(D + 4)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.bannerCrimson, amplitude: 0.09, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(72)), 3.95, toLocalZ(D + 4)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.bannerLinen, amplitude: 0.09, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(sc(49)), 4.35, toLocalZ(C - 4)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]), pin: 'top', tint: PAL.bannerCrimson, amplitude: 0.09, phase: 2.5 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 4), 4.35, toLocalZ(sc(47))]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.bannerLinen, amplitude: 0.09, phase: 3.7 }),
  ]);

  return { g, glassPanes, clothParts };
}

function _retagTurretMatte(g) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const r = (rgb >>> 16) & 255;
      const gr = (rgb >>> 8) & 255;
      const b = rgb & 255;
      if (gr > r + 6 && gr > b + 6) {
        key = 'moss_tuft';
      } else if (r > gr + 16 && r > b + 16 && r < 160) {
        key = 'bark_rough';
      } else if (r < 75 && gr < 68 && b < 68 && Math.abs(r - b) <= 18) {
        key = 'metal';
      } else {
        key = 'ashlar';
      }
    } else {
      key = oldKeys[oldId - 1] || 'ashlar';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['ashlar'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildTurretRuinVoxels();
  const brazierGrid = buildHangingBrazierCageGrid();
  _retagTurretMatte(g);
  _retagTurretMatte(brazierGrid);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,8.75,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.7,"hz":3.2,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c10_run_castle_turret_ruin_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_castle_turret_ruin_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
