/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stonemason_ashlar_yard.js
 * Phase 4 (P4S2) Building Upgrade: `c6_guild_stonemason_ashlar_yard` (石匠料场 / Stonemason Ashlar Yard).
 *
 * Authentic Copperanvil Commonwealth stonemason workshop & ashlar quarry yard (`VS = 0.08m`,
 * grounded at `minY = 0`):
 * - Heavy dressed-ashlar single-story double-height stonecutting hall with triple-arch South
 *   facade (+Z), central haulage portal (2.56m x 2.88m, zero glass), rear quarry cart door (-Z),
 *   rusticated corner quoins, warm oak timber-frame collar beams, and 14 recessed mullioned windows.
 * - Watertight hipped dark-slate roof with bronze-oak ridge crest and louvered dust-ventilation
 *   cupola glowing warmly at night (`emissive_glow`).
 * - SE heavy timber & wrought-iron A-frame gantry crane (`mason_gantry_crane`) with separable
 *   kinetic suspended ashlar block (`gantry_hoist_block`).
 * - SW dry-carved granite & iron-strapped stone-wash cooling trough with Turn 14 3D `waterLayout` v2
 *   (`mason_wash_trough_basin` + `cistern_spout_stream`), chiseling bench, carved column samples,
 *   and glowing coal shift brazier (`emissive_glow`).
 * - 3 real separable kinetic submeshes (zero double offset), 4 guild banners (`clothParts`),
 *   14 recessed `glassPanes`, and top-level static `atomicSpec` v1 + `furnishingMeta` + `waterLayout`.
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_stonemason_ashlar_yard';

const VS = 0.08;
const GRID_W = 156;
const GRID_H = 124;
const GRID_D = 148;

// Grounded occupied footprint envelope: X = 4..151 (11.84m), Z = 4..143 (11.20m)
const ENV_X0 = 4;
const ENV_X1 = 151;
const ENV_Z0 = 4;
const ENV_Z1 = 143;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 78.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 74.0

const GRADE = 0;
const FLOOR1 = 5;        // 0.40m interior stonecutting floor & paved yard level
const EAVES = 66;        // 5.28m double-height hall eaves
const ROOF_TOP = 94;     // 7.52m hipped roof ridge
const CUPOLA_TOP = 112;  // 8.96m ventilation cupola crest

// Main Double-Height Stonecutting Hall Footprint
const HALL_X0 = 16;
const HALL_X1 = 139;
const HALL_Z0 = 16;
const HALL_Z1 = 86;
const MID_X = 78;

// SW Dry-Carved Granite Stone-Wash & Chisel Cooling Trough
const TROUGH = Object.freeze({
  x0: 22,
  x1: 44,
  z0: 104,
  z1: 116,
  bottomVox: 8,
  rimVox: 14,
});

// Kinetic submesh anchor coordinates (voxel space)
const HOIST_NODE = 'gantry_hoist_block';
const HOIST_GX = 117;
const HOIST_GY = 28; // top of 26v hoist chain meets crane girder at y = 54
const HOIST_GZ = 114;

const GATE_NODE = 'yard_carriage_gate_leaf';
const GATE_GX = 91;
const GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const GATE_GZ = HALL_Z1 + 1; // 87

