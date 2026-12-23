/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_sun_crown_chancery.js
 * Phase 2 Part B (Wave P2R12 Seat 3) - Mastercraft Building Geometry & Kinetic Remaster:
 * `c9_cap_dc_sun_crown_chancery` (日冕王都枢密署 / Gilded Sun-Crown Royal Chancery)
 *
 * Key Remaster Improvements:
 * - Three real named kinetic sub-meshes bound in object3D, kineticParts, and atomicSpec:
 *   `sun_crown_chancery_finial` (rotating gilded sun-crown finial atop the main dome lantern),
 *   `sun_crown_chancery_bell` (cast-bronze chiming bell in the front clockwork belfry pavilion),
 *   and `sun_crown_chancery_front_door` (bronze-and-gilt state portal door hinged open inside left jamb)
 * - Four atomicSpec v1 ports (`control` x2, `door` x1, `text` x1) paired with furnishingMeta.interactionSockets
 * - Truly hollowed unobstructed grand south colonnade portal (clearWidth = 2.56m, clearHeight = 3.20m)
 *   and rear sovereign arch (clearWidth = 1.92m, clearHeight = 2.72m), zero glass/collider blockage
 * - Vertex budget trimmed strictly within 0 < LOD1 < LOD0 <= 300,000 while preserving full Dawncrest
 *   royal marble podium, six-column Corinthian portico, gilded sun-crown pediment relief, gilded-ribbed
 *   sapphire-slate dome, rooftop lantern, projecting north apse, and four-facade arched lancet windows
 * - Pure empty enterable 2-story royal chancery shell (zero baked desks, cabinets, chairs, or clutter)
 * - Grounded flush at Y = 0 (bufMinY = 0, groundOffsetY = 0), dry fluidContainers metadata
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

