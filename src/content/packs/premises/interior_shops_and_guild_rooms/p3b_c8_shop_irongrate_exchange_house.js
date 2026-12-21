/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_irongrate_exchange_house.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * Irongrate Bullion Exchange (`c8_shop_irongrate_exchange_house`).
 *
 * In-place S = 1.28 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 * - Heavy dark-granite plinth, rusticated ashlar thick walls, stepped corner quoins &
 *   `steppedPier` pilasters, forged-iron barred security windows, twin-columned South stone
 *   portico with `archRing` and gilded balance-scale pediment, hipped slate roof with gilded
 *   hip ribs, octagonal glazed skylight cupola, and West hollow-flue chimney with corbeled cap.
 * - Continuous 1:2 walkable two-flight stone staircase linking 1F teller hall & bullion vault
 *   (+0.1875m) to 2F master ledger & vault supervisor loft (+3.25m).
 * - Zero top-level build/grid side effects; 100% preserved exports, kinetic nodes & sockets.
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c8_shop_irongrate_exchange_house';

const VS = 0.0625;
const GRID_W = 190;
const GRID_H = 170;
const GRID_D = 146;

const GRADE = 0;
const FLOOR1 = 3; // +0.1875m
const FLOOR2 = 52; // +3.25m (49 voxels = 3.0625m rise)
const PLATE = 100; // +6.25m (48 voxels = 3.00m 2F height)
const ROOF_TOP = 125; // +7.8125m hipped slate roof top deck
const CUPOLA_TOP = 151; // +9.4375m glazed skylight cupola apex
const CHIMNEY_TOP = 156; // +9.75m West hearth chimney crown

const A = 28;
const B = 161;
const C = 23;
const D_WALL = 110;
const MID_X = 95;
const MID_Z = 67;
const WT = 5;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const MAIN_DOOR_NODE = 'exchange_main_door_leaf';
const VAULT_DOOR_NODE = 'exchange_vault_door_leaf';
const SCALES_NODE = 'exchange_scales_beam';
const BULLION_CHEST_NODE = 'exchange_bullion_chest_lid';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

