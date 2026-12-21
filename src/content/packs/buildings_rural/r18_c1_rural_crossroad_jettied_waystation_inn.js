/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_crossroad_jettied_waystation_inn.js
 * Phase 2 Part B (Wave P2R09 Seat 3) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c1_rural_crossroad_jettied_waystation_inn` (十字路口出挑二层驿站客栈 / Crossroad Jettied Waystation Inn)
 *
 * Key Remaster Improvements:
 * - Truly hollowed unobstructed front crossroad portal (clearWidth = 1.92m, clearHeight = 2.40m)
 *   and rear courtyard portal (clearWidth = 1.44m, clearHeight = 2.24m), zero glass/collider blockage
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `waystation_inn_swing_sign` (cantilevered swinging inn signboard),
 *   `waystation_inn_weathervane` (rooftop bronze weathervane & signal arrow),
 *   and `waystation_inn_front_door` (oak & iron-strap entrance door hinged open inside left jamb)
 * - Four atomicSpec v1 ports (`control` x2, `door` x1, `text` x1) paired with furnishingMeta.interactionSockets
 * - Four-facade high-relief architecture: dressed fieldstone base with corner quoins, pronounced jettied
 *   half-timbered upper story on carved oak corbel brackets, massive stone chimney stack, steep red clay
 *   tile gable roof with south dormer, and deep-recessed shuttered mullion windows
 * - Pure empty enterable 2-story inn shell (zero baked tables, beds, bars, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), zero legacy waterFeatures
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_crossroad_jettied_waystation_inn';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE_S = OLD_VS / VS; // 1.28
const DIM_X = 164;
const DIM_Y = 152;
const DIM_Z = 144;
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
const CX = 82;
const CZ = 72;

const GRADE = 6;
const FLOOR2 = 46;
const PLATE = 88;

// Ground floor stone footprint (8.96m x 7.04m)
const G_A = 26;
const G_B = 138;
const G_C = 28;
const G_D = 116;

// Pronounced jettied second floor footprint (9.92m x 7.84m, overhangs 0.48m on front/sides & 0.32m rear)
const J_A = 20;
const J_B = 144;
const J_C = 24;
const J_D = 122;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * OLD_VS);
const STORY2_M = r4((PLATE - FLOOR2) * OLD_VS);

const MAIN_DOOR_HW = 12; // 24 * 0.08 = 1.92m clear width (>= 1.1m)
const MAIN_DOOR_H = 30;  // 30 * 0.08 = 2.40m clear height (>= 2.1m)
const REAR_DOOR_HW = 9;  // 18 * 0.08 = 1.44m clear width (>= 1.1m)
const REAR_DOOR_H = 28;  // 28 * 0.08 = 2.24m clear height (>= 2.1m)

export const facadePlan = Object.freeze({
  a: G_A,
  b: G_B,
  c: G_C,
  d: G_D,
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
    r4((G_B - G_A) * OLD_VS),
    r4((G_D - G_C) * OLD_VS),
  ]),
  mainPortal: Object.freeze({
    id: 'inn_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
    clearHeightM: r4(MAIN_DOOR_H * OLD_VS),
    thresholdY: r4(GRADE * OLD_VS),
  }),
  rearPortal: Object.freeze({
    id: 'inn_rear_courtyard_portal',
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
    z: G_D,
    widthMeters: r4(MAIN_DOOR_HW * 2 * OLD_VS),
    heightMeters: r4(MAIN_DOOR_H * OLD_VS),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'inn_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4((G_D - CZ) * OLD_VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
      clearHeightM: r4(MAIN_DOOR_H * OLD_VS),
    }),
    Object.freeze({
      id: 'inn_rear_courtyard_portal',
      face: 'rear',
      x: 0,
      y: r4(GRADE * OLD_VS),
      z: r4((G_C - CZ) * OLD_VS),
      clearWidthM: r4(REAR_DOOR_HW * 2 * OLD_VS),
      clearHeightM: r4(REAR_DOOR_H * OLD_VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'crossroad_inn_ground_hall',
      name: '一层官道驿站石构大堂空壳',
      story: 1,
      floorY: r4(GRADE * OLD_VS),
      ceilingY: r4((FLOOR2 - 3) * OLD_VS),
      boundsVoxels: Object.freeze({
        x0: G_A + 4,
        x1: G_B - 4,
        z0: G_C + 4,
        z1: G_D - 4,
      }),
    }),
    Object.freeze({
      id: 'crossroad_inn_jettied_loft',
      name: '二层外挑半木构客房层空壳',
      story: 2,
      floorY: r4(FLOOR2 * OLD_VS),
      ceilingY: r4((PLATE - 3) * OLD_VS),
      boundsVoxels: Object.freeze({
        x0: J_A + 4,
        x1: J_B - 4,
        z0: J_C + 4,
        z1: J_D - 4,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '十字路口出挑二层驿站客栈',
  nameEn: 'Royal Crossroad Jettied Timber Waystation Inn',
  lore: '晨星王国官道十字路口的双层外挑半木构驿站客栈空壳，底层毛石勒脚与转角隅石稳固接地，二层由雕花橡木托架显著外挑承托半木斜撑墙面，西侧耸立粗大石砌壁炉烟囱，陡坡红瓦人字顶上装有铜质风标与锻铁摇摆招牌。',
  shortName: 'crossroad_jettied_waystation_inn',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  packId: 'pack_c1_buildings_rural_massing',
  polityId: 'kingdom_morningstar',
  buildingRole: 'crossroad_waystation_inn',
  massingTopology: 'jettied_upper',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SDIM_X, SDIM_Y, SDIM_Z]),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([G_A, G_B, G_C, G_D]),
  groundOffsetY: 0,
  minY: 0,
  primaryWidthM: r4((G_B - G_A) * OLD_VS),
  primaryDepthM: r4((G_D - G_C) * OLD_VS),
  primaryWallHeightM: r4(PLATE * OLD_VS),
  doorClearWidthM: r4(MAIN_DOOR_HW * 2 * OLD_VS),
  doorClearHeightM: r4(MAIN_DOOR_H * OLD_VS),
  shellSpec: SHELL_SPEC,
  tags: Object.freeze(['rural', 'waystation', 'inn', 'jettied_upper', 'morningstar', 'r18_remaster']),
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
  category: 'rural_waystation_inn',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('inn_swing_sign_socket', 'ring_sign_bell', [4.1, 0, 5.1], [4.1, 0.48, 4.4], [4.1, 0, 5.4], Math.PI),
    makeSocket('inn_weathervane_socket', 'check_wind_vane', [0, 0, 5.4], [0, 0.48, 4.7], [0, 0, 5.7], Math.PI),
    makeSocket('inn_main_portal_socket', 'open_inn_door', [0, 0, 5.1], [0, 0.48, 3.8], [0, 0, 5.5], Math.PI),
    makeSocket('inn_milestone_plaque_socket', 'read_text', [1.75, 0, 4.9], [1.75, 0.48, 4.1], [1.75, 0, 5.2], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inn_swing_sign_control',
      kind: 'control',
      node: 'waystation_inn_swing_sign',
      socket: 'inn_swing_sign_socket',
      at: Object.freeze([r4((J_B - 8 - CX) * OLD_VS), r4((FLOOR2 + 16) * OLD_VS), r4((J_D + 9 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_roof_weathervane_control',
      kind: 'control',
      node: 'waystation_inn_weathervane',
      socket: 'inn_weathervane_socket',
      at: Object.freeze([0, r4((PLATE + 45) * OLD_VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_main_front_door',
      kind: 'door',
      node: 'waystation_inn_front_door',
      socket: 'inn_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * OLD_VS), r4((GRADE + 15) * OLD_VS), r4((G_D - 10 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_main_front_door_control',
      kind: 'control',
      node: 'waystation_inn_front_door',
      socket: 'inn_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * OLD_VS), r4((GRADE + 15) * OLD_VS), r4((G_D - 10 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'inn_crossroad_milestone_plaque',
      kind: 'text',
      socket: 'inn_milestone_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 10 - CX) * OLD_VS), r4((GRADE + 16) * OLD_VS), r4((G_D + 2 - CZ) * OLD_VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const C = Object.freeze({
  // semantic: fieldstone_plinth_base
  plinthA: 0x52565c,
  plinthB: 0x656a70,
  plinthTrim: 0x858a8e,
  moss: 0x4b6340,
  // semantic: dressed_roadhouse_ashlar (1-voxel fine paint)
  stoneMain: paint('ashlar', 0xb6b0a2),
  stoneSec: paint('ashlar', 0xa19b8d),
  quoinDark: 0x767268,
  quoinLight: paint('ashlar', 0xd0c9ba),
  // semantic: jettied_lime_plaster (1-voxel fine paint)
  plasterMain: paint('plaster', 0xe6dcc8),
  plasterWarm: paint('plaster', 0xd8ccb4),
  // semantic: seasoned_oak_half_timber
  timberDark: 0x452d1d,
  timberMid: 0x66442b,
  timberPlank: paint('timber', 0x7d583a),
  timberLight: 0x99704c,
  shutterGreen: 0x2d5943,
  // semantic: clay_terracotta_roof_tile (1-voxel fine paint)
  tileMain: paint('tile', 0x9c452c),
  tileDark: paint('tile', 0x7d3420),
  tileLight: paint('tile', 0xb5573a),
  tileRidge: 0x632818,
  // semantic: hearth_chimney_stone
  chimneyStone: paint('ashlar', 0x6d6962),
  chimneyCap: 0x8f8a80,
  // semantic: forged_iron_and_bronze_signage
  ironDark: 0x2a2e33,
  ironMid: 0x454c54,
  bronzeMid: 0xa67c37,
  bronzeBright: 0xd6aa52,
  lanternGlow: 0xffe08a,
  floorStone: 0x78736a,
  floorBorder: 0x5c5851,
  awningRed: 0x8c2f27,
  awningCream: 0xe8dec8,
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

function buildGroundStoryStoneBase(g, clothSpecs) {
  // Grounded dressed-stone plinth flush at Y = 0
  box(g, G_A - 4, 0, G_C - 4, G_B + 4, 2, G_D + 4, C.plinthA);
  box(g, G_A - 2, 3, G_C - 2, G_B + 2, GRADE - 1, G_D + 2, C.plinthB);
  box(g, G_A - 3, GRADE - 1, G_C - 3, G_B + 3, GRADE - 1, G_C - 1, C.plinthTrim);
  box(g, G_A - 3, GRADE - 1, G_D + 1, G_B + 3, GRADE - 1, G_D + 3, C.plinthTrim);
  box(g, G_A - 3, GRADE - 1, G_C - 3, G_A - 1, GRADE - 1, G_D + 3, C.plinthTrim);
  box(g, G_B + 1, GRADE - 1, G_C - 3, G_B + 3, GRADE - 1, G_D + 3, C.plinthTrim);

  // Subtle moss tufts at north base corners
  box(g, G_A - 4, 0, G_C - 4, G_A + 4, 1, G_C - 4, C.moss);
  box(g, G_B - 4, 0, G_C - 4, G_B + 4, 1, G_C - 4, C.moss);

  // Ground floor dressed-stone masonry walls (thickness 4 voxels)
  box(g, G_A, GRADE, G_C, G_B, FLOOR2 - 1, G_C + 3, C.stoneMain);
  box(g, G_A, GRADE, G_D - 3, G_B, FLOOR2 - 1, G_D, C.stoneMain);
  box(g, G_A, GRADE, G_C, G_A + 3, FLOOR2 - 1, G_D, C.stoneMain);
  box(g, G_B - 3, GRADE, G_C, G_B, FLOOR2 - 1, G_D, C.stoneMain);

  // Corner alternating stone quoins on Story 1
  const corners = [
    [G_A, G_C, -1, -1],
    [G_B, G_C, 1, -1],
    [G_A, G_D, -1, 1],
    [G_B, G_D, 1, 1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    for (let y = GRADE; y < FLOOR2 - 3; y += 6) {
      const longX = ((y - GRADE) / 6) % 2 === 0;
      const col = longX ? C.quoinLight : C.quoinDark;
      const wx = longX ? 5 : 3;
      const wz = longX ? 3 : 5;
      const x0 = dx < 0 ? cx - 1 : cx - wx;
      const x1 = dx < 0 ? cx + wx : cx + 1;
      const z0 = dz < 0 ? cz - 1 : cz - wz;
      const z1 = dz < 0 ? cz + wz : cz + 1;
      box(g, x0, y, z0, x1, Math.min(y + 4, FLOOR2 - 3), z1, col);
    }
  }

  // Interior flagged stone floor (pure empty taproom shell)
  box(g, G_A + 4, GRADE - 2, G_C + 4, G_B - 4, GRADE - 1, G_D - 4, C.floorStone);
  box(g, G_A + 4, GRADE - 1, G_C + 4, G_B - 4, GRADE - 1, G_C + 6, C.floorBorder);
  box(g, G_A + 4, GRADE - 1, G_D - 6, G_B - 4, GRADE - 1, G_D - 4, C.floorBorder);

  // Front (South) wide stone threshold steps flush at Y = 0
  box(g, CX - MAIN_DOOR_HW - 5, 0, G_D + 2, CX + MAIN_DOOR_HW + 5, 1, G_D + 9, C.plinthB);
  box(g, CX - MAIN_DOOR_HW - 3, 2, G_D + 2, CX + MAIN_DOOR_HW + 3, 3, G_D + 6, C.plinthTrim);
  box(g, CX - MAIN_DOOR_HW - 2, 4, G_D + 1, CX + MAIN_DOOR_HW + 2, GRADE - 1, G_D + 4, C.quoinLight);

  // Projecting stone arch portal frame & oak lintel
  box(g, CX - MAIN_DOOR_HW - 4, GRADE, G_D, CX - MAIN_DOOR_HW - 1, GRADE + MAIN_DOOR_H + 2, G_D + 3, C.quoinLight);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, G_D, CX + MAIN_DOOR_HW + 4, GRADE + MAIN_DOOR_H + 2, G_D + 3, C.quoinLight);
  box(g, CX - MAIN_DOOR_HW - 5, GRADE + MAIN_DOOR_H + 1, G_D, CX + MAIN_DOOR_HW + 5, GRADE + MAIN_DOOR_H + 4, G_D + 4, C.timberDark);

  // Carved keystone & crossroad milestone plaque right of front portal (`inn_crossroad_milestone_plaque`)
  box(g, CX - 2, GRADE + MAIN_DOOR_H, G_D + 2, CX + 2, GRADE + MAIN_DOOR_H + 5, G_D + 5, C.quoinLight);
  const plaqueMat = paint('endgrain', C.bronzeBright);
  box(g, CX + MAIN_DOOR_HW + 7, GRADE + 12, G_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 20, G_D + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 6, GRADE + 11, G_D + 1, CX + MAIN_DOOR_HW + 14, GRADE + 11, G_D + 2, C.ironDark);
  box(g, CX + MAIN_DOOR_HW + 6, GRADE + 21, G_D + 1, CX + MAIN_DOOR_HW + 14, GRADE + 21, G_D + 2, C.ironDark);

  // Wall-mounted bronze porch lanterns flanking front portal
  for (const sx of [CX - MAIN_DOOR_HW - 6, CX + MAIN_DOOR_HW + 6]) {
    box(g, sx, GRADE + 24, G_D + 1, sx + 1, GRADE + 25, G_D + 4, C.ironDark);
    box(g, sx - 1, GRADE + 19, G_D + 2, sx + 1, GRADE + 23, G_D + 4, C.bronzeMid);
    box(g, sx, GRADE + 20, G_D + 3, sx, GRADE + 22, G_D + 3, C.lanternGlow);
  }

  // Truly hollowed unobstructed front main inn portal (clearWidth = 1.92m, clearHeight = 2.40m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, G_D - 6, CX + MAIN_DOOR_HW, GRADE + MAIN_DOOR_H - 1, G_D + 5);

  // Rear courtyard portal & stone steps flush at Y = 0
  box(g, CX - REAR_DOOR_HW - 3, 0, G_C - 7, CX + REAR_DOOR_HW + 3, 2, G_C - 2, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 2, 3, G_C - 4, CX + REAR_DOOR_HW + 2, GRADE - 1, G_C - 1, C.plinthTrim);
  box(g, CX - REAR_DOOR_HW - 3, GRADE, G_C - 2, CX - REAR_DOOR_HW - 1, GRADE + REAR_DOOR_H + 1, G_C, C.quoinLight);
  box(g, CX + REAR_DOOR_HW + 1, GRADE, G_C - 2, CX + REAR_DOOR_HW + 3, GRADE + REAR_DOOR_H + 1, G_C, C.quoinLight);
  box(g, CX - REAR_DOOR_HW - 4, GRADE + REAR_DOOR_H, G_C - 3, CX + REAR_DOOR_HW + 4, GRADE + REAR_DOOR_H + 3, G_C, C.timberDark);
  clear(g, CX - REAR_DOOR_HW, GRADE, G_C - 4, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, G_C + 6);

  // Front crossroad cloth tavern awnings over Story 1 flanking windows (`clothParts`, pin: 'top')
  for (const side of [-1, 1]) {
    const ax = side < 0 ? G_A + 22 : G_B - 22;
    box(g, ax - 11, GRADE + 25, G_D, ax - 10, GRADE + 27, G_D + 7, C.timberDark);
    box(g, ax + 10, GRADE + 25, G_D, ax + 11, GRADE + 27, G_D + 7, C.timberDark);
    clothSpecs.push({
      vx: ax,
      vy: GRADE + 26,
      vz: G_D + 4,
      wM: r4(22 * VS),
      hM: r4(9 * VS),
      rot: [0.42, 0, 0],
      tint: side < 0 ? C.awningRed : C.awningCream,
      pin: 'top',
      amp: 0.09,
    });
  }
}

function buildJettiedSecondStoryHalfTimber(g) {
  // Carved dark-oak jetty bressummer beams & corbel brackets supporting the overhanging 2nd floor
  box(g, J_A - 1, FLOOR2 - 3, J_C - 1, J_B + 1, FLOOR2, J_D + 1, C.timberDark);

  // Row of projecting oak corbel brackets under front (+Z) and rear (-Z) jetty overhangs
  for (let bx = J_A + 4; bx <= J_B - 4; bx += 12) {
    // Front stepped corbel
    box(g, bx - 1, FLOOR2 - 7, G_D, bx + 1, FLOOR2 - 4, J_D - 2, C.timberMid);
    box(g, bx - 1, FLOOR2 - 10, G_D, bx + 1, FLOOR2 - 7, G_D + 2, C.timberDark);
    // Rear stepped corbel
    box(g, bx - 1, FLOOR2 - 7, J_C + 2, bx + 1, FLOOR2 - 4, G_C, C.timberMid);
    box(g, bx - 1, FLOOR2 - 10, G_C - 2, bx + 1, FLOOR2 - 7, G_C, C.timberDark);
  }
  // Corbel brackets under left (-X) and right (+X) jetty overhangs
  for (let bz = J_C + 6; bz <= J_D - 6; bz += 12) {
    box(g, J_A + 2, FLOOR2 - 7, bz - 1, G_A, FLOOR2 - 4, bz + 1, C.timberMid);
    box(g, G_A - 2, FLOOR2 - 10, bz - 1, G_A, FLOOR2 - 7, bz + 1, C.timberDark);
    box(g, G_B, FLOOR2 - 7, bz - 1, J_B - 2, FLOOR2 - 4, bz + 1, C.timberMid);
    box(g, G_B, FLOOR2 - 10, bz - 1, G_B + 2, FLOOR2 - 7, bz + 1, C.timberDark);
  }

  // Story 2 interior oak floor deck (stairwell opening & stairs are carved after windows)
  clear(g, J_A + 4, FLOOR2, J_C + 4, J_B - 4, FLOOR2, J_D - 4);
  box(g, J_A + 4, FLOOR2 - 2, J_C + 4, J_B - 4, FLOOR2 - 1, J_D - 4, C.timberPlank);

  // Story 2 cream lime-plaster exterior walls (thickness 4 voxels)
  box(g, J_A, FLOOR2, J_C, J_B, PLATE, J_C + 3, C.plasterMain);
  box(g, J_A, FLOOR2, J_D - 3, J_B, PLATE, J_D, C.plasterMain);
  box(g, J_A, FLOOR2, J_C, J_A + 3, PLATE, J_D, C.plasterWarm);
  box(g, J_B - 3, FLOOR2, J_C, J_B, PLATE, J_D, C.plasterWarm);

  // Proud dark-oak half-timber framing: corner posts, mid-rail, top wall plate, vertical studs & diagonal braces
  const midY = FLOOR2 + 20;
  // Horizontal mid-rail & top plate proud by 1 voxel on all 4 faces
  for (const hy of [FLOOR2, midY, PLATE - 2]) {
    box(g, J_A - 1, hy, J_D, J_B + 1, hy + 2, J_D + 1, C.timberDark);
    box(g, J_A - 1, hy, J_C - 1, J_B + 1, hy + 2, J_C, C.timberDark);
    box(g, J_A - 1, hy, J_C - 1, J_A, hy + 2, J_D + 1, C.timberDark);
    box(g, J_B, hy, J_C - 1, J_B + 1, hy + 2, J_D + 1, C.timberDark);
  }

  // Vertical oak posts on South (+Z) and North (-Z) facades
  for (let px = J_A; px <= J_B; px += 18) {
    box(g, px - 1, FLOOR2, J_D, px + 1, PLATE, J_D + 1, C.timberDark);
    box(g, px - 1, FLOOR2, J_C - 1, px + 1, PLATE, J_C, C.timberDark);
  }
  box(g, J_B - 1, FLOOR2, J_D, J_B + 1, PLATE, J_D + 1, C.timberDark);
  box(g, J_B - 1, FLOOR2, J_C - 1, J_B + 1, PLATE, J_C, C.timberDark);

  // Vertical oak posts on West (-X) and East (+X) facades
  for (let pz = J_C; pz <= J_D; pz += 18) {
    box(g, J_A - 1, FLOOR2, pz - 1, J_A, PLATE, pz + 1, C.timberDark);
    box(g, J_B, FLOOR2, pz - 1, J_B + 1, PLATE, pz + 1, C.timberDark);
  }

  // Diagonal oak braces on corner bays (front, rear, east, west) for authentic half-timber relief
  for (let i = 0; i < 16; i += 1) {
    const dy = FLOOR2 + 2 + i;
    // South & North left/right corner braces
    box(g, J_A + 2 + i, dy, J_D, J_A + 3 + i, dy + 1, J_D + 1, C.timberMid);
    box(g, J_B - 3 - i, dy, J_D, J_B - 2 - i, dy + 1, J_D + 1, C.timberMid);
    box(g, J_A + 2 + i, dy, J_C - 1, J_A + 3 + i, dy + 1, J_C, C.timberMid);
    box(g, J_B - 3 - i, dy, J_C - 1, J_B - 2 - i, dy + 1, J_C, C.timberMid);
    // West & East corner braces
    box(g, J_A - 1, dy, J_C + 2 + i, J_A, dy + 1, J_C + 3 + i, C.timberMid);
    box(g, J_B, dy, J_D - 3 - i, J_B + 1, dy + 1, J_D - 2 - i, C.timberMid);
  }

  // Exposed interior timber ceiling joists at PLATE - 2
  for (let x = J_A + 14; x <= J_B - 14; x += 18) {
    box(g, x - 1, PLATE - 3, J_C + 4, x + 1, PLATE - 1, J_D - 4, C.timberDark);
  }
}

function buildFourFacadeWindowsAndChimney(g, glassSpecs, clothSpecs) {
  const addWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ, withShutters) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    // Deep projecting timber sill & lintel
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.timberDark);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 2, wz + (dirZ > 0 ? 2 : 1), C.timberDark);
    // Central oak mullion & transom
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.timberMid);
    box(g, wx - wHalf, wy + Math.floor(hTotal * 0.55), wz, wx + wHalf, wy + Math.floor(hTotal * 0.55), wz, C.timberMid);
    // Optional forest-green wooden shutters flanking the frame
    if (withShutters) {
      const sZ = dirZ > 0 ? wz + 1 : wz - 1;
      box(g, wx - wHalf - 5, wy, sZ, wx - wHalf - 1, wy + hTotal, sZ, C.shutterGreen);
      box(g, wx + wHalf + 1, wy, sZ, wx + wHalf + 5, wy + hTotal, sZ, C.shutterGreen);
    }
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xd9e8c8,
    });
  };

  const addWindowX = (wx, wy, wz, wHalf, hTotal, dirX, withShutters) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.timberDark);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 2, wz + wHalf + 2, C.timberDark);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.timberMid);
    box(g, wx, wy + Math.floor(hTotal * 0.55), wz - wHalf, wx, wy + Math.floor(hTotal * 0.55), wz + wHalf, C.timberMid);
    if (withShutters) {
      const sX = dirX > 0 ? wx + 1 : wx - 1;
      box(g, sX, wy, wz - wHalf - 5, sX, wy + hTotal, wz - wHalf - 1, C.shutterGreen);
      box(g, sX, wy, wz + wHalf + 1, sX, wy + hTotal, wz + wHalf + 5, C.shutterGreen);
    }
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0xd9e8c8,
    });
  };

  // South (+Z) Story 1 & Story 2 windows
  for (const wx of [G_A + 22, G_B - 22]) {
    addWindowZ(wx, GRADE + 10, G_D, 6, 13, 1, false);
  }
  for (const wx of [J_A + 27, CX, J_B - 27]) {
    addWindowZ(wx, FLOOR2 + 12, J_D, 6, 15, 1, true);
  }

  // North (-Z) Story 1 & Story 2 windows
  for (const wx of [G_A + 22, G_B - 22]) {
    addWindowZ(wx, GRADE + 10, G_C, 6, 13, -1, false);
  }
  for (const wx of [J_A + 27, CX, J_B - 27]) {
    addWindowZ(wx, FLOOR2 + 12, J_C, 6, 15, -1, true);
  }

  // East (+X) Story 1 & Story 2 windows (2 bays)
  for (const wz of [CZ - 18, CZ + 18]) {
    addWindowX(G_B, GRADE + 11, wz, 6, 13, 1, false);
    addWindowX(J_B, FLOOR2 + 12, wz, 6, 15, 1, true);
  }

  // West (-X) Story 1 & Story 2 windows flanking the massive stone chimney stack
  for (const wz of [CZ - 22, CZ + 22]) {
    addWindowX(G_A, GRADE + 11, wz, 5, 13, -1, false);
    addWindowX(J_A, FLOOR2 + 12, wz, 5, 15, -1, true);
  }

  // Massive battered stone fireplace chimney stack on West (-X) flank flush at Y = 0
  box(g, G_A - 10, 0, CZ - 9, G_A + 1, FLOOR2 - 2, CZ + 9, C.chimneyStone);
  box(g, J_A - 6, FLOOR2 - 2, CZ - 7, J_A + 2, PLATE + 8, CZ + 7, C.chimneyStone);
  box(g, J_A - 5, PLATE + 9, CZ - 6, J_A + 1, PLATE + 44, CZ + 6, C.chimneyStone);
  // Chimney stone drip courses & crown cap + twin terracotta chimney pots
  box(g, J_A - 7, FLOOR2 - 3, CZ - 8, J_A + 2, FLOOR2 - 1, CZ + 8, C.chimneyCap);
  box(g, J_A - 6, PLATE + 43, CZ - 7, J_A + 2, PLATE + 45, CZ + 7, C.chimneyCap);
  box(g, J_A - 4, PLATE + 46, CZ - 4, J_A - 1, PLATE + 51, CZ - 1, C.tileMain);
  box(g, J_A - 4, PLATE + 46, CZ + 1, J_A - 1, PLATE + 51, CZ + 4, C.tileMain);
  // Hollow empty interior hearth opening on West ground wall (zero baked fire/logs)
  clear(g, G_A - 3, GRADE, CZ - 5, G_A + 4, GRADE + 16, CZ + 5);
  box(g, G_A + 2, GRADE + 16, CZ - 7, G_A + 5, GRADE + 18, CZ + 7, C.timberDark);

  // Rear courtyard small heraldic pennant (`clothParts`, pin: 'top')
  clothSpecs.push({
    vx: CX,
    vy: PLATE - 6,
    vz: J_C - 3,
    wM: r4(10 * VS),
    hM: r4(18 * VS),
    rot: [0, Math.PI, 0],
    tint: C.awningRed,
    pin: 'top',
    amp: 0.11,
  });
}

function buildSteepRedTileGableRoofAndDormer(g, glassSpecs) {
  // Main steep E-W pitched red clay tile roof (span Z = J_C - 5 .. J_D + 5, overhang X = J_A - 5 .. J_B + 5)
  const zMin = J_C - 5;
  const zMax = J_D + 5;
  const halfSpan = Math.floor((zMax - zMin) * 0.5);
  const roofH = 42; // steep 42-voxel pitch (3.36m rise)

  for (let s = 0; s <= roofH; s += 1) {
    const y = PLATE + s;
    const inset = Math.floor((s / roofH) * halfSpan);
    const z0 = zMin + inset;
    const z1 = zMax - inset;
    if (z1 < z0) break;

    const tileCol = s % 4 === 0 ? C.tileDark : (s % 4 === 2 ? C.tileLight : C.tileMain);
    // South and North sloped roof planes (3-voxel thick hollow shell)
    box(g, J_A - 5, y, z0, J_B + 5, y, Math.min(z0 + 3, z1), tileCol);
    box(g, J_A - 5, y, Math.max(z1 - 3, z0), J_B + 5, y, z1, tileCol);

    // West and East half-timbered gable end triangles inside the slope
    if (z1 - z0 >= 6) {
      box(g, J_A, y, z0 + 3, J_A + 3, y, z1 - 3, C.plasterMain);
      box(g, J_B - 3, y, z0 + 3, J_B, y, z1 - 3, C.plasterMain);
      // Dark-oak bargeboards framing the gable rakes
      box(g, J_A - 5, y, z0, J_A - 3, y, z0 + 2, C.timberDark);
      box(g, J_A - 5, y, z1 - 2, J_A - 3, y, z1, C.timberDark);
      box(g, J_B + 3, y, z0, J_B + 5, y, z0 + 2, C.timberDark);
      box(g, J_B + 3, y, z1 - 2, J_B + 5, y, z1, C.timberDark);
    }
  }

  // Timber king-post & collar beam relief on East & West gable triangles
  box(g, J_A - 1, PLATE, CZ - 1, J_A, PLATE + roofH - 4, CZ + 1, C.timberDark);
  box(g, J_B, PLATE, CZ - 1, J_B + 1, PLATE + roofH - 4, CZ + 1, C.timberDark);
  box(g, J_A - 1, PLATE + 18, CZ - 24, J_A, PLATE + 20, CZ + 24, C.timberDark);
  box(g, J_B, PLATE + 18, CZ - 24, J_B + 1, PLATE + 20, CZ + 24, C.timberDark);

  // Terracotta ridge cap along roof crest
  box(g, J_A - 5, PLATE + roofH, CZ - 2, J_B + 5, PLATE + roofH + 2, CZ + 2, C.tileRidge);

  // Prominent South Cross-Gable Dormer facing the crossroad (`x = CX - 16 .. CX + 16`)
  const dW = 16;
  const dZ = J_D + 2;
  const dBaseY = PLATE + 4;
  const dTopY = PLATE + 30;
  // Dormer plaster cheek walls & front face
  box(g, CX - dW, dBaseY, J_D - 18, CX - dW + 2, dTopY - 8, dZ, C.plasterMain);
  box(g, CX + dW - 2, dBaseY, J_D - 18, CX + dW, dTopY - 8, dZ, C.plasterMain);
  box(g, CX - dW, dBaseY, dZ - 2, CX + dW, dTopY - 8, dZ, C.plasterMain);
  // Dormer half-timber posts
  box(g, CX - dW, dBaseY, dZ, CX - dW + 2, dTopY - 8, dZ + 1, C.timberDark);
  box(g, CX + dW - 2, dBaseY, dZ, CX + dW, dTopY - 8, dZ + 1, C.timberDark);
  // Dormer pitched clay-tile roof
  for (let s = 0; s <= 18; s += 1) {
    const y = dTopY - 10 + s;
    const x0 = CX - dW - 3 + s;
    const x1 = CX + dW + 3 - s;
    if (x1 < x0) break;
    const col = s % 3 === 0 ? C.tileDark : C.tileMain;
    box(g, x0, y, J_D - 22, Math.min(x0 + 2, x1), y, dZ + 4, col);
    box(g, Math.max(x1 - 2, x0), y, J_D - 22, x1, y, dZ + 4, col);
    if (x1 - x0 >= 6) {
      box(g, x0 + 2, y, dZ - 2, x1 - 2, y, dZ, C.plasterMain);
    }
  }
  box(g, CX - 1, dTopY + 8, J_D - 22, CX + 1, dTopY + 10, dZ + 4, C.tileRidge);

  // Dormer central loft window with recessed glass pane
  clear(g, CX - 6, dBaseY + 4, dZ - 3, CX + 6, dBaseY + 16, dZ + 2);
  box(g, CX, dBaseY + 4, dZ, CX, dBaseY + 16, dZ, C.timberMid);
  glassSpecs.push({
    vx: CX,
    vy: dBaseY + 10,
    vz: dZ - 1,
    wVox: 12,
    hVox: 12,
    rotY: 0,
    tint: 0xd9e8c8,
  });
}

function buildKineticMechanisms(g) {
  // 1. `waystation_inn_front_door`: Heavy oak & forged-iron inn door leaf hinged open flat against
  //    the interior left portal reveal (`x = CX - MAIN_DOOR_HW - 2 .. CX - MAIN_DOOR_HW - 1`,
  //    `z = G_D - 18 .. G_D - 3`) so the 1.92m entrance passage stays 100% clear.
  const doorMat = 'waystation_inn_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 2;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = G_D - 18;
  const dZ1 = G_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 28, dZ1, C.timberMid, doorMat);
  for (const by of [GRADE + 5, GRADE + 14, GRADE + 23]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 1, dZ1, C.ironDark, doorMat);
  }
  box(g, dX1 + 1, GRADE + 13, dZ0 + 3, dX1 + 1, GRADE + 15, dZ0 + 4, C.bronzeBright, doorMat);

  // 2. `waystation_inn_swing_sign`: Forged-iron cantilevered arm + swinging carved oak & gilt
  //    crossroad inn signboard projecting from the front-right jettied corner (`x = J_B - 8`).
  const signMat = 'waystation_inn_swing_sign';
  const sx = J_B - 8;
  const sy = FLOOR2 + 16;
  // Static wall mounting bracket (iron, non-kinetic)
  box(g, sx - 1, sy + 7, J_D, sx + 1, sy + 9, J_D + 14, C.ironDark);
  box(g, sx - 1, sy + 1, J_D, sx + 1, sy + 7, J_D + 2, C.ironDark);
  // Kinetic hanging chains, oak signboard frame & gilt mug/compass emblem
  box(g, sx, sy + 4, J_D + 5, sx, sy + 6, J_D + 5, C.ironMid, signMat);
  box(g, sx, sy + 4, J_D + 12, sx, sy + 6, J_D + 12, C.ironMid, signMat);
  box(g, sx - 1, sy - 6, J_D + 4, sx + 1, sy + 4, J_D + 13, C.timberDark, signMat);
  box(g, sx - 1, sy - 4, J_D + 6, sx + 1, sy + 2, J_D + 11, C.bronzeBright, signMat);
  box(g, sx - 1, sy - 2, J_D + 8, sx + 1, sy, J_D + 9, C.awningRed, signMat);

  // 3. `waystation_inn_weathervane`: Rooftop burnished-bronze weathervane & crossroad signal arrow
  //    mounted atop the central terracotta roof ridge (`x = CX, z = CZ, y = PLATE + 43 .. 55`).
  const vaneMat = 'waystation_inn_weathervane';
  const vy = PLATE + 43;
  // Vertical mast & cardinal cross-bars
  box(g, CX, vy, CZ, CX, vy + 12, CZ, C.ironDark, vaneMat);
  box(g, CX - 4, vy + 5, CZ, CX + 4, vy + 5, CZ, C.bronzeMid, vaneMat);
  box(g, CX, vy + 5, CZ - 4, CX, vy + 5, CZ + 4, C.bronzeMid, vaneMat);
  // Spinning gilt arrow & tail fin at top
  box(g, CX - 7, vy + 9, CZ, CX + 7, vy + 10, CZ, C.bronzeBright, vaneMat);
  box(g, CX - 8, vy + 8, CZ, CX - 5, vy + 11, CZ, C.bronzeBright, vaneMat);
  box(g, CX + 5, vy + 8, CZ, CX + 7, vy + 11, CZ, C.bronzeMid, vaneMat);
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
  const rawGrid = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const g = makeScaledGrid(rawGrid);
  const glassSpecs = [];
  const clothSpecs = [];

  buildGroundStoryStoneBase(g, clothSpecs);
  buildJettiedSecondStoryHalfTimber(g);
  buildFourFacadeWindowsAndChimney(g, glassSpecs, clothSpecs);
  // Continuous LOD0/LOD1-walkable L-staircase in NE quadrant (rise=2, run=4, 12-voxel clear width)
  // Flight A: East wall (x=122..133), South->North z=97..46 (13 steps, y=6 -> 32)
  clear(g, 120, FLOOR2 - 3, 32, 134, PLATE - 4, 101);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 97 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 120, yTop, zLo, 134, PLATE - 4, zHi);
    box(g, 122, yBot, zLo, 133, yTop - 1, zHi, C.timberMid);
  }
  // NE corner mid-landing (x=120..133, z=32..45, top y=32)
  clear(g, 120, 32, 32, 134, PLATE - 4, 45);
  box(g, 120, 29, 32, 133, 31, 45, C.timberPlank);
  box(g, 132, GRADE, 32, 133, 29, 33, C.timberDark);
  // Flight B: North wall (z=32..43), East->West x=119..92 (7 steps, y=32 -> 46, clears rear door x=73..91)
  clear(g, 92, FLOOR2 - 3, 32, 119, PLATE - 4, 45);
  for (let s = 0; s < 7; s += 1) {
    const xHi = 119 - s * 4;
    const xLo = xHi - 3;
    const yTop = 34 + s * 2;
    const yBot = yTop - 4;
    clear(g, xLo, yTop, 32, xHi, PLATE - 4, 45);
    box(g, xLo, yBot, 32, xHi, yTop - 1, 43, C.timberMid);
  }
  buildSteepRedTileGableRoofAndDormer(g, glassSpecs);
  buildKineticMechanisms(g);

  // Native 0.0625m ArchitecturalRelief on South Crossroad Portal & North Rear Portal
  const wfFront = wallFrame(rawGrid, 'front', sc1(G_D));
  archRing(wfFront, {
    center: sc0(CX),
    spring: sc0(GRADE + 18),
    radius: Math.round(MAIN_DOOR_HW * SCALE_S),
    thickness: Math.round(3 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: C.quoinLight,
    joint: C.quoinDark,
    key: C.bronzeBright,
  });
  steppedPier(wfFront, {
    center: sc0(CX - MAIN_DOOR_HW - 5),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: C.quoinLight,
    trim: C.quoinDark,
  });
  steppedPier(wfFront, {
    center: sc0(CX + MAIN_DOOR_HW + 5),
    base: sc0(GRADE),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: C.quoinLight,
    trim: C.quoinDark,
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
      node: 'waystation_inn_swing_sign',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([mX(J_B - 8), mY(FLOOR2 + 23), mZ(J_D + 9)]),
      amplitude: 0.24,
      speed: 1.35,
    }),
    Object.freeze({
      node: 'waystation_inn_weathervane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 52), mZ(CZ)]),
      amplitude: 6.2832,
      speed: 0.65,
    }),
    Object.freeze({
      node: 'waystation_inn_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - 1), mY(GRADE + 1), mZ(G_D - 3)]),
      amplitude: 0.45,
      speed: 0.8,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.9376,11.5,9.4376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4565,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.107,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4565,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.107,"z":0,"hx":2.2618,"hz":3.6188,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.2818,"z":-1.6746,"hx":2.087,"hz":1.9442,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.2818,"z":1.9642,"hx":2.087,"hz":1.6547,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.107,"z":0,"hx":2.2618,"hz":3.6188,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.2818,"z":0,"hx":2.087,"hz":3.6188,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.7499,0,-1.6746],[1.0296,0,-1.6746]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.2818,0,-0.5081],[2.2818,0,0.9714]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.7499,4.2,0],[1.0296,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.107,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.2818,0,-1.6746]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.2818,0,1.9642]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.107,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.2818,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.4565,"z":0,"hx":1.9123,"hz":3.6188,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":1.9323,"z":-1.9641,"hx":2.4366,"hz":1.6547,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":1.9323,"z":1.6746,"hx":2.4366,"hz":1.9442,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.4565,"z":0,"hx":1.9123,"hz":3.6188,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":1.9323,"z":0,"hx":2.4366,"hz":3.6188,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.3091,0,-1.9641],[0.4703,0,-1.9641]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[1.9323,0,-0.9713],[1.9323,0,0.5081]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.3091,4.2,0],[0.4703,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.4565,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[1.9323,0,-1.9641]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[1.9323,0,1.6746]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.4565,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[1.9323,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'waystation_inn_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([4.3887, 5.52, 4.3012]),
    amplitude: 0.24,
    speed: 1.35,
  }),
  Object.freeze({
    node: 'waystation_inn_weathervane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0688, 11.2, -0.4188]),
    amplitude: 6.2832,
    speed: 0.65,
  }),
  Object.freeze({
    node: 'waystation_inn_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.9712, 0.56, 2.8613]),
    amplitude: 0.45,
    speed: 0.8,
  }),
]);