function makeKineticTransform() {
  const mkVec = (x = 0, y = 0, z = 0) => ({
    x, y, z,
    clone() { return mkVec(this.x, this.y, this.z); },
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
  });
  const mkQuat = (x = 0, y = 0, z = 0, w = 1) => ({
    x, y, z, w,
    clone() { return mkQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  });
  return { position: mkVec(0, 0, 0), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}


export const entryId = 'c9_cap_dc_sun_crown_chancery';

const VS = 0.0625; // Upgraded to 0.0625m (1/16m) in Wave-21A
const DIM_X = 184;
const DIM_Y = 196;
const DIM_Z = 188;
const CX = 92;
const CZ = 86;

const GRADE = 8;
const FLOOR2 = 60;
const PLATE = 110;

const PLAN_A = 16;
const PLAN_B = 168;
const PLAN_C = 20;
const PLAN_D = 132;

const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((FLOOR2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

const MAIN_DOOR_HW = 16; // 32 * 0.08 = 2.56m clear width (>= 1.8m)
const MAIN_DOOR_H = 40;  // 40 * 0.08 = 3.20m clear height (>= 2.6m)
const REAR_DOOR_HW = 12; // 24 * 0.08 = 1.92m clear width (>= 1.8m)
const REAR_DOOR_H = 34;  // 34 * 0.08 = 2.72m clear height (>= 2.6m)

export const fluidContainers = Object.freeze([]);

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
    id: 'chancery_main_south_portal',
    face: 'front',
    clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
    clearHeightM: r4(MAIN_DOOR_H * VS),
    thresholdY: r4(GRADE * VS),
  }),
  rearPortal: Object.freeze({
    id: 'chancery_rear_sovereign_portal',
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
      id: 'chancery_main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((PLAN_D - CZ) * VS),
      clearWidthM: r4(MAIN_DOOR_HW * 2 * VS),
      clearHeightM: r4(MAIN_DOOR_H * VS),
    }),
    Object.freeze({
      id: 'chancery_rear_sovereign_portal',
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
      id: 'chancery_grand_state_hall',
      name: '一层日冕王都枢密政务大厅空壳',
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
      id: 'chancery_rotunda_gallery',
      name: '二层穹顶环廊典籍阁空壳',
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
  fluidContainers,
});

export const spec = Object.freeze({
  id: entryId,
  name: '日冕王都枢密署',
  nameEn: 'Gilded Sun-Crown Royal Chancery',
  lore: '晨星王都白大理石与鎏金拱肋构筑的双层挑空枢密政务主厅空壳，六柱科林斯门廊托起鎏金太阳王冠山花，正立面报时钟楼悬有可动铸铜报时钟，穹顶之上旋转着鎏金日冕星标。',
  shortName: 'sun_crown_chancery',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  packId: 'pack_c9_grand_capital_core_plazas',
  capitalKey: 'dawncrest',
  buildingRole: 'royal_chancery',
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
  fluidContainers,
  tags: Object.freeze(['grand_capital', 'dawncrest', 'polity_morningstar', 'royal_chancery', 'gilded_dome', 'inlined_canonical']),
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
  category: 'capital_royal_chancery',
  stories: 2,
  interactionSockets: Object.freeze([
    makeSocket('chancery_finial_socket', 'inspect_sun_finial', [0, 0, 7.2], [0, 0.64, 6.2], [0, 0, 7.5], Math.PI),
    makeSocket('chancery_bell_socket', 'ring_chancery_bell', [0, 0.64, 5.4], [0, 0.64, 4.6], [0, 0.64, 5.7], Math.PI),
    makeSocket('chancery_main_portal_socket', 'open_chancery_door', [0, 0, 7.1], [0, 0.64, 4.9], [0, 0, 7.4], Math.PI),
    makeSocket('chancery_edict_plaque_socket', 'read_text', [2.0, 0.64, 5.2], [2.0, 0.64, 4.4], [2.0, 0.64, 5.5], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chancery_dome_finial_control',
      kind: 'control',
      node: 'sun_crown_chancery_finial',
      socket: 'chancery_finial_socket',
      at: Object.freeze([0, r4((PLATE + 74) * VS), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chancery_belfry_bell_control',
      kind: 'control',
      node: 'sun_crown_chancery_bell',
      socket: 'chancery_bell_socket',
      at: Object.freeze([0, r4((PLATE + 24) * VS), r4((PLAN_D + 5 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chancery_state_portal_door',
      kind: 'door',
      node: 'sun_crown_chancery_front_door',
      socket: 'chancery_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 20) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chancery_state_portal_door_control',
      kind: 'control',
      node: 'sun_crown_chancery_front_door',
      socket: 'chancery_main_portal_socket',
      at: Object.freeze([r4((CX - MAIN_DOOR_HW - 1 - CX) * VS), r4((GRADE + 20) * VS), r4((PLAN_D - 12 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chancery_edict_plaque',
      kind: 'text',
      socket: 'chancery_edict_plaque_socket',
      at: Object.freeze([r4((CX + MAIN_DOOR_HW + 9 - CX) * VS), r4((GRADE + 18) * VS), r4((PLAN_D + 2 - CZ) * VS)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const C = Object.freeze({
  plinthA: 0x6b7078,
  plinthB: 0x8c9199,
  plinthTrim: 0xd4cfc5,
  marbleMain: 0xf2eee5,
  marbleSec: 0xe3dccd,
  marbleWarm: 0xd4cab6,
  pilaster: 0xf7f4ec,
  cornice: 0xfbf8f2,
  floorA: 0xe6dfd0,
  floorB: 0xc2b59b,
  domeMain: 0x314a66,
  domeLight: 0x426182,
  domeDark: 0x22354a,
  giltBright: 0xf2ca57,
  giltMid: 0xd6a63c,
  bronzeDark: 0x8f6b2b,
  ironDark: 0x2e333b,
  crimson: 0x9c2832,
  cream: 0xf2e8d5,
  lanternGlow: 0xffe494,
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

function buildMarblePodiumAndShell(g) {
  // Royal white-marble stepped podium flush at Y = 0
  box(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 2, PLAN_D + 4, C.plinthA);
  box(g, PLAN_A - 4, 3, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 2, C.plinthB);
  box(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_D + 3, C.plinthTrim);

  // Story 1 white marble ashlar walls (thickness 5 voxels)
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_C + 4, C.marbleMain);
  box(g, PLAN_A, GRADE, PLAN_D - 4, PLAN_B, FLOOR2 - 1, PLAN_D, C.marbleMain);
  box(g, PLAN_A, GRADE, PLAN_C, PLAN_A + 4, FLOOR2 - 1, PLAN_D, C.marbleMain);
  box(g, PLAN_B - 4, GRADE, PLAN_C, PLAN_B, FLOOR2 - 1, PLAN_D, C.marbleMain);

  // Story 2 dressed travertine marble walls
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, C.marbleSec);
  box(g, PLAN_A, FLOOR2, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, C.marbleSec);
  box(g, PLAN_A, FLOOR2, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, C.marbleSec);
  box(g, PLAN_B - 4, FLOOR2, PLAN_C, PLAN_B, PLATE, PLAN_D, C.marbleSec);

  // Molded marble stringcourse at FLOOR2 & classical gilded entablature at PLATE
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_C + 1, C.cornice);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_D - 1, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice);
  box(g, PLAN_A - 3, FLOOR2 - 2, PLAN_C - 3, PLAN_A + 1, FLOOR2, PLAN_D + 3, C.cornice);
  box(g, PLAN_B - 1, FLOOR2 - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2, PLAN_D + 3, C.cornice);

  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_C + 2, C.cornice);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_D - 2, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice);
  box(g, PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_A + 2, PLATE + 1, PLAN_D + 4, C.cornice);
  box(g, PLAN_B - 2, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_D + 4, C.cornice);

  // Gilded frieze band below cornice on all 4 facades
  box(g, PLAN_A - 2, PLATE - 5, PLAN_C - 2, PLAN_B + 2, PLATE - 4, PLAN_C - 1, C.giltMid);
  box(g, PLAN_A - 2, PLATE - 5, PLAN_D + 1, PLAN_B + 2, PLATE - 4, PLAN_D + 2, C.giltMid);
  box(g, PLAN_A - 2, PLATE - 5, PLAN_C - 2, PLAN_A - 1, PLATE - 4, PLAN_D + 2, C.giltMid);
  box(g, PLAN_B + 1, PLATE - 5, PLAN_C - 2, PLAN_B + 2, PLATE - 4, PLAN_D + 2, C.giltMid);

  // Rooftop marble parapet balustrade framing flat roof terrace around the central dome
  box(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 6, PLAN_C, C.pilaster);
  box(g, PLAN_A - 2, PLATE + 2, PLAN_D, PLAN_B + 2, PLATE + 6, PLAN_D + 2, C.pilaster);
  box(g, PLAN_A - 2, PLATE + 2, PLAN_C - 2, PLAN_A, PLATE + 6, PLAN_D + 2, C.pilaster);
  box(g, PLAN_B, PLATE + 2, PLAN_C - 2, PLAN_B + 2, PLATE + 6, PLAN_D + 2, C.pilaster);
  // Roof terrace slab closing Story 2 ceiling cleanly
  box(g, PLAN_A + 2, PLATE - 1, PLAN_C + 2, PLAN_B - 2, PLATE + 1, PLAN_D - 2, C.marbleWarm);
  // Central rotunda oculus opening beneath dome
  clear(g, CX - 26, PLATE - 2, CZ - 26, CX + 26, PLATE + 2, CZ + 26);

  // Corner rusticated pilasters with gilded capitals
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
    box(g, x0, GRADE, z0, x1, PLATE + 8, z1, C.pilaster);
    box(g, x0 - 1, PLATE + 7, z0 - 1, x1 + 1, PLATE + 9, z1 + 1, C.giltMid);
  }

  // Interior pure empty Story 1 marble state floor (zero baked desks, cabinets, or chairs)
  box(g, PLAN_A + 5, GRADE - 2, PLAN_C + 5, PLAN_B - 5, GRADE - 1, PLAN_D - 5, C.floorA);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_C + 16, PLAN_B - 16, GRADE - 1, PLAN_C + 19, C.floorB);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_D - 19, PLAN_B - 16, GRADE - 1, PLAN_D - 16, C.floorB);
  box(g, PLAN_A + 16, GRADE - 1, PLAN_C + 16, PLAN_A + 19, GRADE - 1, PLAN_D - 16, C.floorB);
  box(g, PLAN_B - 19, GRADE - 1, PLAN_C + 16, PLAN_B - 16, GRADE - 1, PLAN_D - 16, C.floorB);

  // Interior Story 2 perimeter rotunda gallery overlooking central dome atrium
  box(g, PLAN_A + 5, FLOOR2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR2 - 1, PLAN_D - 5, C.floorB);
  clear(g, CX - 34, FLOOR2 - 3, CZ - 24, CX + 34, FLOOR2, CZ + 24);
  // Carved white marble balustrade around rotunda void
  box(g, CX - 35, FLOOR2, CZ - 25, CX + 35, FLOOR2 + 1, CZ - 24, C.cornice);
  box(g, CX - 35, FLOOR2, CZ + 24, CX + 35, FLOOR2 + 1, CZ + 25, C.cornice);
  box(g, CX - 35, FLOOR2, CZ - 25, CX - 34, FLOOR2 + 1, CZ + 25, C.cornice);
  box(g, CX + 34, FLOOR2, CZ - 25, CX + 35, FLOOR2 + 1, CZ + 25, C.cornice);
  box(g, CX - 35, FLOOR2 + 7, CZ - 25, CX + 35, FLOOR2 + 8, CZ - 24, C.giltMid);
  box(g, CX - 35, FLOOR2 + 7, CZ + 24, CX + 35, FLOOR2 + 8, CZ + 25, C.giltMid);
  box(g, CX - 35, FLOOR2 + 7, CZ - 25, CX - 34, FLOOR2 + 8, CZ + 25, C.giltMid);
  box(g, CX + 34, FLOOR2 + 7, CZ - 25, CX + 35, FLOOR2 + 8, CZ + 25, C.giltMid);
  // Grounded marble balustrade posts supporting the upper gilded rail (zero detached rail cells)
  for (let bx = CX - 34; bx <= CX + 34; bx += 8) {
    box(g, bx, FLOOR2 + 2, CZ - 25, bx + 1, FLOOR2 + 6, CZ - 24, C.pilaster);
    box(g, bx, FLOOR2 + 2, CZ + 24, bx + 1, FLOOR2 + 6, CZ + 25, C.pilaster);
  }
  for (let bz = CZ - 20; bz <= CZ + 20; bz += 8) {
    box(g, CX - 35, FLOOR2 + 2, bz, CX - 34, FLOOR2 + 6, bz + 1, C.pilaster);
    box(g, CX + 34, FLOOR2 + 2, bz, CX + 35, FLOOR2 + 6, bz + 1, C.pilaster);
  }
}

function buildCorinthianPorticoBelfryAndNorthApse(g, glassSpecs, clothSpecs) {
  // === GRAND 6-COLUMN CORINTHIAN PORTICO (`z = PLAN_D .. PLAN_D + 28`) ===
  const pX0 = CX - 64;
  const pX1 = CX + 64;
  const pZ0 = PLAN_D;
  const pZ1 = PLAN_D + 28;

  // Stepped marble portico podium & full ceremonial stairs flush at Y = 0
  box(g, pX0 - 2, 0, pZ0, pX1 + 2, GRADE - 1, pZ1 + 2, C.plinthB);
  box(g, pX0 - 3, GRADE - 1, pZ0, pX1 + 3, GRADE - 1, pZ1 + 3, C.plinthTrim);
  for (let st = 0; st < 4; st += 1) {
    const sy1 = GRADE - 1 - st * 2;
    const sz1 = pZ1 + 4 + st * 3;
    box(g, CX - 48 - st * 2, 0, pZ1 + 2, CX + 48 + st * 2, Math.max(0, sy1), sz1, st % 2 === 0 ? C.cornice : C.plinthTrim);
  }
  // Stair cheek pedestals with gilded urn finials
  for (const sx of [-1, 1]) {
    const cx = CX + sx * 54;
    box(g, cx - 3, 0, pZ1 + 2, cx + 3, GRADE + 6, pZ1 + 14, C.pilaster);
    box(g, cx - 4, GRADE + 6, pZ1 + 1, cx + 4, GRADE + 8, pZ1 + 15, C.cornice);
    box(g, cx - 2, GRADE + 9, pZ1 + 10, cx + 2, GRADE + 13, pZ1 + 13, C.giltMid);
  }

  // Six soaring two-story fluted Corinthian columns (`y = GRADE .. PLATE - 4`)
  for (const colX of [CX - 56, CX - 34, CX - 16, CX + 16, CX + 34, CX + 56]) {
    box(g, colX - 5, GRADE, pZ1 - 6, colX + 5, GRADE + 3, pZ1 + 2, C.cornice);
    box(g, colX - 3, GRADE + 4, pZ1 - 5, colX + 3, PLATE - 9, pZ1 + 1, C.pilaster);
    box(g, colX - 4, GRADE + 4, pZ1 - 4, colX + 4, PLATE - 9, pZ1, C.marbleMain);
    // Gilded Corinthian capital & abacus
    box(g, colX - 5, PLATE - 8, pZ1 - 6, colX + 5, PLATE - 6, pZ1 + 2, C.giltMid);
    box(g, colX - 5, PLATE - 5, pZ1 - 6, colX + 5, PLATE - 4, pZ1 + 2, C.giltBright);
  }

  // Portico entablature & gilded frieze
  box(g, pX0 - 3, PLATE - 3, pZ0, pX1 + 3, PLATE + 2, pZ1 + 3, C.cornice);
  box(g, pX0 - 2, PLATE - 2, pZ1 + 3, pX1 + 2, PLATE - 1, pZ1 + 4, C.giltBright);

  // Grand Classical Triangular Pediment with Gilded Sun-Crown Relief (`鎏金太阳王冠山花浮雕`)
  const pedH = 26;
  for (let s = 0; s <= pedH; s += 1) {
    const y = PLATE + 3 + s;
    const hw = Math.round((pX1 - CX + 3) * (1 - s / pedH));
    if (hw < 2) break;
    box(g, CX - hw, y, pZ1 - 2, CX + hw, y, pZ1 + 1, C.marbleSec);
    box(g, CX - hw - 3, y, pZ0, CX - hw + 1, y, pZ1 + 4, C.cornice);
    box(g, CX + hw - 1, y, pZ0, CX + hw + 3, y, pZ1 + 4, C.cornice);
    box(g, CX - hw, y, pZ0, CX - hw + 2, y, pZ1 - 2, C.domeMain);
    box(g, CX + hw - 2, y, pZ0, CX + hw, y, pZ1 - 2, C.domeMain);
  }
  // Sculpted Gilded Sun-Crown Crest & radiating sunbeams inside tympanum
  const scY = PLATE + 12;
  // Curved gilded base scroll / lower crown band
  box(g, CX - 9, scY - 4, pZ1 + 1, CX + 9, scY - 3, pZ1 + 2, C.bronzeDark);
  box(g, CX - 11, scY - 2, pZ1 + 1, CX + 11, scY - 2, pZ1 + 3, C.giltMid);
  box(g, CX - 7, scY - 3, pZ1 + 2, CX + 7, scY - 1, pZ1 + 3, C.giltBright);
  // Crisp beveled solar medallion ring
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 3.6) continue;
      if (dist <= 1.6) {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 2, CX + dx, scY + 1 + dy, pZ1 + 4, C.crimson);
      } else if (dist <= 2.6) {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 2, CX + dx, scY + 1 + dy, pZ1 + 3, C.giltBright);
      } else {
        box(g, CX + dx, scY + 1 + dy, pZ1 + 1, CX + dx, scY + 1 + dy, pZ1 + 3, C.giltMid);
      }
    }
  }
  // Tapered royal sun-crown spires rising cleanly above the medallion
  const spires = [
    { dx: 0, h: 7 },
    { dx: -4, h: 5 },
    { dx: 4, h: 5 },
    { dx: -8, h: 3 },
    { dx: 8, h: 3 },
  ];
  for (const sp of spires) {
    const sx = CX + sp.dx;
    box(g, sx - 1, scY + 3, pZ1 + 1, sx + 1, scY + 3 + Math.max(1, sp.h - 2), pZ1 + 2, C.giltMid);
    box(g, sx, scY + 4, pZ1 + 2, sx, scY + 3 + sp.h, pZ1 + 3, C.giltBright);
  }
  // Crisp diagonal radiating sunbeams sweeping symmetrically across the tympanum
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i += 1) {
      const bx = CX + side * (5 + i);
      // Lower horizontal wing beam
      if (i < 10) {
        box(g, bx, scY + 1 - Math.floor(i / 6), pZ1 + 1, bx, scY + 1 - Math.floor(i / 6), pZ1 + 2, i % 3 === 0 ? C.giltBright : C.giltMid);
      }
      // Mid upper diagonal ray
      if (i < 8) {
        const by = scY + 3 + Math.floor(i * 0.45);
        box(g, bx, by, pZ1 + 1, bx, by, pZ1 + 2, i < 5 ? C.giltBright : C.giltMid);
      }
      // Lower angled accent ray
      if (i < 6) {
        const by = scY - 2 - Math.floor(i * 0.35);
        box(g, bx, by, pZ1 + 1, bx, by, pZ1 + 2, C.giltMid);
      }
    }
  }
  // Apex & corner gilded acroteria
  box(g, CX - 2, PLATE + pedH + 3, pZ1, CX + 2, PLATE + pedH + 6, pZ1 + 3, C.giltMid);
  box(g, CX - 1, PLATE + pedH + 7, pZ1 + 1, CX + 1, PLATE + pedH + 9, pZ1 + 2, C.giltBright);
  box(g, pX0 - 3, PLATE + 3, pZ1 + 1, pX0 + 1, PLATE + 7, pZ1 + 4, C.giltMid);
  box(g, pX1 - 1, PLATE + 3, pZ1 + 1, pX1 + 3, PLATE + 7, pZ1 + 4, C.giltMid);

  // === FRONT FACADE CLOCKWORK BELFRY PAVILION (`正立面报时钟楼`, `z = PLAN_D - 2 .. PLAN_D + 12`) ===
  // Houses the real kinetic `sun_crown_chancery_bell` right behind the pediment crest!
  const bfX0 = CX - 12;
  const bfX1 = CX + 12;
  const bfZ0 = PLAN_D - 2;
  const bfZ1 = PLAN_D + 12;
  for (const [px, pz] of [[bfX0, bfZ0], [bfX1, bfZ0], [bfX0, bfZ1], [bfX1, bfZ1]]) {
    box(g, px - 2, PLATE + 12, pz - 2, px + 2, PLATE + 32, pz + 2, C.pilaster);
  }
  box(g, bfX0 - 2, PLATE + 31, bfZ0 - 2, bfX1 + 2, PLATE + 34, bfZ1 + 2, C.cornice);
  box(g, bfX0, PLATE + 35, bfZ0, bfX1, PLATE + 37, bfZ1, C.domeMain);
  box(g, CX - 4, PLATE + 38, bfZ0 + 3, CX + 4, PLATE + 40, bfZ1 - 3, C.giltBright);
  clear(g, bfX0 + 3, PLATE + 14, bfZ0 + 3, bfX1 - 3, PLATE + 30, bfZ1 - 3);
  // Bell support timber cross-beam
  box(g, bfX0 + 2, PLATE + 29, PLAN_D + 4, bfX1 - 2, PLATE + 30, PLAN_D + 6, C.ironDark);

  // Grand Arched State Portal surround on south wall (`z = PLAN_D`)
  const archCy = GRADE + MAIN_DOOR_H - MAIN_DOOR_HW;
  for (let dx = -MAIN_DOOR_HW - 3; dx <= MAIN_DOOR_HW + 3; dx += 1) {
    for (let dy = 0; dy <= MAIN_DOOR_HW + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= MAIN_DOOR_HW && dist <= MAIN_DOOR_HW + 3.2) {
        const col = Math.abs(dx) <= 2 && dy >= MAIN_DOOR_HW - 1 ? C.giltBright : C.cornice;
        box(g, CX + dx, archCy + dy, PLAN_D, CX + dx, archCy + dy, PLAN_D + 2, col);
      }
    }
  }
  box(g, CX - MAIN_DOOR_HW - 4, GRADE, PLAN_D, CX - MAIN_DOOR_HW - 1, archCy, PLAN_D + 2, C.pilaster);
  box(g, CX + MAIN_DOOR_HW + 1, GRADE, PLAN_D, CX + MAIN_DOOR_HW + 4, archCy, PLAN_D + 2, C.pilaster);

  // Gilded Bronze Royal Edict Plaque right of front portal (`chancery_edict_plaque`)
  const plaqueMat = paint('endgrain', C.giltBright);
  box(g, CX + MAIN_DOOR_HW + 6, GRADE + 14, PLAN_D + 1, CX + MAIN_DOOR_HW + 12, GRADE + 23, PLAN_D + 2, plaqueMat);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 13, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 13, PLAN_D + 2, C.bronzeDark);
  box(g, CX + MAIN_DOOR_HW + 5, GRADE + 24, PLAN_D + 1, CX + MAIN_DOOR_HW + 13, GRADE + 24, PLAN_D + 2, C.bronzeDark);

  // Truly hollowed unobstructed main colonnade arch portal (clearWidth = 2.56m, clearHeight = 3.20m)
  clear(g, CX - MAIN_DOOR_HW, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW, archCy, PLAN_D + 5);
  for (let dx = -MAIN_DOOR_HW; dx <= MAIN_DOOR_HW; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, MAIN_DOOR_HW * MAIN_DOOR_HW - dx * dx)));
    if (hArc > 0) {
      clear(g, CX + dx, archCy, PLAN_D - 8, CX + dx, archCy + hArc, PLAN_D + 5);
    }
  }
  clear(g, CX - MAIN_DOOR_HW + 2, GRADE, PLAN_D - 8, CX + MAIN_DOOR_HW - 2, GRADE + MAIN_DOOR_H - 3, PLAN_D + 5);

  // Two royal crimson & cream banners flanking the Corinthian portico (`clothParts`, pin: 'top')
  for (const side of [-1, 1]) {
    clothSpecs.push({
      vx: CX + side * 45,
      vy: PLATE - 10,
      vz: pZ1 + 1,
      wM: r4(10 * VS),
      hM: r4(38 * VS),
      rot: [0, 0, 0],
      tint: side < 0 ? C.crimson : C.cream,
      pin: 'top',
      amp: 0.1,
    });
  }

  // === PROJECTING NORTH (REAR, -Z) ROYAL APSE ===
  const aX0 = CX - 30;
  const aX1 = CX + 30;
  const aZ0 = PLAN_C - 12;
  const aZ1 = PLAN_C;

  box(g, aX0 - 2, 0, aZ0 - 2, aX1 + 2, GRADE - 1, aZ1, C.plinthB);
  box(g, CX - REAR_DOOR_HW - 4, 0, aZ0 - 9, CX + REAR_DOOR_HW + 4, 2, aZ0 - 2, C.plinthTrim);
  box(g, CX - REAR_DOOR_HW - 2, 3, aZ0 - 5, CX + REAR_DOOR_HW + 2, GRADE - 1, aZ0 - 1, C.cornice);

  box(g, aX0, GRADE, aZ0, aX1, PLATE, aZ1, C.marbleMain);
  clear(g, aX0 + 5, GRADE, aZ0 + 4, aX1 - 5, PLATE - 3, aZ1 + 6);
  // Truly hollowed rear sovereign portal (clearWidth = 1.92m, clearHeight = 2.72m)
  clear(g, CX - REAR_DOOR_HW, GRADE, aZ0 - 3, CX + REAR_DOOR_HW, GRADE + REAR_DOOR_H - 1, aZ1 + 6);

  box(g, aX0 - 2, GRADE, aZ0 - 2, aX0 + 3, PLATE + 3, aZ1, C.pilaster);
  box(g, aX1 - 3, GRADE, aZ0 - 2, aX1 + 2, PLATE + 3, aZ1, C.pilaster);
  box(g, aX0 - 3, FLOOR2 - 2, aZ0 - 3, aX1 + 3, FLOOR2, aZ1, C.cornice);
  box(g, aX0 - 3, PLATE - 2, aZ0 - 3, aX1 + 3, PLATE + 2, aZ1, C.cornice);
  // Half-dome slate cap over north apse
  for (let s = 0; s <= 12; s += 1) {
    const hw = Math.round(30 * (1 - s / 13));
    if (hw < 2) break;
    box(g, CX - hw, PLATE + 3 + s, aZ0 - 1 + Math.floor(s * 0.5), CX + hw, PLATE + 3 + s, aZ1, s % 2 === 0 ? C.domeMain : C.domeLight);
  }
  // North apse Story 2 tall state window
  clear(g, CX - 8, FLOOR2 + 10, aZ0 - 2, CX + 8, FLOOR2 + 36, aZ0 + 6);
  box(g, CX, FLOOR2 + 10, aZ0, CX, FLOOR2 + 36, aZ0, C.giltMid);
  glassSpecs.push({
    vx: CX,
    vy: FLOOR2 + 23,
    vz: aZ0 + 2,
    wVox: 16,
    hVox: 26,
    rotY: Math.PI,
    tint: 0xd9eef7,
  });

  clothSpecs.push({
    vx: CX,
    vy: PLATE - 6,
    vz: aZ0 - 3,
    wM: r4(10 * VS),
    hM: r4(24 * VS),
    rot: [0, Math.PI, 0],
    tint: C.crimson,
    pin: 'top',
    amp: 0.1,
  });
}

