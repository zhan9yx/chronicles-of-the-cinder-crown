/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3b_c3_sk_bld_falconer_relay_horse_station.js
 * Session 5 Unified Standard (Variant B, 0.0625m / 6.25cm) In-Place Relief Upgrade:
 * `c3_sk_bld_falconer_relay_horse_station` - 草原海东青驿马换乘大棚
 * (Steppe Gyrfalcon and Relay-Horse Exchange Station).
 *
 * Upgraded in place from 0.10m (S = 1.6x -> 0.0625m):
 *  1. Preserves original silhouette, 2-story felt relay hall + East 3-bay horse
 *     stable layout, continuous solid larch-and-birch staircase (`1F -> 2F`),
 *     clear South & East portals (`g.clearBox`, zero blocking glass), central
 *     milk-tea hearth with unobstructed hollow smoke flue, dry-carved granite
 *     watering trough + dry `fluidContainers`, separable `relay_dispatch_bell`
 *     kinetic submesh, 2 `glassPanes`, 3 `clothParts`, and 100% of named exports
 *     & socket/port IDs.
 *  2. Surface craft via `paint()` from `VoxelV3SurfaceCraft.js` across granite
 *     plinth, ivory/cream felt canopy, madder-red & ochre-gold tapestry bands,
 *     larch/birch timberwork, shingled stable roof, forged iron, gilt bronze,
 *     and hay mangers, with steppe ground weathering and under-eave shading.
 *  3. 6.25cm facade relief via `wallFrame`, `steppedPier`, and `archRing` from
 *     `ArchitecturalRelief.js`, plus carved khana lattice ribs, cantilevered
 *     T-bar falcon perches, wrought-iron braziers, and carved portal moldings.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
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

export const entryId = 'c3_sk_bld_falconer_relay_horse_station';

const VS = 0.0625; // 62.5mm (1/16m) steppe granite, ivory felt, birch colonnade & larch grain
const GRID_W = 192; // 12.00m width (relay hall + East horse stable)
const GRID_H = 168; // 10.50m height
const GRID_D = 164; // 10.25m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Falconer Lookout Loft deck = 3.375m
const PLATE = 102; // Domed felt canopy collar = 6.375m

// Main 2-story felt relay hall & falconer lookout footprint
const A = 19; // West wall
const B = 125; // East wall adjoining horse shed
const C = 22; // North wall
const D = 134; // South birch colonnade portal wall
const MID_X = Math.floor((A + B) / 2); // 72

// East 3-bay relay horse stable & hitching corral
const ST_X0 = B + 1; // 126
const ST_X1 = 179;
const ST_Z0 = 35;
const ST_Z1 = 134;

// Portals (South 2.00m x 2.625m, East stable passage 1.875m x 2.625m)
const DOOR_W = 32;
const DOOR_H = 42;

// Central-West milk-tea stone hearth & continuous hollow smokehole flue
const HEARTH_CX = 48;
const HEARTH_CZ = 86;
const FLUE_TOP = 147;

// Dry-carved granite & iron-hooped horse watering trough in East corral (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 144,
  x1: 173,
  z0: 102,
  z1: 122,
  floorY: 3,
  rimY: 11,
});

// Real separable named movable child submesh: gilt-bronze courier relay dispatch bell
const BELL_NODE = 'relay_dispatch_bell';
const BELL_VX = 98; // Mounted east of the 56..88 South portal
const BELL_VY = 42; // Center at 2.625m, clear of entry path
const BELL_VZ = D + 6; // 140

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
  toLocalY(BELL_VY + 8),
  toLocalZ(BELL_VZ),
]);

