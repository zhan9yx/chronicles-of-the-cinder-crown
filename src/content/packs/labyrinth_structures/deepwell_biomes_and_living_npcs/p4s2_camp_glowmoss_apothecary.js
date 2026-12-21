/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_glowmoss_apothecary.js
 * Phase 4 (Wave P4B28) / Unified Variant B 0.0625m Architectural Upgrade:
 * `c7_dw_camp_glowmoss_apothecary` (萤光药师营 / Fluorite-Lit Apothecary Sanctuary).
 *
 * Deepwell Lower-Mid Stratum Half-Stone Half-Timber Apothecary Sanctuary (`VS = 0.0625m`,
 * S = 1.28, grounded at `minY = 0`, Mistfen Apothecary Coven, Deepwell Floors 69-85):
 * - Grounded mossy green-grey cut-stone plinth (`minY = 0`) with wide `+Z` slate entry steps,
 *   west stepped fluorite herb planter beds, rear masonry buttresses, and twin front warm-amber
 *   & fluorite-capped apothecary entry lantern pillars (`emissive_glow` + `emissive_rune`).
 * - Half-stone dado and warm lime-plaster half-timber cottage walls enhanced with
 *   ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) stepped corner piers, arched
 *   front & rear timber-stone portals, eaves rafters, and corbelled chimney crown.
 * - East front terrace dry-carved stone herb-soaking & condenser basin fed by
 *   `copper_herb_wash_spout` (`waterLayout` v2, zero baked water voxels), 12 `glassPanes`,
 *   8 `clothParts`, and 4 separable kinetic submeshes (`apothecary_rear_door`,
 *   `alembic_vent_wheel`, `herb_vane_spinner`, `apothecary_mortar_sign`).
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_dw_camp_glowmoss_apothecary';

const VS = 0.0625;
const GRID_W = 200;
const GRID_H = 160;
const GRID_D = 174;

// Grounded occupied footprint envelope: X = 18..180 (10.1875m), Z = 20..152 (8.3125m)
const ENV_X0 = 18;
const ENV_X1 = 180;
const ENV_Z0 = 20;
const ENV_Z1 = 152;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 99.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 86.5

const GRADE = 0;
const FLOOR1 = 6;  // 0.375m walkable dispensary floor
const DADO_Y = 29; // 1.8125m cut-stone dado top
const PLATE = 69;  // 4.3125m eaves height
const CHIMNEY_TOP = 125; // 7.8125m

// Main cottage walls (scaled x1.28)
const WALL_X0 = 33;
const WALL_X1 = 156;
const WALL_Z0 = 31;
const WALL_Z1 = 128;
const CX = 95;
const MID_Z = 79;

// East front terrace dry-carved stone herb-soaking basin (ZERO water voxels)
const BASIN = Object.freeze({
  x0: 143,
  x1: 172,
  z0: 125,
  z1: 146,
  inX0: 147,
  inX1: 168,
  inZ0: 129,
  inZ1: 142,
  bottomVox: 8,
  rimVox: 15,
  waterVox: 13,
});

// Kinetic submesh grid anchors
const REAR_DOOR_NODE = 'apothecary_rear_door';
const REAR_DOOR_GX = 87;
const REAR_DOOR_GY = FLOOR1 + 1; // 7
const REAR_DOOR_GZ = WALL_Z0 + 1; // 32

const VENT_NODE = 'alembic_vent_wheel';
const VENT_GX = CX;
const VENT_GY = 51;
const VENT_GZ = WALL_Z1 + 4; // 132

const VANE_NODE = 'herb_vane_spinner';
const VANE_GX = CX;
const VANE_GY = 120;
const VANE_GZ = MID_Z;

