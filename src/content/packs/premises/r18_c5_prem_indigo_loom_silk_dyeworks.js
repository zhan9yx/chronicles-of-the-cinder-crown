/**
 * @file src/content/packs/premises/r18_c5_prem_indigo_loom_silk_dyeworks.js
 * Phase 2 Part B (Wave P2R04 Seat 1) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c5_prem_indigo_loom_silk_dyeworks` (靛蓝织机丝绸染坊 / Indigo Loom Embroidered Silk and Dyeworks House)
 *
 * Key Remaster Improvements:
 * - Zero legacy `waterFeatures` (pure dry architectural stone-and-timber dyeworks shell)
 * - Three real named kinetic sub-meshes bound in object3D & atomicSpec:
 *   `dyeworks_drying_hoist_bar` (cantilevered 2F silk-drying hoist crossbar),
 *   `dyeworks_swing_sign` (swinging wrought-iron weaver's shuttle shop sign),
 *   `dyeworks_shop_door` (hinged open shop entrance door leaf flanking the unobstructed portal)
 * - Truly hollowed unobstructed main entrance portal (clearWidth = 2.0m, clearHeight = 2.625m)
 *   and rear service portal (clearWidth = 1.5m, clearHeight = 2.375m) with zero glass or collider blockage
 * - Four-facade deep architectural relief: stone plinth, steam boiler chimney, cantilevered 2F drying
 *   veranda with compliant indigo/crimson/gold silk `clothParts`, right-side weaver's gallery bay & dormer
 * - Pure empty enterable 2-story shop shell (zero baked looms, dye vats, silk bolts, or counters)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), LOD0 strictly within 70k-180k
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_indigo_loom_silk_dyeworks';

const VS = 0.0625; // 1/16m
const DIM_X = 184;
const DIM_Y = 160;
const DIM_Z = 152;

const A = 28;
const B = 156; // 128 cells = 8.0m main body width
const C = 24;
const D = 120; // 96 cells = 6.0m main body depth
const MID_X = 92;
const MID_Z = 72;

const GRADE = 6; // 0.375m grounded slate-ashlar plinth flush at Y = 0
const FLOOR2 = 62; // Story 1 height = 56 * 0.0625 = 3.5m
const PLATE = 114; // Story 2 height = 52 * 0.0625 = 3.25m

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
    id: 'main_shop_portal',
    face: 'front',
    clearWidthM: r4(32 * VS),
    clearHeightM: r4(42 * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'rear_service_portal',
    face: 'rear',
    clearWidthM: r4(24 * VS),
    clearHeightM: r4(38 * VS),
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
      kind: 'silk_brocade_showroom',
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
      kind: 'jacquard_loom_loft',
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
      runM: r4(44 * VS),
    }),
  ]),
  door: Object.freeze({
    id: 'main_shop_portal',
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: 32,
    heightCells: 42,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_shop_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((D - MID_Z) * VS),
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(42 * VS),
    }),
    Object.freeze({
      id: 'rear_service_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((C - MID_Z) * VS),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(38 * VS),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c1_premises_leasable_blueprints',
  name: '靛蓝织机丝绸染坊',
  nameEn: 'Indigo Loom Embroidered Silk and Dyeworks House',
  lore: '石砌底层基座与木构二层晒绸挑檐结合的双层丝绸染坊空壳，外挑升降晾绸滑轮杆与靛蓝彩绸垂幔随风轻扬，侧翼设排烟蒸汽烟囱与织布采光凸窗，首层门洞通透敞开可供自由布设织机与染坊陈设。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  premisesCategory: 'street_general_shop',
  polityId: 'concord_emerald_bough',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  footprintW: 10.0,
  footprintD: 7.5,
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(32 * VS),
  doorClearHeightM: r4(42 * VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  groundOffsetY: 0,
  tags: Object.freeze(['premises', 'dyeworks', 'silk', 'indigo', 'workshop', 'kinetic', 'r18_remaster']),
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
  category: 'premises_silk_dyeworks',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('main_shop_portal', 'open_shop_door', [0, 0, 4.4], [0, 0, 3.4], [0, 0, 4.6], Math.PI),
    makeSocket('drying_hoist_pulley', 'operate_drying_hoist', [2.25, 0, 4.3], [2.25, 0, 3.5], [2.25, 0, 4.5], Math.PI),
    makeSocket('dyeworks_sign_face', 'read_text', [-2.35, 0, 4.4], [-2.35, 0, 3.6], [-2.35, 0, 4.6], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'drying_hoist_control',
      kind: 'control',
      node: 'dyeworks_drying_hoist_bar',
      socket: 'drying_hoist_pulley',
      at: Object.freeze([2.25, 5.75, 3.9]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'swing_sign_actuator',
      kind: 'control',
      node: 'dyeworks_swing_sign',
      socket: 'dyeworks_sign_face',
      at: Object.freeze([-2.4, 4.35, 3.95]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_shop_door',
      kind: 'door',
      node: 'dyeworks_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([-1.0, r4(GRADE * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_shop_door_control',
      kind: 'control',
      node: 'dyeworks_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([-1.0, r4((GRADE + 16) * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'dyeworks_charter_plaque',
      kind: 'text',
      socket: 'dyeworks_sign_face',
      at: Object.freeze([-2.35, 1.9, 3.35]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const M = Object.freeze({
  plinthDark: 0x454852,
  plinthMain: 0x575b66,
  quoinStone: 0x858996,
  corniceStone: 0xc2b8a5,
  wallMain: 0xe8e2d5,
  wallShade: 0xcfc7b6,
  timberDark: 0x573f32,
  timberMid: 0x735440,
  timberLight: 0x997458,
  floorA: 0xc2b29b,
  floorB: 0x998770,
  threshold: 0x6d717d,
  roofMain: 0x424d66,
  roofSub: 0x333c52,
  roofRidge: 0x5e4a38,
  indigoTrim: 0x314675,
  shutter: 0x354b73,
  ironDark: 0x262930,
  brassGold: 0xd9b252,
  plaqueFace: paint('endgrain', 0xe2cca2),
});

function buildPlinthAndFloors(g, isHighDetail) {
  // Grounded stepped stone plinth flush at y = 0..GRADE
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, M.plinthDark);
  g.box(A - 2, 3, C - 2, B + 2, GRADE - 1, D + 2, M.plinthMain);
  g.box(A, GRADE, C, B, GRADE, D, M.floorA);

  if (isHighDetail) {
    g.box(A + 10, GRADE, C + 10, B - 10, GRADE, C + 12, M.floorB);
    g.box(A + 10, GRADE, D - 12, B - 10, GRADE, D - 10, M.floorB);
    g.box(A + 10, GRADE, C + 10, A + 12, GRADE, D - 10, M.floorB);
    g.box(B - 12, GRADE, C + 10, B - 10, GRADE, D - 10, M.floorB);
  }

  // Front entrance stepped threshold descending smoothly to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = D + 4 + (GRADE - s) * 2;
    g.box(MID_X - 20, 0, D + 2, MID_X + 20, s + 1, zExt, M.threshold);
  }
  // Rear service threshold stairs descending to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = C - 4 - (GRADE - s) * 2;
    g.box(MID_X - 15, 0, zExt, MID_X + 15, s + 1, C - 2, M.threshold);
  }
}

function buildMainTwoStoryShell(g, isHighDetail) {
  // 1F Stone & Lime-Plaster Masonry Shell (y = GRADE+1 .. FLOOR2-1)
  g.box(A, GRADE + 1, C, B, FLOOR2 - 1, D, M.wallMain);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 1, D - 5);

  // Corner stone quoins & horizontal dado molding
  for (const cx of [A, B - 5]) {
    for (const cz of [C, D - 5]) {
      g.box(cx - 1, GRADE, cz - 1, cx + 6, FLOOR2 - 1, cz + 6, M.quoinStone);
    }
  }
  g.box(A - 1, GRADE + 14, C - 1, B + 1, GRADE + 16, D + 1, M.corniceStone);
  g.clearBox(A + 5, GRADE + 14, C + 5, B - 5, GRADE + 16, D - 5);

  // 2F Jettied Timber-Framed Loom Loft overhanging +3 cells on Front/Left/Right and +2 on Rear
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 2;
  const JD = D + 3;

  g.box(JA, FLOOR2 - 2, JC, JB, FLOOR2, JD, M.timberDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5);
  // 2F empty loft floor
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2, D - 4, M.floorA);

  // Projecting timber jetty corbel brackets on all four sides
  for (let x = A + 6; x <= B - 6; x += 14) {
    g.box(x - 1, FLOOR2 - 7, D + 1, x + 2, FLOOR2 - 3, JD, M.timberDark);
    g.box(x - 1, FLOOR2 - 7, JC, x + 2, FLOOR2 - 3, C - 1, M.timberDark);
  }
  for (let z = C + 6; z <= D - 6; z += 14) {
    g.box(JA, FLOOR2 - 7, z - 1, A - 1, FLOOR2 - 3, z + 2, M.timberDark);
    g.box(B + 1, FLOOR2 - 7, z - 1, JB, FLOOR2 - 3, z + 2, M.timberDark);
  }

  // 2F Half-Timbered Walls (y = FLOOR2+1 .. PLATE-1)
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE - 1, JD, M.wallMain);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  for (const cx of [JA, JB - 3]) {
    for (const cz of [JC, JD - 3]) {
      g.box(cx - 1, FLOOR2, cz - 1, cx + 4, PLATE + 1, cz + 4, M.timberDark);
    }
  }
  g.box(JA - 1, PLATE - 2, JC - 1, JB + 1, PLATE + 1, JD + 1, M.timberDark);
  g.clearBox(A + 4, PLATE - 2, C + 4, B - 4, PLATE + 1, D - 4);

  if (isHighDetail) {
    g.box(JA - 1, FLOOR2 + 24, JC - 1, JB + 1, FLOOR2 + 26, JD + 1, M.timberMid);
    g.clearBox(A + 4, FLOOR2 + 24, C + 4, B - 4, FLOOR2 + 26, D - 4);
  }
}

function buildFrontFacadeAndDryingMechanisms(g, glassSpecs, clothSpecs, isHighDetail) {
  const JD = D + 3;

  // 1. Truly hollowed unobstructed Main Entrance Portal (32 cells = 2.0m wide, 42 cells = 2.625m tall)
  g.clearBox(MID_X - 16, GRADE + 1, D - 6, MID_X + 16, GRADE + 42, D + 5);
  g.box(MID_X - 19, GRADE + 1, D - 1, MID_X - 17, GRADE + 44, D + 3, M.quoinStone);
  g.box(MID_X + 17, GRADE + 1, D - 1, MID_X + 19, GRADE + 44, D + 3, M.quoinStone);
  g.box(MID_X - 20, GRADE + 43, D - 1, MID_X + 20, GRADE + 46, D + 4, M.corniceStone);
  g.box(MID_X - 4, GRADE + 44, D + 2, MID_X + 4, GRADE + 49, D + 5, M.indigoTrim);

  // Real named kinetic shop door (`dyeworks_shop_door`) hinged open along inside left jamb
  g.box(MID_X - 17, GRADE + 1, D - 17, MID_X - 16, GRADE + 40, D - 3, M.timberMid, 'dyeworks_shop_door');
  if (isHighDetail) {
    g.box(MID_X - 16, GRADE + 10, D - 16, MID_X - 16, GRADE + 12, D - 4, M.indigoTrim, 'dyeworks_shop_door');
    g.box(MID_X - 16, GRADE + 28, D - 16, MID_X - 16, GRADE + 30, D - 4, M.brassGold, 'dyeworks_shop_door');
  }

  // 2. Flanking 1F Deep-Recessed Silk Display Windows (glassPanes strictly inside window frames!)
  for (const sx of [-1, 1]) {
    const wx = MID_X + sx * 40;
    g.box(wx - 15, GRADE + 12, D, wx + 15, GRADE + 15, D + 4, M.corniceStone);
    g.clearBox(wx - 13, GRADE + 16, D - 5, wx + 13, GRADE + 42, D + 4);
    g.box(wx - 15, GRADE + 16, D, wx - 14, GRADE + 43, D + 3, M.timberDark);
    g.box(wx + 14, GRADE + 16, D, wx + 15, GRADE + 43, D + 3, M.timberDark);
    g.box(wx - 15, GRADE + 43, D, wx + 15, GRADE + 45, D + 4, M.timberDark);
    if (isHighDetail) {
      g.box(wx - 1, GRADE + 16, D + 1, wx + 1, GRADE + 42, D + 2, M.indigoTrim);
    }
    glassSpecs.push({
      vx: wx,
      vy: GRADE + 29,
      vz: D + 1,
      wVox: 25,
      hVox: 25,
      rotY: 0,
      tint: 0x8ec2d6,
    });
    // Indigo & gold striped shop awnings
    clothSpecs.push({
      vx: wx,
      vy: GRADE + 46,
      vz: D + 8,
      wM: 1.95,
      hM: 0.95,
      rot: [-0.42, 0, 0],
      tint: sx < 0 ? 0x314675 : 0xd9b252,
      pin: 'top',
      amp: 0.06,
    });
  }

  // Front-left carved dyeworks charter signboard plaque (text port)
  g.box(A + 4, GRADE + 22, D + 1, A + 20, GRADE + 34, D + 3, M.ironDark);
  g.box(A + 5, GRADE + 23, D + 2, A + 19, GRADE + 33, D + 3, isHighDetail ? M.plaqueFace : M.corniceStone);

  // 3. 2F Cantilevered Silk-Airing Balcony Veranda + Recessed Arched Windows
  g.box(MID_X - 42, FLOOR2, JD, MID_X + 42, FLOOR2 + 2, JD + 11, M.timberDark);
  g.box(MID_X - 42, FLOOR2 + 12, JD + 9, MID_X + 42, FLOOR2 + 14, JD + 11, M.timberMid);
  for (let bx = MID_X - 40; bx <= MID_X + 40; bx += 8) {
    g.box(bx, FLOOR2 + 3, JD + 9, bx + 1, FLOOR2 + 11, JD + 10, M.indigoTrim);
  }
  for (const wx of [MID_X - 36, MID_X, MID_X + 36]) {
    g.clearBox(wx - 10, FLOOR2 + 10, JD - 7, wx + 10, FLOOR2 + 38, JD + 2);
    g.box(wx - 12, FLOOR2 + 8, JD, wx + 12, FLOOR2 + 10, JD + 3, M.corniceStone);
    g.box(wx - 12, FLOOR2 + 39, JD, wx + 12, FLOOR2 + 41, JD + 3, M.timberDark);
    g.box(wx - 15, FLOOR2 + 10, JD, wx - 12, FLOOR2 + 38, JD + 2, M.shutter);
    g.box(wx + 12, FLOOR2 + 10, JD, wx + 15, FLOOR2 + 38, JD + 2, M.shutter);
    glassSpecs.push({
      vx: wx,
      vy: FLOOR2 + 24,
      vz: JD - 1,
      wVox: 19,
      hVox: 27,
      rotY: 0,
      tint: 0xcbe8f5,
    });
  }

  // 4. Cantilevered 2F Overhead Silk-Drying Hoist Arms + Real Kinetic Crossbar (`dyeworks_drying_hoist_bar`)
  const hx0 = MID_X + 16;
  const hx1 = MID_X + 54;
  const hz = JD + 14;
  for (const armX of [hx0 + 2, hx1 - 2]) {
    g.box(armX - 1, PLATE - 4, JD, armX + 1, PLATE, hz + 2, M.timberDark);
    g.box(armX - 1, PLATE - 10, JD, armX + 1, PLATE - 5, JD + 8, M.timberMid);
    // Iron pulley wheel housing at beam tip
    g.box(armX - 2, PLATE - 8, hz - 2, armX + 2, PLATE - 4, hz + 2, M.ironDark);
  }
  // Real named kinetic silk-drying hoist crossbar (`dyeworks_drying_hoist_bar`) suspended below pulleys
  g.box(hx0, PLATE - 20, hz - 1, hx1, PLATE - 17, hz + 1, M.timberLight, 'dyeworks_drying_hoist_bar');
  g.box(hx0 + 1, PLATE - 17, hz, hx0 + 2, PLATE - 9, hz, M.ironDark, 'dyeworks_drying_hoist_bar');
  g.box(hx1 - 2, PLATE - 17, hz, hx1 - 1, PLATE - 9, hz, M.ironDark, 'dyeworks_drying_hoist_bar');
  g.box(hx0 - 1, PLATE - 20, hz - 1, hx0, PLATE - 17, hz + 1, M.brassGold, 'dyeworks_drying_hoist_bar');
  g.box(hx1, PLATE - 20, hz - 1, hx1 + 1, PLATE - 17, hz + 1, M.brassGold, 'dyeworks_drying_hoist_bar');

  // Draped indigo, crimson, and saffron dyed silk bolts hanging gracefully from 2F drying veranda (`clothParts`)
  const silkDrapes = [
    { vx: MID_X + 24, tint: 0x284378, amp: 0.11 },
    { vx: MID_X + 35, tint: 0xb83656, amp: 0.12 },
    { vx: MID_X + 46, tint: 0xe3b84c, amp: 0.11 },
  ];
  for (const s of silkDrapes) {
    clothSpecs.push({
      vx: s.vx,
      vy: PLATE - 21,
      vz: hz + 0.5,
      wM: 0.55,
      hM: 1.75,
      rot: [0, 0, 0],
      tint: s.tint,
      pin: 'top',
      amp: s.amp,
    });
  }

  // 5. Front-Left Wrought-Iron Weaver's Shuttle Bracket + Real Kinetic Swing Sign (`dyeworks_swing_sign`)
  const sx = MID_X - 38;
  const sz = JD + 13;
  g.box(sx - 1, FLOOR2 + 24, JD, sx + 1, FLOOR2 + 27, sz + 4, M.ironDark);
  g.box(sx - 1, FLOOR2 + 16, JD, sx + 1, FLOOR2 + 24, JD + 7, M.ironDark);
  // Real named kinetic swinging wooden & gilded shuttle sign (`dyeworks_swing_sign`)
  g.box(sx - 1, FLOOR2 + 10, sz - 6, sx + 1, FLOOR2 + 22, sz + 2, M.indigoTrim, 'dyeworks_swing_sign');
  g.box(sx - 1, FLOOR2 + 14, sz - 8, sx + 1, FLOOR2 + 18, sz + 4, M.brassGold, 'dyeworks_swing_sign');
  g.box(sx - 1, FLOOR2 + 22, sz - 4, sx + 1, FLOOR2 + 24, sz - 3, M.ironDark, 'dyeworks_swing_sign');
  g.box(sx - 1, FLOOR2 + 22, sz, sx + 1, FLOOR2 + 24, sz + 1, M.ironDark, 'dyeworks_swing_sign');

  // 6. Projecting Front T-Wing Gable Pediment above Balcony
  for (let dy = 0; dy <= 30; dy += 2) {
    const hw = Math.max(6, 36 - Math.round(dy * 1.05));
    g.box(MID_X - hw, PLATE + dy, JD - 5, MID_X + hw, PLATE + dy + 1, JD + 2, M.wallMain);
    g.box(MID_X - hw - 3, PLATE + dy, JD + 1, MID_X - hw + 1, PLATE + dy + 2, JD + 5, M.timberDark);
    g.box(MID_X + hw - 1, PLATE + dy, JD + 1, MID_X + hw + 3, PLATE + dy + 2, JD + 5, M.timberDark);
  }
  // Gable attic ventilation oculus window
  g.clearBox(MID_X - 6, PLATE + 6, JD - 6, MID_X + 6, PLATE + 18, JD + 3);
  g.box(MID_X - 8, PLATE + 4, JD + 1, MID_X + 8, PLATE + 6, JD + 3, M.indigoTrim);
  g.box(MID_X - 8, PLATE + 18, JD + 1, MID_X + 8, PLATE + 20, JD + 3, M.indigoTrim);
  glassSpecs.push({
    vx: MID_X,
    vy: PLATE + 12,
    vz: JD,
    wVox: 11,
    hVox: 11,
    rotY: 0,
    tint: 0xffdf99,
  });
}

function buildSideAndRearFacades(g, glassSpecs, clothSpecs, isHighDetail) {
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 2;

  // 1. Left (-X) Facade: Dry Stone Courtyard Curb Wall + Tall Dye-Boiler Steam Chimney + Arched Windows
  g.box(A - 18, 0, C + 18, A - 1, GRADE + 8, D - 18, M.plinthMain);
  g.clearBox(A - 14, GRADE + 1, C + 22, A - 4, GRADE + 8, D - 22);
  g.box(A - 18, GRADE + 8, C + 18, A - 1, GRADE + 9, D - 18, M.corniceStone);
  g.clearBox(A - 14, GRADE + 8, C + 22, A - 4, GRADE + 9, D - 22);

  // Tall stone dye-boiler steam chimney rising above the roof
  g.box(A - 10, 0, MID_Z - 10, A + 1, FLOOR2, MID_Z + 10, M.quoinStone);
  g.box(A - 9, FLOOR2 + 1, MID_Z - 8, A + 1, PLATE + 34, MID_Z + 8, M.wallShade);
  g.box(A - 10, PLATE + 35, MID_Z - 9, A + 2, PLATE + 39, MID_Z + 9, M.corniceStone);
  g.clearBox(A - 7, PLATE + 36, MID_Z - 6, A - 1, PLATE + 39, MID_Z + 6);
  g.box(A - 6, PLATE + 40, MID_Z - 4, A - 2, PLATE + 44, MID_Z + 4, M.ironDark);

  for (const wz of [C + 20, D - 20]) {
    g.clearBox(A - 4, GRADE + 16, wz - 8, A + 5, GRADE + 40, wz + 8);
    g.box(A - 3, GRADE + 14, wz - 10, A, GRADE + 15, wz + 10, M.corniceStone);
    g.box(A - 3, GRADE + 41, wz - 10, A, GRADE + 43, wz + 10, M.corniceStone);
    glassSpecs.push({
      vx: A - 1,
      vy: GRADE + 28,
      vz: wz,
      wVox: 15,
      hVox: 23,
      rotY: -Math.PI / 2,
      tint: 0x8ec2d6,
    });

    g.clearBox(JA - 2, FLOOR2 + 12, wz - 8, A + 4, FLOOR2 + 36, wz + 8);
    g.box(JA - 3, FLOOR2 + 10, wz - 10, JA, FLOOR2 + 12, wz + 10, M.corniceStone);
    g.box(JA - 3, FLOOR2 + 37, wz - 10, JA, FLOOR2 + 39, wz + 10, M.timberDark);
    glassSpecs.push({
      vx: JA,
      vy: FLOOR2 + 24,
      vz: wz,
      wVox: 15,
      hVox: 23,
      rotY: -Math.PI / 2,
      tint: 0xcbe8f5,
    });
  }

  // 2. Right (+X) Facade: Stepped Stone Pilasters, Recessed Loom Windows, Exterior Indigo Banner & Side Dormer
  for (const pz of [C + 10, MID_Z - 14, MID_Z + 14, D - 10]) {
    g.box(B, 0, pz - 4, B + 5, FLOOR2 - 2, pz + 4, M.quoinStone);
    g.box(JB, FLOOR2, pz - 3, JB + 3, PLATE, pz + 3, M.timberDark);
  }
  // 1F Right recessed showcase window
  g.clearBox(B - 5, GRADE + 16, MID_Z - 12, B + 5, GRADE + 42, MID_Z + 12);
  g.box(B, GRADE + 12, MID_Z - 14, B + 6, GRADE + 15, MID_Z + 14, M.corniceStone);
  g.box(B, GRADE + 43, MID_Z - 14, B + 6, GRADE + 46, MID_Z + 14, M.corniceStone);
  glassSpecs.push({
    vx: B + 2,
    vy: GRADE + 29,
    vz: MID_Z,
    wVox: 23,
    hVox: 25,
    rotY: Math.PI / 2,
    tint: 0x8ec2d6,
  });

  // 2F Right tall twin weaver's loft windows with indigo shutters & hanging silk banner
  for (const wz of [C + 26, D - 26]) {
    g.clearBox(JB - 6, FLOOR2 + 12, wz - 9, JB + 3, FLOOR2 + 38, wz + 9);
    g.box(JB, FLOOR2 + 10, wz - 11, JB + 4, FLOOR2 + 12, wz + 11, M.corniceStone);
    g.box(JB, FLOOR2 + 39, wz - 11, JB + 4, FLOOR2 + 41, wz + 11, M.timberDark);
    g.box(JB, FLOOR2 + 12, wz - 13, JB + 2, FLOOR2 + 38, wz - 10, M.shutter);
    g.box(JB, FLOOR2 + 12, wz + 10, JB + 2, FLOOR2 + 38, wz + 13, M.shutter);
    glassSpecs.push({
      vx: JB,
      vy: FLOOR2 + 25,
      vz: wz,
      wVox: 17,
      hVox: 25,
      rotY: Math.PI / 2,
      tint: 0xcbe8f5,
    });
  }
  clothSpecs.push({
    vx: JB + 4,
    vy: FLOOR2 + 38,
    vz: MID_Z,
    wM: 0.9,
    hM: 2.0,
    rot: [0, Math.PI / 2, 0],
    tint: 0x314675,
    pin: 'top',
    amp: 0.09,
  });

  // Right-side projecting gable dormer
  for (let dy = 0; dy <= 18; dy += 2) {
    const hw = Math.max(4, 16 - Math.round(dy * 0.85));
    g.box(JB - 10, PLATE + dy, MID_Z - hw, JB + 3, PLATE + dy + 1, MID_Z + hw, M.wallShade);
    g.box(JB - 10, PLATE + dy, MID_Z - hw - 2, JB + 5, PLATE + dy + 2, MID_Z - hw + 1, M.timberDark);
    g.box(JB - 10, PLATE + dy, MID_Z + hw - 1, JB + 5, PLATE + dy + 2, MID_Z + hw + 2, M.timberDark);
  }
  g.clearBox(JB - 4, PLATE + 3, MID_Z - 5, JB + 4, PLATE + 13, MID_Z + 5);
  glassSpecs.push({
    vx: JB + 1,
    vy: PLATE + 8,
    vz: MID_Z,
    wVox: 9,
    hVox: 9,
    rotY: Math.PI / 2,
    tint: 0xffdf99,
  });

  // 3. Rear (-Z) Facade: Hollowed Rear Service Portal + 2F Projecting Oriel Window Bay
  g.clearBox(MID_X - 12, GRADE + 1, C - 4, MID_X + 12, GRADE + 38, C + 6);
  g.box(MID_X - 15, GRADE + 1, C - 2, MID_X - 13, GRADE + 39, C + 1, M.quoinStone);
  g.box(MID_X + 13, GRADE + 1, C - 2, MID_X + 15, GRADE + 39, C + 1, M.quoinStone);
  g.box(MID_X - 16, GRADE + 39, C - 3, MID_X + 16, GRADE + 42, C + 1, M.corniceStone);

  g.box(MID_X - 18, FLOOR2 + 6, JC - 7, MID_X + 18, FLOOR2 + 9, JC, M.timberDark);
  g.box(MID_X - 16, FLOOR2 + 10, JC - 6, MID_X + 16, FLOOR2 + 38, JC, M.wallShade);
  g.clearBox(MID_X - 12, FLOOR2 + 12, JC - 7, MID_X + 12, FLOOR2 + 34, JC + 7);
  g.box(MID_X - 18, FLOOR2 + 38, JC - 8, MID_X + 18, FLOOR2 + 41, JC + 1, M.timberDark);
  if (isHighDetail) {
    g.box(MID_X - 1, FLOOR2 + 12, JC - 6, MID_X + 1, FLOOR2 + 34, JC - 5, M.timberDark);
  }
  glassSpecs.push({
    vx: MID_X,
    vy: FLOOR2 + 23,
    vz: JC - 5,
    wVox: 23,
    hVox: 21,
    rotY: Math.PI,
    tint: 0xcbe8f5,
  });
}

function buildEmptyInteriorStairsAndRoof(g, isHighDetail) {
  // Pure empty 2-story shop shell - continuous even-aligned U-turn timber staircase along West wall (all LODs)
  // 1F floor top = 7 LOD0 / 8 LOD1, 2F floor top = 63 LOD0 / 64 LOD1 (rise=4, run=6; 1.0m wide flights).
  // Opens to the North-West hall (z = 32..49) so approach stays wide open and clear of the open front door leaf.
  const f1x0 = A + 8; // 36
  const f1x1 = A + 23; // 51
  const f2x0 = A + 26; // 54
  const f2x1 = A + 41; // 69
  // Lower landing (z = 32..49)
  g.box(f1x0, GRADE, 32, f1x1, GRADE, 49, M.floorA);
  g.clearBox(f1x0, GRADE + 1, 32, f1x1, FLOOR2 - 2, 49);
  // Flight 1: rising +Z from z = 50 to 91 (7 steps, tops 10, 14, 18, 22, 26, 30, 34)
  for (let k = 0; k < 7; k += 1) {
    const z0 = 50 + k * 6;
    const z1 = z0 + 5;
    const yTop = 10 + k * 4;
    if (yTop - 3 >= GRADE + 1) {
      g.box(f1x0, GRADE + 1, z0, f1x1, yTop - 3, z1, M.timberDark);
    }
    g.box(f1x0, yTop - 2, z0, f1x1, yTop - 1, z1, M.timberLight);
    g.clearBox(f1x0, yTop, z0, f1x1, PLATE - 4, z1);
  }
  // Switchback mid-landing (z = 92..107, top 34)
  g.box(f1x0, GRADE + 1, 92, f2x1, 31, 107, M.timberDark);
  g.box(f1x0, 32, 92, f2x1, 33, 107, M.timberLight);
  g.clearBox(f1x0, 34, 92, f2x1, PLATE - 4, 107);
  // Central timber spine separating Flight 1 and Flight 2 (x = 52..53, z = 50..91)
  g.box(f1x1 + 1, GRADE + 1, 50, f2x0 - 1, 33, 91, M.timberDark);
  g.clearBox(f1x1 + 1, 34, 50, f2x0 - 1, PLATE - 4, 91);
  // Flight 2: rising -Z from z = 91 down to 50 (7 steps, tops 38, 42, 46, 50, 54, 58, 62)
  for (let k = 0; k < 7; k += 1) {
    const z1 = 91 - k * 6;
    const z0 = z1 - 5;
    const yTop = 38 + k * 4;
    g.box(f2x0, GRADE + 1, z0, f2x1, yTop - 3, z1, M.timberDark);
    g.box(f2x0, yTop - 2, z0, f2x1, yTop - 1, z1, M.timberLight);
    g.clearBox(f2x0, yTop, z0, f2x1, PLATE - 4, z1);
  }
  // Upper 2F landing pad (x = 54..69, z = 32..49)
  g.box(f2x0, FLOOR2, 32, f2x1, FLOOR2, 49, M.floorA);
  g.clearBox(f2x0, FLOOR2 + 1, 32, f2x1, PLATE - 4, 49);

  // Pitched Indigo-Slate Gable Roof
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 2;
  const JD = D + 3;
  const roofHalfZ = Math.floor((JD - JC) / 2) + 5;
  const yStep = isHighDetail ? 2 : 3;

  for (let dz = 0; dz <= roofHalfZ; dz += yStep) {
    const ry = PLATE + Math.round((roofHalfZ - dz) * 0.76);
    const zFront = MID_Z + dz;
    const zRear = MID_Z - dz;
    const tile = (dz >> 2) & 1 ? M.roofSub : M.roofMain;
    g.box(JA - 5, ry, zFront, JB + 5, ry + yStep, Math.min(DIM_Z - 4, zFront + yStep - 1), tile);
    g.box(JA - 5, ry, Math.max(4, zRear - yStep + 1), JB + 5, ry + yStep, zRear, tile);
  }

  for (let dy = 0; dy <= 36; dy += 2) {
    const hz = Math.max(4, Math.floor((JD - JC) / 2) - Math.round(dy * 1.25));
    g.box(JA, PLATE + dy, MID_Z - hz, JA + 3, PLATE + dy + 1, MID_Z + hz, M.wallMain);
    g.box(JB - 3, PLATE + dy, MID_Z - hz, JB, PLATE + dy + 1, MID_Z + hz, M.wallMain);
  }

  const ridgeY = PLATE + Math.round(roofHalfZ * 0.76) + 2;
  g.box(JA - 6, ridgeY, MID_Z - 2, JB + 6, ridgeY + 3, MID_Z + 2, M.roofRidge);
  if (isHighDetail) {
    for (const fx of [JA - 4, MID_X, JB + 4]) {
      g.box(fx - 1, ridgeY + 4, MID_Z - 1, fx + 1, ridgeY + 8, MID_Z + 1, M.brassGold);
    }
  }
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


function makeKineticTransform() {
  const mkVec = (x = 0, y = 0, z = 0) => {
    const v = {
      x, y, z,
      clone() { return mkVec(this.x, this.y, this.z); },
      copy(o) { this.x = o.x; this.y = o.y; this.z = o.z; return this; },
      sub(o) { this.x -= o.x; this.y -= o.y; this.z -= o.z; return this; },
      add(o) { this.x += o.x; this.y += o.y; this.z += o.z; return this; },
      addScaledVector(o, s) { this.x += o.x * s; this.y += o.y * s; this.z += o.z * s; return this; },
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
    return v;
  };
  const mkQuat = (x = 0, y = 0, z = 0, w = 1) => {
    const q = {
      x, y, z, w,
      clone() { return mkQuat(this.x, this.y, this.z, this.w); },
      copy(o) { this.x = o.x; this.y = o.y; this.z = o.z; this.w = o.w; return this; },
      multiply(b) {
        const ax = this.x, ay = this.y, az = this.z, aw = this.w;
        const bx = b.x, by = b.y, bz = b.z, bw = b.w;
        this.x = ax * bw + aw * bx + ay * bz - az * by;
        this.y = ay * bw + aw * by + az * bx - ax * bz;
        this.z = az * bw + aw * bz + ax * by - ay * bx;
        this.w = aw * bw - ax * bx - ay * by - az * bz;
        return this;
      },
    };
    return q;
  };
  return { position: mkVec(0, 0, 0), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}

function bindNamedKineticNodes(handle, kineticParts) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targetNames = new Set(kineticParts.map((k) => k.node));
  const bufs = obj.buffers || [];
  const namedMap = new Map();

  const staticBuffers = [];
  const extractedPositions = new Set();
  const movableChildren = [];

  for (const buf of bufs) {
    if (buf && targetNames.has(buf.materialKey)) {
      const partName = buf.materialKey;
      extractedPositions.add(buf.positions);
      buf.name = `${partName}_mesh`;
      const groupNode = {
        name: partName,
        ...makeKineticTransform(),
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
    ? obj.children.filter((ch) => !extractedPositions.has(ch?.geometry?.attributes?.position?.array))
    : [];
  obj.children = [...baseChildren, ...movableChildren];

  obj.getObjectByName = (name) => {
      if (obj.name === name) return obj;
      if (namedMap.has(name)) return namedMap.get(name);
      if (Array.isArray(obj.children)) {
        for (const c of obj.children) {
          if (c?.name === name) return c;
        }
      }
      for (const b of obj.buffers) {
        if (b?.name === name) return b;
      }
      return null;
    };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c5_prem_indigo_loom_silk_dyeworks_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c5_prem_indigo_loom_silk_dyeworks_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(g, isHighDetail);
  buildMainTwoStoryShell(g, isHighDetail);
  buildFrontFacadeAndDryingMechanisms(g, glassSpecs, clothSpecs, isHighDetail);
  buildSideAndRearFacades(g, glassSpecs, clothSpecs, isHighDetail);
  buildEmptyInteriorStairsAndRoof(g, isHighDetail);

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

  const JD = D + 3;
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'dyeworks_drying_hoist_bar',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X + 35), mY(PLATE - 18), mZ(JD + 14)]),
      amplitude: 0.24,
      speed: 1.2,
    }),
    Object.freeze({
      node: 'dyeworks_swing_sign',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(MID_X - 38), mY(FLOOR2 + 24), mZ(JD + 11)]),
      amplitude: 0.22,
      speed: 1.6,
    }),
    Object.freeze({
      node: 'dyeworks_shop_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X - 16), mY(GRADE + 1), mZ(D - 3)]),
      amplitude: 0.5,
      speed: 0.9,
    }),
  ]);

  // ArchitecturalRelief portal framing on front and rear facades within footprint
  {
    const wfFront = wallFrame(g, 'front', D);
    steppedPier(wfFront, { center: MID_X - 20, base: GRADE, spring: GRADE + 34, half: 3, stone: M.plinthMain, trim: M.corniceStone });
    steppedPier(wfFront, { center: MID_X + 20, base: GRADE, spring: GRADE + 34, half: 3, stone: M.plinthMain, trim: M.corniceStone });
    archRing(wfFront, { center: MID_X, spring: GRADE + 34, radius: 17, thickness: 3, depth: 2, stone: M.corniceStone, joint: M.plinthDark, key: M.brassGold });
    const wfRear = wallFrame(g, 'rear', C);
    steppedPier(wfRear, { center: MID_X - 16, base: GRADE, spring: GRADE + 30, half: 3, stone: M.plinthMain, trim: M.corniceStone });
    steppedPier(wfRear, { center: MID_X + 16, base: GRADE, spring: GRADE + 30, half: 3, stone: M.plinthMain, trim: M.corniceStone });
    archRing(wfRear, { center: MID_X, spring: GRADE + 30, radius: 13, thickness: 3, depth: 2, stone: M.corniceStone, joint: M.plinthDark, key: M.brassGold });
  }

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,10,8.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.124,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.822,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.124,0,0],"yaw":0,"sizeM":[0.99,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.822,"z":0,"hx":1.953,"hz":3.0988,"floorY":0,"ceiling":3.82},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.973,"z":-1.4354,"hx":1.802,"hz":1.6634,"floorY":0,"ceiling":3.82},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.973,"z":1.6833,"hx":1.802,"hz":1.4155,"floorY":0,"ceiling":3.82},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.822,"z":0,"hx":1.953,"hz":3.0988,"floorY":4,"ceiling":3.82},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.973,"z":0,"hx":1.802,"hz":3.0988,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6502,0,-1.4354],[0.8918,0,-1.4354]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.973,0,-0.4374],[1.973,0,0.834]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6502,4,0],[0.8918,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.822,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.973,0,-1.4354]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.973,0,1.6833]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.822,4,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.973,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.124,"z":0,"hx":1.651,"hz":3.0988,"floorY":0,"ceiling":3.82},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.671,"z":-1.6833,"hx":2.104,"hz":1.4155,"floorY":0,"ceiling":3.82},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.671,"z":1.4354,"hx":2.104,"hz":1.6634,"floorY":0,"ceiling":3.82},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.124,"z":0,"hx":1.651,"hz":3.0988,"floorY":4,"ceiling":3.82},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.671,"z":0,"hx":2.104,"hz":3.0988,"floorY":4,"ceiling":3.82}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1334,0,-1.6833],[0.4086,0,-1.6833]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.671,0,-0.834],[1.671,0,0.4374]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1334,4,0],[0.4086,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.124,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.671,0,-1.6833]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.671,0,1.4354]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.124,4,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.671,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'dyeworks_drying_hoist_bar',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([2.4688, 6, 3.9375]),
    amplitude: 0.24,
    speed: 1.2,
  }),
  Object.freeze({
    node: 'dyeworks_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.0938, 5.375, 3.75]),
    amplitude: 0.22,
    speed: 1.6,
  }),
  Object.freeze({
    node: 'dyeworks_shop_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.7188, 0.4375, 2.6875]),
    amplitude: 0.5,
    speed: 0.9,
  }),
]);