// Dry-carved East corral horse watering trough fluid container contract (Blueprint 402B)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'relay_horse_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 703,
    spillRimY: toLocalY(TROUGH.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'relay_horse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(158.5), y: toLocalY(TROUGH.rimY), z: toLocalZ(112) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4688,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'falconry_gear_bench',
    kind: 'leatherworking_bench',
    label: '二层驯鹰皮具与鹰帽修整台',
    positionLocal: Object.freeze([toLocalX(102), toLocalY(FLOOR2 + 14), toLocalZ(112)]),
  }),
  Object.freeze({
    id: 'horse_watering_trough',
    kind: 'water_trough',
    label: '东翼花岗岩铁箍饮马水槽',
    positionLocal: Object.freeze([toLocalX(158), toLocalY(TROUGH.rimY), toLocalZ(112)]),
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
    positionLocal: Object.freeze([toLocalX(37), 0.9, toLocalZ(118)]),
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
  fluidContainers,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_1f_relay_yurt_hall',
      name: '一层毡帐驿站信使厅',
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
        '中央石砌奶茶烤肉火塘与直通穹顶天窗的空心烟道',
        '连续落叶松与白桦木室内阶梯直通二层驯鹰瞭望阁',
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
        maxY: toLocalY(51),
        minZ: toLocalZ(ST_Z0),
        maxZ: toLocalZ(ST_Z1),
      }),
      features: Object.freeze([
        '三间敞开驿马栓马槽与干草料架',
        '干雕花岗岩饮马水槽（干式流体容器）',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_falconer_lookout',
      name: '二层海东青驯鹰瞭望阁',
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
  lore: '草原官道设立的双层白桦柱廊毡顶驯鹰驿马站，一层主厅以落叶松哈那木格与茜草红几何毡带箍紧，设奶茶烤肉火塘直通穹顶天窗烟道，东翼连三间栓马棚与干雕饮马水槽，经实木阶梯可上二层海东青驯鹰瞭望阁，入夜燃起双火盆与门廊铜铃暖灯。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  fluidContainers,
  facilities: FACILITIES,
  tags: Object.freeze([
    'steppe_nomad_khanate',
    'falconer_relay_station',
    'horse_stable',
    'dry_fluid_container',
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
      approachLocal: makePose(MID_X, GRADE, D + 13, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 11, 0),
    }),
    Object.freeze({
      id: 'sock_falconry_gear_bench',
      kind: 'workstation',
      label: '二层驯鹰皮具与鹰帽修整台',
      approachLocal: makePose(102, FLOOR2, 99, 0),
      contactLocal: makePose(102, FLOOR2 + 13, 110, 0),
      exitLocal: makePose(102, FLOOR2, 96, Math.PI),
    }),
    Object.freeze({
      id: 'sock_horse_watering_trough',
      kind: 'water_trough',
      label: '东翼花岗岩铁箍饮马水槽',
      approachLocal: makePose(158, GRADE, TROUGH.z1 + 8, Math.PI),
      contactLocal: makePose(158, GRADE + 10, TROUGH.z1, Math.PI),
      exitLocal: makePose(158, GRADE, TROUGH.z1 + 11, 0),
    }),
    Object.freeze({
      id: 'sock_yurt_central_hearth',
      kind: 'hearth_light',
      label: '毡厅奶茶烤肉中央火塘',
      approachLocal: makePose(HEARTH_CX + 13, GRADE, HEARTH_CZ, -Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX + 6, GRADE + 8, HEARTH_CZ, -Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX + 16, GRADE, HEARTH_CZ, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_courier_dispatch_ledger',
      kind: 'text_lectern',
      label: '一层官道驿马换乘符牌案',
      approachLocal: makePose(37, GRADE, 106, 0),
      contactLocal: makePose(37, GRADE + 13, 117, 0),
      exitLocal: makePose(37, GRADE, 102, Math.PI),
    }),
    Object.freeze({
      id: 'sock_relay_bell_control',
      kind: 'mechanism_control',
      label: '门廊金铜信使报驿铃',
      part: BELL_NODE,
      approachLocal: makePose(BELL_VX, GRADE, BELL_VZ + 8, Math.PI),
      contactLocal: makePose(BELL_VX, BELL_VY, BELL_VZ, Math.PI),
      exitLocal: makePose(BELL_VX, GRADE, BELL_VZ + 11, 0),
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
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR2 + 14), toLocalZ(112)]),
    }),
    Object.freeze({
      id: 'horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: Object.freeze([toLocalX(158), toLocalY(TROUGH.rimY), toLocalZ(112)]),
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
      at: Object.freeze([toLocalX(37), 0.9, toLocalZ(118)]),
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

function blockPaint(kind, baseHex, sx = 3, sy = 2, sz = 3, extra = null) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => {
    const bx = Math.floor(x / sx) * sx;
    const by = Math.floor(y / sy) * sy;
    const bz = Math.floor(z / sz) * sz;
    let c = fn(bx, by, bz);
    if (extra) c = extra(c, x, y, z);
    return c;
  };
}

function buildRelayBellGrid() {
  // Real separable movable child submesh: gilt-bronze courier relay dispatch bell (6.25cm)
  const bg = new VoxelCraftGrid(12, 16, 12, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const bronzeMat = paint('metal', PAL.giltBronze);
  const madderMat = paint('silk', PAL.madderRed);

  // Iron yoke & suspension ring (y = 13..15)
  bg.box(5, 13, 5, 6, 15, 6, ironMat);
  bg.box(4, 12, 4, 7, 12, 7, ironMat);
  // Bell crown & upper shoulder (y = 8..11)
  bg.box(3, 8, 3, 8, 11, 8, bronzeMat);
  // Bell waist & flared soundbow skirt (y = 3..7)
  bg.box(2, 5, 2, 9, 7, 9, bronzeMat);
  bg.box(1, 3, 1, 10, 4, 10, bronzeMat);
  bg.box(1, 5, 1, 10, 5, 10, ironMat);
  // Bell clapper & crimson tassel stub (y = 0..2)
  bg.box(5, 1, 5, 6, 2, 6, ironMat);
  bg.box(5, 0, 5, 6, 0, 6, madderMat);
  return bg;
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat, bronzeMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 5, bz0, bx1, yBase + 6, bz1, ironMat);
  g.box(cx - 2, yBase + 5, cz - 2, cx + 2, yBase + 6, cz + 2, ironMat);
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 1, cz + 2, bronzeMat);
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 4, cz + 1, PAL.lanternGlow, 'emissive_lamp');
}

