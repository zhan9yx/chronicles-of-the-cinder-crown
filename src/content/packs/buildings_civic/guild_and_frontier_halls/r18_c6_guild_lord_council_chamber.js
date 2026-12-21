/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/r18_c6_guild_lord_council_chamber.js
 * Phase 2 Part B (Wave P2R10 Seat 4) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c6_guild_lord_council_chamber` (领主议事厅 / Lord Council Chamber)
 *
 * Key Remaster Improvements:
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `council_chamber_summon_bell` (cast-bronze summoning bell inside domed belfry cupola),
 *   `council_chamber_crest_vane` (gilded Morningstar crest weathervane atop dome spire),
 *   and `council_chamber_front_door` (iron-bound oak council door hinged open inside left jamb)
 * - Four atomicSpec v1 ports (`control` x2, `door` x1, `text` x1) paired with furnishingMeta.interactionSockets
 * - Truly hollowed unobstructed grand south portal (clearWidth = 2.24m, clearHeight = 2.88m)
 *   and rear chancellor arch (clearWidth = 1.60m, clearHeight = 2.56m), zero glass/collider blockage
 * - Monumental four-facade civic stone relief: stepped limestone/marble podium, four two-story fluted
 *   portico columns, classical triangular pediment with gilded Morningstar crest, projecting north apse,
 *   domed bell cupola, and tall arched mullion windows (`glassPanes`)
 * - Pure empty enterable 2-story council chamber shell (zero baked council tables, thrones, or chairs)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), zero legacy waterFeatures
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_lord_council_chamber';

const VS = 0.08;
const DIM_X = 176;
const DIM_Y = 178;
const DIM_Z = 180;
const CX = 88;
const CZ = 84;

const GRADE = 8;
const FLOOR2 = 54;
const PLATE = 100;

const PLAN_A = 18;
const PLAN_B = 158;
const PLAN_C = 22;
const PLAN_D = 128;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 14; // 28 * 0.08 = 2.24m clear width (>= 1.6m)
const MAIN_DOOR_H = 36;  // 36 * 0.08 = 2.88m clear height (>= 2.5m)
const REAR_DOOR_HW = 10; // 20 * 0.08 = 1.60m clear width
const REAR_DOOR_H = 32;  // 32 * 0.08 = 2.56m clear height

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
    id: 'council_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'council_rear_chancellor_portal',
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
      id: 'council_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'council_rear_chancellor_portal',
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
      id: 'lord_council_ground_hall',
      name: '一层领主议事大厅空壳',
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
      id: 'lord_council_diplomatic_gallery',
      name: '二层使节环廊挑空层空壳',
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
  name: '领主议事厅',
  nameEn: 'Lord Council Chamber',
  lore: '晨星王国领地核心的庄严双层灰岩石柱议事厅空壳，阶梯大理石高台基稳固接地，南向四柱门廊托起鎏金晨星徽记山花，屋顶蓝灰石板穹顶钟亭内悬有可动领主铜制召集钟与顶饰盾徽风标。',
  shortName: 'lord_council_chamber',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'stronghold',
  packId: 'pack_c6_guild_and_frontier_halls',
  polityId: 'kingdom_morningstar',
  massingTopology: 'T_junction',
  signatureFeature: 'council_portico',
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
  tags: Object.freeze(['buildings_civic', 'lord_council', 'domain_governance', 'complex', 'r18_remaster']),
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
  category: 'civic_lord_council',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('council_bell_pull_socket', 'ring_summon_bell', [0, 0.64, 4.9], [0, 0.64, 4.1], [0, 0.64, 5.2], Math.PI),
    makeSocket('council_crest_vane_socket', 'inspect_crest_vane', [0, 0, 6.9], [0, 0.64, 5.9], [0, 0, 7.2], Math.PI),
    makeSocket('council_main_portal_socket', 'open_council_door', [0, 0, 6.8], [0, 0.64, 4.8], [0, 0, 7.1], Math.PI),
    makeSocket('council_charter_plaque_socket', 'read_text', [1.85, 0.64, 5.0], [1.85, 0.64, 4.2], [1.85, 0.64, 5.3], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'council_summon_bell_pull',
      kind: 'control',
      node: 'council_chamber_summon_bell',
      socket: 'council_bell_pull_socket',
      at: Object.freeze([0, r4((PLATE + 42) * VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'council_crest_vane_control',
      kind: 'control',
      node: 'council_chamber_crest_vane',
      socket: 'council_crest_vane_socket',
      at: Object.freeze([0, r4((PLATE + 68) * VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'council_main_portal_door',
      kind: 'door',
      node: 'council_chamber_front_door',
      socket: 'council_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D - 11 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'council_main_portal_door_control',
      kind: 'control',
      node: 'council_chamber_front_door',
      socket: 'council_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D - 11 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'council_charter_plaque',
      kind: 'text',
      socket: 'council_charter_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 9 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D + 2 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const C = Object.freeze({
  plinthA: 0x464a52,
  plinthB: 0x595e66,
  plinthTrim: 0x91969e,
  moss: 0x52634d,
  wallMain: 0xe6dfd1,
  wallSec: 0xcbc2b0,
  pilaster: 0xf0e9dc,
  cornice: 0xf7f2e6,
  quoinDark: 0x91969e,
  quoinLight: 0xd9d1c3,
  floorA: 0xc7b396,
  floorB: 0x9c8567,
  timberDark: 0x5c402b,
  timberMid: 0x735138,
  roofMain: 0x475261,
  roofAlt: 0x586678,
  roofDark: 0x333c47,
  bronzeMid: 0xa68953,
  gilt: 0xe3b44c,
  ironDark: 0x2e323b,
  crimson: 0x8c2d35,
  cream: 0xf0e7d5,
  lanternGlow: 0xffc957,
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

function buildSteppedPodiumAndShell(g) {
  // Stepped marble/granite podium flush at Y = 0
  box(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 2, PLAN_D + 4, C.plinthA);
  box(g, PLAN_A - 4, 3, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 2, C.plinthB);
  box(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_D + 3, C.plinthTrim);

  // Moss accents at base rear corners
  box(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_A + 4, 1, PLAN_C - 6, C.moss);
  box(g, PLAN_B - 4, 0, PLAN_C - 6, PLAN_B + 6, 1, PLAN_C - 6, C.moss);

  // Story 1 exterior limestone walls (thickness 5 voxels)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, C.wallMain);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, C.wallMain);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, C.wallMain);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, C.wallMain);

  // Story 2 exterior dressed limestone walls
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, C.wallSec);
  box(g, PLAN_A, FLOOR2, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, C.wallSec);
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, C.wallSec);
  box(g, PLAN_B - 4, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_D, C.wallSec);

  // Molded horizontal stringcourse at FLOOR2 & classical entablature cornice at PLATE
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_C + 1, C.cornice);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_D - 1, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_A + 1, FLOOR2, PLAN_D + 3, C.cornice);
  box(g, PLAN_B - 1, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice);

  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_C + 2, C.cornice);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_D - 2, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_A + 2, PLATE + 1, PLAN_D + 4, C.cornice);
  box(g, PLAN_B - 2, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice);
  // Gilt frieze accent line below cornice
  box(g, PLAN_A - 2, PLATE - 4, PLAN_C - 2, PLAN_B + 2, PLATE - 4, PLAN_C - 1, C.bronzeMid);
  box(g, PLAN_A - 2, PLATE - 4, PLAN_D + 1, PLAN_B + 2, PLATE - 4, PLAN_D + 2, C.bronzeMid);
  box(g, PLAN_A - 2, PLATE - 4, PLAN_C - 2, PLAN_A - 1, PLATE - 4, PLAN_D + 2, C.bronzeMid);
  box(g, PLAN_B + 1, PLATE - 4, PLAN_C - 2, PLAN_B + 2, PLATE - 4, PLAN_D + 2, C.bronzeMid);

  // Corner rusticated pilasters & quoins
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    const x0 = dx < 0 ? cx - 4 : cx - 3;
    const x1 = dx < 0 ? cx + 3 : cx + 4;
    const z0 = dz < 0 ? cz - 4 : cz - 3;
    const z1 = dz < 0 ? cz + 3 : cz + 4;
    box(g, x0, GRADE, z0, x1, PLATE, z1, C.pilaster);
    for (let y = GRADE; y < FLOOR2 - 2; y += 8) {
      box(g, x0 - (dx < 0 ? 1 : 0), y, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), y + 3, z1 + (dz > 0 ? 1 : 0), C.quoinDark);
    }
  }

  // Interior pure empty Story 1 marble floor (clean two-tone border, zero furniture)
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, C.floorA);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_C + 14, PLAN_B - 14, GRADE - 1, PLAN_C + 17, C.floorB);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_D - 17, PLAN_B - 14, GRADE - 1, PLAN_D - 14, C.floorB);
  box(g, PLAN_A + 14, GRADE - 1, PLAN_C + 14, PLAN_A + 17, GRADE - 1, PLAN_D - 14, C.floorB);
  box(g, PLAN_B - 17, GRADE - 1, PLAN_C + 14, PLAN_B - 14, GRADE - 1, PLAN_D - 14, C.floorB);

  // Story 2 recessed diplomatic perimeter gallery overlooking central double-height council atrium
  box(g, PLAN_A + 5, FLOOR2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR2 - 1, PLAN_D - 5, C.floorB);
  clear(g, CX - 34, FLOOR2 - 3, CZ - 20, CX + 34, FLOOR2, CZ + 20);
  // Carved limestone gallery balustrade around atrium void
  box(g, CX - 35, FLOOR2, CZ - 21, CX + 35, FLOOR2 + 1, CZ - 20, C.cornice);
  box(g, CX - 35, FLOOR2, CZ + 20, CX + 35, FLOOR2 + 1, CZ + 21, C.cornice);
  box(g, CX - 35, FLOOR2, CZ - 21, CX - 34, FLOOR2 + 1, CZ + 21, C.cornice);
  box(g, CX + 34, FLOOR2, CZ - 21, CX + 35, FLOOR2 + 1, CZ + 21, C.cornice);
  box(g, CX - 35, FLOOR2 + 7, CZ - 21, CX + 35, FLOOR2 + 8, CZ - 20, C.cornice);
  box(g, CX - 35, FLOOR2 + 7, CZ + 20, CX + 35, FLOOR2 + 8, CZ + 21, C.cornice);
  box(g, CX - 35, FLOOR2 + 7, CZ - 21, CX - 34, FLOOR2 + 8, CZ + 21, C.cornice);
  box(g, CX + 34, FLOOR2 + 7, CZ - 21, CX + 35, FLOOR2 + 8, CZ + 21, C.cornice);
  for (let bx = CX - 32; bx <= CX + 32; bx += 8) {
    box(g, bx, FLOOR2 + 2, CZ - 21, bx + 1, FLOOR2 + 6, CZ - 20, C.pilaster);
    box(g, bx, FLOOR2 + 2, CZ + 20, bx + 1, FLOOR2 + 6, CZ + 21, C.pilaster);
  }
  for (let bz = CZ - 16; bz <= CZ + 16; bz += 8) {
    box(g, CX - 35, FLOOR2 + 2, bz, CX - 34, FLOOR2 + 6, bz + 1, C.pilaster);
    box(g, CX + 34, FLOOR2 + 2, bz, CX + 35, FLOOR2 + 6, bz + 1, C.pilaster);
  }

  // Coffered timber ceiling beams at PLATE - 2
  for (let x = PLAN_A + 18; x <= PLAN_B - 18; x += 20) {
    box(g, x - 1, PLATE - 3, PLAN_C + 5, x + 1, PLATE - 1, PLAN_D - 5, C.timberDark);
  }
}

function buildGrandColonnadePorticoAndNorthApse(g, glassSpecs, clothSpecs) {
  // === GRAND SOUTH COLONNADE PORTICO (z = PLAN_D .. PLAN_D + 26) ===
  const pX0 = CX - 50;
  const pX1 = CX + 50;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 26;

  // Portico raised marble podium & ceremonial grand stairs flush at Y = 0
  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, C.plinthB);
  box(g, pX0 - 3, GRADE - 1, pZ0, pX1 + 3, GRADE - 1, pZ1 + 3, C.plinthTrim);
  // 4-tier grand stairs descending cleanly to Y = 0
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sy0 = Math.max(0, sy1 - 1);
    const sz1 = pZ1 + 4 + st * 3;
    box(g, CX - 36 - st * 2, 0, pZ1 + 2, CX + 36 + st * 2, sy1, sz1, st % 2 === 0 ? C.cornice : C.plinthTrim);
    if (sy0 === 0) break;
  }
  // Flanking stair cheek walls with bronze braziers (empty architectural stone pedestals)
  for (const sx of [-1, 1]) {
    const cx = CX + sx * 42;
    box(g, cx - 3, 0, pZ1 + 2, cx + 3, GRADE + 6, pZ1 + 14, C.pilaster);
    box(g, cx - 4, GRADE + 6, pZ1 + 1, cx + 4, GRADE + 8, pZ1 + 15, C.cornice);
    box(g, cx - 2, GRADE + 9, pZ1 + 10, cx + 2, GRADE + 12, pZ1 + 13, C.bronzeMid);
  }

  // Four towering two-story fluted portico columns (`y = GRADE .. PLATE - 4`)
  for (const colX of [CX - 42, CX - 18, CX + 18, CX + 42]) {
    // Stepped column plinth
    box(g, colX - 5, GRADE, pZ1 - 6, colX + 5, GRADE + 3, pZ1 + 2, C.cornice);
    // Fluted column shaft (octagonal-like cross-section)
    box(g, colX - 3, GRADE + 4, pZ1 - 5, colX + 3, PLATE - 8, pZ1 + 1, C.pilaster);
    box(g, colX - 4, GRADE + 4, pZ1 - 4, colX + 4, PLATE - 8, pZ1, C.wallMain);
    // Classical capital with gilt abacus accent
    box(g, colX - 5, PLATE - 7, pZ1 - 6, colX + 5, PLATE - 5, pZ1 + 2, C.cornice);
    box(g, colX - 5, PLATE - 4, pZ1 - 6, colX + 5, PLATE - 4, pZ1 + 2, C.gilt);
  }

  // Portico entablature & coffered portico ceiling (`y = PLATE - 3 .. PLATE + 2`)
  box(g, pX0 - 3, PLATE - 3, pZ0, pX1 + 3, PLATE + 2, pZ1 + 3, C.cornice);
  box(g, pX0 - 2, PLATE - 2, pZ1 + 3, pX1 + 2, PLATE - 1, pZ1 + 4, C.gilt);

  // Classical Triangular Pediment with Gilded Morningstar Crest (`鎏金徽记山花`)
  const pedH = 24;
  for (let s = 0; s <= pedH; s += 1) {
    const y = PLATE + 3 + s;
    const hw = Math.round((pX1 - CX + 3) * (1 - s / pedH));
    if (hw < 2) break;
    // Recessed tympanum face
    box(g, CX - hw, y, pZ1 - 2, CX + hw, y, pZ1 + 1, C.wallSec);
    // Projecting raking cornice slopes
    box(g, CX - hw - 3, y, pZ0, CX - hw + 1, y, pZ1 + 4, C.cornice);
    box(g, CX + hw - 1, y, pZ0, CX + hw + 3, y, pZ1 + 4, C.cornice);
    // Blue-slate portico gable roof behind pediment
    box(g, CX - hw, y, pZ0, CX - hw + 2, y, pZ1 - 2, C.roofMain);
    box(g, CX + hw - 2, y, pZ0, CX + hw, y, pZ1 - 2, C.roofMain);
  }
  // Sculpted Gilded Morningstar Emblem in center of tympanum
  const emY = PLATE + 11;
  box(g, CX - 6, emY - 3, pZ1 + 1, CX + 6, emY + 3, pZ1 + 3, C.gilt);
  box(g, CX - 3, emY - 6, pZ1 + 1, CX + 3, emY + 6, pZ1 + 3, C.gilt);
  box(g, CX - 2, emY - 2, pZ1 + 2, CX + 2, emY + 2, pZ1 + 4, C.crimson);
  // Pediment apex & corner acroteria gilt finials
  box(g, CX - 2, PLATE + pedH + 3, pZ1, CX + 2, PLATE + pedH + 8, pZ1 + 3, C.gilt);
  box(g, pX0 - 3, PLATE + 3, pZ1 + 1, pX0 + 1, PLATE + 7, pZ1 + 4, C.gilt);
  box(g, pX1 - 1, PLATE + 3, pZ1 + 1, pX1 + 3, PLATE + 7, pZ1 + 4, C.gilt);

  // Grand arched portal trim on south wall (`z = PLAN_D`)
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 3; dx <= MAIN_DOOR_HW + 3; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.2) {
        const col = Math.abs(dx) <= 2 && dy >= MAIN_DOOR_HW - 1 ? C.gilt : C.cornice;
        box(g, CX + dx, archCy + dy, PLAN_D, CX + dx, archCy + dy, PLAN_D + 2, col);
      }
    }
  }
  box(g, CX - MAIN_DOOR_HW - 4, GRADE, PLAN_D, CX - MAIN_DOOR_HW - 1, archCy, PLAN_D + 2, C.pilaster);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, PLAN_D, CX + MAIN_DOOR_HW + 4, archCy, PLAN_D + 2, C.pilaster);

  // Bronze Charter of Governance Plaque right of front portal (`council_charter_plaque`)
  const plaqueMat = paint('endgrain', C.gilt);
  box(g, CX + MAIN_DOOR_HW + 6, GRADE + 13, PLAN_D + 1, CX + MAIN_DOOR_HW + 12, GRADE + 22, PLAN_D + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 12, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 12, PLAN_D + 2, C.bronzeMid);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 23, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 23, PLAN_D + 2, C.bronzeMid);

  // Truly hollowed unobstructed main council portal (clearWidth = 2.24m, clearHeight = 2.88m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, archCy, PLAN_D + 5);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, PLAN_D + 5);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 3, PLAN_D + 5);

  // Two royal crimson & gold ceremonial banners hanging between outer portico columns (`clothParts`, pin: 'top')
  for (const side of [-1, 1]) {
    clothSpecs.push({
      vx: CX + side * 30,
      vy: PLATE - 8,
      vz: pZ1 + 1,
      wM: r4(10 * VS),
      hM: r4(34 * VS),
      rot: [0, 0, 0],
      tint: side < 0 ? C.crimson : C.cream,
      pin: 'top',
      amp: 0.1,
    });
  }

  // === PROJECTING NORTH (REAR, -Z) HIGH-RELIEF CHANCELLOR APSE ===
  const aX0 = CX - 26;
  const aX1 = CX + 26;
  const aZ0 = PLAN_C - 10;
  const aZ1 = PLAN_C;

  box(g, aX0 - 2, 0, aZ0 - 2, aX1 + 2, GRADE - 1, aZ1, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 3, 0, aZ0 - 8, CX + REAR_DOOR_HW + 3, 2, aZ0 - 2, C.plinthTrim);
  box(g, CX - REAR_DOOR_HW - 2, 3, aZ0 - 5, CX + REAR_DOOR_HW + 2, GRADE - 1, aZ0 - 1, C.cornice);

  box(g, aX0, GRADE, aZ0, aX1, PLATE, aZ1, C.wallMain);
  // Clear interior of apse & rear chancellor portal (clearWidth = 1.60m, clearHeight = 2.56m)
  clear(g, aX0 + 5, GRADE, aZ0 + 4, aX1 - 5, PLATE - 3, aZ1 + 6);
  clear(g, CX - REAR_DOOR_HW, GRADE, aZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, aZ1 + 6);

  // Flanking giant pilasters & pediment over north apse
  box(g, aX0 - 2, GRADE, aZ0 - 2, aX0 + 3, PLATE + 2, aZ1, C.pilaster);
  box(g, aX1 - 3, GRADE, aZ0 - 2, aX1 + 2, PLATE + 2, aZ1, C.pilaster);
  box(g, aX0 - 3, FLOOR2 - 2, aZ0 - 3, aX1 + 3, FLOOR2, aZ1, C.cornice);
  box(g, aX0 - 3, PLATE - 2, aZ0 - 3, aX1 + 3, PLATE + 1, aZ1, C.cornice);
  for (let s = 0; s <= 12; s += 1) {
    const hw = Math.round(28 * (1 - s / 12));
    if (hw < 2) break;
    box(g, CX - hw, PLATE + 2 + s, aZ0 - 1, CX + hw, PLATE + 2 + s, aZ1, s % 2 === 0 ? C.roofMain : C.roofAlt);
  }
  // Apse Story 2 tall central lancet window
  clear(g, CX - 7, FLOOR2 + 8, aZ0 - 2, CX + 7, FLOOR2 + 34, aZ0 + 6);
  box(g, CX, FLOOR2 + 8, aZ0, CX, FLOOR2 + 34, aZ0, C.cornice);
  glassSpecs.push({
    vx: CX,
    vy: FLOOR2 + 21,
    vz: aZ0 + 2,
    wVox: 14,
    hVox: 26,
    rotY: Math.PI,
    tint: 0x96c6d9,
  });

  // Rear ceremonial pennant (`clothParts`, pin: 'top')
  clothSpecs.push({
    vx: CX,
    vy: PLATE - 4,
    vz: aZ0 - 3,
    wM: r4(10 * VS),
    hM: r4(22 * VS),
    rot: [0, Math.PI, 0],
    tint: C.crimson,
    pin: 'top',
    amp: 0.1,
  });
}

function buildFourFacadeWindowsAndPilasters(g, glassSpecs) {
  const addLancetZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.pilaster);
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.6), wz, wx + wHalf, wy + Math.floor(hTotal * 0.6), wz, C.pilaster);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0x96c6d9,
    });
  };

  const addLancetX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.cornice);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 3, wz + wHalf + 2, C.cornice);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.pilaster);
    box(g, wx, wy + Math.floor(hTotal * 0.6), wz - wHalf, wx, wy + Math.floor(hTotal * 0.6), wz + wHalf, C.pilaster);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0x96c6d9,
    });
  };

  // South (+Z) flanking lancets & giant pilasters
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    addLancetZ(wx, GRADE + 10, PLAN_D, 5, 22, 1);
    addLancetZ(wx, FLOOR2 + 10, PLAN_D, 5, 24, 1);
  }
  // Story 2 central lancet above main portal
  addLancetZ(CX, FLOOR2 + 10, PLAN_D, 8, 22, 1);

  // North (-Z) flanking bays beside the projecting apse
  for (const wx of [PLAN_A + 20, PLAN_B - 20]) {
    addLancetZ(wx, GRADE + 10, PLAN_C, 5, 22, -1);
    addLancetZ(wx, FLOOR2 + 10, PLAN_C, 5, 24, -1);
  }

  // West (-X) & East (+X) 3-bay temple colonnade pilasters & tall council lancets
  const sideZ = [PLAN_C + 20, CZ - 6, PLAN_D - 22];
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    for (const pz of [PLAN_C + 36, PLAN_D - 38]) {
      box(g, wx + (side < 0 ? -3 : 0), GRADE, pz - 3, wx + (side < 0 ? 0 : 3), PLATE, pz + 3, C.pilaster);
    }
    for (const wz of sideZ) {
      addLancetX(wx, GRADE + 10, wz, 5, 22, side);
      addLancetX(wx, FLOOR2 + 10, wz, 5, 24, side);
    }
  }

  // Dignified West ceremonial stone hearth chimney stack grounded flush at Y = 0
  box(g, PLAN_A - 8, 0, PLAN_C + 32, PLAN_A, PLATE + 34, PLAN_C + 42, C.quoinDark);
  box(g, PLAN_A - 9, PLATE + 33, PLAN_C + 31, PLAN_A + 1, PLATE + 36, PLAN_C + 43, C.cornice);
  box(g, PLAN_A - 6, PLATE + 37, PLAN_C + 34, PLAN_A - 2, PLATE + 40, PLAN_C + 40, C.ironDark);
}

function buildHippedRoofAndDomedBellCupola(g, glassSpecs) {
  // Steep hipped blue-slate roof (`y = PLATE + 2 .. PLATE + 34`)
  const roofSteps = 32;
  for (let s = 0; s < roofSteps; s += 1) {
    const y = PLATE + 2 + s;
    const inset = Math.floor(s * 1.12);
    const x0 = PLAN_A - 3 + inset;
    const x1 = PLAN_B + 3 - inset;
    const z0 = PLAN_C - 3 + inset;
    const z1 = PLAN_D + 3 - inset;
    if (x1 - x0 < 16 || z1 - z0 < 16) break;
    const col = s % 5 === 0 ? C.roofDark : (s % 5 === 2 ? C.roofAlt : C.roofMain);
    box(g, x0, y, z0, x1, y, z0 + 2, col);
    box(g, x0, y, z1 - 2, x1, y, z1, col);
    box(g, x0, y, z0, x0 + 2, y, z1, col);
    box(g, x1 - 2, y, z0, x1, y, z1, col);
    // Burnished-bronze hip ribs at the 4 corners
    box(g, x0 - 1, y, z0 - 1, x0 + 1, y, z0 + 1, C.bronzeMid);
    box(g, x1 - 1, y, z0 - 1, x1 + 1, y, z0 + 1, C.bronzeMid);
    box(g, x0 - 1, y, z1 - 1, x0 + 1, y, z1 + 1, C.bronzeMid);
    box(g, x1 - 1, y, z1 - 1, x1 + 1, y, z1 + 1, C.bronzeMid);
  }

  // Flat roof crown platform (`y = PLATE + 34`)
  const deckY = PLATE + 34;
  box(g, CX - 34, deckY, CZ - 16, CX + 34, deckY + 1, CZ + 16, C.roofDark);
  box(g, CX - 35, deckY + 1, CZ - 17, CX + 35, deckY + 2, CZ - 16, C.bronzeMid);
  box(g, CX - 35, deckY + 1, CZ + 16, CX + 35, deckY + 2, CZ + 17, C.bronzeMid);

  // Central Domed Bell Cupola (`穹顶钟楼`, `y = deckY + 2 .. deckY + 30`)
  const bR = 14;
  // Square stone base drum for bell tower
  box(g, CX - bR, deckY + 2, CZ - bR, CX + bR, deckY + 5, CZ + bR, C.cornice);
  // 8 open belfry arcade piers so the kinetic bronze bell is clearly visible from all 4 directions
  const pierCoords = [
    [CX - bR, CZ - bR],
    [CX + bR, CZ - bR],
    [CX - bR, CZ + bR],
    [CX + bR, CZ + bR],
    [CX - bR, CZ],
    [CX + bR, CZ],
    [CX, CZ - bR],
    [CX, CZ + bR],
  ];
  for (const [px, pz] of pierCoords) {
    box(g, px - 2, deckY + 6, pz - 2, px + 2, deckY + 18, pz + 2, C.pilaster);
  }
  // Belfry cornice ring & bronze bell cross-beam
  box(g, CX - bR - 2, deckY + 18, CZ - bR - 2, CX + bR + 2, deckY + 20, CZ + bR + 2, C.cornice);
  clear(g, CX - bR + 3, deckY + 6, CZ - bR + 3, CX + bR - 3, deckY + 18, CZ + bR - 3);
  box(g, CX - bR + 2, deckY + 17, CZ - 1, CX + bR - 2, deckY + 18, CZ + 1, C.timberDark);

  // Stepped Blue-Slate & Gilt-Ribbed Cupola Dome (`y = deckY + 21 .. deckY + 30`)
  for (let s = 0; s < 10; s += 1) {
    const y = deckY + 21 + s;
    const rad = Math.max(2, Math.round(bR * Math.cos((s / 10) * Math.PI * 0.48)));
    const col = s % 3 === 0 ? C.roofAlt : C.roofMain;
    box(g, CX - rad, y, CZ - rad, CX + rad, y, CZ + rad, col);
    // 4 cardinal gilt dome ribs
    box(g, CX - 1, y, CZ - rad - 1, CX + 1, y, CZ + rad + 1, C.gilt);
    box(g, CX - rad - 1, y, CZ - 1, CX + rad + 1, y, CZ + 1, C.gilt);
  }
  // Gilded dome crown pedestal
  box(g, CX - 2, deckY + 30, CZ - 2, CX + 2, deckY + 31, CZ + 2, C.gilt);

  // Subtle translucent clerestory skylight band on east/west cupola base drum
  for (const sx of [-1, 1]) {
    glassSpecs.push({
      vx: CX + sx * 24,
      vy: deckY + 4,
      vz: CZ,
      wVox: 12,
      hVox: 4,
      rotY: Math.PI * 0.5,
      tint: 0xd9eef7,
    });
  }
}

function buildKineticMechanisms(g) {
  // 1. `council_chamber_front_door`: Monumental iron-bound oak & gilt-studded council door leaf
  //    hinged open flat against the interior left portal reveal (`x = CX - MAIN_DOOR_HW - 2 .. -1`,
  //    `z = PLAN_D - 20 .. PLAN_D - 3`) leaving the 2.24m portal 100% clear.
  const doorMat = 'council_chamber_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 2;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - 20;
  const dZ1 = PLAN_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 34, dZ1, C.timberDark, doorMat);
  for (const by of [GRADE + 6, GRADE + 17, GRADE + 28]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 2, dZ1, C.ironDark, doorMat);
  }
  box(g, dX1 + 1, GRADE + 15, dZ0 + 3, dX1 + 1, GRADE + 19, dZ0 + 5, C.gilt, doorMat);

  // 2. `council_chamber_summon_bell`: Cast-bronze Lord's Summoning Bell suspended inside the
  //    open domed bell cupola (`y = PLATE + 40 .. PLATE + 50, x = CX, z = CZ`).
  const bellMat = 'council_chamber_summon_bell';
  const bTop = PLATE + 50;
  // Suspension yoke
  box(g, CX - 2, bTop - 1, CZ - 2, CX + 2, bTop, CZ + 2, C.ironDark, bellMat);
  // Bell crown & waist
  box(g, CX - 3, bTop - 4, CZ - 3, CX + 3, bTop - 2, CZ + 3, C.bronzeMid, bellMat);
  box(g, CX - 4, bTop - 7, CZ - 4, CX + 4, bTop - 5, CZ + 4, C.gilt, bellMat);
  // Flared bell mouth
  box(g, CX - 5, bTop - 9, CZ - 5, CX + 5, bTop - 8, CZ + 5, C.bronzeMid, bellMat);
  // Clapper hanging below
  box(g, CX - 1, bTop - 11, CZ - 1, CX + 1, bTop - 9, CZ + 1, C.ironDark, bellMat);

  // 3. `council_chamber_crest_vane`: Gilded Morningstar shield-crest weathervane rotating atop
  //    the domed cupola spire (`y = PLATE + 66 .. PLATE + 76, x = CX, z = CZ`).
  const vaneMat = 'council_chamber_crest_vane';
  const vY = PLATE + 66;
  box(g, CX, vY, CZ, CX, vY + 10, CZ, C.gilt, vaneMat);
  // Morningstar heraldic shield banner vane
  box(g, CX - 7, vY + 4, CZ, CX + 7, vY + 5, CZ, C.gilt, vaneMat);
  box(g, CX - 8, vY + 3, CZ, CX - 4, vY + 7, CZ, C.crimson, vaneMat);
  box(g, CX + 5, vY + 3, CZ, CX + 7, vY + 6, CZ, C.gilt, vaneMat);
  box(g, CX - 1, vY + 9, CZ - 1, CX + 1, vY + 11, CZ + 1, C.gilt, vaneMat);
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
  const bufs = Array.isArray(obj.buffers) ? obj.buffers : [];
  const staticBuffers = [];
  const extractedPositions = new Set();
  const movableChildren = [];
  const namedMap = new Map();

  for (const buf of bufs) {
    if (buf && targetNames.has(buf.materialKey)) {
      const partName = buf.materialKey;
      extractedPositions.add(buf.positions);
      buf.name = `${partName}_mesh`;
      const groupNode = {
        name: partName,
        type: 'Group',
        position: _makeVec3(0, 0, 0),
        quaternion: _makeQuat(0, 0, 0, 1),
        updateMatrix() {},
        buffers: [buf],
        children: [],
        getObjectByName(query) {
          return query === partName ? this : undefined;
        },
      };
      movableChildren.push(groupNode);
      namedMap.set(partName, groupNode);
    } else {
      staticBuffers.push(buf);
    }
  }
  obj.buffers = staticBuffers;
  const baseChildren = Array.isArray(obj.children)
    ? obj.children.filter((c) => !extractedPositions.has(c?.geometry?.attributes?.position?.array))
    : [];
  obj.children = [...baseChildren, ...movableChildren];

  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    if (obj.name === name) return obj;
    if (namedMap.has(name)) return namedMap.get(name);
    if (Array.isArray(obj.children)) {
      for (const c of obj.children) {
        if (c?.name === name) return c;
      }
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

  buildSteppedPodiumAndShell(g);
  buildGrandColonnadePorticoAndNorthApse(g, glassSpecs, clothSpecs);
  buildFourFacadeWindowsAndPilasters(g, glassSpecs);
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
  // Continuous LOD0/LOD1-walkable even-aligned limestone U-stair in East gallery (rise=2, run=4)
  // Connects 1F (top y = 8) to 2F diplomatic gallery (top y = 54), clearing balustrade at x <= 123.
  clear(g, 126, FLOOR2 - 3, 34, 151, PLATE - 4, 83);
  // Flight 1: outer East run (x = 140..151), South->North z = 95..48 (12 steps, top y = 10 -> 32)
  for (let s = 0; s < 12; s += 1) {
    const zHi = 95 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 140, yTop, zLo, 151, zLo < 84 ? PLATE - 4 : FLOOR2 - 3, zHi);
    box(g, 140, yBot, zLo, 151, yTop - 2, zHi, C.wallSec);
    box(g, 140, yTop - 1, zLo, 151, yTop - 1, zHi, C.floorA);
  }
  // Mid-landing (x = 126..151, z = 34..47, top y = 34) with grounded stone support piers
  clear(g, 126, 34, 34, 151, PLATE - 4, 47);
  box(g, 126, 30, 34, 151, 32, 47, C.wallSec);
  box(g, 126, 33, 34, 151, 33, 47, C.floorB);
  box(g, 126, GRADE, 34, 127, 30, 35, C.pilaster);
  box(g, 150, GRADE, 34, 151, 30, 35, C.pilaster);
  box(g, 138, GRADE, 46, 139, 30, 47, C.pilaster);
  // Flight 2: inner East run (x = 126..137), North->South z = 48..83 (9 steps, top y = 36 -> 52 -> 2F slab top 54)
  for (let s = 0; s < 9; s += 1) {
    const zLo = 48 + s * 4;
    const zHi = zLo + 3;
    const yTop = 36 + s * 2;
    const yBot = yTop - 4;
    clear(g, 126, yTop, zLo, 137, PLATE - 4, zHi);
    box(g, 126, yBot, zLo, 137, yTop - 2, zHi, C.wallSec);
    box(g, 126, yTop - 1, zLo, 137, yTop - 1, zHi, C.floorA);
  }
  box(g, 126, GRADE, 82, 127, 48, 83, C.pilaster);
  box(g, 138, FLOOR2, 84, 151, FLOOR2 + 1, 85, C.cornice);
  box(g, 138, FLOOR2, 48, 139, FLOOR2 + 1, 83, C.cornice);
  box(g, 138, 34, 82, 139, FLOOR2, 83, C.pilaster);
  buildHippedRoofAndDomedBellCupola(g, glassSpecs);
  buildKineticMechanisms(g);

  // Warm emissive portico braziers, column sconces, facade & bell-cupola lanterns (strictly inside bbox)
  const pZ1 = PLAN_D + 26;
  const deckY = PLATE + 34;
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 42;
    box(g, bx - 2, GRADE + 13, pZ1 + 10, bx + 2, GRADE + 16, pZ1 + 13, 0xffc060, 'emissive_lamp');
  }
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    box(g, bx0, cy + 3, bz0, bx1, cy + 3, bz1, C.ironDark);
    box(g, cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, C.ironDark);
    box(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const colX of [CX - 42, CX - 18, CX + 18, CX + 42]) {
    stampLamp(colX, GRADE + 26, pZ1 + 3, 0, 1);
  }
  for (const [lx, ly, lz, dx, dz] of [
    [CX - MAIN_DOOR_HW - 8, GRADE + 24, PLAN_D + 3, 0, 1],
    [CX + MAIN_DOOR_HW + 8, GRADE + 28, PLAN_D + 3, 0, 1],
    [PLAN_A + 10, FLOOR2 + 22, PLAN_D + 3, 0, 1],
    [PLAN_B - 10, FLOOR2 + 22, PLAN_D + 3, 0, 1],
    [PLAN_B + 4, FLOOR2 + 22, PLAN_C + 36, 1, 0],
    [PLAN_B + 4, FLOOR2 + 22, PLAN_D - 38, 1, 0],
    [PLAN_A - 4, FLOOR2 + 22, PLAN_D - 38, -1, 0],
    [PLAN_A + 32, FLOOR2 + 22, PLAN_C - 3, 0, -1],
    [PLAN_B - 32, FLOOR2 + 22, PLAN_C - 3, 0, -1],
    [CX - 14, deckY + 12, CZ + 18, 0, 1],
    [CX + 14, deckY + 12, CZ + 18, 0, 1],
    [CX - 14, deckY + 12, CZ - 18, 0, -1],
    [CX + 14, deckY + 12, CZ - 18, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  const { offX, offY, offZ } = measureOffsets(g);
  const mX = (vx) => r4((vx + 0.5) * VS + offX);
  const mY = (vy) => r4(vy * VS + offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        rotation: Object.freeze([0, r4(p.rotY || 0), 0]),
        tint: p.tint,
      };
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
      node: 'council_chamber_summon_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 50), mZ(CZ)]),
      amplitude: 0.34,
      speed: 1.6,
    }),
    Object.freeze({
      node: 'council_chamber_crest_vane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 68), mZ(CZ)]),
      amplitude: 6.2832,
      speed: 0.55,
    }),
    Object.freeze({
      node: 'council_chamber_front_door',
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.48,14.24,13.28],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4772,0,-3.1124],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.4772,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.1124],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.4772,"z":0,"hx":2.6628,"hz":5.54,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.6828,"z":-2.5584,"hx":2.4572,"hz":2.9816,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.6828,"z":3.0016,"hx":2.4572,"hz":2.5384,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.4772,"z":0,"hx":2.6628,"hz":5.54,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.6828,"z":0,"hx":2.4572,"hz":5.54,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8795,0,-2.5584],[1.2085,0,-2.5584]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.6828,0,-0.7694],[2.6828,0,1.4786]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8795,4.2,0],[1.2085,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.4772,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.6828,0,-2.5584]},{"id":"target_f0_goods_vault","kind":"room","at":[2.6828,0,3.0016]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.4772,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.6828,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-3.1124,"hx":5.14,"hz":2.4276,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.7856,"z":2.4476,"hx":2.3544,"hz":3.0924,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.3744,"z":2.4476,"hx":2.7656,"hz":3.0924,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-3.1124,"hx":5.14,"hz":2.4276,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":2.4476,"hx":5.14,"hz":3.0924,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.7856,0,-1.6558],[-2.7856,0,0.5922]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.373,0,2.4476],[0.715,0,2.4476]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,4.2,-1.6558],[0,4.2,0.5922]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-3.1124]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.7856,0,2.4476]},{"id":"target_f0_goods_vault","kind":"room","at":[2.3744,0,2.4476]},{"id":"target_f1_merchant_office","kind":"room","at":[0,4.2,-3.1124]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,4.2,2.4476]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "council_chamber_summon_bell", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0.12, 12, -0.2]), "amplitude": 0.34, "speed": 1.6 }), Object.freeze({ "node": "council_chamber_crest_vane", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([0.12, 13.44, -0.2]), "amplitude": 6.2832, "speed": 0.55 }), Object.freeze({ "node": "council_chamber_front_door", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-1.08, 0.72, 3.08]), "amplitude": 0.45, "speed": 0.75 })]);
