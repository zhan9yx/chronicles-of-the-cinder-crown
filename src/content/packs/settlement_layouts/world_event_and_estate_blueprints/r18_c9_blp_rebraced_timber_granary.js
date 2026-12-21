/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_rebraced_timber_granary.js
 * Phase 2 Part B (Wave P2R11 Seat 3) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c9_blp_rebraced_timber_granary` (加固木构大粮仓 / Rebraced Timber Granary)
 *
 * Key Remaster Improvements:
 * - Truly hollowed unobstructed front freight double portal (clearWidth = 2.24m, clearHeight = 2.56m)
 *   with stepped loading ramp and rear service portal (clearWidth = 1.60m, clearHeight = 2.24m)
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `timber_granary_hoist_arm` (gable grain-hoist boom & pulley block),
 *   `timber_granary_ridge_vent` (hinged ridge moisture-exhaust louver hood),
 *   and `timber_granary_front_door` (iron-strapped timber barn door hinged open inside left jamb)
 * - Four atomicSpec v1 ports (`control` x2, `door` x1, `text` x1) paired with furnishingMeta.interactionSockets
 * - Four-facade high-relief rebraced granary architecture: rodent-proof elevated stone pier plinth,
 *   proud external honey-pine diagonal rebracing trusses, bolted black-iron corner straps, steep
 *   wood-shingle gable roof with ridge monitor, and four-side slatted ventilation louver windows
 * - Pure empty enterable 2-story granary shell (zero baked grain sacks, wheat heaps, carts, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), zero legacy waterFeatures
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_rebraced_timber_granary';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE_S = OLD_VS / VS; // 1.28
const DIM_X = 168;
const DIM_Y = 158;
const DIM_Z = 140;
const SDIM_X = Math.round(DIM_X * SCALE_S);
const SDIM_Y = Math.round(DIM_Y * SCALE_S);
const SDIM_Z = Math.round(DIM_Z * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}
const CX = 84;
const CZ = 68;

const GRADE = 8;
const FLOOR2 = 50;
const PLATE = 90;

const PLAN_A = 20;
const PLAN_B = 148;
const PLAN_C = 22;
const PLAN_D = 108;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * OLD_VS);
const STORY2_M = r4((PLATE - FLOOR2) * OLD_VS);

const MAIN_DOOR_HW = 14; // 28 * 0.08 = 2.24m clear width (>= 1.6m)
const MAIN_DOOR_H = 32;  // 32 * 0.08 = 2.56m clear height (>= 2.2m)
const REAR_DOOR_HW = 10; // 20 * 0.08 = 1.60m clear width (>= 1.6m)
const REAR_DOOR_H = 28;  // 28 * 0.08 = 2.24m clear height (>= 2.2m)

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
  plinthHeightM: r4(GRADE * OLD_VS),
  plateHeightM: r4(PLATE * OLD_VS),
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * OLD_VS),
    r4((PLAN_D - PLAN_C) * OLD_VS),
  ]),
  mainPortal: Object.freeze({
    id: 'granary_main_freight_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
    clearHeightM: r4(MAIN_DOOR_H * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
  rearPortal: Object.freeze({
    id: 'granary_rear_service_portal',
    face: 'rear',
    clearWidthM: r4(REAR_DOOR_HW * 2 * OLD_VS),
    clearHeightM: r4(REAR_DOOR_H * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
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
    widthMeters: r4(MAIN_DOOR_HW * 2 * OLD_VS),
    heightMeters: r4(MAIN_DOOR_H * OLD_VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'granary_main_freight_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4((PLAN_D - CZ) * OLD_VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
      clearHeightM: r4(MAIN_DOOR_H * OLD_VS),
    }),
    Object.freeze({
      id: 'granary_rear_service_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4((PLAN_C - CZ) * OLD_VS),
      clearWidthM: r4(REAR_DOOR_HW * 2 * OLD_VS),
      clearHeightM: r4(REAR_DOOR_H * OLD_VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'granary_ground_storage_hall',
      name: '一层石基储粮主厅空壳',
      story: 1,
      floorY: r4(GRADE * OLD_VS),
      ceilingY: r4((FLOOR2 - 3) * OLD_VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
    Object.freeze({
      id: 'granary_upper_drying_loft',
      name: '二层新梁通风晒粮阁空壳',
      story: 2,
      floorY: r4(FLOOR2 * OLD_VS),
      ceilingY: r4((PLATE - 3) * OLD_VS),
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
  name: '加固木构大粮仓',
  nameEn: 'Rebraced Timber Granary',
  lore: '防鼠防潮石砌高墩台基托起的双层重木斜撑大粮仓空壳，外露崭新松木斜撑桁架与黑铁角梁箍加固四壁，大坡度木瓦屋顶设有排湿通风百叶屋脊与南向挑出吊粮滑轮架。',
  shortName: 'rebraced_timber_granary',
  category: 'building',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  packId: 'pack_c9_world_event_and_estate_blueprints',
  polityId: 'kingdom_morningstar',
  massingTopology: 'lean_to_annex',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SDIM_X, SDIM_Y, SDIM_Z]),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  groundOffsetY: 0,
  minY: 0,
  footprintW: r4((PLAN_B - PLAN_A) * OLD_VS),
  footprintD: r4((PLAN_D - PLAN_C) * OLD_VS),
  wallHeightM: r4(PLATE * OLD_VS),
  doorClearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
  doorClearHeightM: r4(MAIN_DOOR_H * OLD_VS),
  shellSpec: SHELL_SPEC,
  tags: Object.freeze(['renewal', 'postwar_rebuild', 'granary', 'timber_bracing', 'r18_remaster']),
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
  category: 'estate_timber_granary',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('granary_hoist_socket', 'operate_grain_hoist', [0, 0.64, 4.9], [0, 0.64, 4.1], [0, 0.64, 5.2], Math.PI),
    makeSocket('granary_ridge_vent_socket', 'adjust_ridge_louver', [2.1, 0.64, 4.2], [2.1, 0.64, 3.5], [2.1, 0.64, 4.5], Math.PI),
    makeSocket('granary_main_portal_socket', 'open_granary_door', [0, 0, 5.3], [0, 0.64, 3.6], [0, 0, 5.6], Math.PI),
    makeSocket('granary_tally_plaque_socket', 'read_text', [1.76, 0.64, 4.4], [1.76, 0.64, 3.6], [1.76, 0.64, 4.7], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_hoist_pulley_control',
      kind: 'control',
      node: 'timber_granary_hoist_arm',
      socket: 'granary_hoist_socket',
      at: Object.freeze([0, r4((PLATE + 16) * OLD_VS), r4((PLAN_D + 12 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_ridge_vent_control',
      kind: 'control',
      node: 'timber_granary_ridge_vent',
      socket: 'granary_ridge_vent_socket',
      at: Object.freeze([0, r4((PLATE + 44) * OLD_VS), r4(6 * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_freight_portal_door',
      kind: 'door',
      node: 'timber_granary_front_door',
      socket: 'granary_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * OLD_VS), r4((GRADE + 16) * OLD_VS), r4((PLAN_D - 11 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_freight_portal_door_control',
      kind: 'control',
      node: 'timber_granary_front_door',
      socket: 'granary_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * OLD_VS), r4((GRADE + 16) * OLD_VS), r4((PLAN_D - 11 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_tally_board_plaque',
      kind: 'text',
      socket: 'granary_tally_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 8 - CX) * OLD_VS), r4((GRADE + 16) * OLD_VS), r4((PLAN_D + 2 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const C = Object.freeze({
  // semantic: rodent_proof_stone_plinth
  plinthA: 0x52565c,
  plinthB: 0x676b70,
  plinthCap: paint('ashlar', 0x8d8b82),
  moss: 0x4c6340,
  // semantic: weathered_granary_stone (1-voxel fine paint)
  stoneOld: paint('ashlar', 0x99958b),
  stoneSoot: paint('ashlar', 0x7a766e),
  // semantic: rebraced_pine_trusses_and_siding (1-voxel fine paint)
  pineFresh: paint('timber', 0xb48858),
  pineMid: 0x946b40,
  pineDark: 0x634326,
  sidingMain: paint('timber', 0x7d5e42),
  sidingAlt: paint('timber', 0x694d35),
  // semantic: cedar_roof_shingle (1-voxel fine paint)
  shingleMain: paint('tile', 0x734632),
  shingleLight: paint('tile', 0x8c553b),
  shingleDark: 0x593424,
  shingleRidge: 0x47291c,
  // semantic: forged_iron_armor_straps_and_bronze
  ironDark: 0x2d3138,
  ironMid: 0x495059,
  bronzeMid: 0xb88c42,
  bronzeBright: 0xd9ae5b,
  floorStone: 0x78746c,
  floorPlank: 0x8a6540,
  burlapA: 0xc2ab84,
  burlapB: 0x9c5238,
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

function buildRodentProofStonePlinthAndShell(g, clothSpecs) {
  // Elevated moisture-proof & rodent-proof stone plinth flush at Y = 0
  box(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 3, PLAN_D + 4, C.plinthA);
  box(g, PLAN_A - 2, 4, PLAN_C - 2, PLAN_B + 2, GRADE - 2, PLAN_D + 2, C.plinthB);
  // Projecting stone rodent-baffle drip ledge at GRADE - 1
  box(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_C - 1, C.plinthCap);
  box(g, PLAN_A - 5, GRADE - 1, PLAN_D + 1, PLAN_B + 5, GRADE - 1, PLAN_D + 5, C.plinthCap);
  box(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_A - 1, GRADE - 1, PLAN_D + 5, C.plinthCap);
  box(g, PLAN_B + 1, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_D + 5, C.plinthCap);

  // Heavy projecting staddle pier footings along perimeter
  for (let px = PLAN_A; px <= PLAN_B; px += 32) {
    box(g, px - 3, 0, PLAN_C - 6, px + 3, GRADE - 1, PLAN_C - 2, C.plinthB);
    box(g, px - 3, 0, PLAN_D + 2, px + 3, GRADE - 1, PLAN_D + 6, C.plinthB);
  }
  for (let pz = PLAN_C + 20; pz <= PLAN_D - 20; pz += 22) {
    box(g, PLAN_A - 6, 0, pz - 3, PLAN_A - 2, GRADE - 1, pz + 3, C.plinthB);
    box(g, PLAN_B + 2, 0, pz - 3, PLAN_B + 6, GRADE - 1, pz + 3, C.plinthB);
  }
  box(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_A + 4, 1, PLAN_C - 5, C.moss);
  box(g, PLAN_B - 4, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_C - 5, C.moss);

  // Story 1 weathered ashlar masonry walls (thickness 4 voxels)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 3, C.stoneOld);
  box(g, PLAN_A, GRADE, PLAN_D - 3, PLAN_B, FLOOR2 - 1, PLAN_D, C.stoneOld);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 3, FLOOR2 - 1, PLAN_D, C.stoneOld);
  box(g, PLAN_B - 3, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, C.stoneOld);
  // Subtle soot-weathered masonry lower course bands
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, GRADE + 6, PLAN_C + 1, C.stoneSoot);
  box(g, PLAN_A, GRADE, PLAN_D - 1, PLAN_B, GRADE + 6, PLAN_D, C.stoneSoot);

  // Story 2 heavy timber planked granary walls (thickness 4 voxels)
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, C.sidingMain);
  box(g, PLAN_A, FLOOR2, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, C.sidingMain);
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, C.sidingAlt);
  box(g, PLAN_B - 3, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_D, C.sidingAlt);

  // Interior pure empty Story 1 stone-flagged grain hall floor (zero baked grain sacks or carts)
  box(g, PLAN_A + 4, GRADE - 2, PLAN_C + 4, PLAN_B - 4, GRADE - 1, PLAN_D - 4, C.floorStone);

  // Interior Story 2 planked drying loft deck with open central grain-hoist hatchway
  box(g, PLAN_A + 4, FLOOR2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR2 - 1, PLAN_D - 4, C.floorPlank);
  clear(g, CX - 16, FLOOR2 - 3, CZ - 10, CX + 16, FLOOR2, CZ + 10);
  box(g, CX - 17, FLOOR2, CZ - 11, CX + 17, FLOOR2 + 1, CZ - 10, C.pineDark);
  box(g, CX - 17, FLOOR2, CZ + 10, CX + 17, FLOOR2 + 1, CZ + 11, C.pineDark);
  box(g, CX - 17, FLOOR2, CZ - 11, CX - 16, FLOOR2 + 1, CZ + 11, C.pineDark);
  box(g, CX + 16, FLOOR2, CZ - 11, CX + 17, FLOOR2 + 1, CZ + 11, C.pineDark);

  // Exposed heavy timber tie-beams inside ceiling at PLATE - 2
  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 20) {
    box(g, x - 1, PLATE - 3, PLAN_C + 4, x + 1, PLATE - 1, PLAN_D - 4, C.pineDark);
  }

  // === FRONT LOADING DOCK, STEPPED CARGO RAMP & FREIGHT DOUBLE PORTAL ===
  // Wide timber-and-stone loading apron + gently stepped cargo ramp flush at Y = 0
  box(g, CX - MAIN_DOOR_HW - 8, 0, PLAN_D + 1, CX + MAIN_DOOR_HW + 8, GRADE - 1, PLAN_D + 9, C.plinthB);
  box(g, CX - MAIN_DOOR_HW - 6, GRADE - 1, PLAN_D + 1, CX + MAIN_DOOR_HW + 6, GRADE - 1, PLAN_D + 9, C.floorPlank);
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sz1 = PLAN_D + 10 + st * 3;
    box(g, CX - MAIN_DOOR_HW - 4, 0, PLAN_D + 9, CX + MAIN_DOOR_HW + 4, Math.max(0, sy1), sz1, st % 2 === 0 ? C.pineMid : C.plinthCap);
  }

  // Heavy honey-pine portal posts & iron-strapped lintel beam
  box(g, CX - MAIN_DOOR_HW - 4, GRADE, PLAN_D, CX - MAIN_DOOR_HW - 1, GRADE + MAIN_DOOR_H + 3, PLAN_D + 3, C.pineFresh);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, PLAN_D, CX + MAIN_DOOR_HW + 4, GRADE + MAIN_DOOR_H + 3, PLAN_D + 3, C.pineFresh);
  box(g, CX - MAIN_DOOR_HW - 6, GRADE + MAIN_DOOR_H + 1, PLAN_D, CX + MAIN_DOOR_HW + 6, GRADE + MAIN_DOOR_H + 4, PLAN_D + 4, C.pineDark);
  box(g, CX - MAIN_DOOR_HW - 5, GRADE + MAIN_DOOR_H + 1, PLAN_D + 4, CX - MAIN_DOOR_HW - 1, GRADE + MAIN_DOOR_H + 4, PLAN_D + 5, C.ironDark);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE + MAIN_DOOR_H + 1, PLAN_D + 4, CX + MAIN_DOOR_HW + 5, GRADE + MAIN_DOOR_H + 4, PLAN_D + 5, C.ironDark);

  // Inscribed bronze & timber harvest tally plaque right of front portal (`granary_tally_board_plaque`)
  const plaqueMat = paint('endgrain', C.bronzeBright);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 12, PLAN_D + 1, CX + MAIN_DOOR_HW + 11, GRADE + 20, PLAN_D + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 11, PLAN_D + 1, CX + MAIN_DOOR_HW + 12, GRADE + 11, PLAN_D + 2, C.ironDark);
  box(g, CX + MAIN_DOOR_HW + 4, GRADE + 21, PLAN_D + 1, CX + MAIN_DOOR_HW + 12, GRADE + 21, PLAN_D + 2, C.ironDark);

  // Truly hollowed unobstructed front freight double portal (clearWidth = 2.24m, clearHeight = 2.56m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, GRADE + MAIN_DOOR_H - 1, PLAN_D + 5);

  // Burlap rain-shelter canopies flanking front loading bay (`clothParts`, pin: 'top')
  for (const side of [-1, 1]) {
    const ax = side < 0 ? PLAN_A + 22 : PLAN_B - 22;
    box(g, ax - 11, GRADE + 28, PLAN_D, ax - 10, GRADE + 30, PLAN_D + 7, C.pineFresh);
    box(g, ax + 10, GRADE + 28, PLAN_D, ax + 11, GRADE + 30, PLAN_D + 7, C.pineFresh);
    clothSpecs.push({
      vx: ax,
      vy: GRADE + 29,
      vz: PLAN_D + 4,
      wM: r4(22 * VS),
      hM: r4(9 * VS),
      rot: [0.42, 0, 0],
      tint: side < 0 ? C.burlapA : C.burlapB,
      pin: 'top',
      amp: 0.09,
    });
  }

  // === REAR NORTH SERVICE PORTAL & STEPPED RAMP ===
  box(g, CX - REAR_DOOR_HW - 4, 0, PLAN_C - 9, CX + REAR_DOOR_HW + 4, 2, PLAN_C - 2, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 3, 3, PLAN_C - 6, CX + REAR_DOOR_HW + 3, GRADE - 1, PLAN_C - 1, C.plinthCap);
  box(g, CX - REAR_DOOR_HW - 3, GRADE, PLAN_C - 2, CX - REAR_DOOR_HW - 1, GRADE + REAR_DOOR_H + 2, PLAN_C, C.pineFresh);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, PLAN_C - 2, CX + REAR_DOOR_HW + 3, GRADE + REAR_DOOR_H + 2, PLAN_C, C.pineFresh);
  box(g, CX - REAR_DOOR_HW - 4, GRADE + REAR_DOOR_H + 1, PLAN_C - 3, CX + REAR_DOOR_HW + 4, GRADE + REAR_DOOR_H + 4, PLAN_C, C.pineDark);
  clear(g, CX - REAR_DOOR_HW, GRADE, PLAN_C - 4, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, PLAN_C + 6);

  clothSpecs.push({
    vx: CX,
    vy: GRADE + REAR_DOOR_H + 4,
    vz: PLAN_C - 4,
    wM: r4(22 * VS),
    hM: r4(8 * VS),
    rot: [-0.38, Math.PI, 0],
    tint: C.burlapA,
    pin: 'top',
    amp: 0.08,
  });
}

function buildRebracedExternalTimberTrusses(g) {
  // Proud external heavy honey-pine corner posts, girt beams, bolted iron straps & diagonal rebracing shores!
  // Horizontal sill, mid-girt (FLOOR2), and eave plate (PLATE) beams proud by 2 voxels on all 4 facades
  for (const hy of [GRADE, FLOOR2 - 2, PLATE - 2]) {
    box(g, PLAN_A - 2, hy, PLAN_D, PLAN_B + 2, hy + 2, PLAN_D + 2, C.pineFresh);
    box(g, PLAN_A - 2, hy, PLAN_C - 2, PLAN_B + 2, hy + 2, PLAN_C, C.pineFresh);
    box(g, PLAN_A - 2, hy, PLAN_C - 2, PLAN_A, hy + 2, PLAN_D + 2, C.pineFresh);
    box(g, PLAN_B, hy, PLAN_C - 2, PLAN_B + 2, hy + 2, PLAN_D + 2, C.pineFresh);
  }

  // Heavy external corner posts with forged black-iron corner binding straps
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    const x0 = dx < 0 ? cx - 3 : cx - 1;
    const x1 = dx < 0 ? cx + 1 : cx + 3;
    const z0 = dz < 0 ? cz - 3 : cz - 1;
    const z1 = dz < 0 ? cz + 1 : cz + 3;
    box(g, x0, GRADE, z0, x1, PLATE + 1, z1, C.pineFresh);
    // Bolted black-iron corner armor straps at 3 elevations
    for (const sy of [GRADE + 4, FLOOR2 - 2, PLATE - 4]) {
      box(g, x0 - (dx < 0 ? 1 : 0), sy, z0 - (dz < 0 ? 1 : 0), x1 + (dx > 0 ? 1 : 0), sy + 3, z1 + (dz > 0 ? 1 : 0), C.ironDark);
    }
  }

  // Intermediate vertical external structural posts on North & South facades
  for (const px of [PLAN_A + 34, PLAN_B - 34]) {
    box(g, px - 1, GRADE, PLAN_D, px + 1, PLATE, PLAN_D + 2, C.pineFresh);
    box(g, px - 1, GRADE, PLAN_C - 2, px + 1, PLATE, PLAN_C, C.pineFresh);
    // Iron bolt plates at mid-girt
    box(g, px - 2, FLOOR2 - 2, PLAN_D + 1, px + 2, FLOOR2 + 1, PLAN_D + 3, C.ironDark);
    box(g, px - 2, FLOOR2 - 2, PLAN_C - 3, px + 2, FLOOR2 + 1, PLAN_C - 1, C.ironDark);
  }

  // Intermediate vertical external structural posts on West & East facades
  for (const pz of [PLAN_C + 28, PLAN_D - 28]) {
    box(g, PLAN_A - 2, GRADE, pz - 1, PLAN_A, PLATE, pz + 1, C.pineFresh);
    box(g, PLAN_B, GRADE, pz - 1, PLAN_B + 2, PLATE, pz + 1, C.pineFresh);
    // External raking timber shore struts (rebracing buttresses!) from stone padstones at Y=0 up to FLOOR2
    box(g, PLAN_A - 9, 0, pz - 2, PLAN_A - 4, 3, pz + 2, C.plinthCap);
    box(g, PLAN_B + 4, 0, pz - 2, PLAN_B + 9, 3, pz + 2, C.plinthCap);
    for (let i = 0; i < 20; i += 1) {
      const y = 3 + i * 2;
      const off = Math.round(7 - (i / 20) * 7);
      box(g, PLAN_A - 2 - off, y, pz - 1, PLAN_A - off, y + 2, pz + 1, C.pineMid);
      box(g, PLAN_B + off, y, pz - 1, PLAN_B + 2 + off, y + 2, pz + 1, C.pineMid);
    }
  }

  // Bold Story 2 diagonal X-bracing & knee braces on all 4 facades (signature rebraced look!)
  for (let i = 0; i < 18; i += 1) {
    const dy = FLOOR2 + 2 + i * 2;
    if (dy >= PLATE - 2) break;
    // South & North corner bays diagonal honey-pine braces
    box(g, PLAN_A + 2 + i, dy, PLAN_D, PLAN_A + 4 + i, dy + 2, PLAN_D + 2, C.pineFresh);
    box(g, PLAN_B - 4 - i, dy, PLAN_D, PLAN_B - 2 - i, dy + 2, PLAN_D + 2, C.pineFresh);
    box(g, PLAN_A + 2 + i, dy, PLAN_C - 2, PLAN_A + 4 + i, dy + 2, PLAN_C, C.pineFresh);
    box(g, PLAN_B - 4 - i, dy, PLAN_C - 2, PLAN_B - 2 - i, dy + 2, PLAN_C, C.pineFresh);
    // West & East diagonal corner braces
    box(g, PLAN_A - 2, dy, PLAN_C + 2 + i, PLAN_A, dy + 2, PLAN_C + 4 + i, C.pineFresh);
    box(g, PLAN_A - 2, dy, PLAN_D - 4 - i, PLAN_A, dy + 2, PLAN_D - 2 - i, C.pineFresh);
    box(g, PLAN_B, dy, PLAN_C + 2 + i, PLAN_B + 2, dy + 2, PLAN_C + 4 + i, C.pineFresh);
    box(g, PLAN_B, dy, PLAN_D - 4 - i, PLAN_B + 2, dy + 2, PLAN_D - 2 - i, C.pineFresh);
  }
}

function buildFourFacadeLouversAndWindows(g, glassSpecs) {
  const addLouverBayZ = (wx, wy, wz, wHalf, hTotal, dirZ, addGlass) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    // Timber frame & projecting rain hood
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.pineDark);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -3), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 3 : 1), C.pineDark);
    // Horizontal angled ventilation louver slats anchored into flanking jambs
    for (let ly = wy + 2; ly <= wy + hTotal - 2; ly += 3) {
      box(g, wx - wHalf - 1, ly, wz, wx + wHalf + 1, ly, wz, C.pineMid);
    }
    if (addGlass) {
      glassSpecs.push({
        vx: wx,
        vy: wy + hTotal * 0.5,
        vz: dirZ > 0 ? wz - 2 : wz + 2,
        wVox: wHalf * 2,
        hVox: hTotal,
        rotY: dirZ > 0 ? 0 : Math.PI,
        tint: 0xd4e2c8,
      });
    }
  };

  const addLouverBayX = (wx, wy, wz, wHalf, hTotal, dirX, addGlass) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.pineDark);
    box(g, wx + (dirX > 0 ? -1 : -3), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 3 : 1), wy + hTotal + 3, wz + wHalf + 2, C.pineDark);
    for (let ly = wy + 2; ly <= wy + hTotal - 2; ly += 3) {
      box(g, wx, ly, wz - wHalf - 1, wx, ly, wz + wHalf + 1, C.pineMid);
    }
    if (addGlass) {
      glassSpecs.push({
        vx: dirX > 0 ? wx - 2 : wx + 2,
        vy: wy + hTotal * 0.5,
        vz: wz,
        wVox: wHalf * 2,
        hVox: hTotal,
        rotY: Math.PI * 0.5,
        tint: 0xd4e2c8,
      });
    }
  };

  // South (+Z) & North (-Z) Story 1 & Story 2 louver ventilation windows
  for (const wx of [PLAN_A + 17, PLAN_B - 17]) {
    addLouverBayZ(wx, GRADE + 12, PLAN_D, 6, 13, 1, true);
    addLouverBayZ(wx, FLOOR2 + 12, PLAN_D, 6, 15, 1, true);
    addLouverBayZ(wx, GRADE + 12, PLAN_C, 6, 13, -1, true);
    addLouverBayZ(wx, FLOOR2 + 12, PLAN_C, 6, 15, -1, true);
  }
  // North Story 2 central drying-loft louver bay
  addLouverBayZ(CX, FLOOR2 + 12, PLAN_C, 9, 16, -1, true);

  // South Story 2 central double-leaf loft loading shutter bay (under hoist arm)
  box(g, CX - 10, FLOOR2 + 8, PLAN_D - 1, CX + 10, FLOOR2 + 30, PLAN_D + 1, C.pineDark);
  box(g, CX - 9, FLOOR2 + 9, PLAN_D, CX + 9, FLOOR2 + 29, PLAN_D + 1, C.sidingMain);
  box(g, CX, FLOOR2 + 9, PLAN_D + 1, CX, FLOOR2 + 29, PLAN_D + 2, C.ironDark);
  box(g, CX - 9, FLOOR2 + 14, PLAN_D + 1, CX + 9, FLOOR2 + 15, PLAN_D + 2, C.ironDark);
  box(g, CX - 9, FLOOR2 + 24, PLAN_D + 1, CX + 9, FLOOR2 + 25, PLAN_D + 2, C.ironDark);

  // West (-X) & East (+X) Story 1 & Story 2 louver ventilation bays
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    for (const wz of [PLAN_C + 14, CZ, PLAN_D - 14]) {
      addLouverBayX(wx, GRADE + 12, wz, 5, 13, side, true);
      addLouverBayX(wx, FLOOR2 + 12, wz, 5, 15, side, true);
    }
  }
}

function buildSteepShingleRoofAndRidgeMonitor(g) {
  // Steep E-W pitched wood-shingle gable roof (`y = PLATE .. PLATE + 40`)
  const zMin = PLAN_C - 6;
  const zMax = PLAN_D + 6;
  const halfSpan = Math.floor((zMax - zMin) * 0.5);
  const roofH = 40;

  for (let s = 0; s <= roofH; s += 1) {
    const y = PLATE + s;
    const inset = Math.floor((s / roofH) * halfSpan);
    const z0 = zMin + inset;
    const z1 = zMax - inset;
    if (z1 < z0) break;

    const col = s % 4 === 0 ? C.shingleDark : (s % 4 === 2 ? C.shingleLight : C.shingleMain);
    box(g, PLAN_A - 5, y, z0, PLAN_B + 5, y, Math.min(z0 + 3, z1), col);
    box(g, PLAN_A - 5, y, Math.max(z1 - 3, z0), PLAN_B + 5, y, z1, col);

    // West & East timber-clad gable triangles with overhanging bargeboards
    if (z1 - z0 >= 6) {
      box(g, PLAN_A, y, z0 + 3, PLAN_A + 3, y, z1 - 3, C.sidingAlt);
      box(g, PLAN_B - 3, y, z0 + 3, PLAN_B, y, z1 - 3, C.sidingAlt);
      box(g, PLAN_A - 5, y, z0, PLAN_A - 3, y, z0 + 2, C.pineDark);
      box(g, PLAN_A - 5, y, z1 - 2, PLAN_A - 3, y, z1, C.pineDark);
      box(g, PLAN_B + 3, y, z0, PLAN_B + 5, y, z0 + 2, C.pineDark);
      box(g, PLAN_B + 3, y, z1 - 2, PLAN_B + 5, y, z1, C.pineDark);
    }
  }

  // Heavy external honey-pine gable king-post trusses on East & West gable ends
  box(g, PLAN_A - 2, PLATE, CZ - 1, PLAN_A, PLATE + roofH - 4, CZ + 1, C.pineFresh);
  box(g, PLAN_B, PLATE, CZ - 1, PLAN_B + 2, PLATE + roofH - 4, CZ + 1, C.pineFresh);
  box(g, PLAN_A - 2, PLATE + 18, CZ - 22, PLAN_A, PLATE + 20, CZ + 22, C.pineFresh);
  box(g, PLAN_B, PLATE + 18, CZ - 22, PLAN_B + 2, PLATE + 20, CZ + 22, C.pineFresh);

  // Shingle ridge cap along main crest
  box(g, PLAN_A - 5, PLATE + roofH, CZ - 2, PLAN_B + 5, PLATE + roofH + 2, CZ + 2, C.shingleRidge);

  // Projecting South Hoist Dormer Gable (`x = CX - 14 .. CX + 14`) supporting `timber_granary_hoist_arm`
  const dW = 14;
  const dZ = PLAN_D + 4;
  for (let s = 0; s <= 16; s += 1) {
    const y = PLATE + 4 + s;
    const x0 = CX - dW - 2 + s;
    const x1 = CX + dW + 2 - s;
    if (x1 < x0) break;
    const col = s % 3 === 0 ? C.shingleDark : C.shingleMain;
    box(g, x0, y, PLAN_D - 18, Math.min(x0 + 2, x1), y, dZ + 4, col);
    box(g, Math.max(x1 - 2, x0), y, PLAN_D - 18, x1, y, dZ + 4, col);
    if (x1 - x0 >= 6) {
      box(g, x0 + 2, y, dZ - 2, x1 - 2, y, dZ, C.sidingMain);
    }
  }
  box(g, CX - 1, PLATE + 20, PLAN_D - 18, CX + 1, PLATE + 22, dZ + 4, C.shingleRidge);

  // Continuous Rooftop Moisture-Exhaust Ridge Monitor (`x = CX - 24 .. CX + 24`, `y = PLATE + 38 .. 50`)
  const mX0 = CX - 24;
  const mX1 = CX + 24;
  const mY0 = PLATE + 38;
  // End gable walls & vertical posts of ridge monitor
  box(g, mX0, mY0, CZ - 6, mX0 + 2, mY0 + 10, CZ + 6, C.pineDark);
  box(g, mX1 - 2, mY0, CZ - 6, mX1, mY0 + 10, CZ + 6, C.pineDark);
  for (let px = mX0 + 12; px <= mX1 - 12; px += 12) {
    box(g, px, mY0, CZ - 6, px + 1, mY0 + 9, CZ - 5, C.pineFresh);
    box(g, px, mY0, CZ + 5, px + 1, mY0 + 9, CZ + 6, C.pineFresh);
  }
  // North static louver slats of ridge monitor
  for (let ly = mY0 + 3; ly <= mY0 + 8; ly += 2) {
    box(g, mX0 + 2, ly, CZ - 6, mX1 - 2, ly, CZ - 5, C.pineMid);
  }
  // Pitched wood-shingle cap over ridge monitor
  for (let s = 0; s < 5; s += 1) {
    box(g, mX0 - 2, mY0 + 10 + s, CZ - 8 + s, mX1 + 2, mY0 + 10 + s, CZ + 8 - s, s % 2 === 0 ? C.shingleDark : C.shingleMain);
  }
  box(g, mX0 - 2, mY0 + 15, CZ - 1, mX1 + 2, mY0 + 16, CZ + 1, C.shingleRidge);
}

function buildKineticMechanisms(g) {
  // 1. `timber_granary_front_door`: Heavy cross-braced oak/pine barn door leaf hinged open flat
  //    against the interior left portal reveal (`x = CX - MAIN_DOOR_HW - 2 .. -1`, `z = PLAN_D - 20 .. -3`)
  //    leaving the 2.24m freight passage 100% unobstructed.
  const doorMat = 'timber_granary_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 2;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - 20;
  const dZ1 = PLAN_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 30, dZ1, C.pineMid, doorMat);
  for (const by of [GRADE + 5, GRADE + 15, GRADE + 25]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 2, dZ1, C.ironDark, doorMat);
  }
  box(g, dX1 + 1, GRADE + 14, dZ0 + 3, dX1 + 1, GRADE + 16, dZ0 + 4, C.bronzeBright, doorMat);

  // 2. `timber_granary_hoist_arm`: Cantilevered honey-pine & iron grain-sack hoist boom with
  //    bronze sheave pulley & hanging freight hook projecting from the south hoist gable.
  const hoistMat = 'timber_granary_hoist_arm';
  const hY = PLATE + 15;
  box(g, CX - 1, hY, PLAN_D - 2, CX + 1, hY + 2, PLAN_D + 18, C.pineFresh, hoistMat);
  // Diagonal timber brace under boom
  for (let i = 0; i < 8; i += 1) {
    box(g, CX - 1, hY - 8 + i, PLAN_D + 2 + i, CX + 1, hY - 7 + i, PLAN_D + 3 + i, C.pineDark, hoistMat);
  }
  // Iron tip collar, bronze pulley sheave & hanging hemp rope + iron hook
  box(g, CX - 2, hY - 1, PLAN_D + 14, CX + 2, hY + 3, PLAN_D + 17, C.ironDark, hoistMat);
  box(g, CX - 1, hY - 4, PLAN_D + 14, CX + 1, hY - 2, PLAN_D + 17, C.bronzeBright, hoistMat);
  box(g, CX, hY - 12, PLAN_D + 15, CX, hY - 5, PLAN_D + 16, C.burlapA, hoistMat);
  box(g, CX - 1, hY - 16, PLAN_D + 14, CX + 1, hY - 13, PLAN_D + 17, C.ironDark, hoistMat);

  // 3. `timber_granary_ridge_vent`: Hinged moisture-exhaust slatted timber louver shutter along
  //    the south face of the rooftop ridge ventilation monitor (`x = CX - 20 .. CX + 20`).
  const ventMat = 'timber_granary_ridge_vent';
  const vY0 = PLATE + 41;
  box(g, CX - 20, vY0, CZ + 6, CX + 20, vY0 + 1, CZ + 8, C.pineFresh, ventMat);
  box(g, CX - 20, vY0 + 3, CZ + 6, CX + 20, vY0 + 4, CZ + 8, C.pineFresh, ventMat);
  box(g, CX - 20, vY0 + 6, CZ + 6, CX + 20, vY0 + 7, CZ + 7, C.pineDark, ventMat);
  // Iron hinge straps on ridge vent shutter
  for (const hx of [CX - 14, CX, CX + 14]) {
    box(g, hx - 1, vY0, CZ + 7, hx + 1, vY0 + 7, CZ + 8, C.ironDark, ventMat);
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
        _ensureKineticTransform(obj.children[i]);
        namedMap.set(buf.materialKey, obj.children[i]);
      } else {
        _ensureKineticTransform(buf);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c9_blp_rebraced_timber_granary_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c9_blp_rebraced_timber_granary_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const rawGrid = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const g = makeScaledGrid(rawGrid);
  const glassSpecs = [];
  const clothSpecs = [];

  buildRodentProofStonePlinthAndShell(g, clothSpecs);
  buildRebracedExternalTimberTrusses(g);
  buildFourFacadeLouversAndWindows(g, glassSpecs);
  // Continuous LOD0/LOD1-walkable L-staircase in NE quadrant (rise=2, run=4, width=12, 21 steps: 8 -> 50)
  // Flight A: East wall (x=130..141), South->North z=87..44 (11 steps, topY=10..30)
  clear(g, 128, FLOOR2 - 3, 26, 143, PLATE - 4, 89);
  for (let s = 0; s < 11; s += 1) {
    const zHi = 87 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 128, yTop, zLo, 143, PLATE - 4, zHi);
    box(g, 130, yBot, zLo, 141, yTop - 1, zHi, C.floorPlank);
  }
  // NE corner mid-landing (x=128..141, z=28..43, topY=30)
  clear(g, 128, 30, 26, 143, PLATE - 4, 43);
  box(g, 128, 27, 28, 141, 29, 43, C.floorPlank);
  box(g, 140, GRADE, 28, 141, 26, 29, C.pineDark);
  // Flight B: North wall (z=28..39), East->West x=127..88 (10 steps, topY=32..50)
  clear(g, 88, FLOOR2 - 3, 26, 127, PLATE - 4, 41);
  for (let s = 0; s < 10; s += 1) {
    const xHi = 127 - s * 4;
    const xLo = xHi - 3;
    const yTop = 32 + s * 2;
    const yBot = yTop - 4;
    clear(g, xLo, yTop, 26, xHi, PLATE - 4, 41);
    box(g, xLo, yBot, 28, xHi, yTop - 1, 39, C.floorPlank);
  }
  buildSteepShingleRoofAndRidgeMonitor(g);
  buildKineticMechanisms(g);

  // Native 0.0625m ArchitecturalRelief on South Granary Portal
  const wfFront = wallFrame(rawGrid, 'front', sc1(PLAN_D));
  archRing(wfFront, {
    center: sc0(CX),
    spring: sc0(GRADE + 20),
    radius: Math.round(MAIN_DOOR_HW * SCALE_S),
    thickness: Math.round(3 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: C.plinthCap,
    joint: C.ironDark,
    key: C.bronzeBright,
  });
  steppedPier(wfFront, {
    center: sc0(CX - MAIN_DOOR_HW - 5),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: C.plinthCap,
    trim: C.stoneSoot,
  });
  steppedPier(wfFront, {
    center: sc0(CX + MAIN_DOOR_HW + 5),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: C.plinthCap,
    trim: C.stoneSoot,
  });

  const { offX, offY, offZ } = measureOffsets(rawGrid);
  const mX = (vx) => r4((vx * SCALE_S + 0.5 * SCALE_S) * VS + offX);
  const mY = (vy) => r4(vy * SCALE_S * VS + offY);
  const mZ = (vz) => r4((vz * SCALE_S + 0.5 * SCALE_S) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * SCALE_S * VS), r4(p.hVox * SCALE_S * VS)]),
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
        amplitude: c.amp ?? 0.09,
      })
    )
  );

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'timber_granary_hoist_arm',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 16), mZ(PLAN_D + 2)]),
      amplitude: 0.28,
      speed: 0.9,
    }),
    Object.freeze({
      node: 'timber_granary_ridge_vent',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 47), mZ(CZ + 7)]),
      amplitude: 0.35,
      speed: 0.65,
    }),
    Object.freeze({
      node: 'timber_granary_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - 1), mY(GRADE + 1), mZ(PLAN_D - 3)]),
      amplitude: 0.45,
      speed: 0.75,
    }),
  ]);

  ctx.inspectGrid?.(rawGrid, 'root');

  const handle = finish(id, rawGrid, { ...ctx, lodLevel: lod }, {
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,11.625,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.684,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.302,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.684,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.302,"z":0,"hx":2.473,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.493,"z":-1.6315,"hx":2.282,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.493,"z":1.9135,"hx":2.282,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.302,"z":0,"hx":2.473,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.493,"z":0,"hx":2.282,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8182,0,-1.6315],[1.1238,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.493,0,-0.4954],[2.493,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8182,4.2,0],[1.1238,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.302,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.493,0,-1.6315]},{"id":"target_f0_goods_vault","kind":"room","at":[2.493,0,1.9135]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.302,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.493,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.684,"z":0,"hx":2.091,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.111,"z":-1.9135,"hx":2.664,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.111,"z":1.6315,"hx":2.664,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.684,"z":0,"hx":2.091,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.111,"z":0,"hx":2.664,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.4294,0,-1.9135],[0.5126,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.111,0,-0.9466],[2.111,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.4294,4.2,0],[0.5126,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.684,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.111,0,-1.9135]},{"id":"target_f0_goods_vault","kind":"room","at":[2.111,0,1.6315]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.684,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.111,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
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
function _ensureKineticTransform(node) {
  if (!node) return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const px = Array.isArray(node.position) ? node.position[0] : (node.position?.x ?? 0);
    const py = Array.isArray(node.position) ? node.position[1] : (node.position?.y ?? 0);
    const pz = Array.isArray(node.position) ? node.position[2] : (node.position?.z ?? 0);
    node.position = _makeKineticVec3(px, py, pz);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    node.quaternion = _makeKineticQuat(0, 0, 0, 1);
  }
  if (typeof node.updateMatrix !== 'function') node.updateMatrix = () => {};
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'timber_granary_hoist_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 7.625, 3.8125]),
    amplitude: 0.28,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'timber_granary_ridge_vent',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 9.5625, 0.4375]),
    amplitude: 0.35,
    speed: 0.65,
  }),
  Object.freeze({
    node: 'timber_granary_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.1875, 0.4375, 3.5]),
    amplitude: 0.45,
    speed: 0.75,
  }),
]);
