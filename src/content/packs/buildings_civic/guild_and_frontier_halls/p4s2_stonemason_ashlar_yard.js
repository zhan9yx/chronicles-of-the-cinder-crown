/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stonemason_ashlar_yard.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c6_guild_stonemason_ashlar_yard` (石匠料场 / Stonemason Ashlar Yard).
 *
 * Upgraded Copperanvil Commonwealth stonemason workshop & ashlar quarry yard (`VS = 0.0625m`, S = 1.28):
 * - Preserves double-height dressed-ashlar stonecutting hall, triple-arch South facade (+Z),
 *   central haulage portal, rear quarry cart door (-Z), rusticated quoins, 14 mullioned windows,
 *   watertight hipped dark-slate roof with glowing ventilation cupola, SE A-frame gantry crane,
 *   SW dry-carved stone-wash trough (`waterLayout` v2), chiseling bench, and 3 separable kinetic submeshes.
 * - Adds 6.25cm `ArchitecturalRelief` sculpting (`wallFrame`, `steppedPier`, `archRing`) across
 *   the triple-arch South facade, rear cart arch, stepped corner pilasters, and exposed eave rafters.
 * - Enhances `paint()` with limestone-dust & damp-granite elevation/temperature weathering.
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

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_stonemason_ashlar_yard';

const VS = 0.0625;
const S = 1.28;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(156); // 200 (12.5m)
const GRID_H = sc(124); // 159 (9.9375m)
const GRID_D = sc(148); // 189 (11.8125m)

// Grounded occupied footprint envelope
const ENV_X0 = sc(4);   // 5
const ENV_X1 = sc(151); // 193
const ENV_Z0 = sc(4);   // 5
const ENV_Z1 = sc(143); // 183

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const GRADE = 0;
const FLOOR1 = sc(5);       // 6 (0.375m)
const EAVES = sc(66);       // 84 (5.25m)
const ROOF_TOP = sc(94);    // 120 (7.5m)
const CUPOLA_TOP = sc(112); // 143 (8.9375m)

// Main Double-Height Stonecutting Hall Footprint
const HALL_X0 = sc(16); // 20
const HALL_X1 = sc(139); // 178
const HALL_Z0 = sc(16); // 20
const HALL_Z1 = sc(86); // 110
const MID_X = sc(78);   // 100

// SW Dry-Carved Granite Stone-Wash & Chisel Cooling Trough
const TROUGH = Object.freeze({
  x0: sc(22),
  x1: sc(44),
  z0: sc(104),
  z1: sc(116),
  bottomVox: sc(8),
  rimVox: sc(14),
});

// Kinetic submesh anchor coordinates (voxel space)
const HOIST_NODE = 'gantry_hoist_block';
const HOIST_GX = sc(117);
const HOIST_GY = sc(28);
const HOIST_GZ = sc(114);

const GATE_NODE = 'yard_carriage_gate_leaf';
const GATE_GX = sc(91);
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = HALL_Z1 + 2;

const SIGN_NODE = 'mason_guild_sign';
const SIGN_GX = sc(18);
const SIGN_GY = sc(34);
const SIGN_GZ = HALL_Z1 + sc(4);

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  foundationDark: 0x3f4247,
  foundationMid: 0x52555c,
  mossPlinth: 0x505c4b,
  quoinStone: 0x8d929c,
  wallPrimary: 0xb8bcc4,
  wallSecondary: 0x999ea8,
  floorTileA: 0x8f939c,
  floorTileB: 0x71757d,
  stoneDust: 0xd4d8e0,
  timberOak: 0x6b4b32,
  timberDark: 0x4b3321,
  timberAccent: 0x8a613d,
  ironDark: 0x2c2f36,
  brassTrim: 0xc29848,
  copperPipe: 0x9c5a38,
  roofMain: 0x484d57,
  roofAlt: 0x59606b,
  roofRidge: 0x8f6b47,
  shutterSlate: 0x49525e,
  bannerOchre: 0x7d5333,
  bannerChalk: 0xd9dce0,
  windowGlass: 0x8ebccf,
  lanternGlow: 0xffba47,
  brazierEmber: 0xff7426,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '石匠料场',
  nameEn: 'Stonemason Ashlar Yard',
  shortName: 'stonemason_ashlar_yard',
  category: 'building',
  polityId: 'commonwealth_copperanvil',
  premisesCategory: 'stonemason_yard',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAVES,
  plan: Object.freeze([HALL_X0, HALL_X1, HALL_Z0, HALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: HALL_X0,
  b: HALL_X1,
  c: HALL_Z0,
  d: HALL_Z1,
  mid: MID_X,
  grade: GRADE,
  plate: EAVES,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  door: Object.freeze({
    id: 'south_haulage_arch',
    axis: 'z',
    x: toLocalX(MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    widthMeters: 2.56,
    heightMeters: 2.88,
    depthM: 0.48,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_haulage_arch',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 2.56,
      boundsVoxels: Object.freeze({ x0: sc(62), x1: sc(93), y0: FLOOR1 + 1, y1: FLOOR1 + sc(36), z0: HALL_Z1 - 4, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_quarry_cart_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.60,
      boundsVoxels: Object.freeze({ x0: sc(68), x1: sc(87), y0: FLOOR1 + 1, y1: FLOOR1 + sc(30), z0: HALL_Z0, z1: HALL_Z0 + 4 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ashlar_stonecutting_hall',
      name: '青石切磨与拱心石工坊大厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 5),
        maxX: toLocalX(HALL_X1 - 5),
        minZ: toLocalZ(HALL_Z0 + 5),
        maxZ: toLocalZ(HALL_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 0.75,
    pivot: Object.freeze([toLocalX(HOIST_GX), toLocalY(HOIST_GY + sc(25)), toLocalZ(HOIST_GZ)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.15,
    speed: 0.9,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + sc(11)), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'stonemason_yard',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_haulage_arch',
      label: '石匠料场南向运石拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(12)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - sc(12)) }) }),
    }),
    Object.freeze({
      id: 'sock_ashlar_carving_bench',
      label: '青石隅石凿磨长凳',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1), z: toLocalZ(sc(134)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1 + sc(9)), z: toLocalZ(sc(126)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1), z: toLocalZ(sc(136)) }) }),
    }),
    Object.freeze({
      id: 'sock_drafting_table',
      label: '筑城墨线放样图纸台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR1), z: toLocalZ(sc(46)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR1 + sc(10)), z: toLocalZ(sc(34)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR1), z: toLocalZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'sock_mason_wash_trough',
      label: '花岗岩洗石润凿水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(50)), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: toLocalY(TROUGH.rimVox), z: toLocalZ(sc(110)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
    }),
    Object.freeze({
      id: 'sock_quarry_ledger_board',
      label: '采石场规格验收牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(54)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(54)), y: toLocalY(FLOOR1 + sc(15)), z: toLocalZ(HALL_Z1 + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(54)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(12)) }) }),
    }),
    Object.freeze({
      id: 'sock_yard_gate_control',
      label: '料场运石木门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + sc(4)), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + sc(8)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + sc(6)), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + sc(10)) }) }),
    }),
    Object.freeze({
      id: 'sock_gantry_hoist_control',
      label: '三角吊石木架绞盘摇柄',
      part: HOIST_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(100)), y: toLocalY(FLOOR1), z: toLocalZ(sc(116)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(102)), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(sc(114)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(98)), y: toLocalY(FLOOR1), z: toLocalZ(sc(118)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_haulage_arch',
      kind: 'door',
      socket: 'sock_south_haulage_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(18)), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_ashlar_carving_bench',
      kind: 'station',
      domain: 'masonry',
      socket: 'sock_ashlar_carving_bench',
      at: Object.freeze([toLocalX(sc(36)), toLocalY(FLOOR1 + sc(9)), toLocalZ(sc(126))]),
    }),
    Object.freeze({
      id: 'station_drafting_table',
      kind: 'station',
      domain: 'architecture',
      socket: 'sock_drafting_table',
      at: Object.freeze([toLocalX(sc(34)), toLocalY(FLOOR1 + sc(10)), toLocalZ(sc(34))]),
    }),
    Object.freeze({
      id: 'water_mason_wash_trough',
      kind: 'water',
      socket: 'sock_mason_wash_trough',
      at: Object.freeze([toLocalX(sc(33)), toLocalY(TROUGH.rimVox - 1), toLocalZ(sc(110))]),
    }),
    Object.freeze({
      id: 'text_quarry_ledger_board',
      kind: 'text',
      socket: 'sock_quarry_ledger_board',
      at: Object.freeze([toLocalX(sc(54)), toLocalY(FLOOR1 + sc(15)), toLocalZ(HALL_Z1 + sc(2))]),
    }),
    Object.freeze({
      id: 'control_yard_gate_leaf',
      kind: 'control',
      socket: 'sock_yard_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + sc(12)), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_gantry_hoist',
      kind: 'control',
      socket: 'sock_gantry_hoist_control',
      node: HOIST_NODE,
      at: Object.freeze([toLocalX(HOIST_GX), toLocalY(HOIST_GY + sc(6)), toLocalZ(HOIST_GZ)]),
    }),
  ]),
});



function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR1 + 8) return tintHex(shadeColorHex(c, 0.89), -3, 2, 3);
    if (y <= FLOOR1 + 20) return tintHex(shadeColorHex(c, 0.95), -1, 1, 2);
    if (y >= EAVES - 8 && y <= EAVES) return tintHex(shadeColorHex(c, 0.91), 2, 0, -2);
    if (y >= ROOF_TOP - 8) return tintHex(shadeColorHex(c, 1.03), 3, 2, -2);
    return c;
  };
}

// =============================================================================
// WINDOW CARVING HELPERS (RECESSED MULLIONED STONEWORK + GLASS PANES)
// =============================================================================

function carveMasonWindowZ(g, cx, y0, y1, wallZ, zSign, quoinMat, oakMat, shutterMat, paneRecords) {
  const halfW = sc(5);
  g.clearBox(cx - halfW, y0, wallZ - 4, cx + halfW, y1, wallZ + 4);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 2, y0 - 2, faceZ - 1, cx + halfW + 2, y0 - 1, faceZ + zSign * 2, quoinMat, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, faceZ - 1, cx + halfW + 2, y1 + 2, faceZ + zSign * 2, quoinMat, 'ashlar');
  g.box(cx - 2, y1 + 1, faceZ - 1, cx + 2, y1 + 4, faceZ + zSign * 2, quoinMat, 'ashlar');
  g.box(cx, y0, wallZ, cx, y1, wallZ, oakMat, 'timber');
  g.box(cx - halfW, Math.floor((y0 + y1) * 0.5), wallZ, cx + halfW, Math.floor((y0 + y1) * 0.5), wallZ, oakMat, 'timber');
  g.box(cx - halfW - 4, y0, faceZ, cx - halfW - 1, y1, faceZ + zSign * 2, shutterMat, 'timber');
  g.box(cx + halfW + 1, y0, faceZ, cx + halfW + 4, y1, faceZ + zSign * 2, shutterMat, 'timber');

  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveMasonWindowX(g, wallX, y0, y1, cz, xSign, quoinMat, oakMat, shutterMat, paneRecords) {
  const halfW = sc(5);
  g.clearBox(wallX - 4, y0, cz - halfW, wallX + 4, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 2, faceX + xSign * 2, y0 - 1, cz + halfW + 2, quoinMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 2, faceX + xSign * 2, y1 + 2, cz + halfW + 2, quoinMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - 2, faceX + xSign * 2, y1 + 4, cz + 2, quoinMat, 'ashlar');
  g.box(wallX, y0, cz, wallX, y1, cz, oakMat, 'timber');
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX, Math.floor((y0 + y1) * 0.5), cz + halfW, oakMat, 'timber');
  g.box(faceX, y0, cz - halfW - 4, faceX + xSign * 2, y1, cz - halfW - 1, shutterMat, 'timber');
  g.box(faceX, y0, cz + halfW + 1, faceX + xSign * 2, y1, cz + halfW + 4, shutterMat, 'timber');

  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC BUILDING VOXEL BUILDER
// =============================================================================

function buildStonemasonYardGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const foundationDark = weathered(paint('ashlar', PAL.foundationDark));
  const foundationMid = weathered(paint('ashlar', PAL.foundationMid));
  const mossPlinth = weathered(paint('ashlar', PAL.mossPlinth));
  const quoinStone = weathered(paint('ashlar', PAL.quoinStone));
  const wallPrimary = weathered(paint('ashlar', PAL.wallPrimary));
  const wallSecondary = weathered(paint('ashlar', PAL.wallSecondary));
  const floorTileA = weathered(paint('ashlar', PAL.floorTileA));
  const floorTileB = weathered(paint('ashlar', PAL.floorTileB));
  const stoneDust = weathered(paint('ashlar', PAL.stoneDust));
  const timberOak = weathered(paint('timber', PAL.timberOak));
  const timberDark = weathered(paint('timber', PAL.timberDark));
  const timberAccent = weathered(paint('timber', PAL.timberAccent));
  const ironDark = weathered(paint('metal', PAL.ironDark));
  const brassTrim = weathered(paint('metal', PAL.brassTrim));
  const copperPipe = weathered(paint('metal', PAL.copperPipe));
  const roofMain = weathered(paint('tile', PAL.roofMain));
  const roofAlt = weathered(paint('tile', PAL.roofAlt));
  const roofRidge = weathered(paint('timber', PAL.roofRidge));
  const shutterSlate = weathered(paint('timber', PAL.shutterSlate));

  // 1. GROUNDED GRANITE PLINTH, STONE-DUST APRON & YARD DWARF WALLS (minY = 0)
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, foundationDark, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1, ENV_Z0 + 3, ENV_X1 - 3, FLOOR1, ENV_Z1 - 3, floorTileA, 'ashlar');
  g.box(sc(60), FLOOR1, HALL_Z1, sc(95), FLOOR1, ENV_Z1, floorTileB, 'ashlar');
  g.box(sc(20), FLOOR1, sc(120), sc(50), FLOOR1, sc(134), stoneDust, 'ashlar');
  g.box(sc(102), FLOOR1, sc(102), sc(134), FLOOR1, sc(128), stoneDust, 'ashlar');

  // Low dressed-ashlar yard perimeter dwarf-walls with moss-toned base plinths
  g.box(ENV_X0 + 3, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + 8, FLOOR1 + 4, ENV_Z1 - 3, mossPlinth, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1 + 5, HALL_Z1 + 1, ENV_X0 + 8, FLOOR1 + 12, ENV_Z1 - 3, wallSecondary, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1 + 13, HALL_Z1 + 1, ENV_X0 + 9, FLOOR1 + 14, ENV_Z1 - 3, quoinStone, 'ashlar');

  g.box(ENV_X1 - 8, FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 3, FLOOR1 + 4, ENV_Z1 - 3, mossPlinth, 'ashlar');
  g.box(ENV_X1 - 8, FLOOR1 + 5, HALL_Z1 + 1, ENV_X1 - 3, FLOOR1 + 12, ENV_Z1 - 3, wallSecondary, 'ashlar');
  g.box(ENV_X1 - 9, FLOOR1 + 13, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 14, ENV_Z1 - 3, quoinStone, 'ashlar');

  // Front yard corner stone gate-piers flanking the open haulage yard entrance
  for (const px of [ENV_X0 + 3, sc(54), sc(100), ENV_X1 - 9]) {
    g.box(px, FLOOR1 + 1, ENV_Z1 - 9, px + 6, FLOOR1 + 18, ENV_Z1 - 3, quoinStone, 'ashlar');
    g.box(px - 1, FLOOR1 + 19, ENV_Z1 - 10, px + 7, FLOOR1 + 21, ENV_Z1 - 2, foundationMid, 'ashlar');
  }
  for (const lx of [sc(56), sc(102)]) {
    g.box(lx, FLOOR1 + 22, ENV_Z1 - 7, lx + 2, FLOOR1 + 24, ENV_Z1 - 5, PAL.lanternGlow, 'emissive_glow');
    g.box(lx - 1, FLOOR1 + 25, ENV_Z1 - 8, lx + 3, FLOOR1 + 25, ENV_Z1 - 4, ironDark, 'metal');
  }

  // 2. DOUBLE-HEIGHT DRESSED-ASHLAR STONECUTTING HALL SHELL
  const WALL_T = 4;
  const DADO_TOP = FLOOR1 + sc(14);
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, DADO_TOP, HALL_Z0 + WALL_T, foundationMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - WALL_T, HALL_X1, DADO_TOP, HALL_Z1, foundationMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + WALL_T, DADO_TOP, HALL_Z1, foundationMid, 'ashlar');
  g.box(HALL_X1 - WALL_T, FLOOR1 + 1, HALL_Z0, HALL_X1, DADO_TOP, HALL_Z1, foundationMid, 'ashlar');

  g.box(HALL_X0, DADO_TOP + 1, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + WALL_T, wallPrimary, 'ashlar');
  g.box(HALL_X0, DADO_TOP + 1, HALL_Z1 - WALL_T, HALL_X1, EAVES, HALL_Z1, wallPrimary, 'ashlar');
  g.box(HALL_X0, DADO_TOP + 1, HALL_Z0, HALL_X0 + WALL_T, EAVES, HALL_Z1, wallPrimary, 'ashlar');
  g.box(HALL_X1 - WALL_T, DADO_TOP + 1, HALL_Z0, HALL_X1, EAVES, HALL_Z1, wallPrimary, 'ashlar');

  // Corner rusticated alternating-course quoins & ArchitecturalRelief stepped piers
  const stampS = wallFrame(g, 'front', HALL_Z1);
  const stampN = wallFrame(g, 'rear', HALL_Z0);
  const stampW = wallFrame(g, 'left', HALL_X0);
  const stampE = wallFrame(g, 'right', HALL_X1);

  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 5, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 5],
    [HALL_X1 - 5, HALL_Z1 - 5],
  ]) {
    for (let y = FLOOR1 + 1; y <= EAVES; y += 8) {
      const qMat = ((y >> 3) & 1) ? quoinStone : wallSecondary;
      g.box(qx, y, qz, qx + 6, Math.min(EAVES, y + 6), qz + 6, qMat, 'ashlar');
    }
  }
  for (const px of [sc(58) + 2, sc(94) + 2]) {
    steppedPier(stampS, { center: px, base: FLOOR1, spring: FLOOR1 + sc(37), half: 3, stone: quoinStone, trim: stoneDust });
  }
  for (const px of [HALL_X0 + 2, HALL_X1 - 2]) {
    steppedPier(stampS, { center: px, base: FLOOR1, spring: DADO_TOP + 2, half: 3, stone: foundationMid, trim: quoinStone });
    steppedPier(stampN, { center: px, base: FLOOR1, spring: DADO_TOP + 2, half: 3, stone: foundationMid, trim: quoinStone });
  }
  for (const pz of [HALL_Z0 + 2, HALL_Z1 - 2]) {
    steppedPier(stampW, { center: pz, base: FLOOR1, spring: DADO_TOP + 2, half: 3, stone: foundationMid, trim: quoinStone });
    steppedPier(stampE, { center: pz, base: FLOOR1, spring: DADO_TOP + 2, half: 3, stone: foundationMid, trim: quoinStone });
  }

  // Horizontal stringcourses, oak tie-beam belt & cornice
  for (const [by, mat, kind] of [
    [DADO_TOP, quoinStone, 'ashlar'],
    [FLOOR1 + sc(38), timberOak, 'timber'],
    [EAVES - 4, timberDark, 'timber'],
    [EAVES, quoinStone, 'ashlar'],
  ]) {
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X1 + 2, by + 2, HALL_Z0 + 1, mat, kind);
    g.box(HALL_X0 - 2, by, HALL_Z1 - 1, HALL_X1 + 2, by + 2, HALL_Z1 + 2, mat, kind);
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X0 + 1, by + 2, HALL_Z1 + 2, mat, kind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 2, HALL_X1 + 2, by + 2, HALL_Z1 + 2, mat, kind);
  }
  for (const fx of [sc(36), sc(56), sc(98), sc(118)]) {
    g.box(fx, FLOOR1 + sc(39), HALL_Z1, fx + 2, EAVES - 3, HALL_Z1 + 2, timberOak, 'timber');
    g.box(fx, FLOOR1 + sc(39), HALL_Z0 - 2, fx + 2, EAVES - 3, HALL_Z0, timberOak, 'timber');
  }
  for (const fz of [sc(34), sc(52), sc(70)]) {
    g.box(HALL_X0 - 2, FLOOR1 + sc(39), fz, HALL_X0, EAVES - 3, fz + 2, timberOak, 'timber');
    g.box(HALL_X1, FLOOR1 + sc(39), fz, HALL_X1 + 2, EAVES - 3, fz + 2, timberOak, 'timber');
  }

  // 3. GRAND TRIPLE-ARCH SOUTH FACADE (+Z) & REAR QUARRY CART DOOR (-Z) via ArchitecturalRelief archRing
  archRing(stampS, {
    center: MID_X,
    spring: FLOOR1 + sc(26),
    radius: sc(16),
    thickness: 4,
    depth: 3,
    stone: quoinStone,
    joint: foundationMid,
    key: stoneDust,
  });
  g.clearBox(sc(62), FLOOR1 + 1, HALL_Z1 - 5, sc(93), FLOOR1 + sc(36), HALL_Z1 + 3);
  for (const px of [sc(58), sc(94)]) {
    g.box(px + 1, FLOOR1 + sc(24), HALL_Z1 + 3, px + 3, FLOOR1 + sc(26), HALL_Z1 + 5, PAL.lanternGlow, 'emissive_glow');
    g.box(px, FLOOR1 + sc(27), HALL_Z1 + 3, px + 4, FLOOR1 + sc(28), HALL_Z1 + 6, ironDark, 'metal');
  }

  // Flanking South recessed blind stone-display arches with ashlar samples
  for (const ax of [sc(38), sc(116)]) {
    g.clearBox(ax - sc(8), FLOOR1 + 5, HALL_Z1 - 2, ax + sc(8), FLOOR1 + sc(26), HALL_Z1 + 2);
    archRing(stampS, {
      center: ax,
      spring: FLOOR1 + sc(21),
      radius: sc(8),
      thickness: 3,
      depth: 2,
      stone: quoinStone,
      joint: foundationMid,
      key: stoneDust,
    });
    g.box(ax - sc(9), FLOOR1 + 1, HALL_Z1, ax + sc(9), FLOOR1 + 5, HALL_Z1 + 3, foundationMid, 'ashlar');
    g.box(ax - sc(9), FLOOR1 + 5, HALL_Z1, ax - sc(8), FLOOR1 + sc(27), HALL_Z1 + 2, quoinStone, 'ashlar');
    g.box(ax + sc(8), FLOOR1 + 5, HALL_Z1, ax + sc(9), FLOOR1 + sc(27), HALL_Z1 + 2, quoinStone, 'ashlar');
    g.box(ax - sc(4), FLOOR1 + 6, HALL_Z1 - 2, ax + sc(4), FLOOR1 + sc(12), HALL_Z1 + 2, stoneDust, 'ashlar');
    g.box(ax - sc(5), FLOOR1 + sc(13), HALL_Z1 - 2, ax + sc(5), FLOOR1 + sc(15), HALL_Z1 + 2, wallPrimary, 'ashlar');
  }
  // Iron bracket for hanging mason guild signboard
  g.box(SIGN_GX - 2, sc(46), HALL_Z1, SIGN_GX + 2, sc(47) + 1, SIGN_GZ + 3, ironDark, 'metal');

  // North Rear Quarry Cart Door with stone archRing
  archRing(stampN, {
    center: MID_X,
    spring: FLOOR1 + sc(22),
    radius: sc(10),
    thickness: 3,
    depth: 2,
    stone: quoinStone,
    joint: foundationMid,
    key: stoneDust,
  });
  g.clearBox(sc(68), FLOOR1 + 1, HALL_Z0 - 3, sc(87), FLOOR1 + sc(30), HALL_Z0 + 5);
  g.box(sc(65), FLOOR1 + 1, HALL_Z0 - 2, sc(67), FLOOR1 + sc(31), HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(sc(88), FLOOR1 + 1, HALL_Z0 - 2, sc(90), FLOOR1 + sc(31), HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(sc(65), FLOOR1 + sc(31), HALL_Z0 - 2, sc(90), FLOOR1 + sc(33), HALL_Z0 + 1, timberOak, 'timber');

  // 4. FOUR-FACADE MULLIONED HIGH CLERESTORY & WORKSHOP WINDOWS (14 PANES)
  for (const wx of [sc(42), MID_X, sc(114)]) {
    carveMasonWindowZ(g, wx, FLOOR1 + sc(42), FLOOR1 + sc(54), HALL_Z1 - 1, 1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  for (const wx of [sc(42), sc(114)]) {
    carveMasonWindowZ(g, wx, FLOOR1 + sc(16), FLOOR1 + sc(30), HALL_Z0 + 1, -1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  for (const wx of [sc(42), MID_X, sc(114)]) {
    carveMasonWindowZ(g, wx, FLOOR1 + sc(42), FLOOR1 + sc(54), HALL_Z0 + 1, -1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  for (const wz of [sc(30), sc(51), sc(72)]) {
    carveMasonWindowX(g, HALL_X0 + 1, FLOOR1 + sc(18), FLOOR1 + sc(34), wz, -1, quoinStone, timberOak, shutterSlate, paneRecords);
    carveMasonWindowX(g, HALL_X1 - 1, FLOOR1 + sc(18), FLOOR1 + sc(34), wz, 1, quoinStone, timberOak, shutterSlate, paneRecords);
  }

  // 5. SE HEAVY TIMBER & IRON A-FRAME GANTRY CRANE
  const craneSteps = sc(46);
  for (const cx of [sc(102), sc(132)]) {
    g.box(cx - 4, FLOOR1 + 1, sc(98), cx + 4, FLOOR1 + sc(8), sc(105), quoinStone, 'ashlar');
    g.box(cx - 4, FLOOR1 + 1, sc(123), cx + 4, FLOOR1 + sc(8), sc(130), quoinStone, 'ashlar');
    for (let step = 0; step <= craneSteps; step += 1) {
      const gy = FLOOR1 + sc(8) + step;
      const zNorth = Math.round(sc(101) + (step / craneSteps) * sc(12));
      const zSouth = Math.round(sc(127) - (step / craneSteps) * sc(12));
      g.box(cx - 2, gy, zNorth - 2, cx + 2, gy, zNorth + 2, timberOak, 'timber');
      g.box(cx - 2, gy, zSouth - 2, cx + 2, gy, zSouth + 2, timberOak, 'timber');
    }
    g.box(cx - 2, sc(28), sc(105), cx + 2, sc(30), sc(123), timberDark, 'timber');
    g.box(cx - 3, sc(52), sc(111), cx + 3, sc(56), sc(117), ironDark, 'metal');
  }
  g.box(sc(96), sc(54), sc(112), sc(138), sc(58), sc(116), timberDark, 'timber');
  g.box(sc(96), sc(58), sc(111), sc(138), sc(59) + 1, sc(117), roofMain, 'tile');
  g.box(HOIST_GX - 4, sc(53), sc(111), HOIST_GX + 4, sc(58), sc(117), ironDark, 'metal');
  g.box(sc(98), FLOOR1 + 1, sc(111), sc(104), FLOOR1 + sc(8), sc(117), foundationMid, 'ashlar');
  g.box(sc(98), FLOOR1 + sc(9), sc(111), sc(104), FLOOR1 + sc(17), sc(117), timberAccent, 'timber');
  g.box(sc(99), FLOOR1 + sc(11), sc(112), sc(103), FLOOR1 + sc(15), sc(116), ironDark, 'metal');
  g.box(sc(111), FLOOR1 + 1, sc(120), sc(123), FLOOR1 + sc(8), sc(128), wallPrimary, 'ashlar');
  g.box(sc(122), FLOOR1 + 1, sc(102), sc(132), FLOOR1 + sc(10), sc(110), stoneDust, 'ashlar');

  // 6. SW STONE-WASH TROUGH (waterLayout v2), CARVING BENCH & COAL BRAZIER
  g.box(TROUGH.x0 - 3, FLOOR1 + 1, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 4, FLOOR1 + 5, TROUGH.z0 - 4, TROUGH.x1 + 4, FLOOR1 + 6, TROUGH.z1 + 4, ironDark, 'metal');
  g.box(TROUGH.x0 - 4, TROUGH.rimVox - 3, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimVox - 2, TROUGH.z1 + 4, ironDark, 'metal');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox, TROUGH.z0, TROUGH.x1, TROUGH.rimVox + 3, TROUGH.z1);
  g.box(TROUGH.x0 - 6, FLOOR1 + 1, TROUGH.z0 + 3, TROUGH.x0 - 1, TROUGH.rimVox + sc(12), TROUGH.z0 + sc(10), foundationMid, 'ashlar');
  g.box(TROUGH.x0 - 7, TROUGH.rimVox + sc(12), TROUGH.z0 + 2, TROUGH.x0, TROUGH.rimVox + sc(13) + 1, TROUGH.z0 + sc(11), quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 1, TROUGH.rimVox + sc(8), TROUGH.z0 + sc(5), TROUGH.x0 + 4, TROUGH.rimVox + sc(9) + 1, TROUGH.z0 + sc(7), copperPipe, 'metal');

  // Heavy Stonemason Chiseling Bench with half-carved keystone block
  g.box(sc(24), FLOOR1 + 1, sc(122), sc(28), FLOOR1 + sc(7), sc(130), foundationMid, 'ashlar');
  g.box(sc(42), FLOOR1 + 1, sc(122), sc(46), FLOOR1 + sc(7), sc(130), foundationMid, 'ashlar');
  g.box(sc(23), FLOOR1 + sc(8), sc(121), sc(47), FLOOR1 + sc(10), sc(131), timberOak, 'timber');
  g.box(sc(29), FLOOR1 + sc(11), sc(123), sc(41), FLOOR1 + sc(17), sc(129), stoneDust, 'ashlar');
  g.box(sc(31), FLOOR1 + sc(18), sc(124), sc(39), FLOOR1 + sc(19), sc(128), wallPrimary, 'ashlar');

  // Outdoor Night-Shift Coal Brazier beside wash trough
  g.box(sc(52), FLOOR1 + 1, sc(104), sc(58), FLOOR1 + sc(7), sc(110), foundationDark, 'ashlar');
  g.box(sc(51), FLOOR1 + sc(7), sc(103), sc(59), FLOOR1 + sc(9), sc(111), ironDark, 'metal');
  g.clearBox(sc(53), FLOOR1 + sc(8), sc(105), sc(57), FLOOR1 + sc(9), sc(109));
  g.box(sc(53), FLOOR1 + sc(8), sc(105), sc(57), FLOOR1 + sc(10), sc(109), PAL.brazierEmber, 'emissive_glow');

  // 7. INTERIOR STONECUTTING HALL FURNITURE
  g.box(sc(24), FLOOR1 + 1, sc(26), sc(26), FLOOR1 + sc(9), sc(28), timberDark, 'timber');
  g.box(sc(40), FLOOR1 + 1, sc(26), sc(42), FLOOR1 + sc(9), sc(28), timberDark, 'timber');
  g.box(sc(24), FLOOR1 + 1, sc(36), sc(26), FLOOR1 + sc(9), sc(38), timberDark, 'timber');
  g.box(sc(40), FLOOR1 + 1, sc(36), sc(42), FLOOR1 + sc(9), sc(38), timberDark, 'timber');
  g.box(sc(23), FLOOR1 + sc(10), sc(25), sc(43), FLOOR1 + sc(11), sc(39), timberAccent, 'timber');
  g.box(sc(27), FLOOR1 + sc(12), sc(28), sc(39), FLOOR1 + sc(12) + 1, sc(36), stoneDust, 'ashlar');

  g.box(sc(108), FLOOR1 + 1, sc(28), sc(112), FLOOR1 + sc(8), sc(42), timberOak, 'timber');
  g.box(sc(126), FLOOR1 + 1, sc(28), sc(130), FLOOR1 + sc(8), sc(42), timberOak, 'timber');
  g.box(sc(106), FLOOR1 + sc(9), sc(31), sc(132), FLOOR1 + sc(15), sc(39), wallPrimary, 'ashlar');

  g.box(sc(22), FLOOR1 + 1, sc(56), sc(29), FLOOR1 + sc(7), sc(63), foundationMid, 'ashlar');
  g.box(sc(21), FLOOR1 + sc(7), sc(55), sc(30), FLOOR1 + sc(9), sc(64), ironDark, 'metal');
  g.clearBox(sc(23), FLOOR1 + sc(8), sc(57), sc(28), FLOOR1 + sc(9), sc(62));
  g.box(sc(23), FLOOR1 + sc(8), sc(57), sc(28), FLOOR1 + sc(10), sc(62), PAL.brazierEmber, 'emissive_glow');

  // 8. WATERTIGHT HEAVY HIPPED DARK-SLATE ROOF & VENTILATION CUPOLA
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.4);
    const insetZ = Math.floor(ry * 1.15);
    const rx0 = HALL_X0 - 5 + insetX;
    const rx1 = HALL_X1 + 5 - insetX;
    const rz0 = HALL_Z0 - 5 + insetZ;
    const rz1 = HALL_Z1 + 5 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 5 === 0 ? roofAlt : roofMain;
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, 'tile');
  }
  // Exposed timber eave rafter tails along South & North eaves
  for (let rx = HALL_X0 - 2; rx <= HALL_X1 + 2; rx += 10) {
    g.box(rx, EAVES - 2, HALL_Z0 - 5, rx + 1, EAVES - 1, HALL_Z0, timberDark, 'timber');
    g.box(rx, EAVES - 2, HALL_Z1, rx + 1, EAVES - 1, HALL_Z1 + 5, timberDark, 'timber');
  }
  g.box(sc(52), ROOF_TOP, sc(50), sc(104), ROOF_TOP + 2, sc(52), roofRidge, 'timber');

  // Central Stone-Dust Ventilation Cupola with glowing lantern core
  const cupX0 = MID_X - sc(14);
  const cupX1 = MID_X + sc(14);
  const cupZ0 = sc(44);
  const cupZ1 = sc(58);
  g.box(cupX0, ROOF_TOP, cupZ0, cupX1, ROOF_TOP + sc(9), cupZ1, timberDark, 'timber');
  g.box(cupX0 + 3, ROOF_TOP + sc(3), cupZ0 + 1, cupX1 - 3, ROOF_TOP + sc(7), cupZ1 - 1, PAL.lanternGlow, 'emissive_glow');
  for (let vx = cupX0 + 3; vx <= cupX1 - 3; vx += 5) {
    g.box(vx, ROOF_TOP + 1, cupZ0, vx + 1, ROOF_TOP + sc(9), cupZ0, ironDark, 'metal');
    g.box(vx, ROOF_TOP + 1, cupZ1, vx + 1, ROOF_TOP + sc(9), cupZ1, ironDark, 'metal');
  }
  for (let cy = 0; cy <= CUPOLA_TOP - (ROOF_TOP + sc(10)); cy += 1) {
    const gy = ROOF_TOP + sc(10) + cy;
    const cz0 = cupZ0 - 3 + cy;
    const cz1 = cupZ1 + 3 - cy;
    if (cz0 > cz1) break;
    g.box(cupX0 - 3, gy, cz0, cupX1 + 3, gy, cz1, cy % 2 === 0 ? roofMain : roofAlt, 'tile');
  }
  g.box(cupX0 - 3, CUPOLA_TOP, sc(50), cupX1 + 3, CUPOLA_TOP + 2, sc(52), brassTrim, 'metal');
  g.box(MID_X - 1, CUPOLA_TOP + 2, sc(50), MID_X + 1, CUPOLA_TOP + 6, sc(52), brassTrim, 'metal');

  // Wrought-iron banner crossbars for 4 guild banners
  for (const bx of [sc(54), sc(102)]) {
    g.box(bx - 4, EAVES - sc(8), HALL_Z1 + 1, bx + 4, EAVES - sc(8) + 1, HALL_Z1 + 5, ironDark, 'metal');
  }
  g.box(HALL_X0 - 5, EAVES - sc(8), sc(48), HALL_X0 - 1, EAVES - sc(8) + 1, sc(54), ironDark, 'metal');
  g.box(HALL_X1 + 1, EAVES - sc(8), sc(48), HALL_X1 + 5, EAVES - sc(8) + 1, sc(54), ironDark, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGantryHoistSubGrid() {
  const hg = new VoxelCraftGrid(sc(12), sc(26), sc(10), { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const brassTrim = paint('metal', PAL.brassTrim);
  const timberOak = paint('timber', PAL.timberOak);
  const stoneDust = paint('ashlar', PAL.stoneDust);
  const wallPrimary = paint('ashlar', PAL.wallPrimary);

  hg.box(sc(5), sc(13), sc(4), sc(6), sc(26) - 1, sc(5), ironDark, 'metal');
  hg.box(sc(4), sc(18), sc(3), sc(7), sc(21), sc(6), brassTrim, 'metal');
  hg.box(sc(1), sc(11), sc(4), sc(10), sc(13), sc(5), timberOak, 'timber');
  hg.box(sc(1), 0, sc(4), sc(2), sc(11), sc(5), ironDark, 'metal');
  hg.box(sc(9), 0, sc(4), sc(10), sc(11), sc(5), ironDark, 'metal');
  hg.box(sc(1), sc(1), sc(1), sc(10), sc(9), sc(8), wallPrimary, 'ashlar');
  hg.box(sc(2), sc(2), sc(2), sc(9), sc(8), sc(7), stoneDust, 'ashlar');
  return hg;
}

function buildGateLeafSubGrid() {
  const gg = new VoxelCraftGrid(sc(12), sc(28), sc(3), { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberAccent = paint('timber', PAL.timberAccent);
  const ironDark = paint('metal', PAL.ironDark);
  const maxX = sc(12) - 1;
  const maxY = sc(28) - 1;
  const maxZ = sc(3) - 1;

  gg.box(0, 0, 0, maxX, maxY, maxZ, timberDark, 'timber');
  gg.box(2, 2, 0, maxX - 2, maxY - 2, maxZ, timberAccent, 'timber');
  gg.box(0, 0, 0, 2, maxY, maxZ, ironDark, 'metal');
  gg.box(maxX - 2, 0, 0, maxX, maxY, maxZ, ironDark, 'metal');
  gg.box(0, sc(5), 0, maxX, sc(6), maxZ, ironDark, 'metal');
  gg.box(0, sc(15), 0, maxX, sc(16), maxZ, ironDark, 'metal');
  gg.box(0, sc(24), 0, maxX, maxY, maxZ, ironDark, 'metal');
  return gg;
}

function buildMasonSignSubGrid() {
  const sg = new VoxelCraftGrid(sc(10), sc(12), sc(2), { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const stoneDust = paint('ashlar', PAL.stoneDust);
  const brassTrim = paint('metal', PAL.brassTrim);
  const maxX = sc(10) - 1;
  const maxY = sc(12) - 1;
  const maxZ = sc(2) - 1;

  sg.box(sc(2), sc(9), 0, sc(2) + 1, maxY, maxZ, ironDark, 'metal');
  sg.box(sc(7), sc(9), 0, sc(7) + 1, maxY, maxZ, ironDark, 'metal');
  sg.box(0, 0, 0, maxX, sc(8), maxZ, ironDark, 'metal');
  sg.box(2, 2, 0, maxX - 2, sc(7), maxZ, stoneDust, 'ashlar');
  sg.box(sc(2), sc(2), 0, sc(3), sc(6), maxZ, brassTrim, 'metal');
  sg.box(sc(2), sc(2), 0, sc(7), sc(3), maxZ, brassTrim, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, { lodLevel });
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
    id: "mason_wash_trough_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 906,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mason_wash_trough_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.5625,
          y: 1.125,
          z: 2.9063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "mason_wash_trough_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.5625,
          y: 1.275,
          z: 2.5563,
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
    id: "mason_wash_trough_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.5625,
      y: 1.375,
      z: 2.9063,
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
  const g = buildStonemasonYardGrid(paneRecords);

  const hoistGrid = buildGantryHoistSubGrid();
  const gateGrid = buildGateLeafSubGrid();
  const signGrid = buildMasonSignSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(hoistGrid, HOIST_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(54)), toLocalY(EAVES - sc(17)), toLocalZ(HALL_Z1 + sc(3.5))]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(102)), toLocalY(EAVES - sc(17)), toLocalZ(HALL_Z1 + sc(3.5))]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - sc(3.5)), toLocalY(EAVES - sc(17)), toLocalZ(sc(51))]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerChalk,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + sc(3.5)), toLocalY(EAVES - sc(17)), toLocalZ(sc(51))]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerChalk,
      amplitude: 0.08,
      phase: 2.3,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.18,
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
    HOIST_NODE,
    hoistGrid,
    [toLocalX(HOIST_GX), toLocalY(HOIST_GY), toLocalZ(HOIST_GZ)],
    [toLocalX(HOIST_GX), toLocalY(HOIST_GY + sc(25)), toLocalZ(HOIST_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + sc(11)), toLocalZ(SIGN_GZ)],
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,9.375,11.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":4.5,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