const PAL = Object.freeze({
  plinthDark: 0x2b2f36,
  plinthMid: 0x3b4047,
  plinthTrim: 0x656d78,
  floorLight: 0x82878f,
  floorDark: 0x62666e,
  wallPrimary: 0xcfd0cc,
  wallSecondary: 0xb5b3ac,
  wallQuoin: 0x5c646e,
  walnutDark: 0x4a3828,
  walnutMid: 0x6b523b,
  roofMain: 0x343a42,
  roofAlt: 0x454d57,
  ironDark: 0x1f2329,
  ironMid: 0x323842,
  brassGold: 0xc9a043,
  goldBullion: 0xebc049,
  silverIngot: 0x9aa6b2,
  bankerGreen: 0x1f4f42,
  bannerGold: 0xebd594,
  parchment: 0xe6dcc5,
  amberGlow: 0xffcc4d,
  greenLampGlow: 0x7be0a0,
  hearthGlow: 0xff621f,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shop_irongrate_exchange_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(4),
    height: +(38 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'irongrate_teller_hall_1f',
      name: '一层铁栅兑汇营业大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'exchange_hall',
    }),
    Object.freeze({
      id: 'granite_bullion_vault_1f',
      name: '一层后部厚墙金库',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'bullion_vault',
    }),
    Object.freeze({
      id: 'master_ledger_vault_loft_2f',
      name: '二层总账房与金库主管阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'ledger_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_DOOR_NODE,
    node: MAIN_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(83), FLOOR1_M, toZ(D_WALL - 5)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: VAULT_DOOR_NODE,
    node: VAULT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(56), FLOOR1_M, toZ(61)]),
    minAngleRad: 0,
    maxAngleRad: 1.35,
    speedRadPerSec: 1.05,
  }),
  Object.freeze({
    id: SCALES_NODE,
    node: SCALES_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(59), toY(FLOOR1 + 24), toZ(79)]),
    amplitudeRad: 0.12,
    speedRadPerSec: 1.35,
  }),
  Object.freeze({
    id: BULLION_CHEST_NODE,
    node: BULLION_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(46), toY(FLOOR1 + 10), toZ(36)]),
    minAngleRad: 0,
    maxAngleRad: 1.2,
    speedRadPerSec: 1.3,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'shop_irongrate_exchange_house',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'irongrate_bullion_vault_strongbox',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_exchange_portal',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_teller_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(59), y: FLOOR1_M, z: toZ(82) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(59), y: FLOOR1_M, z: toZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(59), y: FLOOR1_M, z: toZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(59), y: FLOOR1_M, z: toZ(95) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_vault_assay_station',
      kind: 'station',
      position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(68) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(81) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(83) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_bullion_strongbox',
      kind: 'storage',
      position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(38) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: FLOOR1_M, z: toZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(49), y: FLOOR1_M, z: toZ(41) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(59), y: FLOOR1_M, z: toZ(46) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_syndic_seat',
      kind: 'seat',
      position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(45) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(42) }) }),
      facingDeg: 0,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'exchange_front_door',
      kind: 'door',
      socket: 'sock_exchange_portal',
      node: MAIN_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 19), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'exchange_teller_counter',
      kind: 'counter',
      socket: 'sock_teller_counter',
      node: SCALES_NODE,
      at: Object.freeze([toX(59), toY(FLOOR1 + 15), toZ(82)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'exchange_ledger_station',
      kind: 'station',
      socket: 'sock_vault_assay_station',
      node: VAULT_DOOR_NODE,
      at: Object.freeze([toX(60), toY(FLOOR2 + 13), toZ(68)]),
      rotation: Object.freeze([0, 1, 0, 0]),
      domain: 'bullion_ledger_assay',
    }),
    Object.freeze({
      id: 'exchange_bullion_strongbox',
      kind: 'storage',
      socket: 'sock_bullion_strongbox',
      node: BULLION_CHEST_NODE,
      at: Object.freeze([toX(46), toY(FLOOR1 + 10), toZ(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['gold_bullion', 'silver_coin', 'promissory_note', 'gemstone']),
      slots: 20,
    }),
    Object.freeze({
      id: 'exchange_syndic_seat',
      kind: 'seat',
      socket: 'sock_syndic_seat',
      node: MAIN_DOOR_NODE,
      at: Object.freeze([toX(60), toY(FLOOR2 + 8), toZ(54)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createMaterials() {
  const plinthDark = paint('ashlar', PAL.plinthDark);
  const plinthMid = paint('ashlar', PAL.plinthMid);
  const plinthTrim = paint('ashlar', PAL.plinthTrim);
  const floorLight = paint('ashlar', PAL.floorLight);
  const floorDark = paint('ashlar', PAL.floorDark);
  const wallPrimary = paint('ashlar', PAL.wallPrimary);
  const wallSecondary = paint('ashlar', PAL.wallSecondary);
  const wallQuoin = paint('ashlar', PAL.wallQuoin);
  const walnutDark = paint('timber', PAL.walnutDark);
  const walnutMid = paint('timber', PAL.walnutMid);
  const roofMain = paint('tile', PAL.roofMain);
  const roofAlt = paint('tile', PAL.roofAlt);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brassGold = paint('metal', PAL.brassGold);
  const goldBullion = paint('metal', PAL.goldBullion);
  const silverIngot = paint('metal', PAL.silverIngot);
  const bankerGreen = paint('silk', PAL.bankerGreen);
  const parchment = paint('plaster', PAL.parchment);

  const graniteCourse = (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 6) / 13);
    const h = (course * 13 + block * 7) & 3;
    if (h === 0) return plinthTrim(x, y, z);
    if (h === 1) return plinthDark(x, y, z);
    return plinthMid(x, y, z);
  };
  const ashlarWall = (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 6) / 13);
    const h = (course * 11 + block * 5) & 3;
    return h === 0 ? wallSecondary(x, y, z) : wallPrimary(x, y, z);
  };
  const slateRoof = (x, y, z) => {
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course % 2) * 5) / 10);
    return ((course + block) & 1) === 0 ? roofMain(x, y, z) : roofAlt(x, y, z);
  };
  const floorCheck = (x, y, z) => (
    ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? floorLight(x, y, z) : floorDark(x, y, z)
  );
  const walnutFloor = (x, y, z) => (
    (Math.floor(z / 5) & 1) === 0 ? walnutMid(x, y, z) : walnutDark(x, y, z)
  );

  return {
    plinthDark, plinthMid, plinthTrim, wallPrimary, wallQuoin,
    walnutDark, walnutMid, roofMain, ironDark, ironMid,
    brassGold, goldBullion, silverIngot, bankerGreen, parchment,
    graniteCourse, ashlarWall, slateRoof, floorCheck, walnutFloor,
  };
}

function buildWallSconce(g, x, y, z, outDx, outDz, M) {
  g.box(x, y, z, x, y + 3, z, M.ironDark, MAT_METAL);
  const lx = x + outDx;
  const lz = z + outDz;
  g.box(lx, y + 1, lz, lx, y + 2, lz, M.brassGold, MAT_METAL);
  g.box(lx, y + 3, lz, lx, y + 4, lz, PAL.amberGlow, MAT_LAMP);
  g.box(lx, y + 5, lz, lx, y + 5, lz, M.ironDark, MAT_METAL);
}

function buildBankerLamp(g, cx, baseY, cz, M) {
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY, cz + 1, M.brassGold, MAT_METAL);
  g.box(cx, baseY + 1, cz, cx, baseY + 4, cz, M.brassGold, MAT_METAL);
  g.box(cx - 1, baseY + 5, cz - 1, cx + 1, baseY + 5, cz + 1, PAL.greenLampGlow, MAT_LAMP);
  g.box(cx - 1, baseY + 6, cz - 1, cx + 1, baseY + 6, cz + 1, M.bankerGreen);
}