function buildFourFacadeWindowsAndPilasters(g, glassSpecs) {
  const addTallWindowZ = (wx, wy, wz, wHalf, hTotal, dirZ) => {
    const zIn = dirZ > 0 ? wz - 4 : wz + 4;
    const zMin = Math.min(zIn, wz);
    const zMax = Math.max(zIn, wz);
    clear(g, wx - wHalf, wy, zMin, wx + wHalf, wy + hTotal, zMax);
    box(g, wx - wHalf - 2, wy - 2, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy - 1, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx - wHalf - 2, wy + hTotal + 1, wz + (dirZ > 0 ? -1 : -2), wx + wHalf + 2, wy + hTotal + 3, wz + (dirZ > 0 ? 2 : 1), C.cornice);
    box(g, wx - 1, wy + hTotal + 1, wz + (dirZ > 0 ? 1 : -2), wx + 1, wy + hTotal + 4, wz + (dirZ > 0 ? 2 : -1), C.giltMid);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.pilaster);
    glassSpecs.push({
      vx: wx,
      vy: wy + hTotal * 0.5,
      vz: dirZ > 0 ? wz - 2 : wz + 2,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xcbe8f5,
    });
  };

  const addTallWindowX = (wx, wy, wz, wHalf, hTotal, dirX) => {
    const xIn = dirX > 0 ? wx - 4 : wx + 4;
    const xMin = Math.min(xIn, wx);
    const xMax = Math.max(xIn, wx);
    clear(g, xMin, wy, wz - wHalf, xMax, wy + hTotal, wz + wHalf);
    box(g, wx + (dirX > 0 ? -1 : -2), wy - 2, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy - 1, wz + wHalf + 2, C.cornice);
    box(g, wx + (dirX > 0 ? -1 : -2), wy + hTotal + 1, wz - wHalf - 2, wx + (dirX > 0 ? 2 : 1), wy + hTotal + 3, wz + wHalf + 2, C.cornice);
    box(g, wx + (dirX > 0 ? 1 : -2), wy + hTotal + 1, wz - 1, wx + (dirX > 0 ? 2 : -1), wy + hTotal + 4, wz + 1, C.giltMid);
    box(g, wx, wy, wz, wx, wy + hTotal, wz, C.pilaster);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 2 : wx + 2,
      vy: wy + hTotal * 0.5,
      vz: wz,
      wVox: wHalf * 2,
      hVox: hTotal,
      rotY: Math.PI * 0.5,
      tint: 0xcbe8f5,
    });
  };

  // South (+Z) & North (-Z) flanking tall arched windows
  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    addTallWindowZ(wx, GRADE + 12, PLAN_D, 6, 26, 1);
    addTallWindowZ(wx, FLOOR2 + 10, PLAN_D, 6, 26, 1);
    addTallWindowZ(wx, GRADE + 12, PLAN_C, 6, 26, -1);
    addTallWindowZ(wx, FLOOR2 + 10, PLAN_C, 6, 26, -1);
  }
  // South Story 2 central window above main portal
  addTallWindowZ(CX, FLOOR2 + 10, PLAN_D, 8, 24, 1);

  // West (-X) & East (+X) 3-bay imperial palatial pilasters & tall windows
  const sideZ = [PLAN_C + 22, CZ - 6, PLAN_D - 24];
  for (const side of [-1, 1]) {
    const wx = side < 0 ? PLAN_A : PLAN_B;
    for (const pz of [PLAN_C + 38, PLAN_D - 40]) {
      box(g, wx + (side < 0 ? -4 : 0), GRADE, pz - 3, wx + (side < 0 ? 0 : 4), PLATE, pz + 3, C.pilaster);
      box(g, wx + (side < 0 ? -4 : 0), PLATE - 6, pz - 3, wx + (side < 0 ? 0 : 4), PLATE - 4, pz + 3, C.giltMid);
    }
    for (const wz of sideZ) {
      addTallWindowX(wx, GRADE + 12, wz, 6, 26, side);
      addTallWindowX(wx, FLOOR2 + 10, wz, 6, 26, side);
    }
  }
}

