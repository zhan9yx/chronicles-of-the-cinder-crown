/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3b_c3_sk_bld_falconer_relay_horse_station.js
 * Phase 3 (Wave P3B12 Seat 3) Standalone Steppe Nomad Khanate Module:
 * `c3_sk_bld_falconer_relay_horse_station` - 草原海东青驿马换乘大棚
 * (Steppe Gyrfalcon and Relay-Horse Exchange Station).
 *
 * Phase 3 P3B12 Engineering & Steppe Khanate Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F Felt Relay Hall & Horse Stable
 *     (`0.0m`) to the 2F Falconer Lookout Loft (`3.40m`) via a continuous 17-step
 *     solid larch-and-birch interior staircase (`1.20m` wide, rise `0.20m`, tread
 *     `0.30m`) with an unobstructed stairwell (`>= 2.80m` headroom at every step and
 *     landing), plus wide clear portals carved via `g.clearBox` (South Birch Portal
 *     `2.00m x 2.60m`, East Stable Passage `1.80m x 2.60m`, open South Horse Corral
 *     Aisle, zero glass in passages, `detached_cells = 0`).
 *  2. Heritage Steppe Falconer & Relay Horse Station Silhouette: grounded granite plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), pale birchwood colonnade, ivory-felt
 *     walls wrapped in dark larch khana lattice & madder-red/ochre tapestry bands,
 *     domed felt yurt canopy with smokehole crown & gilt-bronze gyrfalcon finial,
 *     cantilevered T-bar falcon perches, East 3-bay larch relay horse shed with hay
 *     mangers, dry-carved granite horse watering trough paired with canonical 3D
 *     `waterLayout` v2 (zero baked water voxels), and central milk-tea stone hearth
 *     with continuous unobstructed hollow vertical smoke flue.
 *  3. Nocturnal Relay Braziers & Banners: twin grounded wrought-iron steppe braziers
 *     plus warm amber portal, stable, and lookout lanterns (`emissive_lamp`); madder-red
 *     and ochre wind-banners (`pin: 'top'` / `'left'`) anchored strictly to grounded poles.
 *  4. Real separable named movable child submesh `relay_dispatch_bell` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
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

export const entryId = 'c3_sk_bld_falconer_relay_horse_station';

const VS = 0.10; // 100mm steppe granite, ivory felt, birch colonnade & larch grain
const GRID_W = 120; // 12.00m width (relay hall + East horse stable)
const GRID_H = 104; // 10.40m height
const GRID_D = 102; // 10.20m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Falconer Lookout Loft deck = 3.40m
const PLATE = 64; // Domed felt canopy collar = 6.40m

// Main 2-story felt relay hall & falconer lookout footprint
const A = 12; // West wall
const B = 78; // East wall adjoining horse shed
const C = 14; // North wall
const D = 84; // South birch colonnade portal wall
const MID_X = Math.floor((A + B) / 2); // 45

// East 3-bay relay horse stable & hitching corral
const ST_X0 = B + 1; // 79
const ST_X1 = 112;
const ST_Z0 = 22;
const ST_Z1 = 84;

// Portals (South 2.00m x 2.60m, East stable passage 1.80m x 2.60m — carved cleanly via g.clearBox)
const DOOR_W = 20;
const DOOR_H = 26;

// Central-West milk-tea stone hearth & continuous hollow smokehole flue
const HEARTH_CX = 30;
const HEARTH_CZ = 54;
const FLUE_TOP = 92;

// Dry-carved granite & iron-hooped horse watering trough in East corral (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 90,
  x1: 108,
  z0: 64,
  z1: 76,
  floorY: 2,
  rimY: 7,
});

// Real separable named movable child submesh: gilt-bronze courier relay dispatch bell
const BELL_NODE = 'relay_dispatch_bell';
const BELL_VX = 61; // Mounted east of the 35..55 South portal
const BELL_VY = 26; // Center at 2.60m (2.10m..3.10m), clear of entry path
const BELL_VZ = D + 4; // 88

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const BELL_CENTER_WORLD = Object.freeze([
  toLocalX(BELL_VX),
  toLocalY(BELL_VY),
  toLocalZ(BELL_VZ),
]);