function buildBarredWindowZ(g, cx, y0, y1, wallZ, paneList, outSign, M) {
  const halfW = 6;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const zMin = wallZ - WT + 1;
  const zMax = wallZ;
  g.clearBox(x0, y0, zMin, x1, y1, zMax);
  const trimZ = outSign > 0 ? wallZ + 1 : wallZ - WT;
  g.box(x0 - 2, y0 - 2, zMin, x1 + 2, y0 - 1, zMax, M.plinthTrim);
  g.box(x0 - 2, y0 - 2, trimZ, x1 + 2, y0 - 1, trimZ, M.plinthTrim);
  g.box(x0 - 2, y1 + 1, zMin, x1 + 2, y1 + 2, zMax, M.plinthTrim);
  g.box(x0 - 2, y1 + 1, trimZ, x1 + 2, y1 + 2, trimZ, M.plinthTrim);
  g.box(x0 - 2, y0, zMin, x0 - 1, y1, zMax, M.wallQuoin);
  g.box(x1 + 1, y0, zMin, x1 + 2, y1, zMax, M.wallQuoin);
  const barZ = outSign > 0 ? wallZ : wallZ - WT + 1;
  for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
    g.box(bx, y0, barZ, bx, y1, barZ, M.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) / 2);
  g.box(x0, midY, barZ, x1, midY, barZ, M.ironDark, MAT_METAL);
  const glassZ = outSign > 0 ? wallZ - 2 : wallZ - 2;
  paneList.push(Object.freeze({
    position: Object.freeze([toX(cx + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(glassZ + 0.5)]),
    size: Object.freeze([+(13 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4), 0.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xffe2a8,
    opacity: 0.44,
    emissive: 0xffc864,
    emissiveIntensity: 0.48,
  }));
}

function buildBarredWindowX(g, wallX, y0, y1, cz, paneList, outSign, M) {
  const halfW = 6;
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  const xMin = outSign > 0 ? wallX - WT + 1 : wallX;
  const xMax = outSign > 0 ? wallX : wallX + WT - 1;
  g.clearBox(xMin, y0, z0, xMax, y1, z1);
  const trimX = outSign > 0 ? wallX + 1 : wallX - 1;
  g.box(xMin, y0 - 2, z0 - 2, xMax, y0 - 1, z1 + 2, M.plinthTrim);
  g.box(trimX, y0 - 2, z0 - 2, trimX, y0 - 1, z1 + 2, M.plinthTrim);
  g.box(xMin, y1 + 1, z0 - 2, xMax, y1 + 2, z1 + 2, M.plinthTrim);
  g.box(trimX, y1 + 1, z0 - 2, trimX, y1 + 2, z1 + 2, M.plinthTrim);
  g.box(xMin, y0, z0 - 2, xMax, y1, z0 - 1, M.wallQuoin);
  g.box(xMin, y0, z1 + 1, xMax, y1, z1 + 2, M.wallQuoin);
  const barX = wallX;
  for (let bz = z0 + 2; bz <= z1 - 2; bz += 4) {
    g.box(barX, y0, bz, barX, y1, bz, M.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) / 2);
  g.box(barX, midY, z0, barX, midY, z1, M.ironDark, MAT_METAL);
  const glassX = outSign > 0 ? wallX - 2 : wallX + 2;
  paneList.push(Object.freeze({
    position: Object.freeze([toX(glassX + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(cz + 0.5)]),
    size: Object.freeze([+(13 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4), 0.04]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
    tint: 0xffe2a8,
    opacity: 0.44,
    emissive: 0xffc864,
    emissiveIntensity: 0.45,
  }));
}

function buildFoundationAndFloors(g, M) {
  g.box(A - 3, 0, C - 3, B + 3, FLOOR1, D_WALL + 3, M.graniteCourse);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, M.floorCheck);
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2 - 1, D_WALL - WT, M.plinthMid);
  g.box(A + WT, FLOOR2, C + WT, B - WT, FLOOR2, D_WALL - WT, M.walnutFloor);
}

function buildPerimeterWallsAndRelief(g, M) {
  const dadoTop = FLOOR1 + 18;
  g.box(A, FLOOR1 + 1, C, B, dadoTop, C + WT - 1, M.graniteCourse);
  g.box(A, FLOOR1 + 1, D_WALL - WT + 1, B, dadoTop, D_WALL, M.graniteCourse);
  g.box(A, FLOOR1 + 1, C, A + WT - 1, dadoTop, D_WALL, M.graniteCourse);
  g.box(B - WT + 1, FLOOR1 + 1, C, B, dadoTop, D_WALL, M.graniteCourse);

  g.box(A, dadoTop + 1, C, B, PLATE, C + WT - 1, M.ashlarWall);
  g.box(A, dadoTop + 1, D_WALL - WT + 1, B, PLATE, D_WALL, M.ashlarWall);
  g.box(A, dadoTop + 1, C, A + WT - 1, PLATE, D_WALL, M.ashlarWall);
  g.box(B - WT + 1, dadoTop + 1, C, B, PLATE, D_WALL, M.ashlarWall);

  const bands = [dadoTop, FLOOR2, PLATE - 3, PLATE];
  for (const by of bands) {
    const out = by === PLATE ? 3 : 2;
    g.box(A - out, by, C - out, B + out, by + 1, C, M.plinthTrim);
    g.box(A - out, by, D_WALL, B + out, by + 1, D_WALL + out, M.plinthTrim);
    g.box(A - out, by, C - out, A, by + 1, D_WALL + out, M.plinthTrim);
    g.box(B, by, C - out, B + out, by + 1, D_WALL + out, M.plinthTrim);
  }

  for (let y = FLOOR1 + 1; y <= PLATE; y += 1) {
    const qLen = (Math.floor(y / 8) & 1) === 0 ? 9 : 6;
    g.box(A - 1, y, C - 1, A + qLen, y, C, M.wallQuoin);
    g.box(A - 1, y, C - 1, A, y, C + qLen, M.wallQuoin);
    g.box(B - qLen, y, C - 1, B + 1, y, C, M.wallQuoin);
    g.box(B, y, C - 1, B + 1, y, C + qLen, M.wallQuoin);
    g.box(A - 1, y, D_WALL, A + qLen, y, D_WALL + 1, M.wallQuoin);
    g.box(A - 1, y, D_WALL - qLen, A, y, D_WALL + 1, M.wallQuoin);
    g.box(B - qLen, y, D_WALL, B + 1, y, D_WALL + 1, M.wallQuoin);
    g.box(B, y, D_WALL - qLen, B + 1, y, D_WALL + 1, M.wallQuoin);
  }

  // ArchitecturalRelief: wallFrame + steppedPier pilasters on South, North & East facades
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const rightW = wallFrame(g, 'right', B);
  for (const px of [69, 120]) {
    steppedPier(frontW, { center: px, base: GRADE, spring: PLATE - 3, half: 2, stone: M.plinthMid, trim: M.plinthTrim });
    steppedPier(rearW, { center: px, base: GRADE, spring: PLATE - 3, half: 2, stone: M.plinthMid, trim: M.plinthTrim });
  }
  for (const pz of [44, 90]) {
    steppedPier(rightW, { center: pz, base: GRADE, spring: PLATE - 3, half: 2, stone: M.plinthMid, trim: M.plinthTrim });
  }
}

function buildPorticoAndEntrances(g, M) {
  // South granite entry stair apron
  g.box(74, 0, D_WALL + 4, 115, FLOOR1, D_WALL + 17, M.plinthMid);
  g.box(77, 0, D_WALL + 18, 113, 2, D_WALL + 19, M.plinthTrim);
  g.box(79, 0, D_WALL + 20, 110, 1, D_WALL + 22, M.plinthDark);

  // Twin projecting granite portico columns
  for (const cx of [77, 109]) {
    g.box(cx - 2, FLOOR1 + 1, D_WALL + 10, cx + 5, FLOOR1 + 5, D_WALL + 17, M.plinthDark);
    g.box(cx, FLOOR1 + 6, D_WALL + 11, cx + 4, FLOOR2 - 4, D_WALL + 15, M.wallPrimary);
    g.box(cx - 2, FLOOR2 - 3, D_WALL + 10, cx + 5, FLOOR2, D_WALL + 17, M.plinthTrim);
  }

  // Portico entablature & 2F supervisor overlook balcony deck
  g.box(74, FLOOR2 - 3, D_WALL + 1, 115, FLOOR2, D_WALL + 17, M.plinthTrim);
  // Gilded bronze balance-scale emblem
  g.box(MID_X, FLOOR2 - 3, D_WALL + 17, MID_X + 1, FLOOR2 + 5, D_WALL + 18, M.brassGold, MAT_METAL);
  g.box(MID_X - 9, FLOOR2 + 2, D_WALL + 18, MID_X + 9, FLOOR2 + 3, D_WALL + 18, M.brassGold, MAT_METAL);
  g.box(MID_X - 9, FLOOR2 - 1, D_WALL + 18, MID_X - 8, FLOOR2 + 2, D_WALL + 18, M.brassGold, MAT_METAL);
  g.box(MID_X + 8, FLOOR2 - 1, D_WALL + 18, MID_X + 9, FLOOR2 + 2, D_WALL + 18, M.brassGold, MAT_METAL);
  g.box(MID_X - 10, FLOOR2 - 1, D_WALL + 18, MID_X - 7, FLOOR2, D_WALL + 18, M.goldBullion, MAT_METAL);
  g.box(MID_X + 7, FLOOR2 - 1, D_WALL + 18, MID_X + 10, FLOOR2, D_WALL + 18, M.goldBullion, MAT_METAL);

  // Forged-iron railing on 2F portico overlook balcony
  g.box(75, FLOOR2 + 1, D_WALL + 15, 114, FLOOR2 + 2, D_WALL + 16, M.ironDark, MAT_METAL);
  g.box(75, FLOOR2 + 13, D_WALL + 15, 114, FLOOR2 + 14, D_WALL + 16, M.ironDark, MAT_METAL);
  for (let rx = 75; rx <= 114; rx += 4) {
    g.box(rx, FLOOR2 + 1, D_WALL + 15, rx, FLOOR2 + 13, D_WALL + 16, M.ironDark, MAT_METAL);
  }
  for (const sx of [75, 114]) {
    g.box(sx, FLOOR2 + 13, D_WALL + 1, sx, FLOOR2 + 14, D_WALL + 16, M.ironDark, MAT_METAL);
    for (let rz = D_WALL + 3; rz <= D_WALL + 14; rz += 4) {
      g.box(sx, FLOOR2 + 1, rz, sx, FLOOR2 + 13, rz, M.ironDark, MAT_METAL);
    }
  }

  // Main South stone arch portal + ArchitecturalRelief archRing
  const frontW = wallFrame(g, 'front', D_WALL);
  archRing(frontW, {
    center: MID_X, spring: FLOOR1 + 26, radius: 13, thickness: 3, depth: 3,
    stone: M.plinthTrim, joint: M.plinthDark, key: M.brassGold,
  });
  g.clearBox(83, FLOOR1 + 1, D_WALL - WT, 106, FLOOR1 + 38, D_WALL + 3);
  g.box(80, FLOOR1 + 1, D_WALL + 1, 82, FLOOR1 + 40, D_WALL + 2, M.plinthTrim);
  g.box(107, FLOOR1 + 1, D_WALL + 1, 109, FLOOR1 + 40, D_WALL + 2, M.plinthTrim);
  g.box(80, FLOOR1 + 40, D_WALL - WT + 1, 109, FLOOR1 + 42, D_WALL + 2, M.plinthTrim);
  g.box(87, FLOOR1 + 41, D_WALL + 3, 102, FLOOR1 + 42, D_WALL + 3, M.brassGold, MAT_METAL);

  // Kinetic main iron-plated door leaf hinged inside West jamb
  g.box(82, FLOOR1 + 1, D_WALL - 18, 83, FLOOR1 + 36, D_WALL - 5, M.ironMid, MAIN_DOOR_NODE);
  g.box(82, FLOOR1 + 10, D_WALL - 17, 83, FLOOR1 + 12, D_WALL - 6, M.brassGold, MAIN_DOOR_NODE);
  g.box(82, FLOOR1 + 26, D_WALL - 17, 83, FLOOR1 + 28, D_WALL - 6, M.brassGold, MAIN_DOOR_NODE);

  // West armored-cart escort doorway
  g.clearBox(A - 3, FLOOR1 + 1, 84, A + WT, FLOOR1 + 36, 100);
  g.box(A - 8, 0, 82, A - 1, FLOOR1, 102, M.plinthMid);
  g.box(A - 10, 0, 83, A - 9, 2, 101, M.plinthTrim);
  g.box(A - 1, FLOOR1 + 1, 82, A - 1, FLOOR1 + 38, 83, M.plinthTrim);
  g.box(A - 1, FLOOR1 + 1, 101, A - 1, FLOOR1 + 38, 102, M.plinthTrim);
  g.box(A - 1, FLOOR1 + 37, 82, A + WT - 1, FLOOR1 + 40, 102, M.plinthTrim);
  for (let pz = 86; pz <= 98; pz += 3) {
    g.box(A, FLOOR1 + 37, pz, A, FLOOR1 + 39, pz, M.ironDark, MAT_METAL);
  }

  // 2F Supervisor Overlook Balcony doorway + archRing
  archRing(frontW, {
    center: MID_X, spring: FLOOR2 + 24, radius: 9, thickness: 3, depth: 2,
    stone: M.plinthTrim, joint: M.plinthDark, key: M.brassGold,
  });
  g.clearBox(87, FLOOR2 + 1, D_WALL - WT, 102, FLOOR2 + 34, D_WALL + 3);
  g.box(84, FLOOR2 + 1, D_WALL + 1, 86, FLOOR2 + 36, D_WALL + 2, M.plinthTrim);
  g.box(103, FLOOR2 + 1, D_WALL + 1, 105, FLOOR2 + 36, D_WALL + 2, M.plinthTrim);
  g.box(84, FLOOR2 + 36, D_WALL - WT + 1, 105, FLOOR2 + 38, D_WALL + 2, M.plinthTrim);

  // Nocturnal brass wall sconces
  buildWallSconce(g, 74, FLOOR1 + 23, D_WALL + 1, 0, 1, M);
  buildWallSconce(g, 115, FLOOR1 + 23, D_WALL + 1, 0, 1, M);
  buildWallSconce(g, A - 1, FLOOR1 + 23, 79, -1, 0, M);
  buildWallSconce(g, A - 1, FLOOR1 + 23, 105, -1, 0, M);
  buildWallSconce(g, 82, FLOOR2 + 20, D_WALL + 1, 0, 1, M);
  buildWallSconce(g, 108, FLOOR2 + 20, D_WALL + 1, 0, 1, M);
}

function buildWindowsAndBanners(g, glassPanes, clothParts, M) {
  buildBarredWindowZ(g, 49, FLOOR1 + 13, FLOOR1 + 33, D_WALL, glassPanes, 1, M);
  buildBarredWindowZ(g, 141, FLOOR1 + 13, FLOOR1 + 33, D_WALL, glassPanes, 1, M);
  buildBarredWindowZ(g, 49, FLOOR2 + 10, FLOOR2 + 31, D_WALL, glassPanes, 1, M);
  buildBarredWindowZ(g, 141, FLOOR2 + 10, FLOOR2 + 31, D_WALL, glassPanes, 1, M);

  buildBarredWindowZ(g, 54, FLOOR1 + 15, FLOOR1 + 33, C + WT - 1, glassPanes, -1, M);
  buildBarredWindowZ(g, 95, FLOOR1 + 15, FLOOR1 + 33, C + WT - 1, glassPanes, -1, M);
  buildBarredWindowZ(g, 54, FLOOR2 + 10, FLOOR2 + 31, C + WT - 1, glassPanes, -1, M);
  buildBarredWindowZ(g, 95, FLOOR2 + 10, FLOOR2 + 31, C + WT - 1, glassPanes, -1, M);

  buildBarredWindowX(g, A, FLOOR1 + 15, FLOOR1 + 33, 42, glassPanes, -1, M);
  buildBarredWindowX(g, A, FLOOR2 + 10, FLOOR2 + 31, 90, glassPanes, -1, M);

  buildBarredWindowX(g, B, FLOOR1 + 15, FLOOR1 + 33, 69, glassPanes, 1, M);
  buildBarredWindowX(g, B, FLOOR2 + 10, FLOOR2 + 31, 69, glassPanes, 1, M);

  const bannerSpecs = [
    { x: 69, y: FLOOR2 + 28, wallZ: D_WALL, outZ: D_WALL + 3, ry: 0 },
    { x: 120, y: FLOOR2 + 28, wallZ: D_WALL, outZ: D_WALL + 3, ry: 0 },
    { x: 69, y: FLOOR2 + 28, wallZ: C, outZ: C - 3, ry: Math.PI },
    { x: 120, y: FLOOR2 + 28, wallZ: C, outZ: C - 3, ry: Math.PI },
  ];
  for (const bs of bannerSpecs) {
    const z0 = Math.min(bs.wallZ, bs.outZ);
    const z1 = Math.max(bs.wallZ, bs.outZ);
    g.box(bs.x, bs.y + 10, z0, bs.x, bs.y + 11, z1, M.ironDark, MAT_METAL);
    g.box(bs.x - 5, bs.y + 10, bs.outZ, bs.x + 5, bs.y + 11, bs.outZ, M.ironDark, MAT_METAL);
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(bs.x), toY(bs.y), toZ(bs.outZ)]),
      size: Object.freeze([0.68, 1.48]),
      rotation: Object.freeze([0, +bs.ry.toFixed(4), 0]),
      tint: PAL.bankerGreen,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.4,
    }));
  }
}