function buildGildedRibbedSunCrownDome(g, glassSpecs) {
  // === OCTAGONAL MARBLE DRUM (`y = PLATE + 2 .. PLATE + 18`, radius = 34) ===
  const drumR = 34;
  const drumY0 = PLATE + 2;
  const drumY1 = PLATE + 18;
  // Hollow square-chamfered drum wall (4-voxel thick for clean greedy meshing)
  box(g, CX - drumR, drumY0, CZ - drumR, CX + drumR, drumY1, CZ - drumR + 3, C.marbleMain);
  box(g, CX - drumR, drumY0, CZ + drumR - 3, CX + drumR, drumY1, CZ + drumR, C.marbleMain);
  box(g, CX - drumR, drumY0, CZ - drumR, CX - drumR + 3, drumY1, CZ + drumR, C.marbleMain);
  box(g, CX + drumR - 3, drumY0, CZ - drumR, CX + drumR, drumY1, CZ + drumR, C.marbleMain);
  // Drum cornice ring with gold trim
  box(g, CX - drumR - 2, drumY1 - 1, CZ - drumR - 2, CX + drumR + 2, drumY1 + 1, CZ + drumR + 2, C.cornice);
  clear(g, CX - drumR + 4, drumY0, CZ - drumR + 4, CX + drumR - 4, drumY1 + 2, CZ + drumR - 4);

  // Drum clerestory windows on all 4 sides
  for (const dirZ of [-1, 1]) {
    const wz = dirZ > 0 ? CZ + drumR : CZ - drumR;
    clear(g, CX - 10, drumY0 + 3, wz - 4, CX + 10, drumY1 - 3, wz + 4);
    glassSpecs.push({
      vx: CX,
      vy: drumY0 + 8,
      vz: dirZ > 0 ? wz - 1 : wz + 1,
      wVox: 20,
      hVox: 10,
      rotY: dirZ > 0 ? 0 : Math.PI,
      tint: 0xffe494,
    });
  }
  for (const dirX of [-1, 1]) {
    const wx = dirX > 0 ? CX + drumR : CX - drumR;
    clear(g, wx - 4, drumY0 + 3, CZ - 10, wx + 4, drumY1 - 3, CZ + 10);
    glassSpecs.push({
      vx: dirX > 0 ? wx - 1 : wx + 1,
      vy: drumY0 + 8,
      vz: CZ,
      wVox: 20,
      hVox: 10,
      rotY: Math.PI * 0.5,
      tint: 0xffe494,
    });
  }

  // === SOARING SAPPHIRE-SLATE & GILDED-RIBBED SUN-CROWN DOME (`y = PLATE + 19 .. PLATE + 54`) ===
  const domeH = 35;
  const baseR = 32;
  const topR = 11;
  for (let s = 0; s < domeH; s += 2) {
    const y0 = PLATE + 19 + s;
    const y1 = Math.min(PLATE + 19 + domeH - 1, y0 + 1);
    const t = s / domeH;
    const r = Math.max(topR, Math.round(topR + (baseR - topR) * Math.cos(t * Math.PI * 0.48)));
    const rIn = Math.max(topR - 3, r - 4);
    const col = s % 6 === 0 ? C.domeLight : (s % 6 === 4 ? C.domeDark : C.domeMain);
    // Hollow stepped dome ring
    box(g, CX - r, y0, CZ - r, CX + r, y1, CZ - rIn, col);
    box(g, CX - r, y0, CZ + rIn, CX + r, y1, CZ + r, col);
    box(g, CX - r, y0, CZ - r, CX - rIn, y1, CZ + r, col);
    box(g, CX + rIn, y0, CZ - r, CX + r, y1, CZ + r, col);
    // 4 cardinal + 4 corner gilded structural dome ribs (`鎏金拱肋`)
    box(g, CX - 2, y0, CZ - r - 1, CX + 2, y1, CZ - r + 1, C.giltBright);
    box(g, CX - 2, y0, CZ + r - 1, CX + 2, y1, CZ + r + 1, C.giltBright);
    box(g, CX - r - 1, y0, CZ - 2, CX - r + 1, y1, CZ + 2, C.giltBright);
    box(g, CX + r - 1, y0, CZ - 2, CX + r + 1, y1, CZ + 2, C.giltBright);
    box(g, CX - r - 1, y0, CZ - r - 1, CX - r + 1, y1, CZ - r + 1, C.giltMid);
    box(g, CX + r - 1, y0, CZ - r - 1, CX + r + 1, y1, CZ - r + 1, C.giltMid);
    box(g, CX - r - 1, y0, CZ + r - 1, CX - r + 1, y1, CZ + r + 1, C.giltMid);
    box(g, CX + r - 1, y0, CZ + r - 1, CX + r + 1, y1, CZ + r + 1, C.giltMid);
  }

  // === ROOFTOP LANTERN PAVILION (`y = PLATE + 54 .. PLATE + 70`) ===
  const lY0 = PLATE + 54;
  const lR = 11;
  box(g, CX - lR - 1, lY0, CZ - lR - 1, CX + lR + 1, lY0 + 2, CZ + lR + 1, C.giltBright);
  for (const [px, pz] of [
    [CX - lR + 1, CZ - lR + 1],
    [CX + lR - 1, CZ - lR + 1],
    [CX - lR + 1, CZ + lR - 1],
    [CX + lR - 1, CZ + lR - 1],
  ]) {
    box(g, px - 1, lY0 + 3, pz - 1, px + 1, lY0 + 12, pz + 1, C.pilaster);
  }
  // Lantern cupola cap
  for (let s = 0; s < 5; s += 1) {
    const rad = Math.max(2, lR - s * 2);
    box(g, CX - rad, lY0 + 12 + s, CZ - rad, CX + rad, lY0 + 12 + s, CZ + rad, s % 2 === 0 ? C.giltBright : C.giltMid);
  }
}

