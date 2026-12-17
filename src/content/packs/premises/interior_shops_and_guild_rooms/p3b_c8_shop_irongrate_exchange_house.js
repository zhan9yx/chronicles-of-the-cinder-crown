/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_irongrate_exchange_house.js
 * Phase 3 (P3B34 Seat 2) - Irongrate Bullion Exchange (`c8_shop_irongrate_exchange_house`).
 *
 * Preserves the Copperanvil fortified granite exchange house and bullion vault aesthetic:
 * - Heavy dark-granite plinth, rusticated grey ashlar thick walls, stepped corner quoins,
 *   forged-iron barred security windows on all four facades, twin-columned South stone portico
 *   crowned by a gilded bronze balance-scale pediment, and dark-slate hipped roof with gilded
 *   hip ribs, octagonal glazed skylight cupola, and West hollow-flue counting-house chimney.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable two-flight stone staircase
 *   with forged-iron balustrade linking the 1F iron-grate teller hall and bullion vault
 *   (+0.16m) to the 2F master ledger and vault supervisor loft (+3.28m) with >= 2.0m headroom
 *   and zero floating voxels.
 * - Main South stone arch portal, West armored-cart escort doorway, and 2F supervisor balcony
 *   doorway carved via `g.clearBox` with zero glass in passages.
 * - Nocturnal portico brass sconces, green-shaded teller desk lamps, warm security windows,
 *   and West hearth glow (`emissive_lamp`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_irongrate_exchange_house';

const VS = 0.08;
const GRID_W = 148;
const GRID_H = 132;
const GRID_D = 114;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const ROOF_TOP = 98; // +7.84m hipped slate roof top deck
const CUPOLA_TOP = 118; // +9.44m glazed skylight cupola apex
const CHIMNEY_TOP = 122; // +9.76m West hearth chimney crown

const A = 22;
const B = 126;
const C = 18;
const D_WALL = 86;
const MID_X = 74;
const MID_Z = 52;
const WT = 4;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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
    width: +(19 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 19,
    heightCells: 30,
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
    pivot: Object.freeze([toX(65), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: VAULT_DOOR_NODE,
    node: VAULT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(44), FLOOR1_M, toZ(48)]),
    minAngleRad: 0,
    maxAngleRad: 1.35,
    speedRadPerSec: 1.05,
  }),
  Object.freeze({
    id: SCALES_NODE,
    node: SCALES_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(46), toY(FLOOR1 + 19), toZ(62)]),
    amplitudeRad: 0.12,
    speedRadPerSec: 1.35,
  }),
  Object.freeze({
    id: BULLION_CHEST_NODE,
    node: BULLION_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(36), toY(FLOOR1 + 8), toZ(28)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_teller_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(74) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_vault_assay_station',
      kind: 'station',
      position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(53) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(63) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(65) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_bullion_strongbox',
      kind: 'storage',
      position: Object.freeze({ x: toX(36), y: FLOOR1_M, z: toZ(30) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: FLOOR1_M, z: toZ(34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(38), y: FLOOR1_M, z: toZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: FLOOR1_M, z: toZ(36) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_syndic_seat',
      kind: 'seat',
      position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(42) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(35) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: FLOOR2_M, z: toZ(33) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 15), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'exchange_teller_counter',
      kind: 'counter',
      socket: 'sock_teller_counter',
      node: SCALES_NODE,
      at: Object.freeze([toX(46), toY(FLOOR1 + 12), toZ(64)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'exchange_ledger_station',
      kind: 'station',
      socket: 'sock_vault_assay_station',
      node: VAULT_DOOR_NODE,
      at: Object.freeze([toX(47), toY(FLOOR2 + 10), toZ(53)]),
      rotation: Object.freeze([0, 1, 0, 0]),
      domain: 'bullion_ledger_assay',
    }),
    Object.freeze({
      id: 'exchange_bullion_strongbox',
      kind: 'storage',
      socket: 'sock_bullion_strongbox',
      node: BULLION_CHEST_NODE,
      at: Object.freeze([toX(36), toY(FLOOR1 + 8), toZ(30)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['gold_bullion', 'silver_coin', 'promissory_note', 'gemstone']),
      slots: 20,
    }),
    Object.freeze({
      id: 'exchange_syndic_seat',
      kind: 'seat',
      socket: 'sock_syndic_seat',
      node: MAIN_DOOR_NODE,
      at: Object.freeze([toX(47), toY(FLOOR2 + 6), toZ(42)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function graniteCourseColor(x, y, z) {
  const course = Math.floor(y / 6);
  const block = Math.floor((x + z + (course % 2) * 5) / 10);
  const h = (course * 13 + block * 7) & 3;
  if (h === 0) return PAL.plinthTrim;
  if (h === 1) return PAL.plinthDark;
  return PAL.plinthMid;
}

function ashlarWallColor(x, y, z) {
  const course = Math.floor(y / 6);
  const block = Math.floor((x + z + (course % 2) * 5) / 10);
  const h = (course * 11 + block * 5) & 3;
  return h === 0 ? PAL.wallSecondary : PAL.wallPrimary;
}

function slateRoofColor(x, y, z) {
  const course = Math.floor(y / 4);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  return ((course + block) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
}

function fillRegion(g, x0, x1, y0, y1, z0, z1, colorFn, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function buildWallSconce(g, x, y, z, outDx, outDz) {
  g.box(x, y, z, x, y + 2, z, PAL.ironDark, MAT_METAL);
  const lx = x + outDx;
  const lz = z + outDz;
  g.box(lx, y + 1, lz, lx, y + 1, lz, PAL.brassGold, MAT_METAL);
  g.box(lx, y + 2, lz, lx, y + 3, lz, PAL.amberGlow, MAT_LAMP);
  g.box(lx, y + 4, lz, lx, y + 4, lz, PAL.ironDark, MAT_METAL);
}

function buildBankerLamp(g, cx, baseY, cz) {
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY, cz + 1, PAL.brassGold, MAT_METAL);
  g.box(cx, baseY + 1, cz, cx, baseY + 3, cz, PAL.brassGold, MAT_METAL);
  g.box(cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 4, cz + 1, PAL.greenLampGlow, MAT_LAMP);
  g.box(cx - 1, baseY + 5, cz - 1, cx + 1, baseY + 5, cz + 1, PAL.bankerGreen);
}

function buildBarredWindowZ(g, cx, y0, y1, wallZ, paneList, outSign) {
  const halfW = 5;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const zMin = wallZ - WT + 1;
  const zMax = wallZ;
  g.clearBox(x0, y0, zMin, x1, y1, zMax);
  const trimZ = outSign > 0 ? wallZ + 1 : wallZ - WT;
  g.box(x0 - 1, y0 - 1, zMin, x1 + 1, y0 - 1, zMax, PAL.plinthTrim);
  g.box(x0 - 1, y0 - 1, trimZ, x1 + 1, y0 - 1, trimZ, PAL.plinthTrim);
  g.box(x0 - 1, y1 + 1, zMin, x1 + 1, y1 + 1, zMax, PAL.plinthTrim);
  g.box(x0 - 1, y1 + 1, trimZ, x1 + 1, y1 + 1, trimZ, PAL.plinthTrim);
  g.box(x0 - 1, y0, zMin, x0 - 1, y1, zMax, PAL.wallQuoin);
  g.box(x1 + 1, y0, zMin, x1 + 1, y1, zMax, PAL.wallQuoin);
  const barZ = outSign > 0 ? wallZ : wallZ - WT + 1;
  for (let bx = x0 + 2; bx <= x1 - 2; bx += 3) {
    g.box(bx, y0, barZ, bx, y1, barZ, PAL.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) / 2);
  g.box(x0, midY, barZ, x1, midY, barZ, PAL.ironDark, MAT_METAL);
  const glassZ = outSign > 0 ? wallZ - 2 : wallZ - 1;
  paneList.push(Object.freeze({
    position: Object.freeze([toX(cx + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(glassZ + 0.5)]),
    size: Object.freeze([+(11 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4), 0.04]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xffe2a8,
    opacity: 0.44,
    emissive: 0xffc864,
    emissiveIntensity: 0.48,
  }));
}

function buildBarredWindowX(g, wallX, y0, y1, cz, paneList, outSign) {
  const halfW = 5;
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  const xMin = outSign > 0 ? wallX - WT + 1 : wallX;
  const xMax = outSign > 0 ? wallX : wallX + WT - 1;
  g.clearBox(xMin, y0, z0, xMax, y1, z1);
  const trimX = outSign > 0 ? wallX + 1 : wallX - 1;
  g.box(xMin, y0 - 1, z0 - 1, xMax, y0 - 1, z1 + 1, PAL.plinthTrim);
  g.box(trimX, y0 - 1, z0 - 1, trimX, y0 - 1, z1 + 1, PAL.plinthTrim);
  g.box(xMin, y1 + 1, z0 - 1, xMax, y1 + 1, z1 + 1, PAL.plinthTrim);
  g.box(trimX, y1 + 1, z0 - 1, trimX, y1 + 1, z1 + 1, PAL.plinthTrim);
  g.box(xMin, y0, z0 - 1, xMax, y1, z0 - 1, PAL.wallQuoin);
  g.box(xMin, y0, z1 + 1, xMax, y1, z1 + 1, PAL.wallQuoin);
  const barX = wallX;
  for (let bz = z0 + 2; bz <= z1 - 2; bz += 3) {
    g.box(barX, y0, bz, barX, y1, bz, PAL.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) / 2);
  g.box(barX, midY, z0, barX, midY, z1, PAL.ironDark, MAT_METAL);
  const glassX = outSign > 0 ? wallX - 2 : wallX + 2;
  paneList.push(Object.freeze({
    position: Object.freeze([toX(glassX + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(cz + 0.5)]),
    size: Object.freeze([+(11 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4), 0.04]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
    tint: 0xffe2a8,
    opacity: 0.44,
    emissive: 0xffc864,
    emissiveIntensity: 0.45,
  }));
}

function buildFoundationAndFloors(g) {
  fillRegion(g, A - 2, B + 2, 0, FLOOR1, C - 2, D_WALL + 2, graniteCourseColor);
  for (let z = C + WT; z <= D_WALL - WT; z += 1) {
    for (let x = A + WT; x <= B - WT; x += 1) {
      const tile = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0;
      g.set(x, FLOOR1, z, tile ? PAL.floorLight : PAL.floorDark);
    }
  }
  g.box(A + WT, FLOOR2 - 1, C + WT, B - WT, FLOOR2 - 1, D_WALL - WT, PAL.plinthMid);
  for (let z = C + WT; z <= D_WALL - WT; z += 1) {
    for (let x = A + WT; x <= B - WT; x += 1) {
      const plank = (Math.floor(z / 4) & 1) === 0;
      g.set(x, FLOOR2, z, plank ? PAL.walnutMid : PAL.walnutDark);
    }
  }
}

function buildPerimeterWallsAndRelief(g) {
  const dadoTop = FLOOR1 + 14;
  fillRegion(g, A, B, FLOOR1 + 1, dadoTop, C, C + WT - 1, graniteCourseColor);
  fillRegion(g, A, B, FLOOR1 + 1, dadoTop, D_WALL - WT + 1, D_WALL, graniteCourseColor);
  fillRegion(g, A, A + WT - 1, FLOOR1 + 1, dadoTop, C, D_WALL, graniteCourseColor);
  fillRegion(g, B - WT + 1, B, FLOOR1 + 1, dadoTop, C, D_WALL, graniteCourseColor);

  fillRegion(g, A, B, dadoTop + 1, PLATE, C, C + WT - 1, ashlarWallColor);
  fillRegion(g, A, B, dadoTop + 1, PLATE, D_WALL - WT + 1, D_WALL, ashlarWallColor);
  fillRegion(g, A, A + WT - 1, dadoTop + 1, PLATE, C, D_WALL, ashlarWallColor);
  fillRegion(g, B - WT + 1, B, dadoTop + 1, PLATE, C, D_WALL, ashlarWallColor);

  const bands = [dadoTop, FLOOR2, PLATE - 2, PLATE];
  for (const by of bands) {
    const out = by === PLATE ? 2 : 1;
    g.box(A - out, by, C - out, B + out, by, C, PAL.plinthTrim);
    g.box(A - out, by, D_WALL, B + out, by, D_WALL + out, PAL.plinthTrim);
    g.box(A - out, by, C - out, A, by, D_WALL + out, PAL.plinthTrim);
    g.box(B, by, C - out, B + out, by, D_WALL + out, PAL.plinthTrim);
  }

  for (let y = FLOOR1 + 1; y <= PLATE; y += 1) {
    const qLen = (Math.floor(y / 6) & 1) === 0 ? 7 : 5;
    g.box(A - 1, y, C - 1, A + qLen, y, C, PAL.wallQuoin);
    g.box(A - 1, y, C - 1, A, y, C + qLen, PAL.wallQuoin);
    g.box(B - qLen, y, C - 1, B + 1, y, C, PAL.wallQuoin);
    g.box(B, y, C - 1, B + 1, y, C + qLen, PAL.wallQuoin);
    g.box(A - 1, y, D_WALL, A + qLen, y, D_WALL + 1, PAL.wallQuoin);
    g.box(A - 1, y, D_WALL - qLen, A, y, D_WALL + 1, PAL.wallQuoin);
    g.box(B - qLen, y, D_WALL, B + 1, y, D_WALL + 1, PAL.wallQuoin);
    g.box(B, y, D_WALL - qLen, B + 1, y, D_WALL + 1, PAL.wallQuoin);
  }

  for (const px of [54, 94]) {
    g.box(px - 1, FLOOR1 + 1, D_WALL + 1, px + 1, PLATE - 1, D_WALL + 1, PAL.plinthTrim);
    g.box(px - 1, FLOOR1 + 1, C - 1, px + 1, PLATE - 1, C - 1, PAL.plinthTrim);
  }
}

function buildPorticoAndEntrances(g) {
  // South granite entry stair apron
  g.box(58, 0, D_WALL + 3, 90, FLOOR1, D_WALL + 13, PAL.plinthMid);
  g.box(60, 0, D_WALL + 14, 88, 1, D_WALL + 15, PAL.plinthTrim);
  g.box(62, 0, D_WALL + 16, 86, 0, D_WALL + 17, PAL.plinthDark);

  // Twin projecting granite portico columns
  for (const cx of [60, 85]) {
    g.box(cx - 1, FLOOR1 + 1, D_WALL + 8, cx + 4, FLOOR1 + 4, D_WALL + 13, PAL.plinthDark);
    g.box(cx, FLOOR1 + 5, D_WALL + 9, cx + 3, FLOOR2 - 3, D_WALL + 12, PAL.wallPrimary);
    g.box(cx - 1, FLOOR2 - 2, D_WALL + 8, cx + 4, FLOOR2, D_WALL + 13, PAL.plinthTrim);
  }

  // Portico entablature & 2F supervisor overlook balcony deck
  g.box(58, FLOOR2 - 2, D_WALL + 1, 90, FLOOR2, D_WALL + 13, PAL.plinthTrim);
  // Gilded bronze balance-scale emblem cleanly anchored to entablature face
  g.box(MID_X, FLOOR2 - 2, D_WALL + 13, MID_X, FLOOR2 + 4, D_WALL + 14, PAL.brassGold, MAT_METAL);
  g.box(MID_X - 7, FLOOR2 + 2, D_WALL + 14, MID_X + 7, FLOOR2 + 2, D_WALL + 14, PAL.brassGold, MAT_METAL);
  g.box(MID_X - 7, FLOOR2 - 1, D_WALL + 14, MID_X - 7, FLOOR2 + 2, D_WALL + 14, PAL.brassGold, MAT_METAL);
  g.box(MID_X + 7, FLOOR2 - 1, D_WALL + 14, MID_X + 7, FLOOR2 + 2, D_WALL + 14, PAL.brassGold, MAT_METAL);
  g.box(MID_X - 8, FLOOR2 - 1, D_WALL + 14, MID_X - 6, FLOOR2, D_WALL + 14, PAL.goldBullion, MAT_METAL);
  g.box(MID_X + 6, FLOOR2 - 1, D_WALL + 14, MID_X + 8, FLOOR2, D_WALL + 14, PAL.goldBullion, MAT_METAL);

  // Forged-iron railing on 2F portico overlook balcony
  g.box(59, FLOOR2 + 1, D_WALL + 12, 89, FLOOR2 + 1, D_WALL + 12, PAL.ironDark, MAT_METAL);
  g.box(59, FLOOR2 + 10, D_WALL + 12, 89, FLOOR2 + 10, D_WALL + 12, PAL.ironDark, MAT_METAL);
  for (let rx = 59; rx <= 89; rx += 3) {
    g.box(rx, FLOOR2 + 1, D_WALL + 12, rx, FLOOR2 + 10, D_WALL + 12, PAL.ironDark, MAT_METAL);
  }
  for (const sx of [59, 89]) {
    g.box(sx, FLOOR2 + 10, D_WALL + 1, sx, FLOOR2 + 10, D_WALL + 12, PAL.ironDark, MAT_METAL);
    for (let rz = D_WALL + 2; rz <= D_WALL + 11; rz += 3) {
      g.box(sx, FLOOR2 + 1, rz, sx, FLOOR2 + 10, rz, PAL.ironDark, MAT_METAL);
    }
  }

  // Main South stone arch portal carved via g.clearBox (zero obstruction)
  g.clearBox(65, FLOOR1 + 1, D_WALL - WT, 83, FLOOR1 + 30, D_WALL + 2);
  g.box(63, FLOOR1 + 1, D_WALL + 1, 64, FLOOR1 + 31, D_WALL + 1, PAL.plinthTrim);
  g.box(84, FLOOR1 + 1, D_WALL + 1, 85, FLOOR1 + 31, D_WALL + 1, PAL.plinthTrim);
  g.box(63, FLOOR1 + 31, D_WALL - WT + 1, 85, FLOOR1 + 33, D_WALL + 1, PAL.plinthTrim);
  g.box(68, FLOOR1 + 32, D_WALL + 2, 80, FLOOR1 + 33, D_WALL + 2, PAL.brassGold, MAT_METAL);

  // Kinetic main iron-plated door leaf hinged inside West jamb
  g.box(64, FLOOR1 + 1, D_WALL - 14, 65, FLOOR1 + 28, D_WALL - 4, PAL.ironMid, MAIN_DOOR_NODE);
  g.box(64, FLOOR1 + 8, D_WALL - 13, 65, FLOOR1 + 9, D_WALL - 5, PAL.brassGold, MAIN_DOOR_NODE);
  g.box(64, FLOOR1 + 20, D_WALL - 13, 65, FLOOR1 + 21, D_WALL - 5, PAL.brassGold, MAIN_DOOR_NODE);

  // West armored-cart escort doorway (x=A-2..A+WT, z=66..78, y=FLOOR1+1..FLOOR1+28)
  g.clearBox(A - 2, FLOOR1 + 1, 66, A + WT, FLOOR1 + 28, 78);
  g.box(A - 6, 0, 64, A - 1, FLOOR1, 80, PAL.plinthMid);
  g.box(A - 8, 0, 65, A - 7, 1, 79, PAL.plinthTrim);
  g.box(A - 1, FLOOR1 + 1, 64, A - 1, FLOOR1 + 30, 65, PAL.plinthTrim);
  g.box(A - 1, FLOOR1 + 1, 79, A - 1, FLOOR1 + 30, 80, PAL.plinthTrim);
  g.box(A - 1, FLOOR1 + 29, 64, A + WT - 1, FLOOR1 + 31, 80, PAL.plinthTrim);
  for (let pz = 67; pz <= 77; pz += 2) {
    g.box(A, FLOOR1 + 29, pz, A, FLOOR1 + 30, pz, PAL.ironDark, MAT_METAL);
  }

  // 2F Supervisor Overlook Balcony doorway carved via g.clearBox
  g.clearBox(68, FLOOR2 + 1, D_WALL - WT, 80, FLOOR2 + 27, D_WALL + 2);
  g.box(66, FLOOR2 + 1, D_WALL + 1, 67, FLOOR2 + 28, D_WALL + 1, PAL.plinthTrim);
  g.box(81, FLOOR2 + 1, D_WALL + 1, 82, FLOOR2 + 28, D_WALL + 1, PAL.plinthTrim);
  g.box(66, FLOOR2 + 28, D_WALL - WT + 1, 82, FLOOR2 + 30, D_WALL + 1, PAL.plinthTrim);

  // Nocturnal brass wall sconces flanking South portico, West escort door, and 2F balcony door
  buildWallSconce(g, 58, FLOOR1 + 18, D_WALL + 1, 0, 1);
  buildWallSconce(g, 90, FLOOR1 + 18, D_WALL + 1, 0, 1);
  buildWallSconce(g, A - 1, FLOOR1 + 18, 62, -1, 0);
  buildWallSconce(g, A - 1, FLOOR1 + 18, 82, -1, 0);
  buildWallSconce(g, 64, FLOOR2 + 16, D_WALL + 1, 0, 1);
  buildWallSconce(g, 84, FLOOR2 + 16, D_WALL + 1, 0, 1);
}

function buildWindowsAndBanners(g, glassPanes, clothParts) {
  buildBarredWindowZ(g, 38, FLOOR1 + 10, FLOOR1 + 26, D_WALL, glassPanes, 1);
  buildBarredWindowZ(g, 110, FLOOR1 + 10, FLOOR1 + 26, D_WALL, glassPanes, 1);
  buildBarredWindowZ(g, 38, FLOOR2 + 8, FLOOR2 + 24, D_WALL, glassPanes, 1);
  buildBarredWindowZ(g, 110, FLOOR2 + 8, FLOOR2 + 24, D_WALL, glassPanes, 1);

  buildBarredWindowZ(g, 42, FLOOR1 + 12, FLOOR1 + 26, C + WT - 1, glassPanes, -1);
  buildBarredWindowZ(g, 74, FLOOR1 + 12, FLOOR1 + 26, C + WT - 1, glassPanes, -1);
  buildBarredWindowZ(g, 42, FLOOR2 + 8, FLOOR2 + 24, C + WT - 1, glassPanes, -1);
  buildBarredWindowZ(g, 74, FLOOR2 + 8, FLOOR2 + 24, C + WT - 1, glassPanes, -1);

  // West facade barred windows (North of chimney on 1F, South of chimney on 2F)
  buildBarredWindowX(g, A, FLOOR1 + 12, FLOOR1 + 26, 33, glassPanes, -1);
  buildBarredWindowX(g, A, FLOOR2 + 8, FLOOR2 + 24, 70, glassPanes, -1);

  // East facade barred windows
  buildBarredWindowX(g, B, FLOOR1 + 12, FLOOR1 + 26, 54, glassPanes, 1);
  buildBarredWindowX(g, B, FLOOR2 + 8, FLOOR2 + 24, 54, glassPanes, 1);

  // Deep-teal exchange banners with iron brackets anchored directly to walls
  const bannerSpecs = [
    { x: 54, y: FLOOR2 + 22, wallZ: D_WALL, outZ: D_WALL + 2, ry: 0 },
    { x: 94, y: FLOOR2 + 22, wallZ: D_WALL, outZ: D_WALL + 2, ry: 0 },
    { x: 54, y: FLOOR2 + 22, wallZ: C, outZ: C - 2, ry: Math.PI },
    { x: 94, y: FLOOR2 + 22, wallZ: C, outZ: C - 2, ry: Math.PI },
  ];
  for (const bs of bannerSpecs) {
    const z0 = Math.min(bs.wallZ, bs.outZ);
    const z1 = Math.max(bs.wallZ, bs.outZ);
    g.box(bs.x, bs.y + 8, z0, bs.x, bs.y + 8, z1, PAL.ironDark, MAT_METAL);
    g.box(bs.x - 4, bs.y + 8, bs.outZ, bs.x + 4, bs.y + 8, bs.outZ, PAL.ironDark, MAT_METAL);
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

function buildRoofCupolaAndChimney(g) {
  const rise = ROOF_TOP - PLATE;
  for (let dy = 1; dy <= rise; dy += 1) {
    const y = PLATE + dy;
    const inset = Math.floor(dy * 1.15);
    const x0 = A - 2 + inset;
    const x1 = B + 2 - inset;
    const z0 = C - 2 + inset;
    const z1 = D_WALL + 2 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    if (dy === rise) {
      fillRegion(g, x0, x1, y, y, z0, z1, slateRoofColor);
    } else {
      fillRegion(g, x0, x1, y, y, z0, z0 + 2, slateRoofColor);
      fillRegion(g, x0, x1, y, y, z1 - 2, z1, slateRoofColor);
      fillRegion(g, x0, x0 + 2, y, y, z0, z1, slateRoofColor);
      fillRegion(g, x1 - 2, x1, y, y, z0, z1, slateRoofColor);
      g.box(x0, y, z0, x0 + 1, y, z0 + 1, PAL.brassGold, MAT_METAL);
      g.box(x1 - 1, y, z0, x1, y, z0 + 1, PAL.brassGold, MAT_METAL);
      g.box(x0, y, z1 - 1, x0 + 1, y, z1, PAL.brassGold, MAT_METAL);
      g.box(x1 - 1, y, z1 - 1, x1, y, z1, PAL.brassGold, MAT_METAL);
    }
  }

  const cupR = 11;
  g.box(MID_X - cupR, ROOF_TOP, MID_Z - cupR, MID_X + cupR, ROOF_TOP + 2, MID_Z + cupR, PAL.plinthTrim);
  for (let y = ROOF_TOP + 3; y <= ROOF_TOP + 11; y += 1) {
    for (const dx of [-cupR + 1, -4, 4, cupR - 1]) {
      g.set(MID_X + dx, y, MID_Z - cupR + 1, PAL.ironDark, MAT_METAL);
      g.set(MID_X + dx, y, MID_Z + cupR - 1, PAL.ironDark, MAT_METAL);
    }
    for (const dz of [-cupR + 1, -4, 4, cupR - 1]) {
      g.set(MID_X - cupR + 1, y, MID_Z + dz, PAL.ironDark, MAT_METAL);
      g.set(MID_X + cupR - 1, y, MID_Z + dz, PAL.ironDark, MAT_METAL);
    }
  }
  g.box(MID_X - 4, ROOF_TOP + 3, MID_Z - 4, MID_X + 4, ROOF_TOP + 11, MID_Z + 4, PAL.amberGlow, MAT_LAMP);
  for (let dy = 0; dy <= 7; dy += 1) {
    const r = Math.max(2, cupR - Math.floor(dy * 1.4));
    g.box(MID_X - r, ROOF_TOP + 12 + dy, MID_Z - r, MID_X + r, ROOF_TOP + 12 + dy, MID_Z + r, PAL.roofMain);
  }
  g.box(MID_X, CUPOLA_TOP - 2, MID_Z, MID_X, CUPOLA_TOP + 4, MID_Z, PAL.brassGold, MAT_METAL);

  // West (-X) granite hearth chimney with continuous hollow smoke flue
  fillRegion(g, 14, 22, 0, CHIMNEY_TOP, 45, 53, graniteCourseColor);
  g.box(13, CHIMNEY_TOP - 2, 44, 23, CHIMNEY_TOP, 54, PAL.plinthTrim);
  g.clearBox(17, FLOOR1 + 3, 48, 19, CHIMNEY_TOP + 2, 50);
  g.box(A + WT, FLOOR2 + 1, 44, A + WT + 3, FLOOR2 + 16, 54, PAL.plinthMid);
  g.clearBox(A, FLOOR2 + 2, 46, A + WT + 3, FLOOR2 + 12, 52);
  g.clearBox(19, FLOOR2 + 4, 48, A, FLOOR2 + 11, 50);
  g.box(A + 1, FLOOR2 + 1, 47, A + 3, FLOOR2 + 2, 51, PAL.hearthGlow, MAT_LAMP);
}

function buildInteriorAndStaircase(g) {
  // === 1. Continuous 1:2 Walkable Two-Flight Stone Staircase (NE/East wing, dy=1, run=2) ===
  // Flush stairwell cutout in 2F slab (x=68..121, z=22..74) with >= 2.5m headroom everywhere
  g.clearBox(68, FLOOR2 - 1, 22, 121, FLOOR2 + 32, 74);

  // Flight 1: West-to-East along North wall (z=22..34, 13 voxels = 1.04m wide)
  // 20 steps: sy = 3..22, tread = 2 voxels (sx0 = 68 + s*2 .. 106)
  for (let s = 0; s < 20; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 68 + s * 2;
    fillRegion(g, sx0, sx0 + 1, FLOOR1 + 1, sy - 1, 22, 34, graniteCourseColor);
    g.box(sx0, sy, 22, sx0 + 1, sy, 34, PAL.plinthTrim);
  }
  // Mid-landing at NE corner (x=108..121, z=22..36, topY=22)
  fillRegion(g, 108, 121, FLOOR1 + 1, 21, 22, 36, graniteCourseColor);
  g.box(108, 22, 22, 121, 22, 36, PAL.plinthTrim);

  // Flight 2: North-to-South along East wall (x=108..121, 14 voxels = 1.12m wide)
  // 19 steps: sy = 23..41, tread = 2 voxels (sz0 = 37 + s*2 .. 73)
  for (let s = 0; s < 19; s += 1) {
    const sy = 23 + s;
    const sz0 = 37 + s * 2;
    fillRegion(g, 108, 121, FLOOR1 + 1, sy - 1, sz0, sz0 + 1, graniteCourseColor);
    g.box(108, sy, sz0, 121, sy, sz0 + 1, PAL.plinthTrim);
  }
  // Flush 2F arrival landing at SE corner (x=106..121, z=75..82, y=FLOOR2)
  g.box(106, FLOOR2 - 1, 75, 121, FLOOR2 - 1, 82, PAL.plinthMid);
  g.box(106, FLOOR2, 75, 121, FLOOR2, 82, PAL.walnutMid);

  // Forged-iron stairwell balustrade on 2F (top landing exit x=108..121, z=75 stays 100% open)
  g.box(67, FLOOR2 + 10, 22, 67, FLOOR2 + 10, 75, PAL.ironDark, MAT_METAL);
  for (let bz = 22; bz <= 75; bz += 4) {
    g.box(67, FLOOR2 + 1, bz, 67, FLOOR2 + 10, bz, PAL.ironDark, MAT_METAL);
  }
  g.box(67, FLOOR2 + 10, 75, 106, FLOOR2 + 10, 75, PAL.ironDark, MAT_METAL);
  for (let bx = 71; bx <= 106; bx += 4) {
    g.box(bx, FLOOR2 + 1, 75, bx, FLOOR2 + 10, 75, PAL.ironDark, MAT_METAL);
  }

  // === 2. 1F Iron-Grate Teller Counter & Brass Balance Scales ===
  g.box(28, FLOOR1 + 1, 58, 60, FLOOR1 + 11, 63, PAL.plinthMid);
  g.box(27, FLOOR1 + 12, 57, 61, FLOOR1 + 13, 64, PAL.walnutDark);
  g.box(28, FLOOR1 + 26, 62, 60, FLOOR1 + 27, 62, PAL.ironDark, MAT_METAL);
  for (let tx = 28; tx <= 60; tx += 3) {
    const isWindow = (tx >= 36 && tx <= 40) || (tx >= 48 && tx <= 52);
    const barMinY = isWindow ? FLOOR1 + 20 : FLOOR1 + 14;
    g.box(tx, barMinY, 62, tx, FLOOR2 - 2, 62, PAL.ironDark, MAT_METAL);
  }
  g.box(46, FLOOR1 + 14, 62, 46, FLOOR1 + 21, 62, PAL.brassGold, SCALES_NODE);
  g.box(43, FLOOR1 + 20, 62, 49, FLOOR1 + 20, 62, PAL.brassGold, SCALES_NODE);
  g.box(43, FLOOR1 + 18, 62, 44, FLOOR1 + 19, 62, PAL.goldBullion, SCALES_NODE);
  g.box(48, FLOOR1 + 18, 62, 49, FLOOR1 + 19, 62, PAL.goldBullion, SCALES_NODE);
  buildBankerLamp(g, 32, FLOOR1 + 14, 59);
  buildBankerLamp(g, 56, FLOOR1 + 14, 59);

  // === 3. 1F Rear Thick-Walled Granite Bullion Vault (x=26..65, z=22..48) ===
  fillRegion(g, 62, 65, FLOOR1 + 1, FLOOR2 - 2, 22, 48, graniteCourseColor);
  fillRegion(g, 26, 65, FLOOR1 + 1, FLOOR2 - 2, 45, 48, graniteCourseColor);
  g.clearBox(45, FLOOR1 + 1, 44, 57, FLOOR1 + 26, 49);
  g.box(44, FLOOR1 + 1, 45, 44, FLOOR1 + 27, 48, PAL.ironDark, MAT_METAL);
  g.box(58, FLOOR1 + 1, 45, 58, FLOOR1 + 27, 48, PAL.ironDark, MAT_METAL);
  g.box(44, FLOOR1 + 27, 45, 58, FLOOR1 + 28, 48, PAL.ironDark, MAT_METAL);
  g.box(43, FLOOR1 + 1, 49, 44, FLOOR1 + 25, 56, PAL.ironMid, VAULT_DOOR_NODE);
  g.box(43, FLOOR1 + 12, 51, 44, FLOOR1 + 15, 54, PAL.brassGold, VAULT_DOOR_NODE);

  g.box(50, FLOOR1 + 1, 25, 58, FLOOR1 + 6, 33, PAL.walnutDark);
  g.box(51, FLOOR1 + 7, 26, 57, FLOOR1 + 9, 32, PAL.goldBullion, MAT_METAL);
  g.box(52, FLOOR1 + 10, 27, 56, FLOOR1 + 11, 31, PAL.goldBullion, MAT_METAL);
  g.box(29, FLOOR1 + 1, 35, 36, FLOOR1 + 5, 41, PAL.silverIngot, MAT_METAL);
  g.box(31, FLOOR1 + 1, 25, 41, FLOOR1 + 7, 32, PAL.walnutDark);
  g.box(31, FLOOR1 + 1, 25, 41, FLOOR1 + 2, 32, PAL.ironDark, MAT_METAL);
  g.box(31, FLOOR1 + 8, 25, 41, FLOOR1 + 10, 32, PAL.ironMid, BULLION_CHEST_NODE);
  g.box(35, FLOOR1 + 8, 32, 37, FLOOR1 + 9, 32, PAL.brassGold, BULLION_CHEST_NODE);

  buildWallSconce(g, 54, FLOOR1 + 22, 22, 0, 1);

  // === 4. 2F Master Ledger & Vault Supervisor Loft (West wing x=26..66, South gallery z=75..82) ===
  g.box(34, FLOOR2 + 1, 48, 36, FLOOR2 + 10, 50, PAL.walnutDark);
  g.box(58, FLOOR2 + 1, 48, 60, FLOOR2 + 10, 50, PAL.walnutDark);
  g.box(34, FLOOR2 + 1, 56, 36, FLOOR2 + 10, 58, PAL.walnutDark);
  g.box(58, FLOOR2 + 1, 56, 60, FLOOR2 + 10, 58, PAL.walnutDark);
  g.box(33, FLOOR2 + 11, 47, 61, FLOOR2 + 12, 59, PAL.walnutMid);
  g.box(38, FLOOR2 + 13, 51, 44, FLOOR2 + 14, 55, PAL.parchment);
  g.box(51, FLOOR2 + 13, 51, 57, FLOOR2 + 14, 55, PAL.bankerGreen);
  buildBankerLamp(g, 47, FLOOR2 + 13, 53);

  g.box(45, FLOOR2 + 1, 40, 49, FLOOR2 + 6, 44, PAL.walnutDark);
  g.box(45, FLOOR2 + 7, 40, 49, FLOOR2 + 14, 41, PAL.walnutMid);

  g.box(30, FLOOR2 + 1, 22, 62, FLOOR2 + 24, 26, PAL.walnutDark);
  for (let sy = FLOOR2 + 5; sy <= FLOOR2 + 20; sy += 5) {
    g.box(32, sy, 23, 60, sy + 2, 26, shadeColorHex(PAL.bankerGreen, 1.1));
    g.box(38, sy, 23, 44, sy + 2, 26, PAL.parchment);
    g.box(50, sy, 23, 56, sy + 2, 26, PAL.brassGold);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndFloors(g);
  buildPerimeterWallsAndRelief(g);
  buildPorticoAndEntrances(g);
  buildWindowsAndBanners(g, glassPanes, clothParts);
  buildRoofCupolaAndChimney(g);
  buildInteriorAndStaircase(g);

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
