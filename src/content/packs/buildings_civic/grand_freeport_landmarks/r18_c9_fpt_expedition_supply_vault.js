/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/r18_c9_fpt_expedition_supply_vault.js
 * Phase 2 Part B (Wave P2R07 Seat 1) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c9_fpt_expedition_supply_vault` (深井远征补给金库 / Deepwell Expedition Supply Vault)
 *
 * Key Remaster Improvements:
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `supply_vault_lock_wheel` (armored bronze lock wheel), `supply_vault_hoist_boom` (roof freight hoist boom),
 *   and `supply_vault_front_door` (armored vault door leaf hinged open inside left jamb)
 * - Four atomicSpec v1 ports: `control` x2 (lock wheel & roof hoist), `door` x1, `text` x1
 * - Truly hollowed unobstructed front main vault portal (clearWidth = 2.40m, clearHeight = 3.04m)
 *   and rear freight arch (clearWidth = 1.76m, clearHeight = 2.40m), zero glass/collider blockage
 * - Four-facade high-relief Freeport citadel granite & black-iron architecture: battered corner bastions,
 *   forged-iron riveted straps, arched stone portico, iron-barred clerestory grilles, and copper-clad roof
 * - Pure empty enterable 2-story vault shell (zero baked crates, chests, racks, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), zero legacy waterFeatures
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_expedition_supply_vault';

const VS = 0.08;
const DIM_X = 180;
const DIM_Y = 158;
const DIM_Z = 166;
const CX = 90;
const CZ = 82;

const GRADE = 6;
const FLOOR2 = 52;
const PLATE = 96;

const PLAN_A = 18;
const PLAN_B = 162;
const PLAN_C = 22;
const PLAN_D = 142;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 15; // 30 * 0.08 = 2.40m clear width
const MAIN_DOOR_H = 38;  // 38 * 0.08 = 3.04m clear height
const REAR_DOOR_HW = 11; // 22 * 0.08 = 1.76m clear width
const REAR_DOOR_H = 30;  // 30 * 0.08 = 2.40m clear height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
});

const SHELL_SPEC = Object.freeze({
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  groundOffsetY: 0,
  plinthHeightM: r4(GRADE * VS),
  plateHeightM: r4(PLATE * VS),
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  mainPortal: Object.freeze({
    id: 'vault_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'vault_rear_freight_portal',
    face: 'rear',
    clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
    clearHeightM: r4(REAR_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    face: 'front',
    x: CX,
    y: GRADE,
    z: PLAN_D,
    widthMeters: r4(MAIN_DOOR_HW * 2 * VS),
    heightMeters: r4(MAIN_DOOR_H * VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'vault_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'vault_rear_freight_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_C - CZ) * VS),
      clearWidthM: r4(REAR_DOOR_HW * 2 * VS),
      clearHeightM: r4(REAR_DOOR_H * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'expedition_vault_ground_hall',
      name: '一层深井远征防盗金库大厅',
      story: 1,
      floorY: r4(GRADE * VS),
      ceilingY: r4((FLOOR2 - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
    Object.freeze({
      id: 'expedition_vault_upper_gallery',
      name: '二层远征军需吊装回廊',
      story: 2,
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((PLATE - 3) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井远征补给金库',
  nameEn: 'Deepwell Expedition Supply Vault',
  lore: '花岗岩堡垒垛墙与锻铁铆箍加固的双层远征军需金库空壳，铜皮覆顶并设屋顶货运吊装滑车，主拱门内侧挂有可动铆铁防盗门扇与黄铜锁轮转盘，四向立面均具铁栅气窗与高浮雕柱式。',
  shortName: 'expedition_supply_vault',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  packId: 'pack_c9_grand_freeport_landmarks',
  districtId: 'freeport_deepwell_monument_plaza',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'bastion_vault',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  groundOffsetY: 0,
  minY: 0,
  footprintW: r4((PLAN_B - PLAN_A) * VS),
  footprintD: r4((PLAN_D - PLAN_C) * VS),
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
  doorClearHeightM: r4(MAIN_DOOR_H * VS),
  shellSpec: SHELL_SPEC,
  serviceSocketIds: Object.freeze(['fp_srv_deepwell_vault']),
  tags: Object.freeze(['freeport', 'landmark', 'vault', 'quartermaster', 'deepwell', 'r18_remaster']),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'civic_supply_vault',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('vault_lock_wheel_socket', 'turn_vault_lock_wheel', [-0.6, 0.48, 3.8], [-1.15, 0.48, 3.8], [-0.4, 0.48, 3.4], -Math.PI * 0.5),
    makeSocket('vault_hoist_winch_socket', 'operate_roof_hoist', [0, 0.48, 6.2], [0, 0.48, 5.4], [0, 0.48, 6.5], Math.PI),
    makeSocket('vault_main_portal_socket', 'open_vault_door', [0, 0, 6.6], [0, 0.48, 5.2], [0, 0, 6.9], Math.PI),
    makeSocket('vault_plaque_socket', 'read_text', [1.68, 0, 6.5], [1.68, 0.48, 5.8], [1.68, 0, 6.8], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vault_lock_wheel_dial',
      kind: 'control',
      node: 'supply_vault_lock_wheel',
      socket: 'vault_lock_wheel_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D - 13 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_roof_hoist_winch',
      kind: 'control',
      node: 'supply_vault_hoist_boom',
      socket: 'vault_hoist_winch_socket',
      at: Object.freeze([0, r4((PLATE + 14) * VS), r4((PLAN_D + 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_armored_portal',
      kind: 'door',
      node: 'supply_vault_front_door',
      socket: 'vault_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 2 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_armored_portal_control',
      kind: 'control',
      node: 'supply_vault_front_door',
      socket: 'vault_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 2 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_quartermaster_plaque',
      kind: 'text',
      socket: 'vault_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 6 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D + 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const PAL = FREEPORT_DISTRICT_PALETTES.citadel_granite_blackiron;

const C = Object.freeze({
  plinthA: PAL.foundationA,
  plinthB: PAL.foundationB,
  plinthTrim: PAL.foundationTrim,
  moss: PAL.tideMossA,
  wallMain: PAL.wallPrimary,
  wallSec: PAL.wallSecondary,
  wallRecess: PAL.wallTertiary,
  wallShadow: PAL.wallShadow,
  quoinDark: PAL.quoinDark,
  quoinLight: PAL.quoinLight,
  pilaster: PAL.pilasterStone,
  cornice: PAL.corniceTrim,
  timberDark: PAL.timberFrame,
  timberPlank: PAL.timberPlank,
  timberLight: PAL.timberLight,
  copperMain: PAL.verdigrisHex,
  copperDark: 0x36665a,
  copperLight: 0x5c9c8c,
  copperSeam: 0x294d44,
  slateDark: PAL.roofDark,
  ironDark: PAL.metalDark,
  ironMid: 0x424a52,
  ironRivet: 0x626c75,
  bronzeMid: PAL.bronzeMid,
  bronzeBright: PAL.bronzeBright,
  floorStone: 0x585e68,
  floorBorder: 0x454a52,
  awningA: PAL.awningA,
  awningB: PAL.awningB,
});

function box(g, x0, y0, z0, x1, y1, z1, col, mat) {
  if (x1 < x0 || y1 < y0 || z1 < z0) return;
  if (mat !== undefined) {
    g.box(
      Math.round(x0),
      Math.round(y0),
      Math.round(z0),
      Math.round(x1),
      Math.round(y1),
      Math.round(z1),
      col,
      mat
    );
  } else {
    g.box(
      Math.round(x0),
      Math.round(y0),
      Math.round(z0),
      Math.round(x1),
      Math.round(y1),
      Math.round(z1),
      col
    );
  }
}

function clear(g, x0, y0, z0, x1, y1, z1) {
  if (x1 < x0 || y1 < y0 || z1 < z0) return;
  g.clearBox(
    Math.round(x0),
    Math.round(y0),
    Math.round(z0),
    Math.round(x1),
    Math.round(y1),
    Math.round(z1)
  );
}

function buildFoundationAndShell(g) {
  // Grounded granite plinth flush at Y = 0
  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 2, PLAN_D + 5, C.plinthA);
  box(g, PLAN_A - 3, 3, PLAN_C - 3, PLAN_B + 3, GRADE - 1, PLAN_D + 3, C.plinthB);
  box(g, PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_C - 2, C.plinthTrim);
  box(g, PLAN_A - 4, GRADE - 1, PLAN_D + 2, PLAN_B + 4, GRADE - 1, PLAN_D + 4, C.plinthTrim);
  box(g, PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_A - 2, GRADE - 1, PLAN_D + 4, C.plinthTrim);
  box(g, PLAN_B + 2, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 4, C.plinthTrim);

  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_A + 4, 1, PLAN_C - 5, C.moss);
  box(g, PLAN_B - 4, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_C - 5, C.moss);

  // Story 1 exterior masonry walls
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, C.wallMain);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, C.wallMain);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, C.wallMain);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, C.wallMain);

  // Story 2 exterior masonry walls
  box(g, PLAN_A + 1, FLOOR2, PLAN_C + 1, PLAN_B - 1, PLATE, PLAN_C + 4, C.wallSec);
  box(g, PLAN_A + 1, FLOOR2, PLAN_D - 4, PLAN_B - 1, PLATE, PLAN_D - 1, C.wallSec);
  box(g, PLAN_A + 1, FLOOR2, PLAN_C + 1, PLAN_A + 4, PLATE, PLAN_D - 1, C.wallSec);
  box(g, PLAN_B - 4, FLOOR2, PLAN_C + 1, PLAN_B - 1, PLATE, PLAN_D - 1, C.wallSec);

  // Stringcourse granite belt at FLOOR2
  box(g, PLAN_A - 2, FLOOR2 - 2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_C + 1, C.cornice);
  box(g, PLAN_A - 2, FLOOR2 - 2, PLAN_D - 1, PLAN_B + 2, FLOOR2, PLAN_D + 2, C.cornice);
  box(g, PLAN_A - 2, FLOOR2 - 2, PLAN_C - 2, PLAN_A + 1, FLOOR2, PLAN_D + 2, C.cornice);
  box(g, PLAN_B - 1, FLOOR2 - 2, PLAN_C - 2, PLAN_B + 2, FLOOR2, PLAN_D + 2, C.cornice);

  // Forged black-iron perimeter girdle strap
  box(g, PLAN_A - 3, FLOOR2 - 4, PLAN_C - 2, PLAN_B + 3, FLOOR2 - 3, PLAN_C - 1, C.ironDark);
  box(g, PLAN_A - 3, FLOOR2 - 4, PLAN_D + 1, PLAN_B + 3, FLOOR2 - 3, PLAN_D + 2, C.ironDark);
  box(g, PLAN_A - 2, FLOOR2 - 4, PLAN_C - 3, PLAN_A - 1, FLOOR2 - 3, PLAN_D + 3, C.ironDark);
  box(g, PLAN_B + 1, FLOOR2 - 4, PLAN_C - 3, PLAN_B + 2, FLOOR2 - 3, PLAN_D + 3, C.ironDark);

  // Heavy stepped cornice & parapet eaves at PLATE
  box(g, PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_C + 2, C.cornice);
  box(g, PLAN_A - 3, PLATE - 2, PLAN_D - 2, PLAN_B + 3, PLATE + 1, PLAN_D + 3, C.cornice);
  box(g, PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_A + 2, PLATE + 1, PLAN_D + 3, C.cornice);
  box(g, PLAN_B - 2, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_D + 3, C.cornice);

  // Interior Stone Flagged Ground Floor (pure empty)
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, C.floorStone);
  box(g, PLAN_A + 5, GRADE - 1, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_C + 7, C.floorBorder);
  box(g, PLAN_A + 5, GRADE - 1, PLAN_D - 7, PLAN_B - 5, GRADE - 1, PLAN_D - 5, C.floorBorder);

  // Interior Story 2 Perimeter Mezzanine Deck with central open freight hoist well
  box(g, PLAN_A + 5, FLOOR2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR2 - 1, PLAN_D - 5, C.timberPlank);
  clear(g, CX - 26, FLOOR2 - 3, CZ - 18, CX + 26, FLOOR2, CZ + 18);
  box(g, CX - 27, FLOOR2, CZ - 19, CX + 27, FLOOR2 + 1, CZ - 18, C.timberDark);
  box(g, CX - 27, FLOOR2, CZ + 18, CX + 27, FLOOR2 + 1, CZ + 19, C.timberDark);
  box(g, CX - 27, FLOOR2, CZ - 19, CX - 26, FLOOR2 + 1, CZ + 19, C.timberDark);
  box(g, CX + 26, FLOOR2, CZ - 19, CX + 27, FLOOR2 + 1, CZ + 19, C.timberDark);

  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 22) {
    box(g, x - 1, PLATE - 3, PLAN_C + 5, x + 1, PLATE - 1, PLAN_D - 5, C.timberDark);
  }
}

function buildCornerBastionsAndButtresses(g) {
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];

  for (const [cx, cz, dx, dz] of corners) {
    const x0 = dx < 0 ? cx - 6 : cx - 4;
    const x1 = dx < 0 ? cx + 4 : cx + 6;
    const z0 = dz < 0 ? cz - 6 : cz - 4;
    const z1 = dz < 0 ? cz + 4 : cz + 6;

    box(g, x0 - (dx < 0 ? 1 : 0), 0, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), GRADE + 8, z1 + (dz > 0 ? 1 : 0), C.plinthB);
    box(g, x0, GRADE + 9, z0, x1, PLATE + 5, z1, C.quoinDark);
    for (let y = GRADE + 6; y < PLATE - 4; y += 8) {
      box(g, x0 - (dx < 0 ? 1 : 0), y, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), y + 3, z1 + (dz > 0 ? 1 : 0), C.quoinLight);
    }
    for (const sy of [GRADE + 18, FLOOR2 + 14, PLATE - 10]) {
      box(g, x0 - (dx < 0 ? 2 : 0), sy, z0 - (dz < 0 ? 2 : 0), x1 + (dx > 0 ? 2 : 0), sy + 2, z1 + (dz > 0 ? 2 : 0), C.ironDark);
      const rx = dx < 0 ? x0 - 2 : x1 + 2;
      const rz = dz < 0 ? z0 - 2 : z1 + 2;
      box(g, rx, sy + 1, rz, rx, sy + 1, rz, C.ironRivet);
    }
    box(g, x0 - 1, PLATE + 5, z0 - 1, x1 + 1, PLATE + 7, z1 + 1, C.cornice);
    box(g, x0 + 1, PLATE + 8, z0 + 1, x1 - 1, PLATE + 11, z1 - 1, C.copperMain);
    box(g, x0 + 3, PLATE + 12, z0 + 3, x1 - 3, PLATE + 14, z1 - 3, C.bronzeMid);
  }
}

function buildFrontAndRearPorticos(g, clothSpecs) {
  const pX0 = CX - MAIN_DOOR_HW - 11;
  const pX1 = CX + MAIN_DOOR_HW + 11;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 11;

  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, C.plinthA);
  box(g, CX - MAIN_DOOR_HW - 6, 0, pZ1 + 3, CX + MAIN_DOOR_HW + 6, 1, pZ1 + 9, C.plinthB);
  box(g, CX - MAIN_DOOR_HW - 4, 2, pZ1 + 3, CX + MAIN_DOOR_HW + 4, 3, pZ1 + 6, C.plinthTrim);
  box(g, CX - MAIN_DOOR_HW - 2, 4, pZ1 + 2, CX + MAIN_DOOR_HW + 2, GRADE - 1, pZ1 + 4, C.cornice);

  box(g, pX0, GRADE, pZ0, CX - MAIN_DOOR_HW - 1, FLOOR2 + 4, pZ1, C.pilaster);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, pZ0, pX1, FLOOR2 + 4, pZ1, C.pilaster);
  for (const sy of [GRADE + 12, GRADE + 26, FLOOR2 - 4]) {
    box(g, pX0 - 1, sy, pZ0, CX - MAIN_DOOR_HW - 1, sy + 1, pZ1 + 1, C.ironDark);
    box(g, CX + MAIN_DOOR_HW + 1, sy, pZ0, pX1 + 1, sy + 1, pZ1 + 1, C.ironDark);
  }

  box(g, pX0 - 1, GRADE + MAIN_DOOR_H - 6, pZ0, pX1 + 1, FLOOR2 + 8, pZ1 + 1, C.wallMain);
  box(g, pX0 - 2, FLOOR2 + 6, pZ0, pX1 + 2, FLOOR2 + 9, pZ1 + 2, C.cornice);
  for (let step = 0; step < 6; step += 1) {
    box(g, pX0 - 1 + step, FLOOR2 + 10 + step, pZ0, pX1 + 1 - step, FLOOR2 + 10 + step, pZ1 + 1 - step, C.copperMain);
  }

  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 3; dx <= MAIN_DOOR_HW + 3; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 4; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.2) {
        const col = Math.abs(dx) <= 2 && dy >= MAIN_DOOR_HW - 1 ? C.bronzeBright : (Math.floor(dx + dy) % 2 === 0 ? C.cornice : C.quoinDark);
        box(g, CX + dx, archCy + dy, pZ1 + 1, CX + dx, archCy + dy, pZ1 + 2, col);
      }
    }
  }

  const plaqueMat = paint('endgrain', C.bronzeBright);
  box(g, CX + MAIN_DOOR_HW + 3, GRADE + 14, pZ1 + 1, CX + MAIN_DOOR_HW + 9, GRADE + 22, pZ1 + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 2, GRADE + 13, pZ1 + 1, CX + MAIN_DOOR_HW + 10, GRADE + 13, pZ1 + 2, C.ironDark);
  box(g, CX + MAIN_DOOR_HW + 2, GRADE + 23, pZ1 + 1, CX + MAIN_DOOR_HW + 10, GRADE + 23, pZ1 + 2, C.ironDark);

  for (const sx of [CX - MAIN_DOOR_HW - 6, CX + MAIN_DOOR_HW + 6]) {
    box(g, sx - 1, GRADE + 28, pZ1 + 1, sx + 1, GRADE + 29, pZ1 + 4, C.ironDark);
    box(g, sx - 1, GRADE + 23, pZ1 + 2, sx + 1, GRADE + 27, pZ1 + 4, C.bronzeMid);
    box(g, sx, GRADE + 24, pZ1 + 3, sx, GRADE + 26, pZ1 + 3, PAL.lanternCore);
  }

  // Truly hollowed unobstructed main front vault portal (clearWidth = 2.40m, clearHeight = 3.04m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, GRADE + MAIN_DOOR_H - MAIN_DOOR_HW, pZ1 + 4);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, pZ1 + 4);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 4, pZ1 + 4);

  // Upper Story 2 front recessed hoist loft gable frame
  box(g, CX - 14, FLOOR2 + 12, PLAN_D - 1, CX - 11, PLATE + 14, PLAN_D + 2, C.pilaster);
  box(g, CX + 11, FLOOR2 + 12, PLAN_D - 1, CX + 14, PLATE + 14, PLAN_D + 2, C.pilaster);
  box(g, CX - 15, PLATE + 12, PLAN_D - 1, CX + 15, PLATE + 16, PLAN_D + 3, C.cornice);
  box(g, CX - 10, FLOOR2 + 14, PLAN_D - 3, CX + 10, PLATE - 4, PLAN_D - 2, C.timberDark);
  box(g, CX - 10, FLOOR2 + 26, PLAN_D - 1, CX + 10, FLOOR2 + 28, PLAN_D, C.ironDark);
  box(g, CX - 1, FLOOR2 + 14, PLAN_D - 1, CX + 1, PLATE - 4, PLAN_D, C.ironDark);

  for (const side of [-1, 1]) {
    const ax = side < 0 ? PLAN_A + 28 : PLAN_B - 28;
    box(g, ax - 11, GRADE + 26, PLAN_D, ax - 10, GRADE + 28, PLAN_D + 7, C.ironDark);
    box(g, ax + 10, GRADE + 26, PLAN_D, ax + 11, GRADE + 28, PLAN_D + 7, C.ironDark);
    clothSpecs.push({
      vx: ax,
      vy: GRADE + 27,
      vz: PLAN_D + 4,
      wM: r4(22 * VS),
      hM: r4(9 * VS),
      rot: [0.42, 0, 0],
      tint: C.awningA,
      pin: 'top',
      amp: 0.08,
    });
  }

  // === REAR (NORTH, -Z) FREIGHT LOADING BAY & ARCH PORTAL ===
  const rX0 = CX - REAR_DOOR_HW - 9;
  const rX1 = CX + REAR_DOOR_HW + 9;
  const rZ0 = PLAN_C - 9;
  const rZ1 = PLAN_C;

  box(g, rX0 - 2, 0, rZ0 - 2, rX1 + 2, GRADE - 1, rZ1, C.plinthA);
  box(g, CX - REAR_DOOR_HW - 4, 0, rZ0 - 8, CX + REAR_DOOR_HW + 4, 1, rZ0 - 3, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 2, 2, rZ0 - 5, CX + REAR_DOOR_HW + 2, 3, rZ0 - 2, C.plinthTrim);

  box(g, rX0, GRADE, rZ0, CX - REAR_DOOR_HW - 1, FLOOR2 + 2, rZ1, C.pilaster);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, rZ0, rX1, FLOOR2 + 2, rZ1, C.pilaster);
  box(g, rX0 - 1, GRADE + REAR_DOOR_H, rZ0 - 1, rX1 + 1, FLOOR2 + 4, rZ1, C.quoinDark);
  box(g, rX0 - 2, FLOOR2 + 3, rZ0 - 2, rX1 + 2, FLOOR2 + 6, rZ1, C.cornice);
  for (let step = 0; step < 5; step += 1) {
    box(g, rX0 - 1 + step, FLOOR2 + 7 + step, rZ0 - 1 + step, rX1 + 1 - step, FLOOR2 + 7 + step, rZ1, C.copperMain);
  }
  box(g, rX0 - 1, GRADE + REAR_DOOR_H + 1, rZ0 - 2, rX1 + 1, GRADE + REAR_DOOR_H + 3, rZ0 - 1, C.ironDark);

  clear(g, CX - REAR_DOOR_HW, GRADE, rZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, PLAN_C + 8);

  clothSpecs.push({
    vx: CX,
    vy: GRADE + REAR_DOOR_H + 3,
    vz: rZ0 - 3,
    wM: r4(24 * VS),
    hM: r4(8 * VS),
    rot: [-0.38, Math.PI, 0],
    tint: C.awningB,
    pin: 'top',
    amp: 0.08,
  });
}

function buildFourFacadeReliefAndWindows(g, glassSpecs) {
  const addBarredWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 2 : 1), C.quoinDark);
    for (let bx = wx - wHalf + 2; bx <= wx + wHalf - 2; bx += 3) {
      box(g, bx, wy, wz, bx, wy + hTotal, wz, C.ironDark);
    }
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.5), wz, wx + wHalf, wy + Math.floor(hTotal * 0.5), wz, C.ironDark);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0x8ea8b5,
    });
  };

  const addBarredWindowX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.cornice);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 3, wz + wHalf + 2, C.quoinDark);
    for (let bz = wz - wHalf + 2; bz <= wz + wHalf - 2; bz += 3) {
      box(g, wx, wy, bz, wx, wy + hTotal, bz, C.ironDark);
    }
    box(g, wx, wy + Math.floor(hTotal * 0.5), wz - wHalf, wx, wy + Math.floor(hTotal * 0.5), wz + wHalf, C.ironDark);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0x8ea8b5,
    });
  };

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    addBarredWindowZ(wx, GRADE + 10, PLAN_D, 6, 14, 1);
    addBarredWindowZ(wx, FLOOR2 + 12, PLAN_D - 1, 5, 16, 1);
    box(g, wx - 11, GRADE, PLAN_D, wx - 9, PLATE, PLAN_D + 2, C.pilaster);
    box(g, wx + 9, GRADE, PLAN_D, wx + 11, PLATE, PLAN_D + 2, C.pilaster);
  }

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    addBarredWindowZ(wx, GRADE + 10, PLAN_C, 6, 14, -1);
    addBarredWindowZ(wx, FLOOR2 + 12, PLAN_C + 1, 5, 16, -1);
    box(g, wx - 11, GRADE, PLAN_C - 2, wx - 9, PLATE, PLAN_C, C.pilaster);
    box(g, wx + 9, GRADE, PLAN_C - 2, wx + 11, PLATE, PLAN_C, C.pilaster);
  }
  addBarredWindowZ(CX, FLOOR2 + 16, PLAN_C + 1, 8, 12, -1);

  const sideZCenters = [PLAN_C + 26, CZ, PLAN_D - 26];
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    const wx2 = side < 0 ? PLAN_A + 1 : PLAN_B - 1;
    for (const pz of [PLAN_C + 44, PLAN_D - 44]) {
      box(g, wx + (side < 0 ? -4 : 0), 0, pz - 3, wx + (side < 0 ? 0 : 4), GRADE + 6, pz + 3, C.plinthB);
      box(g, wx + (side < 0 ? -3 : 0), GRADE + 7, pz - 2, wx + (side < 0 ? 0 : 3), PLATE, pz + 2, C.pilaster);
      box(g, wx + (side < 0 ? -4 : 3), FLOOR2 + 6, pz - 2, wx + (side < 0 ? -3 : 4), FLOOR2 + 10, pz + 2, C.ironDark);
    }
    for (const wz of sideZCenters) {
      addBarredWindowX(wx, GRADE + 12, wz, 6, 13, side);
      addBarredWindowX(wx2, FLOOR2 + 13, wz, 5, 14, side);
    }
  }

  box(g, PLAN_A - 8, 0, CZ - 6, PLAN_A, GRADE + 10, CZ + 6, C.plinthA);
  box(g, PLAN_A - 7, GRADE + 11, CZ - 5, PLAN_A, PLATE + 24, CZ + 5, C.quoinDark);
  box(g, PLAN_A - 8, PLATE + 23, CZ - 6, PLAN_A + 1, PLATE + 25, CZ + 6, C.cornice);
  box(g, PLAN_A - 6, PLATE + 26, CZ - 4, PLAN_A - 1, PLATE + 30, CZ + 4, C.ironDark);

  box(g, PLAN_B, 0, CZ - 10, PLAN_B + 5, GRADE + 20, CZ + 10, C.plinthB);
  box(g, PLAN_B + 1, GRADE + 21, CZ - 10, PLAN_B + 5, GRADE + 23, CZ + 10, C.copperMain);
  box(g, PLAN_B, FLOOR2 + 18, CZ - 2, PLAN_B + 8, FLOOR2 + 20, CZ + 2, C.ironDark);
}

function buildCopperCladRoofAndCupola(g, glassSpecs) {
  const roofSteps = 32;
  for (let s = 0; s < roofSteps; s += 1) {
    const y = PLATE + 2 + s;
    const inset = Math.floor(s * 1.15);
    const x0 = PLAN_A - 2 + inset;
    const x1 = PLAN_B + 2 - inset;
    const z0 = PLAN_C - 2 + inset;
    const z1 = PLAN_D + 2 - inset;
    if (x1 - x0 < 12 || z1 - z0 < 12) break;
    const col = s % 6 === 0 ? C.copperDark : (s % 6 === 3 ? C.copperLight : C.copperMain);
    box(g, x0, y, z0, x1, y, z0 + 2, col);
    box(g, x0, y, z1 - 2, x1, y, z1, col);
    box(g, x0, y, z0, x0 + 2, y, z1, col);
    box(g, x1 - 2, y, z0, x1, y, z1, col);
    if (s % 2 === 0 && s < roofSteps - 4) {
      for (let rx = x0 + 6; rx <= x1 - 6; rx += 14) {
        box(g, rx, y, z0 - 1, rx, y, z0, C.copperSeam);
        box(g, rx, y, z1, rx, y, z1 + 1, C.copperSeam);
      }
    }
  }

  const deckY = PLATE + 34;
  box(g, PLAN_A + 34, deckY, PLAN_C + 34, PLAN_B - 34, deckY + 1, PLAN_D - 34, C.copperDark);
  box(g, PLAN_A + 33, deckY + 1, PLAN_C + 33, PLAN_B - 33, deckY + 2, PLAN_C + 34, C.bronzeMid);
  box(g, PLAN_A + 33, deckY + 1, PLAN_D - 34, PLAN_B - 33, deckY + 2, PLAN_D - 33, C.bronzeMid);
  box(g, PLAN_A + 33, deckY + 1, PLAN_C + 33, PLAN_A + 34, deckY + 2, PLAN_D - 33, C.bronzeMid);
  box(g, PLAN_B - 34, deckY + 1, PLAN_C + 33, PLAN_B - 33, deckY + 2, PLAN_D - 33, C.bronzeMid);

  const cX0 = CX - 20;
  const cX1 = CX + 20;
  const cZ0 = CZ - 12;
  const cZ1 = CZ + 12;
  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1], [CX, cZ0], [CX, cZ1]]) {
    box(g, px - 1, deckY + 2, pz - 1, px + 1, deckY + 12, pz + 1, C.ironDark);
  }
  for (let s = 0; s < 7; s += 1) {
    box(g, cX0 - 1 + s * 2, deckY + 13 + s, cZ0 - 1 + s, cX1 + 1 - s * 2, deckY + 13 + s, cZ1 + 1 - s, C.copperMain);
  }
  box(g, CX - 1, deckY + 20, CZ - 1, CX + 1, deckY + 25, CZ + 1, C.bronzeBright);

  for (const dirZ of [-1, 1]) {
    glassSpecs.push({
      vx: CX,
      vy: deckY + 7,
      vz: dirZ > 0 ? cZ1 : cZ0,
      wVox: 34,
      hVox: 8,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xa6c4cf,
    });
  }

  box(g, CX - 10, PLATE + 4, PLAN_D - 10, CX + 10, PLATE + 22, PLAN_D + 2, C.quoinDark);
  clear(g, CX - 6, PLATE + 6, PLAN_D - 6, CX + 6, PLATE + 17, PLAN_D + 3);
  for (let s = 0; s < 6; s += 1) {
    box(g, CX - 11 + s * 2, PLATE + 22 + s, PLAN_D - 11, CX + 11 - s * 2, PLATE + 22 + s, PLAN_D + 4, C.copperMain);
  }
}

function buildKineticMechanisms(g) {
  // 1. `supply_vault_front_door`: Armored vault door leaf hinged open inside left portal jamb
  const doorMat = 'supply_vault_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 3;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - 22;
  const dZ1 = PLAN_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 34, dZ1, C.ironDark, doorMat);
  for (const by of [GRADE + 5, GRADE + 17, GRADE + 29]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 2, dZ1, C.bronzeMid, doorMat);
  }
  box(g, dX0 - 1, GRADE + 2, dZ1 - 2, dX1 + 1, GRADE + 33, dZ1, C.ironMid, doorMat);

  // 2. `supply_vault_lock_wheel`: Heavy spoked bronze vault lock wheel on inward face of door leaf
  const wheelMat = 'supply_vault_lock_wheel';
  const wX = dX1 + 2;
  const wCy = GRADE + 18;
  const wCz = PLAN_D - 13;
  box(g, dX1 + 1, wCy - 1, wCz - 1, wX + 1, wCy + 1, wCz + 1, C.bronzeBright, wheelMat);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= 3.8 && dist <= 5.2) {
        box(g, wX, wCy + dy, wCz + dz, wX + 1, wCy + dy, wCz + dz, C.bronzeBright, wheelMat);
      }
    }
  }
  box(g, wX, wCy - 4, wCz, wX, wCy + 4, wCz, C.bronzeMid, wheelMat);
  box(g, wX, wCy, wCz - 4, wX, wCy, wCz + 4, C.bronzeMid, wheelMat);

  // 3. `supply_vault_hoist_boom`: Roof freight hoist gantry boom & hanging bronze pulley block
  const hoistMat = 'supply_vault_hoist_boom';
  const hY = PLATE + 14;
  box(g, CX - 1, hY, PLAN_D - 4, CX + 1, hY + 2, PLAN_D + 16, C.ironDark, hoistMat);
  for (let i = 0; i < 8; i += 1) {
    box(g, CX - 1, hY - 8 + i, PLAN_D + 2 + i, CX + 1, hY - 7 + i, PLAN_D + 3 + i, C.ironMid, hoistMat);
  }
  box(g, CX - 2, hY - 3, PLAN_D + 12, CX + 2, hY + 1, PLAN_D + 15, C.bronzeMid, hoistMat);
  box(g, CX, hY - 11, PLAN_D + 13, CX, hY - 4, PLAN_D + 14, C.ironRivet, hoistMat);
  box(g, CX - 2, hY - 15, PLAN_D + 12, CX + 2, hY - 12, PLAN_D + 15, C.bronzeBright, hoistMat);
  box(g, CX - 1, hY - 18, PLAN_D + 13, CX + 1, hY - 16, PLAN_D + 14, C.ironDark, hoistMat);
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    offX: -((minX + maxX + 1) * 0.5) * VS,
    offY: -(minY * VS),
    offZ: -((minZ + maxZ + 1) * 0.5) * VS,
  };
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos?.length) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
      if (pos[i] > maxY) maxY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos?.length) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= minY;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = r4(maxY - minY);
    }
    if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
      handle.object3D.bounds.min.y = 0;
      handle.object3D.bounds.max.y = r4(maxY - minY);
    }
  } else {
    if (handle.bounds?.min) handle.bounds.min.y = 0;
    if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle, kineticParts) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targetNames = new Set(kineticParts.map((k) => k.node));
  const bufs = obj.buffers || [];
  const namedMap = new Map();

  for (let i = 0; i < bufs.length; i += 1) {
    const buf = bufs[i];
    if (buf && targetNames.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (obj.children?.[i]) {
        obj.children[i].name = buf.materialKey;
        namedMap.set(buf.materialKey, obj.children[i]);
      } else {
        namedMap.set(buf.materialKey, buf);
      }
    }
  }

  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    if (obj.name === name) return obj;
    if (namedMap.has(name)) return namedMap.get(name);
    if (Array.isArray(obj.children)) {
      for (const c of obj.children) {
        if (c?.name === name) return c;
      }
    }
    for (const b of bufs) {
      if (b?.name === name) return b;
    }
    return origGet ? origGet(name) : null;
  };
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndShell(g);
  buildCornerBastionsAndButtresses(g);
  buildFrontAndRearPorticos(g, clothSpecs);
  buildFourFacadeReliefAndWindows(g, glassSpecs);
  // Continuous LOD0/LOD1-walkable L-staircase in NE quadrant (rise=2, run=4, width=12, 23 steps: 6 -> 52)
  // Flight A: East wall (x=144..155), South->North z=115..52 (16 steps, topY=8..38)
  clear(g, 142, FLOOR2 - 3, 34, 156, PLATE - 4, 117);
  for (let s = 0; s < 16; s += 1) {
    const zHi = 115 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 142, yTop, zLo, 156, PLATE - 4, zHi);
    box(g, 144, yBot, zLo, 155, yTop - 1, zHi, C.timberPlank);
  }
  // NE corner mid-landing (x=142..155, z=36..51, topY=38)
  clear(g, 142, 38, 34, 156, PLATE - 4, 51);
  box(g, 142, 35, 36, 155, 37, 51, C.timberPlank);
  box(g, 154, GRADE, 36, 155, 34, 37, C.timberDark);
  // Flight B: North wall (z=36..47), East->West x=141..114 (7 steps, topY=40..52)
  clear(g, 114, FLOOR2 - 3, 34, 141, PLATE - 4, 49);
  for (let s = 0; s < 7; s += 1) {
    const xHi = 141 - s * 4;
    const xLo = xHi - 3;
    const yTop = 40 + s * 2;
    const yBot = yTop - 4;
    clear(g, xLo, yTop, 34, xHi, PLATE - 4, 49);
    box(g, xLo, yBot, 36, xHi, yTop - 1, 47, C.timberPlank);
  }
  buildCopperCladRoofAndCupola(g, glassSpecs);
  buildKineticMechanisms(g);

  const { offX, offY, offZ } = measureOffsets(g);
  const mX = (vx) => r4((vx + 0.5) * VS + offX);
  const mY = (vy) => r4(vy * VS + offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        tint: p.tint,
      };
      if (p.rotY) item.rotation = Object.freeze([0, r4(p.rotY), 0]);
      return Object.freeze(item);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.08,
      })
    )
  );

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'supply_vault_lock_wheel',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW + 1), mY(GRADE + 18), mZ(PLAN_D - 13)]),
      amplitude: 6.2832,
      speed: 1.2,
    }),
    Object.freeze({
      node: 'supply_vault_hoist_boom',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 14), mZ(PLAN_D + 2)]),
      amplitude: 0.32,
      speed: 0.85,
    }),
    Object.freeze({
      node: 'supply_vault_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - 2), mY(GRADE + 1), mZ(PLAN_D - 3)]),
      amplitude: 0.45,
      speed: 0.75,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    facadePlan,
    interiorMeta,
    shellSpec: SHELL_SPEC,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle, kineticParts);

  handle.entryId = id;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.shellSpec = SHELL_SPEC;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default build;
