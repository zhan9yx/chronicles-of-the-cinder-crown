/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/r18_c9_fpt_expedition_supply_vault.js
 * Phase 2 Part B (Wave P2R07 Seat 1) - Mastercraft Building Geometry & Kinetic Remaster (Track B 0.0625m):
 * `c9_fpt_expedition_supply_vault` (深井远征补给金库 / Deepwell Expedition Supply Vault)
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone / ashlar: citadel granite plinth, bastion walls, quoins, pilasters, portico arch relief
 *  - forged_metal / iron / brass: black-iron girdle straps, window bars, armored vault door, bronze lock wheel & hoist
 *  - timber: Story 2 mezzanine deck, roof rafters, L-staircase
 *  - tile: copper-clad hipped roof & cupola (dry shell, zero static water voxels)
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_expedition_supply_vault';

const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.28 from 0.08m)
const S = 0.08 / VS; // 1.28
const sc = (n) => Math.round(n * S);

const DIM_X = sc(180); // 230
const DIM_Y = sc(158); // 202
const DIM_Z = sc(166); // 212
const CX = sc(90); // 115
const CZ = sc(82); // 105

const GRADE = sc(6); // 8
const FLOOR2 = sc(52); // 67
const PLATE = sc(96); // 123

const PLAN_A = sc(18); // 23
const PLAN_B = sc(162); // 207
const PLAN_C = sc(22); // 28
const PLAN_D = sc(142); // 182

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = sc(15); // 19 -> 2.375m clear width
const MAIN_DOOR_H = sc(38); // 49 -> 3.0625m clear height
const REAR_DOOR_HW = sc(11); // 14 -> 1.75m clear width
const REAR_DOOR_H = sc(30); // 38 -> 2.375m clear height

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
      ceilingY: r4((FLOOR2 - sc(3)) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + sc(5),
        x1: PLAN_B - sc(5),
        z0: PLAN_C + sc(5),
        z1: PLAN_D - sc(5),
      }),
    }),
    Object.freeze({
      id: 'expedition_vault_upper_gallery',
      name: '二层远征军需吊装回廊',
      story: 2,
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((PLATE - sc(3)) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + sc(5),
        x1: PLAN_B - sc(5),
        z0: PLAN_C + sc(5),
        z1: PLAN_D - sc(5),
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
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + sc(18)) * VS), r4((PLAN_D - sc(13) - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_roof_hoist_winch',
      kind: 'control',
      node: 'supply_vault_hoist_boom',
      socket: 'vault_hoist_winch_socket',
      at: Object.freeze([0, r4((PLATE + sc(14)) * VS), r4((PLAN_D + sc(12) - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_armored_portal',
      kind: 'door',
      node: 'supply_vault_front_door',
      socket: 'vault_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - sc(2) - CX) * VS), r4((GRADE + sc(18)) * VS), r4((PLAN_D - sc(12) - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_armored_portal_control',
      kind: 'control',
      node: 'supply_vault_front_door',
      socket: 'vault_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - sc(2) - CX) * VS), r4((GRADE + sc(18)) * VS), r4((PLAN_D - sc(12) - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'vault_quartermaster_plaque',
      kind: 'text',
      socket: 'vault_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + sc(6) - CX) * VS), r4((GRADE + sc(18)) * VS), r4((PLAN_D + sc(12) - CZ) * VS)]),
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

function createMaterials() {
  // Semantic material palette (1-voxel paint() sampling at 0.0625m)
  return {
    plinthA: paint('ashlar', C.plinthA), // semantic: stone
    plinthB: paint('ashlar', C.plinthB), // semantic: stone
    plinthTrim: paint('ashlar', C.plinthTrim), // semantic: ashlar
    wallMain: paint('ashlar', C.wallMain), // semantic: ashlar
    wallSec: paint('ashlar', C.wallSec), // semantic: ashlar
    quoinDark: paint('ashlar', C.quoinDark), // semantic: stone
    quoinLight: paint('ashlar', C.quoinLight), // semantic: ashlar
    pilaster: paint('ashlar', C.pilaster), // semantic: ashlar
    cornice: paint('ashlar', C.cornice), // semantic: ashlar
    timberDark: paint('timber', C.timberDark), // semantic: timber
    timberPlank: paint('timber', C.timberPlank), // semantic: timber
    copperMain: paint('tile', C.copperMain), // semantic: tile
    copperDark: paint('tile', C.copperDark), // semantic: tile
    copperLight: paint('tile', C.copperLight), // semantic: tile
    ironDark: paint('metal', C.ironDark), // semantic: forged_metal
    ironMid: paint('metal', C.ironMid), // semantic: iron
    bronzeMid: paint('metal', C.bronzeMid), // semantic: brass
    bronzeBright: paint('metal', C.bronzeBright), // semantic: brass
  };
}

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

function buildFoundationAndShell(g, M) {
  // Grounded granite plinth flush at Y = 0
  box(g, PLAN_A - sc(5), 0, PLAN_C - sc(5), PLAN_B + sc(5), sc(2), PLAN_D + sc(5), M.plinthA);
  box(g, PLAN_A - sc(3), sc(3), PLAN_C - sc(3), PLAN_B + sc(3), GRADE - 1, PLAN_D + sc(3), M.plinthB);
  box(g, PLAN_A - sc(4), GRADE - 1, PLAN_C - sc(4), PLAN_B + sc(4), GRADE - 1, PLAN_C - sc(2), M.plinthTrim);
  box(g, PLAN_A - sc(4), GRADE - 1, PLAN_D + sc(2), PLAN_B + sc(4), GRADE - 1, PLAN_D + sc(4), M.plinthTrim);
  box(g, PLAN_A - sc(4), GRADE - 1, PLAN_C - sc(4), PLAN_A - sc(2), GRADE - 1, PLAN_D + sc(4), M.plinthTrim);
  box(g, PLAN_B + sc(2), GRADE - 1, PLAN_C - sc(4), PLAN_B + sc(4), GRADE - 1, PLAN_D + sc(4), M.plinthTrim);

  box(g, PLAN_A - sc(5), 0, PLAN_C - sc(5), PLAN_A + sc(4), 1, PLAN_C - sc(5), C.moss);
  box(g, PLAN_B - sc(4), 0, PLAN_C - sc(5), PLAN_B + sc(5), 1, PLAN_C - sc(5), C.moss);

  // Story 1 exterior masonry walls
  const wt = sc(4); // 5 cells
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + wt, M.wallMain);
  box(g, PLAN_A, GRADE, PLAN_D - wt, PLAN_B, FLOOR2 - 1, PLAN_D, M.wallMain);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + wt, FLOOR2 - 1, PLAN_D, M.wallMain);
  box(g, PLAN_B - wt, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, M.wallMain);

  // Story 2 exterior masonry walls
  box(g, PLAN_A + 1, FLOOR2, PLAN_C + 1, PLAN_B - 1, PLATE, PLAN_C + wt, M.wallSec);
  box(g, PLAN_A + 1, FLOOR2, PLAN_D - wt, PLAN_B - 1, PLATE, PLAN_D - 1, M.wallSec);
  box(g, PLAN_A + 1, FLOOR2, PLAN_C + 1, PLAN_A + wt, PLATE, PLAN_D - 1, M.wallSec);
  box(g, PLAN_B - wt, FLOOR2, PLAN_C + 1, PLAN_B - 1, PLATE, PLAN_D - 1, M.wallSec);

  // Stringcourse granite belt at FLOOR2
  box(g, PLAN_A - sc(2), FLOOR2 - sc(2), PLAN_C - sc(2), PLAN_B + sc(2), FLOOR2, PLAN_C + 1, M.cornice);
  box(g, PLAN_A - sc(2), FLOOR2 - sc(2), PLAN_D - 1, PLAN_B + sc(2), FLOOR2, PLAN_D + sc(2), M.cornice);
  box(g, PLAN_A - sc(2), FLOOR2 - sc(2), PLAN_C - sc(2), PLAN_A + 1, FLOOR2, PLAN_D + sc(2), M.cornice);
  box(g, PLAN_B - 1, FLOOR2 - sc(2), PLAN_C - sc(2), PLAN_B + sc(2), FLOOR2, PLAN_D + sc(2), M.cornice);

  // Forged black-iron perimeter girdle strap
  box(g, PLAN_A - sc(3), FLOOR2 - sc(4), PLAN_C - sc(2), PLAN_B + sc(3), FLOOR2 - sc(3), PLAN_C - 1, M.ironDark);
  box(g, PLAN_A - sc(3), FLOOR2 - sc(4), PLAN_D + 1, PLAN_B + sc(3), FLOOR2 - sc(3), PLAN_D + sc(2), M.ironDark);
  box(g, PLAN_A - sc(2), FLOOR2 - sc(4), PLAN_C - sc(3), PLAN_A - 1, FLOOR2 - sc(3), PLAN_D + sc(3), M.ironDark);
  box(g, PLAN_B + 1, FLOOR2 - sc(4), PLAN_C - sc(3), PLAN_B + sc(2), FLOOR2 - sc(3), PLAN_D + sc(3), M.ironDark);

  // Heavy stepped cornice & parapet eaves at PLATE
  box(g, PLAN_A - sc(3), PLATE - sc(2), PLAN_C - sc(3), PLAN_B + sc(3), PLATE + 1, PLAN_C + sc(2), M.cornice);
  box(g, PLAN_A - sc(3), PLATE - sc(2), PLAN_D - sc(2), PLAN_B + sc(3), PLATE + 1, PLAN_D + sc(3), M.cornice);
  box(g, PLAN_A - sc(3), PLATE - sc(2), PLAN_C - sc(3), PLAN_A + sc(2), PLATE + 1, PLAN_D + sc(3), M.cornice);
  box(g, PLAN_B - sc(2), PLATE - sc(2), PLAN_C - sc(3), PLAN_B + sc(3), PLATE + 1, PLAN_D + sc(3), M.cornice);

  // Interior Stone Flagged Ground Floor (pure empty)
  box(g, PLAN_A + sc(5), GRADE - sc(2), PLAN_C + sc(5), PLAN_B - sc(5), GRADE - 1, PLAN_D - sc(5), C.floorStone);
  box(g, PLAN_A + sc(5), GRADE - 1, PLAN_C + sc(5), PLAN_B - sc(5), GRADE - 1, PLAN_C + sc(7), C.floorBorder);
  box(g, PLAN_A + sc(5), GRADE - 1, PLAN_D - sc(7), PLAN_B - sc(5), GRADE - 1, PLAN_D - sc(5), C.floorBorder);

  // Interior Story 2 Perimeter Mezzanine Deck with central open freight hoist well
  box(g, PLAN_A + sc(5), FLOOR2 - sc(2), PLAN_C + sc(5), PLAN_B - sc(5), FLOOR2 - 1, PLAN_D - sc(5), C.timberPlank);
  clear(g, CX - sc(26), FLOOR2 - sc(3), CZ - sc(18), CX + sc(26), FLOOR2, CZ + sc(18));
  box(g, CX - sc(27), FLOOR2, CZ - sc(19), CX + sc(27), FLOOR2 + 1, CZ - sc(18), M.timberDark);
  box(g, CX - sc(27), FLOOR2, CZ + sc(18), CX + sc(27), FLOOR2 + 1, CZ + sc(19), M.timberDark);
  box(g, CX - sc(27), FLOOR2, CZ - sc(19), CX - sc(26), FLOOR2 + 1, CZ + sc(19), M.timberDark);
  box(g, CX + sc(26), FLOOR2, CZ - sc(19), CX + sc(27), FLOOR2 + 1, CZ + sc(19), M.timberDark);

  for (let x = PLAN_A + sc(16); x <= PLAN_B - sc(16); x += sc(22)) {
    box(g, x - 1, PLATE - sc(3), PLAN_C + sc(5), x + 1, PLATE - 1, PLAN_D - sc(5), M.timberDark);
  }
}

function buildCornerBastionsAndButtresses(g, M) {
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];

  for (const [cx, cz, dx, dz] of corners) {
    const x0 = dx < 0 ? cx - sc(6) : cx - sc(4);
    const x1 = dx < 0 ? cx + sc(4) : cx + sc(6);
    const z0 = dz < 0 ? cz - sc(6) : cz - sc(4);
    const z1 = dz < 0 ? cz + sc(4) : cz + sc(6);

    box(g, x0 - (dx < 0 ? 1 : 0), 0, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), GRADE + sc(8), z1 + (dz > 0 ? 1 : 0), M.plinthB);
    box(g, x0, GRADE + sc(9), z0, x1, PLATE + sc(5), z1, M.quoinDark);
    for (let y = GRADE + sc(6); y < PLATE - sc(4); y += sc(8)) {
      box(g, x0 - (dx < 0 ? 1 : 0), y, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), y + sc(3), z1 + (dz > 0 ? 1 : 0), M.quoinLight);
    }
    for (const sy of [GRADE + sc(18), FLOOR2 + sc(14), PLATE - sc(10)]) {
      box(g, x0 - (dx < 0 ? 2 : 0), sy, z0 - (dz < 0 ? 2 : 0), x1 + (dx > 0 ? 2 : 0), sy + sc(2), z1 + (dz > 0 ? 2 : 0), M.ironDark);
      const rx = dx < 0 ? x0 - 2 : x1 + 2;
      const rz = dz < 0 ? z0 - 2 : z1 + 2;
      box(g, rx, sy + 1, rz, rx, sy + 1, rz, C.ironRivet);
    }
    box(g, x0 - 1, PLATE + sc(5), z0 - 1, x1 + 1, PLATE + sc(7), z1 + 1, M.cornice);
    box(g, x0 + 1, PLATE + sc(8), z0 + 1, x1 - 1, PLATE + sc(11), z1 - 1, M.copperMain);
    box(g, x0 + sc(3), PLATE + sc(12), z0 + sc(3), x1 - sc(3), PLATE + sc(14), z1 - sc(3), M.bronzeMid);
  }
}

function buildFrontAndRearPorticos(g, clothSpecs, M) {
  const pX0 = CX - MAIN_DOOR_HW - sc(11);
  const pX1 = CX + MAIN_DOOR_HW + sc(11);
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + sc(11);

  box(g, pX0 - sc(2), 0, pZ0, pX1 + sc(2), GRADE - 1, pZ1 + sc(2), M.plinthA);
  box(g, CX - MAIN_DOOR_HW - sc(6), 0, pZ1 + sc(3), CX + MAIN_DOOR_HW + sc(6), 1, pZ1 + sc(9), M.plinthB);
  box(g, CX - MAIN_DOOR_HW - sc(4), sc(2), pZ1 + sc(3), CX + MAIN_DOOR_HW + sc(4), sc(3), pZ1 + sc(6), M.plinthTrim);
  box(g, CX - MAIN_DOOR_HW - sc(2), sc(4), pZ1 + sc(2), CX + MAIN_DOOR_HW + sc(2), GRADE - 1, pZ1 + sc(4), M.cornice);

  box(g, pX0, GRADE, pZ0, CX - MAIN_DOOR_HW - 1, FLOOR2 + sc(4), pZ1, M.pilaster);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, pZ0, pX1, FLOOR2 + sc(4), pZ1, M.pilaster);
  for (const sy of [GRADE + sc(12), GRADE + sc(26), FLOOR2 - sc(4)]) {
    box(g, pX0 - 1, sy, pZ0, CX - MAIN_DOOR_HW - 1, sy + 1, pZ1 + 1, M.ironDark);
    box(g, CX + MAIN_DOOR_HW + 1, sy, pZ0, pX1 + 1, sy + 1, pZ1 + 1, M.ironDark);
  }

  box(g, pX0 - 1, GRADE + MAIN_DOOR_H - sc(6), pZ0, pX1 + 1, FLOOR2 + sc(8), pZ1 + 1, M.wallMain);
  box(g, pX0 - sc(2), FLOOR2 + sc(6), pZ0, pX1 + sc(2), FLOOR2 + sc(9), pZ1 + sc(2), M.cornice);
  for (let step = 0; step < sc(6); step += 1) {
    box(g, pX0 - 1 + step, FLOOR2 + sc(10) + step, pZ0, pX1 + 1 - step, FLOOR2 + sc(10) + step, pZ1 + 1 - step, M.copperMain);
  }

  // ArchitecturalRelief: carved portico arch ring & flanking stepped piers on South main vault entrance
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  const frontPortico = wallFrame(g, 'front', pZ1);
  steppedPier(frontPortico, {
    center: pX0 + 4,
    base: GRADE,
    spring: FLOOR2 + 2,
    half: 3,
    stone: M.pilaster,
    trim: M.cornice,
  });
  steppedPier(frontPortico, {
    center: pX1 - 4,
    base: GRADE,
    spring: FLOOR2 + 2,
    half: 3,
    stone: M.pilaster,
    trim: M.cornice,
  });
  archRing(frontPortico, {
    center: CX,
    spring: archCy,
    radius: MAIN_DOOR_HW,
    thickness: 4,
    depth: 3,
    stone: M.cornice,
    joint: M.quoinDark,
    key: M.bronzeBright,
  });

  const plaqueMat = paint('endgrain', C.bronzeBright);
  box(g, CX + MAIN_DOOR_HW + sc(3), GRADE + sc(14), pZ1 + 1, CX + MAIN_DOOR_HW + sc(9), GRADE + sc(22), pZ1 + sc(2), plaqueMat);
  box(g, CX + MAIN_DOOR_HW + sc(2), GRADE + sc(13), pZ1 + 1, CX + MAIN_DOOR_HW + sc(10), GRADE + sc(13), pZ1 + sc(2), M.ironDark);
  box(g, CX + MAIN_DOOR_HW + sc(2), GRADE + sc(23), pZ1 + 1, CX + MAIN_DOOR_HW + sc(10), GRADE + sc(23), pZ1 + sc(2), M.ironDark);

  for (const sx of [CX - MAIN_DOOR_HW - sc(6), CX + MAIN_DOOR_HW + sc(6)]) {
    box(g, sx - 1, GRADE + sc(28), pZ1 + 1, sx + 1, GRADE + sc(29), pZ1 + sc(4), M.ironDark);
    box(g, sx - 1, GRADE + sc(23), pZ1 + sc(2), sx + 1, GRADE + sc(27), pZ1 + sc(4), M.bronzeMid);
    box(g, sx, GRADE + sc(24), pZ1 + sc(3), sx, GRADE + sc(26), pZ1 + sc(3), PAL.lanternCore, 'emissive_lamp');
  }

  // Truly hollowed unobstructed main front vault portal
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - sc(8), CX + MAIN_DOOR_HW, GRADE + MAIN_DOOR_H - MAIN_DOOR_HW, pZ1 + sc(5));
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - sc(8), CX + dx, archCy + hArc, pZ1 + sc(5));
    }
  }
  clear(g, CX - MAIN_DOOR_HW + sc(2), GRADE, PLAN_D - sc(8), CX + MAIN_DOOR_HW - sc(2), GRADE + MAIN_DOOR_H - sc(4), pZ1 + sc(5));

  // Upper Story 2 front recessed hoist loft gable frame
  box(g, CX - sc(14), FLOOR2 + sc(12), PLAN_D - 1, CX - sc(11), PLATE + sc(14), PLAN_D + sc(2), M.pilaster);
  box(g, CX + sc(11), FLOOR2 + sc(12), PLAN_D - 1, CX + sc(14), PLATE + sc(14), PLAN_D + sc(2), M.pilaster);
  box(g, CX - sc(15), PLATE + sc(12), PLAN_D - 1, CX + sc(15), PLATE + sc(16), PLAN_D + sc(3), M.cornice);
  box(g, CX - sc(10), FLOOR2 + sc(14), PLAN_D - sc(3), CX + sc(10), PLATE - sc(4), PLAN_D - sc(2), M.timberDark);
  box(g, CX - sc(10), FLOOR2 + sc(26), PLAN_D - 1, CX + sc(10), FLOOR2 + sc(28), PLAN_D, M.ironDark);
  box(g, CX - 1, FLOOR2 + sc(14), PLAN_D - 1, CX + 1, PLATE - sc(4), PLAN_D, M.ironDark);

  for (const side of [-1, 1]) {
    const ax = side < 0 ? PLAN_A + sc(28) : PLAN_B - sc(28);
    box(g, ax - sc(11), GRADE + sc(26), PLAN_D, ax - sc(10), GRADE + sc(28), PLAN_D + sc(7), M.ironDark);
    box(g, ax + sc(10), GRADE + sc(26), PLAN_D, ax + sc(11), GRADE + sc(28), PLAN_D + sc(7), M.ironDark);
    clothSpecs.push({
      vx: ax,
      vy: GRADE + sc(27),
      vz: PLAN_D + sc(4),
      wM: r4(sc(22) * VS),
      hM: r4(sc(9) * VS),
      rot: [0.42, 0, 0],
      tint: C.awningA,
      pin: 'top',
      amp: 0.08,
    });
  }

  // === REAR (NORTH, -Z) FREIGHT LOADING BAY & ARCH PORTAL ===
  const rX0 = CX - REAR_DOOR_HW - sc(9);
  const rX1 = CX + REAR_DOOR_HW + sc(9);
  const rZ0 = PLAN_C - sc(9);
  const rZ1 = PLAN_C;

  box(g, rX0 - sc(2), 0, rZ0 - sc(2), rX1 + sc(2), GRADE - 1, rZ1, M.plinthA);
  box(g, CX - REAR_DOOR_HW - sc(4), 0, rZ0 - sc(8), CX + REAR_DOOR_HW + sc(4), 1, rZ0 - sc(3), M.plinthB);
  box(g, CX - REAR_DOOR_HW - sc(2), sc(2), rZ0 - sc(5), CX + REAR_DOOR_HW + sc(2), sc(3), rZ0 - sc(2), M.plinthTrim);

  box(g, rX0, GRADE, rZ0, CX - REAR_DOOR_HW - 1, FLOOR2 + sc(2), rZ1, M.pilaster);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, rZ0, rX1, FLOOR2 + sc(2), rZ1, M.pilaster);
  box(g, rX0 - 1, GRADE + REAR_DOOR_H, rZ0 - 1, rX1 + 1, FLOOR2 + sc(4), rZ1, M.quoinDark);
  box(g, rX0 - sc(2), FLOOR2 + sc(3), rZ0 - sc(2), rX1 + sc(2), FLOOR2 + sc(6), rZ1, M.cornice);
  for (let step = 0; step < sc(5); step += 1) {
    box(g, rX0 - 1 + step, FLOOR2 + sc(7) + step, rZ0 - 1 + step, rX1 + 1 - step, FLOOR2 + sc(7) + step, rZ1, M.copperMain);
  }
  box(g, rX0 - 1, GRADE + REAR_DOOR_H + 1, rZ0 - sc(2), rX1 + 1, GRADE + REAR_DOOR_H + sc(3), rZ0 - 1, M.ironDark);

  const rearPortico = wallFrame(g, 'rear', rZ0);
  steppedPier(rearPortico, {
    center: rX0 + 4,
    base: GRADE,
    spring: FLOOR2,
    half: 3,
    stone: M.pilaster,
    trim: M.cornice,
  });
  steppedPier(rearPortico, {
    center: rX1 - 4,
    base: GRADE,
    spring: FLOOR2,
    half: 3,
    stone: M.pilaster,
    trim: M.cornice,
  });

  clear(g, CX - REAR_DOOR_HW, GRADE, rZ0 - sc(4), CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, PLAN_C + sc(8));

  clothSpecs.push({
    vx: CX,
    vy: GRADE + REAR_DOOR_H + sc(3),
    vz: rZ0 - sc(3),
    wM: r4(sc(24) * VS),
    hM: r4(sc(8) * VS),
    rot: [-0.38, Math.PI, 0],
    tint: C.awningB,
    pin: 'top',
    amp: 0.08,
  });
}

