/**
 * @file src/content/packs/settlement_layouts/p4s2_twin_tower_barbican_gatehouse.js
 * Unified Variant B Architectural Refinement (0.0625m + paint() + ArchitecturalRelief):
 * `c1_settle_landmark_twin_tower_barbican_gatehouse` (双塔吊闸瓮城大城门 / Twin-Tower Portcullis Barbican Gatehouse).
 *
 * Kingdom of Morningstar Grand Barbican Landmark (`VS = 0.0625m`, S = 1.28, grounded at `minY = 0`):
 * - Grounded anti-sapping bluestone plinth & through-carriageway apron (`minY = 0`) with
 *   monumental `+Z` / `-Z` barrel-vaulted stone archways (`3.4375m` wide x `2.625m` tall, zero glass),
 *   ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`) voussoir rings, flanking stepped
 *   portal pilasters, brass keystone crests, and half-raised spiked iron portcullis grille.
 * - Twin flanking quantized octagonal bastion towers crowned with corbelled machicolations,
 *   crenellated battlements, steep blue-slate octagonal spires, and brass-gold finials.
 * - Walkable 3-story fortress interior (`1F 0.375m -> 2F 3.25m -> 3F 6.125m`) connected by two
 *   mirror-symmetric 16-step L-shaped interior stone staircases with full capsule headroom cutouts.
 * - Exterior guardhouse stone horse-watering trough fed by a bronze spout (`waterLayout` v2),
 *   nocturnal gatehouse braziers & watchtower beacon lanterns (`emissive_glow` / `emissive_rune`),
 *   14 recessed mullioned watch windows (`glassPanes`), and 6 royal Morningstar banners (`clothParts`).
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `barbican_gate_leaf`, `west_winch_gear`, `east_winch_gear`, and `barbican_watch_sign`.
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

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_twin_tower_barbican_gatehouse';

const VS = 0.0625;
const GRID_W = 250;
const GRID_H = 226;
const GRID_D = 144;

// Grounded occupied footprint envelope: X = 13..237 (14.0625m), Z = 8..134 (7.9375m)
const ENV_X0 = 13;
const ENV_X1 = 237;
const ENV_Z0 = 8;
const ENV_Z1 = 134;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 125.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 71.5

const GRADE = 0;
const FLOOR1 = 6;   // 0.375m 1F Carriageway & Twin Guardrooms
const FLOOR2 = 52;  // 3.25m 2F Portcullis Winch Chamber
const FLOOR3 = 98;  // 6.125m 3F Crenellated Rampart & Watch Gallery

const CX = 125;
const CZ = 72;
const WT_X = 51;
const ET_X = 199;
const TZ = 72;
const TOWER_R = 36;

// Exterior East Apron Guardhouse Water Trough (`waterLayout` v2)
const TROUGH = Object.freeze({
  x0: 192,
  x1: 212,
  z0: 115,
  z1: 128,
  bottomVox: 8,
  rimVox: 18,
});

// Kinetic submesh anchor coordinates (voxel space)
const GATE_NODE = 'barbican_gate_leaf';
const GATE_GX = 100;
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = 44;

const WEST_GEAR_NODE = 'west_winch_gear';
const WEST_GEAR_GX = 105;
const WEST_GEAR_GY = 59; // height 18v -> 59..77, centered at 68
const WEST_GEAR_GZ = CZ;

const EAST_GEAR_NODE = 'east_winch_gear';
const EAST_GEAR_GX = 146;
const EAST_GEAR_GY = 59;
const EAST_GEAR_GZ = CZ;

const SIGN_NODE = 'barbican_watch_sign';
const SIGN_GX = 91;
const SIGN_GY = 28; // height 14v -> 28..42, hung from bracket at y=42
const SIGN_GZ = 108;

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  plinthDark:   0x454b54,
  plinthMid:    0x59606b,
  stoneMain:    0x8d897f,
  stoneLight:   0xa8a296,
  stoneDark:    0x696864,
  stoneTrim:    0xc2bba8,
  cobbleA:      0x6e6c67,
  cobbleB:      0x7d7a73,
  cobbleDark:   0x54534f,
  slateBlue:    0x33475e,
  slateDark:    0x243345,
  slateLight:   0x49617d,
  timberDark:   0x4a3322,
  timberMid:    0x6b4b32,
  timberPlank:  0x8a6443,
  ironDark:     0x2b2f36,
  ironMid:      0x474d57,
  brassGold:    0xd1a23d,
  brassDark:    0x997326,
  bannerRed:    0x9e242b,
  bannerGold:   0xd8ad45,
  windowGlass:  0x9ec5e6,
  fireCore:     0xff9a2e,
  fireBright:   0xffdf78,
  runeGlow:     0xffe08a,
  parchment:    0xd9cfb8,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸瓮城大城门',
  nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
  shortName: 'twin_tower_barbican_gatehouse',
  category: 'building',
  polityId: 'kingdom_morningstar',
  premisesCategory: 'infrastructure_barbican_gatehouse',
  throughPassage: true,
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: 134,
  plan: Object.freeze([WT_X - TOWER_R, ET_X + TOWER_R, TZ - TOWER_R, TZ + TOWER_R]),
  minY: 0,
  doorW: 3.4375,
  doorH: 2.625,
});

export const facadePlan = Object.freeze({
  a: WT_X - TOWER_R,
  b: ET_X + TOWER_R,
  c: TZ - TOWER_R,
  d: TZ + TOWER_R,
  mid: CX,
  grade: GRADE,
  plate: 134,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2), toLocalY(FLOOR3)]),
  door: Object.freeze({
    id: 'south_outer_carriageway_arch',
    axis: 'z',
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(102),
    widthMeters: 3.4375,
    heightMeters: 2.625,
    depthM: 0.625,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_outer_carriageway_arch',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 3.4375,
      boundsVoxels: Object.freeze({
        x0: 98,
        x1: 152,
        y0: FLOOR1 + 1,
        y1: 48,
        z0: 97,
        z1: 105,
      }),
    }),
    Object.freeze({
      id: 'north_inner_carriageway_arch',
      face: 'back',
      axis: 'z',
      clearWidthMeters: 3.4375,
      boundsVoxels: Object.freeze({
        x0: 98,
        x1: 152,
        y0: FLOOR1 + 1,
        y1: 48,
        z0: 38,
        z1: 46,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'barbican_carriageway_and_guardrooms_1f',
      name: '一层瓮城主券洞与东西卫戍室',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 29),
        maxX: toLocalX(ET_X + 29),
        minZ: toLocalZ(TZ - 29),
        maxZ: toLocalZ(TZ + 29),
      }),
    }),
    Object.freeze({
      id: 'portcullis_winch_chamber_2f',
      name: '二层千斤吊闸绞盘机室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 29),
        maxX: toLocalX(ET_X + 29),
        minZ: toLocalZ(TZ - 29),
        maxZ: toLocalZ(TZ + 29),
      }),
    }),
    Object.freeze({
      id: 'rampart_wall_walk_3f',
      name: '三层堞口巡城马道与角楼哨廊',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 29),
        maxX: toLocalX(ET_X + 29),
        minZ: toLocalZ(TZ - 29),
        maxZ: toLocalZ(TZ + 29),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.45,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: WEST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.48,
    pivot: Object.freeze([toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 9), toLocalZ(WEST_GEAR_GZ)]),
  }),
  Object.freeze({
    node: EAST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -0.48,
    pivot: Object.freeze([toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY + 9), toLocalZ(EAST_GEAR_GZ)]),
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
  category: 'infrastructure_barbican_gatehouse',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_outer_carriageway_portal',
      label: '瓮城南向主券洞城门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(102) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(87) }) }),
    }),
    Object.freeze({
      id: 'sock_barbican_gate_actuator',
      label: '内闸铁木城门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(FLOOR1), z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 15), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: toLocalY(FLOOR1), z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'sock_portcullis_winch_control',
      label: '二层千斤吊闸绞盘机括',
      part: WEST_GEAR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2), z: toLocalZ(59) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2 + 13), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2), z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'sock_east_toll_checkpoint',
      label: '东塔卫戍关税查验台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(212), y: toLocalY(FLOOR1 + 13), z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(200), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'sock_west_munition_chest',
      label: '西塔城防军械补给箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(59) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1 + 8), z: toLocalZ(51) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(61) }) }),
    }),
    Object.freeze({
      id: 'sock_guard_water_trough',
      label: '东侧卫戍饮马石水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1), z: toLocalZ(132) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(TROUGH.rimVox), z: toLocalZ(128) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1), z: toLocalZ(133) }) }),
    }),
    Object.freeze({
      id: 'sock_checkpoint_herald_sign',
      label: '晨星王国关防徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(91), y: toLocalY(FLOOR1), z: toLocalZ(115) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(91), y: toLocalY(33), z: toLocalZ(108) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(91), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_outer_carriageway',
      kind: 'door',
      socket: 'sock_outer_carriageway_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 20), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'control_barbican_gate',
      kind: 'control',
      socket: 'sock_barbican_gate_actuator',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 15), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_portcullis_winch',
      kind: 'control',
      socket: 'sock_portcullis_winch_control',
      node: WEST_GEAR_NODE,
      at: Object.freeze([toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 9), toLocalZ(WEST_GEAR_GZ)]),
    }),
    Object.freeze({
      id: 'station_east_toll_post',
      kind: 'station',
      domain: 'guard_post',
      socket: 'sock_east_toll_checkpoint',
      at: Object.freeze([toLocalX(212), toLocalY(FLOOR1 + 13), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'storage_west_munitions',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'ammo', 'supply']),
      socket: 'sock_west_munition_chest',
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR1 + 8), toLocalZ(51)]),
    }),
    Object.freeze({
      id: 'water_guard_trough',
      kind: 'water',
      socket: 'sock_guard_water_trough',
      at: Object.freeze([toLocalX(202), toLocalY(TROUGH.rimVox - 3), toLocalZ(122)]),
    }),
    Object.freeze({
      id: 'text_morningstar_sign',
      kind: 'text',
      socket: 'sock_checkpoint_herald_sign',
      at: Object.freeze([toLocalX(91), toLocalY(33), toLocalZ(108)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (Exterior East guardhouse horse-watering trough + bronze spout pour)


// =============================================================================
// OCTAGONAL & ARCHITECTURE HELPERS
// =============================================================================

function inOctagon(dx, dz, r, quantShift = 2) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const qx = (ax >> quantShift) << quantShift;
  const qz = (az >> quantShift) << quantShift;
  return ax <= r && az <= r && qx + qz <= Math.round(r * 1.42);
}

function drawOctagonRing(g, cx, cz, y0, y1, rOut, rIn, mat, kind, quantShift = 2) {
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut, quantShift) && (rIn < 0 || !inOctagon(dx, dz, rIn, quantShift))) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, kind);
      }
    }
  }
}

function drawOctagonDisc(g, cx, cz, y0, y1, r, mat, kind, quantShift = 2) {
  drawOctagonRing(g, cx, cz, y0, y1, r, -1, mat, kind, quantShift);
}

function buildBrazier(g, cx, baseY, cz, tall, mats) {
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 2, cz + 4, mats.plinthDark, 'ashlar');
  const stemH = tall ? 8 : 4;
  g.box(cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 2 + stemH, cz + 1, mats.ironDark, 'metal');
  const bowlY = baseY + 3 + stemH;
  g.box(cx - 4, bowlY, cz - 4, cx + 4, bowlY + 1, cz + 4, mats.ironMid, 'metal');
  g.box(cx - 4, bowlY + 2, cz - 4, cx + 4, bowlY + 3, cz - 4, mats.ironDark, 'metal');
  g.box(cx - 4, bowlY + 2, cz + 4, cx + 4, bowlY + 3, cz + 4, mats.ironDark, 'metal');
  g.box(cx - 4, bowlY + 2, cz - 3, cx - 4, bowlY + 3, cz + 3, mats.ironDark, 'metal');
  g.box(cx + 4, bowlY + 2, cz - 3, cx + 4, bowlY + 3, cz + 3, mats.ironDark, 'metal');
  // 3x3x3 emissive glow fire core
  g.box(cx - 2, bowlY + 2, cz - 2, cx + 2, bowlY + 5, cz + 2, PAL.fireCore, 'emissive_glow');
  g.box(cx - 1, bowlY + 5, cz - 1, cx + 1, bowlY + 6, cz + 1, PAL.fireBright, 'emissive_glow');
}

function carveWatchWindowZ(g, cx, y0, y1, wallZ, zSign, mats, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 6, cx + halfW, y1, wallZ + 6);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 2, y0 - 2, faceZ - 1, cx + halfW + 2, y0 - 1, faceZ + zSign * 2, mats.stoneTrim, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, faceZ - 1, cx + halfW + 2, y1 + 2, faceZ + zSign * 2, mats.stoneTrim, 'ashlar');
  g.box(cx, y0, wallZ, cx, y1, wallZ, mats.ironDark, 'metal');
  g.box(cx - halfW, Math.floor((y0 + y1) * 0.5), wallZ, cx + halfW, Math.floor((y0 + y1) * 0.5), wallZ, mats.ironDark, 'metal');
  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveWatchWindowX(g, wallX, y0, y1, cz, xSign, mats, paneRecords) {
  const halfW = 5;
  g.clearBox(wallX - 6, y0, cz - halfW, wallX + 6, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 2, faceX + xSign * 2, y0 - 1, cz + halfW + 2, mats.stoneTrim, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 2, faceX + xSign * 2, y1 + 2, cz + halfW + 2, mats.stoneTrim, 'ashlar');
  g.box(wallX, y0, cz, wallX, y1, cz, mats.ironDark, 'metal');
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX, Math.floor((y0 + y1) * 0.5), cz + halfW, mats.ironDark, 'metal');
  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC BARBICAN GATEHOUSE BUILDER
// =============================================================================

function buildBarbicanGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDarkBase = paint('ashlar', PAL.plinthDark);
  const plinthMoss = paint('ashlar', 0x4b5748);
  const cobbleABase = paint('ashlar', PAL.cobbleA);
  const cobbleWarm = paint('ashlar', 0x7e7668);
  const slateBlueBase = paint('tile', PAL.slateBlue);
  const slateWeathered = paint('tile', 0x3e546e);

  const mats = {
    plinthDark:  (x, y, z) => (y <= 5 && ((x >> 3) + (z >> 3)) % 6 === 0 ? plinthMoss(x, y, z) : plinthDarkBase(x, y, z)),
    plinthMid:   paint('ashlar', PAL.plinthMid),
    stoneMain:   paint('ashlar', PAL.stoneMain),
    stoneLight:  paint('ashlar', PAL.stoneLight),
    stoneDark:   paint('ashlar', PAL.stoneDark),
    stoneTrim:   paint('ashlar', PAL.stoneTrim),
    cobbleA:     (x, y, z) => (((x >> 3) + (z >> 3)) % 3 === 0 ? cobbleWarm(x, y, z) : cobbleABase(x, y, z)),
    cobbleB:     paint('ashlar', PAL.cobbleB),
    cobbleDark:  paint('ashlar', PAL.cobbleDark),
    slateBlue:   (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) % 3 === 0 ? slateWeathered(x, y, z) : slateBlueBase(x, y, z)),
    slateDark:   paint('tile', PAL.slateDark),
    slateLight:  paint('tile', PAL.slateLight),
    timberDark:  paint('timber', PAL.timberDark),
    timberMid:   paint('timber', PAL.timberMid),
    timberPlank: paint('timber', PAL.timberPlank),
    ironDark:    paint('metal', PAL.ironDark),
    ironMid:     paint('metal', PAL.ironMid),
    brassGold:   paint('metal', PAL.brassGold),
    brassDark:   paint('metal', PAL.brassDark),
    bannerRed:   paint('ashlar', PAL.bannerRed),
    parchment:   paint('ashlar', PAL.parchment),
  };

  // =========================================================================
  // 1. GROUNDED BLUESTONE PLINTH & CARRIAGEWAY APPROACH PAVERS (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, 15, ENV_X1, FLOOR1 - 1, 127, mats.plinthDark, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1, 18, ENV_X1 - 3, FLOOR1, 124, mats.plinthMid, 'ashlar');
  // Through-carriageway cobblestone approach extending +Z and -Z (Z = 8..134)
  g.box(92, GRADE, ENV_Z0, 159, FLOOR1 - 1, ENV_Z1, mats.plinthMid, 'ashlar');
  g.box(92, FLOOR1, ENV_Z0, 159, FLOOR1, ENV_Z1, mats.cobbleA, 'ashlar');
  // Darker stone wheel-rut tracks along carriageway
  g.box(108, FLOOR1, ENV_Z0, 111, FLOOR1, ENV_Z1, mats.cobbleDark, 'ashlar');
  g.box(139, FLOOR1, ENV_Z0, 143, FLOOR1, ENV_Z1, mats.cobbleDark, 'ashlar');

  // =========================================================================
  // 2. CENTRAL BARBICAN GATEHOUSE BLOCK & MONUMENTAL VAULTED CARRIAGEWAY
  // =========================================================================
  g.box(82, FLOOR1 + 1, 41, 169, 49, 102, mats.stoneMain, 'ashlar');
  g.box(82, 50, 40, 169, 52, 104, mats.stoneTrim, 'ashlar'); // 2F cornice
  g.box(82, 53, 41, 169, 95, 102, mats.stoneMain, 'ashlar');
  g.box(82, 96, 38, 169, 98, 105, mats.stoneTrim, 'ashlar'); // 3F machicolation cornice

  // Machicolation stone corbels along +Z and -Z
  for (let x = 84; x <= 166; x += 10) {
    g.box(x, 92, 103, x + 4, 95, 105, mats.stoneDark, 'ashlar');
    g.box(x, 92, 38, x + 4, 95, 40, mats.stoneDark, 'ashlar');
  }

  // ArchitecturalRelief portal arch rings & flanking stepped piers on +Z and -Z
  const southFrame = wallFrame(g, 'front', 102);
  const northFrame = wallFrame(g, 'rear', 41);
  archRing(southFrame, {
    center: CX,
    spring: 24,
    radius: 27,
    thickness: 4,
    depth: 3,
    stone: mats.stoneTrim,
    joint: mats.stoneDark,
    key: mats.brassGold,
  });
  archRing(northFrame, {
    center: CX,
    spring: 24,
    radius: 27,
    thickness: 4,
    depth: 3,
    stone: mats.stoneTrim,
    joint: mats.stoneDark,
    key: mats.brassGold,
  });
  for (const px of [92, 158]) {
    steppedPier(southFrame, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: mats.stoneLight, trim: mats.stoneTrim });
    steppedPier(northFrame, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: mats.stoneLight, trim: mats.stoneTrim });
  }
  for (const px of [88, 162]) {
    steppedPier(southFrame, { center: px, base: FLOOR2 + 1, spring: FLOOR3 - 2, half: 3, stone: mats.stoneLight, trim: mats.stoneTrim });
    steppedPier(northFrame, { center: px, base: FLOOR2 + 1, spring: FLOOR3 - 2, half: 3, stone: mats.stoneLight, trim: mats.stoneTrim });
  }

  // Carve Through-Carriageway Opening (x = 98..152 -> 3.4375m wide, y = 7..48 -> 2.625m tall, ZERO glass)
  g.clearBox(98, FLOOR1 + 1, 36, 152, 37, 108);
  const archR = 27;
  const archCY = 24;
  for (let x = 98; x <= 152; x += 2) {
    const dx = x - CX;
    const maxY = Math.min(48, Math.floor(archCY + Math.sqrt(Math.max(0, archR * archR - dx * dx))));
    if (maxY >= 38) {
      g.clearBox(x, 38, 36, Math.min(152, x + 1), maxY, 108);
    }
  }

  // Projecting Brass Keystone Crests
  g.box(CX - 3, 48, 103, CX + 3, 54, 106, mats.brassGold, 'metal');
  g.box(CX - 3, 48, 37, CX + 3, 54, 40, mats.brassGold, 'metal');

  // Half-Raised Spiked Wrought-Iron Portcullis Grille in Outer Portal (z = 99..100, y = 37..48)
  g.box(98, 38, 99, 152, 40, 100, mats.ironDark, 'metal');
  g.box(98, 44, 99, 152, 46, 100, mats.ironDark, 'metal');
  for (let x = 101; x <= 149; x += 5) {
    g.box(x, 37, 99, x + 1, 48, 100, mats.ironMid, 'metal');
    g.box(x, 36, 99, x, 36, 100, mats.ironDark, 'metal');
  }

  // Carve 2F Portcullis Winch Chamber (x = 87..164, y = FLOOR2+1..FLOOR3-2, z = 46..97)
  g.clearBox(87, FLOOR2 + 1, 46, 164, FLOOR3 - 2, 97);
  g.box(84, FLOOR2 - 1, 44, 166, FLOOR2 - 1, 100, mats.timberDark, 'timber');
  g.box(84, FLOOR2, 44, 166, FLOOR2, 100, mats.timberPlank, 'timber');
  g.box(82, FLOOR3 - 1, 41, 169, FLOOR3 - 1, 102, mats.stoneDark, 'ashlar');
  g.box(82, FLOOR3, 41, 169, FLOOR3, 102, mats.stoneLight, 'ashlar');

  // 2F Winch Chamber front windows (+Z)
  carveWatchWindowZ(g, 101, 65, 81, 101, 1, mats, paneRecords);
  carveWatchWindowZ(g, 150, 65, 81, 101, 1, mats, paneRecords);

  // Central Royal Morningstar Crest Relief on +Z facade (x = 116..134, y = 63..83, z = 103..105)
  g.box(116, 63, 103, 134, 83, 103, mats.plinthDark, 'ashlar');
  g.box(118, 64, 104, 132, 82, 105, mats.bannerRed, 'ashlar');
  g.box(124, 67, 105, 126, 79, 105, mats.brassGold, 'metal');
  g.box(120, 72, 105, 130, 74, 105, mats.brassGold, 'metal');

  // 3F Crenellated Rampart Parapets (+Z and -Z, y = 99..117)
  g.box(82, FLOOR3 + 1, 100, 169, FLOOR3 + 11, 105, mats.stoneMain, 'ashlar');
  g.box(82, FLOOR3 + 1, 38, 169, FLOOR3 + 11, 44, mats.stoneMain, 'ashlar');
  for (let x = 84; x <= 164; x += 10) {
    g.box(x, FLOOR3 + 12, 100, x + 5, FLOOR3 + 17, 105, mats.stoneLight, 'ashlar');
    g.box(x, FLOOR3 + 18, 100, x + 5, FLOOR3 + 19, 105, mats.stoneTrim, 'ashlar');
    g.box(x, FLOOR3 + 12, 38, x + 5, FLOOR3 + 17, 44, mats.stoneLight, 'ashlar');
    g.box(x, FLOOR3 + 18, 38, x + 5, FLOOR3 + 19, 44, mats.stoneTrim, 'ashlar');
  }

  // =========================================================================
  // 3. TWIN OCTAGONAL BASTION TOWERS & BLUE-SLATE SPIRES
  // =========================================================================
  const buildTower = (cx, cz, isWest) => {
    // Battered bluestone base (quantShift = 3 keeps clean facets and low vertex bloat)
    drawOctagonDisc(g, cx, cz, GRADE, FLOOR1 - 1, TOWER_R + 3, mats.plinthDark, 'ashlar', 3);
    drawOctagonDisc(g, cx, cz, FLOOR1, 15, TOWER_R + 2, mats.plinthMid, 'ashlar', 3);
    // Main shaft
    drawOctagonDisc(g, cx, cz, 16, 49, TOWER_R, mats.stoneMain, 'ashlar', 3);
    drawOctagonRing(g, cx, cz, 50, 52, TOWER_R + 1, TOWER_R - 6, mats.stoneTrim, 'ashlar', 3);
    drawOctagonDisc(g, cx, cz, 53, 95, TOWER_R, mats.stoneMain, 'ashlar', 3);
    drawOctagonRing(g, cx, cz, 96, 98, TOWER_R + 1, TOWER_R - 6, mats.stoneTrim, 'ashlar', 3);
    drawOctagonDisc(g, cx, cz, 99, 131, TOWER_R, mats.stoneLight, 'ashlar', 3);

    // Corbelled machicolations & crenellated parapet crown
    drawOctagonRing(g, cx, cz, 132, 134, TOWER_R + 2, TOWER_R - 6, mats.stoneDark, 'ashlar', 3);
    drawOctagonRing(g, cx, cz, 135, 137, TOWER_R + 3, TOWER_R - 6, mats.stoneTrim, 'ashlar', 3);
    drawOctagonRing(g, cx, cz, 138, 141, TOWER_R + 3, TOWER_R - 4, mats.stoneMain, 'ashlar', 3);
    for (let dx = -(TOWER_R + 3); dx <= TOWER_R + 3; dx += 3) {
      for (let dz = -(TOWER_R + 3); dz <= TOWER_R + 3; dz += 3) {
        if (inOctagon(dx, dz, TOWER_R + 3, 3) && !inOctagon(dx, dz, TOWER_R - 3, 3)) {
          if (((Math.abs(dx) + Math.abs(dz)) % 15) < 7) {
            g.box(cx + dx, 142, cz + dz, cx + dx + 2, 146, cz + dz + 2, mats.stoneLight, 'ashlar');
            g.box(cx + dx, 147, cz + dz, cx + dx + 2, 147, cz + dz + 2, mats.stoneTrim, 'ashlar');
          }
        }
      }
    }

    // Wide 59v x 59v rectangular hollow tower core
    const ix0 = cx - 29;
    const ix1 = cx + 29;
    const iz0 = cz - 29;
    const iz1 = cz + 29;
    g.clearBox(ix0, FLOOR1 + 1, iz0, ix1, 135, iz1);

    // 1F, 2F, 3F floors inside tower
    g.box(ix0 - 1, FLOOR1 - 1, iz0 - 1, ix1 + 1, FLOOR1, iz1 + 1, mats.cobbleA, 'ashlar');
    g.box(ix0 - 1, FLOOR2 - 1, iz0 - 1, ix1 + 1, FLOOR2 - 1, iz1 + 1, mats.timberDark, 'timber');
    g.box(ix0 - 1, FLOOR2, iz0 - 1, ix1 + 1, FLOOR2, iz1 + 1, mats.timberPlank, 'timber');
    g.box(ix0 - 1, FLOOR3 - 1, iz0 - 1, ix1 + 1, FLOOR3 - 1, iz1 + 1, mats.timberDark, 'timber');
    g.box(ix0 - 1, FLOOR3, iz0 - 1, ix1 + 1, FLOOR3, iz1 + 1, mats.stoneLight, 'ashlar');
    drawOctagonDisc(g, cx, cz, 136, 137, TOWER_R - 1, mats.timberDark, 'timber', 3);

    // Steep Octagonal Blue-Slate Spire Roof (y = 138..207, stepped every 4v in Y as solid discs)
    for (let y = 138; y <= 205; y += 4) {
      const t = (y - 138) / 70;
      const r = Math.max(3, Math.round((TOWER_R - 3) * (1 - t)));
      const tier = Math.floor((y - 138) / 4);
      const col = (tier % 4 === 0) ? mats.slateDark : mats.slateBlue;
      drawOctagonDisc(g, cx, cz, y, Math.min(207, y + 3), r, col, 'tile', 3);
    }
    // Brass spire collar & finial spear (y = 207..221)
    g.box(cx - 3, 207, cz - 3, cx + 3, 210, cz + 3, mats.brassDark, 'metal');
    g.box(cx - 1, 211, cz - 1, cx + 1, 215, cz + 1, mats.brassGold, 'metal');
    g.box(cx, 216, cz, cx, 221, cz, mats.brassGold, 'metal');

    // 1F Cross-shaped arrow loops (+Z, -Z, outer X)
    g.clearBox(cx - 1, 22, cz + TOWER_R - 8, cx + 1, 40, cz + TOWER_R + 3);
    g.clearBox(cx - 4, 29, cz + TOWER_R - 8, cx + 4, 32, cz + TOWER_R + 3);
    g.clearBox(cx - 1, 22, cz - TOWER_R - 3, cx + 1, 40, cz - TOWER_R + 8);
    g.clearBox(cx - 4, 29, cz - TOWER_R - 3, cx + 4, 32, cz - TOWER_R + 8);
    const ox = isWest ? cx - TOWER_R : cx + TOWER_R;
    g.clearBox(ox - 8, 22, cz - 1, ox + 8, 40, cz + 1);
    g.clearBox(ox - 8, 29, cz - 4, ox + 8, 32, cz + 4);

    // 2F & 3F Recessed Glazed Watch Windows
    for (const wy0 of [64, 108]) {
      carveWatchWindowZ(g, cx, wy0, wy0 + 16, cz + TOWER_R - 1, 1, mats, paneRecords);
      carveWatchWindowZ(g, cx, wy0, wy0 + 16, cz - TOWER_R + 1, -1, mats, paneRecords);
      carveWatchWindowX(g, isWest ? cx - TOWER_R + 1 : cx + TOWER_R - 1, wy0, wy0 + 16, cz, isWest ? -1 : 1, mats, paneRecords);
    }

    // Watchtower Beacon Lantern Box on +Z Parapet (emissive_rune)
    const lz = cz + TOWER_R + 3;
    g.box(cx - 3, 133, lz - 5, cx + 3, 136, lz + 1, mats.ironDark, 'metal');
    g.box(cx - 3, 137, lz - 1, cx + 3, 138, lz + 3, mats.ironMid, 'metal');
    g.box(cx - 1, 139, lz, cx + 1, 141, lz + 2, PAL.runeGlow, 'emissive_rune');
    g.box(cx - 3, 142, lz - 1, cx + 3, 143, lz + 3, mats.ironDark, 'metal');
  };

  buildTower(WT_X, TZ, true);
  buildTower(ET_X, TZ, false);

  // =========================================================================
  // 4. WIDE INTERIOR DOORWAYS CONNECTING TOWERS <-> CENTRAL GATEHOUSE
  // =========================================================================
  // 1F Guardroom doorways from Carriageway
  g.clearBox(77, FLOOR1 + 1, 61, 100, FLOOR1 + 36, 82);
  g.clearBox(151, FLOOR1 + 1, 61, 174, FLOOR1 + 36, 82);
  g.box(77, FLOOR1, 61, 100, FLOOR1, 82, mats.cobbleA, 'ashlar');
  g.box(151, FLOOR1, 61, 174, FLOOR1, 82, mats.cobbleA, 'ashlar');

  // 2F Doorways connecting West Tower <-> Winch Chamber <-> East Tower
  g.clearBox(77, FLOOR2 + 1, 47, 92, FLOOR2 + 36, 68);
  g.clearBox(159, FLOOR2 + 1, 47, 174, FLOOR2 + 36, 68);
  g.box(77, FLOOR2, 47, 92, FLOOR2, 68, mats.timberPlank, 'timber');
  g.box(159, FLOOR2, 47, 174, FLOOR2, 68, mats.timberPlank, 'timber');

  // 3F Doorways connecting West Tower <-> Rampart Wall-Walk <-> East Tower
  g.clearBox(77, FLOOR3 + 1, 51, 92, FLOOR3 + 33, 74);
  g.clearBox(159, FLOOR3 + 1, 51, 174, FLOOR3 + 33, 74);
  g.box(77, FLOOR3, 51, 92, FLOOR3, 74, mats.stoneLight, 'ashlar');
  g.box(159, FLOOR3, 51, 174, FLOOR3, 74, mats.stoneLight, 'ashlar');

  // =========================================================================
  // 5. TWO MIRROR-SYMMETRIC 16-STEP L-SHAPED INTERIOR STONE STAIRCASES (1F->2F->3F)
  // =========================================================================
  // STAIR 1 (West Tower, 1F y=6 -> 2F y=52, interior X=22..80, Z=43..101):
  g.clearBox(22, FLOOR2 - 1, 81, 72, FLOOR3 - 2, 101);
  g.clearBox(22, FLOOR2 - 1, 55, 41, FLOOR3 - 2, 101);
  for (let i = 0; i < 8; i += 1) {
    const sx1 = 65 - i * 4; // 65..37
    const sx0 = sx1 - 3;    // 62..34
    const sy = FLOOR1 + Math.round(((i + 1) * 23) / 8); // 9..29
    g.box(sx0, FLOOR1 + 1, 86, sx1, sy - 1, 100, mats.stoneDark, 'ashlar');
    g.box(sx0, sy, 86, sx1, sy, 100, mats.stoneLight, 'ashlar');
  }
  g.box(22, FLOOR1 + 1, 86, 33, 28, 100, mats.stoneDark, 'ashlar');
  g.box(22, 29, 86, 33, 29, 100, mats.stoneLight, 'ashlar');
  for (let j = 0; j < 8; j += 1) {
    const sz1 = 85 - j * 4; // 85..57
    const sz0 = sz1 - 3;    // 82..54
    const sy = 29 + Math.round(((j + 1) * (FLOOR2 - 29)) / 8); // 32..52
    g.box(22, FLOOR1 + 1, sz0, 33, sy - 1, sz1, mats.stoneDark, 'ashlar');
    g.box(22, sy, sz0, 33, sy, sz1, mats.stoneLight, 'ashlar');
  }

  // STAIR 2 (East Tower, 2F y=52 -> 3F y=98, interior X=170..228, Z=43..101):
  g.clearBox(179, FLOOR3 - 1, 81, 228, 134, 101);
  g.clearBox(210, FLOOR3 - 1, 55, 228, 134, 101);
  for (let i = 0; i < 8; i += 1) {
    const sx0 = 185 + i * 4; // 185..213
    const sx1 = sx0 + 3;     // 188..216
    const sy = FLOOR2 + Math.round(((i + 1) * 23) / 8); // 55..75
    g.box(sx0, FLOOR2 + 1, 86, sx1, sy - 1, 100, mats.stoneDark, 'ashlar');
    g.box(sx0, sy, 86, sx1, sy, 100, mats.stoneLight, 'ashlar');
  }
  g.box(217, FLOOR2 + 1, 86, 228, 74, 100, mats.stoneDark, 'ashlar');
  g.box(217, 75, 86, 228, 75, 100, mats.stoneLight, 'ashlar');
  for (let j = 0; j < 8; j += 1) {
    const sz1 = 85 - j * 4; // 85..57
    const sz0 = sz1 - 3;    // 82..54
    const sy = 75 + Math.round(((j + 1) * (FLOOR3 - 75)) / 8); // 78..98
    g.box(217, FLOOR2 + 1, sz0, 228, sy - 1, sz1, mats.stoneDark, 'ashlar');
    g.box(217, sy, sz0, 228, sy, sz1, mats.stoneLight, 'ashlar');
  }

  // =========================================================================
  // 6. INTERIOR FURNISHINGS, WINDLASS, BRAZIERS, BANNERS & WATER TROUGH
  // =========================================================================
  // 1F West Guardroom: munition chest & weapon rack (along North wall, clear of L-stair)
  g.box(41, FLOOR1 + 1, 44, 51, FLOOR1 + 9, 51, mats.timberMid, 'timber');
  g.box(41, FLOOR1 + 9, 44, 51, FLOOR1 + 9, 51, mats.ironDark, 'metal');
  g.box(45, FLOOR1 + 5, 51, 47, FLOOR1 + 8, 51, mats.brassGold, 'metal');
  g.box(59, FLOOR1 + 1, 44, 69, FLOOR1 + 18, 47, mats.timberDark, 'timber');
  g.box(60, FLOOR1 + 6, 46, 68, FLOOR1 + 17, 47, mats.ironMid, 'metal');

  // 1F East Guardroom: toll desk, ledger & guard bench
  g.box(212, FLOOR1 + 1, 77, 223, FLOOR1 + 13, 92, mats.timberDark, 'timber');
  g.box(211, FLOOR1 + 13, 76, 224, FLOOR1 + 14, 93, mats.timberPlank, 'timber');
  g.box(215, FLOOR1 + 15, 82, 220, FLOOR1 + 15, 87, mats.parchment, 'ashlar');
  g.box(216, FLOOR1 + 1, 46, 224, FLOOR1 + 6, 59, mats.timberMid, 'timber');

  // 2F Central Portcullis Winch Drum & Chain Housing (at Z=70..78 so Z=46..69 is wide open)
  g.box(108, FLOOR2 + 1, 70, 111, 72, 78, mats.timberDark, 'timber');
  g.box(140, FLOOR2 + 1, 70, 143, 72, 78, mats.timberDark, 'timber');
  g.box(109, 65, 72, 142, 70, 77, mats.timberMid, 'timber');
  g.box(118, 64, 70, 133, 72, 78, mats.ironDark, 'metal');
  g.box(124, FLOOR2 + 1, 78, 127, 68, 96, mats.ironMid, 'metal');

  // Exterior & Rampart Braziers
  buildBrazier(g, 87, FLOOR1, 113, true, mats);
  buildBrazier(g, 164, FLOOR1, 113, true, mats);
  buildBrazier(g, 95, FLOOR3, 92, false, mats);
  buildBrazier(g, 156, FLOOR3, 92, false, mats);

  // Banner mounting iron crossbars (solidly attached to masonry)
  for (const bx of [91, 160]) {
    g.box(bx - 6, 87, 102, bx + 6, 88, 106, mats.ironDark, 'metal');
    g.box(bx - 6, 87, 37, bx + 6, 88, 41, mats.ironDark, 'metal');
  }
  for (const tx of [WT_X, ET_X]) {
    g.box(tx - 6, 65, 106, tx + 6, 67, 111, mats.ironDark, 'metal');
  }

  // Hanging Checkpoint Sign Bracket on +Z West Pier
  g.box(90, 42, 102, 92, 45, 110, mats.ironDark, 'metal');
  g.box(90, 38, 102, 92, 41, 105, mats.ironMid, 'metal');

  // Exterior East Guardhouse Water Trough & Bronze Spout Pedestal
  g.box(TROUGH.x0 - 3, FLOOR1, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.stoneDark, 'ashlar');
  g.box(TROUGH.x0 - 3, TROUGH.rimVox, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, mats.stoneTrim, 'ashlar');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.plinthDark, 'ashlar');
  // Spout pedestal solidly connected to East Tower base
  g.box(198, FLOOR1, 105, 206, 28, 113, mats.stoneMain, 'ashlar');
  g.box(200, 23, 108, 205, 27, 114, mats.brassDark, 'metal');
  g.box(201, 24, 114, 204, 26, 115, mats.brassGold, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGateLeafSubGrid() {
  const sg = new VoxelCraftGrid(28, 33, 5, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(1, 0, 1, 26, 32, 3, timberDark, 'timber');
  for (const y of [3, 14, 27]) {
    sg.box(1, y, 0, 26, y + 1, 4, ironDark, 'metal');
  }
  sg.box(1, 0, 0, 3, 32, 4, ironMid, 'metal');
  sg.box(24, 0, 0, 26, 32, 4, ironMid, 'metal');
  for (const x of [6, 13, 20]) {
    sg.box(x, 14, 4, x + 1, 15, 4, brassGold, 'metal');
  }
  return sg;
}

function buildWinchGearSubGrid() {
  const sg = new VoxelCraftGrid(5, 18, 18, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brassGold = paint('metal', PAL.brassGold);
  const brassDark = paint('metal', PAL.brassDark);
  const c = 8.5;

  for (let y = 0; y < 18; y += 1) {
    for (let z = 0; z < 18; z += 1) {
      const dy = y - c;
      const dz = z - c;
      const r = Math.sqrt(dy * dy + dz * dz);
      if (r <= 2.7) {
        sg.box(0, y, z, 4, y, z, ironDark, 'metal');
      } else if (r >= 4.9 && r <= 7.0) {
        sg.box(1, y, z, 3, y, z, brassGold, 'metal');
      } else if (r > 7.0 && r <= 8.7 && (Math.abs(dy) < 1.6 || Math.abs(dz) < 1.6 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 1.6)) {
        sg.box(1, y, z, 3, y, z, brassDark, 'metal');
      } else if (r < 4.9 && (Math.abs(dy) < 1.2 || Math.abs(dz) < 1.2)) {
        sg.box(1, y, z, 3, y, z, ironMid, 'metal');
      }
    }
  }
  return sg;
}

function buildWatchSignSubGrid() {
  const sg = new VoxelCraftGrid(15, 14, 5, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const bannerRed = paint('ashlar', PAL.bannerRed);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(3, 11, 1, 4, 13, 3, ironDark, 'metal');
  sg.box(10, 11, 1, 11, 13, 3, ironDark, 'metal');
  sg.box(1, 0, 1, 13, 10, 3, ironDark, 'metal');
  sg.box(3, 1, 1, 11, 9, 3, bannerRed, 'ashlar');
  sg.box(6, 3, 1, 8, 8, 3, brassGold, 'metal');
  sg.box(4, 5, 1, 10, 6, 3, brassGold, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.45, groundOffsetY: 0, lodLevel }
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
    id: "barbican_guard_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 718,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "barbican_guard_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.8125,
          y: 1.125,
          z: 3.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: "barbican_guard_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.8125,
          y: 1.275,
          z: 2.8688,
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
    id: "barbican_guard_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.8125,
      y: 1.375,
      z: 3.1563,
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
  const paneRecords = [];
  const g = buildBarbicanGrid(paneRecords);

  const gateGrid = buildGateLeafSubGrid();
  const westGearGrid = buildWinchGearSubGrid();
  const eastGearGrid = buildWinchGearSubGrid();
  const signGrid = buildWatchSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(westGearGrid, WEST_GEAR_NODE);
  ctx?.inspectGrid?.(eastGearGrid, EAST_GEAR_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(72), toLocalZ(106.5)]),
      size: Object.freeze([0.80, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(160), toLocalY(72), toLocalZ(106.5)]),
      size: Object.freeze([0.80, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WT_X), toLocalY(51), toLocalZ(111.5)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ET_X), toLocalY(51), toLocalZ(111.5)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(72), toLocalZ(36.8)]),
      size: Object.freeze([0.80, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(160), toLocalY(72), toLocalZ(36.8)]),
      size: Object.freeze([0.80, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 3.1,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  // Attach 4 separable movable child submeshes (pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX + 13), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_GEAR_NODE,
    westGearGrid,
    [toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY), toLocalZ(WEST_GEAR_GZ)],
    [toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 9), toLocalZ(WEST_GEAR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    EAST_GEAR_NODE,
    eastGearGrid,
    [toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY), toLocalZ(EAST_GEAR_GZ)],
    [toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY + 9), toLocalZ(EAST_GEAR_GZ)],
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
const _ROOMKIT_FLOORS = Object.freeze([0.375,3.25,6.125]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.375,0],"yaw":0,"sizeM":[14.375,13.5,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":5.75,"hz":3.2,"floorY":0,"ceiling":11.475}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
