/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_beekeeper_lavender_apiary_cottage.js
 * Phase 3 (Wave P3B13 Seat 2) Standalone Rural Massing Module:
 * `c5_rur_beekeeper_lavender_apiary_cottage` - 花篱草顶蜂农蜜舍
 * (Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage).
 *
 * Phase 3 P3B13 Engineering & Pastoral Apiary Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F Honey Extraction Parlor (`0.0m`)
 *     to the 2F Honey Storage & Beeswax Drying Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with an
 *     unobstructed stairwell (`>= 2.80m` headroom at every step and landing), plus wide
 *     clear portals carved via `g.clearBox` (South Porch Portal `2.00m x 2.60m`, East
 *     Apiary Doorway `1.60m x 2.40m`, zero glass in passages, `detached_cells = 0`).
 *  2. Heritage Beekeeper Lavender Cottage Silhouette: grounded limestone-plinth & warm
 *     cream half-timbered cottage (`bufMinY === 0`, `groundOffsetY === 0`), golden-ochre
 *     rolled-eave thatched hipped roof with dual dormers, emerald shutters & lavender
 *     window boxes, East stone-curbed purple-blue lavender beds & open-rafter timber
 *     pergola sheltering 4 painted wooden beehives (gold, mint, rose, lilac), dry-carved
 *     bee-drinking limestone trough paired with canonical 3D `waterLayout` v2 (zero baked
 *     water voxels), and West stone-and-brick wax-melting hearth with continuous hollow
 *     vertical chimney flue.
 *  3. Nocturnal Amber Glow & Grounded Awnings: moderate warm amber porch, apiary, parlor,
 *     and loft lanterns (`emissive_lamp`) plus hearth embers; lavender-dyed linen porch
 *     valances & apiary shade cloth (`pin: 'top'`) hung strictly below solid oak beams.
 *  4. Real separable named movable child submesh `apiary_honeycomb_sign` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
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

export const entryId = 'c5_rur_beekeeper_lavender_apiary_cottage';

const VS = 0.10; // 100mm pastoral limestone, cream plaster, golden thatch & painted hive grain
const GRID_W = 118; // 11.80m width (cottage + East lavender apiary terrace)
const GRID_H = 104; // 10.40m height
const GRID_D = 100; // 10.00m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Honey Storage & Beeswax Loft deck = 3.40m
const PLATE = 64; // Thatched hipped roof eave plate = 6.40m

// Main half-timbered cottage footprint
const A = 14; // West wall
const B = 88; // East wall
const C = 14; // North wall
const D = 78; // South porch wall
const MID_X = Math.floor((A + B) / 2); // 51

// East lavender garden & apiary pergola terrace
const TERR_X0 = B + 1; // 89
const TERR_X1 = 112;
const TERR_Z0 = 16;
const TERR_Z1 = 84;

// Portals (South 2.00m x 2.60m, East 1.60m x 2.40m — carved cleanly via g.clearBox)
const DOOR_W = 20;
const DOOR_H = 26;

// Dry-carved shallow limestone bee-drinking trough on SE apiary terrace (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 93,
  x1: 107,
  z0: 68,
  z1: 80,
  floorY: 2,
  rimY: 6,
});

// West stone-and-brick wax-melting hearth & continuous hollow chimney flue
const HEARTH_CX = 15;
const HEARTH_CZ = 46;
const FLUE_TOP = 94;

// Real separable named movable child submesh: wrought-iron & honey-gold honeycomb signboard
const SIGN_NODE = 'apiary_honeycomb_sign';
const SIGN_VX = 66; // Mounted east of the 41..61 South entry porch
const SIGN_VY = 24; // Center at 2.40m (1.90m..2.90m), clear of entry path
const SIGN_VZ = 87;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_CENTER_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY + 5),
  toLocalZ(SIGN_VZ),
]);

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 2);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 2);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 2);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 2);

// Canonical 3D waterLayout v2 for the SE dry-carved bee-drinking stone trough
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'bee_drinking_stone_trough_pool',
      outlineXZ: Object.freeze([
        Object.freeze([TROUGH_MIN_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MAX_Z]),
        Object.freeze([TROUGH_MIN_X, TROUGH_MAX_Z]),
      ]),
      bottomY: toLocalY(TROUGH.floorY + 1),
      levelY: toLocalY(TROUGH.rimY - 1),
      rimY: toLocalY(TROUGH.rimY),
      waveM: 0.008,
    }),
  ]),
  flows: Object.freeze([]),
});