function buildFourFacadeReliefAndWindows(g, glassSpecs, M) {
  const addBarredWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - sc(4) : wz + sc(4);
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - sc(2), wy - sc(2), wz + (dirZ > 0 ? -1 : -sc(2)), wx + wHalf + sc(2), wy - 1, wz + (dirZ > 0 ? sc(2) : 1), M.cornice);
    box(g, wx - wHalf - sc(2), wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -sc(2)), wx + wHalf + sc(2), wy + hTotal + sc(3), wz + (dirZ > 0 ? sc(2) : 1), M.quoinDark);
    for (let bx = wx - wHalf + sc(2); bx <= wx + wHalf - sc(2); bx += sc(3)) {
      box(g, bx, wy, wz, bx, wy + hTotal, wz, M.ironDark);
    }
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.5), wz, wx + wHalf, wy + Math.floor(hTotal * 0.5), wz, M.ironDark);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - sc(2) : wz + sc(2),
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0x8ea8b5,
    });
  };

  const addBarredWindowX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - sc(4) : wx + sc(4);
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -sc(2)), wy - sc(2), wz - wHalf - sc(2), wx + (dirX > 0 ? sc(2) : 1), wy - 1, wz + wHalf + sc(2), M.cornice);
    box(g, wx + (dirX > 0 ? -1 : -sc(2)), wy + hTotal + 1, wz - wHalf - sc(2), wx + (dirX > 0 ? sc(2) : 1), wy + hTotal + sc(3), wz + wHalf + sc(2), M.quoinDark);
    for (let bz = wz - wHalf + sc(2); bz <= wz + wHalf - sc(2); bz += sc(3)) {
      box(g, wx, wy, bz, wx, wy + hTotal, bz, M.ironDark);
    }
    box(g, wx, wy + Math.floor(hTotal * 0.5), wz - wHalf, wx, wy + Math.floor(hTotal * 0.5), wz + wHalf, M.ironDark);
    glassSpecs.push({
      vx: dirX > 0 ? wx - sc(2) : wx + sc(2),
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0x8ea8b5,
    });
  };

  for (const wx of [PLAN_A + sc(28), PLAN_B - sc(28)]) {
    addBarredWindowZ(wx, GRADE + sc(10), PLAN_D, sc(6), sc(14), 1);
    addBarredWindowZ(wx, FLOOR2 + sc(12), PLAN_D - 1, sc(5), sc(16), 1);
    box(g, wx - sc(11), GRADE, PLAN_D, wx - sc(9), PLATE, PLAN_D + sc(2), M.pilaster);
    box(g, wx + sc(9), GRADE, PLAN_D, wx + sc(11), PLATE, PLAN_D + sc(2), M.pilaster);
  }

  for (const wx of [PLAN_A + sc(28), PLAN_B - sc(28)]) {
    addBarredWindowZ(wx, GRADE + sc(10), PLAN_C, sc(6), sc(14), -1);
    addBarredWindowZ(wx, FLOOR2 + sc(12), PLAN_C + 1, sc(5), sc(16), -1);
    box(g, wx - sc(11), GRADE, PLAN_C - sc(2), wx - sc(9), PLATE, PLAN_C, M.pilaster);
    box(g, wx + sc(9), GRADE, PLAN_C - sc(2), wx + sc(11), PLATE, PLAN_C, M.pilaster);
  }
  addBarredWindowZ(CX, FLOOR2 + sc(16), PLAN_C + 1, sc(8), sc(12), -1);

  const sideZCenters = [PLAN_C + sc(26), CZ, PLAN_D - sc(26)];
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    const wx2 = side < 0 ? PLAN_A + 1 : PLAN_B - 1;
    for (const pz of [PLAN_C + sc(44), PLAN_D - sc(44)]) {
      box(g, wx + (side < 0 ? -sc(4) : 0), 0, pz - sc(3), wx + (side < 0 ? 0 : sc(4)), GRADE + sc(6), pz + sc(3), M.plinthB);
      box(g, wx + (side < 0 ? -sc(3) : 0), GRADE + sc(7), pz - sc(2), wx + (side < 0 ? 0 : sc(3)), PLATE, pz + sc(2), M.pilaster);
      box(g, wx + (side < 0 ? -sc(4) : sc(3)), FLOOR2 + sc(6), pz - sc(2), wx + (side < 0 ? -sc(3) : sc(4)), FLOOR2 + sc(10), pz + sc(2), M.ironDark);
    }
    for (const wz of sideZCenters) {
      addBarredWindowX(wx, GRADE + sc(12), wz, sc(6), sc(13), side);
      addBarredWindowX(wx2, FLOOR2 + sc(13), wz, sc(5), sc(14), side);
    }
  }

  box(g, PLAN_A - sc(8), 0, CZ - sc(6), PLAN_A, GRADE + sc(10), CZ + sc(6), M.plinthA);
  box(g, PLAN_A - sc(7), GRADE + sc(11), CZ - sc(5), PLAN_A, PLATE + sc(24), CZ + sc(5), M.quoinDark);
  box(g, PLAN_A - sc(8), PLATE + sc(23), CZ - sc(6), PLAN_A + 1, PLATE + sc(25), CZ + sc(6), M.cornice);
  box(g, PLAN_A - sc(6), PLATE + sc(26), CZ - sc(4), PLAN_A - 1, PLATE + sc(30), CZ + sc(4), M.ironDark);

  box(g, PLAN_B, 0, CZ - sc(10), PLAN_B + sc(5), GRADE + sc(20), CZ + sc(10), M.plinthB);
  box(g, PLAN_B + 1, GRADE + sc(21), CZ - sc(10), PLAN_B + sc(5), GRADE + sc(23), CZ + sc(10), M.copperMain);
  box(g, PLAN_B, FLOOR2 + sc(18), CZ - sc(2), PLAN_B + sc(8), FLOOR2 + sc(20), CZ + sc(2), M.ironDark);
}

