/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/r18_c6_guild_carpenter_sawmill_yard.js
 * Phase 2 Part B (Wave P2R04 Seat 4) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c6_guild_carpenter_sawmill_yard` (木匠公会锯木场 / Carpenter Sawmill Yard)
 *
 * Key Remaster Improvements:
 * - Zero legacy `waterFeatures` (dry masonry millrace wheel-pit & elevated timber headrace flume)
 * - Three real named kinetic sub-meshes bound in object3D & atomicSpec:
 *   `sawmill_drive_waterwheel` (3.0m diameter spoked oak-and-iron waterwheel on left flank),
 *   `sawmill_carriage_hoist` (overhead cantilevered log-carriage gantry hoist frame),
 *   `sawmill_yard_gate_door` (hinged open iron-strapped timber workshop gate flanking the portal)
 * - Wide truly hollowed unobstructed main sawmill portal (clearWidth = 2.5m, clearHeight = 2.875m)
 *   and rear log-delivery portal (clearWidth = 2.0m, clearHeight = 2.5m) with zero blockage
 * - Four-facade heavy timber-truss relief: double-eave front porch canopy, left masonry millrace
 *   & waterwheel, right empty cantilevered timber-shed wing, and rear hoist gable
 * - Pure empty enterable 2-story workshop shell (zero baked lumber stacks, logs, or workbenches)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), LOD0 strictly within 80k-200k
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_carpenter_sawmill_yard';

const VS = 0.0625; // 1/16m
const DIM_X = 192;
const DIM_Y = 160;
const DIM_Z = 156;

const A = 36;
const B = 156; // 120 cells = 7.5m main workshop width (+ waterwheel left + timber shed right = ~11.2m)
const C = 24;
const D = 120; // 96 cells = 6.0m main workshop depth (+ front porch canopy = ~8.0m)
const MID_X = 96;
const MID_Z = 72;

const GRADE = 6; // 0.375m grounded mossy-ashlar plinth flush at Y = 0
const FLOOR2 = 64; // Story 1 height = 58 * 0.0625 = 3.625m
const PLATE = 114; // Story 2 height = 50 * 0.0625 = 3.125m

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
    id: 'main_sawmill_portal',
    face: 'front',
    clearWidthM: r4(40 * VS),
    clearHeightM: r4(46 * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'rear_log_delivery_portal',
    face: 'rear',
    clearWidthM: r4(32 * VS),
    clearHeightM: r4(40 * VS),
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
      kind: 'sawmill_planing_hall',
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
      kind: 'joinery_loft',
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
      id: 'stair_rear_right_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4((B - 16 - MID_X) * VS),
      z: r4((C + 20 - MID_Z) * VS),
      widthM: r4(16 * VS),
      runM: r4(44 * VS),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_sawmill_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((D - MID_Z) * VS),
      clearWidthM: r4(40 * VS),
      clearHeightM: r4(46 * VS),
    }),
    Object.freeze({
      id: 'rear_log_delivery_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((C - MID_Z) * VS),
      clearWidthM: r4(32 * VS),
      clearHeightM: r4(40 * VS),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c6_guild_and_frontier_halls',
  name: '木匠公会锯木场',
  nameEn: 'Carpenter Sawmill Yard',
  lore: '重型木构桁架与苔石基座筑起的双层木匠公会锯木工坊空壳，左翼石砌水车槽配可动巨型木制驱动水轮，前檐重檐敞棚悬置可动吊木往复滑车，右翼附通透木柱晾木敞棚，主入口宽阔无阻便于原木车进出。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  polityId: 'concord_emerald_bough',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  footprintW: 11.2,
  footprintD: 8.0,
  wallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(40 * VS),
  doorClearHeightM: r4(46 * VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  groundOffsetY: 0,
  tags: Object.freeze(['buildings_civic', 'carpenter', 'sawmill', 'waterwheel', 'kinetic', 'r18_remaster']),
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
  category: 'guild_carpenter_sawmill',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('main_sawmill_portal', 'open_sawmill_gate', [0, 0, 5.1], [0, 0, 4.0], [0, 0, 5.4], Math.PI),
    makeSocket('millrace_clutch_lever', 'engage_waterwheel_clutch', [-5.4, 0, 0], [-4.5, 0, 0], [-5.7, 0, 0], Math.PI / 2),
    makeSocket('sawmill_gantry_winch', 'operate_carriage_hoist', [0, 0, 4.7], [0, 0, 3.8], [0, 0, 5.0], Math.PI),
    makeSocket('sawmill_sign_face', 'read_text', [-2.6, 0, 4.8], [-2.6, 0, 4.0], [-2.6, 0, 5.1], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'waterwheel_clutch_control',
      kind: 'control',
      node: 'sawmill_drive_waterwheel',
      socket: 'millrace_clutch_lever',
      at: Object.freeze([-4.625, 2.25, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'carriage_hoist_control',
      kind: 'control',
      node: 'sawmill_carriage_hoist',
      socket: 'sawmill_gantry_winch',
      at: Object.freeze([0, 6.25, 4.25]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_sawmill_door',
      kind: 'door',
      node: 'sawmill_yard_gate_door',
      socket: 'main_sawmill_portal',
      at: Object.freeze([-1.25, r4(GRADE * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'main_sawmill_door_control',
      kind: 'control',
      node: 'sawmill_yard_gate_door',
      socket: 'main_sawmill_portal',
      at: Object.freeze([-1.25, r4(GRADE * VS), 3.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guild_sawmill_signboard',
      kind: 'text',
      socket: 'sawmill_sign_face',
      at: Object.freeze([-2.6, 2.1, 3.75]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const M = Object.freeze({
  plinthDark: 0x474c44,
  plinthMain: 0x5c6158,
  quoinStone: 0x878c81,
  corniceStone: 0xbcb5a2,
  wallMain: 0xd9c6a5,
  wallShade: 0xbdab8a,
  timberDark: 0x63452c,
  timberMid: 0x855a35,
  timberLight: 0xb88652,
  floorA: 0xc29e6e,
  floorB: 0x9c7b50,
  threshold: 0x70756b,
  roofMain: 0x54634e,
  roofSub: 0x677860,
  roofRidge: 0x917d58,
  shutter: 0x486e52,
  ironDark: 0x30332e,
  brassGold: 0xd9a866,
  plaqueFace: paint('endgrain', 0xe2cca2),
});

function buildPlinthAndFloors(g, isHighDetail) {
  // Grounded stepped mossy-stone plinth flush at y = 0..GRADE
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, M.plinthDark);
  g.box(A - 2, 3, C - 2, B + 2, GRADE - 1, D + 2, M.plinthMain);
  g.box(A, GRADE, C, B, GRADE, D, M.floorA);

  if (isHighDetail) {
    g.box(A + 10, GRADE, C + 10, B - 10, GRADE, C + 12, M.floorB);
    g.box(A + 10, GRADE, D - 12, B - 10, GRADE, D - 10, M.floorB);
  }

  // Wide front log-cart entry apron descending smoothly to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = D + 4 + (GRADE - s) * 2;
    g.box(MID_X - 24, 0, D + 2, MID_X + 24, s + 1, zExt, M.threshold);
  }
  // Rear delivery ramp apron descending to y = 0
  for (let s = 0; s < GRADE; s += 2) {
    const zExt = C - 4 - (GRADE - s) * 2;
    g.box(MID_X - 20, 0, zExt, MID_X + 20, s + 1, C - 2, M.threshold);
  }
}

function buildMainTimberWorkshopShell(g, isHighDetail) {
  // 1F Stone & Timber-Framed Workshop Shell (y = GRADE+1 .. FLOOR2-1)
  g.box(A, GRADE + 1, C, B, FLOOR2 - 1, D, M.wallMain);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 1, D - 5);

  // Corner stone quoins & timber sill beam
  for (const cx of [A, B - 5]) {
    for (const cz of [C, D - 5]) {
      g.box(cx - 1, GRADE, cz - 1, cx + 6, FLOOR2 - 1, cz + 6, M.quoinStone);
    }
  }
  // ArchitecturalRelief pilasters flanking front and rear workshop facades (zero footprint expansion)
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [MID_X - 24, MID_X + 24]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: M.quoinStone, trim: M.corniceStone });
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: M.quoinStone, trim: M.corniceStone });
  }
  g.box(A - 1, GRADE + 14, C - 1, B + 1, GRADE + 16, D + 1, M.corniceStone);
  g.clearBox(A + 5, GRADE + 14, C + 5, B - 5, GRADE + 16, D - 5);

  // 2F Timber-Framed Joinery Loft with slight overhang (+2 cells)
  const JA = A - 2;
  const JB = B + 2;
  const JC = C - 2;
  const JD = D + 2;

  g.box(JA, FLOOR2 - 2, JC, JB, FLOOR2, JD, M.timberDark);
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5);
  // 2F empty timber loft floor
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2, D - 4, M.floorA);

  // Exposed timber corbel joists around perimeter
  for (let x = A + 8; x <= B - 8; x += 14) {
    g.box(x - 1, FLOOR2 - 6, D + 1, x + 2, FLOOR2 - 3, JD + 1, M.timberDark);
    g.box(x - 1, FLOOR2 - 6, JC - 1, x + 2, FLOOR2 - 3, C - 1, M.timberDark);
  }
  for (let z = C + 8; z <= D - 8; z += 14) {
    g.box(JA - 1, FLOOR2 - 6, z - 1, A - 1, FLOOR2 - 3, z + 2, M.timberDark);
    g.box(B + 1, FLOOR2 - 6, z - 1, JB + 1, FLOOR2 - 3, z + 2, M.timberDark);
  }

  // 2F Walls (y = FLOOR2+1 .. PLATE-1)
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

function buildFrontPorchCanopyAndHoist(g, glassSpecs, clothSpecs, isHighDetail) {
  const JD = D + 2;
  const porchZ = D + 24;

  // 1. Wide Truly Hollowed Unobstructed Main Sawmill Portal (40 cells = 2.5m wide, 46 cells = 2.875m tall)
  g.clearBox(MID_X - 20, GRADE + 1, D - 6, MID_X + 20, GRADE + 46, D + 5);
  g.box(MID_X - 23, GRADE + 1, D - 1, MID_X - 21, GRADE + 48, D + 3, M.timberDark);
  g.box(MID_X + 21, GRADE + 1, D - 1, MID_X + 23, GRADE + 48, D + 3, M.timberDark);
  g.box(MID_X - 24, GRADE + 47, D - 1, MID_X + 24, GRADE + 51, D + 4, M.timberDark);

  // Real named kinetic iron-strapped timber barn gate (`sawmill_yard_gate_door`) hinged open against left interior jamb
  g.box(MID_X - 21, GRADE + 1, D - 20, MID_X - 20, GRADE + 44, D - 3, M.timberMid, 'sawmill_yard_gate_door');
  if (isHighDetail) {
    g.box(MID_X - 20, GRADE + 10, D - 19, MID_X - 20, GRADE + 12, D - 4, M.ironDark, 'sawmill_yard_gate_door');
    g.box(MID_X - 20, GRADE + 32, D - 19, MID_X - 20, GRADE + 34, D - 4, M.ironDark, 'sawmill_yard_gate_door');
  }

  // 2. Heavy Double-Eave Open Timber-Truss Front Loading Canopy grounded at y = 0
  const postXs = [MID_X - 42, MID_X - 24, MID_X + 24, MID_X + 42];
  for (const px of postXs) {
    g.box(px - 3, 0, porchZ - 3, px + 3, GRADE + 2, porchZ + 3, M.plinthDark);
    g.box(px - 2, GRADE + 3, porchZ - 2, px + 2, FLOOR2 - 2, porchZ + 2, M.timberDark);
    // Diagonal timber knee braces
    for (let i = 0; i < 6; i += 1) {
      g.box(px - 1, FLOOR2 - 12 + i * 2, porchZ - 3 - i, px + 1, FLOOR2 - 10 + i * 2, porchZ - 2 - i, M.timberMid);
    }
  }
  // Porch eave tie beams & sloping moss-slate lower canopy roof (clear of 2F windows!)
  g.box(MID_X - 45, FLOOR2 - 4, porchZ - 2, MID_X + 45, FLOOR2, porchZ + 2, M.timberDark);
  for (const px of postXs) {
    g.box(px - 2, FLOOR2 - 4, D, px + 2, FLOOR2, porchZ, M.timberDark);
  }
  for (let dz = 0; dz <= 24; dz += 2) {
    const ry = FLOOR2 + 8 - Math.floor(dz * 0.35);
    const tile = (dz >> 2) & 1 ? M.roofSub : M.roofMain;
    g.box(MID_X - 46, ry, D + dz, MID_X + 46, ry + 2, Math.min(porchZ + 3, D + dz + 1), tile);
  }

  // Guild striped green-cream awning banner under front porch beam (`clothParts`)
  clothSpecs.push({
    vx: MID_X,
    vy: FLOOR2 - 5,
    vz: porchZ + 3,
    wM: 3.0,
    hM: 0.7,
    rot: [0.16, 0, 0],
    tint: 0x4d7853,
    pin: 'top',
    amp: 0.07,
  });

  // Front-left Guild Sawmill Wooden Signboard mounted on outer porch post (`text` port)
  g.box(MID_X - 44, GRADE + 24, porchZ + 2, MID_X - 28, GRADE + 36, porchZ + 4, M.ironDark);
  g.box(MID_X - 43, GRADE + 25, porchZ + 3, MID_X - 29, GRADE + 35, porchZ + 4, isHighDetail ? M.plaqueFace : M.corniceStone);

  // 3. Flanking 1F & 2F Recessed Front Windows (strictly outside doorway!)
  for (const sx of [-1, 1]) {
    const wx = MID_X + sx * 42;
    g.clearBox(wx - 9, GRADE + 18, D - 5, wx + 9, GRADE + 40, D + 3);
    g.box(wx - 11, GRADE + 16, D, wx + 11, GRADE + 18, D + 3, M.corniceStone);
    g.box(wx - 11, GRADE + 41, D, wx + 11, GRADE + 43, D + 3, M.timberDark);
    glassSpecs.push({
      vx: wx,
      vy: GRADE + 29,
      vz: D,
      wVox: 17,
      hVox: 21,
      rotY: 0,
      tint: 0x95c7cf,
    });

    g.clearBox(wx - 9, FLOOR2 + 12, JD - 6, wx + 9, FLOOR2 + 36, JD + 2);
    g.box(wx - 11, FLOOR2 + 10, JD, wx + 11, FLOOR2 + 12, JD + 3, M.corniceStone);
    g.box(wx - 11, FLOOR2 + 37, JD, wx + 11, FLOOR2 + 39, JD + 3, M.timberDark);
    g.box(wx - 14, FLOOR2 + 12, JD, wx - 11, FLOOR2 + 36, JD + 2, M.shutter);
    g.box(wx + 11, FLOOR2 + 12, JD, wx + 14, FLOOR2 + 36, JD + 2, M.shutter);
    glassSpecs.push({
      vx: wx,
      vy: FLOOR2 + 24,
      vz: JD - 1,
      wVox: 17,
      hVox: 23,
      rotY: 0,
      tint: 0xcbe8f0,
    });
  }

  // 4. Front 2F Cantilevered Gable Hoist Truss & Real Kinetic Carriage Hoist (`sawmill_carriage_hoist`)
  for (let dy = 0; dy <= 30; dy += 2) {
    const hw = Math.max(6, 36 - Math.round(dy * 1.05));
    g.box(MID_X - hw, PLATE + dy, JD - 4, MID_X + hw, PLATE + dy + 1, JD + 2, M.wallShade);
    g.box(MID_X - hw - 3, PLATE + dy, JD + 1, MID_X - hw + 1, PLATE + dy + 2, JD + 5, M.timberDark);
    g.box(MID_X + hw - 1, PLATE + dy, JD + 1, MID_X + hw + 3, PLATE + dy + 2, JD + 5, M.timberDark);
  }
  // Projecting heavy oak gantry hoist beam jutting out over the front porch
  const hoistZ = JD + 20;
  g.box(MID_X - 3, PLATE + 12, JD - 2, MID_X + 3, PLATE + 17, hoistZ + 3, M.timberDark);
  g.box(MID_X - 2, PLATE + 4, JD, MID_X + 2, PLATE + 12, JD + 10, M.timberMid);

  // Real named kinetic overhead log-carriage hoist & iron grapple (`sawmill_carriage_hoist`)
  g.box(MID_X - 2, PLATE - 2, hoistZ - 2, MID_X + 2, PLATE + 11, hoistZ + 2, M.ironDark, 'sawmill_carriage_hoist');
  g.box(MID_X - 10, PLATE - 7, hoistZ - 3, MID_X + 10, PLATE - 2, hoistZ + 3, M.timberLight, 'sawmill_carriage_hoist');
  g.box(MID_X - 9, PLATE - 13, hoistZ - 2, MID_X - 7, PLATE - 7, hoistZ + 2, M.ironDark, 'sawmill_carriage_hoist');
  g.box(MID_X + 7, PLATE - 13, hoistZ - 2, MID_X + 9, PLATE - 7, hoistZ + 2, M.ironDark, 'sawmill_carriage_hoist');
  g.box(MID_X - 4, PLATE - 6, hoistZ - 4, MID_X + 4, PLATE - 3, hoistZ + 4, M.brassGold, 'sawmill_carriage_hoist');
}

function buildLeftMillraceAndWaterwheel(g, glassSpecs, isHighDetail) {
  // Dry masonry millrace wheel-pit & elevated timber headrace sluice on Left (-X) flank — ZERO waterFeatures!
  const pitX0 = A - 26;
  const pitX1 = A - 2;
  const wheelCx = A - 14;
  const wheelCy = 36; // center at Y = 2.25m, radius = 24 cells (1.5m) -> 3.0m diameter wheel!
  const wheelCz = MID_Z;

  // Grounded stone millrace trough walls flush at y = 0
  g.box(pitX0, 0, C + 6, pitX1, GRADE + 6, D - 6, M.plinthMain);
  g.clearBox(pitX0 + 4, 4, C + 10, pitX1 - 3, GRADE + 6, D - 10);
  g.box(pitX0, GRADE + 6, C + 6, pitX1, GRADE + 8, D - 6, M.corniceStone);
  g.clearBox(pitX0 + 4, GRADE + 6, C + 10, pitX1 - 3, GRADE + 8, D - 10);

  // Outer stone axle bearing pier supporting the drive waterwheel shaft
  g.box(pitX0 - 2, 0, wheelCz - 6, pitX0 + 5, wheelCy + 5, wheelCz + 6, M.quoinStone);
  g.box(pitX0 - 3, wheelCy + 5, wheelCz - 7, pitX0 + 6, wheelCy + 7, wheelCz + 7, M.corniceStone);

  // Elevated timber headrace sluice chute feeding top of waterwheel from rear pier
  g.box(pitX0 + 2, 0, C + 8, pitX0 + 10, wheelCy + 24, C + 16, M.quoinStone);
  g.box(pitX0 + 3, wheelCy + 24, C + 8, pitX1 - 2, wheelCy + 29, wheelCz - 6, M.timberDark);
  g.clearBox(pitX0 + 5, wheelCy + 26, C + 10, pitX1 - 4, wheelCy + 29, wheelCz - 6);

  // Real named kinetic 3.0m spoked timber-and-iron drive waterwheel (`sawmill_drive_waterwheel`)
  // Heavy iron drive shaft connecting wheel hub into the sawmill hall
  g.box(pitX0 + 4, wheelCy - 2, wheelCz - 2, A + 1, wheelCy + 2, wheelCz + 2, M.ironDark, 'sawmill_drive_waterwheel');
  // Central oak hub
  g.box(wheelCx - 5, wheelCy - 5, wheelCz - 5, wheelCx + 5, wheelCy + 5, wheelCz + 5, M.timberDark, 'sawmill_drive_waterwheel');

  // 8 radial oak spokes + outer double rims + 16 water paddles (quantized for clean greedy meshing)
  const radOuter = 24;
  const radInner = 19;
  const spokeCount = 8;
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i * Math.PI * 2) / spokeCount;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let r = 5; r <= radOuter; r += 1) {
      const sy = wheelCy + Math.round(sinA * r);
      const sz = wheelCz + Math.round(cosA * r);
      g.box(wheelCx - 4, sy - 1, sz - 1, wheelCx - 3, sy + 1, sz + 1, M.timberMid, 'sawmill_drive_waterwheel');
      g.box(wheelCx + 3, sy - 1, sz - 1, wheelCx + 4, sy + 1, sz + 1, M.timberMid, 'sawmill_drive_waterwheel');
    }
  }
  // Continuous iron-bound inner rim connecting spokes and paddle brackets (zero detached cells)
  const rimSegs = isHighDetail ? 72 : 48;
  for (let i = 0; i < rimSegs; i += 1) {
    const ang = (i * Math.PI * 2) / rimSegs;
    const ry = wheelCy + Math.round(Math.sin(ang) * radInner);
    const rz = wheelCz + Math.round(Math.cos(ang) * radInner);
    g.box(wheelCx - 5, ry - 1, rz - 1, wheelCx - 3, ry + 1, rz + 1, M.ironDark, 'sawmill_drive_waterwheel');
    g.box(wheelCx + 3, ry - 1, rz - 1, wheelCx + 5, ry + 1, rz + 1, M.ironDark, 'sawmill_drive_waterwheel');
  }
  const paddleCount = isHighDetail ? 16 : 12;
  for (let i = 0; i < paddleCount; i += 1) {
    const ang = (i * Math.PI * 2) / paddleCount;
    const sinA = Math.sin(ang);
    const cosA = Math.cos(ang);
    // Radial timber cheek cleats linking each outer paddle bucket to the continuous inner rim
    for (let r = radInner; r <= radOuter; r += 1) {
      const cy = wheelCy + Math.round(sinA * r);
      const cz = wheelCz + Math.round(cosA * r);
      g.box(wheelCx - 5, cy - 1, cz - 1, wheelCx - 3, cy + 1, cz + 1, M.timberDark, 'sawmill_drive_waterwheel');
      g.box(wheelCx + 3, cy - 1, cz - 1, wheelCx + 5, cy + 1, cz + 1, M.timberDark, 'sawmill_drive_waterwheel');
    }
    const py = wheelCy + Math.round(sinA * radOuter);
    const pz = wheelCz + Math.round(cosA * radOuter);
    // Broad timber water paddle buckets spanning between the two rims
    g.box(wheelCx - 5, py - 1, pz - 1, wheelCx + 5, py + 1, pz + 1, M.timberLight, 'sawmill_drive_waterwheel');
  }

  // Left 2F clerestory workshop windows above the wheel-pit
  const JA = A - 2;
  for (const wz of [C + 26, D - 24]) {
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
      tint: 0xcbe8f0,
    });
  }
}

function buildRightTimberShedAndRearFacade(g, glassSpecs, isHighDetail) {
  const JB = B + 2;
  const JC = C - 2;
  const shedX = B + 26;

  // 1. Right (+X) Empty Cantilevered Timber Lumber-Drying Lean-To Shed Wing (grounded at y = 0)
  // Pure open structural shelter — ZERO baked lumber stacks or workbenches!
  g.box(B, 0, C + 6, shedX + 2, GRADE - 1, D - 6, M.plinthMain);
  for (const pz of [C + 10, MID_Z - 14, MID_Z + 14, D - 10]) {
    g.box(shedX - 3, 0, pz - 3, shedX + 3, GRADE + 2, pz + 3, M.plinthDark);
    g.box(shedX - 2, GRADE + 3, pz - 2, shedX + 2, FLOOR2 - 4, pz + 2, M.timberDark);
    // Horizontal tie beam back to main building wall
    g.box(B, FLOOR2 - 6, pz - 2, shedX, FLOOR2 - 2, pz + 2, M.timberDark);
  }
  g.box(shedX - 2, FLOOR2 - 6, C + 8, shedX + 2, FLOOR2 - 2, D - 8, M.timberDark);
  // Sloping moss-slate lean-to roof over right drying wing
  for (let dx = 0; dx <= 28; dx += 2) {
    const ry = FLOOR2 + 10 - Math.floor(dx * 0.48);
    const tile = (dx >> 2) & 1 ? M.roofSub : M.roofMain;
    g.box(B + dx, ry, C + 4, Math.min(shedX + 4, B + dx + 1), ry + 2, D - 4, tile);
  }

  // Right 1F & 2F recessed windows + side gable dormer
  g.clearBox(B - 5, GRADE + 18, MID_Z - 12, B + 5, GRADE + 42, MID_Z + 12);
  g.box(B, GRADE + 15, MID_Z - 14, B + 4, GRADE + 17, MID_Z + 14, M.corniceStone);
  glassSpecs.push({
    vx: B + 1,
    vy: GRADE + 30,
    vz: MID_Z,
    wVox: 23,
    hVox: 23,
    rotY: Math.PI / 2,
    tint: 0x95c7cf,
  });

  for (const wz of [C + 26, D - 26]) {
    g.clearBox(JB - 6, FLOOR2 + 14, wz - 9, JB + 3, FLOOR2 + 38, wz + 9);
    g.box(JB, FLOOR2 + 12, wz - 11, JB + 4, FLOOR2 + 14, wz + 11, M.corniceStone);
    g.box(JB, FLOOR2 + 39, wz - 11, JB + 4, FLOOR2 + 41, wz + 11, M.timberDark);
    g.box(JB, FLOOR2 + 14, wz - 13, JB + 2, FLOOR2 + 38, wz - 10, M.shutter);
    g.box(JB, FLOOR2 + 14, wz + 10, JB + 2, FLOOR2 + 38, wz + 13, M.shutter);
    glassSpecs.push({
      vx: JB,
      vy: FLOOR2 + 26,
      vz: wz,
      wVox: 17,
      hVox: 23,
      rotY: Math.PI / 2,
      tint: 0xcbe8f0,
    });
  }

  // Right-side projecting dormer gable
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

  // 2. Rear (-Z) Facade: Wide Rear Log-Delivery Portal (32 cells = 2.0m wide, 40 cells = 2.5m tall) + 2F Loft Bay
  g.clearBox(MID_X - 16, GRADE + 1, C - 4, MID_X + 16, GRADE + 40, C + 6);
  g.box(MID_X - 19, GRADE + 1, C - 2, MID_X - 17, GRADE + 41, C + 1, M.quoinStone);
  g.box(MID_X + 17, GRADE + 1, C - 2, MID_X + 19, GRADE + 41, C + 1, M.quoinStone);
  g.box(MID_X - 20, GRADE + 41, C - 3, MID_X + 20, GRADE + 44, C + 1, M.timberDark);

  // Rear 2F projecting timber loft window bay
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
    tint: 0xcbe8f0,
  });
}

function buildEmptyInteriorStairsAndRoof(g, isHighDetail) {
  // Pure empty 2-story workshop interior — continuous LOD0/LOD1-walkable even-aligned U-stair (rise=2, run=4)
  // Positioned in East bay (x = 118..147, z = 40..111), strictly clear of both front and rear portals.
  g.clearBox(118, FLOOR2 - 2, 40, 147, PLATE - 4, 111);
  // Flight 1: outer East run (x = 134..147), North->South z = 40..95 (14 steps, top y = 8 -> 34)
  for (let s = 0; s < 14; s += 1) {
    const zLo = 40 + s * 4;
    const zHi = zLo + 3;
    const yTop = 8 + s * 2;
    const yBot = Math.max(GRADE, yTop - 4);
    g.clearBox(134, yTop, zLo, 147, PLATE - 4, zHi);
    g.box(134, yBot, zLo, 147, yTop - 2, zHi, M.timberDark);
    g.box(134, yTop - 1, zLo, 147, yTop - 1, zHi, M.timberLight);
  }
  // Mid-landing (x = 118..147, z = 96..111, top y = 36) with grounded timber support posts
  g.clearBox(118, 36, 96, 147, PLATE - 4, 111);
  g.box(118, 32, 96, 147, 34, 111, M.timberDark);
  g.box(118, 35, 96, 147, 35, 111, M.floorA);
  g.box(118, GRADE, 110, 119, 32, 111, M.timberDark);
  g.box(146, GRADE, 110, 147, 32, 111, M.timberDark);
  g.box(132, GRADE, 96, 133, 32, 97, M.timberDark);
  // Flight 2: inner East run (x = 118..131), South->North z = 95..40 (14 steps, top y = 38 -> 64 -> 2F slab top 65)
  for (let s = 0; s < 14; s += 1) {
    const zHi = 95 - s * 4;
    const zLo = zHi - 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(118, yTop, zLo, 131, PLATE - 4, zHi);
    g.box(118, yBot, zLo, 131, yTop - 2, zHi, M.timberDark);
    g.box(118, yTop - 1, zLo, 131, yTop - 1, zHi, M.timberLight);
  }
  // Center newel post and 2F stairwell handrail guard
  g.box(118, GRADE, 40, 119, 60, 41, M.timberDark);
  g.box(116, FLOOR2 + 1, 40, 117, FLOOR2 + 10, 111, M.timberDark);

  // Heavy Pitched Moss-Slate Timber Roof
  const JA = A - 2;
  const JB = B + 2;
  const JC = C - 2;
  const JD = D + 2;
  const roofHalfZ = Math.floor((JD - JC) / 2) + 6;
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
    node: 'sawmill_drive_waterwheel',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-4.625, 2.25, -0.375]),
    amplitude: 6.2832,
    speed: 0.75,
  }),
  Object.freeze({
    node: 'sawmill_carriage_hoist',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 6.8125, 4.375]),
    amplitude: 0.26,
    speed: 1.15,
  }),
  Object.freeze({
    node: 'sawmill_yard_gate_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.25, 0.4375, 2.8125]),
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
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "r18_c6_guild_carpenter_sawmill_yard_hydro_rotor",
    pivot: Object.freeze({
      x: -4.625,
      y: 2.25,
      z: -0.375,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(g, isHighDetail);
  buildMainTimberWorkshopShell(g, isHighDetail);
  buildFrontPorchCanopyAndHoist(g, glassSpecs, clothSpecs, isHighDetail);
  buildLeftMillraceAndWaterwheel(g, glassSpecs, isHighDetail);
  buildRightTimberShedAndRearFacade(g, glassSpecs, isHighDetail);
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

  const JD = D + 2;
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'sawmill_drive_waterwheel',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(A - 14), mY(36), mZ(MID_Z)]),
      amplitude: 6.2832,
      speed: 0.75,
    }),
    Object.freeze({
      node: 'sawmill_carriage_hoist',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X), mY(PLATE - 5), mZ(JD + 20)]),
      amplitude: 0.26,
      speed: 1.15,
    }),
    Object.freeze({
      node: 'sawmill_yard_gate_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(MID_X - 20), mY(GRADE + 1), mZ(D - 3)]),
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
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,10,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":3.55,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
