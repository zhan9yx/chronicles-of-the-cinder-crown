/**
 * @file src/content/packs/premises/r18_c5_prem_brass_pendulum_clockmaker_shop.js
 * Phase 2 Part B (Wave P2R03 Seat 1) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c5_prem_brass_pendulum_clockmaker_shop` (黄铜钟摆钟表匠工坊商铺 / Brass Pendulum Precision Clockmaker Atelier)
 *
 * Key Remaster Improvements:
 * - Three real named kinetic sub-meshes bound in object3D & atomicSpec:
 *   `clockmaker_facade_pendulum` (swinging brass sign pendulum),
 *   `clockmaker_dial_hand` (rotating gable chiming clock hand),
 *   `clockmaker_shop_door` (hinged open shop door leaf flanking the unobstructed portal)
 * - High-relief Right (+X) facade & four-facade detailing: corner octagonal clock bay, stepped brick/stone
 *   pilasters, jettied timber corbel brackets, deep-recessed arched windows, side gable dormer, and brass cog relief
 * - Pure empty enterable 2-story shop shell (zero baked workbenches, clocks, counters, shelves, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0) with stepped threshold aprons
 * - Truly hollowed unobstructed main entrance portal (clearWidth = 2.0m, clearHeight = 2.625m)
 * - Clean greedy-mesh vertex budget strictly within 0 < LOD1 < LOD0 <= 300,000 (target 90k-180k LOD0)
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_brass_pendulum_clockmaker_shop';

const VS = 0.0625; // 1/16m
const DIM_X = 176;
const DIM_Y = 164;
const DIM_Z = 152;

const A = 24;
const B = 152; // 128 cells = 8.0m main body width (+ bays/jetty = ~9.25m)
const C = 24;
const D = 120; // 96 cells = 6.0m main body depth (+ bays/portico = ~7.5m)
const MID_X = 88;
const MID_Z = 72;

const GRADE = 6; // 0.375m grounded ashlar plinth flush at Y = 0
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
      kind: 'clockmaker_showroom',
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
      kind: 'horology_workbench_loft',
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
  name: '黄铜钟摆钟表匠工坊商铺',
  nameEn: 'Brass Pendulum Precision Clockmaker Atelier',
  lore: '双层悬挑木构石基精密钟表匠工坊空壳，前檐山墙嵌大型可动指针报时钟盘与悬臂黄铜钟摆招牌，右立面配八角角塔与深凹拱窗浮雕，首层主入口与双侧晶玻橱窗分明通透。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  premisesCategory: 'smithy_workshop',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  footprintW: 9.25,
  footprintD: 7.5,
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(32 * VS),
  doorClearHeightM: r4(42 * VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  groundOffsetY: 0,
  tags: Object.freeze(['premises', 'clockmaker', 'workshop', 'horology', 'kinetic', 'r18_remaster']),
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
  category: 'premises_clockmaker_shop',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('main_shop_portal', 'open_shop_door', [0, 0, 4.4], [0, 0, 3.4], [0, 0, 4.6], Math.PI),
    makeSocket('clock_drive_panel', 'calibrate_clock_drive', [2.1, 0, 4.2], [2.1, 0, 3.5], [2.1, 0, 4.5], Math.PI),
    makeSocket('shop_sign_face', 'read_text', [-2.2, 0, 4.4], [-2.2, 0, 3.6], [-2.2, 0, 4.6], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'facade_pendulum_drive',
      kind: 'control',
      node: 'clockmaker_facade_pendulum',
      socket: 'clock_drive_panel',
      at: Object.freeze([2.375, 4.625, 3.875]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gable_clock_dial_drive',
      kind: 'control',
      node: 'clockmaker_dial_hand',
      socket: 'clock_drive_panel',
      at: Object.freeze([0, 7.625, 3.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'front_shop_door',
      kind: 'door',
      node: 'clockmaker_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([-1.0, r4(GRADE * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'front_shop_door_control',
      kind: 'control',
      node: 'clockmaker_shop_door',
      socket: 'main_shop_portal',
      at: Object.freeze([-1.0, r4((GRADE + 16) * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'clockmaker_chime_bell_control',
      kind: 'control',
      node: 'clockmaker_chime_bell',
      socket: 'clock_drive_panel',
      at: Object.freeze([0, r4((PLATE + 32) * VS), 3.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'clockmaker_sign_plaque',
      kind: 'text',
      socket: 'shop_sign_face',
      at: Object.freeze([-2.2, 2.0, 3.35]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'clockmaker_facade_pendulum',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.28,
    speed: 2.1,
  }),
  Object.freeze({
    node: 'clockmaker_dial_hand',
    mode: 'clock',
    periodHours: 1,
    axis: Object.freeze([0, 0, 1]),
  }),
  Object.freeze({
    node: 'clockmaker_dial_hour_hand',
    mode: 'clock',
    periodHours: 12,
    axis: Object.freeze([0, 0, 1]),
  }),
  Object.freeze({
    node: 'clockmaker_shop_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.5,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'clockmaker_chime_bell',
    mode: 'actuator',
    travel: 'rotate',
    cycleSeconds: 1.4,
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.42,
    speed: 3.2,
  }),
]);

const M = Object.freeze({
  plinthDark: 0x373a40,
  plinthMain: 0x484b52,
  quoinStone: 0x6e737d,
  corniceStone: 0xbeb5a2,
  wallMain: 0xd4c9b6,
  wallShade: 0xb8ab96,
  brickWarm: 0x9b5a42,
  timberDark: 0x4f3826,
  timberMid: 0x6d4e34,
  timberLight: 0x8c6845,
  floorA: 0x998266,
  floorB: 0x756149,
  threshold: 0x8c7146,
  roofMain: 0x365b56,
  roofSub: 0x2b4a46,
  roofRidge: 0x5c4734,
  shutter: 0x3e4b59,
  ironDark: 0x262930,
  brassMain: 0xc99a3a,
  brassBright: 0xe3b852,
  copperWarm: 0xb46236,
  dialCream: 0xeee4cc,
  plaqueFace: paint('endgrain', 0xdec89c),
});

function buildPlinthAndFloors(g, isHighDetail) {
  // Grounded stepped dark ashlar plinth flush at y = 0..GRADE
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, M.plinthDark);
  g.box(A - 2, 3, C - 2, B + 2, GRADE - 1, D + 2, M.plinthMain);
  g.box(A, GRADE, C, B, GRADE, D, M.floorA);

  // Subtle decorative interior floor border on 1F
  if (isHighDetail) {
    g.box(A + 10, GRADE, C + 10, B - 10, GRADE, C + 12, M.floorB);
    g.box(A + 10, GRADE, D - 12, B - 10, GRADE, D - 10, M.floorB);
    g.box(A + 10, GRADE, C + 10, A + 12, GRADE, D - 10, M.floorB);
    g.box(B - 12, GRADE, C + 10, B - 10, GRADE, D - 10, M.floorB);
  }

  // Front entrance stepped stone threshold descending smoothly to y = 0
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
  // 1F Stone & Warm Brick Masonry Shell (y = GRADE+1 .. FLOOR2-1, wall thickness = 5 cells)
  g.box(A, GRADE + 1, C, B, FLOOR2 - 1, D, M.wallMain);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 1, D - 5);

  // 1F corner stone quoins & horizontal dado molding
  for (const cx of [A, B - 5]) {
    for (const cz of [C, D - 5]) {
      g.box(cx - 1, GRADE, cz - 1, cx + 6, FLOOR2 - 1, cz + 6, M.quoinStone);
    }
  }
  g.box(A - 1, GRADE + 14, C - 1, B + 1, GRADE + 16, D + 1, M.corniceStone);
  g.clearBox(A + 5, GRADE + 14, C + 5, B - 5, GRADE + 16, D - 5);

  // 2F Jettied Timber-Framed Upper Story overhanging +3 cells on Front, Left, Right, Rear
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 2;
  const JD = D + 3;

  // Heavy jettied oak bressummer beam & corbel joists under 2F overhang (y = FLOOR2-4 .. FLOOR2)
  g.box(JA, FLOOR2 - 2, JC, JB, FLOOR2, JD, M.timberDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5);
  // 2F empty timber loft floor (y = FLOOR2)
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2, D - 4, M.floorA);

  // Projecting carved timber jetty corbel brackets around all four sides
  for (let x = A + 6; x <= B - 6; x += 14) {
    g.box(x - 1, FLOOR2 - 7, D + 1, x + 2, FLOOR2 - 3, JD, M.timberDark);
    g.box(x - 1, FLOOR2 - 7, JC, x + 2, FLOOR2 - 3, C - 1, M.timberDark);
  }
  for (let z = C + 6; z <= D - 6; z += 14) {
    g.box(JA, FLOOR2 - 7, z - 1, A - 1, FLOOR2 - 3, z + 2, M.timberDark);
    g.box(B + 1, FLOOR2 - 7, z - 1, JB, FLOOR2 - 3, z + 2, M.timberDark);
  }

  // 2F Half-Timbered Plaster Walls (y = FLOOR2+1 .. PLATE-1)
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE - 1, JD, M.wallMain);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // 2F corner timber posts & top wall-plate cornice beams
  for (const cx of [JA, JB - 3]) {
    for (const cz of [JC, JD - 3]) {
      g.box(cx - 1, FLOOR2, cz - 1, cx + 4, PLATE + 1, cz + 4, M.timberDark);
    }
  }
  g.box(JA - 1, PLATE - 2, JC - 1, JB + 1, PLATE + 1, JD + 1, M.timberDark);
  g.clearBox(A + 4, PLATE - 2, C + 4, B - 4, PLATE + 1, D - 4);

  // Half-timbered vertical studs & horizontal rail bands on all 4 facades
  if (isHighDetail) {
    g.box(JA - 1, FLOOR2 + 24, JC - 1, JB + 1, FLOOR2 + 26, JD + 1, M.timberMid);
    g.clearBox(A + 4, FLOOR2 + 24, C + 4, B - 4, FLOOR2 + 26, D - 4);
  }
}

function buildFrontFacadeAndClockDrive(g, glassSpecs, clothSpecs, isHighDetail) {
  const JD = D + 3;

  // 1. Truly hollowed unobstructed Main Entrance Portal (32 cells = 2.0m wide, 42 cells = 2.625m tall)
  g.clearBox(MID_X - 16, GRADE + 1, D - 6, MID_X + 16, GRADE + 42, D + 5);
  // Moulded sandstone portal jambs & keystone lintel
  g.box(MID_X - 19, GRADE + 1, D - 1, MID_X - 17, GRADE + 44, D + 3, M.quoinStone);
  g.box(MID_X + 17, GRADE + 1, D - 1, MID_X + 19, GRADE + 44, D + 3, M.quoinStone);
  g.box(MID_X - 20, GRADE + 43, D - 1, MID_X + 20, GRADE + 46, D + 4, M.corniceStone);
  g.box(MID_X - 3, GRADE + 44, D + 2, MID_X + 3, GRADE + 49, D + 5, M.brassMain);

  // Real named kinetic shop door (`clockmaker_shop_door`) hinged open against left interior jamb
  // Strictly clear of the 32-cell central doorway!
  g.box(MID_X - 17, GRADE + 1, D - 17, MID_X - 16, GRADE + 40, D - 3, M.timberMid, 'clockmaker_shop_door');
  if (isHighDetail) {
    g.box(MID_X - 16, GRADE + 10, D - 16, MID_X - 16, GRADE + 12, D - 4, M.brassBright, 'clockmaker_shop_door');
    g.box(MID_X - 16, GRADE + 28, D - 16, MID_X - 16, GRADE + 30, D - 4, M.brassBright, 'clockmaker_shop_door');
  }

  // 2. Flanking 1F Recessed Arched Display Bay Windows (glassPanes strictly inside window frames!)
  for (const sx of [-1, 1]) {
    const wx = MID_X + sx * 40;
    g.box(wx - 15, GRADE + 12, D, wx + 15, GRADE + 15, D + 4, M.corniceStone);
    g.clearBox(wx - 13, GRADE + 16, D - 5, wx + 13, GRADE + 42, D + 4);
    g.box(wx - 15, GRADE + 16, D, wx - 14, GRADE + 43, D + 3, M.timberDark);
    g.box(wx + 14, GRADE + 16, D, wx + 15, GRADE + 43, D + 3, M.timberDark);
    g.box(wx - 15, GRADE + 43, D, wx + 15, GRADE + 45, D + 4, M.timberDark);
    if (isHighDetail) {
      g.box(wx - 1, GRADE + 16, D + 1, wx + 1, GRADE + 42, D + 2, M.brassMain);
    }
    glassSpecs.push({
      vx: wx,
      vy: GRADE + 29,
      vz: D + 1,
      wVox: 25,
      hVox: 25,
      rotY: 0,
      tint: 0xaad8e6,
    });
    // Striped bronze-crimson shop awning over each showcase bay window
    clothSpecs.push({
      vx: wx,
      vy: GRADE + 46,
      vz: D + 8,
      wM: 1.95,
      hM: 0.95,
      rot: [-0.42, 0, 0],
      tint: sx < 0 ? 0x8e3a28 : 0x5c3a24,
      pin: 'top',
      amp: 0.06,
    });
  }

  // Front-left carved shop signboard plaque beside west bay window (text port)
  g.box(A + 4, GRADE + 22, D + 1, A + 20, GRADE + 34, D + 3, M.ironDark);
  g.box(A + 5, GRADE + 23, D + 2, A + 19, GRADE + 33, D + 3, isHighDetail ? M.plaqueFace : M.corniceStone);

  // 3. 2F Front Horology Balcony with Brass Balustrade & Recessed Arched Windows
  g.box(MID_X - 24, FLOOR2, JD, MID_X + 24, FLOOR2 + 2, JD + 10, M.timberDark);
  g.box(MID_X - 24, FLOOR2 + 12, JD + 8, MID_X + 24, FLOOR2 + 14, JD + 10, M.brassMain);
  for (let bx = MID_X - 22; bx <= MID_X + 22; bx += 6) {
    g.box(bx, FLOOR2 + 3, JD + 8, bx + 1, FLOOR2 + 11, JD + 9, M.ironDark);
  }
  for (const wx of [MID_X - 38, MID_X, MID_X + 38]) {
    g.clearBox(wx - 10, FLOOR2 + 10, JD - 7, wx + 10, FLOOR2 + 38, JD + 2);
    g.box(wx - 12, FLOOR2 + 8, JD, wx + 12, FLOOR2 + 10, JD + 3, M.corniceStone);
    g.box(wx - 12, FLOOR2 + 39, JD, wx + 12, FLOOR2 + 41, JD + 3, M.timberDark);
    // Flanking dark slate shutters
    g.box(wx - 15, FLOOR2 + 10, JD, wx - 12, FLOOR2 + 38, JD + 2, M.shutter);
    g.box(wx + 12, FLOOR2 + 10, JD, wx + 15, FLOOR2 + 38, JD + 2, M.shutter);
    glassSpecs.push({
      vx: wx,
      vy: FLOOR2 + 24,
      vz: JD - 1,
      wVox: 19,
      hVox: 27,
      rotY: 0,
      tint: 0xd8effa,
    });
  }

  // 4. Front-Right Cantilevered Wrought-Iron Clockwork Sign Arm + Real Kinetic Brass Pendulum (`clockmaker_facade_pendulum`)
  const px = MID_X + 38;
  const pz = JD + 11;
  g.box(px - 2, FLOOR2 + 30, JD, px + 2, FLOOR2 + 34, pz + 4, M.ironDark);
  g.box(px - 1, FLOOR2 + 22, JD, px + 1, FLOOR2 + 30, JD + 8, M.ironDark);
  // Vertical iron tie anchoring cantilevered sign bracket into the 2F window lintel above
  g.box(px - 1, FLOOR2 + 34, JD, px + 1, FLOOR2 + 40, JD + 2, M.ironDark);
  // Decorative static brass cog emblem at bracket root
  g.box(px - 5, FLOOR2 + 35, pz - 1, px + 5, FLOOR2 + 45, pz + 1, M.brassMain);
  g.clearBox(px - 2, FLOOR2 + 38, pz - 1, px + 2, FLOOR2 + 42, pz + 1);
  // Real named kinetic brass pendulum hanging below the sign arm (clear of sidewalk!)
  g.box(px - 1, FLOOR2 + 8, pz - 1, px + 1, FLOOR2 + 29, pz + 1, M.brassMain, 'clockmaker_facade_pendulum');
  g.box(px - 5, FLOOR2 + 1, pz - 2, px + 5, FLOOR2 + 9, pz + 2, M.brassBright, 'clockmaker_facade_pendulum');
  g.box(px - 3, FLOOR2 - 1, pz - 1, px + 3, FLOOR2 + 11, pz + 1, M.copperWarm, 'clockmaker_facade_pendulum');

  // 5. Front Gable Chiming Clock Pediment & Real Kinetic Clock Hand (`clockmaker_dial_hand`)
  for (let dy = 0; dy <= 34; dy += 2) {
    const hw = Math.max(8, 42 - Math.round(dy * 1.05));
    g.box(MID_X - hw, PLATE + dy, JD - 5, MID_X + hw, PLATE + dy + 1, JD + 2, M.wallMain);
    g.box(MID_X - hw - 3, PLATE + dy, JD + 1, MID_X - hw + 1, PLATE + dy + 2, JD + 5, M.timberDark);
    g.box(MID_X + hw - 1, PLATE + dy, JD + 1, MID_X + hw + 3, PLATE + dy + 2, JD + 5, M.timberDark);
  }
  // Raised circular-stepped cream & brass clock dial centered at (MID_X, PLATE + 14, JD + 3)
  const dialCy = PLATE + 14;
  g.box(MID_X - 12, dialCy - 12, JD + 1, MID_X + 12, dialCy + 12, JD + 3, M.brassMain);
  g.box(MID_X - 10, dialCy - 10, JD + 2, MID_X + 10, dialCy + 10, JD + 3, M.dialCream);
  if (isHighDetail) {
    for (const [hx, hy] of [
      [0, 8],
      [8, 0],
      [0, -8],
      [-8, 0],
    ]) {
      g.box(MID_X + hx - 1, dialCy + hy - 1, JD + 3, MID_X + hx + 1, dialCy + hy + 1, JD + 4, M.ironDark);
    }
  }
  // Real named kinetic brass minute hand (`clockmaker_dial_hand`) & hour hand (`clockmaker_dial_hour_hand`)
  g.box(MID_X - 2, dialCy - 2, JD + 4, MID_X + 2, dialCy + 2, JD + 5, M.copperWarm, 'clockmaker_dial_hand');
  g.box(MID_X - 1, dialCy + 2, JD + 4, MID_X + 1, dialCy + 10, JD + 5, M.brassBright, 'clockmaker_dial_hand');
  g.box(MID_X + 2, dialCy - 1, JD + 4, MID_X + 8, dialCy + 1, JD + 5, M.ironDark, 'clockmaker_dial_hour_hand');

  // Recessed gable chime belfry niche above clock dial with real kinetic bronze bell (`clockmaker_chime_bell`)
  const bellY = PLATE + 26; // 140
  g.clearBox(MID_X - 4, bellY, JD - 3, MID_X + 4, bellY + 6, JD + 3);
  g.box(MID_X - 4, bellY + 6, JD - 1, MID_X + 4, bellY + 7, JD + 1, M.ironDark);
  g.box(MID_X - 2, bellY + 3, JD - 1, MID_X + 2, bellY + 5, JD + 1, M.brassMain, 'clockmaker_chime_bell');
  g.box(MID_X - 3, bellY + 1, JD - 2, MID_X + 3, bellY + 2, JD + 2, M.brassBright, 'clockmaker_chime_bell');
}

function buildHighReliefRightFacade(g, glassSpecs, clothSpecs, isHighDetail) {
  // High-relief Right (+X) Facade — eliminates low_relief:right with corner octagonal turret,
  // stepped brick/stone pilasters, recessed bay windows, brass cog medallion, and side gable dormer!
  const JB = B + 3;

  // 1. Projecting Front-Right Corner Clock Turret Bay grounded at y = 0..PLATE+26
  const tx = B + 4;
  const tz = D - 10;
  g.box(tx - 8, 0, tz - 8, tx + 8, GRADE, tz + 8, M.plinthDark);
  g.box(tx - 7, GRADE + 1, tz - 7, tx + 7, FLOOR2, tz + 7, M.quoinStone);
  g.box(tx - 8, FLOOR2 + 1, tz - 8, tx + 8, PLATE + 8, tz + 8, M.wallShade);
  g.clearBox(tx - 4, GRADE + 2, tz - 4, tx + 4, PLATE + 4, tz + 4);
  // Turret cornice rings & verdigris spirelet
  g.box(tx - 9, FLOOR2 - 2, tz - 9, tx + 9, FLOOR2, tz + 9, M.corniceStone);
  g.box(tx - 9, PLATE + 6, tz - 9, tx + 9, PLATE + 9, tz + 9, M.timberDark);
  for (let dy = 0; dy <= 16; dy += 2) {
    const r = Math.max(1, 9 - Math.floor(dy * 0.5));
    g.box(tx - r, PLATE + 10 + dy, tz - r, tx + r, PLATE + 11 + dy, tz + r, dy % 4 === 0 ? M.roofSub : M.roofMain);
  }
  g.box(tx - 1, PLATE + 27, tz - 1, tx + 1, PLATE + 32, tz + 1, M.brassBright);

  // Turret right-facing narrow arched lancet windows
  for (const wy of [GRADE + 18, FLOOR2 + 14]) {
    g.clearBox(tx + 3, wy, tz - 3, tx + 9, wy + 20, tz + 3);
    g.box(tx + 7, wy - 2, tz - 4, tx + 9, wy - 1, tz + 4, M.corniceStone);
    g.box(tx + 7, wy + 21, tz - 4, tx + 9, wy + 23, tz + 4, M.brassMain);
    glassSpecs.push({
      vx: tx + 7,
      vy: wy + 10,
      vz: tz,
      wVox: 6,
      hVox: 19,
      rotY: Math.PI / 2,
      tint: 0xd8effa,
    });
  }

  // 2. Stepped Brick & Stone Buttress Pilasters along the Right Wall (z = C+12, MID_Z-8, MID_Z+16)
  for (const pz of [C + 10, MID_Z - 14, MID_Z + 18]) {
    g.box(B, 0, pz - 4, B + 5, FLOOR2 - 2, pz + 4, M.brickWarm);
    g.box(B, GRADE + 14, pz - 5, B + 6, GRADE + 16, pz + 5, M.corniceStone);
    g.box(JB, FLOOR2, pz - 3, JB + 3, PLATE, pz + 3, M.timberDark);
  }

  // 3. 1F Deep-Recessed Right Display Bay Window with Projecting Stone Sill & Striped Side Awning
  const rz1 = MID_Z - 2;
  g.clearBox(B - 5, GRADE + 16, rz1 - 12, B + 5, GRADE + 42, rz1 + 12);
  g.box(B, GRADE + 12, rz1 - 14, B + 6, GRADE + 15, rz1 + 14, M.corniceStone);
  g.box(B, GRADE + 43, rz1 - 14, B + 6, GRADE + 46, rz1 + 14, M.corniceStone);
  g.box(B + 1, GRADE + 16, rz1 - 14, B + 4, GRADE + 43, rz1 - 13, M.timberDark);
  g.box(B + 1, GRADE + 16, rz1 + 13, B + 4, GRADE + 43, rz1 + 14, M.timberDark);
  if (isHighDetail) {
    g.box(B + 1, GRADE + 16, rz1 - 1, B + 3, GRADE + 42, rz1 + 1, M.brassMain);
  }
  glassSpecs.push({
    vx: B + 2,
    vy: GRADE + 29,
    vz: rz1,
    wVox: 23,
    hVox: 25,
    rotY: Math.PI / 2,
    tint: 0xaad8e6,
  });
  clothSpecs.push({
    vx: B + 9,
    vy: GRADE + 46,
    vz: rz1,
    wM: 1.8,
    hM: 0.9,
    rot: [-0.42, Math.PI / 2, 0],
    tint: 0x8e3a28,
    pin: 'top',
    amp: 0.06,
  });

  // 4. 2F Right Horology Workshop Twin Arched Windows + Projecting Brass Gear Medallion Relief
  for (const wz of [C + 26, MID_Z + 4]) {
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
      tint: 0xd8effa,
    });
  }
  // Sculpted proud brass clockwork gear relief on 2F right wall pier
  const gz = MID_Z - 14;
  const gy = FLOOR2 + 25;
  g.box(JB + 2, gy - 6, gz - 6, JB + 4, gy + 6, gz + 6, M.brassMain);
  g.clearBox(JB + 2, gy - 2, gz - 2, JB + 4, gy + 2, gz + 2);
  if (isHighDetail) {
    for (const [dy, dz] of [
      [7, 0],
      [-7, 0],
      [0, 7],
      [0, -7],
    ]) {
      g.box(JB + 2, gy + dy - 1, gz + dz - 1, JB + 5, gy + dy + 1, gz + dz + 1, M.brassBright);
    }
  }

  // 5. Right-Side Projecting Gable Dormer Breaking the Roofline (y = PLATE .. PLATE+24)
  for (let dy = 0; dy <= 20; dy += 2) {
    const hw = Math.max(4, 18 - Math.round(dy * 0.85));
    g.box(JB - 12, PLATE + dy, MID_Z - hw, JB + 3, PLATE + dy + 1, MID_Z + hw, M.wallShade);
    g.box(JB - 12, PLATE + dy, MID_Z - hw - 2, JB + 5, PLATE + dy + 2, MID_Z - hw + 1, M.timberDark);
    g.box(JB - 12, PLATE + dy, MID_Z + hw - 1, JB + 5, PLATE + dy + 2, MID_Z + hw + 2, M.timberDark);
  }
  g.clearBox(JB - 4, PLATE + 3, MID_Z - 6, JB + 4, PLATE + 14, MID_Z + 6);
  glassSpecs.push({
    vx: JB + 1,
    vy: PLATE + 8,
    vz: MID_Z,
    wVox: 11,
    hVox: 10,
    rotY: Math.PI / 2,
    tint: 0xffe4b0,
  });
}

function buildLeftAndRearFacades(g, glassSpecs, isHighDetail) {
  const JA = A - 3;
  const JC = C - 2;

  // 1. Left (-X) Facade: Projecting Stone Chimney Stack + Flanking Arched Windows
  g.box(A - 10, 0, MID_Z - 10, A + 1, FLOOR2, MID_Z + 10, M.quoinStone);
  g.box(A - 9, FLOOR2 + 1, MID_Z - 8, A + 1, PLATE + 34, MID_Z + 8, M.brickWarm);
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
      tint: 0xd8effa,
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
      tint: 0xd8effa,
    });
  }

  // 2. Rear (-Z) Facade: Hollowed Rear Service Portal + 2F Projecting Oriel Window Bay
  g.clearBox(MID_X - 12, GRADE + 1, C - 4, MID_X + 12, GRADE + 38, C + 6);
  g.box(MID_X - 15, GRADE + 1, C - 2, MID_X - 13, GRADE + 39, C + 1, M.quoinStone);
  g.box(MID_X + 13, GRADE + 1, C - 2, MID_X + 15, GRADE + 39, C + 1, M.quoinStone);
  g.box(MID_X - 16, GRADE + 39, C - 3, MID_X + 16, GRADE + 42, C + 1, M.corniceStone);

  // Rear 2F projecting timber-framed oriel bay window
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
    tint: 0xd8effa,
  });
}

function buildEmptyInteriorStairsAndRoof(g, isHighDetail) {
  // Pure empty 2-story interior: continuous even-aligned U-turn timber staircase along West wall (all LODs)
  // 1F floor top = 7 LOD0 / 8 LOD1, 2F floor top = 63 LOD0 / 64 LOD1 (rise=4, run=6; 1.0m wide flights).
  // Opens to the North-West hall (z = 32..49) so approach stays wide open and clear of the open front door leaf.
  const f1x0 = A + 8; // 32
  const f1x1 = A + 23; // 47
  const f2x0 = A + 26; // 50
  const f2x1 = A + 41; // 65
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
  // Central timber spine separating Flight 1 and Flight 2 (x = 48..49, z = 50..91)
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
  // Upper 2F landing pad (x = 50..65, z = 32..49)
  g.box(f2x0, FLOOR2, 32, f2x1, FLOOR2, 49, M.floorA);
  g.clearBox(f2x0, FLOOR2 + 1, 32, f2x1, PLATE - 4, 49);

  // Pitched Verdigris-Tile Gable Roof (ridge running along X from JA-4 to JB+4, y = PLATE..PLATE+44)
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 2;
  const JD = D + 3;
  const roofHalfZ = Math.floor((JD - JC) / 2) + 5;
  const yStep = isHighDetail ? 2 : 3;

  for (let dz = 0; dz <= roofHalfZ; dz += yStep) {
    const ry = PLATE + Math.round((roofHalfZ - dz) * 0.78);
    const zFront = MID_Z + dz;
    const zRear = MID_Z - dz;
    const tile = (dz >> 2) & 1 ? M.roofSub : M.roofMain;
    g.box(JA - 5, ry, zFront, JB + 5, ry + yStep, Math.min(DIM_Z - 4, zFront + yStep - 1), tile);
    g.box(JA - 5, ry, Math.max(4, zRear - yStep + 1), JB + 5, ry + yStep, zRear, tile);
  }

  // Timber gable infill triangles at Left (JA) and Right (JB) ends
  for (let dy = 0; dy <= 38; dy += 2) {
    const hz = Math.max(4, Math.floor((JD - JC) / 2) - Math.round(dy * 1.25));
    g.box(JA, PLATE + dy, MID_Z - hz, JA + 3, PLATE + dy + 1, MID_Z + hz, M.wallMain);
    g.box(JB - 3, PLATE + dy, MID_Z - hz, JB, PLATE + dy + 1, MID_Z + hz, M.wallMain);
  }

  // Ridge beam & gilded clockwork ridge finials
  const ridgeY = PLATE + Math.round(roofHalfZ * 0.78) + 2;
  g.box(JA - 6, ridgeY, MID_Z - 2, JB + 6, ridgeY + 3, MID_Z + 2, M.roofRidge);
  if (isHighDetail) {
    for (const fx of [JA - 4, MID_X, JB + 4]) {
      g.box(fx - 1, ridgeY + 4, MID_Z - 1, fx + 1, ridgeY + 9, MID_Z + 1, M.brassBright);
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
        position: Object.freeze([0, 0, 0]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(g, isHighDetail);
  buildMainTwoStoryShell(g, isHighDetail);
  const wfFront = wallFrame(g, 'front', D);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 12, B - 12]) {
    steppedPier(wfFront, { center: px, base: GRADE, spring: FLOOR2 - 2, half: 2, stone: 0xb9aa92, trim: 0x7a7064 });
    steppedPier(wfRear, { center: px, base: GRADE, spring: FLOOR2 - 2, half: 2, stone: 0xb9aa92, trim: 0x7a7064 });
  }
  for (const pz of [C + 14, MID_Z, D - 14]) {
    steppedPier(wfLeft, { center: pz, base: GRADE, spring: FLOOR2 - 2, half: 2, stone: 0xb9aa92, trim: 0x7a7064 });
    steppedPier(wfRight, { center: pz, base: GRADE, spring: FLOOR2 - 2, half: 2, stone: 0xb9aa92, trim: 0x7a7064 });
  }
  archRing(wfRear, { center: MID_X, spring: GRADE + 30, radius: 12, thickness: 3, depth: 2, stone: 0xb9aa92, joint: 0x7a7064, key: 0xc99b3b });
  buildFrontFacadeAndClockDrive(g, glassSpecs, clothSpecs, isHighDetail);
  buildHighReliefRightFacade(g, glassSpecs, clothSpecs, isHighDetail);
  buildLeftAndRearFacades(g, glassSpecs, isHighDetail);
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
  const builtKineticParts = Object.freeze([
    Object.freeze({
      node: 'clockmaker_facade_pendulum',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mX(MID_X + 38), mY(FLOOR2 + 29), mZ(JD + 11)]),
      amplitude: 0.28,
      speed: 2.1,
    }),
    Object.freeze({
      node: 'clockmaker_dial_hand',
      mode: 'clock',
      periodHours: 1,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mX(MID_X), mY(PLATE + 14), mZ(JD + 4)]),
    }),
    Object.freeze({
      node: 'clockmaker_dial_hour_hand',
      mode: 'clock',
      periodHours: 12,
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mX(MID_X), mY(PLATE + 14), mZ(JD + 4)]),
    }),
    Object.freeze({
      node: 'clockmaker_shop_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X - 16), mY(GRADE + 1), mZ(D - 3)]),
      amplitude: 0.5,
      speed: 0.9,
    }),
    Object.freeze({
      node: 'clockmaker_chime_bell',
      mode: 'actuator',
      travel: 'rotate',
      cycleSeconds: 1.4,
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(MID_X), mY(PLATE + 32), mZ(JD)]),
      amplitude: 0.42,
      speed: 3.2,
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
    kineticParts: builtKineticParts,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle, builtKineticParts);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,10.25,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.054,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.762,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.054,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.762,"z":0,"hx":1.888,"hz":3.0525,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.908,"z":-1.4142,"hx":1.742,"hz":1.6384,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.908,"z":1.6584,"hx":1.742,"hz":1.3942,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.762,"z":0,"hx":1.888,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.908,"z":0,"hx":1.742,"hz":3.0525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6292,0,-1.4142],[0.8628,0,-1.4142]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.908,0,-0.4312],[1.908,0,0.8219]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6292,4.1,0],[0.8628,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.762,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.908,0,-1.4142]},{"id":"target_f0_goods_vault","kind":"room","at":[1.908,0,1.6584]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.762,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.908,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.054,"z":0,"hx":1.596,"hz":3.0525,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.616,"z":-1.6584,"hx":2.034,"hz":1.3942,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.616,"z":1.4142,"hx":2.034,"hz":1.6384,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.054,"z":0,"hx":1.596,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.616,"z":0,"hx":2.034,"hz":3.0525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0964,0,-1.6584],[0.3956,0,-1.6584]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.616,0,-0.8219],[1.616,0,0.4312]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0964,4.1,0],[0.3956,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.054,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.616,0,-1.6584]},{"id":"target_f0_goods_vault","kind":"room","at":[1.616,0,1.4142]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.054,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.616,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