function buildCopperCladRoofAndCupola(g, glassSpecs, M) {
  const roofSteps = sc(32);
  for (let s = 0; s < roofSteps; s += 1) {
    const y = PLATE + sc(2) + s;
    const inset = Math.floor(s * 1.15);
    const x0 = PLAN_A - sc(2) + inset;
    const x1 = PLAN_B + sc(2) - inset;
    const z0 = PLAN_C - sc(2) + inset;
    const z1 = PLAN_D + sc(2) - inset;
    if (x1 - x0 < sc(12) || z1 - z0 < sc(12)) break;
    const col = s % 8 === 0 ? M.copperDark : (s % 8 === 4 ? M.copperLight : M.copperMain);
    box(g, x0, y, z0, x1, y, z0 + sc(2), col);
    box(g, x0, y, z1 - sc(2), x1, y, z1, col);
    box(g, x0, y, z0, x0 + sc(2), y, z1, col);
    box(g, x1 - sc(2), y, z0, x1, y, z1, col);
    if (s % 2 === 0 && s < roofSteps - sc(4)) {
      for (let rx = x0 + sc(6); rx <= x1 - sc(6); rx += sc(14)) {
        box(g, rx, y, z0 - 1, rx, y, z0, C.copperSeam);
        box(g, rx, y, z1, rx, y, z1 + 1, C.copperSeam);
      }
    }
  }

  const deckY = PLATE + sc(34);
  box(g, PLAN_A + sc(34), deckY, PLAN_C + sc(34), PLAN_B - sc(34), deckY + 1, PLAN_D - sc(34), M.copperDark);
  box(g, PLAN_A + sc(33), deckY + 1, PLAN_C + sc(33), PLAN_B - sc(33), deckY + sc(2), PLAN_C + sc(34), M.bronzeMid);
  box(g, PLAN_A + sc(33), deckY + 1, PLAN_D - sc(34), PLAN_B - sc(33), deckY + sc(2), PLAN_D - sc(33), M.bronzeMid);
  box(g, PLAN_A + sc(33), deckY + 1, PLAN_C + sc(33), PLAN_A + sc(34), deckY + sc(2), PLAN_D - sc(33), M.bronzeMid);
  box(g, PLAN_B - sc(34), deckY + 1, PLAN_C + sc(33), PLAN_B - sc(33), deckY + sc(2), PLAN_D - sc(33), M.bronzeMid);

  const cX0 = CX - sc(20);
  const cX1 = CX + sc(20);
  const cZ0 = CZ - sc(12);
  const cZ1 = CZ + sc(12);
  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1], [CX, cZ0], [CX, cZ1]]) {
    box(g, px - 1, deckY + sc(2), pz - 1, px + 1, deckY + sc(12), pz + 1, M.ironDark);
  }
  for (let s = 0; s < sc(7); s += 1) {
    box(g, cX0 - 1 + s * 2, deckY + sc(13) + s, cZ0 - 1 + s, cX1 + 1 - s * 2, deckY + sc(13) + s, cZ1 + 1 - s, M.copperMain);
  }
  box(g, CX - 1, deckY + sc(20), CZ - 1, CX + 1, Math.min(DIM_Y - 1, deckY + sc(25)), CZ + 1, M.bronzeBright);

  for (const dirZ of [-1, 1]) {
    glassSpecs.push({
      vx: CX,
      vy: deckY + sc(7),
      vz: dirZ > 0 ? cZ1 : cZ0,
      wVox: sc(34),
      hVox: sc(8),
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xa6c4cf,
    });
  }

  box(g, CX - sc(10), PLATE + sc(4), PLAN_D - sc(10), CX + sc(10), PLATE + sc(22), PLAN_D + sc(2), M.quoinDark);
  clear(g, CX - sc(6), PLATE + sc(6), PLAN_D - sc(6), CX + sc(6), PLATE + sc(17), PLAN_D + sc(3));
  for (let s = 0; s < sc(6); s += 1) {
    box(g, CX - sc(11) + s * 2, PLATE + sc(22) + s, PLAN_D - sc(11), CX + sc(11) - s * 2, PLATE + sc(22) + s, PLAN_D + sc(4), M.copperMain);
  }
}