const SIGN_NODE = 'apothecary_mortar_sign';
const SIGN_GX = 69;
const SIGN_GY = 27;
const SIGN_GZ = WALL_Z1 + 6; // 134

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in canonical Mistfen Apothecary Coven deepwell palette12
const PAL = Object.freeze({
  slateDeep: 0x3b4541,
  slateMid: 0x4b5752,
  slateLight: 0x63736c,
  slatePale: 0xa8bab2,
  mossDark: 0x2c4237,
  mossPine: 0x3b5949,
  mossBright: 0x6b8764,
  timberDark: 0x473424,
  timberMid: 0x5e4733,
  timberLight: 0x785c43,
  plasterWarm: 0xb8a886,
  plasterShade: 0x9c8e70,
  bronzeDark: 0x453b2e,
  copperWarm: 0xa86f44,
  brassGold: 0xc99c55,
  fluoriteCyan: 0x62e0b8,
  fluoriteBright: 0x99f2d6,
  lampAmber: 0xf5ca6e,
  hearthEmber: 0xf07834,
  glassTint: 0x8adbc4,
  clothHerb: 0x3d6654,
  clothLinen: 0xc4b899,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (REQUIRED FOR ATOMIC SPEC V1 & CHANNEL CONTRACTS)
// =============================================================================

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  frontFace: '+Z',
  stories: 1,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1)]),
  clearHeightMeters: +((PLATE - FLOOR1) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_dispensary_hall',
      label: '萤苔配剂主厅',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 5), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + 5)]),
        max: Object.freeze([toLocalX(WALL_X1 - 5), toLocalY(PLATE - 3), toLocalZ(WALL_Z1 - 5)]),
      }),
    }),
    Object.freeze({
      id: 'east_fluorite_conservatory',
      label: '东侧萤石暖房',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X1), toLocalY(FLOOR1), toLocalZ(54)]),
        max: Object.freeze([toLocalX(ENV_X1 - 3), toLocalY(49), toLocalZ(105)]),
      }),
    }),
  ]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: REAR_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)]),
  }),
  Object.freeze({
    node: VENT_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.68,
    pivot: Object.freeze([toLocalX(VENT_GX), toLocalY(VENT_GY + 8), toLocalZ(VENT_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.35,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_glowmoss_apothecary',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apothecary_main_portal',
      label: '萤光药师营主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(143) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_rear_door',
      label: '后院药窖防潮木门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 8), y: toLocalY(FLOOR1 + 15), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(23) }) }),
    }),
    Object.freeze({
      id: 'sock_compounding_table',
      label: '萤石蒸馏配剂台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1 + 13), z: toLocalZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
    }),
    Object.freeze({
      id: 'sock_herb_soaking_basin',
      label: '东阶洗药冷凝泉槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(157), y: toLocalY(FLOOR1), z: toLocalZ(148) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(157), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(157), y: toLocalY(FLOOR1), z: toLocalZ(150) }) }),
    }),
    Object.freeze({
      id: 'sock_antidote_cabinet',
      label: '解毒汤剂与亚麻绷带木柜',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(FLOOR1), z: toLocalZ(49) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(FLOOR1 + 15), z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(FLOOR1), z: toLocalZ(51) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_mortar_sign',
      label: '深层驱瘴配药单木牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(143) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(33), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(146) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_apothecary_main_portal',
      kind: 'door',
      socket: 'sock_apothecary_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 19), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_apothecary_rear_door',
      kind: 'control',
      socket: 'sock_apothecary_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 8), toLocalY(FLOOR1 + 15), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_compounding_alchemy',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_compounding_table',
      at: Object.freeze([toLocalX(100), toLocalY(FLOOR1 + 13), toLocalZ(78)]),
    }),
    Object.freeze({
      id: 'water_herb_soaking_basin',
      kind: 'water',
      socket: 'sock_herb_soaking_basin',
      at: Object.freeze([toLocalX(157), toLocalY(BASIN.rimVox - 1), toLocalZ(136)]),
    }),
    Object.freeze({
      id: 'storage_antidote_cabinet',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['herb', 'potion', 'bandage', 'supply']),
      socket: 'sock_antidote_cabinet',
      at: Object.freeze([toLocalX(123), toLocalY(FLOOR1 + 15), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'text_apothecary_prescription_sign',
      kind: 'text',
      socket: 'sock_apothecary_mortar_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(33), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'camp_glowmoss_apothecary',
  name: '萤光药师营',
  nameEn: 'Fluorite-Lit Apothecary Sanctuary',
  category: 'building',
  polityId: 'neutral_mistfen_apothecary_coven',
  deepwellFloorBand: Object.freeze([69, 85]),
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// =============================================================================
// MATERIAL & WINDOW HELPERS
// =============================================================================

function makeMats() {
  return {
    slateDeep: paint('ashlar', PAL.slateDeep),
    slateMid: paint('ashlar', PAL.slateMid),
    slateLight: paint('ashlar', PAL.slateLight),
    slateWarm: paint('ashlar', 0x57645e),
    slatePale: paint('plaster', PAL.slatePale),
    mossDark: paint('tile', PAL.mossDark),
    mossPine: paint('tile', PAL.mossPine),
    mossBright: paint('plaster', PAL.mossBright),
    mossLichen: paint('tile', 0x4f6b56),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberLight: paint('timber', PAL.timberLight),
    plasterWarm: paint('plaster', PAL.plasterWarm),
    plasterShade: paint('plaster', PAL.plasterShade),
    bronzeDark: paint('metal', PAL.bronzeDark),
    copperWarm: paint('metal', PAL.copperWarm),
    brassGold: paint('metal', PAL.brassGold),
    fluoriteCyan: PAL.fluoriteCyan,
    fluoriteBright: PAL.fluoriteBright,
    lampAmber: PAL.lampAmber,
    hearthEmber: PAL.hearthEmber,
  };
}

function addTimberWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }, isLod1) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.slateLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.timberDark, 'timber');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW - 1, y1, plane + outDir, mats.timberMid, 'timber');
    g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir, mats.timberMid, 'timber');
    if (!isLod1) {
      g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.timberDark, 'timber');
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.timberDark, 'timber');
    }

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.slateLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.timberDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir, y1, centerU - halfW - 1, mats.timberMid, 'timber');
    g.box(plane - 1, y0, centerU + halfW + 1, plane + outDir, y1, centerU + halfW + 2, mats.timberMid, 'timber');
    if (!isLod1) {
      g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.timberDark, 'timber');
      g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.timberDark, 'timber');
    }

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildApothecaryGrid(paneRecords, isLod1) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // 1. GROUNDED MOSSY CUT-STONE PLINTH, ENTRY STEPS & HERB PLANTERS (Y = 0..6)
  g.box(ENV_X0, 0, WALL_Z0 - 3, ENV_X1, FLOOR1, WALL_Z1 + 15, mats.slateDeep, 'ashlar');
  g.box(WALL_X0 - 3, FLOOR1, WALL_Z0, WALL_X1 + 3, FLOOR1, WALL_Z1, mats.timberDark, 'timber');

  // Front +Z stone terrace & wide stepped entry touching ENV_Z1 = 152
  g.box(74, 0, WALL_Z1 + 1, 115, FLOOR1, 142, mats.slateMid, 'ashlar');
  g.box(78, 0, 143, 111, 4, 147, mats.slateLight, 'ashlar');
  g.box(81, 0, 148, 109, 2, ENV_Z1, mats.slateMid, 'ashlar');
  g.box(72, 0, WALL_Z1 + 1, 77, 9, 147, mats.slateDeep, 'ashlar');
  g.box(113, 0, WALL_Z1 + 1, 118, 9, 147, mats.slateDeep, 'ashlar');

  // West front stepped fluorite herb planter bed (X = ENV_X0..69, Z = 129..146)
  g.box(ENV_X0, 0, 129, 69, 9, 146, mats.slateMid, 'ashlar');
  g.box(ENV_X0 + 3, 8, 132, 67, 10, 143, mats.mossDark, 'plaster');
  g.box(28, 10, 134, 41, 13, 141, mats.mossBright, 'plaster');
  g.box(46, 10, 134, 59, 13, 141, mats.mossBright, 'plaster');
  g.box(32, 12, 136, 35, 14, 138, mats.fluoriteCyan, 'emissive_rune');
  g.box(51, 12, 136, 54, 14, 138, mats.fluoriteCyan, 'emissive_rune');

  // Rear -Z mossy stone terrace, cellar steps & buttresses touching ENV_Z0 = 20
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.slateDeep, 'ashlar');
  g.box(83, 0, ENV_Z0, 106, 4, 27, mats.slateLight, 'ashlar');
  for (const bx of [38, 72, 118, 151]) {
    g.box(bx - 4, 0, ENV_Z0, bx + 4, 23, WALL_Z0 - 1, mats.slateMid, 'ashlar');
    g.box(bx - 4, 23, ENV_Z0, bx + 4, 26, WALL_Z0 - 1, mats.mossBright, 'plaster');
  }

  // East front terrace dry-carved stone herb-soaking basin (BASIN, ZERO water voxels)
  g.box(BASIN.x0, 0, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1, mats.slateMid, 'ashlar');
  g.box(BASIN.x0 - 1, BASIN.rimVox, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.rimVox + 1, BASIN.z1 + 1, mats.slateLight, 'ashlar');
  g.clearBox(BASIN.inX0, BASIN.bottomVox + 1, BASIN.inZ0, BASIN.inX1, BASIN.rimVox + 3, BASIN.inZ1);
  g.box(WALL_X1 - 1, 22, 120, 161, 26, 132, mats.copperWarm, 'metal');
  g.box(157, 20, 129, 160, 24, 132, mats.brassGold, 'metal');

  // 2. HALF-STONE, HALF-TIMBER APOTHECARY SHELL (Y = 7..PLATE)
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, DADO_Y, WALL_Z0 + 4, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 4, WALL_X1, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 4, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X1 - 4, FLOOR1 + 1, WALL_Z0, WALL_X1, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');

  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 4, mats.plasterWarm, 'plaster');
  g.box(WALL_X0, DADO_Y + 1, WALL_Z1 - 4, WALL_X1, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');
  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, WALL_X0 + 4, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');
  g.box(WALL_X1 - 4, DADO_Y + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');

  // Corner stone quoins & timber corner posts
  for (const [qx, qz] of [
    [WALL_X0, WALL_Z0],
    [WALL_X1 - 4, WALL_Z0],
    [WALL_X0, WALL_Z1 - 4],
    [WALL_X1 - 4, WALL_Z1 - 4],
  ]) {
    g.box(qx - 1, FLOOR1 + 1, qz - 1, qx + 5, DADO_Y + 1, qz + 5, mats.slateDeep, 'ashlar');
    g.box(qx - 1, DADO_Y + 2, qz - 1, qx + 5, PLATE + 1, qz + 5, mats.timberDark, 'timber');
  }
  for (const [by, col, mat] of [
    [DADO_Y, mats.timberDark, 'timber'],
    [50, mats.timberMid, 'timber'],
    [PLATE - 1, mats.timberDark, 'timber'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 2, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + 2, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + 2, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 2, WALL_Z1 + 1, col, mat);
  }
  for (const px of [56, 79, 110, 133]) {
    g.box(px - 1, DADO_Y + 1, WALL_Z1 - 1, px + 1, PLATE, WALL_Z1 + 1, mats.timberDark, 'timber');
    g.box(px - 1, DADO_Y + 1, WALL_Z0 - 1, px + 1, PLATE, WALL_Z0 + 1, mats.timberDark, 'timber');
  }
  for (const pz of [51, 79, 108]) {
    g.box(WALL_X0 - 1, DADO_Y + 1, pz - 1, WALL_X0 + 1, PLATE, pz + 1, mats.timberDark, 'timber');
    g.box(WALL_X1 - 1, DADO_Y + 1, pz - 1, WALL_X1 + 1, PLATE, pz + 1, mats.timberDark, 'timber');
  }

  if (!isLod1) {
    // ArchitecturalRelief stepped stone piers & molded wallFrame belt details
    const frontF = wallFrame(g, 'front', WALL_Z1);
    const rearF = wallFrame(g, 'rear', WALL_Z0);
    for (const u of [WALL_X0 + 4, WALL_X1 - 4]) {
      steppedPier(frontF, { center: u, base: FLOOR1 + 1, spring: DADO_Y, half: 2, stone: mats.slateWarm, trim: mats.slateLight });
      steppedPier(rearF, { center: u, base: FLOOR1 + 1, spring: DADO_Y, half: 2, stone: mats.slateWarm, trim: mats.slateLight });
    }
    frontF(WALL_X0 + 4, DADO_Y + 1, 0, WALL_X1 - 4, DADO_Y + 2, 2, mats.timberDark);
    rearF(WALL_X0 + 4, DADO_Y + 1, 0, WALL_X1 - 4, DADO_Y + 2, 2, mats.timberDark);
  }

  // 3. +Z ARCHED APOTHECARY PORTAL, TWIN LANTERNS & -Z CELLAR DOORWAY
  for (let dx = -13; dx <= 12; dx += 1) {
    const h = 29 + Math.floor(Math.sqrt(Math.max(0, 169 - dx * dx)) * 0.6);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 5, CX + dx, FLOOR1 + h, WALL_Z1 + 4);
  }
  g.box(78, FLOOR1 + 1, WALL_Z1 - 1, 81, FLOOR1 + 40, WALL_Z1 + 4, mats.timberMid, 'timber');
  g.box(109, FLOOR1 + 1, WALL_Z1 - 1, 112, FLOOR1 + 40, WALL_Z1 + 4, mats.timberMid, 'timber');
  g.box(77, FLOOR1 + 38, WALL_Z1 - 1, 113, FLOOR1 + 44, WALL_Z1 + 5, mats.timberDark, 'timber');
  g.box(88, FLOOR1 + 40, WALL_Z1 + 4, 101, FLOOR1 + 41, WALL_Z1 + 5, mats.fluoriteCyan, 'emissive_rune');
  if (!isLod1) {
    const portalF = wallFrame(g, 'front', WALL_Z1);
    archRing(portalF, { center: CX, spring: FLOOR1 + 26, radius: 13, thickness: 3, depth: 3, stone: mats.slateLight, joint: mats.slateDeep, key: mats.copperWarm });
  }

  // Bronze axle mounting supporting VENT_NODE above portal
  g.box(CX - 3, 56, WALL_Z1, CX + 3, 61, VENT_GZ, mats.bronzeDark, 'metal');

  // Front-west timber signboard bracket supporting SIGN_NODE
  g.box(68, 42, WALL_Z1, 70, 45, SIGN_GZ + 1, mats.timberDark, 'timber');
  g.box(68, 40, SIGN_GZ - 1, 70, 42, SIGN_GZ + 1, mats.brassGold, 'metal');

  // Twin Front Apothecary Lantern Pillars (warm-amber emissive_glow + fluorite cap)
  for (const lx of [74, 115]) {
    g.box(lx - 3, FLOOR1 + 1, 136, lx + 3, 28, 141, mats.slateDeep, 'ashlar');
    g.box(lx - 1, 29, 137, lx + 1, 32, 140, mats.bronzeDark, 'metal');
    g.box(lx - 1, 33, 137, lx + 1, 36, 140, mats.lampAmber, 'emissive_glow');
    g.box(lx - 3, 37, 136, lx + 3, 38, 141, mats.timberDark, 'timber');
    g.box(lx - 1, 39, 137, lx + 1, 41, 139, mats.fluoriteBright, 'emissive_rune');
  }

  // Carve rear -Z herb-cellar doorway (X = 87..102, Y = FLOOR1+1..FLOOR1+31)
  g.clearBox(87, FLOOR1 + 1, WALL_Z0 - 3, 102, FLOOR1 + 31, WALL_Z0 + 6);
  g.box(84, FLOOR1 + 1, WALL_Z0 - 1, 86, FLOOR1 + 33, WALL_Z0 + 3, mats.timberDark, 'timber');
  g.box(103, FLOOR1 + 1, WALL_Z0 - 1, 105, FLOOR1 + 33, WALL_Z0 + 3, mats.timberDark, 'timber');
  g.box(83, FLOOR1 + 32, WALL_Z0 - 3, 106, FLOOR1 + 36, WALL_Z0 + 3, mats.timberMid, 'timber');
  if (!isLod1) {
    const rearPortal = wallFrame(g, 'rear', WALL_Z0);
    archRing(rearPortal, { center: 95, spring: FLOOR1 + 26, radius: 9, thickness: 2, depth: 2, stone: mats.slateLight, joint: mats.slateDeep, key: mats.timberDark });
  }

  // 4. WEST 3-TIER EXTERIOR GLOWMOSS CULTIVATION RACK (X = ENV_X0..WALL_X0)
  for (const rz of [46, 69, 90, 113]) {
    g.box(ENV_X0 + 1, FLOOR1 + 1, rz - 1, ENV_X0 + 4, 51, rz + 1, mats.timberDark, 'timber');
    g.box(ENV_X0 + 1, 49, rz - 1, WALL_X0, 52, rz + 1, mats.timberMid, 'timber');
  }
  for (const sy of [17, 29, 42]) {
    g.box(ENV_X0 + 3, sy, 46, WALL_X0 - 1, sy + 2, 113, mats.timberMid, 'timber');
    for (const tz of [54, 77, 97]) {
      g.box(ENV_X0 + 4, sy + 3, tz, WALL_X0 - 4, sy + 4, tz + 10, mats.mossDark, 'plaster');
      g.box(ENV_X0 + 5, sy + 4, tz + 3, ENV_X0 + 12, sy + 5, tz + 8, mats.fluoriteCyan, 'emissive_rune');
    }
  }
  for (let step = 0; step < 8; step += 1) {
    const rx0 = ENV_X0 + step * 2;
    const rx1 = Math.min(WALL_X0, rx0 + 4);
    const ry = 52 + step;
    g.box(rx0, ry, 44, rx1, ry + 1, 115, step % 2 === 0 ? mats.mossPine : mats.mossDark, 'roof');
  }

  // 5. EAST GLAZED FLUORITE CONSERVATORY BAY (X = WALL_X1..ENV_X1, Z = 51..108)
  g.box(WALL_X1, FLOOR1 + 1, 51, ENV_X1, 23, 54, mats.slateMid, 'ashlar');
  g.box(WALL_X1, FLOOR1 + 1, 105, ENV_X1, 23, 108, mats.slateMid, 'ashlar');
  g.box(ENV_X1 - 3, FLOOR1 + 1, 51, ENV_X1, 23, 108, mats.slateMid, 'ashlar');
  for (const pz of [51, 69, 87, 108]) {
    g.box(ENV_X1 - 3, 24, pz - 1, ENV_X1, 49, pz + 1, mats.timberDark, 'timber');
  }
  g.box(WALL_X1, 46, 51, ENV_X1, 49, 54, mats.timberDark, 'timber');
  g.box(WALL_X1, 46, 105, ENV_X1, 49, 108, mats.timberDark, 'timber');
  g.box(ENV_X1 - 3, 46, 51, ENV_X1, 49, 108, mats.timberDark, 'timber');
  for (let step = 0; step < 8; step += 1) {
    const rx1 = ENV_X1 - step * 3;
    const rx0 = Math.max(WALL_X1, rx1 - 5);
    const ry = 50 + step;
    g.box(rx0, ry, 50, rx1, ry + 1, 109, step % 2 === 0 ? mats.mossPine : mats.mossLichen, 'roof');
  }
  g.box(WALL_X1 + 3, FLOOR1 + 1, 59, ENV_X1 - 5, 19, 100, mats.timberMid, 'timber');
  g.box(WALL_X1 + 5, 20, 61, ENV_X1 - 8, 23, 97, mats.mossBright, 'plaster');
  g.box(WALL_X1 + 8, 23, 67, ENV_X1 - 10, 26, 77, mats.fluoriteBright, 'emissive_rune');
  g.box(WALL_X1 + 8, 23, 82, ENV_X1 - 10, 26, 92, mats.fluoriteCyan, 'emissive_rune');
  g.clearBox(WALL_X1 - 5, FLOOR1 + 1, 72, WALL_X1 + 3, FLOOR1 + 28, 87);

  // Record 4 east conservatory glass panes
  for (const cz of [60, 78, 97]) {
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(ENV_X1 - 0.5), toLocalY(35.5), toLocalZ(cz + 0.5)]),
      size: Object.freeze([+(13 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.42,
    }));
  }
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX((WALL_X1 + ENV_X1) * 0.5), toLocalY(35.5), toLocalZ(107)]),
    size: Object.freeze([+((ENV_X1 - WALL_X1 - 5) * VS).toFixed(4), +(20 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.42,
  }));

  // 6. RECESSED COTTAGE GLAZED WINDOWS (6 cottage + 4 conservatory + 2 skylight = 12)
  for (const wxPos of [51, 136]) {
    addTimberWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wxPos,
      y0: 32,
      halfW: 6,
      height: 17,
    }, isLod1);
    addTimberWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 32,
      halfW: 6,
      height: 17,
    }, isLod1);
  }
  for (const wzPos of [54, 102]) {
    addTimberWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wzPos,
      y0: 32,
      halfW: 6,
      height: 15,
    }, isLod1);
  }

  // 7. STEEP MOSS-SHINGLE GABLE ROOF, CLERESTORY SKYLIGHT & CHIMNEY (Y = 70..125)
  const roofHalfZ = 56; // Z = 23..135
  const roofSteps = 20; // Y = 70..110
  for (let s = 0; s < roofSteps; s += 1) {
    const gy0 = 70 + s * 2;
    const gy1 = gy0 + 1;
    const hz = Math.max(4, Math.round(roofHalfZ * (1 - s / (roofSteps - 1))));
    const zMin = MID_Z - hz;
    const zMax = MID_Z + hz;
    const roofCol = s % 4 === 0 ? mats.mossDark : (s % 4 === 2 ? mats.mossLichen : (s % 5 === 0 ? mats.mossBright : mats.mossPine));

    if (hz > 6) {
      g.box(WALL_X0, gy0, zMin + 4, WALL_X0 + 4, gy1, zMax - 4, mats.plasterWarm, 'plaster');
      g.box(WALL_X1 - 4, gy0, zMin + 4, WALL_X1, gy1, zMax - 4, mats.plasterWarm, 'plaster');
    }

    const thick = s >= roofSteps - 2 ? hz + 1 : 8;
    g.box(WALL_X0 - 8, gy0, zMin, WALL_X1 + 8, gy1, Math.min(MID_Z, zMin + thick), roofCol, 'roof');
    g.box(WALL_X0 - 8, gy0, Math.max(MID_Z, zMax - thick), WALL_X1 + 8, gy1, zMax, roofCol, 'roof');

    // Carved dark timber bargeboards
    g.box(WALL_X0 - 8, gy0, zMin, WALL_X0 - 5, gy1, Math.min(MID_Z, zMin + 5), mats.timberDark, 'timber');
    g.box(WALL_X0 - 8, gy0, Math.max(MID_Z, zMax - 5), WALL_X0 - 5, gy1, zMax, mats.timberDark, 'timber');
    g.box(WALL_X1 + 5, gy0, zMin, WALL_X1 + 8, gy1, Math.min(MID_Z, zMin + 5), mats.timberDark, 'timber');
    g.box(WALL_X1 + 5, gy0, Math.max(MID_Z, zMax - 5), WALL_X1 + 8, gy1, zMax, mats.timberDark, 'timber');
  }
  g.box(WALL_X0 - 8, 109, MID_Z - 4, WALL_X1 + 8, 111, MID_Z + 4, mats.timberDark, 'timber');
  if (!isLod1) {
    // Exposed timber eaves rafters along South & North roof overhang
    for (let rx = WALL_X0 - 4; rx <= WALL_X1 + 4; rx += 10) {
      g.box(rx, 67, WALL_Z0 - 6, rx + 2, 69, WALL_Z0, mats.timberDark, 'timber');
      g.box(rx, 67, WALL_Z1, rx + 2, 69, WALL_Z1 + 6, mats.timberDark, 'timber');
    }
  }

  // Central Raised Clerestory Skylight Lantern (X = 79..110, Z = 69..90, Y = 105..120)
  g.box(79, 105, 69, 110, 109, 90, mats.timberDark, 'timber');
  for (const [sx, sz] of [
    [79, 69],
    [108, 69],
    [79, 87],
    [108, 87],
  ]) {
    g.box(sx, 110, sz, sx + 2, 116, sz + 2, mats.timberMid, 'timber');
  }
  g.box(91, 110, 77, 99, 114, 82, mats.fluoriteBright, 'emissive_rune');
  g.box(77, 116, 67, 113, 118, 92, mats.mossDark, 'roof');
  g.box(82, 119, 70, 108, 119, 88, mats.mossPine, 'roof');
  g.box(CX - 3, 119, MID_Z - 3, CX + 3, 120, MID_Z + 3, mats.bronzeDark, 'metal');

  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(95.5), toLocalY(113), toLocalZ(89)]),
    size: Object.freeze([+(23 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(95.5), toLocalY(113), toLocalZ(70)]),
    size: Object.freeze([+(23 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.45,
  }));

  // North-West Decoction Stove Chimney (X = 41..54, Z = 28..41, Y = 0..CHIMNEY_TOP)
  g.box(41, 0, 28, 54, 72, 41, mats.slateDeep, 'ashlar');
  g.box(42, 73, 29, 53, CHIMNEY_TOP - 3, 40, mats.slateMid, 'ashlar');
  g.box(41, CHIMNEY_TOP - 4, 28, 54, CHIMNEY_TOP, 41, mats.bronzeDark, 'metal');
  if (!isLod1) {
    g.box(40, CHIMNEY_TOP - 6, 27, 55, CHIMNEY_TOP - 5, 42, mats.slateLight, 'ashlar');
  }
  g.clearBox(45, 97, 32, 50, CHIMNEY_TOP + 1, 37);

  // 8. INTERIOR: DECOCTION HEARTH, COMPOUNDING TABLE & ANTIDOTE CABINET
  g.box(41, FLOOR1 + 1, 36, 59, FLOOR1 + 20, 49, mats.slateDeep, 'ashlar');
  g.clearBox(45, FLOOR1 + 3, 40, 55, FLOOR1 + 13, 50);
  g.box(46, FLOOR1 + 3, 41, 54, FLOOR1 + 6, 45, mats.hearthEmber, 'emissive_glow');
  g.box(47, FLOOR1 + 6, 42, 53, FLOOR1 + 9, 44, mats.lampAmber, 'emissive_glow');

  g.box(87, FLOOR1 + 1, 72, 113, FLOOR1 + 12, 84, mats.timberMid, 'timber');
  g.box(91, FLOOR1 + 13, 76, 95, FLOOR1 + 17, 79, mats.fluoriteBright, 'emissive_rune');
  g.box(100, FLOOR1 + 13, 76, 108, FLOOR1 + 18, 81, mats.copperWarm, 'metal');

  g.box(67, FLOOR1 + 1, 36, 82, FLOOR1 + 28, 44, mats.timberDark, 'timber');
  g.box(69, FLOOR1 + 15, 42, 79, FLOOR1 + 19, 44, mats.plasterWarm, 'plaster');
  g.box(110, FLOOR1 + 1, 36, 136, FLOOR1 + 28, 44, mats.timberDark, 'timber');
  g.box(115, FLOOR1 + 15, 42, 120, FLOOR1 + 19, 44, mats.fluoriteCyan, 'emissive_rune');
  g.box(125, FLOOR1 + 15, 42, 131, FLOOR1 + 19, 44, mats.lampAmber, 'emissive_glow');

  // Banner mounting brackets on Front & Rear eaves
  for (const bx of [41, 77, 113, 148]) {
    g.box(bx - 2, 61, WALL_Z1, bx + 2, 64, WALL_Z1 + 3, mats.timberDark, 'timber');
  }
  for (const bx of [79, 110]) {
    g.box(bx - 2, 61, WALL_Z0 - 3, bx + 2, 64, WALL_Z0, mats.timberDark, 'timber');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (SCALED x1.28, LOCAL PIVOT CENTERED)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(17, 31, 5, { voxelSizeMeters: VS });
  const woodDark = paint('timber', PAL.timberDark);
  const woodMid = paint('timber', PAL.timberMid);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(0, 0, 1, 16, 30, 3, woodMid, 'timber');
  sg.box(0, 0, 0, 16, 3, 4, woodDark, 'timber');
  sg.box(0, 27, 0, 16, 30, 4, woodDark, 'timber');
  sg.box(0, 13, 0, 16, 15, 4, bronzeDark, 'metal');
  sg.box(12, 13, 0, 14, 17, 4, brassGold, 'metal');
  return sg;
}

function buildVentWheelSubGrid() {
  const sg = new VoxelCraftGrid(16, 16, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const copperWarm = paint('metal', PAL.copperWarm);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(5, 5, 0, 10, 10, 4, bronzeDark, 'metal');
  sg.box(7, 0, 1, 8, 15, 3, copperWarm, 'metal');
  sg.box(0, 7, 1, 15, 8, 3, copperWarm, 'metal');
  sg.box(3, 3, 1, 12, 4, 3, brassGold, 'metal');
  sg.box(3, 11, 1, 12, 12, 3, brassGold, 'metal');
  return sg;
}

function buildHerbVaneSubGrid() {
  const sg = new VoxelCraftGrid(13, 13, 13, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassGold = paint('metal', PAL.brassGold);
  const copperWarm = paint('metal', PAL.copperWarm);

  sg.box(5, 0, 5, 7, 12, 7, bronzeDark, 'metal');
  sg.box(0, 8, 5, 12, 10, 7, brassGold, 'metal');
  sg.box(5, 9, 1, 7, 10, 11, copperWarm, 'metal');
  return sg;
}

function buildMortarSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const woodDark = paint('timber', PAL.timberDark);
  const plasterWarm = paint('plaster', PAL.plasterWarm);

  sg.box(3, 11, 1, 4, 13, 3, bronzeDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, bronzeDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, woodDark, 'timber');
  sg.box(3, 1, 1, 9, 9, 3, plasterWarm, 'plaster');
  sg.box(4, 4, 1, 8, 6, 3, PAL.fluoriteCyan, 'emissive_rune');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.60, metalness: 0.30, groundOffsetY: 0, lodLevel }
  );
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "herb_soaking_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 526,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "herb_soaking_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.6563,
          y: 0.9375,
          z: 3.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: "herb_soaking_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.6563,
          y: 1.0875,
          z: 2.8063,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "herb_soaking_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.6563,
      y: 1.1875,
      z: 3.0938,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const isLod1 = lodLevel >= 1;
  const paneRecords = [];
  const g = buildApothecaryGrid(paneRecords, isLod1);

  const rearDoorGrid = buildRearDoorSubGrid();
  const ventGrid = buildVentWheelSubGrid();
  const vaneGrid = buildHerbVaneSubGrid();
  const signGrid = buildMortarSignSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(ventGrid, VENT_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(77), toLocalY(52), toLocalZ(WALL_Z1 + 3)]),
      size: Object.freeze([0.52, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(113), toLocalY(52), toLocalZ(WALL_Z1 + 3)]),
      size: Object.freeze([0.52, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(41), toLocalY(52), toLocalZ(WALL_Z1 + 3)]),
      size: Object.freeze([0.48, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(148), toLocalY(52), toLocalZ(WALL_Z1 + 3)]),
      size: Object.freeze([0.48, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(79), toLocalY(52), toLocalZ(WALL_Z0 - 3)]),
      size: Object.freeze([0.52, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(110), toLocalY(52), toLocalZ(WALL_Z0 - 3)]),
      size: Object.freeze([0.52, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ENV_X0 + 1), toLocalY(44), toLocalZ(61)]),
      size: Object.freeze([0.48, 1.04]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ENV_X0 + 1), toLocalY(44), toLocalZ(97)]),
      size: Object.freeze([0.48, 1.04]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  attachKineticChild(
    handle,
    REAR_DOOR_NODE,
    rearDoorGrid,
    [toLocalX(REAR_DOOR_GX + 8), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VENT_NODE,
    ventGrid,
    [toLocalX(VENT_GX), toLocalY(VENT_GY), toLocalZ(VENT_GZ)],
    [toLocalX(VENT_GX), toLocalY(VENT_GY + 8), toLocalZ(VENT_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VANE_NODE,
    vaneGrid,
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,7.875,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.35,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