function buildSteppeBrazier(g, cx, cz, graniteMat, quoinMat, ironMat) {
  // Grounded granite pedestal & iron fire-bowl (gy = 3..19)
  g.box(cx - 4, GRADE + 3, cz - 4, cx + 4, GRADE + 5, cz + 4, quoinMat);
  g.box(cx - 3, GRADE + 6, cz - 3, cx + 3, GRADE + 11, cz + 3, graniteMat);
  g.box(cx - 4, GRADE + 12, cz - 4, cx + 4, GRADE + 17, cz + 4, ironMat);
  g.clearBox(cx - 3, GRADE + 13, cz - 3, cx + 3, GRADE + 17, cz + 3);
  g.box(cx - 2, GRADE + 13, cz - 2, cx + 2, GRADE + 16, cz + 2, PAL.emberGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const steppeDust = (c, _x, y) => {
    if (y <= 8) return shadeColorHex(c, 0.84);
    if (y <= 18) return shadeColorHex(c, 0.92);
    return c;
  };
  const canopyShade = (c, _x, y) => {
    if (y >= PLATE - 10 && y <= PLATE) return shadeColorHex(c, 0.88);
    return c;
  };

  // Quantized paint() shaders for expansive walls/floors/roof + direct paint() for rich details
  const graniteDarkMat = blockPaint('ashlar', PAL.graniteDark, 4, 2, 4, steppeDust);
  const graniteMidMat = blockPaint('ashlar', PAL.graniteMid, 4, 2, 4, steppeDust);
  const quoinMat = paint('ashlar', PAL.quoinLight);
  const feltIvoryMat = blockPaint('plaster', PAL.feltIvory, 3, 3, 3, canopyShade);
  const feltCreamMat = blockPaint('plaster', PAL.feltCream, 3, 3, 3, canopyShade);
  const madderMat = paint('silk', PAL.madderRed);
  const madderDeepMat = paint('silk', PAL.madderDeep);
  const ochreMat = paint('silk', PAL.ochreGold);
  const larchDarkMat = blockPaint('timber', PAL.larchDark, 3, 4, 3);
  const larchMidMat = blockPaint('timber', PAL.larchMid, 4, 3, 3);
  const larchEndMat = paint('endgrain', PAL.larchDark);
  const birchMat = blockPaint('timber', PAL.birchLight, 2, 4, 2);
  const shingleDarkMat = blockPaint('tile', PAL.shingleDark, 4, 2, 3);
  const shingleMidMat = blockPaint('tile', PAL.shingleMid, 4, 2, 3);
  const bronzeMat = paint('metal', PAL.giltBronze);
  const ironMat = paint('metal', PAL.forgedIron);
  const hayMat = paint('thatch', PAL.hayStraw);

  // =========================================================================
  // 1. GROUNDED STEPPE GRANITE & COBBLE PLINTH (gy = 0..2, bufMinY === 0)
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, ST_X1 + 3, GRADE + 1, D + 16, graniteDarkMat);
  g.box(A - 2, GRADE + 2, C - 2, ST_X1 + 2, GRADE + 2, D + 13, graniteMidMat);
  // Warm larch plank floor inside 1F relay hall
  g.box(A + 4, GRADE + 2, C + 4, B - 4, GRADE + 2, D - 4, larchMidMat);

  // =========================================================================
  // 2. TWO-STORY FELT RELAY HALL & FALCONER LOOKOUT WALLS
  // =========================================================================
  // 1F dressed granite wainscot (gy = 3..13)
  g.box(A, GRADE + 3, C, B, GRADE + 13, C + 4, graniteMidMat);
  g.box(A, GRADE + 3, D - 4, B, GRADE + 13, D, graniteMidMat);
  g.box(A, GRADE + 3, C, A + 4, GRADE + 13, D, graniteMidMat);
  g.box(B - 4, GRADE + 3, C, B, GRADE + 13, D, graniteMidMat);
  // Molded wainscot cap ledge (gy = 13..14)
  g.box(A - 1, GRADE + 13, C - 1, B + 1, GRADE + 14, C + 1, quoinMat);
  g.box(A - 1, GRADE + 13, D - 1, B + 1, GRADE + 14, D + 1, quoinMat);
  g.box(A - 1, GRADE + 13, C - 1, A + 1, GRADE + 14, D + 1, quoinMat);

  // 1F ivory-felt walls (gy = 14..FLOOR2-1)
  g.box(A, GRADE + 14, C, B, FLOOR2 - 1, C + 4, feltIvoryMat);
  g.box(A, GRADE + 14, D - 4, B, FLOOR2 - 1, D, feltIvoryMat);
  g.box(A, GRADE + 14, C, A + 4, FLOOR2 - 1, D, feltIvoryMat);
  g.box(B - 4, GRADE + 14, C, B, FLOOR2 - 1, D, feltIvoryMat);

  // Madder-red & ochre-gold steppe geometric tapestry bands around 1F exterior
  g.box(A - 1, GRADE + 45, C - 1, B + 1, GRADE + 48, C, madderMat);
  g.box(A - 1, GRADE + 45, D, B + 1, GRADE + 48, D + 1, madderMat);
  g.box(A - 1, GRADE + 45, C, A, GRADE + 48, D, madderMat);
  g.box(A - 1, GRADE + 49, C - 1, B + 1, GRADE + 52, C, ochreMat);
  g.box(A - 1, GRADE + 49, D, B + 1, GRADE + 52, D + 1, ochreMat);
  g.box(A - 1, GRADE + 49, C, A, GRADE + 52, D, ochreMat);

  // Dark larch khana lattice ribs on 1F & 2F walls
  for (let rx = A; rx <= B; rx += 18) {
    g.box(rx, GRADE + 13, C - 1, rx + 2, PLATE, C, larchDarkMat);
    g.box(rx, GRADE + 13, D, rx + 2, PLATE, D + 1, larchDarkMat);
  }
  for (let rz = C; rz <= D; rz += 22) {
    g.box(A - 1, GRADE + 13, rz, A, PLATE, rz + 2, larchDarkMat);
  }

  // 2F Falconer Lookout walls (cream felt + birch colonnade lookout openings)
  g.box(A, FLOOR2, C, B, PLATE, C + 4, feltCreamMat);
  g.box(A, FLOOR2, D - 4, B, PLATE, D, feltCreamMat);
  g.box(A, FLOOR2, C, A + 4, PLATE, D, feltCreamMat);
  g.box(B - 4, FLOOR2, C, B, PLATE, D, feltCreamMat);

  // =========================================================================
  // 2B. ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing at 6.25cm)
  // =========================================================================
  const southStamp = wallFrame(g, 'front', D);
  const northStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);

  // 1F Stepped Granite & Larch Piers on all major facades (spring - base = 50 >= 14)
  for (const px of [A + 4, 52, 92, B - 4]) {
    steppedPier(southStamp, {
      center: px,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: graniteDarkMat,
      trim: quoinMat,
    });
  }
  for (const px of [A + 4, MID_X, B - 4]) {
    steppedPier(northStamp, {
      center: px,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: graniteDarkMat,
      trim: quoinMat,
    });
  }
  for (const pz of [C + 4, 78, D - 4]) {
    steppedPier(westStamp, {
      center: pz,
      base: GRADE + 2,
      spring: FLOOR2 - 2,
      half: 3,
      stone: graniteDarkMat,
      trim: quoinMat,
    });
  }

  // 2F Stepped Birch & Larch Corner Pilasters (spring - base = 45 >= 14)
  for (const px of [A + 3, B - 3]) {
    steppedPier(southStamp, {
      center: px,
      base: FLOOR2 + 1,
      spring: PLATE - 2,
      half: 2,
      stone: larchDarkMat,
      trim: birchMat,
    });
    steppedPier(northStamp, {
      center: px,
      base: FLOOR2 + 1,
      spring: PLATE - 2,
      half: 2,
      stone: larchDarkMat,
      trim: birchMat,
    });
  }
  for (const pz of [C + 3, D - 3]) {
    steppedPier(westStamp, {
      center: pz,
      base: FLOOR2 + 1,
      spring: PLATE - 2,
      half: 2,
      stone: larchDarkMat,
      trim: birchMat,
    });
  }

  // Sculpted Arch Rings crowning 1F South Portal, 1F East Stable Portal & 2F Lookout Bays
  archRing(southStamp, {
    center: MID_X,
    spring: 30,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: quoinMat,
    joint: larchDarkMat,
    key: 'ashlar',
  });
  archRing(eastStamp, {
    center: 82,
    spring: 30,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: quoinMat,
    joint: larchDarkMat,
    key: 'ashlar',
  });
  archRing(southStamp, {
    center: MID_X,
    spring: FLOOR2 + 24,
    radius: 14,
    thickness: 2,
    depth: 2,
    stone: birchMat,
    joint: madderMat,
    key: 'timber',
  });
  archRing(westStamp, {
    center: 78,
    spring: FLOOR2 + 24,
    radius: 12,
    thickness: 2,
    depth: 2,
    stone: birchMat,
    joint: madderMat,
    key: 'timber',
  });

  // 2F open falconer lookout bays on South & West facades with carved birch balustrades
  g.clearBox(38, FLOOR2 + 16, D - 4, 106, PLATE - 8, D + 2);
  g.box(38, FLOOR2 + 3, D - 2, 106, FLOOR2 + 15, D, birchMat);
  g.box(37, FLOOR2 + 15, D - 3, 107, FLOOR2 + 16, D + 1, larchDarkMat);
  for (const bp of [54, 72, 90]) {
    g.box(bp, FLOOR2 + 16, D - 2, bp + 2, PLATE - 6, D, birchMat);
  }
  g.clearBox(A - 2, FLOOR2 + 16, 54, A + 4, PLATE - 8, 102);
  g.box(A, FLOOR2 + 3, 54, A + 2, FLOOR2 + 15, 102, birchMat);
  g.box(A - 1, FLOOR2 + 15, 53, A + 3, FLOOR2 + 16, 103, larchDarkMat);
  g.box(A, FLOOR2 + 16, 77, A + 2, PLATE - 6, 80, birchMat);

  // Cantilevered T-bar larch falcon perches anchored firmly into 2F South lookout rail
  for (const fx of [48, 96]) {
    g.box(fx, FLOOR2 + 13, D, fx + 2, FLOOR2 + 15, D + 10, larchDarkMat);
    g.box(fx - 5, FLOOR2 + 15, D + 8, fx + 7, FLOOR2 + 17, D + 10, birchMat);
    g.box(fx - 5, FLOOR2 + 15, D + 8, fx - 5, FLOOR2 + 17, D + 10, larchEndMat);
    g.box(fx + 7, FLOOR2 + 15, D + 8, fx + 7, FLOOR2 + 17, D + 10, larchEndMat);
  }

  // 2F larch floor deck (gy = FLOOR2..FLOOR2+2) & ceiling joists
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2 + 2, D - 4, larchMidMat);
  for (let jx = A + 10; jx <= B - 10; jx += 18) {
    g.box(jx, FLOOR2 - 3, C + 4, jx + 2, FLOOR2 - 1, D - 4, larchDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 27-STEP WALKABLE INTERIOR LARCH-BIRCH STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 27..110, z = 27..47)
  g.clearBox(27, FLOOR2 - 3, 27, 110, PLATE - 2, 47);

  // 27 solid timber steps rising West-to-East (x = 29..109, z = 27..45, width = 1.1875m)
  for (let i = 0; i < 27; i += 1) {
    const sx0 = 29 + i * 3;
    const sx1 = sx0 + 2;
    const topY = GRADE + 4 + i * 2; // i=0 -> gy=4, i=26 -> gy=56 (flush with FLOOR2+2)
    g.box(sx0, GRADE + 2, 27, sx1, topY, 45, larchMidMat);
    g.box(sx0, topY, 27, sx1, topY, 45, birchMat);
    // Solid South outer stringer rail grounded to 1F floor
    g.box(sx0, GRADE + 2, 46, sx1, topY + 3, 47, larchDarkMat);
  }

  // 2F birch balustrade along South edge of stairwell (z = 48..49, grounded onto 2F deck)
  g.box(27, FLOOR2 + 3, 48, 110, FLOOR2 + 4, 49, larchDarkMat);
  g.box(27, FLOOR2 + 14, 48, 110, FLOOR2 + 15, 49, birchMat);
  for (let px = 27; px <= 110; px += 9) {
    g.box(px, FLOOR2 + 4, 48, px + 1, FLOOR2 + 14, 49, larchDarkMat);
  }

  // =========================================================================
  // 4. DOMED WHITE-FELT YURT CANOPY ROOF & GYR-FALCON BRONZE FINIAL
  // =========================================================================
  const ROOF_H = 35; // Peaks at gy = 102 + 35 = 137
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.15);
    const rx0 = A - 5 + inset;
    const rx1 = B + 5 - inset;
    const rz0 = C - 5 + inset;
    const rz1 = D + 5 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    let rMat = ry % 6 === 0 ? feltCreamMat : feltIvoryMat;
    if (ry === 0 || ry === 1 || ry === 2) rMat = madderDeepMat;
    else if (ry === 3 || ry === 4) rMat = ochreMat;
    else if (ry >= ROOF_H - 3) rMat = larchDarkMat;
    // Thick 4-voxel stepped yurt felt canopy shell
    g.box(rx0, gy, rz0, rx1, gy, rz0 + 3, rMat);
    g.box(rx0, gy, rz1 - 3, rx1, gy, rz1, rMat);
    g.box(rx0, gy, rz0, rx0 + 3, gy, rz1, rMat);
    g.box(rx1 - 3, gy, rz0, rx1, gy, rz1, rMat);
    if (ry >= ROOF_H - 3) {
      g.box(rx0, gy, rz0, rx1, gy, rz1, larchDarkMat);
    }
  }
  // Exposed larch roof rafter ends under yurt eaves collar
  for (let rx = A - 2; rx <= B + 2; rx += 12) {
    g.box(rx, PLATE - 2, D + 1, rx + 2, PLATE - 1, D + 4, larchEndMat);
    g.box(rx, PLATE - 2, C - 4, rx + 2, PLATE - 1, C - 1, larchEndMat);
  }

  // Toono yurt crown ring & bronze gyrfalcon spire finial (gy = 138..156 -> 9.8125m)
  g.box(MID_X - 7, PLATE + ROOF_H + 1, 72, MID_X + 7, PLATE + ROOF_H + 6, 86, larchDarkMat);
  g.box(MID_X - 5, PLATE + ROOF_H + 7, 74, MID_X + 5, PLATE + ROOF_H + 10, 84, madderMat);
  g.box(MID_X - 4, PLATE + ROOF_H + 11, 75, MID_X + 4, PLATE + ROOF_H + 11, 83, ochreMat);
  g.box(MID_X - 2, PLATE + ROOF_H + 12, 77, MID_X + 2, PLATE + ROOF_H + 19, 81, bronzeMat);
  // Sculpted gyrfalcon wings spanning East-West
  g.box(MID_X - 6, PLATE + ROOF_H + 16, 78, MID_X + 6, PLATE + ROOF_H + 17, 80, bronzeMat);
  g.box(MID_X - 8, PLATE + ROOF_H + 17, 79, MID_X - 6, PLATE + ROOF_H + 18, 79, bronzeMat);
  g.box(MID_X + 6, PLATE + ROOF_H + 17, 79, MID_X + 8, PLATE + ROOF_H + 18, 79, bronzeMat);

  // =========================================================================
  // 5. SOUTH BIRCH COLONNADE, WOLF-HEAD LINTEL & HORN-PANE WINDOWS
  // =========================================================================
  // Pale birchwood porch colonnade posts with granite plinth bases & capitals (z = D + 6..8)
  for (const bx of [35, 54, 90, 109]) {
    g.box(bx - 1, GRADE + 3, D + 5, bx + 3, GRADE + 7, D + 9, quoinMat);
    g.box(bx, GRADE + 8, D + 6, bx + 2, GRADE + 48, D + 8, birchMat);
    g.box(bx - 1, GRADE + 47, D + 5, bx + 3, GRADE + 49, D + 9, larchDarkMat);
  }
  g.box(33, GRADE + 48, D, 112, GRADE + 51, D + 10, larchDarkMat);
  g.box(32, GRADE + 52, D, 113, GRADE + 54, D + 11, madderMat);
  g.box(32, GRADE + 54, D + 10, 113, GRADE + 54, D + 11, ochreMat);
  // Gilt-bronze wolf-head medallion above South portal
  g.box(MID_X - 5, GRADE + 46, D + 10, MID_X + 5, GRADE + 54, D + 11, bronzeMat);
  g.box(MID_X - 3, GRADE + 48, D + 11, MID_X + 3, GRADE + 52, D + 12, bronzeMat);

  // Forged-iron hanging arm for separable movable `relay_dispatch_bell` (anchored to birch column x=90..92)
  g.box(90, BELL_VY + 8, BELL_VZ, BELL_VX + 2, BELL_VY + 10, BELL_VZ + 2, ironMat);
  g.box(90, BELL_VY + 4, BELL_VZ, 94, BELL_VY + 8, BELL_VZ + 2, ironMat);

  // 1F recessed horn-pane windows flanking South portal with carved frames & sills
  for (const wx of [38, 106]) {
    g.box(wx - 6, GRADE + 21, D - 4, wx + 6, GRADE + 40, D + 1, larchDarkMat);
    g.box(wx - 7, GRADE + 20, D - 2, wx + 7, GRADE + 21, D + 2, quoinMat);
    g.clearBox(wx - 4, GRADE + 22, D - 5, wx + 4, GRADE + 38, D + 2);
    g.box(wx, GRADE + 22, D - 2, wx, GRADE + 38, D - 1, larchDarkMat);
    g.box(wx - 4, GRADE + 30, D - 2, wx + 4, GRADE + 30, D - 1, larchDarkMat);
  }

  // =========================================================================
  // 6. CENTRAL MILK-TEA HEARTH & CONTINUOUS HOLLOW SMOKEHOLE FLUE
  // =========================================================================
  g.box(HEARTH_CX - 6, GRADE + 3, HEARTH_CZ - 6, HEARTH_CX + 6, GRADE + 14, HEARTH_CZ + 6, graniteDarkMat);
  g.box(HEARTH_CX - 7, GRADE + 14, HEARTH_CZ - 7, HEARTH_CX + 7, GRADE + 15, HEARTH_CZ + 7, quoinMat);
  g.clearBox(HEARTH_CX - 3, GRADE + 5, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 15, HEARTH_CZ + 7);
  // Glowing hearth embers & hanging iron milk-tea cauldron
  g.box(HEARTH_CX - 3, GRADE + 5, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 7, HEARTH_CZ + 3, PAL.emberGlow, 'emissive_lamp');
  g.box(HEARTH_CX - 3, GRADE + 8, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 9, HEARTH_CZ + 3, ironMat);
  g.box(HEARTH_CX - 2, GRADE + 10, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 14, HEARTH_CZ + 2, ironMat);
  // Continuous vertical smoke hood & flue shaft rising straight out the felt canopy
  g.box(HEARTH_CX - 5, GRADE + 16, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP, HEARTH_CZ + 5, graniteMidMat);
  g.box(HEARTH_CX - 6, FLUE_TOP - 2, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP, HEARTH_CZ + 6, ironMat);
  // True continuous unobstructed hollow vertical smoke flue
  g.clearBox(HEARTH_CX - 2, GRADE + 16, HEARTH_CZ - 2, HEARTH_CX + 2, FLUE_TOP + 3, HEARTH_CZ + 2);

  // =========================================================================
  // 7. EAST THREE-BAY BIRCH & LARCH RELAY HORSE STABLE + DRY WATERING TROUGH
  // =========================================================================
  // North & East windbreak larch walls (gy = 3..51)
  g.box(ST_X0, GRADE + 3, ST_Z0, ST_X1, GRADE + 51, ST_Z0 + 3, larchMidMat);
  g.box(ST_X1 - 3, GRADE + 3, ST_Z0, ST_X1, GRADE + 51, ST_Z1 - 38, larchMidMat);
  // Birchwood stable posts supporting shed roof
  for (const px of [128, 146, 163, 176]) {
    g.box(px, GRADE + 3, ST_Z1 - 38, px + 2, GRADE + 50, ST_Z1 - 36, birchMat);
    g.box(px, GRADE + 3, ST_Z1 - 3, px + 2, GRADE + 22, ST_Z1 - 1, birchMat);
  }
  // Split-rail horse hitching fence along East & South corral edge (leaving South horse entrance wide open)
  g.box(ST_X1 - 2, GRADE + 10, ST_Z1 - 38, ST_X1, GRADE + 12, ST_Z1 - 1, larchDarkMat);
  g.box(ST_X1 - 2, GRADE + 18, ST_Z1 - 38, ST_X1, GRADE + 20, ST_Z1 - 1, larchDarkMat);
  g.box(163, GRADE + 16, ST_Z1 - 3, 178, GRADE + 18, ST_Z1 - 1, birchMat);

  // Three timber horse stalls with hay mangers along North stable wall
  for (const sx of [142, 160]) {
    g.box(sx, GRADE + 3, ST_Z0 + 4, sx + 2, GRADE + 22, ST_Z0 + 29, larchDarkMat);
  }
  for (const mx of [130, 147, 165]) {
    g.box(mx, GRADE + 3, ST_Z0 + 4, mx + 10, GRADE + 11, ST_Z0 + 13, larchMidMat);
    g.box(mx + 1, GRADE + 12, ST_Z0 + 6, mx + 9, GRADE + 15, ST_Z0 + 11, hayMat);
  }

  // Pitched larch-shingle shed roof over horse stalls
  for (let step = 0; step < 12; step += 1) {
    const gy = GRADE + 50 + step;
    const z0 = ST_Z0 - 2;
    const z1 = ST_Z1 - 34 - step * 5;
    if (z1 >= z0) {
      g.box(ST_X0 - 2, gy, z0, ST_X1 + 2, gy, z1, step % 2 === 0 ? shingleMidMat : shingleDarkMat);
    }
  }

  // Dry-carved granite & iron-hooped horse watering trough (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 3, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, quoinMat);
  g.box(TROUGH.x0, GRADE + 6, TROUGH.z0, TROUGH.x1, GRADE + 7, TROUGH.z1, ironMat);
  g.clearBox(TROUGH.x0 + 3, TROUGH.floorY + 1, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.rimY + 3, TROUGH.z1 - 3);
  g.box(TROUGH.x0 + 3, TROUGH.floorY, TROUGH.z0 + 3, TROUGH.x1 - 3, TROUGH.floorY, TROUGH.z1 - 3, graniteDarkMat);

  // =========================================================================
  // 8. 1F DISPATCH DESK, 2F FALCONRY BENCH, BRAZIERS & BANNER POLES
  // =========================================================================
  // 1F courier dispatch ledger desk (South-West hall)
  g.box(29, GRADE + 3, 114, 45, GRADE + 13, 122, larchDarkMat);
  g.box(27, GRADE + 14, 112, 47, GRADE + 15, 124, birchMat);
  g.box(34, GRADE + 16, 115, 40, GRADE + 17, 120, ochreMat);

  // 2F falconry leather-gauntlet & hood workbench (South-East loft)
  g.box(93, FLOOR2 + 3, 107, 112, FLOOR2 + 13, 117, larchDarkMat);
  g.box(91, FLOOR2 + 14, 106, 114, FLOOR2 + 15, 118, birchMat);
  g.box(98, FLOOR2 + 16, 109, 106, FLOOR2 + 18, 114, madderMat);

  // Twin grounded wrought-iron steppe relay braziers flanking South approach
  buildSteppeBrazier(g, 45, D + 13, graniteMidMat, quoinMat, ironMat);
  buildSteppeBrazier(g, 99, D + 13, graniteMidMat, quoinMat, ironMat);

  // Moderate nocturnal warm amber wall lanterns (all bracket-anchored)
  buildWallLantern(g, 53, GRADE + 34, D + 3, 0, -3, ironMat, bronzeMat); // South portal West
  buildWallLantern(g, 91, GRADE + 34, D + 3, 0, -3, ironMat, bronzeMat); // South portal East
  buildWallLantern(g, 146, GRADE + 35, ST_Z0 + 6, 0, -3, ironMat, bronzeMat); // East horse shed
  buildWallLantern(g, 72, FLOOR2 + 29, C + 6, 0, -3, ironMat, bronzeMat); // 2F falconer lookout

  // Twin grounded birch wind-banner poles with cross-arms & bronze wolf finials (z = D + 11)
  for (const bx of [30, 114]) {
    g.box(bx, GRADE + 3, D + 11, bx + 2, GRADE + 54, D + 13, birchMat);
    g.box(bx - 5, GRADE + 50, D + 11, bx + 7, GRADE + 52, D + 13, larchDarkMat);
    g.box(bx, GRADE + 55, D + 11, bx + 2, GRADE + 59, D + 13, bronzeMat);
  }
  // 2F lookout pennant pole grounded on West loft parapet
  g.box(A, FLOOR2 + 16, 51, A + 2, PLATE + 13, 53, birchMat);
  g.box(A, PLATE + 14, 51, A + 2, PLATE + 16, 53, bronzeMat);

  // =========================================================================
  // 9. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Birch Portal (`2.00m` wide x `2.625m` tall)
  g.clearBox(MID_X - 16, GRADE + 3, D - 5, MID_X + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  // East Relay Horse Stable Connecting Portal (`1.875m` wide x `2.625m` tall)
  g.clearBox(B - 5, GRADE + 3, 67, B + 5, GRADE + 44, 96);

  return g;
}