function buildKineticMechanisms(g, M) {
  // 1. `supply_vault_front_door`
  const doorMat = 'supply_vault_front_door';
  const dX0 = CX - MAIN_DOOR_HW - sc(3);
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - sc(22);
  const dZ1 = PLAN_D - sc(3);
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + sc(34), dZ1, M.ironDark, doorMat);
  for (const by of [GRADE + sc(5), GRADE + sc(17), GRADE + sc(29)]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + sc(2), dZ1, M.bronzeMid, doorMat);
  }
  box(g, dX0 - 1, GRADE + sc(2), dZ1 - sc(2), dX1 + 1, GRADE + sc(33), dZ1, M.ironMid, doorMat);

  // 2. `supply_vault_lock_wheel`
  const wheelMat = 'supply_vault_lock_wheel';
  const wX = dX1 + sc(2);
  const wCy = GRADE + sc(18);
  const wCz = PLAN_D - sc(13);
  box(g, dX1 + 1, wCy - 1, wCz - 1, wX + 1, wCy + 1, wCz + 1, M.bronzeBright, wheelMat);
  const wr = sc(5);
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= wr * 0.72 && dist <= wr * 1.04) {
        box(g, wX, wCy + dy, wCz + dz, wX + 1, wCy + dy, wCz + dz, M.bronzeBright, wheelMat);
      }
    }
  }
  box(g, wX, wCy - wr + 1, wCz, wX, wCy + wr - 1, wCz, M.bronzeMid, wheelMat);
  box(g, wX, wCy, wCz - wr + 1, wX, wCy, wCz + wr - 1, M.bronzeMid, wheelMat);

  // 3. `supply_vault_hoist_boom`
  const hoistMat = 'supply_vault_hoist_boom';
  const hY = PLATE + sc(14);
  box(g, CX - 1, hY, PLAN_D - sc(4), CX + 1, hY + sc(2), PLAN_D + sc(16), M.ironDark, hoistMat);
  for (let i = 0; i < sc(8); i += 1) {
    box(g, CX - 1, hY - sc(8) + i, PLAN_D + sc(2) + i, CX + 1, hY - sc(7) + i, PLAN_D + sc(3) + i, M.ironMid, hoistMat);
  }
  box(g, CX - sc(2), hY - sc(3), PLAN_D + sc(12), CX + sc(2), hY + 1, PLAN_D + sc(15), M.bronzeMid, hoistMat);
  box(g, CX, hY - sc(11), PLAN_D + sc(13), CX + 1, hY - sc(4), PLAN_D + sc(14), C.ironRivet, hoistMat);
  box(g, CX - sc(2), hY - sc(15), PLAN_D + sc(12), CX + sc(2), hY - sc(12), PLAN_D + sc(15), M.bronzeBright, hoistMat);
  box(g, CX - 1, hY - sc(18), PLAN_D + sc(13), CX + 1, hY - sc(16), PLAN_D + sc(14), M.ironDark, hoistMat);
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

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}
function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  };
}
function _attachKineticTransform(node) {
  if (!node || typeof node !== 'object') return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const p = node.position;
    const x = Array.isArray(p) ? (p[0] || 0) : (p?.x || 0);
    const y = Array.isArray(p) ? (p[1] || 0) : (p?.y || 0);
    const z = Array.isArray(p) ? (p[2] || 0) : (p?.z || 0);
    node.position = _makeKineticVec3(x, y, z);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    const q = node.quaternion;
    node.quaternion = _makeKineticQuat(q?.x || 0, q?.y || 0, q?.z || 0, q?.w ?? 1);
  }
  if (typeof node.updateMatrix !== 'function') {
    node.updateMatrix = function updateMatrix() {};
  }
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'supply_vault_lock_wheel',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-1.1875, 1.5, 4.5625]),
    amplitude: 6.2832,
    speed: 1.2,
  }),
  Object.freeze({
    node: 'supply_vault_hoist_boom',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 7.25, 5.5]),
    amplitude: 0.32,
    speed: 0.85,
  }),
  Object.freeze({
    node: 'supply_vault_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.375, 0.4375, 5.1875]),
    amplitude: 0.45,
    speed: 0.75,
  }),
]);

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
      _attachKineticTransform(buf);
      if (obj.children?.[i]) {
        obj.children[i].name = buf.materialKey;
        _attachKineticTransform(obj.children[i]);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const M = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndShell(g, M);
  buildCornerBastionsAndButtresses(g, M);
  buildFrontAndRearPorticos(g, clothSpecs, M);
  buildFourFacadeReliefAndWindows(g, glassSpecs, M);
  // Continuous walkable L-staircase in NE quadrant
  clear(g, sc(142), FLOOR2 - sc(3), sc(34), sc(156), PLATE - sc(4), sc(117));
  for (let s = 0; s < 16; s += 1) {
    const zHi = sc(115 - s * 4);
    const zLo = sc(111 - s * 4);
    const yTop = GRADE + sc(2 + s * 2);
    const yBot = Math.max(GRADE - sc(2), yTop - sc(4));
    clear(g, sc(142), yTop, zLo, sc(156), PLATE - sc(4), zHi);
    box(g, sc(144), yBot, zLo, sc(155), yTop - 1, zHi, M.timberPlank);
  }
  clear(g, sc(142), sc(38), sc(34), sc(156), PLATE - sc(4), sc(51));
  box(g, sc(142), sc(35), sc(36), sc(155), sc(37), sc(51), M.timberPlank);
  box(g, sc(154), GRADE, sc(36), sc(155), sc(34), sc(37), M.timberDark);
  clear(g, sc(114), FLOOR2 - sc(3), sc(34), sc(141), PLATE - sc(4), sc(49));
  for (let s = 0; s < 7; s += 1) {
    const xHi = sc(141 - s * 4);
    const xLo = sc(137 - s * 4);
    const yTop = sc(40 + s * 2);
    const yBot = yTop - sc(4);
    clear(g, xLo, yTop, sc(34), xHi, PLATE - sc(4), sc(49));
    box(g, xLo, yBot, sc(36), xHi, yTop - 1, sc(47), M.timberPlank);
  }
  buildCopperCladRoofAndCupola(g, glassSpecs, M);
  buildKineticMechanisms(g, M);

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
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW + 1), mY(GRADE + sc(18)), mZ(PLAN_D - sc(13))]),
      amplitude: 6.2832,
      speed: 1.2,
    }),
    Object.freeze({
      node: 'supply_vault_hoist_boom',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + sc(14)), mZ(PLAN_D + sc(2))]),
      amplitude: 0.32,
      speed: 0.85,
    }),
    Object.freeze({
      node: 'supply_vault_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - sc(2)), mY(GRADE + 1), mZ(PLAN_D - sc(3))]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,12.5,12.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.572,0,-2.964],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.572,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.964],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.572,"z":0,"hx":2.7655,"hz":5.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.7855,"z":-2.4365,"hx":2.552,"hz":2.8385,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.7855,"z":2.8585,"hx":2.552,"hz":2.4165,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.572,"z":0,"hx":2.7655,"hz":5.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.7855,"z":0,"hx":2.552,"hz":5.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9127,0,-2.4365],[1.2543,0,-2.4365]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.7855,0,-0.7334],[2.7855,0,1.4086]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9127,4.2,0],[1.2543,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.572,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.7855,0,-2.4365]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.7855,0,2.8585]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.572,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.7855,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.964,"hx":5.3375,"hz":2.311,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.8923,"z":2.331,"hx":2.4453,"hz":2.944,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.4653,"z":2.331,"hx":2.8723,"hz":2.944,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.964,"hx":5.3375,"hz":2.311,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.331,"hx":5.3375,"hz":2.944,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.8923,0,-1.5774],[-2.8923,0,0.5646]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.4251,0,2.331],[0.7419,0,2.331]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.5774],[0,4.2,0.5646]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.964]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.8923,0,2.331]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.4653,0,2.331]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.964]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.331]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