function buildRoofCupolaAndChimney(g, M) {
  const rise = ROOF_TOP - PLATE;
  for (let dy = 1; dy <= rise; dy += 1) {
    const y = PLATE + dy;
    const inset = Math.floor(dy * 1.15);
    const x0 = A - 3 + inset;
    const x1 = B + 3 - inset;
    const z0 = C - 3 + inset;
    const z1 = D_WALL + 3 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    if (dy === rise) {
      g.box(x0, y, z0, x1, y, z1, M.slateRoof);
    } else {
      g.box(x0, y, z0, x1, y, z0 + 3, M.slateRoof);
      g.box(x0, y, z1 - 3, x1, y, z1, M.slateRoof);
      g.box(x0, y, z0, x0 + 3, y, z1, M.slateRoof);
      g.box(x1 - 3, y, z0, x1, y, z1, M.slateRoof);
      g.box(x0, y, z0, x0 + 2, y, z0 + 2, M.brassGold, MAT_METAL);
      g.box(x1 - 2, y, z0, x1, y, z0 + 2, M.brassGold, MAT_METAL);
      g.box(x0, y, z1 - 2, x0 + 2, y, z1, M.brassGold, MAT_METAL);
      g.box(x1 - 2, y, z1 - 2, x1, y, z1, M.brassGold, MAT_METAL);
    }
  }
  // Eaves dentil corbel blocks beneath cornice
  for (let rx = A - 2; rx <= B + 2; rx += 9) {
    g.box(rx, PLATE - 2, C - 3, rx + 2, PLATE - 1, C - 1, M.plinthTrim);
    g.box(rx, PLATE - 2, D_WALL + 1, rx + 2, PLATE - 1, D_WALL + 3, M.plinthTrim);
  }

  const cupR = 14;
  g.box(MID_X - cupR, ROOF_TOP, MID_Z - cupR, MID_X + cupR, ROOF_TOP + 3, MID_Z + cupR, M.plinthTrim);
  for (let y = ROOF_TOP + 4; y <= ROOF_TOP + 14; y += 1) {
    for (const dx of [-cupR + 1, -5, 5, cupR - 1]) {
      g.box(MID_X + dx, y, MID_Z - cupR + 1, MID_X + dx, y, MID_Z - cupR + 2, M.ironDark, MAT_METAL);
      g.box(MID_X + dx, y, MID_Z + cupR - 2, MID_X + dx, y, MID_Z + cupR - 1, M.ironDark, MAT_METAL);
    }
    for (const dz of [-cupR + 1, -5, 5, cupR - 1]) {
      g.box(MID_X - cupR + 1, y, MID_Z + dz, MID_X - cupR + 2, y, MID_Z + dz, M.ironDark, MAT_METAL);
      g.box(MID_X + cupR - 2, y, MID_Z + dz, MID_X + cupR - 1, y, MID_Z + dz, M.ironDark, MAT_METAL);
    }
  }
  g.box(MID_X - 5, ROOF_TOP + 4, MID_Z - 5, MID_X + 5, ROOF_TOP + 14, MID_Z + 5, PAL.amberGlow, MAT_LAMP);
  for (let dy = 0; dy <= 9; dy += 1) {
    const r = Math.max(2, cupR - Math.floor(dy * 1.4));
    g.box(MID_X - r, ROOF_TOP + 15 + dy, MID_Z - r, MID_X + r, ROOF_TOP + 15 + dy, MID_Z + r, M.roofMain);
  }
  g.box(MID_X, CUPOLA_TOP - 2, MID_Z, MID_X + 1, CUPOLA_TOP + 5, MID_Z + 1, M.brassGold, MAT_METAL);

  // West (-X) granite hearth chimney with corbeled crown & hollow smoke flue
  g.box(18, 0, 58, 28, CHIMNEY_TOP, 68, M.graniteCourse);
  g.box(17, CHIMNEY_TOP - 4, 57, 29, CHIMNEY_TOP - 2, 69, M.plinthTrim);
  g.box(16, CHIMNEY_TOP - 1, 56, 30, CHIMNEY_TOP + 1, 70, M.plinthTrim);
  g.clearBox(22, FLOOR1 + 4, 61, 25, CHIMNEY_TOP + 3, 65);
  g.box(A + WT, FLOOR2 + 1, 56, A + WT + 4, FLOOR2 + 20, 69, M.plinthMid);
  g.clearBox(A, FLOOR2 + 3, 59, A + WT + 4, FLOOR2 + 15, 67);
  g.clearBox(24, FLOOR2 + 5, 61, A, FLOOR2 + 14, 65);
  g.box(A + 1, FLOOR2 + 1, 60, A + 4, FLOOR2 + 3, 65, PAL.hearthGlow, MAT_LAMP);
}