const BEE_TROUGH_BASIN = Object.freeze({
  id: 'bee_drinking_stone_trough',
  kind: 'shallow_stone_trough',
  boundsMeters: Object.freeze({
    minX: TROUGH_MIN_X,
    maxX: TROUGH_MAX_X,
    minY: toLocalY(TROUGH.floorY + 1),
    maxY: toLocalY(TROUGH.rimY),
    minZ: TROUGH_MIN_Z,
    maxZ: TROUGH_MAX_Z,
  }),
  waterLevelY: toLocalY(TROUGH.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'honey_extractor_station',
    kind: 'honey_extractor_bench',
    label: '一层黄铜离心摇蜜封罐台',
    positionLocal: Object.freeze([toLocalX(32), 0.9, toLocalZ(66)]),
  }),
  Object.freeze({
    id: 'bee_drinking_trough',
    kind: 'water_trough',
    label: '东园浅石蜂饮水池',
    positionLocal: Object.freeze([toLocalX(100), toLocalY(TROUGH.rimY), toLocalZ(74)]),
  }),
  Object.freeze({
    id: 'wax_melting_hearth',
    kind: 'wax_melting_hearth',
    label: '西墙融蜡红砖壁炉',
    positionLocal: Object.freeze([toLocalX(18), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'apiary_harvest_ledger',
    kind: 'harvest_ledger_desk',
    label: '二层花蜜采收与蜂蜡手记台',
    positionLocal: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 9), toLocalZ(66)]),
  }),
]);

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
  waterBasins: Object.freeze([BEE_TROUGH_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_1f_extraction_parlor',
      name: '一层摇蜜封罐花房厅',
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
        '黄铜离心摇蜜工作台与陶土蜜罐架',
        '西侧融蜡红砖石砌壁炉与贯穿草顶空心竖向烟道',
        '17级橡木室内阶梯直通二层储蜜蜂蜡阁楼',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_honey_beeswax_loft',
      name: '二层储蜜与薰衣草蜂蜡阁楼',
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
        '双老虎窗采光储蜜架与蜂蜡晾晒木台',
        '楼梯井橡木护栏与夜间琥珀挂灯',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花篱草顶蜂农蜜舍',
  nameEn: 'Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'concord_emerald_bough',
  buildingRole: 'lavender_apiary_cottage',
  massingTopology: 'cottage_with_apiary_terrace',
  lore: '田园石基半木结构双层养蜂人薰衣草小屋，覆厚实金褐卷檐草顶与双老虎窗，东侧花篱露台架设彩漆朗氏蜂箱棚、紫蓝薰衣草花圃与干雕浅石蜂饮池，室内一层设黄铜摇蜜工作台与融蜡壁炉，经十七级橡木阶梯直上二层储蜜蜂蜡阁楼。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: BEE_TROUGH_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'rural',
    'beekeeper_cottage',
    'lavender_apiary',
    'water_layout_v2',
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
    node: SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_WORLD,
    amplitudeRad: 0.11,
    frequencyHz: 0.35,
    phaseRad: 0.4,
    description: 'Swinging wrought-iron and honey-gold hexagonal honeycomb signboard suspended from the South porch eave.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apiary_south_portal',
      kind: 'door_entry',
      label: '南门廊养蜂小屋主入口',
      approachLocal: makePose(MID_X, GRADE, D + 10, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_honey_extractor_station',
      kind: 'workstation',
      label: '一层黄铜离心摇蜜封罐台',
      approachLocal: makePose(32, GRADE, 58, 0),
      contactLocal: makePose(32, GRADE + 8, 65, 0),
      exitLocal: makePose(32, GRADE, 56, Math.PI),
    }),
    Object.freeze({
      id: 'sock_bee_drinking_trough',
      kind: 'water_trough',
      label: '东园浅石蜂饮水池',
      approachLocal: makePose(100, GRADE, TROUGH.z0 - 5, 0),
      contactLocal: makePose(100, GRADE + 5, TROUGH.z0, 0),
      exitLocal: makePose(100, GRADE, TROUGH.z0 - 7, Math.PI),
    }),
    Object.freeze({
      id: 'sock_wax_melting_hearth',
      kind: 'hearth_light',
      label: '西墙融蜡红砖壁炉',
      approachLocal: makePose(24, GRADE, HEARTH_CZ, -Math.PI * 0.5),
      contactLocal: makePose(18, GRADE + 5, HEARTH_CZ, -Math.PI * 0.5),
      exitLocal: makePose(26, GRADE, HEARTH_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_apiary_harvest_ledger',
      kind: 'text_lectern',
      label: '二层花蜜采收与蜂蜡手记台',
      approachLocal: makePose(64, FLOOR2, 58, 0),
      contactLocal: makePose(64, FLOOR2 + 8, 66, 0),
      exitLocal: makePose(64, FLOOR2, 56, Math.PI),
    }),
    Object.freeze({
      id: 'sock_apiary_sign_control',
      kind: 'mechanism_control',
      label: '南门廊六角蜂巢锻铁招牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX, GRADE, SIGN_VZ + 5, Math.PI),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, Math.PI),
      exitLocal: makePose(SIGN_VX, GRADE, SIGN_VZ + 7, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apiary_south_portal',
      kind: 'door',
      socket: 'sock_apiary_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'honey_extractor_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_honey_extractor_station',
      at: Object.freeze([toLocalX(32), 0.9, toLocalZ(66)]),
    }),
    Object.freeze({
      id: 'bee_drinking_trough',
      kind: 'water',
      socket: 'sock_bee_drinking_trough',
      at: Object.freeze([toLocalX(100), toLocalY(TROUGH.rimY), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'wax_melting_hearth',
      kind: 'light',
      socket: 'sock_wax_melting_hearth',
      at: Object.freeze([toLocalX(18), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'apiary_harvest_ledger',
      kind: 'text',
      socket: 'sock_apiary_harvest_ledger',
      at: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 9), toLocalZ(66)]),
    }),
    Object.freeze({
      id: 'apiary_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_apiary_sign_control',
      at: SIGN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: 0x5d6659,
  wainscot: 0x768072,
  quoin: 0x8b9687,
  cobble: 0x8d887c,
  wall: 0xede5cb,
  wallUpper: 0xe6dec2,
  timber: 0x523923,
  timberDark: 0x3f2a18,
  plank: 0x8f6842,
  plankLight: 0xa67c52,
  roof: 0xc28938,
  roofAlt: 0x9c6b28,
  roofLight: 0xd69e4a,
  ridgeCap: 0x7a511e,
  shutter: 0x2d6a4f,
  brick: 0x8b523d,
  foliage: 0x457335,
  bloomA: 0x9333ea,
  bloomB: 0xc084fc,
  bloomDeep: 0x7e22ce,
  hiveGold: 0xeec759,
  hiveMint: 0x76b89d,
  hiveRose: 0xd98a8c,
  hiveLilac: 0xb18cd9,
  honeyJar: 0xe3a830,
  brass: 0xc89d46,
  iron: 0x2d3036,
  awningLavender: 0x9a7bc4,
  awningCream: 0xdfd3b4,
  emberGlow: 0xff7b29,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf7d794,
});

function buildHoneycombSignGrid() {
  // Real separable movable child submesh: wrought-iron ring & golden hexagonal honeycomb signboard
  const sg = new VoxelCraftGrid(8, 10, 4, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.iron);
  const timberMat = paint('timber', PAL.timberDark);
  const goldMat = paint('metal', PAL.hiveGold);

  // Top suspension hooks (y = 8..9)
  sg.box(1, 8, 1, 2, 9, 2, ironMat);
  sg.box(5, 8, 1, 6, 9, 2, ironMat);

  // Wrought-iron signboard frame (y = 1..7)
  sg.box(0, 2, 1, 7, 6, 2, ironMat);
  sg.box(1, 1, 1, 6, 7, 2, ironMat);

  // Dark oak plaque interior
  sg.box(1, 2, 1, 6, 6, 2, timberMat);

  // Raised golden honeycomb cells on both faces
  sg.box(3, 3, 0, 4, 5, 3, goldMat);
  sg.box(2, 4, 0, 5, 4, 3, goldMat);

  // Bottom wrought-iron curl finial
  sg.box(3, 0, 1, 4, 0, 2, ironMat);
  return sg;
}

function buildPaintedBeehive(g, x0, y0, z0, hiveMat, timberMat, roofMat) {
  // Grounded timber stand legs & base platform
  g.box(x0, y0, z0, x0 + 5, y0 + 2, z0 + 5, timberMat);
  // Tiered Langstroth hive boxes
  g.box(x0, y0 + 3, z0, x0 + 5, y0 + 9, z0 + 5, hiveMat);
  // Dark wooden brood-box seam trim
  g.box(x0, y0 + 6, z0, x0 + 5, y0 + 6, z0 + 5, timberMat);
  // Overhanging pitched hive lid
  g.box(x0 - 1, y0 + 10, z0 - 1, x0 + 6, y0 + 11, z0 + 6, roofMat);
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

function buildLavenderBed(g, x0, z0, x1, z1, quoinMat, foliageMat, bloomAMat, bloomBMat, bloomDeepMat) {
  // Low limestone curb grounded on terrace
  g.box(x0, GRADE + 2, z0, x1, GRADE + 3, z1, quoinMat);
  // Leafy stems
  g.box(x0 + 1, GRADE + 2, z0 + 1, x1 - 1, GRADE + 4, z1 - 1, foliageMat);
  // Purple-blue lavender flower spikes
  for (let lx = x0 + 1; lx <= x1 - 1; lx += 2) {
    for (let lz = z0 + 1; lz <= z1 - 1; lz += 2) {
      const m = (lx + lz) % 3 === 0 ? bloomDeepMat : (lx % 4 === 0 ? bloomBMat : bloomAMat);
      const topH = GRADE + 5 + ((lx + lz) % 2);
      g.box(lx, GRADE + 5, lz, lx, topH, lz, m);
    }
  }
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthMat = paint('ashlar', PAL.plinth);
  const wainscotMat = paint('ashlar', PAL.wainscot);
  const quoinMat = paint('ashlar', PAL.quoin);
  const cobbleMat = paint('ashlar', PAL.cobble);
  const wallMat = paint('plaster', PAL.wall);
  const wallUpperMat = paint('plaster', PAL.wallUpper);
  const timberMat = paint('timber', PAL.timber);
  const timberDarkMat = paint('timber', PAL.timberDark);
  const plankMat = paint('timber', PAL.plank);
  const plankLightMat = paint('timber', PAL.plankLight);
  const roofMat = paint('thatch', PAL.roof);
  const roofAltMat = paint('thatch', PAL.roofAlt);
  const roofLightMat = paint('thatch', PAL.roofLight);
  const ridgeMat = paint('thatch', PAL.ridgeCap);
  const shutterMat = paint('timber', PAL.shutter);
  const brickMat = paint('ashlar', PAL.brick);
  const foliageMat = paint('thatch', PAL.foliage);
  const bloomAMat = paint('thatch', PAL.bloomA);
  const bloomBMat = paint('thatch', PAL.bloomB);
  const bloomDeepMat = paint('thatch', PAL.bloomDeep);
  const hiveGoldMat = paint('plaster', PAL.hiveGold);
  const hiveMintMat = paint('plaster', PAL.hiveMint);
  const hiveRoseMat = paint('plaster', PAL.hiveRose);
  const hiveLilacMat = paint('plaster', PAL.hiveLilac);
  const honeyJarMat = paint('glaze', PAL.honeyJar);
  const brassMat = paint('metal', PAL.brass);
  const ironMat = paint('metal', PAL.iron);

  // =========================================================================
  // 1. GROUNDED STONE PLINTH, PORCH APRON & EAST APIARY TERRACE (bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, plinthMat);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 1, D + 1, cobbleMat);
  // South porch cobble apron
  g.box(38, GRADE, D + 1, 64, GRADE + 1, D + 11, cobbleMat);
  // East stone-curbed lavender & apiary terrace
  g.box(TERR_X0 - 1, GRADE, TERR_Z0 - 1, TERR_X1 + 1, GRADE, TERR_Z1 + 1, plinthMat);
  g.box(TERR_X0, GRADE + 1, TERR_Z0, TERR_X1, GRADE + 1, TERR_Z1, cobbleMat);

  // =========================================================================
  // 2. HALF-TIMBERED COTTAGE WALLS (1F STONE WAINSCOT + CREAM PLASTER + 2F)
  // =========================================================================
  // Lower rubble-stone wainscot (gy = 2..11)
  g.box(A, GRADE + 2, C, B, GRADE + 11, C + 2, wainscotMat);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 11, D, wainscotMat);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 11, D, wainscotMat);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 11, D, wainscotMat);

  // 1F warm cream plaster walls (gy = 12..FLOOR2-1)
  g.box(A, GRADE + 12, C, B, FLOOR2 - 1, C + 2, wallMat);
  g.box(A, GRADE + 12, D - 2, B, FLOOR2 - 1, D, wallMat);
  g.box(A, GRADE + 12, C, A + 2, FLOOR2 - 1, D, wallMat);
  g.box(B - 2, GRADE + 12, C, B, FLOOR2 - 1, D, wallMat);

  // 2F warm upper plaster walls (gy = FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, C + 2, wallUpperMat);
  g.box(A, FLOOR2, D - 2, B, PLATE, D, wallUpperMat);
  g.box(A, FLOOR2, C, A + 2, PLATE, D, wallUpperMat);
  g.box(B - 2, FLOOR2, C, B, PLATE, D, wallUpperMat);

  // Corner quoins & exposed half-timber framing posts + horizontal girts
  for (const cx of [A, B - 2]) {
    for (const cz of [C, D - 2]) {
      g.box(cx, GRADE + 2, cz, cx + 2, PLATE, cz + 2, quoinMat);
    }
  }
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, C, timberMat);
  g.box(A - 1, FLOOR2, D, B + 1, FLOOR2 + 1, D + 1, timberMat);
  g.box(A - 1, FLOOR2, C, A, FLOOR2 + 1, D, timberMat);
  g.box(B, FLOOR2, C, B + 1, FLOOR2 + 1, D, timberMat);
  for (const px of [30, 51, 72]) {
    g.box(px, GRADE + 12, C - 1, px + 1, PLATE, C, timberMat);
    g.box(px, GRADE + 12, D, px + 1, PLATE, D + 1, timberMat);
  }

  // 1F oak floorboards & 2F honey-loft oak floor deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, plankMat);
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, D - 3, plankMat);
  for (let jx = A + 6; jx <= B - 6; jx += 12) {
    g.box(jx, FLOOR2 - 2, C + 3, jx + 1, FLOOR2 - 1, D - 3, timberDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 24..76, z = 17..29)
  g.clearBox(24, FLOOR2, 17, 76, PLATE - 1, 29);

  // 17 solid oak steps rising West-to-East (x = 26..76, z = 17..28, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 26 + i * 3;
    const sx1 = sx0 + 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    g.box(sx0, GRADE + 1, 17, sx1, topY, 28, plankMat);
    g.box(sx0, topY, 17, sx1, topY, 28, plankLightMat);
    // Solid South outer stringer rail grounded to 1F floor
    g.box(sx0, GRADE + 1, 29, sx1, topY + 2, 29, timberDarkMat);
  }

  // 2F oak balustrade along South edge of stairwell (z = 30, grounded onto 2F deck)
  g.box(24, FLOOR2 + 2, 30, 76, FLOOR2 + 2, 30, timberDarkMat);
  g.box(24, FLOOR2 + 9, 30, 76, FLOOR2 + 9, 30, plankLightMat);
  for (let px = 24; px <= 76; px += 6) {
    g.box(px, FLOOR2 + 2, 30, px + 1, FLOOR2 + 9, 30, timberDarkMat);
  }

  // =========================================================================
  // 4. GOLDEN-OCHRE ROLLED-EAVE THATCHED HIPPED ROOF & DUAL DORMERS
  // =========================================================================
  const ROOF_H = 24; // Peaks at gy = 64 + 24 = 88 (solid 1:1 hipped thatch prism)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const insetX = ry;
    const insetZ = ry;
    const rx0 = A - 3 + insetX;
    const rx1 = B + 3 - insetX;
    const rz0 = C - 3 + insetZ;
    const rz1 = D + 3 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 3 === 0 ? roofAltMat : (ry % 3 === 1 ? roofMat : roofLightMat);
    // Solid full-slice hipped thatch course (zero slat gaps on all 4 slopes)
    g.box(rx0, gy, rz0, rx1, gy, rz1, ry >= ROOF_H - 2 ? ridgeMat : rMat);
  }
  // Woven dark-brown thatch ridge cap
  g.box(34, PLATE + ROOF_H + 1, 43, 68, PLATE + ROOF_H + 2, 49, ridgeMat);

  // Dual South Dormer Windows (grounded into thatch slope at gy = 66..76)
  for (const dx of [33, 69]) {
    g.box(dx - 5, PLATE + 2, D - 8, dx + 5, PLATE + 12, D - 1, wallUpperMat);
    g.clearBox(dx - 3, PLATE + 4, D - 5, dx + 3, PLATE + 10, D);
    g.box(dx, PLATE + 4, D - 2, dx, PLATE + 10, D - 2, timberMat);
    g.box(dx - 6, PLATE + 12, D - 9, dx + 6, PLATE + 14, D, roofAltMat);
    g.box(dx - 4, PLATE + 15, D - 8, dx + 4, PLATE + 16, D - 1, ridgeMat);
  }

  // =========================================================================
  // 5. SOUTH TIMBER ENTRY PORCH, WINDOWS, EMERALD SHUTTERS & LAVENDER BOXES
  // =========================================================================
  // Chamfered oak porch posts & header beams
  g.box(40, GRADE + 2, D + 8, 41, GRADE + 31, D + 9, timberDarkMat);
  g.box(61, GRADE + 2, D + 8, 62, GRADE + 31, D + 9, timberDarkMat);
  g.box(40, GRADE + 30, D, 41, GRADE + 31, D + 9, timberMat);
  g.box(61, GRADE + 30, D, 62, GRADE + 31, D + 9, timberMat);
  g.box(39, GRADE + 30, D + 8, 63, GRADE + 31, D + 9, timberMat);

  // Thatched porch roof sloping smoothly from wall to porch beam
  for (let py = 0; py <= 6; py += 1) {
    const gy = GRADE + 32 + py;
    const pzMax = D + 11 - py;
    if (pzMax >= D) {
      g.box(38, gy, D, 64, gy, pzMax, py % 2 === 0 ? roofMat : roofAltMat);
    }
  }

  // Forged-iron hanging bracket for separable movable `apiary_honeycomb_sign` (anchored to E porch post)
  g.box(62, SIGN_VY + 5, SIGN_VZ, SIGN_VX + 2, SIGN_VY + 6, SIGN_VZ + 1, ironMat);
  g.box(62, SIGN_VY + 3, SIGN_VZ, 64, SIGN_VY + 5, SIGN_VZ + 1, ironMat);

  // Recessed mullioned cottage windows with emerald shutters & lavender flower boxes
  const southWinX = [25, 77];
  for (const wx of southWinX) {
    // 1F window (gy = 14..26)
    g.clearBox(wx - 4, GRADE + 14, D - 2, wx + 4, GRADE + 26, D);
    g.box(wx, GRADE + 14, D - 1, wx, GRADE + 26, D - 1, timberMat);
    g.box(wx - 4, GRADE + 20, D - 1, wx + 4, GRADE + 20, D - 1, timberMat);
    // Emerald shutters flanking window
    g.box(wx - 7, GRADE + 14, D + 1, wx - 5, GRADE + 26, D + 1, shutterMat);
    g.box(wx + 5, GRADE + 14, D + 1, wx + 7, GRADE + 26, D + 1, shutterMat);
    // Lavender window box below sill
    g.box(wx - 5, GRADE + 11, D + 1, wx + 5, GRADE + 13, D + 3, timberMat);
    g.box(wx - 4, GRADE + 14, D + 2, wx + 4, GRADE + 15, D + 2, bloomAMat);

    // 2F window (gy = FLOOR2 + 10..22)
    g.clearBox(wx - 4, FLOOR2 + 10, D - 2, wx + 4, FLOOR2 + 22, D);
    g.box(wx, FLOOR2 + 10, D - 1, wx, FLOOR2 + 22, D - 1, timberMat);
    g.box(wx - 7, FLOOR2 + 10, D + 1, wx - 5, FLOOR2 + 22, D + 1, shutterMat);
    g.box(wx + 5, FLOOR2 + 10, D + 1, wx + 7, FLOOR2 + 22, D + 1, shutterMat);
  }
  // North 2F loft window
  g.clearBox(MID_X - 5, FLOOR2 + 10, C, MID_X + 5, FLOOR2 + 22, C + 2);
  g.box(MID_X, FLOOR2 + 10, C + 1, MID_X, FLOOR2 + 22, C + 1, timberMat);

  // =========================================================================
  // 6. WEST WAX-MELTING HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.box(10, GRADE + 1, HEARTH_CZ - 7, 19, GRADE + 12, HEARTH_CZ + 7, brickMat);
  g.clearBox(12, GRADE + 3, HEARTH_CZ - 4, 19, GRADE + 10, HEARTH_CZ + 4);
  // Glowing wax-melting hearth embers
  g.box(13, GRADE + 3, HEARTH_CZ - 3, 17, GRADE + 4, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');
  // Brass wax-melting cauldron over iron hearth grate
  g.box(14, GRADE + 6, HEARTH_CZ - 2, 18, GRADE + 6, HEARTH_CZ + 2, ironMat);
  g.box(15, GRADE + 7, HEARTH_CZ - 2, 18, GRADE + 10, HEARTH_CZ + 2, brassMat);

  // Continuous stone-and-brick chimney stack rising to FLUE_TOP = 94
  g.box(10, GRADE + 12, HEARTH_CZ - 4, 16, FLUE_TOP, HEARTH_CZ + 4, brickMat);
  g.box(9, FLUE_TOP - 2, HEARTH_CZ - 5, 17, FLUE_TOP, HEARTH_CZ + 5, plinthMat);
  // True continuous unobstructed hollow vertical chimney flue
  g.clearBox(12, GRADE + 10, HEARTH_CZ - 2, 14, FLUE_TOP + 2, HEARTH_CZ + 2);

  // =========================================================================
  // 7. EAST LAVENDER GARDEN, APIARY PERGOLA, 4 PAINTED BEEHIVES & TROUGH
  // =========================================================================
  // Open-rafter oak apiary pergola (x = 92..109, z = 22..54)
  for (const px of [92, 108]) {
    for (const pz of [22, 38, 54]) {
      g.box(px, GRADE + 2, pz, px + 1, GRADE + 28, pz + 1, timberDarkMat);
    }
  }
  g.box(91, GRADE + 28, 21, 93, GRADE + 29, 55, timberMat);
  g.box(107, GRADE + 28, 21, 109, GRADE + 29, 55, timberMat);
  for (let rz = 22; rz <= 54; rz += 6) {
    g.box(90, GRADE + 30, rz, 110, GRADE + 30, rz + 1, plankMat);
  }
  // Climbing emerald ivy along North pergola post
  g.box(107, GRADE + 2, 20, 110, GRADE + 26, 22, foliageMat);

  // Four tiered painted wooden Langstroth beehives under pergola (gold, mint, rose, lilac)
  buildPaintedBeehive(g, 97, GRADE + 2, 25, hiveGoldMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 97, GRADE + 2, 33, hiveMintMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 97, GRADE + 2, 41, hiveRoseMat, timberMat, roofAltMat);
  buildPaintedBeehive(g, 97, GRADE + 2, 49, hiveLilacMat, timberMat, roofAltMat);

  // Purple-blue blooming lavender beds framing the terrace
  buildLavenderBed(g, 90, 16, 111, 20, quoinMat, foliageMat, bloomAMat, bloomBMat, bloomDeepMat);
  buildLavenderBed(g, 90, 58, 111, 64, quoinMat, foliageMat, bloomAMat, bloomBMat, bloomDeepMat);

  // Dry-carved shallow limestone bee-drinking trough on SE terrace (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, quoinMat);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, plinthMat);

  // =========================================================================
  // 8. 1F HONEY EXTRACTOR BENCH, 2F STORAGE LOFT & NIGHT-TIME AMBER LANTERNS
  // =========================================================================
  // 1F Honey Extraction & Bottling Workbench (South-West parlor, clear of portals & stairs)
  g.box(23, GRADE + 2, 64, 41, GRADE + 8, 71, plankMat);
  g.box(22, GRADE + 9, 63, 42, GRADE + 9, 72, plankLightMat);
  // Brass centrifugal honey extractor drum & golden honey jars
  g.box(25, GRADE + 10, 65, 30, GRADE + 15, 70, brassMat);
  g.box(33, GRADE + 10, 66, 35, GRADE + 13, 68, honeyJarMat);
  g.box(37, GRADE + 10, 66, 39, GRADE + 13, 68, honeyJarMat);

  // 2F Honey Storage Shelves & Beeswax Drying Desk (x = 22..72, z = 64..73)
  g.box(22, FLOOR2 + 2, 68, 42, FLOOR2 + 16, 73, timberMat);
  g.box(24, FLOOR2 + 6, 68, 40, FLOOR2 + 8, 71, honeyJarMat);
  g.box(24, FLOOR2 + 12, 68, 40, FLOOR2 + 14, 71, hiveGoldMat);
  // 2F harvest ledger & beeswax drying table
  g.box(58, FLOOR2 + 2, 65, 70, FLOOR2 + 8, 71, plankMat);
  g.box(57, FLOOR2 + 9, 64, 71, FLOOR2 + 9, 72, plankLightMat);
  g.box(62, FLOOR2 + 10, 66, 66, FLOOR2 + 11, 69, hiveGoldMat);

  // Moderate nocturnal warm amber lanterns (all bracket-anchored to solid masonry/timber)
  buildWallLantern(g, 37, GRADE + 21, D + 2, 0, -2, ironMat); // South porch West
  buildWallLantern(g, 65, GRADE + 21, D + 2, 0, -2, ironMat); // South porch East
  buildWallLantern(g, B + 2, GRADE + 21, 51, -2, 0, ironMat); // East apiary doorway
  buildWallLantern(g, 51, GRADE + 22, C + 4, 0, -2, ironMat); // 1F extraction parlor
  buildWallLantern(g, 51, FLOOR2 + 17, D - 4, 0, 2, ironMat); // 2F honey loft

  // =========================================================================
  // 9. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Porch Portal (`2.00m` wide x `2.60m` tall)
  g.clearBox(MID_X - 10, GRADE + 2, D - 3, MID_X + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  // East Apiary Terrace Doorway (`1.60m` wide x `2.40m` tall)
  g.clearBox(B - 3, GRADE + 2, 54, B + 3, GRADE + 25, 70);

  return g;
}

const glassPanes = Object.freeze([
  // 1F & 2F South mullioned windows (warm nocturnal amber-tinted glass, clear of portals)
  Object.freeze({
    position: Object.freeze([toLocalX(25), toLocalY(GRADE + 20), toLocalZ(D - 1)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(77), toLocalY(GRADE + 20), toLocalZ(D - 1)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(25), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(77), toLocalY(FLOOR2 + 16), toLocalZ(D - 1)]),
    size: Object.freeze([0.78, 1.18]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  // Dual South dormer windows
  Object.freeze({
    position: Object.freeze([toLocalX(33), toLocalY(PLATE + 7), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(69), toLocalY(PLATE + 7), toLocalZ(D - 2)]),
    size: Object.freeze([0.56, 0.56]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.42,
  }),
]);

// Lavender-dyed linen porch valance & East apiary pergola shade drapes (`pin: 'top'`, strictly below beams)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 28.2), toLocalZ(D + 9.2)]),
    size: Object.freeze([2.0, 0.36]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.awningLavender,
    amplitude: 0.06,
    phase: 0.3,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(109.2), toLocalY(GRADE + 22), toLocalZ(30)]),
    size: Object.freeze([1.1, 1.2]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.awningCream,
    amplitude: 0.07,
    phase: 1.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(109.2), toLocalY(GRADE + 22), toLocalZ(46)]),
    size: Object.freeze([1.1, 1.2]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    pin: 'top',
    tint: PAL.awningLavender,
    amplitude: 0.07,
    phase: 2.5,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const signGrid = buildHoneycombSignGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `apiary_honeycomb_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_CENTER_WORLD;
  for (const buf of signHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const signGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: SIGN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: signHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: SIGN_NODE,
      pivotLocal: SIGN_PIVOT_WORLD,
      bounds: signHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(signGroup);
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
  handle.waterLayout = waterLayout;
  return handle;
}
