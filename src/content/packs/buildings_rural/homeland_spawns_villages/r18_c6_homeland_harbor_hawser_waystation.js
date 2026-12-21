/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/r18_c6_homeland_harbor_hawser_waystation.js
 * Phase 2 Part B (Wave P2R05 Seat 4) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c6_homeland_harbor_hawser_waystation` (海港缆绳驿站 / Old-Quay Hawser Trader Waystation)
 *
 * Key Remaster Improvements:
 * - Zero legacy `waterFeatures`
 * - Three real named kinetic sub-meshes bound in object3D & atomicSpec:
 *   `waystation_hawser_capstan` (vertical quay mooring capstan with turn-bars on front-right pier),
 *   `waystation_harbor_vane` (forged-iron & bronze roof-ridge wind vane and signal arm),
 *   `waystation_front_door` (hinged open bleached-shipwood entrance door leaf flanking the portal)
 * - Truly hollowed unobstructed main entrance portal (clearWidth = 1.875m, clearHeight = 2.5m)
 *   and rear quay portal (clearWidth = 1.5m, clearHeight = 2.25m) with zero glass or collider blockage
 * - Four-facade coastal stone & bleached-shipwood relief: moisture-proof sea-granite plinth,
 *   front veranda with granite mooring bollards, storm-shuttered windows, striped harbor canvas
 *   awnings (`clothParts`), left stone hearth chimney, and right dispatch bay with dormer
 * - Pure empty enterable 2-story waystation shell (zero baked beds, rope coils, barrels, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), LOD0 strictly within 60k-160k
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_harbor_hawser_waystation';

const VS = 0.0625; // 1/16m
const DIM_X = 176;
const DIM_Y = 160;
const DIM_Z = 152;

const A = 26;
const B = 150; // 124 cells = 7.75m main body width
const C = 24;
const D = 114; // 90 cells = 5.625m main body depth (+ front veranda & capstan pier = ~7.6m)
const MID_X = 88;
const MID_Z = 69;

const GRADE = 6; // 0.375m grounded sea-granite plinth flush at Y = 0
const FLOOR2 = 60; // Story 1 height = 54 * 0.0625 = 3.375m
const PLATE = 110; // Story 2 height = 50 * 0.0625 = 3.125m

const r4 = (n) => Number(n.toFixed(4));
const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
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
  footprintMeters: Object.freeze([r4((B - A) * VS), r4((D - C) * VS)]),
  mainPortal: Object.freeze({
    id: 'main_harbor_portal',
    face: 'front',
    clearWidthM: r4(30 * VS),
    clearHeightM: r4(40 * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'rear_quay_portal',
    face: 'rear',
    clearWidthM: r4(24 * VS),
    clearHeightM: r4(36 * VS),
    thresholdY: r4(GRADE * VS),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  shellSpec: SHELL_SPEC,
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      kind: 'harbor_cargo_registry_hall',
      floorY: r4(GRADE * VS),
      ceilingY: r4((FLOOR2 - 2) * VS),
      x: 0,
      z: 0,
      hx: r4(((B - A) * 0.5 - 5) * VS),
      hz: r4(((D - C) * 0.5 - 5) * VS),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 1,
      kind: 'harbor_dispatch_gallery',
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((PLATE - 2) * VS),
      x: 0,
      z: 0,
      hx: r4(((B - A) * 0.5 - 4) * VS),
      hz: r4(((D - C) * 0.5 - 4) * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_rear_left_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4((A + 16 - MID_X) * VS),
      z: r4((C + 20 - MID_Z) * VS),
      widthM: r4(16 * VS),
      runM: r4(42 * VS),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_harbor_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((D - MID_Z) * VS),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(40 * VS),
    }),
    Object.freeze({
      id: 'rear_quay_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((C - MID_Z) * VS),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c6_homeland_spawns_villages',
  name: '海港缆绳驿站',
  nameEn: 'Old-Quay Hawser Trader Waystation',
  lore: '防潮海灰岩台基与漂白船木构筑的双层海港缆绳驿站空壳，临港前廊设石砌系缆桩与可动立式系泊绞盘，屋脊风标楼悬置可动海风风向标号灯臂，海蓝条纹帆布棚与风雨百叶窗抵御海风潮气。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  zoneKey: 'harbor_isles',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'homeland_harbor_waystation',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  footprintW: 8.6,
  footprintD: 7.4,
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(30 * VS),
  doorClearHeightM: r4(40 * VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  groundOffsetY: 0,
  tags: Object.freeze(['homeland', 'harbor', 'waystation', 'quay', 'capstan', 'kinetic', 'r18_remaster']),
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
  category: 'homeland_harbor_waystation',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('main_harbor_portal', 'open_waystation_door', [0, 0, 4.9], [0, 0, 3.8], [0, 0, 5.2], Math.PI),
    makeSocket('quay_capstan_pad', 'turn_hawser_capstan', [2.8, 0, 4.8], [2.4, 0, 4.1], [3.0, 0, 5.1], Math.PI),
    makeSocket('harbor_sign_face', 'read_text', [-2.5, 0, 4.8], [-2.5, 0, 3.9], [-2.5, 0, 5.1], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hawser_capstan_winch',
      kind: 'control',
      node: 'waystation_hawser_capstan',
      socket: 'quay_capstan_pad',
      at: Object.freeze([2.4375, 1.0, 3.875]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'harbor_vane_signal',
      kind: 'control',
      node: 'waystation_harbor_vane',
      socket: 'harbor_sign_face',
      at: Object.freeze([0, 9.25, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'waystation_main_door',
      kind: 'door',
      node: 'waystation_front_door',
      socket: 'main_harbor_portal',
      at: Object.freeze([-0.9375, r4(GRADE * VS), 2.8125]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'waystation_main_door_control',
      kind: 'control',
      node: 'waystation_front_door',
      socket: 'main_harbor_portal',
      at: Object.freeze([-0.9375, r4(GRADE * VS), 2.8125]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'bronze_anchor_plaque',
      kind: 'text',
      socket: 'harbor_sign_face',
      at: Object.freeze([-2.5, 2.0, 3.875]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const M = Object.freeze({
  seaStoneDark: 0x424a52,
  seaStoneMain: 0x5c6670,
  quoinStone: 0x828c96,
  corniceStone: 0xbec5c9,
  wallPlaster: 0xe2dfd5,
  wallShade: 0xc9c4b8,
  shipwoodDark: 0x5c4f42,
  shipwoodMid: 0x857564,
  shipwoodBleached: 0xb0a18e,
  deckPlankA: 0x998873,
  deckPlankB: 0x7a6b59,
  roofSlate: 0x3b4d5e,
  roofSlateSub: 0x2f3e4d,
  roofRidge: 0x6b5c4d,
  shutterNavy: 0x2b4b6b,
  ironDark: 0x252a30,
  bronzeWarm: 0xb8843c,
  bronzeBright: 0xd9a852,
  plaqueFace: paint('endgrain', 0xdfd0b2),
});

function buildPlinthAndVerandaDeck(g, isHighDetail) {
  // Grounded moisture-proof sea-granite plinth flush at y = 0..GRADE
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, M.seaStoneDark);
  g.box(A - 2, 3, C - 2, B + 2, GRADE - 1, D + 2, M.seaStoneMain);
  g.box(A, GRADE, C, B, GRADE, D, M.deckPlankA);

  if (isHighDetail) {
    g.box(A + 10, GRADE, C + 10, B - 10, GRADE, C + 12, M.deckPlankB);
    g.box(A + 10, GRADE, D - 12, B - 10, GRADE, D - 10, M.deckPlankB);
  }

  // Front bleached-shipwood quay veranda apron (z = D+2 .. D+22) grounded at y = 0
  g.box(A - 2, 0, D + 2, B + 2, GRADE - 1, D + 22, M.seaStoneMain);
  g.box(A - 1, GRADE, D + 2, B + 1, GRADE, D + 21, M.shipwoodBleached);

  // Front central entry stairs descending smoothly to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = D + 22 + (GRADE - s) * 2;
    g.box(MID_X - 18, 0, D + 22, MID_X + 18, s + 1, zExt, M.quoinStone);
  }
  // Rear service stairs descending to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = C - 4 - (GRADE - s) * 2;
    g.box(MID_X - 14, 0, zExt, MID_X + 14, s + 1, C - 2, M.quoinStone);
  }
}

function buildMainTwoStoryCoastalShell(g, isHighDetail) {
  // 1F Dressed Sea-Stone & Lime-Plaster Walls (y = GRADE+1 .. FLOOR2-1)
  g.box(A, GRADE + 1, C, B, FLOOR2 - 1, D, M.wallPlaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 1, D - 5);

  // Corner sea-stone quoins & horizontal salt-guard stringcourse
  for (const cx of [A, B - 5]) {
    for (const cz of [C, D - 5]) {
      g.box(cx - 1, GRADE, cz - 1, cx + 6, FLOOR2 - 1, cz + 6, M.quoinStone);
    }
  }
  // ArchitecturalRelief pilasters flanking front and rear coastal portals (zero footprint expansion)
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [MID_X - 20, MID_X + 20]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: M.quoinStone, trim: M.corniceStone });
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: M.quoinStone, trim: M.corniceStone });
  }
  g.box(A - 1, GRADE + 14, C - 1, B + 1, GRADE + 16, D + 1, M.corniceStone);
  g.clearBox(A + 5, GRADE + 14, C + 5, B - 5, GRADE + 16, D - 5);

  // 2F Bleached-Shipwood Clad Upper Dispatch Story with +2 cell overhang
  const JA = A - 2;
  const JB = B + 2;
  const JC = C - 2;
  const JD = D + 2;

  g.box(JA, FLOOR2 - 2, JC, JB, FLOOR2, JD, M.shipwoodDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5);
  // 2F empty loft floor
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2, D - 4, M.deckPlankA);

  // Shipwood jetty corbels around all four sides
  for (let x = A + 8; x <= B - 8; x += 14) {
    g.box(x - 1, FLOOR2 - 6, D + 1, x + 2, FLOOR2 - 3, JD + 1, M.shipwoodDark);
    g.box(x - 1, FLOOR2 - 6, JC - 1, x + 2, FLOOR2 - 3, C - 1, M.shipwoodDark);
  }
  for (let z = C + 8; z <= D - 8; z += 14) {
    g.box(JA - 1, FLOOR2 - 6, z - 1, A - 1, FLOOR2 - 3, z + 2, M.shipwoodDark);
    g.box(B + 1, FLOOR2 - 6, z - 1, JB + 1, FLOOR2 - 3, z + 2, M.shipwoodDark);
  }

  // 2F Walls (y = FLOOR2+1 .. PLATE-1)
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE - 1, JD, M.wallPlaster);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  for (const cx of [JA, JB - 3]) {
    for (const cz of [JC, JD - 3]) {
      g.box(cx - 1, FLOOR2, cz - 1, cx + 4, PLATE + 1, cz + 4, M.shipwoodDark);
    }
  }
  g.box(JA - 1, PLATE - 2, JC - 1, JB + 1, PLATE + 1, JD + 1, M.shipwoodDark);
  g.clearBox(A + 4, PLATE - 2, C + 4, B - 4, PLATE + 1, D - 4);

  if (isHighDetail) {
    g.box(JA - 1, FLOOR2 + 22, JC - 1, JB + 1, FLOOR2 + 24, JD + 1, M.shipwoodMid);
    g.clearBox(A + 4, FLOOR2 + 22, C + 4, B - 4, FLOOR2 + 24, D - 4);
  }
}

function buildFrontQuayVerandaAndCapstan(g, glassSpecs, clothSpecs, isHighDetail) {
  const JD = D + 2;
  const porchZ = D + 20;

  // 1. Truly Hollowed Unobstructed Main Entrance Portal (30 cells = 1.875m wide, 40 cells = 2.5m tall)
  g.clearBox(MID_X - 15, GRADE + 1, D - 6, MID_X + 15, GRADE + 40, D + 5);
  g.box(MID_X - 18, GRADE + 1, D - 1, MID_X - 16, GRADE + 42, D + 3, M.quoinStone);
  g.box(MID_X + 16, GRADE + 1, D - 1, MID_X + 18, GRADE + 42, D + 3, M.quoinStone);
  g.box(MID_X - 19, GRADE + 41, D - 1, MID_X + 19, GRADE + 45, D + 4, M.shipwoodDark);
  g.box(MID_X - 3, GRADE + 42, D + 2, MID_X + 3, GRADE + 47, D + 5, M.bronzeWarm);

  // Real named kinetic shipwood entrance door (`waystation_front_door`) hinged open against inside left jamb
  g.box(MID_X - 16, GRADE + 1, D - 16, MID_X - 15, GRADE + 38, D - 3, M.shipwoodMid, 'waystation_front_door');
  if (isHighDetail) {
    g.box(MID_X - 15, GRADE + 10, D - 15, MID_X - 15, GRADE + 12, D - 4, M.bronzeWarm, 'waystation_front_door');
    g.box(MID_X - 15, GRADE + 28, D - 15, MID_X - 15, GRADE + 30, D - 4, M.bronzeWarm, 'waystation_front_door');
  }

  // 2. Bleached-Shipwood Front Veranda Posts, Granite Mooring Bollards & Covered Porch Roof
  const postXs = [MID_X - 44, MID_X - 20, MID_X + 20, MID_X + 44];
  for (const px of postXs) {
    g.box(px - 2, GRADE + 1, porchZ - 2, px + 2, FLOOR2 - 2, porchZ + 2, M.shipwoodDark);
    for (let i = 0; i < 5; i += 1) {
      g.box(px - 1, FLOOR2 - 11 + i * 2, porchZ - 3 - i, px + 1, FLOOR2 - 9 + i * 2, porchZ - 2 - i, M.shipwoodMid);
    }
  }
  // Structural granite mooring bollards flanking the front quay steps (zero baked rope piles!)
  for (const bx of [MID_X - 32, MID_X - 54]) {
    g.box(bx - 3, GRADE + 1, porchZ - 1, bx + 3, GRADE + 10, porchZ + 5, M.seaStoneDark);
    g.box(bx - 4, GRADE + 10, porchZ - 2, bx + 4, GRADE + 12, porchZ + 6, M.quoinStone);
  }

  // Front-Right Real Named Kinetic Vertical Mooring Capstan (`waystation_hawser_capstan`)
  const capX = MID_X + 38;
  const capZ = porchZ - 2;
  // Grounded stone capstan plinth base
  g.box(capX - 6, GRADE + 1, capZ - 6, capX + 6, GRADE + 4, capZ + 6, M.seaStoneDark);
  // Rotating vertical capstan drum, bronze crown cap, and 4 crossed turn-bars
  g.box(capX - 4, GRADE + 5, capZ - 4, capX + 4, GRADE + 18, capZ + 4, M.shipwoodDark, 'waystation_hawser_capstan');
  g.box(capX - 5, GRADE + 5, capZ - 5, capX + 5, GRADE + 7, capZ + 5, M.ironDark, 'waystation_hawser_capstan');
  g.box(capX - 5, GRADE + 16, capZ - 5, capX + 5, GRADE + 19, capZ + 5, M.bronzeWarm, 'waystation_hawser_capstan');
  // Four projecting wooden capstan handspike bars
  g.box(capX - 11, GRADE + 16, capZ - 1, capX + 11, GRADE + 18, capZ + 1, M.shipwoodBleached, 'waystation_hawser_capstan');
  g.box(capX - 1, GRADE + 16, capZ - 11, capX + 1, GRADE + 18, capZ + 11, M.shipwoodBleached, 'waystation_hawser_capstan');

  // Veranda eave beam & sloping slate porch roof
  g.box(MID_X - 48, FLOOR2 - 4, porchZ - 2, MID_X + 48, FLOOR2, porchZ + 2, M.shipwoodDark);
  for (let dz = 0; dz <= 20; dz += 2) {
    const ry = FLOOR2 + 7 - Math.floor(dz * 0.35);
    const tile = (dz >> 2) & 1 ? M.roofSlateSub : M.roofSlate;
    g.box(MID_X - 49, ry, D + dz, MID_X + 49, ry + 2, Math.min(porchZ + 3, D + dz + 1), tile);
  }

  // Harbor striped navy-blue & sailcloth awnings (`clothParts`, pin: 'top')
  for (const sx of [-1, 1]) {
    clothSpecs.push({
      vx: MID_X + sx * 32,
      vy: FLOOR2 - 5,
      vz: porchZ + 3,
      wM: 1.9,
      hM: 0.78,
      rot: [-0.36, 0, 0],
      tint: sx < 0 ? 0x2b4b6b : 0xded6c2,
      pin: 'top',
      amp: 0.08,
    });
  }

  // Front-left bronze-anchor iron-framed wooden harbor signboard (`text` port)
  g.box(MID_X - 46, GRADE + 22, porchZ + 2, MID_X - 30, GRADE + 34, porchZ + 4, M.ironDark);
  g.box(MID_X - 45, GRADE + 23, porchZ + 3, MID_X - 31, GRADE + 33, porchZ + 4, isHighDetail ? M.plaqueFace : M.corniceStone);
  if (isHighDetail) {
    g.box(MID_X - 40, GRADE + 34, porchZ + 2, MID_X - 36, GRADE + 37, porchZ + 4, M.bronzeBright);
  }

  // 3. Flanking 1F & 2F Storm-Shuttered Coastal Windows (strictly outside doorway!)
  for (const sx of [-1, 1]) {
    const wx = MID_X + sx * 36;
    g.clearBox(wx - 9, GRADE + 16, D - 5, wx + 9, GRADE + 38, D + 3);
    g.box(wx - 11, GRADE + 14, D, wx + 11, GRADE + 16, D + 3, M.corniceStone);
    g.box(wx - 11, GRADE + 39, D, wx + 11, GRADE + 41, D + 3, M.shipwoodDark);
    glassSpecs.push({
      vx: wx,
      vy: GRADE + 27,
      vz: D,
      wVox: 17,
      hVox: 21,
      rotY: 0,
      tint: 0x9ac6d4,
    });
  }

  // 2F Harbor Watch Gallery Balcony & Triple Storm-Shuttered Windows
  g.box(MID_X - 28, FLOOR2, JD, MID_X + 28, FLOOR2 + 2, JD + 9, M.shipwoodDark);
  g.box(MID_X - 28, FLOOR2 + 12, JD + 7, MID_X + 28, FLOOR2 + 14, JD + 9, M.shipwoodBleached);
  for (let bx = MID_X - 26; bx <= MID_X + 26; bx += 6) {
    g.box(bx, FLOOR2 + 3, JD + 7, bx + 1, FLOOR2 + 11, JD + 8, M.shipwoodMid);
  }
  for (const wx of [MID_X - 36, MID_X, MID_X + 36]) {
    g.clearBox(wx - 9, FLOOR2 + 10, JD - 6, wx + 9, FLOOR2 + 34, JD + 2);
    g.box(wx - 11, FLOOR2 + 8, JD, wx + 11, FLOOR2 + 10, JD + 3, M.corniceStone);
    g.box(wx - 11, FLOOR2 + 35, JD, wx + 11, FLOOR2 + 37, JD + 3, M.shipwoodDark);
    g.box(wx - 14, FLOOR2 + 10, JD, wx - 11, FLOOR2 + 34, JD + 2, M.shutterNavy);
    g.box(wx + 11, FLOOR2 + 10, JD, wx + 14, FLOOR2 + 34, JD + 2, M.shutterNavy);
    glassSpecs.push({
      vx: wx,
      vy: FLOOR2 + 22,
      vz: JD - 1,
      wVox: 17,
      hVox: 23,
      rotY: 0,
      tint: 0xcbe8f5,
    });
  }

  // Front Gable Pediment above 2F Harbor Watch Balcony
  for (let dy = 0; dy <= 28; dy += 2) {
    const hw = Math.max(6, 34 - Math.round(dy * 1.05));
    g.box(MID_X - hw, PLATE + dy, JD - 4, MID_X + hw, PLATE + dy + 1, JD + 2, M.wallShade);
    g.box(MID_X - hw - 3, PLATE + dy, JD + 1, MID_X - hw + 1, PLATE + dy + 2, JD + 5, M.shipwoodDark);
    g.box(MID_X + hw - 1, PLATE + dy, JD + 1, MID_X + hw + 3, PLATE + dy + 2, JD + 5, M.shipwoodDark);
  }
  g.clearBox(MID_X - 5, PLATE + 6, JD - 5, MID_X + 5, PLATE + 16, JD + 3);
  glassSpecs.push({
    vx: MID_X,
    vy: PLATE + 11,
    vz: JD,
    wVox: 9,
    hVox: 9,
    rotY: 0,
    tint: 0xffe4a8,
  });
}

function buildSideAndRearFacades(g, glassSpecs, clothSpecs, isHighDetail) {
  const JA = A - 2;
  const JB = B + 2;
  const JC = C - 2;

  // 1. Left (-X) Facade: Heavy Sea-Stone Hearth Chimney + Flanking Storm-Shuttered Windows
  g.box(A - 10, 0, MID_Z - 9, A + 1, FLOOR2, MID_Z + 9, M.seaStoneMain);
  g.box(A - 9, FLOOR2 + 1, MID_Z - 7, A + 1, PLATE + 34, MID_Z + 7, M.quoinStone);
  g.box(A - 10, PLATE + 35, MID_Z - 8, A + 2, PLATE + 39, MID_Z + 8, M.corniceStone);
  g.clearBox(A - 7, PLATE + 36, MID_Z - 5, A - 1, PLATE + 39, MID_Z + 5);
  g.box(A - 6, PLATE + 40, MID_Z - 3, A - 2, PLATE + 44, MID_Z + 3, M.ironDark);

  for (const wz of [C + 18, D - 18]) {
    g.clearBox(A - 4, GRADE + 16, wz - 8, A + 5, GRADE + 38, wz + 8);
    g.box(A - 3, GRADE + 14, wz - 10, A, GRADE + 15, wz + 10, M.corniceStone);
    g.box(A - 3, GRADE + 39, wz - 10, A, GRADE + 41, wz + 10, M.shipwoodDark);
    glassSpecs.push({
      vx: A - 1,
      vy: GRADE + 27,
      vz: wz,
      wVox: 15,
      hVox: 21,
      rotY: -Math.PI / 2,
      tint: 0x9ac6d4,
    });

    g.clearBox(JA - 2, FLOOR2 + 12, wz - 8, A + 4, FLOOR2 + 34, wz + 8);
    g.box(JA - 3, FLOOR2 + 10, wz - 10, JA, FLOOR2 + 12, wz + 10, M.corniceStone);
    g.box(JA - 3, FLOOR2 + 35, wz - 10, JA, FLOOR2 + 37, wz + 10, M.shipwoodDark);
    glassSpecs.push({
      vx: JA,
      vy: FLOOR2 + 23,
      vz: wz,
      wVox: 15,
      hVox: 21,
      rotY: -Math.PI / 2,
      tint: 0xcbe8f5,
    });
  }

  // 2. Right (+X) Facade: Stepped Sea-Stone Pilasters, Deep Recessed Maritime Windows, Side Awning & Dormer
  for (const pz of [C + 10, MID_Z - 14, MID_Z + 14, D - 10]) {
    g.box(B, 0, pz - 4, B + 5, FLOOR2 - 2, pz + 4, M.quoinStone);
    g.box(JB, FLOOR2, pz - 3, JB + 3, PLATE, pz + 3, M.shipwoodDark);
  }
  g.clearBox(B - 5, GRADE + 16, MID_Z - 11, B + 5, GRADE + 38, MID_Z + 11);
  g.box(B, GRADE + 13, MID_Z - 13, B + 5, GRADE + 15, MID_Z + 13, M.corniceStone);
  g.box(B, GRADE + 39, MID_Z - 13, B + 5, GRADE + 41, MID_Z + 13, M.shipwoodDark);
  glassSpecs.push({
    vx: B + 1,
    vy: GRADE + 27,
    vz: MID_Z,
    wVox: 21,
    hVox: 21,
    rotY: Math.PI / 2,
    tint: 0x9ac6d4,
  });
  clothSpecs.push({
    vx: B + 8,
    vy: GRADE + 42,
    vz: MID_Z,
    wM: 1.7,
    hM: 0.8,
    rot: [-0.4, Math.PI / 2, 0],
    tint: 0x2b4b6b,
    pin: 'top',
    amp: 0.07,
  });

  for (const wz of [C + 24, D - 24]) {
    g.clearBox(JB - 6, FLOOR2 + 12, wz - 8, JB + 3, FLOOR2 + 34, wz + 8);
    g.box(JB, FLOOR2 + 10, wz - 10, JB + 4, FLOOR2 + 12, wz + 10, M.corniceStone);
    g.box(JB, FLOOR2 + 35, wz - 10, JB + 4, FLOOR2 + 37, wz + 10, M.shipwoodDark);
    g.box(JB, FLOOR2 + 12, wz - 12, JB + 2, FLOOR2 + 34, wz - 9, M.shutterNavy);
    g.box(JB, FLOOR2 + 12, wz + 9, JB + 2, FLOOR2 + 34, wz + 12, M.shutterNavy);
    glassSpecs.push({
      vx: JB,
      vy: FLOOR2 + 23,
      vz: wz,
      wVox: 15,
      hVox: 21,
      rotY: Math.PI / 2,
      tint: 0xcbe8f5,
    });
  }

  // Right-side projecting dormer gable
  for (let dy = 0; dy <= 16; dy += 2) {
    const hw = Math.max(4, 15 - Math.round(dy * 0.85));
    g.box(JB - 10, PLATE + dy, MID_Z - hw, JB + 3, PLATE + dy + 1, MID_Z + hw, M.wallShade);
    g.box(JB - 10, PLATE + dy, MID_Z - hw - 2, JB + 5, PLATE + dy + 2, MID_Z - hw + 1, M.shipwoodDark);
    g.box(JB - 10, PLATE + dy, MID_Z + hw - 1, JB + 5, PLATE + dy + 2, MID_Z + hw + 2, M.shipwoodDark);
  }
  g.clearBox(JB - 4, PLATE + 3, MID_Z - 5, JB + 4, PLATE + 12, MID_Z + 5);
  glassSpecs.push({
    vx: JB + 1,
    vy: PLATE + 7,
    vz: MID_Z,
    wVox: 9,
    hVox: 8,
    rotY: Math.PI / 2,
    tint: 0xffe4a8,
  });

  // 3. Rear (-Z) Facade: Hollowed Rear Quay Portal + 2F Projecting Shipwood Bay Window
  g.clearBox(MID_X - 12, GRADE + 1, C - 4, MID_X + 12, GRADE + 36, C + 6);
  g.box(MID_X - 15, GRADE + 1, C - 2, MID_X - 13, GRADE + 37, C + 1, M.quoinStone);
  g.box(MID_X + 13, GRADE + 1, C - 2, MID_X + 15, GRADE + 37, C + 1, M.quoinStone);
  g.box(MID_X - 16, GRADE + 37, C - 3, MID_X + 16, GRADE + 40, C + 1, M.shipwoodDark);

  g.box(MID_X - 17, FLOOR2 + 6, JC - 7, MID_X + 17, FLOOR2 + 9, JC, M.shipwoodDark);
  g.box(MID_X - 15, FLOOR2 + 10, JC - 6, MID_X + 15, FLOOR2 + 34, JC, M.wallShade);
  g.clearBox(MID_X - 11, FLOOR2 + 12, JC - 7, MID_X + 11, FLOOR2 + 31, JC + 7);
  g.box(MID_X - 17, FLOOR2 + 34, JC - 8, MID_X + 17, FLOOR2 + 37, JC + 1, M.shipwoodDark);
  if (isHighDetail) {
    g.box(MID_X - 1, FLOOR2 + 12, JC - 6, MID_X + 1, FLOOR2 + 31, JC - 5, M.shipwoodDark);
  }
  glassSpecs.push({
    vx: MID_X,
    vy: FLOOR2 + 21,
    vz: JC - 5,
    wVox: 21,
    hVox: 18,
    rotY: Math.PI,
    tint: 0xcbe8f5,
  });
}

function buildEmptyInteriorStairsRoofAndVane(g, isHighDetail) {
  // Pure empty 2-story waystation interior — continuous LOD0/LOD1-walkable even-aligned U-stair (rise=2, run=4)
  // Positioned in West bay (x = 34..63, z = 40..107), strictly clear of both front and rear portals.
  g.clearBox(34, FLOOR2 - 2, 40, 63, PLATE - 4, 107);
  // Flight 1: outer West run (x = 34..47), North->South z = 40..91 (13 steps, top y = 8 -> 32)
  for (let s = 0; s < 13; s += 1) {
    const zLo = 40 + s * 4;
    const zHi = zLo + 3;
    const yTop = 8 + s * 2;
    const yBot = Math.max(GRADE, yTop - 4);
    g.clearBox(34, yTop, zLo, 47, PLATE - 4, zHi);
    g.box(34, yBot, zLo, 47, yTop - 2, zHi, M.shipwoodDark);
    g.box(34, yTop - 1, zLo, 47, yTop - 1, zHi, M.shipwoodBleached);
  }
  // Mid-landing (x = 34..63, z = 92..107, top y = 34) with grounded timber support posts
  g.clearBox(34, 34, 92, 63, PLATE - 4, 107);
  g.box(34, 30, 92, 63, 32, 107, M.shipwoodDark);
  g.box(34, 33, 92, 63, 33, 107, M.deckPlankA);
  g.box(34, GRADE, 106, 35, 30, 107, M.shipwoodDark);
  g.box(62, GRADE, 106, 63, 30, 107, M.shipwoodDark);
  g.box(48, GRADE, 92, 49, 30, 93, M.shipwoodDark);
  // Flight 2: inner West run (x = 50..63), South->North z = 91..40 (13 steps, top y = 36 -> 60 -> 2F slab top 61)
  for (let s = 0; s < 13; s += 1) {
    const zHi = 91 - s * 4;
    const zLo = zHi - 3;
    const yTop = 36 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(50, yTop, zLo, 63, PLATE - 4, zHi);
    g.box(50, yBot, zLo, 63, yTop - 2, zHi, M.shipwoodDark);
    g.box(50, yTop - 1, zLo, 63, yTop - 1, zHi, M.shipwoodBleached);
  }
  g.box(62, GRADE, 40, 63, 56, 41, M.shipwoodDark);
  g.box(64, FLOOR2 + 1, 40, 65, FLOOR2 + 10, 107, M.shipwoodDark);

  // Weathered Sea-Slate Pitched Gable Roof
  const JA = A - 2;
  const JB = B + 2;
  const JC = C - 2;
  const JD = D + 2;
  const roofHalfZ = Math.floor((JD - JC) / 2) + 5;
  const yStep = isHighDetail ? 2 : 3;

  for (let dz = 0; dz <= roofHalfZ; dz += yStep) {
    const ry = PLATE + Math.round((roofHalfZ - dz) * 0.72);
    const zFront = MID_Z + dz;
    const zRear = MID_Z - dz;
    const tile = (dz >> 2) & 1 ? M.roofSlateSub : M.roofSlate;
    g.box(JA - 5, ry, zFront, JB + 5, ry + yStep, Math.min(DIM_Z - 4, zFront + yStep - 1), tile);
    g.box(JA - 5, ry, Math.max(4, zRear - yStep + 1), JB + 5, ry + yStep, zRear, tile);
  }

  for (let dy = 0; dy <= 34; dy += 2) {
    const hz = Math.max(4, Math.floor((JD - JC) / 2) - Math.round(dy * 1.3));
    g.box(JA, PLATE + dy, MID_Z - hz, JA + 3, PLATE + dy + 1, MID_Z + hz, M.wallPlaster);
    g.box(JB - 3, PLATE + dy, MID_Z - hz, JB, PLATE + dy + 1, MID_Z + hz, M.wallPlaster);
  }

  const ridgeY = PLATE + Math.round(roofHalfZ * 0.72) + 2;
  g.box(JA - 6, ridgeY, MID_Z - 2, JB + 6, ridgeY + 3, MID_Z + 2, M.roofRidge);

  // Central Harbor Signal Cupola Pedestal + Real Named Kinetic Wind Vane (`waystation_harbor_vane`)
  g.box(MID_X - 5, ridgeY + 1, MID_Z - 5, MID_X + 5, ridgeY + 8, MID_Z + 5, M.shipwoodDark);
  g.box(MID_X - 6, ridgeY + 8, MID_Z - 6, MID_X + 6, ridgeY + 10, MID_Z + 6, M.bronzeWarm);
  // Real named kinetic harbor wind-vane arrow & signal lantern arm (`waystation_harbor_vane`)
  const vaneY = ridgeY + 11;
  g.box(MID_X - 1, vaneY, MID_Z - 1, MID_X + 1, vaneY + 10, MID_Z + 1, M.ironDark, 'waystation_harbor_vane');
  g.box(MID_X - 10, vaneY + 6, MID_Z - 1, MID_X + 10, vaneY + 8, MID_Z + 1, M.bronzeBright, 'waystation_harbor_vane');
  g.box(MID_X + 7, vaneY + 5, MID_Z - 2, MID_X + 11, vaneY + 9, MID_Z + 2, M.bronzeWarm, 'waystation_harbor_vane');
  g.box(MID_X - 11, vaneY + 4, MID_Z - 1, MID_X - 8, vaneY + 10, MID_Z + 1, M.bronzeWarm, 'waystation_harbor_vane');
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
  const offX = -((minX + maxX + 1) * 0.5) * VS;
  const offY = -(minY * VS);
  const offZ = -((minZ + maxZ + 1) * 0.5) * VS;
  return { offX, offY, offZ };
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
    node: 'waystation_hawser_capstan',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([2.375, 1.125, 3.9375]),
    amplitude: 6.2832,
    speed: 0.55,
  }),
  Object.freeze({
    node: 'waystation_harbor_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 9.8125, 0]),
    amplitude: 0.65,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'waystation_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.9375, 0.4375, 2.625]),
    amplitude: 0.5,
    speed: 0.85,
  }),
]);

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
      const groupNode = _attachKineticTransform({
        name: partName,
        type: 'Group',
        buffers: [buf],
        children: [],
        getObjectByName(query) {
          return query === partName ? this : undefined;
        },
      });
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
  const isHighDetail = lod === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndVerandaDeck(g, isHighDetail);
  buildMainTwoStoryCoastalShell(g, isHighDetail);
  buildFrontQuayVerandaAndCapstan(g, glassSpecs, clothSpecs, isHighDetail);
  buildSideAndRearFacades(g, glassSpecs, clothSpecs, isHighDetail);
  buildEmptyInteriorStairsRoofAndVane(g, isHighDetail);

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
      item.rotation = Object.freeze([0, r4(p.rotY || 0), 0]);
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

  const roofHalfZ = Math.floor((D + 4 - C) / 2) + 5;
  const ridgeY = PLATE + Math.round(roofHalfZ * 0.72) + 2;
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'waystation_hawser_capstan',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X + 38), mY(GRADE + 12), mZ(D + 18)]),
      amplitude: 6.2832,
      speed: 0.55,
    }),
    Object.freeze({
      node: 'waystation_harbor_vane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X), mY(ridgeY + 16), mZ(MID_Z)]),
      amplitude: 0.65,
      speed: 0.9,
    }),
    Object.freeze({
      node: 'waystation_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X - 15), mY(GRADE + 1), mZ(D - 3)]),
      amplitude: 0.5,
      speed: 0.85,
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

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;

  return handle;
}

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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,10,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":3.55,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