const glassPanes = Object.freeze([
  // 1F translucent horn-pane windows flanking South portal (clear of entry passage)
  Object.freeze({
    position: Object.freeze([toLocalX(38), toLocalY(GRADE + 30), toLocalZ(D - 2)]),
    size: Object.freeze([0.58, 0.98]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.hornGlass,
    opacity: 0.46,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(106), toLocalY(GRADE + 30), toLocalZ(D - 2)]),
    size: Object.freeze([0.58, 0.98]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.hornGlass,
    opacity: 0.46,
  }),
]);

// Twin khanate wind-banners (`pin: 'top'`) below pole cross-arms + 2F lookout pennant (`pin: 'left'`)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(31), toLocalY(GRADE + 37), toLocalZ(D + 14)]),
    size: Object.freeze([0.64, 1.5]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.madderRed,
    amplitude: 0.1,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(115), toLocalY(GRADE + 37), toLocalZ(D + 14)]),
    size: Object.freeze([0.64, 1.5]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.ochreGold,
    amplitude: 0.1,
    phase: 1.5,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(A - 6), toLocalY(PLATE + 6), toLocalZ(52)]),
    size: Object.freeze([0.9, 0.45]),
    rotation: Object.freeze([0, Math.PI, 0]),
    pin: 'left',
    tint: PAL.madderRed,
    amplitude: 0.12,
    phase: 2.7,
  }),
]);

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let assetId = id;
  let buildCtx = ctx;
  if (id && typeof id === 'object') {
    buildCtx = id;
    assetId = entryId;
  }

  const effectiveCtx = { ...buildCtx, lodLevel: buildCtx.lodLevel ?? buildCtx.lod ?? 0 };
  const g = buildVoxelGrid();
  const bellGrid = buildRelayBellGrid();

  buildCtx.inspectGrid?.(g, 'root');
  buildCtx.inspectGrid?.(bellGrid, BELL_NODE);

  const handle = finish(assetId, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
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
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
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
  handle.fluidContainers = fluidContainers;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,9.875,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.25,"hz":3.4,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
  }
  return handle;
}
export const buildVisual = build;
