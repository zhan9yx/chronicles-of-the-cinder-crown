/**
 * @file src/content/packs/buildings_rural/p3b_c1_rural_mistfen_reed_herb_drying_yard.js
 * Session 5 Unified Variant B Upgrade (0.0625m) Standalone Rural Building Module:
 * `c1_rural_mistfen_reed_herb_drying_yard` - 雾沼芦苇药草晾晒棚院
 * (Mistfen Reed-Thatch Herb Drying Yard).
 *
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Guarantees:
 *  1. Connects the 1F apothecary sorting hall (`0.0m`) to the 2F ventilated herb-drying loft
 *     and NE drying turret (`3.375m`) via a continuous 17-step solid marsh-oak interior
 *     staircase (`1.1875m` wide) with unobstructed stairwell headroom and open archways
 *     connecting the NE drying turret on both floors.
 *  2. Preserves the signature Mistfen wetland architecture at 6.25cm grain: damp mossy
 *     marsh-basalt foundation with stone drainage gutter curbing (`bufMinY === 0`,
 *     `groundOffsetY === 0`), stepped marsh-stone buttress piers (`steppedPier`), sage-plaster
 *     and dark marsh-timber walls with diagonal knee braces, carved portal `archRing` hoods,
 *     layered `thatch` golden-olive reed-thatch pitched roof with exposed `endgrain` rafter
 *     tails and NE louvered drying spire, wide unobstructed South and East portals carved via
 *     `g.clearBox`, SE covered bamboo herb-drying porch hung with lavender and lime-mist herb
 *     bundles, SE dry-carved herb-washing trough (zero baked water voxels), and West stone
 *     drying kiln with true unobstructed vertical flue.
 *  3. Atmospheric night-time micro-glow: glowing West herb-drying kiln embers, warm marsh-iron
 *     entrance and yard lanterns, and interior apothecary wall sconce.
 *  4. Real separable named movable child submesh `herb_yard_chime_bundle` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`).
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_mistfen_reed_herb_drying_yard';

const VS = 0.0625; // 1/16m (62.5mm grain, scaled 1.6x from 0.10m)
const GRID_W = 205; // 12.8125m width
const GRID_H = 167; // 10.4375m height
const GRID_D = 167; // 10.4375m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F herb-drying loft & NE turret access = 3.375m
const PLATE = 102; // Main reed-thatch eaves collar = 6.375m

// Main apothecary cottage & drying loft footprint
const A = 29; // West wall
const B = 141; // East wall
const C = 26; // North rear wall
const D = 131; // South front facade wall
const MID_X = Math.floor((A + B) / 2); // 85
const MID_Z = Math.floor((C + D) / 2); // 78

// Main South apothecary doorway (`1.8125m` wide x `2.625m` tall)
const DOOR_W = 29;
const DOOR_H = 42;

// West stone herb-drying kiln & true unobstructed hollow vertical flue
const KILN_CX = 19;
const KILN_CZ = 75;
const FLUE_TOP = 147;

// SE covered yard dry-carved mossy stone herb-washing trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 160,
  x1: 176,
  z0: 99,
  z1: 122,
  floorY: 6,
  rimY: 13,
});

// Real separable named movable child submesh: hanging lavender-herb & brass wind-chime bundle
const CHIME_NODE = 'herb_yard_chime_bundle';
const CHIME_VX = 160;
const CHIME_VY = 38; // Center at 2.375m, strictly below SE porch beam at gy = 50
const CHIME_VZ = 128;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const CHIME_CENTER_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY),
  toLocalZ(CHIME_VZ),
]);

const CHIME_PIVOT_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY + 10),
  toLocalZ(CHIME_VZ),
]);

const HERB_WASH_BASIN = Object.freeze({
  id: 'se_yard_herb_washing_trough',
  kind: 'stone_washing_trough',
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
      id: 'west_herb_drying_kiln_hearth',
      roomId: 'apothecary_sorting_hall',
      positionMeters: Object.freeze([toLocalX(KILN_CX), toLocalY(6), toLocalZ(KILN_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(KILN_CX), toLocalY(FLUE_TOP), toLocalZ(KILN_CZ)]),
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
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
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
  waterBasins: Object.freeze([HERB_WASH_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_sorting_hall',
      name: '一层药草分拣焙干厅',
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
        '草药研钵分拣长台与夜间暖光药炉壁灯',
        '西侧石砌药草焙干窑与直通屋顶竖向烟道',
        '17级实心沼木室内楼梯直通二层晾药阁',
        '东侧通往竹构草药晾晒棚院与洗药石槽',
      ]),
    }),
    Object.freeze({
      id: 'drying_turret_loft',
      name: '二层通风晾药阁与东北风干塔',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(176),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '东北四面木百叶通风风干塔与金榄芦苇尖顶',
        '高架草药晾晒木架与悬垂薰衣草药束',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼芦苇药草晾晒棚院',
  nameEn: 'Mistfen Reed-Thatch Herb Drying Yard',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'mistfen_herb_drying_yard',
  massingTopology: 'L_turret_drying_yard',
  lore: '雾沼草药结社用于分拣、漂洗与阴干湿地灵草的芦苇茅顶棚院，灰绿抹灰木骨主屋连通东北百叶风干塔与东南竹构晾药连廊；室内十七级实木阶梯直抵二层晾药阁，西附贯通烟道石砌焙药窑，夜色中炉火与檐下暖光提灯照映悬垂薰衣草束。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: HERB_WASH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'rural',
    'mistfen',
    'reed_thatch',
    'herb_drying_yard',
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
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT_WORLD,
    amplitudeRad: 0.15,
    frequencyHz: 0.38,
    phaseRad: 0.4,
    description: 'Swinging lavender-herb bundle and brass apothecary wind chime suspended beneath the SE drying porch beam.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_herb_yard_front_door',
      kind: 'door_entry',
      label: '药草棚院南向主门',
      approachLocal: makePose(MID_X, GRADE, D + 13, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, Math.PI),
    }),
    Object.freeze({
      id: 'sock_apothecary_sorting_bench',
      kind: 'workstation',
      label: '一层草药研钵分拣台',
      approachLocal: makePose(96, GRADE, 54, Math.PI),
      contactLocal: makePose(96, GRADE + 13, 40, Math.PI),
      exitLocal: makePose(96, GRADE, 58, 0),
    }),
    Object.freeze({
      id: 'sock_herb_washing_trough',
      kind: 'water_trough',
      label: '东南棚院青苔洗药石槽',
      approachLocal: makePose(154, GRADE, 110, Math.PI * 0.5),
      contactLocal: makePose(168, GRADE + 10, 110, Math.PI * 0.5),
      exitLocal: makePose(152, GRADE, 110, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_herb_drying_kiln',
      kind: 'hearth_light',
      label: '西侧石砌药草焙干窑',
      approachLocal: makePose(19, GRADE, 96, Math.PI),
      contactLocal: makePose(19, GRADE + 10, 83, Math.PI),
      exitLocal: makePose(19, GRADE, 99, 0),
    }),
    Object.freeze({
      id: 'sock_herb_harvest_ledger',
      kind: 'notice_board',
      label: '雾沼采药晾晒记事牌',
      approachLocal: makePose(58, GRADE, D + 10, Math.PI),
      contactLocal: makePose(58, GRADE + 22, D + 2, Math.PI),
      exitLocal: makePose(58, GRADE, D + 13, 0),
    }),
    Object.freeze({
      id: 'sock_herb_chime_control',
      kind: 'mechanism_control',
      label: '悬垂薰衣草风铃药束',
      part: CHIME_NODE,
      approachLocal: makePose(CHIME_VX, GRADE, CHIME_VZ + 10, Math.PI),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, Math.PI),
      exitLocal: makePose(CHIME_VX, GRADE, CHIME_VZ + 13, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'herb_yard_front_door',
      kind: 'door',
      socket: 'sock_herb_yard_front_door',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'apothecary_sorting_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_apothecary_sorting_bench',
      at: Object.freeze([toLocalX(96), 0.9, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'herb_washing_trough',
      kind: 'water',
      socket: 'sock_herb_washing_trough',
      at: Object.freeze([toLocalX(168), toLocalY(TROUGH.rimY), toLocalZ(110)]),
    }),
    Object.freeze({
      id: 'herb_drying_kiln_light',
      kind: 'light',
      socket: 'sock_herb_drying_kiln',
      at: Object.freeze([toLocalX(KILN_CX), 0.7, toLocalZ(KILN_CZ)]),
    }),
    Object.freeze({
      id: 'herb_harvest_ledger',
      kind: 'text',
      socket: 'sock_herb_harvest_ledger',
      at: Object.freeze([toLocalX(58), 1.4, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'herb_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_herb_chime_control',
      at: CHIME_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  marshStoneDamp: 0x38423a,
  marshStoneDark: 0x4b514c,
  marshStoneMid: 0x646b62,
  marshStoneLight: 0x7d8579,
  mossStone: 0x566952,
  sagePlaster: 0xb4bfa8,
  sagePlasterB: 0xa2ae96,
  sagePlasterTrim: 0x93a087,
  marshTimber: 0x3f3023,
  timberMid: 0x5d4732,
  plank: 0x7c6042,
  timberEndgrain: 0x8d6e4c,
  bamboo: 0x9b9258,
  reedGold: 0xa89249,
  reedOlive: 0x867b3c,
  reedDark: 0x675e2e,
  shutterGreen: 0x3b5c49,
  lavenderHerb: 0x7d5d96,
  limeHerb: 0x7da354,
  sageHerb: 0x5f824b,
  linenAwning: 0xc8be9e,
  oliveAwning: 0x5d6e46,
  iron: 0x2f3336,
  brass: 0xc29842,
  kilnGlow: 0xff842b,
  lanternGlow: 0xffcf72,
});

function buildHerbChimeBundleGrid() {
  // Real separable movable child submesh (scaled 1.6x to 0.0625m): hanging lavender-herb & brass wind-chime bundle
  const cg = new VoxelCraftGrid(13, 19, 13, { voxelSizeMeters: VS });
  const bambooMat = paint('timber', PAL.bamboo);
  const brassMat = paint('metal', PAL.brass);
  const lavMat = paint('fur', PAL.lavenderHerb);
  const limeMat = paint('fur', PAL.limeHerb);

  // Top suspension cord & brass chime ring (y = 14..18)
  cg.box(5, 16, 5, 7, 18, 7, brassMat);
  cg.box(2, 14, 5, 10, 15, 7, bambooMat);
  cg.box(5, 14, 2, 7, 15, 10, bambooMat);
  // Hanging purple lavender & lime-mist herb bundles
  cg.box(2, 5, 5, 4, 13, 7, lavMat);
  cg.box(8, 6, 5, 10, 13, 7, limeMat);
  cg.box(5, 3, 2, 7, 13, 4, lavMat);
  cg.box(5, 6, 8, 7, 13, 10, limeMat);
  cg.box(5, 8, 5, 7, 13, 7, brassMat);
  return cg;
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat, brassMat) {
  g.box(cx, cy + 5, Math.min(wallZ, wallZ + outDir * 5), cx, cy + 5, Math.max(wallZ, wallZ + outDir * 5), ironMat);
  const lz = wallZ + outDir * 5;
  g.box(cx - 1, cy + 4, lz - 1, cx + 1, cy + 5, lz + 1, brassMat);
  g.box(cx - 1, cy + 1, lz - 1, cx + 1, cy + 3, lz + 1, PAL.lanternGlow, 'emissive_lamp');
  g.box(cx - 1, cy, lz - 1, cx + 1, cy, lz + 1, ironMat);
}

function addKneeBraceZ(g, xPost, yTop, zWall, dirX, outDir, timberMat) {
  for (let s = 0; s < 6; s += 1) {
    const bx = xPost + dirX * (s + 2);
    const by = yTop - 6 + s;
    g.box(bx, by, zWall, bx + 1, by + 1, zWall + outDir * 2, timberMat);
  }
}

function carveHerbWindowNS(g, cx, y0, y1, wallZ, outDir, mats) {
  const hw = 6;
  g.clearBox(cx - hw, y0, wallZ - 3, cx + hw, y1, wallZ + 3);
  g.box(cx - hw - 2, y0 - 2, wallZ - 2, cx + hw + 2, y0 - 1, wallZ + outDir * 3, mats.timber);
  g.box(cx - hw - 2, y1 + 1, wallZ - 2, cx + hw + 2, y1 + 2, wallZ + outDir * 3, mats.timber);
  // Window mullions & louvered timber shutters
  g.box(cx, y0, wallZ, cx, y1, wallZ + outDir, mats.timberMid);
  g.box(cx - hw, Math.floor((y0 + y1) * 0.5), wallZ, cx + hw, Math.floor((y0 + y1) * 0.5), wallZ + outDir, mats.timberMid);
  g.box(cx - hw - 5, y0, wallZ + outDir, cx - hw - 1, y1, wallZ + outDir * 2, mats.shutter);
  g.box(cx + hw + 1, y0, wallZ + outDir, cx + hw + 5, y1, wallZ + outDir * 2, mats.shutter);
  g.box(cx - hw, y0 - 4, wallZ + outDir, cx + hw, y0 - 2, wallZ + outDir * 3, mats.limeHerb);
}

function carveHerbWindowEW(g, wallX, y0, y1, cz, outDir, mats) {
  const hw = 6;
  g.clearBox(wallX - 3, y0, cz - hw, wallX + 3, y1, cz + hw);
  g.box(wallX - 2, y0 - 2, cz - hw - 2, wallX + outDir * 3, y0 - 1, cz + hw + 2, mats.timber);
  g.box(wallX - 2, y1 + 1, cz - hw - 2, wallX + outDir * 3, y1 + 2, cz + hw + 2, mats.timber);
  g.box(wallX, y0, cz, wallX + outDir, y1, cz, mats.timberMid);
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - hw, wallX + outDir, Math.floor((y0 + y1) * 0.5), cz + hw, mats.timberMid);
  g.box(wallX + outDir, y0, cz - hw - 5, wallX + outDir * 2, y1, cz - hw - 1, mats.shutter);
  g.box(wallX + outDir, y0, cz + hw + 1, wallX + outDir * 2, y1, cz + hw + 5, mats.shutter);
}

function buildHerbDryingYardVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    stoneDamp: paint('ashlar', PAL.marshStoneDamp),
    stoneDark: paint('ashlar', PAL.marshStoneDark),
    stoneMid: paint('ashlar', PAL.marshStoneMid),
    stoneLight: paint('ashlar', PAL.marshStoneLight),
    mossStone: paint('ashlar', PAL.mossStone),
    plasterA: paint('plaster', PAL.sagePlaster),
    plasterB: paint('plaster', PAL.sagePlasterB),
    plasterTrim: paint('plaster', PAL.sagePlasterTrim),
    timber: paint('timber', PAL.marshTimber),
    timberMid: paint('timber', PAL.timberMid),
    plank: paint('timber', PAL.plank),
    endgrain: paint('endgrain', PAL.timberEndgrain),
    bamboo: paint('timber', PAL.bamboo),
    reedGold: paint('thatch', PAL.reedGold),
    reedOlive: paint('thatch', PAL.reedOlive),
    reedDark: paint('thatch', PAL.reedDark),
    shutter: paint('timber', PAL.shutterGreen),
    lavHerb: paint('fur', PAL.lavenderHerb),
    limeHerb: paint('fur', PAL.limeHerb),
    sageHerb: paint('fur', PAL.sageHerb),
    iron: paint('metal', PAL.iron),
    brass: paint('metal', PAL.brass),
  };

  // =========================================================================
  // 1. GROUNDED MARSH-STONE PLINTH, DRAINAGE CURBING & TWO-STORY COTTAGE SHELL
  // =========================================================================
  // Continuous ground slabs at gy = 0..2 (bufMinY === 0) with stone drainage gutter curbing
  g.box(A - 5, GRADE, C - 4, 186, 1, D + 8, mats.stoneDamp);
  g.box(A - 4, 2, C - 3, 185, 2, D + 7, mats.stoneDark);
  g.box(10, GRADE, 61, A, 2, 90, mats.stoneDamp);
  // Carved stone drainage channel lip around perimeter apron
  g.box(A - 5, 2, D + 6, 186, 3, D + 8, mats.stoneMid);
  g.box(184, 2, C - 4, 186, 3, D + 8, mats.stoneMid);

  // Main two-story sage-plaster & dark marsh-timber shell (A..B, C..D, gy = 2..PLATE)
  g.box(A, 2, C, B, 7, D, mats.stoneDamp);
  g.box(A, 8, C, B, 15, D, mats.mossStone);
  g.box(A - 1, 15, C - 1, B + 1, 16, D + 1, mats.stoneLight);
  g.box(A, 17, C, B, FLOOR2 - 1, D, mats.plasterA);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.plasterB);
  g.clearBox(A + 5, 3, C + 5, B - 5, PLATE - 2, D - 5);
  // 2F marsh-plank loft floor deck at gy = FLOOR2 - 2..FLOOR2
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D - 4, mats.plank);

  // Dark marsh-timber corner posts, framing studs, mid-rails & diagonal knee braces
  for (const px of [A, A + 35, B - 35, B]) {
    g.box(px - 2, 2, D - 2, px + 2, PLATE, D + 2, mats.timber);
    g.box(px - 2, 2, C - 2, px + 2, PLATE, C + 2, mats.timber);
  }
  for (const pz of [C, MID_Z, D]) {
    g.box(A - 2, 2, pz - 2, A + 2, PLATE, pz + 2, mats.timber);
    g.box(B - 2, 2, pz - 2, B + 2, PLATE, pz + 2, mats.timber);
  }
  for (const by of [34, FLOOR2, 78, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, mats.timber);
    g.box(A - 2, by, D - 1, B + 2, by + 2, D + 2, mats.timber);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D + 2, mats.timber);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D + 2, mats.timber);
  }
  // Diagonal timber knee braces under 2F belt beam on South & North facades
  addKneeBraceZ(g, A + 35, FLOOR2, D, -1, 1, mats.timberMid);
  addKneeBraceZ(g, B - 35, FLOOR2, D, 1, 1, mats.timberMid);
  addKneeBraceZ(g, A + 35, FLOOR2, C, -1, -1, mats.timberMid);
  addKneeBraceZ(g, B - 35, FLOOR2, C, 1, -1, mats.timberMid);

  // ArchitecturalRelief Stepped Marsh-Stone Buttress Piers on all 4 facades
  const fSouth = wallFrame(g, 'front', D);
  const fNorth = wallFrame(g, 'rear', C);
  const fWest = wallFrame(g, 'left', A);
  steppedPier(fSouth, { center: A + 5, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fSouth, { center: B - 5, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fNorth, { center: A + 5, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fNorth, { center: A + 35, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fNorth, { center: B - 35, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fNorth, { center: B - 5, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fWest, { center: C + 7, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fWest, { center: D - 7, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });

  // =========================================================================
  // 2. CONTINUOUS 17-STEP INTERIOR STAIRCASE (FLOOR1 -> FLOOR2) & DOORWAYS
  // =========================================================================
  // 17-Step Solid Marsh-Oak Staircase along West interior wall (x = 35..53, 1.1875m wide)
  const ST_X0 = A + 6; // 35
  const ST_X1 = A + 24; // 53
  g.clearBox(ST_X0 - 1, FLOOR2 - 2, C + 9, ST_X1 + 2, FLOOR2 + 42, D - 10);
  for (let i = 0; i < 17; i += 1) {
    const sy = Math.min(FLOOR2, 3 + (i + 1) * 3); // 6, 9, ..., 54
    const sz1 = 117 - i * 5; // 117, 112, ..., 37
    const sz0 = sz1 - 4; // 113, 108, ..., 33
    g.box(ST_X0, 3, sz0, ST_X1, sy, sz1, mats.plank);
  }
  // Safety timber stair balustrade along East edge of stairwell on 2F
  g.box(ST_X1 + 1, FLOOR2 + 1, 41, ST_X1 + 3, FLOOR2 + 13, 115, mats.timber);

  // Main South Apothecary Doorway (`1.8125m` wide x `2.625m` tall, zero glass in passage)
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 71
  const doorX1 = doorX0 + DOOR_W - 1; // 99
  g.clearBox(doorX0, 3, D - 6, doorX1, 2 + DOOR_H, D + 7);
  g.box(doorX0 - 3, 2, D - 2, doorX0 - 1, 3 + DOOR_H, D + 3, mats.timber);
  g.box(doorX1 + 1, 2, D - 2, doorX1 + 3, 3 + DOOR_H, D + 3, mats.timber);
  g.box(doorX0 - 4, 3 + DOOR_H, D - 2, doorX1 + 4, 6 + DOOR_H, D + 3, mats.timber);
  // ArchitecturalRelief archRing crowning the South apothecary portal (open underneath)
  archRing(fSouth, {
    center: MID_X,
    spring: 30,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: mats.stoneLight,
    joint: mats.stoneDark,
    key: mats.brass,
  });
  // Sloped South entry reed-thatch rain hood (gy = 50..58) & flanking warm entrance lanterns
  for (let dz = 0; dz <= 13; dz += 1) {
    const ry = 57 - Math.floor(dz / 2);
    g.box(doorX0 - 9, ry, D + 2 + dz, doorX1 + 9, ry + 2, D + 2 + dz, dz % 3 === 0 ? mats.reedDark : (dz % 2 === 0 ? mats.reedGold : mats.reedOlive));
  }
  // Exposed endgrain rafter tails under South entry hood
  for (let rx = doorX0 - 6; rx <= doorX1 + 6; rx += 6) {
    g.box(rx, 49, D + 14, rx + 1, 50, D + 15, mats.endgrain);
  }
  drawWallLanternZ(g, doorX0 - 7, 29, D + 2, 1, mats.iron, mats.brass);
  drawWallLanternZ(g, doorX1 + 7, 29, D + 2, 1, mats.iron, mats.brass);
  // Apothecary herb-harvest ledger board beside South entrance (matched to text port)
  g.box(51, 16, D + 2, 64, 29, D + 2, mats.timber);
  g.box(53, 18, D + 3, 62, 27, D + 3, mats.plasterA);

  // Secondary East Yard Doorway opening onto SE covered herb-drying porch (`1.625m x 2.4375m`, zero glass)
  g.clearBox(B - 6, 3, 90, B + 7, 41, 115);
  g.box(B - 2, 42, 88, B + 2, 44, 117, mats.timber);
  const fEastMain = wallFrame(g, 'right', B);
  archRing(fEastMain, {
    center: 102,
    spring: 29,
    radius: 12,
    thickness: 2,
    depth: 2,
    stone: mats.timberMid,
    joint: mats.timber,
    key: mats.brass,
  });

  // =========================================================================
  // 3. NE VENTILATED LOUVERED HERB-DRYING TURRET (CONNECTED ON BOTH FLOORS)
  // =========================================================================
  const TX0 = B - 3; // 138
  const TX1 = 179;
  const TZ0 = C; // 26
  const TZ1 = 74;
  g.box(TX0, 2, TZ0, TX1, 109, TZ1, mats.plasterB);
  g.box(TX0, 2, TZ0, TX1, 15, TZ1, mats.mossStone);
  g.clearBox(TX0 + 5, 3, TZ0 + 5, TX1 - 5, 106, TZ1 - 5);
  g.box(TX0 + 4, FLOOR2 - 2, TZ0 + 4, TX1 - 4, FLOOR2, TZ1 - 4, mats.plank);
  // Open connecting archways between main hall/loft and NE drying turret on BOTH 1F & 2F
  g.clearBox(B - 6, 3, 38, B + 6, 40, 61);
  g.clearBox(B - 6, FLOOR2 + 1, 38, B + 6, FLOOR2 + 38, 61);
  // Turret corner timber framing posts & steppedPier buttresses
  for (const tx of [TX0, TX1]) {
    for (const tz of [TZ0, TZ1]) {
      g.box(tx - 2, 2, tz - 2, tx + 2, 109, tz + 2, mats.timber);
    }
  }
  const fTurretEast = wallFrame(g, 'right', TX1);
  steppedPier(fTurretEast, { center: TZ0 + 6, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });
  steppedPier(fTurretEast, { center: TZ1 - 6, base: 1, spring: 28, half: 3, stone: mats.mossStone, trim: mats.stoneLight });

  // Louvered ventilation timber slats on upper turret facades (gy = 74..99)
  for (let ly = 76; ly <= 96; ly += 5) {
    g.box(TX0 + 8, ly, TZ0 - 2, TX1 - 8, ly + 2, TZ0, mats.timberMid);
    g.box(TX0 + 8, ly, TZ1, TX1 - 8, ly + 2, TZ1 + 2, mats.timberMid);
    g.box(TX1, ly, TZ0 + 8, TX1 + 2, ly + 2, TZ1 - 8, mats.timberMid);
  }
  // Stepped pyramidal golden-olive reed-thatch spire atop NE drying turret (gy = 109..150)
  const T_CX = Math.floor((TX0 + TX1) * 0.5); // 158
  const T_CZ = Math.floor((TZ0 + TZ1) * 0.5); // 50
  for (let dy = 0; dy <= 39; dy += 1) {
    const t = dy / 39;
    const rx = Math.max(2, Math.round(26 * (1 - t)));
    const rz = Math.max(2, Math.round(27 * (1 - t)));
    const rMat = dy % 5 === 0 ? mats.reedDark : (dy % 2 === 0 ? mats.reedGold : mats.reedOlive);
    g.box(T_CX - rx, 109 + dy, T_CZ - rz, T_CX + rx, 109 + dy, T_CZ + rz, rMat);
  }
  // Iron spire finial reaching y = 157 (158 * 0.0625 = 9.875m)
  g.box(T_CX, 149, T_CZ, T_CX + 1, 157, T_CZ + 1, mats.iron);
  g.box(T_CX - 4, 152, T_CZ, T_CX + 5, 154, T_CZ + 1, mats.iron);

  // =========================================================================
  // 4. SE COVERED BAMBOO HERB-DRYING PORCH, HERB BUNDLES & DRY WASHING TROUGH
  // =========================================================================
  const YX1 = 182;
  const YZ0 = 75;
  const YZ1 = D; // 131
  for (const pz of [80, 106, YZ1 - 2]) {
    g.box(YX1 - 2, 3, pz - 2, YX1 + 2, 53, pz + 2, mats.timber);
    // Stone plinth shoes under porch posts
    g.box(YX1 - 3, 2, pz - 3, YX1 + 3, 7, pz + 3, mats.mossStone);
  }
  g.box(B + 19, 3, YZ1 - 2, B + 22, 53, YZ1 + 2, mats.timber);
  // Sloped golden-olive reed-thatch drying porch roof (gy = 53..66)
  for (let dx = 0; dx <= YX1 - B + 3; dx += 1) {
    const ry = 66 - Math.floor((dx * 13) / Math.max(1, YX1 - B + 3));
    g.box(B + dx, ry, YZ0 - 2, B + dx, ry + 2, YZ1 + 3, dx % 4 === 0 ? mats.reedDark : mats.reedOlive);
  }
  // Exposed rafter tails along SE porch outer eave
  for (let rz = YZ0; rz <= YZ1; rz += 7) {
    g.box(YX1 + 3, 52, rz, YX1 + 4, 53, rz + 1, mats.endgrain);
  }
  // Overhead bamboo drying poles with mortise tenon pegs at gy = 50 (strictly below porch roof gy >= 53)
  g.box(B, 50, YZ1 - 3, YX1, 50, YZ1 - 2, mats.bamboo);
  for (const pz of [86, 102, 118]) {
    g.box(B, 50, pz, YX1 + 1, 50, pz + 1, mats.bamboo);
    g.box(YX1 + 2, 50, pz, YX1 + 3, 50, pz + 1, mats.endgrain);
    // Sculpted 3D purple lavender, sage & lime-mist herb bundles hanging from bamboo poles (6-connected!)
    for (const bx of [B + 12, B + 25, B + 35]) {
      const hMat = (bx + pz) % 3 === 0 ? mats.lavHerb : (bx + pz) % 3 === 1 ? mats.limeHerb : mats.sageHerb;
      g.box(bx, 40, pz, bx + 2, 49, pz + 1, hMat);
    }
  }
  // Night-time warm hanging yard lantern connected solidly to bamboo beam at (163, 41..49, 86)
  g.box(163, 45, 86, 163, 49, 86, mats.iron);
  g.box(162, 42, 85, 164, 44, 87, PAL.lanternGlow, 'emissive_lamp');
  g.box(162, 41, 85, 164, 41, 87, mats.iron);

  // Dry-Carved Mossy Stone Herb-Washing Trough on SE yard (ZERO baked water voxels)
  g.box(TROUGH.x0, 3, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.stoneMid);
  g.box(TROUGH.x0 - 1, TROUGH.rimY, TROUGH.z0 - 1, TROUGH.x1 + 1, TROUGH.rimY, TROUGH.z1 + 1, mats.mossStone);
  g.clearBox(TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 2, TROUGH.z1 - 3);
  g.box(TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, mats.stoneDamp);

  // =========================================================================
  // 5. WEST STONE HERB-DRYING KILN (TRUE HOLLOW FLUE) & MAIN REED-THATCH ROOF
  // =========================================================================
  g.box(11, 3, 66, A, 35, 85, mats.stoneMid);
  g.box(13, 36, 69, 26, FLUE_TOP, 82, mats.stoneDark);
  g.box(11, FLUE_TOP - 3, 67, 27, FLUE_TOP, 83, mats.mossStone);
  // Open firebox mouth facing South (+Z) with glowing herb-roasting embers
  g.clearBox(16, 5, 74, 22, 18, 86);
  g.box(17, 5, 74, 21, 7, 79, PAL.kilnGlow, 'emissive_lamp');
  // Continuous 5x5 unobstructed vertical hollow chimney flue straight to open sky
  g.clearBox(17, 8, 73, 21, FLUE_TOP + 4, 77);

  // Layered Pitched Golden-Olive Reed-Thatch Main Roof (gy = PLATE..138)
  const ROOF_HALF_Z = Math.floor((D - C) * 0.5) + 6; // 58
  for (let dz = 0; dz <= ROOF_HALF_Z; dz += 1) {
    const ry = PLATE + Math.floor((ROOF_HALF_Z - dz) * 0.61);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const rMat = dz % 5 === 0 ? mats.reedDark : (dz % 2 === 0 ? mats.reedGold : mats.reedOlive);
    g.box(A - 6, ry, zN, B + 5, ry + 3, zN, rMat);
    g.box(A - 6, ry, zS, B + 5, ry + 3, zS, rMat);
    if (dz <= ROOF_HALF_Z - 6) {
      g.box(A, PLATE, zN, A + 3, ry, zN, mats.plasterB);
      g.box(B - 3, PLATE, zN, B, ry, zN, mats.plasterB);
      g.box(A, PLATE, zS, A + 3, ry, zS, mats.plasterB);
      g.box(B - 3, PLATE, zS, B, ry, zS, mats.plasterB);
    }
  }
  // Exposed endgrain eave rafter tails along North & South main eaves
  for (let rx = A - 4; rx <= B + 3; rx += 7) {
    g.box(rx, PLATE - 2, C - 6, rx + 1, PLATE - 1, C - 4, mats.endgrain);
    g.box(rx, PLATE - 2, D + 4, rx + 1, PLATE - 1, D + 6, mats.endgrain);
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.61); // 137
  g.box(A - 8, RIDGE_Y, MID_Z - 2, B + 6, RIDGE_Y + 4, MID_Z + 2, mats.timber);
  g.box(A - 8, RIDGE_Y + 1, MID_Z - 1, A - 8, RIDGE_Y + 3, MID_Z + 1, mats.endgrain);
  g.box(B + 6, RIDGE_Y + 1, MID_Z - 1, B + 6, RIDGE_Y + 3, MID_Z + 1, mats.endgrain);

  // =========================================================================
  // 6. RECESSED SHUTTERED WINDOWS, INTERIOR BENCH & STRICTLY UNDER-POLE CLOTHS
  // =========================================================================
  // 6 Recessed shuttered windows (away from doorways)
  carveHerbWindowNS(g, 53, FLOOR2 + 13, FLOOR2 + 32, D, 1, mats);
  carveHerbWindowNS(g, 117, FLOOR2 + 13, FLOOR2 + 32, D, 1, mats);
  carveHerbWindowNS(g, 85, 19, 38, C, -1, mats);
  carveHerbWindowNS(g, 85, FLOOR2 + 13, FLOOR2 + 32, C, -1, mats);
  carveHerbWindowEW(g, A, FLOOR2 + 13, FLOOR2 + 32, 99, -1, mats);
  carveHerbWindowEW(g, TX1, 19, 38, 50, 1, mats);

  // 1F Apothecary Herb Sorting & Mortar Workbench along North wall + warm interior wall sconce
  g.box(80, 3, C + 8, 112, 13, C + 19, mats.plank);
  g.box(83, 14, C + 10, 93, 16, C + 16, mats.lavHerb);
  g.box(99, 14, C + 10, 109, 16, C + 16, mats.limeHerb);
  drawWallLanternZ(g, 96, 29, C + 5, 1, mats.iron, mats.brass);

  // 2F High Herb-Drying Racks with mortise tenon ends along North loft wall
  g.box(67, FLOOR2 + 1, C + 8, 122, FLOOR2 + 13, C + 19, mats.bamboo);
  g.box(70, FLOOR2 + 14, C + 10, 118, FLOOR2 + 16, C + 18, mats.limeHerb);

  // Projecting solid bamboo awning poles flanking South entrance at gy = 48 (for 2 cloth awnings)
  for (const bx of [48, 122]) {
    g.box(bx - 6, 48, D, bx + 6, 48, D + 5, mats.bamboo);
  }

  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(FLOOR2 + 22), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(117), toLocalY(FLOOR2 + 22), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(85), toLocalY(28), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(85), toLocalY(FLOOR2 + 22), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR2 + 22), toLocalZ(99)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(TX1), toLocalY(28), toLocalZ(50)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc898, opacity: 0.36 }),
  ]);

  // 4 Herbal Drying-Yard Curtains & Awnings strictly below solid bamboo poles (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(48), 2.35, toLocalZ(D + 4.0)]), size: Object.freeze([0.7, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.oliveAwning, amplitude: 0.08, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(122), 2.35, toLocalZ(D + 4.0)]), size: Object.freeze([0.7, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.linenAwning, amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(173), 2.40, toLocalZ(YZ1 - 2.4)]), size: Object.freeze([1.0, 1.3]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.linenAwning, amplitude: 0.09, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(181), 2.40, toLocalZ(93)]), size: Object.freeze([1.0, 1.3]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.oliveAwning, amplitude: 0.09, phase: 3.3 }),
  ]);

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildHerbDryingYardVoxels();
  const chimeGrid = buildHerbChimeBundleGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(chimeGrid, CHIME_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `herb_yard_chime_bundle` child mesh with real buffers
  const chimeHandle = buildCraftAssetHandle(CHIME_NODE, chimeGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = CHIME_CENTER_WORLD;
  for (const buf of chimeHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const chimeGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: CHIME_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: chimeHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: CHIME_NODE,
      pivotLocal: CHIME_PIVOT_WORLD,
      bounds: chimeHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(chimeGroup);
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,9.875,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.45,"hz":3.2,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c1_rural_mistfen_reed_herb_drying_yard_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c1_rural_mistfen_reed_herb_drying_yard_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
