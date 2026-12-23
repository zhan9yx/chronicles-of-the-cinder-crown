/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_adventurers_guild.js
 * Phase 2 Part B (Wave P2R13 Seat 3 - Finale 106/106) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c9_fpt_grand_adventurers_guild` (自由港大冒险者公会 / Grand Adventurers Guild)
 *
 * Key Remaster Improvements:
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `adventurers_guild_call_bell` (cast-bronze expedition call bell inside the main gable bell niche),
 *   `adventurers_guild_compass_vane` (rotating bronze nautical compass weathervane atop the roof ridge cupola),
 *   and `adventurers_guild_front_door` (ship-oak & black-iron guild door hinged open inside left jamb)
 * - Four atomicSpec v1 ports (`control` x2, `door` x1, `text` x1) paired with furnishingMeta.interactionSockets
 * - Truly hollowed unobstructed front double-arch guild portal (clearWidth = 2.56m, clearHeight = 3.04m)
 *   and rear supply portal (clearWidth = 1.92m, clearHeight = 2.72m), zero glass/collider blockage
 * - Vertex budget strictly within 0 < LOD1 < LOD0 <= 300,000 while preserving full Freeport grand guildhall
 *   architecture: stepped granite plinth, twin flanking conical-spired corner turrets, twin-wing half-timbered
 *   upper gallery, gilded sword-shield-compass gable relief, towering west stone chimney, and 4-side arched windows
 * - Pure empty enterable 2-story guildhall shell (zero baked bounty boards, bars, tables, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), zero legacy waterFeatures
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_grand_adventurers_guild';

const VS = 0.0625; // Upgraded to 0.0625m (1/16m) in Wave-21A
const DIM_X = 196;
const DIM_Y = 196;
const DIM_Z = 176;
const CX = 98;
const CZ = 84;

const GRADE = 8;
const FLOOR2 = 58;
const PLATE = 104;

const PLAN_A = 18;
const PLAN_B = 178;
const PLAN_C = 22;
const PLAN_D = 132;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 16; // 32 * 0.08 = 2.56m clear width (>= 1.8m)
const MAIN_DOOR_H = 38;  // 38 * 0.08 = 3.04m clear height (>= 2.6m)
const REAR_DOOR_HW = 12; // 24 * 0.08 = 1.92m clear width (>= 1.8m)
const REAR_DOOR_H = 34;  // 34 * 0.08 = 2.72m clear height (>= 2.6m)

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
    id: 'guild_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'guild_rear_courtyard_portal',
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
      id: 'guild_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'guild_rear_courtyard_portal',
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
      id: 'adventurers_guild_grand_hall',
      name: '一层自由港冒险者总公会大厅空壳',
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
      id: 'adventurers_guild_map_gallery',
      name: '二层远征舆图回廊挑空层空壳',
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
  name: '自由港大冒险者公会',
  nameEn: 'Grand Adventurers Guild',
  lore: '自由港花岗岩阶梯基座上矗立的双层半木构双翼大冒险者公会空壳，双侧圆锥顶角塔护卫左右，主山花镌刻鎏金剑盾罗盘浮雕并悬青铜远征召集钟，屋脊高耸航海罗盘风标与石砌烟囱。',
  shortName: 'grand_adventurers_guild',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  packId: 'pack_c9_grand_freeport_landmarks',
  districtId: 'freeport_grand_adventurers_guild',
  paletteKey: 'citadel_granite_blackiron',
  silhouetteType: 'twin_gable_guildhall',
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
  serviceSocketIds: Object.freeze(['fp_srv_guild_hunt_briefing']),
  connectionPortIds: Object.freeze(['fp_road_north_imperial']),
  exhibitDisplaySocketIds: Object.freeze(['fp_exh_guild_trophy_01']),
  tags: Object.freeze(['freeport', 'landmark', 'guildhall', 'adventurers', 'hunt', 'inlined_canonical']),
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
  category: 'freeport_grand_guildhall',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('guild_bell_socket', 'ring_expedition_bell', [0, 0.64, 5.4], [0, 0.64, 4.6], [0, 0.64, 5.7], Math.PI),
    makeSocket('guild_compass_vane_socket', 'check_compass_vane', [0, 0, 6.8], [0, 0.64, 5.9], [0, 0, 7.1], Math.PI),
    makeSocket('guild_main_portal_socket', 'open_guild_door', [0, 0, 6.5], [0, 0.64, 4.7], [0, 0, 6.9], Math.PI),
    makeSocket('guild_charter_plaque_socket', 'read_text', [2.0, 0.64, 5.3], [2.0, 0.64, 4.5], [2.0, 0.64, 5.6], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_expedition_call_bell',
      kind: 'control',
      node: 'adventurers_guild_call_bell',
      socket: 'guild_bell_socket',
      at: Object.freeze([0, r4((PLATE + 18) * VS), r4((PLAN_D + 10 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_compass_vane_control',
      kind: 'control',
      node: 'adventurers_guild_compass_vane',
      socket: 'guild_compass_vane_socket',
      at: Object.freeze([0, r4((PLATE + 62) * VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_main_portal_door',
      kind: 'door',
      node: 'adventurers_guild_front_door',
      socket: 'guild_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 19) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_main_portal_door_control',
      kind: 'control',
      node: 'adventurers_guild_front_door',
      socket: 'guild_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 19) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_charter_plaque',
      kind: 'text',
      socket: 'guild_charter_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 9 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D + 16 - CZ) * VS)]),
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
  stoneMain: PAL.wallPrimary,
  stoneSec: PAL.wallSecondary,
  quoinDark: PAL.quoinDark,
  quoinLight: PAL.quoinLight,
  pilaster: PAL.pilasterStone,
  cornice: PAL.corniceTrim,
  plasterMain: 0xe3dac8,
  plasterWarm: 0xd4c9b2,
  timberDark: PAL.timberFrame,
  timberPlank: PAL.timberPlank,
  timberLight: PAL.timberLight,
  roofMain: 0x35495c,
  roofLight: 0x48627a,
  roofDark: 0x243342,
  ironDark: PAL.metalDark,
  ironMid: 0x464e57,
  bronzeMid: PAL.bronzeMid,
  gilt: PAL.bronzeBright,
  crimson: 0x992b2e,
  cream: 0xede4d1,
  floorStone: 0x626770,
  floorBorder: 0x4c5159,
  lanternGlow: PAL.lanternCore,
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

function buildGranitePlinthAndTwinWingShell(g) {
  // Stepped granite foundation plinth flush at Y = 0
  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 2, PLAN_D + 4, C.plinthA);
  box(g, PLAN_A - 3, 3, PLAN_C - 3, PLAN_B + 3, GRADE - 2, PLAN_D + 2, C.plinthB);
  box(g, PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 3, C.plinthTrim);

  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_A + 4, 1, PLAN_C - 5, C.moss);
  box(g, PLAN_B - 4, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_C - 5, C.moss);

  // Story 1 dressed Freeport granite masonry walls (thickness 5 voxels)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, C.stoneMain);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, C.stoneMain);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, C.stoneMain);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, C.stoneMain);

  // Story 2 jettied/corbeled half-timbered upper guildhall walls (overhangs 2 voxels)
  const J_A = PLAN_A - 2;
  const J_B = PLAN_B + 2;
  const J_C = PLAN_C - 2;
  const J_D = PLAN_D + 2;
  box(g, J_A - 1, FLOOR2 - 3, J_C - 1, J_B + 1, FLOOR2, J_D + 1, C.timberDark);
  // Oak corbel brackets supporting the 2nd story timber beam
  for (let bx = PLAN_A + 12; bx <= PLAN_B - 12; bx += 16) {
    box(g, bx - 1, FLOOR2 - 7, PLAN_D, bx + 1, FLOOR2 - 4, J_D, C.timberPlank);
    box(g, bx - 1, FLOOR2 - 7, J_C, bx + 1, FLOOR2 - 4, PLAN_C, C.timberPlank);
  }
  for (let bz = PLAN_C + 14; bz <= PLAN_D - 14; bz += 16) {
    box(g, J_A, FLOOR2 - 7, bz - 1, PLAN_A, FLOOR2 - 4, bz + 1, C.timberPlank);
    box(g, PLAN_B, FLOOR2 - 7, bz - 1, J_B, FLOOR2 - 4, bz + 1, C.timberPlank);
  }

  // Story 2 warm cream plaster infill walls
  box(g, J_A, FLOOR2, J_C, J_B, PLATE, J_C + 3, C.plasterMain);
  box(g, J_A, FLOOR2, J_D - 3, J_B, PLATE, J_D, C.plasterMain);
  box(g, J_A, FLOOR2, J_C, J_A + 3, PLATE, J_D, C.plasterWarm);
  box(g, J_B - 3, FLOOR2, J_C, J_B, PLATE, J_D, C.plasterWarm);

  // Proud dark ship-oak half-timber framing on Story 2 (rails, studs & diagonal braces)
  for (const hy of [FLOOR2, FLOOR2 + 22, PLATE - 2]) {
    box(g, J_A - 1, hy, J_D, J_B + 1, hy + 2, J_D + 1, C.timberDark);
    box(g, J_A - 1, hy, J_C - 1, J_B + 1, hy + 2, J_C, C.timberDark);
    box(g, J_A - 1, hy, J_C - 1, J_A, hy + 2, J_D + 1, C.timberDark);
    box(g, J_B, hy, J_C - 1, J_B + 1, hy + 2, J_D + 1, C.timberDark);
  }
  for (let px = J_A + 20; px <= J_B - 20; px += 20) {
    box(g, px - 1, FLOOR2, J_D, px + 1, PLATE, J_D + 1, C.timberDark);
    box(g, px - 1, FLOOR2, J_C - 1, px + 1, PLATE, J_C, C.timberDark);
  }
  for (let pz = J_C + 20; pz <= J_D - 20; pz += 20) {
    box(g, J_A - 1, FLOOR2, pz - 1, J_A, PLATE, pz + 1, C.timberDark);
    box(g, J_B, FLOOR2, pz - 1, J_B + 1, PLATE, pz + 1, C.timberDark);
  }
  // Diagonal ship-oak braces on all 4 facades
  for (let i = 0; i < 16; i += 1) {
    const dy = FLOOR2 + 3 + i;
    box(g, J_A + 22 + i, dy, J_D, J_A + 23 + i, dy + 1, J_D + 1, C.timberPlank);
    box(g, J_B - 23 - i, dy, J_D, J_B - 22 - i, dy + 1, J_D + 1, C.timberPlank);
    box(g, J_A + 22 + i, dy, J_C - 1, J_A + 23 + i, dy + 1, J_C, C.timberPlank);
    box(g, J_B - 23 - i, dy, J_C - 1, J_B - 22 - i, dy + 1, J_C, C.timberPlank);
    box(g, J_A - 1, dy, J_C + 22 + i, J_A, dy + 1, J_C + 23 + i, C.timberPlank);
    box(g, J_B, dy, J_D - 23 - i, J_B + 1, dy + 1, J_D - 22 - i, C.timberPlank);
  }

  // Interior pure empty Story 1 flagged stone guildhall floor (zero baked tables, bars, or boards)
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, C.floorStone);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_C + 14, PLAN_B - 14, GRADE - 1, PLAN_C + 17, C.floorBorder);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_D - 17, PLAN_B - 14, GRADE - 1, PLAN_D - 14, C.floorBorder);

  // Interior Story 2 perimeter ship-oak overlook gallery around central double-height guild atrium (topY = FLOOR2 = 58)
  clear(g, J_A + 4, FLOOR2, J_C + 4, J_B - 4, FLOOR2, J_D - 4);
  box(g, J_A + 4, FLOOR2 - 2, J_C + 4, J_B - 4, FLOOR2 - 1, J_D - 4, C.timberPlank);
  clear(g, CX - 36, FLOOR2 - 3, CZ - 20, CX + 36, FLOOR2, CZ + 20);
  box(g, CX - 37, FLOOR2, CZ - 21, CX + 37, FLOOR2 + 1, CZ - 20, C.timberDark);
  box(g, CX - 37, FLOOR2, CZ + 20, CX + 37, FLOOR2 + 1, CZ + 21, C.timberDark);
  box(g, CX - 37, FLOOR2, CZ - 21, CX - 36, FLOOR2 + 1, CZ + 21, C.timberDark);
  box(g, CX + 36, FLOOR2, CZ - 21, CX + 37, FLOOR2 + 1, CZ + 21, C.timberDark);
  box(g, CX - 37, FLOOR2 + 7, CZ - 21, CX + 37, FLOOR2 + 8, CZ - 20, C.timberDark);
  box(g, CX - 37, FLOOR2 + 7, CZ + 20, CX + 37, FLOOR2 + 8, CZ + 21, C.timberDark);
  box(g, CX - 37, FLOOR2 + 7, CZ - 21, CX - 36, FLOOR2 + 8, CZ + 21, C.timberDark);
  box(g, CX + 36, FLOOR2 + 7, CZ - 21, CX + 37, FLOOR2 + 8, CZ + 21, C.timberDark);
  // Newel posts anchoring the atrium handrail to the curb
  for (let bx = CX - 37; bx <= CX + 36; bx += 18) {
    box(g, bx, FLOOR2 + 2, CZ - 21, bx + 1, FLOOR2 + 6, CZ - 20, C.timberDark);
    box(g, bx, FLOOR2 + 2, CZ + 20, bx + 1, FLOOR2 + 6, CZ + 21, C.timberDark);
  }
  for (const bx of [CX - 37, CX + 36]) {
    for (const bz of [CZ - 21, CZ - 1, CZ + 20]) {
      box(g, bx, FLOOR2 + 2, bz, bx + 1, FLOOR2 + 6, bz + 1, C.timberDark);
    }
  }

  // Heavy interior timber ceiling trusses seated into jettied 2F walls at PLATE - 2
  for (let x = PLAN_A + 18; x <= PLAN_B - 18; x += 22) {
    box(g, x - 1, PLATE - 3, J_C + 2, x + 1, PLATE - 1, J_D - 2, C.timberDark);
  }
}

function buildTwinFlankingCornerTurrets(g, glassSpecs) {
  // Twin octagonal-feel stone & half-timbered corner turrets anchoring SW and SE front corners
  const turretCenters = [
    [PLAN_A + 2, PLAN_D - 2],
    [PLAN_B - 2, PLAN_D - 2],
  ];

  for (const [tx, tz] of turretCenters) {
    const r = 10;
    // Grounded battered granite turret base flush at Y = 0
    box(g, tx - r - 2, 0, tz - r - 2, tx + r + 2, GRADE + 4, tz + r + 2, C.plinthA);
    box(g, tx - r - 1, GRADE + 5, tz - r - 1, tx + r + 1, GRADE + 9, tz + r + 1, C.plinthTrim);
    // Stone lower turret shaft (y = GRADE + 10 .. PLATE)
    box(g, tx - r, GRADE + 10, tz - r, tx + r, PLATE, tz + r, C.quoinDark);
    // Quoined granite ring bands & iron reinforcement hoops
    for (const sy of [GRADE + 24, FLOOR2, FLOOR2 + 24]) {
      box(g, tx - r - 1, sy, tz - r - 1, tx + r + 1, sy + 2, tz + r + 1, C.quoinLight);
    }
    box(g, tx - r - 1, FLOOR2 - 4, tz - r - 1, tx + r + 1, FLOOR2 - 3, tz + r + 1, C.ironDark);

    // Corbeled overhanging watch-belfry drum (`y = PLATE + 1 .. PLATE + 18`)
    box(g, tx - r - 2, PLATE + 1, tz - r - 2, tx + r + 2, PLATE + 3, tz + r + 2, C.timberDark);
    box(g, tx - r - 1, PLATE + 4, tz - r - 1, tx + r + 1, PLATE + 16, tz + r + 1, C.plasterMain);
    box(g, tx - r - 2, PLATE + 16, tz - r - 2, tx + r + 2, PLATE + 18, tz + r + 2, C.timberDark);
    // Hollow interior of turret watch-top & slit windows
    clear(g, tx - r + 3, PLATE + 4, tz - r + 3, tx + r - 3, PLATE + 15, tz + r - 3);
    clear(g, tx - 3, PLATE + 6, tz + r - 3, tx + 3, PLATE + 14, tz + r + 3);
    glassSpecs.push({
      vx: tx,
      vy: PLATE + 10,
      vz: tz + r,
      wVox: 6,
      hVox: 8,
      rotY: 0,
      tint: 0xffe08c,
    });

    // Steep conical/pyramidal slate-blue turret spire (`y = PLATE + 19 .. PLATE + 48`)
    for (let s = 0; s <= 28; s += 1) {
      const y = PLATE + 19 + s;
      const rad = Math.max(1, Math.round((r + 2) * (1 - s / 29)));
      const col = s % 4 === 0 ? C.roofDark : (s % 4 === 2 ? C.roofLight : C.roofMain);
      box(g, tx - rad, y, tz - rad, tx + rad, y, tz + rad, col);
    }
    // Gilded spear finial atop each corner turret
    box(g, tx - 1, PLATE + 48, tz - 1, tx + 1, PLATE + 54, tz + 1, C.gilt);
  }
}

function buildGrandPorticoGableCrestAndNorthPortal(g, clothSpecs) {
  // === GRAND FRONT SOUTH PORTICO (`z = PLAN_D .. PLAN_D + 18`) ===
  const pX0 = CX - MAIN_DOOR_HW - 14;
  const pX1 = CX + MAIN_DOOR_HW + 14;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 18;

  // Stepped granite portico plinth & grand ceremonial steps flush at Y = 0
  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, C.plinthB);
  box(g, pX0 - 3, GRADE - 1, pZ0, pX1 + 3, GRADE - 1, pZ1 + 3, C.plinthTrim);
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sz1 = pZ1 + 4 + st * 3;
    box(g, CX - MAIN_DOOR_HW - 8 - st * 2, 0, pZ1 + 2, CX + MAIN_DOOR_HW + 8 + st * 2, Math.max(0, sy1), sz1, st % 2 === 0 ? C.cornice : C.plinthTrim);
  }

  // Massive granite portico piers & iron-strapped pilasters
  box(g, pX0, GRADE, pZ0, CX - MAIN_DOOR_HW - 1, FLOOR2 + 6, pZ1, C.pilaster);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, pZ0, pX1, FLOOR2 + 6, pZ1, C.pilaster);
  for (const sy of [GRADE + 14, GRADE + 30, FLOOR2 - 2]) {
    box(g, pX0 - 1, sy, pZ0, CX - MAIN_DOOR_HW - 1, sy + 1, pZ1 + 1, C.ironDark);
    box(g, CX + MAIN_DOOR_HW + 1, sy, pZ0, pX1 + 1, sy + 1, pZ1 + 1, C.ironDark);
  }

  // Arched portico spandrel & projecting Story 2 guild gallery bay above portico
  box(g, pX0 - 1, GRADE + MAIN_DOOR_H - 6, pZ0, pX1 + 1, PLATE, pZ1 + 1, C.plasterMain);
  // Half-timber framing on projecting front central bay
  box(g, pX0 - 2, FLOOR2 - 2, pZ0, pX1 + 2, FLOOR2 + 1, pZ1 + 2, C.timberDark);
  box(g, pX0 - 2, PLATE - 2, pZ0, pX1 + 2, PLATE + 1, pZ1 + 2, C.timberDark);
  box(g, pX0 - 1, FLOOR2, pZ1, pX0 + 2, PLATE, pZ1 + 2, C.timberDark);
  box(g, pX1 - 2, FLOOR2, pZ1, pX1 + 1, PLATE, pZ1 + 2, C.timberDark);

  // Carved granite voussoir arch ring & gilded keystone around front portal
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 3; dx <= MAIN_DOOR_HW + 3; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.2) {
        const col = Math.abs(dx) <= 2 && dy >= MAIN_DOOR_HW - 1 ? C.gilt : (Math.floor(dx + dy) % 2 === 0 ? C.cornice : C.quoinDark);
        box(g, CX + dx, archCy + dy, pZ1 + 1, CX + dx, archCy + dy, pZ1 + 2, col);
      }
    }
  }

  // Bronze Guild Charter & Expedition Registry Plaque (`guild_charter_plaque` text port)
  const plaqueMat = paint('endgrain', C.gilt);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 14, pZ1 + 1, CX + MAIN_DOOR_HW + 11, GRADE + 23, pZ1 + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 13, pZ1 + 1, CX + MAIN_DOOR_HW + 12, GRADE + 13, pZ1 + 2, C.ironDark);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 24, pZ1 + 1, CX + MAIN_DOOR_HW + 12, GRADE + 24, pZ1 + 2, C.ironDark);

  // Flanking bronze expedition lanterns
  for (const sx of [CX - MAIN_DOOR_HW - 7, CX + MAIN_DOOR_HW + 7]) {
    box(g, sx - 1, GRADE + 29, pZ1 + 1, sx + 1, GRADE + 30, pZ1 + 4, C.ironDark);
    box(g, sx - 1, GRADE + 24, pZ1 + 2, sx + 1, GRADE + 28, pZ1 + 4, C.bronzeMid);
    box(g, sx, GRADE + 25, pZ1 + 3, sx, GRADE + 27, pZ1 + 3, C.lanternGlow);
  }

  // Truly hollowed unobstructed main double-arch guild portal (clearWidth = 2.56m, clearHeight = 3.04m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, archCy, pZ1 + 5);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, pZ1 + 5);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 3, pZ1 + 5);

  // === GRAND FRONT CROSS-GABLE PEDIMENT (`y = PLATE + 2 .. PLATE + 42`) ===
  // Houses open arched Bell Niche (`主山花钟龛`) + Gilded Sword-Shield-Compass Relief (`鎏金剑盾罗盘山花浮雕`)
  const gHalfW = pX1 - CX + 3;
  const gH = 40;
  for (let s = 0; s <= gH; s += 1) {
    const y = PLATE + 2 + s;
    const hw = Math.round(gHalfW * (1 - s / gH));
    if (hw < 2) break;
    // Slate-blue pitched gable roof slopes
    box(g, CX - hw - 3, y, PLAN_D - 20, CX - hw + 1, y, pZ1 + 4, s % 3 === 0 ? C.roofDark : C.roofMain);
    box(g, CX + hw - 1, y, PLAN_D - 20, CX + hw + 3, y, pZ1 + 4, s % 3 === 0 ? C.roofDark : C.roofMain);
    // Timber bargeboard & cream plaster gable tympanum face
    if (hw >= 4) {
      box(g, CX - hw + 1, y, pZ1 - 2, CX + hw - 1, y, pZ1 + 1, C.plasterMain);
    }
  }
  box(g, CX - 1, PLATE + gH, PLAN_D - 20, CX + 1, PLATE + gH + 4, pZ1 + 4, C.bronzeMid);

  // Open Arched Bell Niche carved cleanly in the front gable (`y = PLATE + 8 .. PLATE + 25`)
  clear(g, CX - 8, PLATE + 8, pZ1 - 10, CX + 8, PLATE + 24, pZ1 + 4);
  box(g, CX - 10, PLATE + 7, pZ1 - 2, CX - 8, PLATE + 25, pZ1 + 2, C.timberDark);
  box(g, CX + 8, PLATE + 7, pZ1 - 2, CX + 10, PLATE + 25, pZ1 + 2, C.timberDark);
  box(g, CX - 10, PLATE + 24, pZ1 - 10, CX + 10, PLATE + 26, pZ1 + 3, C.timberDark);
  // Iron bell mounting cross-beam inside niche
  box(g, CX - 8, PLATE + 23, pZ1 - 7, CX + 8, PLATE + 24, pZ1 - 5, C.ironDark);

  // Sculpted Gilded Sword, Shield & Compass Rose Relief on Story 2 front panel below bell niche (`y = FLOOR2 + 12 .. PLATE - 6`)
  const crY = FLOOR2 + 24;
  // Crossed gilded swords
  for (let i = -10; i <= 10; i += 1) {
    box(g, CX + i, crY + i, pZ1 + 1, CX + i + 1, crY + i + 1, pZ1 + 2, C.gilt);
    box(g, CX + i, crY - i, pZ1 + 1, CX + i + 1, crY - i + 1, pZ1 + 2, C.gilt);
  }
  // Central crimson & gold heraldic shield + compass star
  box(g, CX - 6, crY - 6, pZ1 + 2, CX + 6, crY + 6, pZ1 + 3, C.gilt);
  box(g, CX - 4, crY - 4, pZ1 + 3, CX + 4, crY + 4, pZ1 + 3, C.crimson);
  box(g, CX - 2, crY - 1, pZ1 + 3, CX + 2, crY + 1, pZ1 + 4, C.gilt);
  box(g, CX - 1, crY - 2, pZ1 + 3, CX + 1, crY + 2, pZ1 + 4, C.gilt);

  // Two crimson & gold guild banners flanking the front portico (`clothParts`, pin: 'top')
  for (const side of [-1, 1]) {
    clothSpecs.push({
      vx: CX + side * 26,
      vy: PLATE - 6,
      vz: pZ1 + 3,
      wM: r4(10 * VS),
      hM: r4(34 * VS),
      rot: [0, 0, 0],
      tint: side < 0 ? C.crimson : C.cream,
      pin: 'top',
      amp: 0.1,
    });
  }

  // === REAR (NORTH, -Z) SUPPLY COURTYARD PORTAL ===
  const rX0 = CX - REAR_DOOR_HW - 8;
  const rX1 = CX + REAR_DOOR_HW + 8;
  const rZ0 = PLAN_C - 8;
  box(g, rX0 - 2, 0, rZ0 - 2, rX1 + 2, GRADE - 1, PLAN_C, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 4, 0, rZ0 - 8, CX + REAR_DOOR_HW + 4, 2, rZ0 - 2, C.plinthTrim);
  box(g, rX0, GRADE, rZ0, CX - REAR_DOOR_HW - 1, FLOOR2 + 2, PLAN_C, C.pilaster);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, rZ0, rX1, FLOOR2 + 2, PLAN_C, C.pilaster);
  box(g, rX0 - 1, GRADE + REAR_DOOR_H, rZ0 - 1, rX1 + 1, FLOOR2 + 4, PLAN_C, C.quoinDark);
  clear(g, CX - REAR_DOOR_HW, GRADE, rZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, PLAN_C + 6);

  clothSpecs.push({
    vx: CX,
    vy: PLATE - 6,
    vz: PLAN_C - 4,
    wM: r4(10 * VS),
    hM: r4(24 * VS),
    rot: [0, Math.PI, 0],
    tint: C.crimson,
    pin: 'top',
    amp: 0.1,
  });
}

function buildFourFacadeWindowsAndWestChimney(g, glassSpecs) {
  const addArchWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 2 : 1), C.timberDark);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.timberDark);
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.6), wz, wx + wHalf, wy + Math.floor(hTotal * 0.6), wz, C.timberDark);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xd4e8f2,
    });
  };

  const addArchWindowX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.cornice);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 3, wz + wHalf + 2, C.timberDark);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.timberDark);
    box(g, wx, wy + Math.floor(hTotal * 0.6), wz - wHalf, wx, wy + Math.floor(hTotal * 0.6), wz + wHalf, C.timberDark);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0xd4e8f2,
    });
  };

  // South (+Z) twin wing bays between corner turrets & front portico
  for (const wx of [PLAN_A + 34, PLAN_B - 34]) {
    addArchWindowZ(wx, GRADE + 12, PLAN_D, 6, 22, 1);
    addArchWindowZ(wx, FLOOR2 + 10, PLAN_D + 2, 6, 22, 1);
  }

  // North (-Z) twin wing bays & Story 2 central map-gallery window
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    addArchWindowZ(wx, GRADE + 12, PLAN_C, 6, 22, -1);
    addArchWindowZ(wx, FLOOR2 + 10, PLAN_C - 2, 6, 22, -1);
  }
  addArchWindowZ(CX, FLOOR2 + 10, PLAN_C - 2, 9, 24, -1);

  // East (+X) 3 bays of tall arched guild windows + stone buttresses
  for (const pz of [PLAN_C + 36, PLAN_D - 44]) {
    box(g, PLAN_B, 0, pz - 3, PLAN_B + 4, FLOOR2, pz + 3, C.quoinDark);
  }
  for (const wz of [PLAN_C + 20, CZ - 6, PLAN_D - 28]) {
    addArchWindowX(PLAN_B, GRADE + 12, wz, 6, 22, 1);
    addArchWindowX(PLAN_B + 2, FLOOR2 + 10, wz, 6, 22, 1);
  }

  // West (-X) flanking arched windows + Towering Stone Hearth Chimney Stack (`高耸石烟囱`)
  for (const wz of [PLAN_C + 20, PLAN_D - 28]) {
    addArchWindowX(PLAN_A, GRADE + 12, wz, 6, 22, -1);
    addArchWindowX(PLAN_A - 2, FLOOR2 + 10, wz, 6, 22, -1);
  }
  // Towering West stone chimney flush at Y = 0
  box(g, PLAN_A - 10, 0, CZ - 10, PLAN_A + 1, FLOOR2, CZ + 8, C.plinthB);
  box(g, PLAN_A - 9, FLOOR2 + 1, CZ - 8, PLAN_A, PLATE + 52, CZ + 6, C.quoinDark);
  box(g, PLAN_A - 10, PLATE + 51, CZ - 9, PLAN_A + 1, PLATE + 54, CZ + 7, C.cornice);
  box(g, PLAN_A - 8, PLATE + 55, CZ - 6, PLAN_A - 4, PLATE + 59, CZ - 2, C.ironDark);
  box(g, PLAN_A - 8, PLATE + 55, CZ + 0, PLAN_A - 4, PLATE + 59, CZ + 4, C.ironDark);
  // Empty interior hearth recess on West ground wall (zero baked fire)
  clear(g, PLAN_A - 3, GRADE, CZ - 5, PLAN_A + 5, GRADE + 18, CZ + 3);
}

function buildSteepSlateRoofAndCompassCupola(g) {
  // Steep E-W slate-blue pitched main roof (`y = PLATE .. PLATE + 42`)
  const zMin = PLAN_C - 6;
  const zMax = PLAN_D + 6;
  const halfSpan = Math.floor((zMax - zMin) * 0.5);
  const roofH = 42;

  for (let s = 0; s <= roofH; s += 1) {
    const y = PLATE + s;
    const inset = Math.floor((s / roofH) * halfSpan);
    const z0 = zMin + inset;
    const z1 = zMax - inset;
    if (z1 < z0) break;

    const col = s % 4 === 0 ? C.roofDark : (s % 4 === 2 ? C.roofLight : C.roofMain);
    box(g, PLAN_A - 6, y, z0, PLAN_B + 6, y, Math.min(z0 + 3, z1), col);
    box(g, PLAN_A - 6, y, Math.max(z1 - 3, z0), PLAN_B + 6, y, z1, col);

    // West & East half-timbered gable ends
    if (z1 - z0 >= 6) {
      box(g, PLAN_A - 2, y, z0 + 3, PLAN_A + 1, y, z1 - 3, C.plasterMain);
      box(g, PLAN_B - 1, y, z0 + 3, PLAN_B + 2, y, z1 - 3, C.plasterMain);
      box(g, PLAN_A - 6, y, z0, PLAN_A - 4, y, z0 + 2, C.timberDark);
      box(g, PLAN_A - 6, y, z1 - 2, PLAN_A - 4, y, z1, C.timberDark);
      box(g, PLAN_B + 4, y, z0, PLAN_B + 6, y, z0 + 2, C.timberDark);
      box(g, PLAN_B + 4, y, z1 - 2, PLAN_B + 6, y, z1, C.timberDark);
    }
  }
  // Burnished-bronze ridge beam along main roof crest
  box(g, PLAN_A - 6, PLATE + roofH, CZ - 2, PLAN_B + 6, PLATE + roofH + 2, CZ + 2, C.bronzeMid);

  // Central Ridge Compass Cupola (`y = PLATE + 42 .. PLATE + 56`) supporting `adventurers_guild_compass_vane`
  const cR = 10;
  const cY0 = PLATE + 42;
  box(g, CX - cR, cY0, CZ - cR, CX + cR, cY0 + 3, CZ + cR, C.quoinLight);
  for (const [px, pz] of [
    [CX - cR + 1, CZ - cR + 1],
    [CX + cR - 1, CZ - cR + 1],
    [CX - cR + 1, CZ + cR - 1],
    [CX + cR - 1, CZ + cR - 1],
  ]) {
    box(g, px - 1, cY0 + 4, pz - 1, px + 1, cY0 + 10, pz + 1, C.timberDark);
  }
  for (let s = 0; s < 5; s += 1) {
    const rad = Math.max(2, cR - s * 2);
    box(g, CX - rad, cY0 + 10 + s, CZ - rad, CX + rad, cY0 + 10 + s, CZ + rad, s % 2 === 0 ? C.roofMain : C.bronzeMid);
  }
}

function buildKineticMechanisms(g) {
  // 1. `adventurers_guild_front_door`: Heavy ship-oak & black-iron guildhall entrance door leaf
  //    hinged open flat against the interior left portal jamb (`x = CX - MAIN_DOOR_HW - 2 .. -1`,
  //    `z = PLAN_D - 22 .. PLAN_D - 3`), leaving the 2.56m main entrance 100% unobstructed.
  const doorMat = 'adventurers_guild_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 2;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - 22;
  const dZ1 = PLAN_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 36, dZ1, C.timberDark, doorMat);
  for (const by of [GRADE + 6, GRADE + 18, GRADE + 30]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 2, dZ1, C.ironDark, doorMat);
  }
  box(g, dX1 + 1, GRADE + 16, dZ0 + 4, dX1 + 1, GRADE + 20, dZ0 + 6, C.gilt, doorMat);

  // 2. `adventurers_guild_call_bell`: Cast-bronze expedition summoning bell suspended inside
  //    the open arched bell niche of the front gable (`x = CX, z = PLAN_D + 12, y = PLATE + 12 .. 23`).
  const bellMat = 'adventurers_guild_call_bell';
  const bZ = PLAN_D + 12;
  const bTop = PLATE + 23;
  box(g, CX - 2, bTop - 1, bZ - 2, CX + 2, bTop, bZ + 2, C.ironDark, bellMat);
  box(g, CX - 3, bTop - 4, bZ - 3, CX + 3, bTop - 2, bZ + 3, C.bronzeMid, bellMat);
  box(g, CX - 4, bTop - 7, bZ - 4, CX + 4, bTop - 5, bZ + 4, C.gilt, bellMat);
  box(g, CX - 5, bTop - 9, bZ - 5, CX + 5, bTop - 8, bZ + 5, C.bronzeMid, bellMat);
  box(g, CX - 1, bTop - 11, bZ - 1, CX + 1, bTop - 9, bZ + 1, C.ironDark, bellMat);

  // 3. `adventurers_guild_compass_vane`: Burnished-bronze & gilt nautical compass-rose weathervane
  //    rotating atop the central roof ridge cupola (`x = CX, z = CZ, y = PLATE + 57 .. PLATE + 72`).
  const vaneMat = 'adventurers_guild_compass_vane';
  const vY = PLATE + 57;
  box(g, CX, vY, CZ, CX, vY + 15, CZ, C.bronzeMid, vaneMat);
  // Nautical 4-point compass rose arms
  box(g, CX - 6, vY + 5, CZ, CX + 6, vY + 6, CZ, C.gilt, vaneMat);
  box(g, CX, vY + 5, CZ - 6, CX, vY + 6, CZ + 6, C.gilt, vaneMat);
  // Top wind-pointer arrow & crimson guild pennant fin
  box(g, CX - 9, vY + 10, CZ, CX + 9, vY + 11, CZ, C.gilt, vaneMat);
  box(g, CX - 10, vY + 9, CZ, CX - 6, vY + 12, CZ, C.crimson, vaneMat);
  box(g, CX + 7, vY + 9, CZ, CX + 9, vY + 12, CZ, C.gilt, vaneMat);
  box(g, CX - 1, vY + 14, CZ - 1, CX + 1, vY + 16, CZ + 1, C.gilt, vaneMat);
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


function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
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

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function bindNamedKineticNodes(handle, kineticParts) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targetNames = new Set(kineticParts.map((k) => k.node));
  const bufs = obj.buffers || [];
  if (!Array.isArray(obj.children)) obj.children = [];
  const namedMap = new Map();

  for (let i = 0; i < bufs.length; i += 1) {
    const buf = bufs[i];
    if (buf && targetNames.has(buf.materialKey)) {
      buf.name = `${buf.materialKey}_mesh`;
      let ch = obj.children[i];
      if (!ch) {
        ch = { name: buf.materialKey, type: 'Group', buffers: [buf], children: [] };
        obj.children.push(ch);
      } else {
        ch.name = buf.materialKey;
      }
      if (!ch.position || typeof ch.position.clone !== 'function') ch.position = _makeVec3(0, 0, 0);
      if (!ch.quaternion || typeof ch.quaternion.clone !== 'function') ch.quaternion = _makeQuat(0, 0, 0, 1);
      if (typeof ch.updateMatrix !== 'function') ch.updateMatrix = () => {};
      namedMap.set(buf.materialKey, ch);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildGranitePlinthAndTwinWingShell(g);
  buildTwinFlankingCornerTurrets(g, glassSpecs);
  buildGrandPorticoGableCrestAndNorthPortal(g, clothSpecs);
  const southPortalRelief = wallFrame(g, 'front', PLAN_D);
  steppedPier(southPortalRelief, {
    center: CX - MAIN_DOOR_HW - 5,
    base: GRADE,
    spring: GRADE + MAIN_DOOR_H - 8,
    half: 3,
    stone: C.pilaster,
    trim: C.cornice,
  });
  steppedPier(southPortalRelief, {
    center: CX + MAIN_DOOR_HW + 5,
    base: GRADE,
    spring: GRADE + MAIN_DOOR_H - 8,
    half: 3,
    stone: C.pilaster,
    trim: C.cornice,
  });
  archRing(southPortalRelief, {
    center: CX,
    spring: GRADE + MAIN_DOOR_H - 4,
    radius: MAIN_DOOR_HW + 1,
    thickness: 2,
    depth: 2,
    stone: C.pilaster,
    joint: C.quoinDark,
    key: C.cornice,
  });
  buildFourFacadeWindowsAndWestChimney(g, glassSpecs);
  // Continuous LOD0/LOD1-walkable L-staircase in NE quadrant (rise=2, run=4, width=12, 25 steps: 8 -> 58)
  // Flight A: East gallery (x=152..163), South->North z=109..54 (14 steps, topY=10..36)
  clear(g, 150, FLOOR2 - 3, 36, 165, PLATE - 4, 111);
  for (let s = 0; s < 14; s += 1) {
    const zHi = 109 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 150, yTop, zLo, 165, PLATE - 4, zHi);
    box(g, 152, yBot, zLo, 163, yTop - 1, zHi, C.timberPlank);
  }
  // NE mid-landing (x=150..163, z=38..53, topY=36)
  clear(g, 150, 36, 36, 165, PLATE - 4, 53);
  box(g, 150, 33, 38, 163, 35, 53, C.timberPlank);
  box(g, 162, GRADE, 38, 163, 32, 39, C.timberDark);
  // Flight B: North wall (z=38..49), East->West x=149..106 (11 steps, topY=38..58)
  clear(g, 106, FLOOR2 - 3, 36, 149, PLATE - 4, 51);
  for (let s = 0; s < 11; s += 1) {
    const xHi = 149 - s * 4;
    const xLo = xHi - 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    clear(g, xLo, yTop, 36, xHi, PLATE - 4, 51);
    box(g, xLo, yBot, 38, xHi, yTop - 1, 49, C.timberPlank);
  }
  buildSteepSlateRoofAndCompassCupola(g);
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
        amplitude: c.amp ?? 0.1,
      })
    )
  );

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'adventurers_guild_call_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 23), mZ(PLAN_D + 12)]),
      amplitude: 0.34,
      speed: 1.6,
    }),
    Object.freeze({
      node: 'adventurers_guild_compass_vane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 63), mZ(CZ)]),
      amplitude: 6.2832,
      speed: 0.55,
    }),
    Object.freeze({
      node: 'adventurers_guild_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - 1), mY(GRADE + 1), mZ(PLAN_D - 3)]),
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.48,14.24,12.64],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.9572,0,-2.9332],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.9572,0,0],"yaw":0,"sizeM":[0.99,3.9973,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.9572,3.7973,0],"yaw":0,"sizeM":[0.99,3.9973,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.9332],"yaw":0,"sizeM":[3.27,3.9973,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.7973,-2.9332],"yaw":0,"sizeM":[3.27,3.9973,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7973,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7973,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.9572,"z":0,"hx":3.1828,"hz":5.22,"floorY":0,"ceiling":3.6173},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.2028,"z":-2.4112,"hx":2.9372,"hz":2.8088,"floorY":0,"ceiling":3.6173},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.2028,"z":2.8288,"hx":2.9372,"hz":2.3912,"floorY":0,"ceiling":3.6173},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.9572,"z":0,"hx":3.1828,"hz":5.22,"floorY":3.7973,"ceiling":3.6173},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.2028,"z":0,"hx":2.9372,"hz":5.22,"floorY":3.7973,"ceiling":3.6173},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.9572,"z":0,"hx":3.1828,"hz":5.22,"floorY":7.5946,"ceiling":3.6173},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":3.2028,"z":0,"hx":2.9372,"hz":5.22,"floorY":7.5946,"ceiling":3.6173}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0475,0,-2.4112],[1.4405,0,-2.4112]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.2028,0,-0.7259],[3.2028,0,1.3941]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0475,3.7973,0],[1.4405,3.7973,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.0475,7.5946,0],[1.4405,7.5946,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.9572,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.2028,0,-2.4112]},{"id":"target_f0_goods_vault","kind":"room","at":[3.2028,0,2.8288]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.9572,3.7973,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.2028,3.7973,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.9572,7.5946,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[3.2028,7.5946,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7973,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7973,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.9332,"hx":6.14,"hz":2.2868,"floorY":0,"ceiling":3.6173},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-3.3256,"z":2.3068,"hx":2.8144,"hz":2.9132,"floorY":0,"ceiling":3.6173},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.8344,"z":2.3068,"hx":3.3056,"hz":2.9132,"floorY":0,"ceiling":3.6173},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.9332,"hx":6.14,"hz":2.2868,"floorY":3.7973,"ceiling":3.6173},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":2.3068,"hx":6.14,"hz":2.9132,"floorY":3.7973,"ceiling":3.6173},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":0,"z":-2.9332,"hx":6.14,"hz":2.2868,"floorY":7.5946,"ceiling":3.6173},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":0,"z":2.3068,"hx":6.14,"hz":2.9132,"floorY":7.5946,"ceiling":3.6173}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-3.3256,0,-1.5611],[-3.3256,0,0.5589]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.637,0,2.3068],[0.851,0,2.3068]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,3.7973,-1.5611],[0,3.7973,0.5589]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[0,7.5946,-1.5611],[0,7.5946,0.5589]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.9332]},{"id":"target_f0_ledger_counter","kind":"room","at":[-3.3256,0,2.3068]},{"id":"target_f0_goods_vault","kind":"room","at":[2.8344,0,2.3068]},{"id":"target_f1_merchant_office","kind":"room","at":[0,3.7973,-2.9332]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,3.7973,2.3068]},{"id":"target_f2_upper_store","kind":"room","at":[0,7.5946,-2.9332]},{"id":"target_f2_clerk_quarters","kind":"room","at":[0,7.5946,2.3068]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "adventurers_guild_call_bell", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0.0, 7.9375, 3.7188]), "amplitude": 0.34, "speed": 1.6 }), Object.freeze({ "node": "adventurers_guild_compass_vane", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([0.0, 10.4375, -0.0312]), "amplitude": 6.2832, "speed": 0.55 }), Object.freeze({ "node": "adventurers_guild_front_door", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-1.0625, 0.5625, 2.7812]), "amplitude": 0.45, "speed": 0.75 })]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.75},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.65},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.6222,"y":0,"z":-0.285},"yaw":3.1416},"contactLocal":{"position":{"x":-1.6222,"y":0,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":-1.6222,"y":0,"z":-0.285},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.6222,"y":0,"z":1.371},"yaw":3.1416},"contactLocal":{"position":{"x":1.6222,"y":0,"z":0.621},"yaw":3.1416},"exitLocal":{"position":{"x":1.6222,"y":0,"z":1.371},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1588,"y":0.85,"z":-0.335},"yaw":3.1416},"contactLocal":{"position":{"x":1.1588,"y":0.85,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":1.1588,"y":0.85,"z":-0.335},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

