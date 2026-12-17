/**
 * @file src/content/packs/buildings_rural/p3b_c1_rural_mistfen_reed_herb_drying_yard.js
 * Phase 3 (Wave P3B10 Seat 2) Standalone Rural Building Module:
 * `c1_rural_mistfen_reed_herb_drying_yard` - 雾沼芦苇药草晾晒棚院
 * (Mistfen Reed-Thatch Herb Drying Yard).
 *
 * Phase 3 P3B10 Engineering & Mistfen Heritage Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F apothecary sorting hall (`0.0m`) to
 *     the 2F ventilated herb-drying loft & NE drying turret (`3.40m`) via a continuous 17-step
 *     solid marsh-oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with an
 *     unobstructed stairwell (`>= 2.60m` headroom along every step and landing), plus open
 *     archways connecting the NE drying turret on both floors (`detached_cells = 0`).
 *  2. Preserves the signature Mistfen wetland architecture: mossy marsh-basalt foundation
 *     (`bufMinY === 0`, `groundOffsetY === 0`), sage-plaster & dark marsh-timber walls,
 *     golden-olive reed-thatch pitched roof & NE louvered drying spire, wide unobstructed
 *     South portal (`1.80m x 2.60m`) and East yard portal (`1.60m x 2.40m`) carved via
 *     `g.clearBox` with zero glass in passages, SE covered bamboo herb-drying porch hung with
 *     6-connected lavender & lime-mist herb bundles, SE dry-carved herb-washing trough (zero
 *     baked water voxels), and West stone drying kiln with true unobstructed vertical flue.
 *  3. Atmospheric night-time micro-glow: glowing West herb-drying kiln embers, warm marsh-iron
 *     entrance & yard lanterns, and interior apothecary wall sconce.
 *  4. Real separable named movable child submesh `herb_yard_chime_bundle` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_mistfen_reed_herb_drying_yard';

const VS = 0.10; // 100mm Mistfen marsh-stone, dark timber & reed-thatch architectural grain
const GRID_W = 128; // 12.80m width
const GRID_H = 104; // 10.40m height
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F herb-drying loft & NE turret access = 3.40m
const PLATE = 64; // Main reed-thatch eaves collar = 6.40m

// Main apothecary cottage & drying loft footprint
const A = 18; // West wall
const B = 88; // East wall
const C = 16; // North rear wall
const D = 82; // South front facade wall
const MID_X = Math.floor((A + B) / 2); // 53
const MID_Z = Math.floor((C + D) / 2); // 49

// Main South apothecary doorway (`1.80m` wide x `2.60m` tall)
const DOOR_W = 18;
const DOOR_H = 26;

// West stone herb-drying kiln & true unobstructed hollow vertical flue
const KILN_CX = 12;
const KILN_CZ = 47;
const FLUE_TOP = 92;

// SE covered yard dry-carved mossy stone herb-washing trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 100,
  x1: 110,
  z0: 62,
  z1: 76,
  floorY: 4,
  rimY: 8,
});

// Real separable named movable child submesh: hanging lavender-herb & brass wind-chime bundle
const CHIME_NODE = 'herb_yard_chime_bundle';
const CHIME_VX = 100;
const CHIME_VY = 24; // Center at 2.40m (1.80m..3.00m), strictly below SE porch beam at gy = 31
const CHIME_VZ = 80;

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
  toLocalY(CHIME_VY + 6),
  toLocalZ(CHIME_VZ),
]);

const HERB_WASH_BASIN = Object.freeze({
  id: 'se_yard_herb_washing_trough',
  kind: 'stone_washing_trough',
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
      id: 'west_herb_drying_kiln_hearth',
      roomId: 'apothecary_sorting_hall',
      positionMeters: Object.freeze([toLocalX(KILN_CX), toLocalY(4), toLocalZ(KILN_CZ)]),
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
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
        minX: toLocalX(A + 3),
        maxX: toLocalX(110),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
      approachLocal: makePose(MID_X, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_apothecary_sorting_bench',
      kind: 'workstation',
      label: '一层草药研钵分拣台',
      approachLocal: makePose(60, GRADE, 34, Math.PI),
      contactLocal: makePose(60, GRADE + 8, 25, Math.PI),
      exitLocal: makePose(60, GRADE, 36, 0),
    }),
    Object.freeze({
      id: 'sock_herb_washing_trough',
      kind: 'water_trough',
      label: '东南棚院青苔洗药石槽',
      approachLocal: makePose(96, GRADE, 69, Math.PI * 0.5),
      contactLocal: makePose(105, GRADE + 6, 69, Math.PI * 0.5),
      exitLocal: makePose(95, GRADE, 69, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_herb_drying_kiln',
      kind: 'hearth_light',
      label: '西侧石砌药草焙干窑',
      approachLocal: makePose(12, GRADE, 60, Math.PI),
      contactLocal: makePose(12, GRADE + 6, 52, Math.PI),
      exitLocal: makePose(12, GRADE, 62, 0),
    }),
    Object.freeze({
      id: 'sock_herb_harvest_ledger',
      kind: 'notice_board',
      label: '雾沼采药晾晒记事牌',
      approachLocal: makePose(36, GRADE, D + 6, Math.PI),
      contactLocal: makePose(36, GRADE + 14, D + 1, Math.PI),
      exitLocal: makePose(36, GRADE, D + 8, 0),
    }),
    Object.freeze({
      id: 'sock_herb_chime_control',
      kind: 'mechanism_control',
      label: '悬垂薰衣草风铃药束',
      part: CHIME_NODE,
      approachLocal: makePose(CHIME_VX, GRADE, CHIME_VZ + 6, Math.PI),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, Math.PI),
      exitLocal: makePose(CHIME_VX, GRADE, CHIME_VZ + 8, 0),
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
      at: Object.freeze([toLocalX(60), 0.9, toLocalZ(24)]),
    }),
    Object.freeze({
      id: 'herb_washing_trough',
      kind: 'water',
      socket: 'sock_herb_washing_trough',
      at: Object.freeze([toLocalX(105), toLocalY(TROUGH.rimY), toLocalZ(69)]),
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
      at: Object.freeze([toLocalX(36), 1.4, toLocalZ(D + 1)]),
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
  marshStoneDark: 0x4b514c,
  marshStoneMid: 0x646b62,
  mossStone: 0x566952,
  sagePlaster: 0xb4bfa8,
  sagePlasterB: 0xa2ae96,
  marshTimber: 0x3f3023,
  timberMid: 0x5d4732,
  plank: 0x7c6042,
  bamboo: 0x9b9258,
  reedGold: 0xa89249,
  reedOlive: 0x867b3c,
  reedDark: 0x675e2e,
  shutterGreen: 0x3b5c49,
  lavenderHerb: 0x7d5d96,
  limeHerb: 0x7da354,
  linenAwning: 0xc8be9e,
  oliveAwning: 0x5d6e46,
  iron: 0x2f3336,
  brass: 0xc29842,
  kilnGlow: 0xff842b,
  lanternGlow: 0xffcf72,
});

function buildHerbChimeBundleGrid() {
  // Real separable movable child submesh: hanging lavender-herb & brass wind-chime bundle
  const cg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  const bambooMat = paint('timber', PAL.bamboo);
  const brassMat = paint('metal', PAL.brass);
  const lavMat = paint('plaster', PAL.lavenderHerb);
  const limeMat = paint('plaster', PAL.limeHerb);

  // Top suspension cord & brass chime ring (y = 9..11)
  cg.box(3, 10, 3, 4, 11, 4, brassMat);
  cg.box(1, 9, 3, 6, 9, 4, bambooMat);
  cg.box(3, 9, 1, 4, 9, 6, bambooMat);
  // Hanging purple lavender & lime-mist herb bundles
  cg.box(1, 3, 3, 2, 8, 4, lavMat);
  cg.box(5, 4, 3, 6, 8, 4, limeMat);
  cg.box(3, 2, 1, 4, 8, 2, lavMat);
  cg.box(3, 4, 5, 4, 8, 6, limeMat);
  cg.box(3, 5, 3, 4, 8, 4, brassMat);
  return cg;
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat) {
  g.box(cx, cy + 3, Math.min(wallZ, wallZ + outDir * 3), cx, cy + 3, Math.max(wallZ, wallZ + outDir * 3), ironMat);
  const lz = wallZ + outDir * 3;
  g.box(cx, cy + 2, lz, cx, cy + 3, lz, ironMat);
  g.box(cx, cy + 1, lz, cx, cy + 1, lz, PAL.lanternGlow, 'emissive_lamp');
  g.box(cx, cy, lz, cx, cy, lz, ironMat);
}

function carveHerbWindowNS(g, cx, y0, y1, wallZ, outDir, mats) {
  const hw = 4;
  g.clearBox(cx - hw, y0, wallZ - 2, cx + hw, y1, wallZ + 2);
  g.box(cx - hw - 1, y0 - 1, wallZ - 1, cx + hw + 1, y0 - 1, wallZ + outDir * 2, mats.timber);
  g.box(cx - hw - 1, y1 + 1, wallZ - 1, cx + hw + 1, y1 + 1, wallZ + outDir * 2, mats.timber);
  g.box(cx - hw - 3, y0, wallZ + outDir, cx - hw - 1, y1, wallZ + outDir, mats.shutter);
  g.box(cx + hw + 1, y0, wallZ + outDir, cx + hw + 3, y1, wallZ + outDir, mats.shutter);
  g.box(cx - hw, y0 - 2, wallZ + outDir, cx + hw, y0 - 1, wallZ + outDir * 2, mats.limeHerb);
}

function carveHerbWindowEW(g, wallX, y0, y1, cz, outDir, mats) {
  const hw = 4;
  g.clearBox(wallX - 2, y0, cz - hw, wallX + 2, y1, cz + hw);
  g.box(wallX - 1, y0 - 1, cz - hw - 1, wallX + outDir * 2, y0 - 1, cz + hw + 1, mats.timber);
  g.box(wallX - 1, y1 + 1, cz - hw - 1, wallX + outDir * 2, y1 + 1, cz + hw + 1, mats.timber);
  g.box(wallX + outDir, y0, cz - hw - 3, wallX + outDir, y1, cz - hw - 1, mats.shutter);
  g.box(wallX + outDir, y0, cz + hw + 1, wallX + outDir, y1, cz + hw + 3, mats.shutter);
}

function buildHerbDryingYardVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    stoneDark: paint('ashlar', PAL.marshStoneDark),
    stoneMid: paint('ashlar', PAL.marshStoneMid),
    mossStone: paint('ashlar', PAL.mossStone),
    plasterA: paint('plaster', PAL.sagePlaster),
    plasterB: paint('plaster', PAL.sagePlasterB),
    timber: paint('timber', PAL.marshTimber),
    timberMid: paint('timber', PAL.timberMid),
    plank: paint('timber', PAL.plank),
    bamboo: paint('timber', PAL.bamboo),
    reedGold: paint('plaster', PAL.reedGold),
    reedOlive: paint('plaster', PAL.reedOlive),
    reedDark: paint('plaster', PAL.reedDark),
    shutter: paint('timber', PAL.shutterGreen),
    lavHerb: paint('plaster', PAL.lavenderHerb),
    limeHerb: paint('plaster', PAL.limeHerb),
    iron: paint('metal', PAL.iron),
  };

  // =========================================================================
  // 1. GROUNDED MARSH-STONE PLINTH & TWO-STORY APOTHECARY COTTAGE SHELL
  // =========================================================================
  // Continuous ground slabs at gy = 0..1 (bufMinY === 0)
  g.box(A - 3, GRADE, C - 2, 116, 1, D + 5, mats.stoneDark);
  g.box(6, GRADE, 38, A, 1, 56, mats.stoneDark);

  // Main two-story sage-plaster & dark marsh-timber shell (A..B, C..D, gy = 1..PLATE)
  g.box(A, 1, C, B, 9, D, mats.mossStone);
  g.box(A, 10, C, B, FLOOR2 - 1, D, mats.plasterA);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.plasterB);
  g.clearBox(A + 3, 2, C + 3, B - 3, PLATE - 1, D - 3);
  // 2F marsh-plank loft floor deck at gy = FLOOR2 - 1..FLOOR2
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, mats.plank);

  // Dark marsh-timber corner posts, framing studs & horizontal tie-beams
  for (const px of [A, A + 22, B - 22, B]) {
    g.box(px - 1, 1, D - 1, px + 1, PLATE, D + 1, mats.timber);
    g.box(px - 1, 1, C - 1, px + 1, PLATE, C + 1, mats.timber);
  }
  for (const pz of [C, MID_Z, D]) {
    g.box(A - 1, 1, pz - 1, A + 1, PLATE, pz + 1, mats.timber);
    g.box(B - 1, 1, pz - 1, B + 1, PLATE, pz + 1, mats.timber);
  }
  for (const by of [FLOOR2, PLATE - 1]) {
    g.box(A - 1, by, C - 1, B + 1, by + 1, C + 1, mats.timber);
    g.box(A - 1, by, D - 1, B + 1, by + 1, D + 1, mats.timber);
    g.box(A - 1, by, C - 1, A + 1, by + 1, D + 1, mats.timber);
    g.box(B - 1, by, C - 1, B + 1, by + 1, D + 1, mats.timber);
  }

  // =========================================================================
  // 2. CONTINUOUS 17-STEP INTERIOR STAIRCASE (FLOOR1 -> FLOOR2) & DOORWAYS
  // =========================================================================
  // 17-Step Solid Marsh-Oak Staircase along West interior wall (x = 22..33, 1.20m wide)
  const ST_X0 = A + 4; // 22
  const ST_X1 = A + 15; // 33
  g.clearBox(ST_X0 - 1, FLOOR2 - 1, C + 6, ST_X1 + 1, FLOOR2 + 26, D - 6);
  for (let i = 0; i < 17; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 34
    const sz1 = 73 - i * 3; // 73, 70, ..., 25
    const sz0 = sz1 - 2; // 71, 68, ..., 23
    g.box(ST_X0, 2, sz0, ST_X1, sy, sz1, mats.plank);
  }
  // Safety timber stair balustrade along East edge of stairwell on 2F
  g.box(ST_X1 + 1, FLOOR2 + 1, 26, ST_X1 + 2, FLOOR2 + 8, 72, mats.timber);

  // Main South Apothecary Doorway (`1.80m` wide x `2.60m` tall, zero glass in passage)
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 44
  const doorX1 = doorX0 + DOOR_W - 1; // 61
  g.clearBox(doorX0, 2, D - 4, doorX1, 1 + DOOR_H, D + 5);
  g.box(doorX0 - 2, 1, D - 1, doorX0 - 1, 2 + DOOR_H, D + 2, mats.timber);
  g.box(doorX1 + 1, 1, D - 1, doorX1 + 2, 2 + DOOR_H, D + 2, mats.timber);
  g.box(doorX0 - 3, 2 + DOOR_H, D - 1, doorX1 + 3, 4 + DOOR_H, D + 2, mats.timber);
  // Sloped South entry reed-thatch rain hood (gy = 31..36) & flanking warm entrance lanterns
  for (let dz = 0; dz <= 8; dz += 1) {
    const ry = 35 - Math.floor(dz / 2);
    g.box(doorX0 - 6, ry, D + 1 + dz, doorX1 + 6, ry + 1, D + 1 + dz, dz % 2 === 0 ? mats.reedGold : mats.reedOlive);
  }
  drawWallLanternZ(g, doorX0 - 4, 18, D + 1, 1, mats.iron);
  drawWallLanternZ(g, doorX1 + 4, 18, D + 1, 1, mats.iron);
  // Apothecary herb-harvest ledger board beside South entrance (matched to text port)
  g.box(32, 10, D + 1, 40, 18, D + 1, mats.timber);
  g.box(33, 11, D + 2, 39, 17, D + 2, mats.plasterA);

  // Secondary East Yard Doorway opening onto SE covered herb-drying porch (`1.60m x 2.40m`, zero glass)
  g.clearBox(B - 4, 2, 56, B + 5, 25, 71);
  g.box(B - 1, 26, 55, B + 1, 27, 72, mats.timber);

  // =========================================================================
  // 3. NE VENTILATED LOUVERED HERB-DRYING TURRET (CONNECTED ON BOTH FLOORS)
  // =========================================================================
  const TX0 = B - 2; // 86
  const TX1 = 112;
  const TZ0 = C; // 16
  const TZ1 = 46;
  g.box(TX0, 1, TZ0, TX1, 68, TZ1, mats.plasterB);
  g.clearBox(TX0 + 3, 2, TZ0 + 3, TX1 - 3, 66, TZ1 - 3);
  g.box(TX0 + 2, FLOOR2 - 1, TZ0 + 2, TX1 - 2, FLOOR2, TZ1 - 2, mats.plank);
  // Open connecting archways between main hall/loft and NE drying turret on BOTH 1F & 2F!
  g.clearBox(B - 4, 2, 24, B + 4, 25, 38);
  g.clearBox(B - 4, FLOOR2 + 1, 24, B + 4, FLOOR2 + 24, 38);
  // Turret corner timber framing posts
  for (const tx of [TX0, TX1]) {
    for (const tz of [TZ0, TZ1]) {
      g.box(tx - 1, 1, tz - 1, tx + 1, 68, tz + 1, mats.timber);
    }
  }
  // Louvered ventilation timber slats on upper turret facades (gy = 46..62)
  for (let ly = 48; ly <= 60; ly += 3) {
    g.box(TX0 + 5, ly, TZ0 - 1, TX1 - 5, ly + 1, TZ0, mats.timberMid);
    g.box(TX0 + 5, ly, TZ1, TX1 - 5, ly + 1, TZ1 + 1, mats.timberMid);
    g.box(TX1, ly, TZ0 + 5, TX1 + 1, ly + 1, TZ1 - 5, mats.timberMid);
  }
  // Stepped pyramidal golden-olive reed-thatch spire atop NE drying turret (gy = 68..94)
  const T_CX = Math.floor((TX0 + TX1) * 0.5); // 99
  const T_CZ = Math.floor((TZ0 + TZ1) * 0.5); // 31
  for (let dy = 0; dy <= 24; dy += 1) {
    const t = dy / 24;
    const rx = Math.max(1, Math.round(16 * (1 - t)));
    const rz = Math.max(1, Math.round(17 * (1 - t)));
    const rMat = dy % 4 === 0 ? mats.reedDark : (dy % 2 === 0 ? mats.reedGold : mats.reedOlive);
    g.box(T_CX - rx, 68 + dy, T_CZ - rz, T_CX + rx, 68 + dy, T_CZ + rz, rMat);
  }
  g.box(T_CX, 93, T_CZ, T_CX, 98, T_CZ, mats.iron);
  g.box(T_CX - 3, 95, T_CZ, T_CX + 3, 96, T_CZ, mats.iron);

  // =========================================================================
  // 4. SE COVERED BAMBOO HERB-DRYING PORCH, HERB BUNDLES & DRY WASHING TROUGH
  // =========================================================================
  const YX1 = 114;
  const YZ0 = 47;
  const YZ1 = D; // 82
  for (const pz of [50, 66, YZ1 - 1]) {
    g.box(YX1 - 1, 2, pz - 1, YX1 + 1, 33, pz + 1, mats.timber);
  }
  g.box(B + 12, 2, YZ1 - 1, B + 14, 33, YZ1 + 1, mats.timber);
  // Sloped golden-olive reed-thatch drying porch roof (gy = 33..41)
  for (let dx = 0; dx <= YX1 - B + 2; dx += 1) {
    const ry = 41 - Math.floor((dx * 8) / Math.max(1, YX1 - B + 2));
    g.box(B + dx, ry, YZ0 - 1, B + dx, ry + 1, YZ1 + 2, dx % 3 === 0 ? mats.reedDark : mats.reedOlive);
  }
  // Overhead bamboo drying poles at gy = 31 (strictly below porch roof gy >= 33)
  g.box(B, 31, YZ1 - 2, YX1, 31, YZ1 - 1, mats.bamboo);
  for (const pz of [54, 64, 74]) {
    g.box(B, 31, pz, YX1, 31, pz, mats.bamboo);
    // Sculpted 3D purple lavender & lime-mist herb bundles hanging from bamboo poles (6-connected!)
    for (const bx of [B + 8, B + 16, B + 22]) {
      g.box(bx, 25, pz, bx + 1, 30, pz, (bx + pz) % 4 === 0 ? mats.lavHerb : mats.limeHerb);
    }
  }
  // Night-time warm hanging yard lantern connected solidly to bamboo beam at (102, 27..30, 54)
  g.box(102, 28, 54, 102, 30, 54, mats.iron);
  g.box(102, 26, 54, 102, 27, 54, PAL.lanternGlow, 'emissive_lamp');
  g.box(102, 25, 54, 102, 25, 54, mats.iron);

  // Dry-Carved Mossy Stone Herb-Washing Trough on SE yard (ZERO baked water voxels)
  g.box(TROUGH.x0, 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.stoneMid);
  g.box(TROUGH.x0, TROUGH.rimY, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, mats.mossStone);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, mats.stoneDark);

  // =========================================================================
  // 5. WEST STONE HERB-DRYING KILN (TRUE HOLLOW FLUE) & MAIN REED-THATCH ROOF
  // =========================================================================
  g.box(7, 2, 41, A, 22, 53, mats.stoneMid);
  g.box(8, 23, 43, 16, FLUE_TOP, 51, mats.stoneDark);
  g.box(7, FLUE_TOP - 2, 42, 17, FLUE_TOP, 52, mats.mossStone);
  // Open firebox mouth facing South (+Z) with glowing herb-roasting embers
  g.clearBox(10, 3, 46, 14, 11, 54);
  g.box(11, 3, 46, 13, 4, 49, PAL.kilnGlow, 'emissive_lamp');
  // Continuous 3x3 unobstructed vertical hollow chimney flue straight to open sky
  g.clearBox(11, 5, 46, 13, FLUE_TOP + 3, 48);

  // Layered Pitched Golden-Olive Reed-Thatch Main Roof (gy = PLATE..86)
  const ROOF_HALF_Z = Math.floor((D - C) * 0.5) + 4; // 37
  for (let dz = 0; dz <= ROOF_HALF_Z; dz += 1) {
    const ry = PLATE + Math.floor((ROOF_HALF_Z - dz) * 0.60);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const rMat = dz % 4 === 0 ? mats.reedDark : (dz % 2 === 0 ? mats.reedGold : mats.reedOlive);
    g.box(A - 4, ry, zN, B + 3, ry + 2, zN, rMat);
    g.box(A - 4, ry, zS, B + 3, ry + 2, zS, rMat);
    if (dz <= ROOF_HALF_Z - 4) {
      g.box(A, PLATE, zN, A + 2, ry, zN, mats.plasterB);
      g.box(B - 2, PLATE, zN, B, ry, zN, mats.plasterB);
      g.box(A, PLATE, zS, A + 2, ry, zS, mats.plasterB);
      g.box(B - 2, PLATE, zS, B, ry, zS, mats.plasterB);
    }
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.60); // 86
  g.box(A - 5, RIDGE_Y, MID_Z - 1, B + 4, RIDGE_Y + 3, MID_Z + 1, mats.timber);

  // =========================================================================
  // 6. RECESSED SHUTTERED WINDOWS, INTERIOR BENCH & STRICTLY UNDER-POLE CLOTHS
  // =========================================================================
  // 6 Recessed shuttered windows (away from doorways)
  carveHerbWindowNS(g, 33, FLOOR2 + 8, FLOOR2 + 20, D, 1, mats);
  carveHerbWindowNS(g, 73, FLOOR2 + 8, FLOOR2 + 20, D, 1, mats);
  carveHerbWindowNS(g, 53, 12, 24, C, -1, mats);
  carveHerbWindowNS(g, 53, FLOOR2 + 8, FLOOR2 + 20, C, -1, mats);
  carveHerbWindowEW(g, A, FLOOR2 + 8, FLOOR2 + 20, 62, -1, mats);
  carveHerbWindowEW(g, TX1, 12, 24, 31, 1, mats);

  // 1F Apothecary Herb Sorting & Mortar Workbench along North wall + warm interior wall sconce
  g.box(50, 2, C + 5, 70, 8, C + 12, mats.plank);
  g.box(52, 9, C + 6, 58, 10, C + 10, mats.lavHerb);
  g.box(62, 9, C + 6, 68, 10, C + 10, mats.limeHerb);
  drawWallLanternZ(g, 60, 18, C + 3, 1, mats.iron);

  // 2F High Herb-Drying Racks along North loft wall
  g.box(42, FLOOR2 + 1, C + 5, 76, FLOOR2 + 8, C + 12, mats.bamboo);
  g.box(44, FLOOR2 + 9, C + 6, 74, FLOOR2 + 10, C + 11, mats.limeHerb);

  // Projecting solid bamboo awning poles flanking South entrance at gy = 30 (for 2 cloth awnings)
  for (const bx of [30, 76]) {
    g.box(bx - 4, 30, D, bx + 4, 30, D + 3, mats.bamboo);
  }

  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(FLOOR2 + 14), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(73), toLocalY(FLOOR2 + 14), toLocalZ(D)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(18), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(FLOOR2 + 14), toLocalZ(C)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR2 + 14), toLocalZ(62)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc898, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(TX1), toLocalY(18), toLocalZ(31)]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc898, opacity: 0.36 }),
  ]);

  // 4 Herbal Drying-Yard Curtains & Awnings strictly below solid bamboo poles (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(30), 2.35, toLocalZ(D + 2.5)]), size: Object.freeze([0.7, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.oliveAwning, amplitude: 0.08, phase: 0.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(76), 2.35, toLocalZ(D + 2.5)]), size: Object.freeze([0.7, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.linenAwning, amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(108), 2.40, toLocalZ(YZ1 - 1.5)]), size: Object.freeze([1.0, 1.3]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.linenAwning, amplitude: 0.09, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(113), 2.40, toLocalZ(58)]), size: Object.freeze([1.0, 1.3]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.oliveAwning, amplitude: 0.09, phase: 3.3 }),
  ]);

  return { g, glassPanes, clothParts };
}

export function build(id = entryId, ctx = {}) {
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