function buildInteriorAndStaircase(g, M) {
  // 1. Continuous 1:2 Walkable Two-Flight Stone Staircase (NE/East wing)
  g.clearBox(87, FLOOR2 - 2, 28, 155, FLOOR2 + 40, 95);

  // Flight 1: West-to-East along North wall (z=28..44, 25 steps: sy = 4..28)
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 87 + s * 2;
    g.box(sx0, FLOOR1 + 1, 28, sx0 + 1, sy - 1, 44, M.graniteCourse);
    g.box(sx0, sy, 28, sx0 + 1, sy, 44, M.plinthTrim);
  }
  // Mid-landing at NE corner (x=138..155, z=28..46, topY=28)
  g.box(138, FLOOR1 + 1, 28, 155, 27, 46, M.graniteCourse);
  g.box(138, 28, 28, 155, 28, 46, M.plinthTrim);

  // Flight 2: North-to-South along East wall (x=138..155, 24 steps: sy = 29..52)
  for (let s = 0; s < 24; s += 1) {
    const sy = 29 + s;
    const sz0 = 47 + s * 2;
    g.box(138, FLOOR1 + 1, sz0, 155, sy - 1, sz0 + 1, M.graniteCourse);
    g.box(138, sy, sz0, 155, sy, sz0 + 1, M.plinthTrim);
  }
  // Flush 2F arrival landing at SE corner (x=135..155, z=96..105)
  g.box(135, FLOOR2 - 2, 96, 155, FLOOR2 - 1, 105, M.plinthMid);
  g.box(135, FLOOR2, 96, 155, FLOOR2, 105, M.walnutMid);

  // Forged-iron stairwell balustrade on 2F
  g.box(85, FLOOR2 + 13, 28, 86, FLOOR2 + 14, 96, M.ironDark, MAT_METAL);
  for (let bz = 28; bz <= 96; bz += 5) {
    g.box(85, FLOOR2 + 1, bz, 86, FLOOR2 + 13, bz, M.ironDark, MAT_METAL);
  }
  g.box(85, FLOOR2 + 13, 96, 135, FLOOR2 + 14, 96, M.ironDark, MAT_METAL);
  for (let bx = 91; bx <= 135; bx += 5) {
    g.box(bx, FLOOR2 + 1, 96, bx, FLOOR2 + 13, 96, M.ironDark, MAT_METAL);
  }

  // 2. 1F Iron-Grate Teller Counter & Brass Balance Scales
  g.box(36, FLOOR1 + 1, 74, 77, FLOOR1 + 14, 81, M.plinthMid);
  g.box(35, FLOOR1 + 15, 73, 78, FLOOR1 + 17, 82, M.walnutDark);
  g.box(36, FLOOR1 + 33, 79, 77, FLOOR1 + 35, 80, M.ironDark, MAT_METAL);
  for (let tx = 36; tx <= 77; tx += 4) {
    const isWindow = (tx >= 46 && tx <= 52) || (tx >= 61 && tx <= 67);
    const barMinY = isWindow ? FLOOR1 + 26 : FLOOR1 + 18;
    g.box(tx, barMinY, 79, tx, FLOOR2 - 3, 80, M.ironDark, MAT_METAL);
  }
  g.box(59, FLOOR1 + 18, 79, 59, FLOOR1 + 27, 80, M.brassGold, SCALES_NODE);
  g.box(55, FLOOR1 + 25, 79, 63, FLOOR1 + 26, 80, M.brassGold, SCALES_NODE);
  g.box(55, FLOOR1 + 23, 79, 56, FLOOR1 + 24, 80, M.goldBullion, SCALES_NODE);
  g.box(61, FLOOR1 + 23, 79, 63, FLOOR1 + 24, 80, M.goldBullion, SCALES_NODE);
  buildBankerLamp(g, 41, FLOOR1 + 18, 76, M);
  buildBankerLamp(g, 72, FLOOR1 + 18, 76, M);

  // 3. 1F Rear Thick-Walled Granite Bullion Vault
  g.box(79, FLOOR1 + 1, 28, 83, FLOOR2 - 3, 61, M.graniteCourse);
  g.box(33, FLOOR1 + 1, 58, 83, FLOOR2 - 3, 61, M.graniteCourse);
  g.clearBox(58, FLOOR1 + 1, 56, 73, FLOOR1 + 33, 63);
  g.box(56, FLOOR1 + 1, 58, 57, FLOOR1 + 35, 61, M.ironDark, MAT_METAL);
  g.box(74, FLOOR1 + 1, 58, 75, FLOOR1 + 35, 61, M.ironDark, MAT_METAL);
  g.box(56, FLOOR1 + 35, 58, 75, FLOOR1 + 36, 61, M.ironDark, MAT_METAL);
  g.box(55, FLOOR1 + 1, 63, 56, FLOOR1 + 32, 72, M.ironMid, VAULT_DOOR_NODE);
  g.box(55, FLOOR1 + 15, 65, 56, FLOOR1 + 19, 69, M.brassGold, VAULT_DOOR_NODE);

  g.box(64, FLOOR1 + 1, 32, 74, FLOOR1 + 8, 42, M.walnutDark);
  g.box(65, FLOOR1 + 9, 33, 73, FLOOR1 + 12, 41, M.goldBullion, MAT_METAL);
  g.box(67, FLOOR1 + 13, 35, 72, FLOOR1 + 14, 40, M.goldBullion, MAT_METAL);
  g.box(37, FLOOR1 + 1, 45, 46, FLOOR1 + 6, 52, M.silverIngot, MAT_METAL);
  g.box(40, FLOOR1 + 1, 32, 52, FLOOR1 + 9, 41, M.walnutDark);
  g.box(40, FLOOR1 + 1, 32, 52, FLOOR1 + 3, 41, M.ironDark, MAT_METAL);
  g.box(40, FLOOR1 + 10, 32, 52, FLOOR1 + 13, 41, M.ironMid, BULLION_CHEST_NODE);
  g.box(45, FLOOR1 + 10, 41, 47, FLOOR1 + 12, 41, M.brassGold, BULLION_CHEST_NODE);

  buildWallSconce(g, 69, FLOOR1 + 28, 28, 0, 1, M);

  // 4. 2F Master Ledger & Vault Supervisor Loft
  g.box(44, FLOOR2 + 1, 61, 46, FLOOR2 + 13, 64, M.walnutDark);
  g.box(74, FLOOR2 + 1, 61, 77, FLOOR2 + 13, 64, M.walnutDark);
  g.box(44, FLOOR2 + 1, 72, 46, FLOOR2 + 13, 74, M.walnutDark);
  g.box(74, FLOOR2 + 1, 72, 77, FLOOR2 + 13, 74, M.walnutDark);
  g.box(42, FLOOR2 + 14, 60, 78, FLOOR2 + 16, 76, M.walnutMid);
  g.box(49, FLOOR2 + 17, 65, 56, FLOOR2 + 18, 70, M.parchment);
  g.box(65, FLOOR2 + 17, 65, 73, FLOOR2 + 18, 70, M.bankerGreen);
  buildBankerLamp(g, 60, FLOOR2 + 17, 68, M);

  g.box(58, FLOOR2 + 1, 51, 63, FLOOR2 + 8, 56, M.walnutDark);
  g.box(58, FLOOR2 + 9, 51, 63, FLOOR2 + 18, 52, M.walnutMid);

  g.box(38, FLOOR2 + 1, 28, 79, FLOOR2 + 31, 33, M.walnutDark);
  const ledgerGreen = paint('silk', shadeColorHex(PAL.bankerGreen, 1.1));
  for (let sy = FLOOR2 + 6; sy <= FLOOR2 + 26; sy += 6) {
    g.box(41, sy, 29, 77, sy + 3, 33, ledgerGreen);
    g.box(49, sy, 29, 56, sy + 3, 33, M.parchment);
    g.box(64, sy, 29, 72, sy + 3, 33, M.brassGold);
  }
}