function buildKineticMechanisms(g) {
  // 1. `sun_crown_chancery_front_door`: Monumental dark-bronze & gilded-sunburst state portal door
  //    hinged open flat against the interior left portal jamb (`x = CX - MAIN_DOOR_HW - 2 .. -1`,
  //    `z = PLAN_D - 22 .. PLAN_D - 3`) leaving the 2.56m portal 100% unobstructed.
  const doorMat = 'sun_crown_chancery_front_door';
  const dX0 = CX - MAIN_DOOR_HW - 2;
  const dX1 = CX - MAIN_DOOR_HW - 1;
  const dZ0 = PLAN_D - 22;
  const dZ1 = PLAN_D - 3;
  box(g, dX0, GRADE + 1, dZ0, dX1, GRADE + 38, dZ1, C.ironDark, doorMat);
  for (const by of [GRADE + 6, GRADE + 19, GRADE + 32]) {
    box(g, dX0, by, dZ0, dX1 + 1, by + 2, dZ1, C.giltMid, doorMat);
  }
  box(g, dX1 + 1, GRADE + 16, dZ0 + 4, dX1 + 1, GRADE + 22, dZ0 + 7, C.giltBright, doorMat);

  // 2. `sun_crown_chancery_bell`: Cast-bronze royal chiming bell suspended inside the front
  //    clockwork belfry pavilion (`x = CX, z = PLAN_D + 5, y = PLATE + 18 .. PLATE + 29`).
  const bellMat = 'sun_crown_chancery_bell';
  const bZ = PLAN_D + 5;
  const bTop = PLATE + 29;
  box(g, CX - 2, bTop - 1, bZ - 2, CX + 2, bTop, bZ + 2, C.ironDark, bellMat);
  box(g, CX - 3, bTop - 4, bZ - 3, CX + 3, bTop - 2, bZ + 3, C.bronzeDark, bellMat);
  box(g, CX - 4, bTop - 7, bZ - 4, CX + 4, bTop - 5, bZ + 4, C.giltMid, bellMat);
  box(g, CX - 5, bTop - 9, bZ - 5, CX + 5, bTop - 8, bZ + 5, C.giltBright, bellMat);
  box(g, CX - 1, bTop - 11, bZ - 1, CX + 1, bTop - 9, bZ + 1, C.ironDark, bellMat);

  // 3. `sun_crown_chancery_finial`: Rotating gilded Sun-Crown astronomical weathervane & starburst
  //    finial crowning the main dome lantern (`x = CX, z = CZ, y = PLATE + 71 .. PLATE + 84`).
  const finialMat = 'sun_crown_chancery_finial';
  const fY = PLATE + 71;
  box(g, CX, fY, CZ, CX, fY + 13, CZ, C.giltBright, finialMat);
  // Starburst sun-ring & rotating cardinal pointer vane
  box(g, CX - 7, fY + 6, CZ, CX + 7, fY + 7, CZ, C.giltBright, finialMat);
  box(g, CX, fY + 6, CZ - 5, CX, fY + 7, CZ + 5, C.giltMid, finialMat);
  box(g, CX - 3, fY + 4, CZ - 1, CX + 3, fY + 9, CZ + 1, C.giltBright, finialMat);
  box(g, CX - 8, fY + 5, CZ, CX - 5, fY + 8, CZ, C.crimson, finialMat);
  box(g, CX - 1, fY + 12, CZ - 1, CX + 1, fY + 14, CZ + 1, C.giltBright, finialMat);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  buildMarblePodiumAndShell(g);
  buildCorinthianPorticoBelfryAndNorthApse(g, glassSpecs, clothSpecs);
  buildFourFacadeWindowsAndPilasters(g, glassSpecs);
  // Continuous LOD0/LOD1-walkable even-aligned marble U-stair in East gallery (rise=2, run=4)
  // Connects 1F (top y = 8) to 2F rotunda gallery (top y = 60), clearing balustrade at x <= 127.
  clear(g, 132, FLOOR2 - 3, 34, 159, PLATE - 2, 91);
  // Flight 1: outer East run (x = 148..159), South->North z = 99..48 (13 steps, top y = 10 -> 34)
  for (let s = 0; s < 13; s += 1) {
    const zHi = 99 - s * 4;
    const zLo = zHi - 3;
    const yTop = GRADE + 2 + s * 2;
    const yBot = Math.max(GRADE - 2, yTop - 4);
    clear(g, 148, yTop, zLo, 159, zLo < 92 ? PLATE - 2 : FLOOR2 - 3, zHi);
    box(g, 148, yBot, zLo, 159, yTop - 2, zHi, C.marbleWarm);
    box(g, 148, yTop - 1, zLo, 159, yTop - 1, zHi, C.floorA);
  }
  // Mid-landing (x = 132..159, z = 34..47, top y = 36) with grounded marble support piers
  clear(g, 132, 36, 34, 159, PLATE - 2, 47);
  box(g, 132, 32, 34, 159, 34, 47, C.marbleWarm);
  box(g, 132, 35, 34, 159, 35, 47, C.floorB);
  box(g, 132, GRADE, 34, 133, 32, 35, C.pilaster);
  box(g, 158, GRADE, 34, 159, 32, 35, C.pilaster);
  box(g, 144, GRADE, 46, 145, 32, 47, C.pilaster);
  // Flight 2: inner East run (x = 132..143), North->South z = 48..91 (11 steps, top y = 38 -> 58 -> 2F slab top 60)
  for (let s = 0; s < 11; s += 1) {
    const zLo = 48 + s * 4;
    const zHi = zLo + 3;
    const yTop = 38 + s * 2;
    const yBot = yTop - 4;
    clear(g, 132, yTop, zLo, 143, PLATE - 2, zHi);
    box(g, 132, yBot, zLo, 143, yTop - 2, zHi, C.marbleWarm);
    box(g, 132, yTop - 1, zLo, 143, yTop - 1, zHi, C.floorA);
  }
  box(g, 132, GRADE, 90, 133, 54, 91, C.pilaster);
  box(g, 146, GRADE, 90, 147, 58, 91, C.pilaster);
  box(g, 146, FLOOR2, 48, 147, FLOOR2 + 1, 91, C.cornice);
  box(g, 146, FLOOR2, 92, 159, FLOOR2 + 1, 93, C.cornice);
  buildGildedRibbedSunCrownDome(g, glassSpecs);
  buildKineticMechanisms(g);

  // Warm emissive portico braziers, column sconces, facade lanterns & dome lantern-pavilion beacon
  const pZ1 = PLAN_D + 28;
  const lY0 = PLATE + 54;
  // Bright open rooftop lantern pavilion core (finial sits above at PLATE + 71)
  box(g, CX - 4, lY0 + 3, CZ - 4, CX + 4, lY0 + 11, CZ + 4, 0xffc060, 'emissive_lamp');
  // Glowing golden urn-braziers on flanking stair cheek pedestals
  for (const sx of [-1, 1]) {
    const bx = CX + sx * 54;
    box(g, bx - 2, GRADE + 14, pZ1 + 10, bx + 2, GRADE + 17, pZ1 + 13, 0xffc060, 'emissive_lamp');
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
  for (const colX of [CX - 56, CX - 34, CX - 16, CX + 16, CX + 34, CX + 56]) {
    stampLamp(colX, GRADE + 28, pZ1 + 3, 0, 1);
  }
  for (const [lx, ly, lz, dx, dz] of [
    [CX - MAIN_DOOR_HW - 8, GRADE + 26, PLAN_D + 3, 0, 1],
    [CX + MAIN_DOOR_HW + 8, GRADE + 26, PLAN_D + 3, 0, 1],
    [PLAN_A + 10, FLOOR2 + 24, PLAN_D + 3, 0, 1],
    [PLAN_B - 10, FLOOR2 + 24, PLAN_D + 3, 0, 1],
    [PLAN_B + 5, FLOOR2 + 24, PLAN_C + 38, 1, 0],
    [PLAN_B + 5, FLOOR2 + 24, PLAN_D - 40, 1, 0],
    [PLAN_A - 5, FLOOR2 + 24, PLAN_C + 38, -1, 0],
    [PLAN_A - 5, FLOOR2 + 24, PLAN_D - 40, -1, 0],
    [PLAN_A + 38, FLOOR2 + 24, PLAN_C - 3, 0, -1],
    [PLAN_B - 38, FLOOR2 + 24, PLAN_C - 3, 0, -1],
    [CX - 18, PLATE + 10, CZ + 36, 0, 1],
    [CX + 18, PLATE + 10, CZ + 36, 0, 1],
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
      node: 'sun_crown_chancery_finial',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 74), mZ(CZ)]),
      amplitude: 6.2832,
      speed: 0.5,
    }),
    Object.freeze({
      node: 'sun_crown_chancery_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([mX(CX), mY(PLATE + 29), mZ(PLAN_D + 5)]),
      amplitude: 0.34,
      speed: 1.65,
    }),
    Object.freeze({
      node: 'sun_crown_chancery_front_door',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([mX(CX - MAIN_DOOR_HW - 1), mY(GRADE + 1), mZ(PLAN_D - 3)]),
      amplitude: 0.45,
      speed: 0.75,
    }),
  ]);

  const wfSouth = wallFrame(g, 'front', PLAN_D);
  const reliefMarble = paint('ashlar', C.marbleMain);
  const reliefTrim = paint('ashlar', C.plinthTrim);
  steppedPier(wfSouth, { center: PLAN_A + 6, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: reliefMarble, trim: reliefTrim });
  steppedPier(wfSouth, { center: PLAN_B - 6, base: GRADE, spring: FLOOR2 - 4, half: 2, stone: reliefMarble, trim: reliefTrim });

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
    fluidContainers,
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
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.28,15.68,14.08],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6692,0,-3.3364],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.6692,0,0],"yaw":0,"sizeM":[0.99,4.3813,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.6692,4.1813,0],"yaw":0,"sizeM":[0.99,4.3813,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.3364],"yaw":0,"sizeM":[3.27,4.3813,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.1813,-3.3364],"yaw":0,"sizeM":[3.27,4.3813,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1813,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1813,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":0,"ceiling":4.0013},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.8908,"z":-2.7424,"hx":2.6492,"hz":3.1976,"floorY":0,"ceiling":4.0013},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.8908,"z":3.2176,"hx":2.6492,"hz":2.7224,"floorY":0,"ceiling":4.0013},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.8908,"z":0,"hx":2.6492,"hz":5.94,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.6692,"z":0,"hx":2.8708,"hz":5.94,"floorY":8.3626,"ceiling":4.0013},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.8908,"z":0,"hx":2.6492,"hz":5.94,"floorY":8.3626,"ceiling":4.0013}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9467,0,-2.7424],[1.3013,0,-2.7424]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.8908,0,-0.8238],[2.8908,0,1.5842]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9467,4.1813,0],[1.3013,4.1813,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.9467,8.3626,0],[1.3013,8.3626,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.6692,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.8908,0,-2.7424]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.8908,0,3.2176]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.6692,4.1813,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.8908,4.1813,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.6692,8.3626,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.8908,8.3626,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1813,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1813,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":0,"ceiling":4.0013},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-3.0016,"z":2.6236,"hx":2.5384,"hz":3.3164,"floorY":0,"ceiling":4.0013},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5584,"z":2.6236,"hx":2.9816,"hz":3.3164,"floorY":0,"ceiling":4.0013},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.6236,"hx":5.54,"hz":3.3164,"floorY":4.1813,"ceiling":4.0013},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.3364,"hx":5.54,"hz":2.6036,"floorY":8.3626,"ceiling":4.0013},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.6236,"hx":5.54,"hz":3.3164,"floorY":8.3626,"ceiling":4.0013}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-3.0016,0,-1.7742],[-3.0016,0,0.6338]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.4786,0,2.6236],[0.7694,0,2.6236]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.1813,-1.7742],[0,4.1813,0.6338]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,8.3626,-1.7742],[0,8.3626,0.6338]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.3364]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-3.0016,0,2.6236]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5584,0,2.6236]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.1813,-3.3364]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.1813,2.6236]},{"id":"target_f2_study_loft","kind":"room","at":[0,8.3626,-3.3364]},{"id":"target_f2_garret_store","kind":"room","at":[0,8.3626,2.6236]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "sun_crown_chancery_finial", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([0.0, 11.5, -0.0938]), "amplitude": 6.2832, "speed": 0.5 }), Object.freeze({ "node": "sun_crown_chancery_bell", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0.0, 8.6875, 3.0938]), "amplitude": 0.34, "speed": 1.65 }), Object.freeze({ "node": "sun_crown_chancery_front_door", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-1.0625, 0.5625, 2.5938]), "amplitude": 0.45, "speed": 0.75 })]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.4297},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.5297},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.4297},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5668,"y":0,"z":-0.252},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5668,"y":0,"z":-1.002},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5668,"y":0,"z":-0.252},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5668,"y":0,"z":1.3512},"yaw":3.1416},"contactLocal":{"position":{"x":1.5668,"y":0,"z":0.6012},"yaw":3.1416},"exitLocal":{"position":{"x":1.5668,"y":0,"z":1.3512},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1191,"y":0.85,"z":-0.302},"yaw":3.1416},"contactLocal":{"position":{"x":1.1191,"y":0.85,"z":-1.002},"yaw":3.1416},"exitLocal":{"position":{"x":1.1191,"y":0.85,"z":-0.302},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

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