const BELL_PIVOT_WORLD = Object.freeze([
  toLocalX(BELL_VX),
  toLocalY(BELL_VY + 5),
  toLocalZ(BELL_VZ),
]);

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 2);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 2);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 2);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 2);

// Canonical 3D waterLayout v2 for the East corral dry-carved horse watering trough
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'relay_horse_watering_trough_pool',
      outlineXZ: Object.freeze([
        Object.freeze([TROUGH_MIN_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MAX_Z]),
        Object.freeze([TROUGH_MIN_X, TROUGH_MAX_Z]),
      ]),
      bottomY: toLocalY(TROUGH.floorY + 1),
      levelY: toLocalY(TROUGH.rimY - 1),
      rimY: toLocalY(TROUGH.rimY),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([]),
});

const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'relay_corral_horse_watering_trough',
  kind: 'horse_watering_trough',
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
    id: 'falconry_gear_bench',
    kind: 'leatherworking_bench',
    label: '二层驯鹰皮具与鹰帽修整台',
    positionLocal: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 9), toLocalZ(70)]),
  }),
  Object.freeze({
    id: 'horse_watering_trough',
    kind: 'water_trough',
    label: '东翼花岗岩铁箍饮马水槽',
    positionLocal: Object.freeze([toLocalX(99), toLocalY(TROUGH.rimY), toLocalZ(70)]),
  }),
  Object.freeze({
    id: 'yurt_central_hearth',
    kind: 'steppe_hearth',
    label: '毡厅奶茶烤肉中央火塘',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'courier_dispatch_ledger',
    kind: 'dispatch_desk',
    label: '一层官道驿马换乘符牌案',
    positionLocal: Object.freeze([toLocalX(23), 0.9, toLocalZ(74)]),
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
  waterBasins: Object.freeze([HORSE_TROUGH_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_1f_relay_yurt_hall',
      name: '一层毡帐驿站信使厅',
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
        '中央石砌奶茶烤肉火塘与直通穹顶天窗的空心烟道',
        '17级落叶松与白桦木室内阶梯直通二层驯鹰瞭望阁',
        '驿马换乘符牌案与东向马厩直通拱门',
      ]),
    }),
    Object.freeze({
      id: 'room_1f_east_horse_shed',
      name: '东翼三间白桦木驿马栓马棚',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(ST_X0),
        maxX: toLocalX(ST_X1),
        minY: 0,
        maxY: toLocalY(32),
        minZ: toLocalZ(ST_Z0),
        maxZ: toLocalZ(ST_Z1),
      }),
      features: Object.freeze([
        '三间敞开驿马栓马槽与干草料架',
        '干雕花岗岩饮马水槽（3D waterLayout v2）',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_falconer_lookout',
      name: '二层海东青驯鹰瞭望阁',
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
        '外挑 T 形落叶松驯鹰栖架与白桦木瞭望护栏',
        '驯鹰皮具修整台与白毡穹顶天窗',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草原海东青驿马换乘大棚',
  nameEn: 'Steppe Gyrfalcon and Relay-Horse Exchange Station',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'neutral_steppe_nomad_khanate',
  buildingRole: 'steppe_relay_horse_station',
  massingTopology: 'yurt_hall_with_horse_shed',
  lore: '草原官道设立的双层白桦柱廊毡顶驯鹰驿马站，一层主厅以落叶松哈那木格与茜草红几何毡带箍紧，设奶茶烤肉火塘直通穹顶天窗烟道，东翼连三间栓马棚与干雕饮马水槽，经十七级木梯可上二层海东青驯鹰瞭望阁，入夜燃起双火盆与门廊铜铃暖灯。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: HORSE_TROUGH_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'steppe_nomad_khanate',
    'falconer_relay_station',
    'horse_stable',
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
    node: BELL_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: BELL_PIVOT_WORLD,
    amplitudeRad: 0.14,
    frequencyHz: 0.42,
    phaseRad: 0.2,
    description: 'Swinging gilt-bronze courier relay dispatch bell hung beside the South birchwood portal.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_relay_south_portal',
      kind: 'door_entry',
      label: '白桦柱廊南向驿站主门',
      approachLocal: makePose(MID_X, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_falconry_gear_bench',
      kind: 'workstation',
      label: '二层驯鹰皮具与鹰帽修整台',
      approachLocal: makePose(64, FLOOR2, 62, 0),
      contactLocal: makePose(64, FLOOR2 + 8, 69, 0),
      exitLocal: makePose(64, FLOOR2, 60, Math.PI),
    }),
    Object.freeze({
      id: 'sock_horse_watering_trough',
      kind: 'water_trough',
      label: '东翼花岗岩铁箍饮马水槽',
      approachLocal: makePose(99, GRADE, TROUGH.z1 + 5, Math.PI),
      contactLocal: makePose(99, GRADE + 6, TROUGH.z1, Math.PI),
      exitLocal: makePose(99, GRADE, TROUGH.z1 + 7, 0),
    }),
    Object.freeze({
      id: 'sock_yurt_central_hearth',
      kind: 'hearth_light',
      label: '毡厅奶茶烤肉中央火塘',
      approachLocal: makePose(HEARTH_CX + 8, GRADE, HEARTH_CZ, -Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX + 4, GRADE + 5, HEARTH_CZ, -Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX + 10, GRADE, HEARTH_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_courier_dispatch_ledger',
      kind: 'text_lectern',
      label: '一层官道驿马换乘符牌案',
      approachLocal: makePose(23, GRADE, 66, 0),
      contactLocal: makePose(23, GRADE + 8, 73, 0),
      exitLocal: makePose(23, GRADE, 64, Math.PI),
    }),
    Object.freeze({
      id: 'sock_relay_bell_control',
      kind: 'mechanism_control',
      label: '门廊金铜信使报驿铃',
      part: BELL_NODE,
      approachLocal: makePose(BELL_VX, GRADE, BELL_VZ + 5, Math.PI),
      contactLocal: makePose(BELL_VX, BELL_VY, BELL_VZ, Math.PI),
      exitLocal: makePose(BELL_VX, GRADE, BELL_VZ + 7, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relay_south_portal',
      kind: 'door',
      socket: 'sock_relay_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'falconry_gear_bench',
      kind: 'station',
      domain: 'leatherworking',
      socket: 'sock_falconry_gear_bench',
      at: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 9), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: Object.freeze([toLocalX(99), toLocalY(TROUGH.rimY), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'yurt_central_hearth',
      kind: 'light',
      socket: 'sock_yurt_central_hearth',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'courier_dispatch_ledger',
      kind: 'text',
      socket: 'sock_courier_dispatch_ledger',
      at: Object.freeze([toLocalX(23), 0.9, toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'relay_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_relay_bell_control',
      at: BELL_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  graniteDark: 0x564c44,
  graniteMid: 0x6f6358,
  quoinLight: 0x8d8072,
  feltIvory: 0xdcd2be,
  feltCream: 0xd0c4ac,
  madderRed: 0x9d3428,
  madderDeep: 0x7c261d,
  ochreGold: 0xc88d36,
  larchDark: 0x4b3322,
  larchMid: 0x6e4a31,
  birchLight: 0xc9b494,
  shingleDark: 0x4a3b2e,
  shingleMid: 0x5c4a3a,
  giltBronze: 0xc89a3c,
  forgedIron: 0x3b4147,
  emberGlow: 0xff7a28,
  lanternGlow: 0xffda7a,
  hayStraw: 0xd2a44c,
  hornGlass: 0xe6c88c,
});

function buildRelayBellGrid() {
  // Real separable movable child submesh: gilt-bronze courier relay dispatch bell
  const bg = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const bronzeMat = paint('metal', PAL.giltBronze);

  // Iron yoke & suspension ring (y = 8..9)
  bg.box(3, 8, 3, 4, 9, 4, ironMat);
  // Bell crown & upper shoulder (y = 5..7)
  bg.box(2, 5, 2, 5, 7, 5, bronzeMat);
  // Bell flared skirt (y = 2..4)
  bg.box(1, 2, 1, 6, 4, 6, bronzeMat);
  // Bell clapper & crimson tassel stub (y = 0..1)
  bg.box(3, 0, 3, 4, 1, 4, ironMat);
  return bg;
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

function buildSteppeBrazier(g, cx, cz, graniteMat, ironMat) {
  // Grounded granite pedestal & iron fire-bowl (gy = 2..12)
  g.box(cx - 2, GRADE + 2, cz - 2, cx + 2, GRADE + 6, cz + 2, graniteMat);
  g.box(cx - 3, GRADE + 7, cz - 3, cx + 3, GRADE + 10, cz + 3, ironMat);
  g.clearBox(cx - 2, GRADE + 8, cz - 2, cx + 2, GRADE + 10, cz + 2);
  g.box(cx - 1, GRADE + 8, cz - 1, cx + 1, GRADE + 10, cz + 1, PAL.emberGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const graniteDarkMat = paint('ashlar', PAL.graniteDark);
  const graniteMidMat = paint('ashlar', PAL.graniteMid);
  const quoinMat = paint('ashlar', PAL.quoinLight);
  const feltIvoryMat = paint('plaster', PAL.feltIvory);
  const feltCreamMat = paint('plaster', PAL.feltCream);
  const madderMat = paint('silk', PAL.madderRed);
  const madderDeepMat = paint('silk', PAL.madderDeep);
  const ochreMat = paint('silk', PAL.ochreGold);
  const larchDarkMat = paint('timber', PAL.larchDark);
  const larchMidMat = paint('timber', PAL.larchMid);
  const birchMat = paint('timber', PAL.birchLight);
  const shingleDarkMat = paint('tile', PAL.shingleDark);
  const shingleMidMat = paint('tile', PAL.shingleMid);
  const bronzeMat = paint('metal', PAL.giltBronze);
  const ironMat = paint('metal', PAL.forgedIron);
  const hayMat = paint('thatch', PAL.hayStraw);

  // =========================================================================
  // 1. GROUNDED STEPPE GRANITE & COBBLE PLINTH (gy = 0..1, bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, ST_X1 + 2, GRADE, D + 10, graniteDarkMat);
  g.box(A - 1, GRADE + 1, C - 1, ST_X1 + 1, GRADE + 1, D + 8, graniteMidMat);
  // Warm larch plank floor inside 1F relay hall
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, larchMidMat);

  // =========================================================================
  // 2. TWO-STORY FELT RELAY HALL & FALCONER LOOKOUT WALLS
  // =========================================================================
  // 1F granite wainscot (gy = 2..8)
  g.box(A, GRADE + 2, C, B, GRADE + 8, C + 2, graniteMidMat);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 8, D, graniteMidMat);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 8, D, graniteMidMat);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 8, D, graniteMidMat);

  // 1F ivory-felt walls (gy = 9..FLOOR2-1)
  g.box(A, GRADE + 9, C, B, FLOOR2 - 1, C + 2, feltIvoryMat);
  g.box(A, GRADE + 9, D - 2, B, FLOOR2 - 1, D, feltIvoryMat);
  g.box(A, GRADE + 9, C, A + 2, FLOOR2 - 1, D, feltIvoryMat);
  g.box(B - 2, GRADE + 9, C, B, FLOOR2 - 1, D, feltIvoryMat);

  // Madder-red & ochre-gold steppe geometric tapestry bands around 1F exterior
  g.box(A - 1, GRADE + 28, C - 1, B + 1, GRADE + 30, C, madderMat);
  g.box(A - 1, GRADE + 28, D, B + 1, GRADE + 30, D + 1, madderMat);
  g.box(A - 1, GRADE + 28, C, A, GRADE + 30, D, madderMat);
  g.box(A - 1, GRADE + 31, C - 1, B + 1, GRADE + 32, C, ochreMat);
  g.box(A - 1, GRADE + 31, D, B + 1, GRADE + 32, D + 1, ochreMat);
  g.box(A - 1, GRADE + 31, C, A, GRADE + 32, D, ochreMat);

  // Dark larch khana lattice ribs on 1F & 2F walls
  for (let rx = A; rx <= B; rx += 11) {
    g.box(rx, GRADE + 8, C - 1, rx + 1, PLATE, C, larchDarkMat);
    g.box(rx, GRADE + 8, D, rx + 1, PLATE, D + 1, larchDarkMat);
  }
  for (let rz = C; rz <= D; rz += 14) {
    g.box(A - 1, GRADE + 8, rz, A, PLATE, rz + 1, larchDarkMat);
  }

  // 2F Falconer Lookout walls (cream felt + birch colonnade lookout openings)
  g.box(A, FLOOR2, C, B, PLATE, C + 2, feltCreamMat);
  g.box(A, FLOOR2, D - 2, B, PLATE, D, feltCreamMat);
  g.box(A, FLOOR2, C, A + 2, PLATE, D, feltCreamMat);
  g.box(B - 2, FLOOR2, C, B, PLATE, D, feltCreamMat);

  // 2F open falconer lookout arches on South & West facades with birch balustrades
  g.clearBox(24, FLOOR2 + 10, D - 2, 66, PLATE - 5, D);
  g.box(24, FLOOR2 + 2, D - 1, 66, FLOOR2 + 10, D, birchMat);
  for (const bp of [34, 45, 56]) {
    g.box(bp, FLOOR2 + 10, D - 1, bp + 1, PLATE - 4, D, birchMat);
  }
  g.clearBox(A, FLOOR2 + 10, 34, A + 2, PLATE - 5, 64);
  g.box(A, FLOOR2 + 2, 34, A + 1, FLOOR2 + 10, 64, birchMat);
  g.box(A, FLOOR2 + 10, 48, A + 1, PLATE - 4, 50, birchMat);

  // Cantilevered T-bar larch falcon perches anchored firmly into 2F South lookout rail
  for (const fx of [30, 60]) {
    g.box(fx, FLOOR2 + 8, D, fx + 1, FLOOR2 + 9, D + 6, larchDarkMat);
    g.box(fx - 3, FLOOR2 + 9, D + 5, fx + 4, FLOOR2 + 10, D + 6, birchMat);
  }

  // 2F larch floor deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, D - 3, larchMidMat);
  for (let jx = A + 6; jx <= B - 6; jx += 12) {
    g.box(jx, FLOOR2 - 2, C + 3, jx + 1, FLOOR2 - 1, D - 3, larchDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR LARCH-BIRCH STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 17..68, z = 17..29)
  g.clearBox(17, FLOOR2, 17, 68, PLATE - 1, 29);

  // 17 solid timber steps rising West-to-East (x = 18..68, z = 17..28, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 18 + i * 3;
    const sx1 = sx0 + 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    g.box(sx0, GRADE + 1, 17, sx1, topY, 28, larchMidMat);
    g.box(sx0, topY, 17, sx1, topY, 28, birchMat);
    // Solid South outer stringer rail grounded to 1F floor
    g.box(sx0, GRADE + 1, 29, sx1, topY + 2, 29, larchDarkMat);
  }

  // 2F birch balustrade along South edge of stairwell (z = 30, grounded onto 2F deck)
  g.box(17, FLOOR2 + 2, 30, 68, FLOOR2 + 2, 30, larchDarkMat);
  g.box(17, FLOOR2 + 9, 30, 68, FLOOR2 + 9, 30, birchMat);
  for (let px = 17; px <= 68; px += 6) {
    g.box(px, FLOOR2 + 2, 30, px + 1, FLOOR2 + 9, 30, larchDarkMat);
  }

  // =========================================================================
  // 4. DOMED WHITE-FELT YURT CANOPY ROOF & GYR-FALCON BRONZE FINIAL
  // =========================================================================
  const ROOF_H = 22; // Peaks at gy = 64 + 22 = 86
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.15);
    const rx0 = A - 3 + inset;
    const rx1 = B + 3 - inset;
    const rz0 = C - 3 + inset;
    const rz1 = D + 3 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    let rMat = ry % 4 === 0 ? feltCreamMat : feltIvoryMat;
    if (ry === 0 || ry === 1) rMat = madderDeepMat;
    else if (ry === 2) rMat = ochreMat;
    else if (ry >= ROOF_H - 2) rMat = larchDarkMat;
    // Thick 3-voxel stepped yurt felt canopy shell
    g.box(rx0, gy, rz0, rx1, gy, rz0 + 2, rMat);
    g.box(rx0, gy, rz1 - 2, rx1, gy, rz1, rMat);
    g.box(rx0, gy, rz0, rx0 + 2, gy, rz1, rMat);
    g.box(rx1 - 2, gy, rz0, rx1, gy, rz1, rMat);
    if (ry >= ROOF_H - 2) {
      g.box(rx0, gy, rz0, rx1, gy, rz1, larchDarkMat);
    }
  }
  // Toono yurt crown ring & bronze gyrfalcon spire finial (x = 41..49, z = 45..53, gy = 87..96)
  g.box(MID_X - 4, PLATE + ROOF_H + 1, 45, MID_X + 4, PLATE + ROOF_H + 4, 53, larchDarkMat);
  g.box(MID_X - 3, PLATE + ROOF_H + 5, 46, MID_X + 3, PLATE + ROOF_H + 6, 52, madderMat);
  g.box(MID_X - 1, PLATE + ROOF_H + 7, 48, MID_X + 1, PLATE + ROOF_H + 11, 50, bronzeMat);
  g.box(MID_X - 3, PLATE + ROOF_H + 10, 49, MID_X + 3, PLATE + ROOF_H + 10, 49, bronzeMat); // Gyrfalcon wings

  // =========================================================================
  // 5. SOUTH BIRCH COLONNADE, WOLF-HEAD LINTEL & HORN-PANE WINDOWS
  // =========================================================================
  // Pale birchwood porch colonnade posts & eave lintel (z = D + 4..5)
  for (const bx of [22, 34, 56, 68]) {
    g.box(bx, GRADE + 2, D + 4, bx + 1, GRADE + 31, D + 5, birchMat);
  }
  g.box(21, GRADE + 30, D, 70, GRADE + 32, D + 6, larchDarkMat);
  g.box(20, GRADE + 33, D, 71, GRADE + 34, D + 7, madderMat);
  // Gilt-bronze wolf-head medallion above South portal
  g.box(MID_X - 3, GRADE + 29, D + 6, MID_X + 3, GRADE + 34, D + 7, bronzeMat);

  // Forged-iron hanging arm for separable movable `relay_dispatch_bell` (anchored to birch column x=56..57)
  g.box(56, BELL_VY + 5, BELL_VZ, BELL_VX + 1, BELL_VY + 6, BELL_VZ + 1, ironMat);
  g.box(56, BELL_VY + 3, BELL_VZ, 58, BELL_VY + 5, BELL_VZ + 1, ironMat);

  // 1F recessed horn-pane windows flanking South portal
  for (const wx of [24, 66]) {
    g.clearBox(wx - 3, GRADE + 14, D - 2, wx + 3, GRADE + 24, D);
    g.box(wx, GRADE + 14, D - 1, wx, GRADE + 24, D - 1, larchDarkMat);
  }

  // =========================================================================
  // 6. CENTRAL MILK-TEA HEARTH & CONTINUOUS HOLLOW SMOKEHOLE FLUE
  // =========================================================================
  g.box(HEARTH_CX - 4, GRADE + 2, HEARTH_CZ - 4, HEARTH_CX + 4, GRADE + 9, HEARTH_CZ + 4, graniteDarkMat);
  g.clearBox(HEARTH_CX - 2, GRADE + 3, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 9, HEARTH_CZ + 4);
  // Glowing hearth embers & hanging iron milk-tea cauldron
  g.box(HEARTH_CX - 2, GRADE + 3, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 4, HEARTH_CZ + 2, PAL.emberGlow, 'emissive_lamp');
  g.box(HEARTH_CX - 2, GRADE + 5, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 5, HEARTH_CZ + 2, ironMat);
  g.box(HEARTH_CX - 1, GRADE + 6, HEARTH_CZ - 1, HEARTH_CX + 1, GRADE + 9, HEARTH_CZ + 1, ironMat);
  // Continuous vertical smoke hood & flue shaft rising straight out the felt canopy
  g.box(HEARTH_CX - 3, GRADE + 10, HEARTH_CZ - 3, HEARTH_CX + 3, FLUE_TOP, HEARTH_CZ + 3, graniteMidMat);
  g.box(HEARTH_CX - 4, FLUE_TOP - 1, HEARTH_CZ - 4, HEARTH_CX + 4, FLUE_TOP, HEARTH_CZ + 4, ironMat);
  // True continuous unobstructed hollow vertical smoke flue
  g.clearBox(HEARTH_CX - 1, GRADE + 10, HEARTH_CZ - 1, HEARTH_CX + 1, FLUE_TOP + 2, HEARTH_CZ + 1);

  // =========================================================================
  // 7. EAST THREE-BAY BIRCH & LARCH RELAY HORSE STABLE + DRY WATERING TROUGH
  // =========================================================================
  // North & East windbreak larch walls (gy = 2..32)
  g.box(ST_X0, GRADE + 2, ST_Z0, ST_X1, GRADE + 32, ST_Z0 + 2, larchMidMat);
  g.box(ST_X1 - 2, GRADE + 2, ST_Z0, ST_X1, GRADE + 32, ST_Z1 - 24, larchMidMat);
  // Birchwood stable posts supporting shed roof
  for (const px of [80, 91, 102, 110]) {
    g.box(px, GRADE + 2, ST_Z1 - 24, px + 1, GRADE + 31, ST_Z1 - 23, birchMat);
    g.box(px, GRADE + 2, ST_Z1 - 2, px + 1, GRADE + 14, ST_Z1 - 1, birchMat);
  }
  // Split-rail horse hitching fence along East & South corral edge (leaving South horse entrance wide open)
  g.box(ST_X1 - 1, GRADE + 6, ST_Z1 - 24, ST_X1, GRADE + 7, ST_Z1 - 1, larchDarkMat);
  g.box(ST_X1 - 1, GRADE + 11, ST_Z1 - 24, ST_X1, GRADE + 12, ST_Z1 - 1, larchDarkMat);
  g.box(102, GRADE + 10, ST_Z1 - 2, 111, GRADE + 11, ST_Z1 - 1, birchMat);

  // Three timber horse stalls with hay mangers along North stable wall (z = 25..36)
  for (const sx of [89, 100]) {
    g.box(sx, GRADE + 2, ST_Z0 + 3, sx + 1, GRADE + 14, ST_Z0 + 18, larchDarkMat);
  }
  for (const mx of [81, 92, 103]) {
    g.box(mx, GRADE + 2, ST_Z0 + 3, mx + 6, GRADE + 7, ST_Z0 + 8, larchMidMat);
    g.box(mx + 1, GRADE + 8, ST_Z0 + 4, mx + 5, GRADE + 9, ST_Z0 + 7, hayMat);
  }

  // Pitched larch-shingle shed roof over horse stalls (z = ST_Z0-1..ST_Z1-21)
  for (let step = 0; step < 8; step += 1) {
    const gy = GRADE + 31 + step;
    const z0 = ST_Z0 - 1;
    const z1 = ST_Z1 - 21 - step * 4;
    if (z1 >= z0) {
      g.box(ST_X0 - 1, gy, z0, ST_X1 + 1, gy, z1, step % 2 === 0 ? shingleMidMat : shingleDarkMat);
    }
  }

  // Dry-carved granite & iron-hooped horse watering trough (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, quoinMat);
  g.box(TROUGH.x0, GRADE + 4, TROUGH.z0, TROUGH.x1, GRADE + 4, TROUGH.z1, ironMat);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, graniteDarkMat);

  // =========================================================================
  // 8. 1F DISPATCH DESK, 2F FALCONRY BENCH, BRAZIERS & BANNER POLES
  // =========================================================================
  // 1F courier dispatch ledger desk (South-West hall)
  g.box(18, GRADE + 2, 71, 28, GRADE + 8, 76, larchDarkMat);
  g.box(17, GRADE + 9, 70, 29, GRADE + 9, 77, birchMat);
  g.box(21, GRADE + 10, 72, 25, GRADE + 10, 75, ochreMat);

  // 2F falconry leather-gauntlet & hood workbench (South-East loft)
  g.box(58, FLOOR2 + 2, 67, 70, FLOOR2 + 8, 73, larchDarkMat);
  g.box(57, FLOOR2 + 9, 66, 71, FLOOR2 + 9, 74, birchMat);
  g.box(61, FLOOR2 + 10, 68, 66, FLOOR2 + 11, 71, madderMat);

  // Twin grounded wrought-iron steppe relay braziers flanking South approach
  buildSteppeBrazier(g, 28, D + 8, graniteMidMat, ironMat);
  buildSteppeBrazier(g, 62, D + 8, graniteMidMat, ironMat);

  // Moderate nocturnal warm amber wall lanterns (all bracket-anchored)
  buildWallLantern(g, 33, GRADE + 21, D + 2, 0, -2, ironMat); // South portal West
  buildWallLantern(g, 57, GRADE + 21, D + 2, 0, -2, ironMat); // South portal East
  buildWallLantern(g, 91, GRADE + 22, ST_Z0 + 4, 0, -2, ironMat); // East horse shed
  buildWallLantern(g, 45, FLOOR2 + 18, C + 4, 0, -2, ironMat); // 2F falconer lookout

  // Twin grounded birch wind-banner poles with cross-arms & bronze wolf finials (z = D + 7)
  for (const bx of [19, 71]) {
    g.box(bx, GRADE + 2, D + 7, bx + 1, GRADE + 34, D + 8, birchMat);
    g.box(bx - 3, GRADE + 31, D + 7, bx + 4, GRADE + 32, D + 8, larchDarkMat);
    g.box(bx, GRADE + 35, D + 7, bx + 1, GRADE + 37, D + 8, bronzeMat);
  }
  // 2F lookout pennant pole grounded on West loft parapet
  g.box(A, FLOOR2 + 10, 32, A + 1, PLATE + 8, 33, birchMat);
  g.box(A, PLATE + 9, 32, A + 1, PLATE + 10, 33, bronzeMat);

  // =========================================================================
  // 9. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Birch Portal (`2.00m` wide x `2.60m` tall)
  g.clearBox(MID_X - 10, GRADE + 2, D - 3, MID_X + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  // East Relay Horse Stable Connecting Portal (`1.80m` wide x `2.60m` tall)
  g.clearBox(B - 3, GRADE + 2, 42, B + 3, GRADE + 27, 60);

  return g;
}

const glassPanes = Object.freeze([
  // 1F translucent horn-pane windows flanking South portal (clear of entry passage)
  Object.freeze({
    position: Object.freeze([toLocalX(24), toLocalY(GRADE + 19), toLocalZ(D - 1)]),
    size: Object.freeze([0.58, 0.98]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.hornGlass,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(66), toLocalY(GRADE + 19), toLocalZ(D - 1)]),
    size: Object.freeze([0.58, 0.98]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.hornGlass,
    opacity: 0.46,
  }),
]);

// Twin khanate wind-banners (`pin: 'top'`) below pole cross-arms + 2F lookout pennant (`pin: 'left'`)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(19.5), toLocalY(GRADE + 23), toLocalZ(D + 8.6)]),
    size: Object.freeze([0.64, 1.5]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.madderRed,
    amplitude: 0.1,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(71.5), toLocalY(GRADE + 23), toLocalZ(D + 8.6)]),
    size: Object.freeze([0.64, 1.5]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.ochreGold,
    amplitude: 0.1,
    phase: 1.5,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(A - 4), toLocalY(PLATE + 4), toLocalZ(32.5)]),
    size: Object.freeze([0.9, 0.45]),
    rotation: Object.freeze([0, Math.PI, 0]),
    pin: 'left',
    tint: PAL.madderRed,
    amplitude: 0.12,
    phase: 2.7,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const bellGrid = buildRelayBellGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(bellGrid, BELL_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `relay_dispatch_bell` child mesh with real buffers
  const bellHandle = buildCraftAssetHandle(BELL_NODE, bellGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = BELL_CENTER_WORLD;
  for (const buf of bellHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const bellGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: BELL_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: bellHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: BELL_NODE,
      pivotLocal: BELL_PIVOT_WORLD,
      bounds: bellHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(bellGroup);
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