const SIGN_NODE = 'mason_guild_sign';
const SIGN_GX = 18;
const SIGN_GY = 34; // top of 12v sign meets iron bracket at y = 46
const SIGN_GZ = HALL_Z1 + 4; // 90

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
      boundsVoxels: Object.freeze({ x0: 62, x1: 93, y0: FLOOR1 + 1, y1: FLOOR1 + 36, z0: HALL_Z1 - 3, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_quarry_cart_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.60,
      boundsVoxels: Object.freeze({ x0: 68, x1: 87, y0: FLOOR1 + 1, y1: FLOOR1 + 30, z0: HALL_Z0, z1: HALL_Z0 + 3 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ashlar_stonecutting_hall',
      name: '青石切磨与拱心石工坊大厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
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
    pivot: Object.freeze([toLocalX(HOIST_GX), toLocalY(HOIST_GY + 25), toLocalZ(HOIST_GZ)]),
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
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'stonemason_yard',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_haulage_arch',
      label: '石匠料场南向运石拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 12) }) }),
    }),
    Object.freeze({
      id: 'sock_ashlar_carving_bench',
      label: '青石隅石凿磨长凳',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(134) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 9), z: toLocalZ(126) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(136) }) }),
    }),
    Object.freeze({
      id: 'sock_drafting_table',
      label: '筑城墨线放样图纸台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR1 + 10), z: toLocalZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'sock_mason_wash_trough',
      label: '花岗岩洗石润凿水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(50), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(TROUGH.rimVox), z: toLocalZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
    }),
    Object.freeze({
      id: 'sock_quarry_ledger_board',
      label: '采石场规格验收牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1 + 15), z: toLocalZ(HALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
    }),
    Object.freeze({
      id: 'sock_yard_gate_control',
      label: '料场运石木门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_gantry_hoist_control',
      label: '三角吊石木架绞盘摇柄',
      part: HOIST_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(FLOOR1 + 12), z: toLocalZ(114) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(98), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 18), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_ashlar_carving_bench',
      kind: 'station',
      domain: 'masonry',
      socket: 'sock_ashlar_carving_bench',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 9), toLocalZ(126)]),
    }),
    Object.freeze({
      id: 'station_drafting_table',
      kind: 'station',
      domain: 'architecture',
      socket: 'sock_drafting_table',
      at: Object.freeze([toLocalX(34), toLocalY(FLOOR1 + 10), toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'water_mason_wash_trough',
      kind: 'water',
      socket: 'sock_mason_wash_trough',
      at: Object.freeze([toLocalX(33), toLocalY(TROUGH.rimVox - 1), toLocalZ(110)]),
    }),
    Object.freeze({
      id: 'text_quarry_ledger_board',
      kind: 'text',
      socket: 'sock_quarry_ledger_board',
      at: Object.freeze([toLocalX(54), toLocalY(FLOOR1 + 15), toLocalZ(HALL_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_yard_gate_leaf',
      kind: 'control',
      socket: 'sock_yard_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_gantry_hoist',
      kind: 'control',
      socket: 'sock_gantry_hoist_control',
      node: HOIST_NODE,
      at: Object.freeze([toLocalX(HOIST_GX), toLocalY(HOIST_GY + 6), toLocalZ(HOIST_GZ)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (stone-wash cooling trough + gravity cistern spout)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'mason_wash_trough_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z1 + 1)]),
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z1 + 1)]),
      ]),
      bottomY: toLocalY(TROUGH.bottomVox),
      levelY: toLocalY(TROUGH.rimVox - 1),
      rimY: toLocalY(TROUGH.rimVox),
      waveM: 0.008,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'cistern_spout_stream',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(TROUGH.x0 + 2),
        toLocalY(TROUGH.rimVox + 8),
        toLocalZ(TROUGH.z0 + 6),
      ]),
      receiver: 'mason_wash_trough_basin',
      landingXZ: Object.freeze([
        toLocalX(TROUGH.x0 + 5),
        toLocalZ(TROUGH.z0 + 6),
      ]),
      widthM: 0.16,
    }),
  ]),
});

// =============================================================================
// WINDOW CARVING HELPERS (RECESSED MULLIONED STONEWORK + GLASS PANES)
// =============================================================================