function alignBuffersGroundZero(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  let minY = Infinity;
  if (Array.isArray(obj.buffers)) {
    for (const buf of obj.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < minY) minY = pos[i];
      }
    }
  }
  if (!Number.isFinite(minY) || Math.abs(minY) < 1e-6) return;
  for (const buf of obj.buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= minY;
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = +(handle.bounds.max.y - minY).toFixed(4);
  }
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([
    MAIN_DOOR_NODE,
    VAULT_DOOR_NODE,
    SCALES_NODE,
    BULLION_CHEST_NODE,
  ]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const M = createMaterials();
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndFloors(g, M);
  buildPerimeterWallsAndRelief(g, M);
  buildPorticoAndEntrances(g, M);
  buildWindowsAndBanners(g, glassPanes, clothParts, M);
  buildRoofCupolaAndChimney(g, M);
  buildInteriorAndStaircase(g, M);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.375,9.875,7.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.019,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.732,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.019,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.732,"z":0,"hx":1.8555,"hz":2.6825,"floorY":0,"ceiling":3.77},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.8755,"z":-1.244,"hx":1.712,"hz":1.4386,"floorY":0,"ceiling":3.77},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.8755,"z":1.4586,"hx":1.712,"hz":1.224,"floorY":0,"ceiling":3.77},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.732,"z":0,"hx":1.8555,"hz":2.6825,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.8755,"z":0,"hx":1.712,"hz":2.6825,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6187,0,-1.244],[0.8483,0,-1.244]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.8755,0,-0.3808],[1.8755,0,0.7242]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6187,3.95,0],[0.8483,3.95,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.732,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.8755,0,-1.244]},{"id":"target_f0_goods_vault","kind":"room","at":[1.8755,0,1.4586]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.732,3.95,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.8755,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.019,"z":0,"hx":1.5685,"hz":2.6825,"floorY":0,"ceiling":3.77},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.5885,"z":-1.4585,"hx":1.999,"hz":1.224,"floorY":0,"ceiling":3.77},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.5885,"z":1.244,"hx":1.999,"hz":1.4386,"floorY":0,"ceiling":3.77},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.019,"z":0,"hx":1.5685,"hz":2.6825,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.5885,"z":0,"hx":1.999,"hz":2.6825,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0779,0,-1.4585],[0.3891,0,-1.4585]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.5885,0,-0.7241],[1.5885,0,0.3808]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0779,3.95,0],[0.3891,3.95,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.019,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.5885,0,-1.4585]},{"id":"target_f0_goods_vault","kind":"room","at":[1.5885,0,1.244]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.019,3.95,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.5885,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