function carveMasonWindowZ(g, cx, y0, y1, wallZ, zSign, quoinMat, oakMat, shutterMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  // Granite sill & dressed keystone lintel
  g.box(cx - halfW - 1, y0 - 2, faceZ - 1, cx + halfW + 1, y0 - 1, faceZ + zSign, quoinMat, 'ashlar');
  g.box(cx - halfW - 1, y1 + 1, faceZ - 1, cx + halfW + 1, y1 + 2, faceZ + zSign, quoinMat, 'ashlar');
  g.box(cx - 1, y1 + 1, faceZ - 1, cx + 1, y1 + 3, faceZ + zSign, quoinMat, 'ashlar');
  // Recessed oak mullion cross
  g.box(cx, y0, wallZ, cx, y1, wallZ, oakMat, 'timber');
  g.box(cx - halfW, Math.floor((y0 + y1) * 0.5), wallZ, cx + halfW, Math.floor((y0 + y1) * 0.5), wallZ, oakMat, 'timber');
  // Flanked slate-blue workshop shutters
  g.box(cx - halfW - 3, y0, faceZ, cx - halfW - 1, y1, faceZ + zSign, shutterMat, 'timber');
  g.box(cx + halfW + 1, y0, faceZ, cx + halfW + 3, y1, faceZ + zSign, shutterMat, 'timber');

  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveMasonWindowX(g, wallX, y0, y1, cz, xSign, quoinMat, oakMat, shutterMat, paneRecords) {
  const halfW = 5;
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 1, faceX + xSign, y0 - 1, cz + halfW + 1, quoinMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 1, faceX + xSign, y1 + 2, cz + halfW + 1, quoinMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - 1, faceX + xSign, y1 + 3, cz + 1, quoinMat, 'ashlar');
  g.box(wallX, y0, cz, wallX, y1, cz, oakMat, 'timber');
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX, Math.floor((y0 + y1) * 0.5), cz + halfW, oakMat, 'timber');
  g.box(faceX, y0, cz - halfW - 3, faceX + xSign, y1, cz - halfW - 1, shutterMat, 'timber');
  g.box(faceX, y0, cz + halfW + 1, faceX + xSign, y1, cz + halfW + 3, shutterMat, 'timber');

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

  const foundationDark = paint('ashlar', PAL.foundationDark);
  const foundationMid = paint('ashlar', PAL.foundationMid);
  const mossPlinth = paint('ashlar', PAL.mossPlinth);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const wallPrimary = paint('ashlar', PAL.wallPrimary);
  const wallSecondary = paint('ashlar', PAL.wallSecondary);
  const floorTileA = paint('ashlar', PAL.floorTileA);
  const floorTileB = paint('ashlar', PAL.floorTileB);
  const stoneDust = paint('ashlar', PAL.stoneDust);
  const timberOak = paint('timber', PAL.timberOak);
  const timberDark = paint('timber', PAL.timberDark);
  const timberAccent = paint('timber', PAL.timberAccent);
  const ironDark = paint('metal', PAL.ironDark);
  const brassTrim = paint('metal', PAL.brassTrim);
  const copperPipe = paint('metal', PAL.copperPipe);
  const roofMain = paint('tile', PAL.roofMain);
  const roofAlt = paint('tile', PAL.roofAlt);
  const roofRidge = paint('timber', PAL.roofRidge);
  const shutterSlate = paint('timber', PAL.shutterSlate);

  // =========================================================================
  // 1. GROUNDED GRANITE PLINTH, STONE-DUST APRON & YARD DWARF WALLS (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, foundationDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, floorTileA, 'ashlar');
  // Central wagon haulage cobble track (+Z -> haulage arch)
  g.box(60, FLOOR1, HALL_Z1, 95, FLOOR1, ENV_Z1, floorTileB, 'ashlar');
  // Fine white limestone cutting dust aprons under carving bench & gantry crane
  g.box(20, FLOOR1, 120, 50, FLOOR1, 134, stoneDust, 'ashlar');
  g.box(102, FLOOR1, 102, 134, FLOOR1, 128, stoneDust, 'ashlar');

  // Low dressed-ashlar yard perimeter dwarf-walls with moss-toned base plinths
  g.box(ENV_X0 + 2, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + 6, FLOOR1 + 3, ENV_Z1 - 2, mossPlinth, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1 + 4, HALL_Z1 + 1, ENV_X0 + 6, FLOOR1 + 9, ENV_Z1 - 2, wallSecondary, 'ashlar');
  g.box(ENV_X0 + 1, FLOOR1 + 10, HALL_Z1 + 1, ENV_X0 + 7, FLOOR1 + 11, ENV_Z1 - 2, quoinStone, 'ashlar');

  g.box(ENV_X1 - 6, FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 3, ENV_Z1 - 2, mossPlinth, 'ashlar');
  g.box(ENV_X1 - 6, FLOOR1 + 4, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 9, ENV_Z1 - 2, wallSecondary, 'ashlar');
  g.box(ENV_X1 - 7, FLOOR1 + 10, HALL_Z1 + 1, ENV_X1 - 1, FLOOR1 + 11, ENV_Z1 - 2, quoinStone, 'ashlar');

  // Front yard corner stone gate-piers flanking the open haulage yard entrance
  for (const px of [ENV_X0 + 2, 54, 100, ENV_X1 - 7]) {
    g.box(px, FLOOR1 + 1, ENV_Z1 - 7, px + 5, FLOOR1 + 14, ENV_Z1 - 2, quoinStone, 'ashlar');
    g.box(px - 1, FLOOR1 + 15, ENV_Z1 - 8, px + 6, FLOOR1 + 16, ENV_Z1 - 1, foundationMid, 'ashlar');
  }
  // Glowing yard entrance pier lanterns (`emissive_glow` 2x2x2)
  for (const lx of [56, 102]) {
    g.box(lx, FLOOR1 + 17, ENV_Z1 - 5, lx + 1, FLOOR1 + 18, ENV_Z1 - 4, PAL.lanternGlow, 'emissive_glow');
    g.box(lx - 1, FLOOR1 + 19, ENV_Z1 - 6, lx + 2, FLOOR1 + 19, ENV_Z1 - 3, ironDark, 'metal');
  }

  // =========================================================================
  // 2. DOUBLE-HEIGHT DRESSED-ASHLAR STONECUTTING HALL SHELL
  // =========================================================================
  // Lower heavy dark-granite dado plinth (y = FLOOR1 + 1..FLOOR1 + 14)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 14, HALL_Z0 + 3, foundationMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 3, HALL_X1, FLOOR1 + 14, HALL_Z1, foundationMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR1 + 14, HALL_Z1, foundationMid, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 14, HALL_Z1, foundationMid, 'ashlar');

  // Upper pale dressed-ashlar hall walls (y = FLOOR1 + 15..EAVES)
  g.box(HALL_X0, FLOOR1 + 15, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, wallPrimary, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 15, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, wallPrimary, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 15, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, wallPrimary, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 15, HALL_Z0, HALL_X1, EAVES, HALL_Z1, wallPrimary, 'ashlar');

  // Corner rusticated alternating-course quoins & stepped wall buttresses
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 4, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 4],
    [HALL_X1 - 4, HALL_Z1 - 4],
  ]) {
    for (let y = FLOOR1 + 1; y <= EAVES; y += 6) {
      const qMat = ((y >> 2) & 1) ? quoinStone : wallSecondary;
      g.box(qx, y, qz, qx + 5, Math.min(EAVES, y + 5), qz + 5, qMat, 'ashlar');
    }
  }
  // Horizontal stringcourses, oak tie-beam belt & cornice
  for (const [by, mat, kind] of [
    [FLOOR1 + 14, quoinStone, 'ashlar'],
    [FLOOR1 + 38, timberOak, 'timber'],
    [EAVES - 3, timberDark, 'timber'],
    [EAVES, quoinStone, 'ashlar'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z0 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
  }
  // Timber-frame upper clerestory pilasters on all 4 facades
  for (const fx of [36, 56, 98, 118]) {
    g.box(fx, FLOOR1 + 39, HALL_Z1, fx + 1, EAVES - 2, HALL_Z1 + 1, timberOak, 'timber');
    g.box(fx, FLOOR1 + 39, HALL_Z0 - 1, fx + 1, EAVES - 2, HALL_Z0, timberOak, 'timber');
  }
  for (const fz of [34, 52, 70]) {
    g.box(HALL_X0 - 1, FLOOR1 + 39, fz, HALL_X0, EAVES - 2, fz + 1, timberOak, 'timber');
    g.box(HALL_X1, FLOOR1 + 39, fz, HALL_X1 + 1, EAVES - 2, fz + 1, timberOak, 'timber');
  }

  // =========================================================================
  // 3. GRAND TRIPLE-ARCH SOUTH FACADE (+Z) & REAR QUARRY CART DOOR (-Z)
  // =========================================================================
  // Central Main Haulage Arch (X = 62..93, y = 6..41 -> 2.56m x 2.88m, ZERO glass)
  g.clearBox(62, FLOOR1 + 1, HALL_Z1 - 4, 93, FLOOR1 + 36, HALL_Z1 + 2);
  for (let dx = -16; dx <= 15; dx += 1) {
    const gx = MID_X + dx;
    const archY = Math.round(FLOOR1 + 26 + Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.62);
    if (archY < FLOOR1 + 36) {
      g.box(gx, archY + 1, HALL_Z1 - 3, gx, FLOOR1 + 36, HALL_Z1, wallPrimary, 'ashlar');
    }
    const ringMat = Math.abs(dx) <= 2 ? stoneDust : ((dx & 3) === 0 ? foundationMid : quoinStone);
    g.box(gx, archY, HALL_Z1, gx, archY + 2, HALL_Z1 + 2, ringMat, 'ashlar');
  }
  // Portal flank pilasters, mason square emblem keystone & glowing wall lanterns
  for (const px of [58, 94]) {
    g.box(px, FLOOR1 + 1, HALL_Z1, px + 3, FLOOR1 + 37, HALL_Z1 + 2, quoinStone, 'ashlar');
    g.box(px + 1, FLOOR1 + 24, HALL_Z1 + 2, px + 2, FLOOR1 + 26, HALL_Z1 + 3, PAL.lanternGlow, 'emissive_glow');
    g.box(px, FLOOR1 + 27, HALL_Z1 + 2, px + 3, FLOOR1 + 27, HALL_Z1 + 4, ironDark, 'metal');
  }
  // Flanking South recessed blind stone-display arches (X = 28..49, 106..127) with ashlar samples
  for (const ax of [38, 116]) {
    g.clearBox(ax - 8, FLOOR1 + 4, HALL_Z1 - 1, ax + 8, FLOOR1 + 26, HALL_Z1 + 1);
    g.box(ax - 9, FLOOR1 + 1, HALL_Z1, ax + 9, FLOOR1 + 4, HALL_Z1 + 2, foundationMid, 'ashlar');
    g.box(ax - 9, FLOOR1 + 4, HALL_Z1, ax - 8, FLOOR1 + 27, HALL_Z1 + 1, quoinStone, 'ashlar');
    g.box(ax + 8, FLOOR1 + 4, HALL_Z1, ax + 9, FLOOR1 + 27, HALL_Z1 + 1, quoinStone, 'ashlar');
    g.box(ax - 9, FLOOR1 + 27, HALL_Z1, ax + 9, FLOOR1 + 29, HALL_Z1 + 2, quoinStone, 'ashlar');
    // Carved ashlar capital sample seated inside recessed arch plinth
    g.box(ax - 4, FLOOR1 + 5, HALL_Z1 - 1, ax + 4, FLOOR1 + 12, HALL_Z1 + 1, stoneDust, 'ashlar');
    g.box(ax - 5, FLOOR1 + 13, HALL_Z1 - 1, ax + 5, FLOOR1 + 15, HALL_Z1 + 1, wallPrimary, 'ashlar');
  }
  // Iron bracket for hanging mason guild signboard (SW corner, y = 46..47, Z = 86..92)
  g.box(SIGN_GX - 1, 46, HALL_Z1, SIGN_GX + 1, 47, SIGN_GZ + 2, ironDark, 'metal');

  // North Rear Quarry Cart Door (X = 68..87, y = 6..35 -> 1.60m x 2.40m)
  g.clearBox(68, FLOOR1 + 1, HALL_Z0 - 2, 87, FLOOR1 + 30, HALL_Z0 + 4);
  g.box(65, FLOOR1 + 1, HALL_Z0 - 1, 67, FLOOR1 + 31, HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(88, FLOOR1 + 1, HALL_Z0 - 1, 90, FLOOR1 + 31, HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(65, FLOOR1 + 31, HALL_Z0 - 1, 90, FLOOR1 + 33, HALL_Z0 + 1, timberOak, 'timber');

  // =========================================================================
  // 4. FOUR-FACADE MULLIONED HIGH CLERESTORY & WORKSHOP WINDOWS (14 PANES)
  // =========================================================================
  // South (+Z) upper clerestory (3 panes)
  for (const wx of [42, MID_X, 114]) {
    carveMasonWindowZ(g, wx, FLOOR1 + 42, FLOOR1 + 54, HALL_Z1 - 1, 1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  // North (-Z) 1F flanking windows (2 panes) + upper clerestory (3 panes)
  for (const wx of [42, 114]) {
    carveMasonWindowZ(g, wx, FLOOR1 + 16, FLOOR1 + 30, HALL_Z0 + 1, -1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  for (const wx of [42, MID_X, 114]) {
    carveMasonWindowZ(g, wx, FLOOR1 + 42, FLOOR1 + 54, HALL_Z0 + 1, -1, quoinStone, timberOak, shutterSlate, paneRecords);
  }
  // West (-X) & East (+X) side workshop windows (3 + 3 = 6 panes)
  for (const wz of [30, 51, 72]) {
    carveMasonWindowX(g, HALL_X0 + 1, FLOOR1 + 18, FLOOR1 + 34, wz, -1, quoinStone, timberOak, shutterSlate, paneRecords);
    carveMasonWindowX(g, HALL_X1 - 1, FLOOR1 + 18, FLOOR1 + 34, wz, 1, quoinStone, timberOak, shutterSlate, paneRecords);
  }

  // =========================================================================
  // 5. SE HEAVY TIMBER & IRON A-FRAME GANTRY CRANE (mason_gantry_crane)
  // =========================================================================
  // Two sturdy A-frame trestle bents at X = 100..104 and X = 130..134, Z = 100..128
  for (const cx of [102, 132]) {
    // Granite anchor plinths at front & back feet
    g.box(cx - 3, FLOOR1 + 1, 98, cx + 3, FLOOR1 + 8, 105, quoinStone, 'ashlar');
    g.box(cx - 3, FLOOR1 + 1, 123, cx + 3, FLOOR1 + 8, 130, quoinStone, 'ashlar');
    // Sloped A-frame heavy oak legs converging at Z = 114, y = 55
    for (let step = 0; step <= 46; step += 1) {
      const gy = FLOOR1 + 8 + step;
      const zNorth = Math.round(101 + (step / 46) * 12);
      const zSouth = Math.round(127 - (step / 46) * 12);
      g.box(cx - 1, gy, zNorth - 1, cx + 1, gy, zNorth + 1, timberOak, 'timber');
      g.box(cx - 1, gy, zSouth - 1, cx + 1, gy, zSouth + 1, timberOak, 'timber');
    }
    // Horizontal cross-ties & iron gusset straps
    g.box(cx - 1, 28, 105, cx + 1, 30, 123, timberDark, 'timber');
    g.box(cx - 2, 52, 111, cx + 2, 56, 117, ironDark, 'metal');
  }
  // Overhead heavy oak-and-iron gantry girder beam (X = 96..138, y = 54..58, Z = 112..116)
  g.box(96, 54, 112, 138, 58, 116, timberDark, 'timber');
  g.box(96, 58, 111, 138, 59, 117, roofMain, 'tile'); // rain-cap board
  g.box(HOIST_GX - 3, 53, 111, HOIST_GX + 3, 58, 117, ironDark, 'metal'); // trolley carriage
  // West winch drum & crank pedestal grounded cleanly on flagstones
  g.box(98, FLOOR1 + 1, 111, 104, FLOOR1 + 8, 117, foundationMid, 'ashlar');
  g.box(98, FLOOR1 + 9, 111, 104, FLOOR1 + 17, 117, timberAccent, 'timber');
  g.box(99, FLOOR1 + 11, 112, 103, FLOOR1 + 15, 116, ironDark, 'metal');
  // Grounded dressed ashlar plinth ready beneath crane
  g.box(111, FLOOR1 + 1, 120, 123, FLOOR1 + 8, 128, wallPrimary, 'ashlar');
  g.box(122, FLOOR1 + 1, 102, 132, FLOOR1 + 10, 110, stoneDust, 'ashlar');

  // =========================================================================
  // 6. SW STONE-WASH TROUGH (waterLayout v2), CARVING BENCH & COAL BRAZIER
  // =========================================================================
  // Dry-carved granite & iron-strapped wash trough (zero baked water voxels)
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 3, FLOOR1 + 4, TROUGH.z0 - 3, TROUGH.x1 + 3, FLOOR1 + 5, TROUGH.z1 + 3, ironDark, 'metal');
  g.box(TROUGH.x0 - 3, TROUGH.rimVox - 2, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox - 1, TROUGH.z1 + 3, ironDark, 'metal');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox, TROUGH.z0, TROUGH.x1, TROUGH.rimVox + 2, TROUGH.z1);
  // Stone gravity cistern pier & copper spout feeding `cistern_spout_stream`
  g.box(TROUGH.x0 - 5, FLOOR1 + 1, TROUGH.z0 + 2, TROUGH.x0 - 1, TROUGH.rimVox + 12, TROUGH.z0 + 10, foundationMid, 'ashlar');
  g.box(TROUGH.x0 - 6, TROUGH.rimVox + 12, TROUGH.z0 + 1, TROUGH.x0, TROUGH.rimVox + 13, TROUGH.z0 + 11, quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 1, TROUGH.rimVox + 8, TROUGH.z0 + 5, TROUGH.x0 + 3, TROUGH.rimVox + 9, TROUGH.z0 + 7, copperPipe, 'metal');

  // Heavy Stonemason Chiseling Bench with half-carved keystone block (X = 24..46, Z = 122..130)
  g.box(24, FLOOR1 + 1, 122, 28, FLOOR1 + 7, 130, foundationMid, 'ashlar');
  g.box(42, FLOOR1 + 1, 122, 46, FLOOR1 + 7, 130, foundationMid, 'ashlar');
  g.box(23, FLOOR1 + 8, 121, 47, FLOOR1 + 10, 131, timberOak, 'timber');
  g.box(29, FLOOR1 + 11, 123, 41, FLOOR1 + 17, 129, stoneDust, 'ashlar'); // keystone blank
  g.box(31, FLOOR1 + 18, 124, 39, FLOOR1 + 19, 128, wallPrimary, 'ashlar');

  // Outdoor Night-Shift Coal Brazier beside wash trough (X = 52..58, Z = 104..110)
  g.box(52, FLOOR1 + 1, 104, 58, FLOOR1 + 7, 110, foundationDark, 'ashlar');
  g.box(51, FLOOR1 + 7, 103, 59, FLOOR1 + 9, 111, ironDark, 'metal');
  g.clearBox(53, FLOOR1 + 8, 105, 57, FLOOR1 + 9, 109);
  g.box(53, FLOOR1 + 8, 105, 57, FLOOR1 + 10, 109, PAL.brazierEmber, 'emissive_glow');

  // =========================================================================
  // 7. INTERIOR STONECUTTING HALL FURNITURE (CLEAR OF MAIN WALKWAY)
  // =========================================================================
  // Drafting table with blueprints & brass dividers (NW interior: X = 24..42, Z = 26..38)
  g.box(24, FLOOR1 + 1, 26, 26, FLOOR1 + 9, 28, timberDark, 'timber');
  g.box(40, FLOOR1 + 1, 26, 42, FLOOR1 + 9, 28, timberDark, 'timber');
  g.box(24, FLOOR1 + 1, 36, 26, FLOOR1 + 9, 38, timberDark, 'timber');
  g.box(40, FLOOR1 + 1, 36, 42, FLOOR1 + 9, 38, timberDark, 'timber');
  g.box(23, FLOOR1 + 10, 25, 43, FLOOR1 + 11, 39, timberAccent, 'timber');
  g.box(27, FLOOR1 + 12, 28, 39, FLOOR1 + 12, 36, stoneDust, 'ashlar'); // parchment plan

  // Interior stone saw-horse with dressed lintel block (NE interior: X = 108..130, Z = 28..42)
  g.box(108, FLOOR1 + 1, 28, 112, FLOOR1 + 8, 42, timberOak, 'timber');
  g.box(126, FLOOR1 + 1, 28, 130, FLOOR1 + 8, 42, timberOak, 'timber');
  g.box(106, FLOOR1 + 9, 31, 132, FLOOR1 + 15, 39, wallPrimary, 'ashlar');

  // Interior warming hearth brazier (W interior: X = 22..29, Z = 56..63, `emissive_glow` 3x3x3)
  g.box(22, FLOOR1 + 1, 56, 29, FLOOR1 + 7, 63, foundationMid, 'ashlar');
  g.box(21, FLOOR1 + 7, 55, 30, FLOOR1 + 9, 64, ironDark, 'metal');
  g.clearBox(23, FLOOR1 + 8, 57, 28, FLOOR1 + 9, 62);
  g.box(23, FLOOR1 + 8, 57, 28, FLOOR1 + 10, 62, PAL.brazierEmber, 'emissive_glow');

  // =========================================================================
  // 8. WATERTIGHT HEAVY HIPPED DARK-SLATE ROOF & VENTILATION CUPOLA
  // =========================================================================
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.4);
    const insetZ = Math.floor(ry * 1.15);
    const rx0 = HALL_X0 - 4 + insetX;
    const rx1 = HALL_X1 + 4 - insetX;
    const rz0 = HALL_Z0 - 4 + insetZ;
    const rz1 = HALL_Z1 + 4 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 4 === 0 ? roofAlt : roofMain;
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, 'tile');
  }
  // Bronze-oak ridge beam crest
  g.box(52, ROOF_TOP, 50, 104, ROOF_TOP + 1, 52, roofRidge, 'timber');

  // Central Stone-Dust Ventilation Cupola (y = ROOF_TOP..CUPOLA_TOP) with glowing lantern core
  const cupX0 = MID_X - 14;
  const cupX1 = MID_X + 14;
  const cupZ0 = 44;
  const cupZ1 = 58;
  g.box(cupX0, ROOF_TOP, cupZ0, cupX1, ROOF_TOP + 9, cupZ1, timberDark, 'timber');
  g.box(cupX0 + 2, ROOF_TOP + 3, cupZ0 + 1, cupX1 - 2, ROOF_TOP + 7, cupZ1 - 1, PAL.lanternGlow, 'emissive_glow');
  // Louvered iron mullions along cupola walls
  for (let vx = cupX0 + 2; vx <= cupX1 - 2; vx += 4) {
    g.box(vx, ROOF_TOP + 1, cupZ0, vx + 1, ROOF_TOP + 9, cupZ0, ironDark, 'metal');
    g.box(vx, ROOF_TOP + 1, cupZ1, vx + 1, ROOF_TOP + 9, cupZ1, ironDark, 'metal');
  }
  // Pitched slate cupola roof & brass weather finial
  for (let cy = 0; cy <= CUPOLA_TOP - (ROOF_TOP + 10); cy += 1) {
    const gy = ROOF_TOP + 10 + cy;
    const cz0 = cupZ0 - 2 + cy;
    const cz1 = cupZ1 + 2 - cy;
    if (cz0 > cz1) break;
    g.box(cupX0 - 2, gy, cz0, cupX1 + 2, gy, cz1, cy % 2 === 0 ? roofMain : roofAlt, 'tile');
  }
  g.box(cupX0 - 2, CUPOLA_TOP, 50, cupX1 + 2, CUPOLA_TOP + 1, 52, brassTrim, 'metal');
  g.box(MID_X - 1, CUPOLA_TOP + 1, 50, MID_X + 1, CUPOLA_TOP + 4, 52, brassTrim, 'metal');

  // Wrought-iron banner crossbars for 4 guild banners (`clothParts`)
  for (const bx of [54, 102]) {
    g.box(bx - 3, EAVES - 8, HALL_Z1 + 1, bx + 3, EAVES - 8, HALL_Z1 + 4, ironDark, 'metal');
  }
  g.box(HALL_X0 - 4, EAVES - 8, 48, HALL_X0 - 1, EAVES - 8, 54, ironDark, 'metal');
  g.box(HALL_X1 + 1, EAVES - 8, 48, HALL_X1 + 4, EAVES - 8, 54, ironDark, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGantryHoistSubGrid() {
  // Iron pulley chain + timber sling cradle + suspended dressed ashlar block (12 x 26 x 10)
  const hg = new VoxelCraftGrid(12, 26, 10, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const brassTrim = paint('metal', PAL.brassTrim);
  const timberOak = paint('timber', PAL.timberOak);
  const stoneDust = paint('ashlar', PAL.stoneDust);
  const wallPrimary = paint('ashlar', PAL.wallPrimary);

  // Pulley sheave & twin vertical iron chains meeting girder at y = 25
  hg.box(5, 13, 4, 6, 25, 5, ironDark, 'metal');
  hg.box(4, 18, 3, 7, 21, 6, brassTrim, 'metal');
  // Timber spreader bar & iron sling straps
  hg.box(1, 11, 4, 10, 13, 5, timberOak, 'timber');
  hg.box(1, 0, 4, 2, 11, 5, ironDark, 'metal');
  hg.box(9, 0, 4, 10, 11, 5, ironDark, 'metal');
  // Suspended dressed ashlar stone block (10 x 9 x 8)
  hg.box(1, 1, 1, 10, 9, 8, wallPrimary, 'ashlar');
  hg.box(2, 2, 2, 9, 8, 7, stoneDust, 'ashlar');
  return hg;
}

function buildGateLeafSubGrid() {
  // Heavy iron-strapped oak haulage carriage gate leaf (12 x 28 x 3)
  const gg = new VoxelCraftGrid(12, 28, 3, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberAccent = paint('timber', PAL.timberAccent);
  const ironDark = paint('metal', PAL.ironDark);

  gg.box(0, 0, 0, 11, 27, 2, timberDark, 'timber');
  gg.box(1, 1, 0, 10, 26, 2, timberAccent, 'timber');
  gg.box(0, 0, 0, 1, 27, 2, ironDark, 'metal');
  gg.box(10, 0, 0, 11, 27, 2, ironDark, 'metal');
  gg.box(0, 5, 0, 11, 6, 2, ironDark, 'metal');
  gg.box(0, 15, 0, 11, 16, 2, ironDark, 'metal');
  gg.box(0, 24, 0, 11, 27, 2, ironDark, 'metal');
  return gg;
}

function buildMasonSignSubGrid() {
  // Hanging wrought-iron & limestone hammer-and-square guild signboard (10 x 12 x 2)
  const sg = new VoxelCraftGrid(10, 12, 2, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const stoneDust = paint('ashlar', PAL.stoneDust);
  const brassTrim = paint('metal', PAL.brassTrim);

  sg.box(2, 9, 0, 2, 11, 1, ironDark, 'metal');
  sg.box(7, 9, 0, 7, 11, 1, ironDark, 'metal');
  sg.box(0, 0, 0, 9, 8, 1, ironDark, 'metal');
  sg.box(1, 1, 0, 8, 7, 1, stoneDust, 'ashlar');
  // Embossed brass mason square L-emblem
  sg.box(2, 2, 0, 3, 6, 1, brassTrim, 'metal');
  sg.box(2, 2, 0, 7, 3, 1, brassTrim, 'metal');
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

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildStonemasonYardGrid(paneRecords);

  const hoistGrid = buildGantryHoistSubGrid();
  const gateGrid = buildGateLeafSubGrid();
  const signGrid = buildMasonSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(hoistGrid, HOIST_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(EAVES - 17), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(102), toLocalY(EAVES - 17), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - 3.5), toLocalY(EAVES - 17), toLocalZ(51)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerChalk,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + 3.5), toLocalY(EAVES - 17), toLocalZ(51)]),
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
    waterLayout,
  });

  // Attach 3 real separable movable child submeshes (zero double offset)
  attachKineticChild(
    handle,
    HOIST_NODE,
    hoistGrid,
    [toLocalX(HOIST_GX), toLocalY(HOIST_GY), toLocalZ(HOIST_GZ)],
    [toLocalX(HOIST_GX), toLocalY(HOIST_GY + 25), toLocalZ(HOIST_GZ)],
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
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
