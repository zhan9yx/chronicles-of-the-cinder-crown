/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_open_flame_kitchen_stage.js
 * Wave U1F19 (Slot 3) Variant B In-Place Mastercraft Upgrade (0.0625m):
 * `c9_fpt_open_flame_kitchen_stage` (露天烈火厨台 / Open-Flame Culinary Show Kitchen).
 *
 * Freeport Harbor Night-Market Open-Flame Culinary Show Pavilion (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Grounded harbor basalt & warm limestone plinth with semi-open 3-bay shipwood culinary arcade (+Z),
 *   flanking diner wood tasting bar counters & stools, and SW dry-carved granite live-seafood holding
 *   tank (`waterLayout` v2: `live_seafood_holding_tank` + `seafood_tank_aerator_pour`).
 * - Central red-brick & cast-iron open-flame teppan griddle island with blazing ember bed (`emissive_glow`),
 *   suspended cantilevered hammered-copper exhaust hood, and twin rear red-brick seafood ovens with
 *   glowing fireboxes (`emissive_glow`) and true hollow vertical chimney flues.
 * - Watertight ventilated double-eave sea-slate shingle hipped roof with glowing ridge smoke monitor
 *   (`emissive_glow`), 14 recessed windbreak & clerestory windows (`glassPanes`), 6 crimson-and-saffron
 *   night-market banners (`clothParts`), and warm hanging arcade lanterns (`emissive_glow`).
 * - 6.25cm architectural relief via `wallFrame`, `steppedPier`, and `archRing` on all 4 facades.
 * - 3 real separable kinetic submeshes (zero double offset): `rotisserie_spit_wheel` (`mode: 'rotate'`),
 *   `pantry_delivery_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`), and `kitchen_lantern_sign` (`oscillate`).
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

export const entryId = 'c9_fpt_open_flame_kitchen_stage';

const VS = 0.0625;
const GRID_W = 196;
const GRID_H = 174;
const GRID_D = 164;

// Grounded occupied footprint envelope at 0.0625m (S = 1.28):
// X = 6..189 (184v = 11.50m), Z = 6..159 (154v = 9.625m), Y = 0..162 (163v = 10.1875m)
const ENV_X0 = 6;
const ENV_X1 = 189;
const ENV_Z0 = 6;
const ENV_Z1 = 159;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 98.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 83.0

const GRADE = 0;
const FLOOR1 = 6;         // 0.375m culinary stage & diner terrace floor
const EAVES = 82;         // 5.125m double-eave arcade plate
const ROOF_TOP = 120;     // 7.50m main hipped roof ridge
const MONITOR_TOP = 146;  // 9.125m vented smoke monitor crest
const CHIMNEY_TOP = 162;  // 10.125m twin brick-oven chimney crowns

// Main Culinary Arcade Footprint
const HALL_X0 = 18;
const HALL_X1 = 177;
const HALL_Z0 = 24;
const HALL_Z1 = 126;
const MID_X = 98;

// SW Dry-Carved Granite Live-Seafood Holding Tank (`waterLayout` v2)
const TANK = Object.freeze({
  x0: 21,
  x1: 47,
  z0: 133,
  z1: 151,
  bottomVox: 9,
  rimVox: 17,
});

// Kinetic submesh anchor coordinates (voxel space)
const SPIT_NODE = 'rotisserie_spit_wheel';
const SPIT_GX = MID_X;
const SPIT_GY = FLOOR1 + 17; // 23 -> centered at y = 27 above griddle hearth
const SPIT_GZ = 80;

const GATE_NODE = 'pantry_delivery_gate_leaf';
const GATE_GX = 107;
const GATE_GY = FLOOR1 + 1; // 7 -> 0.4375m
const GATE_GZ = HALL_Z0 - 1; // 23

const SIGN_NODE = 'kitchen_lantern_sign';
const SIGN_GX = 178;
const SIGN_GY = 49; // top of 15v sign meets iron bracket at y = 64
const SIGN_GZ = HALL_Z1 + 5; // 131

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  basaltDark: 0x3b3e44,
  basaltMid: 0x52565e,
  limestoneWarm: 0x9b9284,
  limestoneShade: 0x7d7569,
  floorStoneA: 0x8a8275,
  floorStoneB: 0x69645c,
  brickRed: 0x9e4532,
  brickWarm: 0xb8583e,
  shipwoodDark: 0x4d311f,
  shipwoodMid: 0x6b452b,
  shipwoodWarm: 0x8a5b38,
  ironForged: 0x2a2d33,
  copperHood: 0xb8663a,
  copperDark: 0x854626,
  brassTrim: 0xd49a45,
  roofSlate: 0x3e4b52,
  roofSlateAlt: 0x4e5e66,
  bannerCrimson: 0xa8382b,
  bannerSaffron: 0xd99b38,
  windowGlass: 0x8fb8c9,
  hearthFlame: 0xff6a1a,
  hearthGlow: 0xffb83d,
  lanternWarm: 0xffcc66,
  copperPatina: 0x4f7d6e,
  terracottaJar: 0xc2653b,
  herbGreen: 0x4e7c44,
  seafoamTile: 0x5c8a84,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '露天烈火厨台',
  nameEn: 'Open-Flame Culinary Show Kitchen',
  shortName: 'open_flame_kitchen_stage',
  category: 'building',
  districtId: 'freeport_hearth_tavern_amphitheater',
  premisesCategory: 'culinary_pavilion',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAVES,
  plan: Object.freeze([HALL_X0, HALL_X1, HALL_Z0, HALL_Z1]),
  minY: 0,
  doorW: 3.04,
  doorH: 3.20,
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
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1)]),
  door: Object.freeze({
    id: 'south_culinary_stage_arch',
    axis: 'z',
    x: toLocalX(MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    widthMeters: 3.04,
    heightMeters: 3.20,
    depthM: 0.48,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_culinary_stage_arch',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 3.04,
      boundsVoxels: Object.freeze({ x0: 74, x1: 121, y0: FLOOR1 + 1, y1: FLOOR1 + 51, z0: HALL_Z1 - 4, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_pantry_supply_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.60,
      boundsVoxels: Object.freeze({ x0: 85, x1: 109, y0: FLOOR1 + 1, y1: FLOOR1 + 37, z0: HALL_Z0, z1: HALL_Z0 + 4 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_flame_culinary_stage_hall',
      name: '港口明火展演厨台与食客品鉴廊',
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
    node: SPIT_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.9,
    pivot: Object.freeze([toLocalX(SPIT_GX), toLocalY(SPIT_GY + 4), toLocalZ(SPIT_GZ)]),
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
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 14), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'culinary_pavilion',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_culinary_stage_arch',
      label: '露天烈火厨台前敞轩入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 15) }) }),
    }),
    Object.freeze({
      id: 'sock_open_flame_griddle',
      label: '中央深海铁板明火展演灶',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(100) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1 + 14), z: toLocalZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(103) }) }),
    }),
    Object.freeze({
      id: 'sock_west_brick_seafood_oven',
      label: '红砖穹顶深海鱼烤窑',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(49) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1 + 13), z: toLocalZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(54) }) }),
    }),
    Object.freeze({
      id: 'sock_live_seafood_tank',
      label: '自由港活鲜海产暂养水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(142) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(47), y: toLocalY(TANK.rimVox), z: toLocalZ(142) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(57), y: toLocalY(FLOOR1), z: toLocalZ(142) }) }),
    }),
    Object.freeze({
      id: 'sock_daily_catch_menu_board',
      label: '今日渔获与炙烤菜牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(67), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 15) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(67), y: toLocalY(FLOOR1 + 19), z: toLocalZ(HALL_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(67), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 18) }) }),
    }),
    Object.freeze({
      id: 'sock_pantry_gate_control',
      label: '后厨海产备料门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 5), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 15), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 8), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ - 10) }) }),
    }),
    Object.freeze({
      id: 'sock_rotisserie_spit_control',
      label: '烈火烤鱼转叉摇柄',
      part: SPIT_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 23), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 18), y: toLocalY(SPIT_GY + 4), z: toLocalZ(SPIT_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 26), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_culinary_stage_arch',
      kind: 'door',
      socket: 'sock_south_culinary_stage_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 23), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_open_flame_griddle',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_open_flame_griddle',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 14), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'station_west_brick_seafood_oven',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_west_brick_seafood_oven',
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR1 + 13), toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'water_live_seafood_tank',
      kind: 'water',
      socket: 'sock_live_seafood_tank',
      at: Object.freeze([toLocalX(34), toLocalY(TANK.rimVox - 1), toLocalZ(142)]),
    }),
    Object.freeze({
      id: 'text_daily_catch_menu',
      kind: 'text',
      socket: 'sock_daily_catch_menu_board',
      at: Object.freeze([toLocalX(67), toLocalY(FLOOR1 + 19), toLocalZ(HALL_Z1 + 3)]),
    }),
    Object.freeze({
      id: 'control_pantry_gate',
      kind: 'control',
      socket: 'sock_pantry_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 15), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_rotisserie_spit',
      kind: 'control',
      socket: 'sock_rotisserie_spit_control',
      node: SPIT_NODE,
      at: Object.freeze([toLocalX(SPIT_GX), toLocalY(SPIT_GY + 4), toLocalZ(SPIT_GZ)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (SW live-seafood saltwater holding tank + copper aerator spout)


// =============================================================================
// WINDOW & WINDBREAK SCREEN HELPERS
// =============================================================================

function carveKitchenWindowZ(g, cx, y0, y1, wallZ, zSign, stoneMat, woodMat, copperMat, paneRecords) {
  const halfW = 6;
  g.clearBox(cx - halfW, y0, wallZ - 4, cx + halfW, y1, wallZ + 4);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 2, y0 - 2, faceZ - 1, cx + halfW + 2, y0 - 1, faceZ + zSign * 2, stoneMat, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, faceZ - 1, cx + halfW + 2, y1 + 2, faceZ + zSign * 2, copperMat, 'metal');
  g.box(cx, y0, wallZ, cx, y1, wallZ, woodMat, 'timber');
  g.box(cx - halfW, Math.floor((y0 + y1) * 0.5), wallZ, cx + halfW, Math.floor((y0 + y1) * 0.5), wallZ, woodMat, 'timber');

  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveWindbreakScreenX(g, wallX, y0, y1, cz, xSign, stoneMat, woodMat, copperMat, paneRecords) {
  const halfW = 8;
  g.clearBox(wallX - 4, y0, cz - halfW, wallX + 4, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 2, faceX + xSign * 2, y0 - 1, cz + halfW + 2, stoneMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 2, faceX + xSign * 2, y1 + 2, cz + halfW + 2, copperMat, 'metal');
  g.box(wallX, y0, cz, wallX, y1, cz, woodMat, 'timber');
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX, Math.floor((y0 + y1) * 0.5), cz + halfW, woodMat, 'timber');

  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC OPEN-FLAME KITCHEN STAGE BUILDER
// =============================================================================

function buildKitchenStageGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltDark = paint('ashlar', PAL.basaltDark);
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const limestoneWarm = paint('ashlar', PAL.limestoneWarm);
  const limestoneShade = paint('ashlar', PAL.limestoneShade);
  const floorStoneA = paint('ashlar', PAL.floorStoneA);
  const floorStoneB = paint('ashlar', PAL.floorStoneB);
  const brickRed = paint('ashlar', PAL.brickRed);
  const brickWarm = paint('ashlar', PAL.brickWarm);
  const shipwoodDark = paint('timber', PAL.shipwoodDark);
  const shipwoodMid = paint('timber', PAL.shipwoodMid);
  const shipwoodWarm = paint('timber', PAL.shipwoodWarm);
  const ironForged = paint('metal', PAL.ironForged);
  const copperHood = paint('metal', PAL.copperHood);
  const copperDark = paint('metal', PAL.copperDark);
  const brassTrim = paint('metal', PAL.brassTrim);
  const roofSlate = paint('tile', PAL.roofSlate);
  const roofSlateAlt = paint('tile', PAL.roofSlateAlt);
  const copperPatina = paint('metal', PAL.copperPatina);
  const terracottaJar = paint('glaze', PAL.terracottaJar);
  const herbGreen = paint('thatch', PAL.herbGreen);
  const seafoamTile = paint('glaze', PAL.seafoamTile);

  // =========================================================================
  // 1. GROUNDED HARBOR BASALT PLINTH & DINER TERRACE PAVING (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1, ENV_Z0 + 3, ENV_X1 - 3, FLOOR1, ENV_Z1 - 3, floorStoneA, 'ashlar');
  // Central diner approach terrace cobbles (+Z)
  g.box(64, FLOOR1, HALL_Z1, 130, FLOOR1, ENV_Z1, floorStoneB, 'ashlar');
  // Low harbor-stone terrace curbs flanking East & West diner edges
  g.box(ENV_X0 + 3, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + 7, FLOOR1 + 8, ENV_Z1 - 3, basaltMid, 'ashlar');
  g.box(ENV_X1 - 7, FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 3, FLOOR1 + 8, ENV_Z1 - 3, basaltMid, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1 + 9, HALL_Z1 + 1, ENV_X0 + 8, FLOOR1 + 9, ENV_Z1 - 3, limestoneWarm, 'ashlar');
  g.box(ENV_X1 - 8, FLOOR1 + 9, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 9, ENV_Z1 - 3, limestoneWarm, 'ashlar');

  // =========================================================================
  // 2. SEMI-OPEN 3-BAY SHIPWOOD & STONE CULINARY ARCADE SHELL
  // =========================================================================
  // North Rear Kitchen Wall (solid masonry with timber upper frame)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 41, HALL_Z0 + 4, limestoneShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 42, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 4, limestoneWarm, 'ashlar');
  // West (-X) & East (+X) Side Walls (solid lower wainscot + upper windbreak wall)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 4, FLOOR1 + 21, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 22, HALL_Z0, HALL_X0 + 4, EAVES, HALL_Z1, limestoneWarm, 'ashlar');
  g.box(HALL_X1 - 4, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 21, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X1 - 4, FLOOR1 + 22, HALL_Z0, HALL_X1, EAVES, HALL_Z1, limestoneWarm, 'ashlar');

  // South (+Z) Front Open 3-Bay Culinary Stage Facade:
  // Upper clerestory spandrel beam (y = FLOOR1 + 52..EAVES) + 4 heavy shipwood columns
  g.box(HALL_X0, FLOOR1 + 52, HALL_Z1 - 4, HALL_X1, EAVES, HALL_Z1, limestoneWarm, 'ashlar');
  g.box(HALL_X0 - 1, FLOOR1 + 50, HALL_Z1 - 4, HALL_X1 + 1, FLOOR1 + 54, HALL_Z1 + 1, shipwoodDark, 'timber');
  for (const cx of [21, 70, 125, 174]) {
    g.box(cx - 3, FLOOR1 + 1, HALL_Z1 - 4, cx + 3, FLOOR1 + 12, HALL_Z1 + 1, limestoneWarm, 'ashlar');
    g.box(cx - 2, FLOOR1 + 13, HALL_Z1 - 3, cx + 2, FLOOR1 + 51, HALL_Z1, shipwoodDark, 'timber');
    g.box(cx - 4, FLOOR1 + 49, HALL_Z1 - 4, cx + 4, FLOOR1 + 51, HALL_Z1 + 1, copperHood, 'metal');
    // Warm hanging night-market arcade lantern on each front column (`emissive_glow` 3x3x3)
    g.box(cx, FLOOR1 + 41, HALL_Z1 + 1, cx, FLOOR1 + 42, HALL_Z1 + 5, ironForged, 'metal');
    g.box(cx - 1, FLOOR1 + 37, HALL_Z1 + 4, cx + 1, FLOOR1 + 40, HALL_Z1 + 6, PAL.lanternWarm, 'emissive_glow');
    g.box(cx - 1, FLOOR1 + 36, HALL_Z1 + 4, cx + 1, FLOOR1 + 36, HALL_Z1 + 6, ironForged, 'metal');
  }
  // Iron signboard bracket on SE front column (for `kitchen_lantern_sign`)
  g.box(174, 64, HALL_Z1, SIGN_GX + 1, 65, SIGN_GZ + 2, ironForged, 'metal');

  // Flanking Diner Tasting Wood Bar Counters & Stools (West & East front bays)
  for (const [bx0, bx1] of [[26, 64], [131, 169]]) {
    g.box(bx0, FLOOR1 + 1, HALL_Z1 - 6, bx1, FLOOR1 + 13, HALL_Z1 - 1, brickRed, 'ashlar');
    g.box(bx0 - 1, FLOOR1 + 14, HALL_Z1 - 8, bx1 + 1, FLOOR1 + 15, HALL_Z1 + 3, shipwoodWarm, 'timber');
    // Diner wooden bar stools seated cleanly on front terrace
    for (let sx = bx0 + 5; sx <= bx1 - 5; sx += 12) {
      g.box(sx, FLOOR1 + 1, HALL_Z1 + 8, sx + 1, FLOOR1 + 9, HALL_Z1 + 9, shipwoodDark, 'timber');
      g.box(sx - 1, FLOOR1 + 10, HALL_Z1 + 7, sx + 2, FLOOR1 + 10, HALL_Z1 + 10, shipwoodMid, 'timber');
    }
    // Terracotta spice jars & fresh herb garnish trays on the tasting counter
    g.box(bx0 + 3, FLOOR1 + 16, HALL_Z1 - 5, bx0 + 6, FLOOR1 + 20, HALL_Z1 - 2, terracottaJar, 'ashlar');
    g.box(bx0 + 9, FLOOR1 + 16, HALL_Z1 - 5, bx0 + 16, FLOOR1 + 18, HALL_Z1 - 2, herbGreen, 'thatch');
    g.box(bx1 - 6, FLOOR1 + 16, HALL_Z1 - 5, bx1 - 3, FLOOR1 + 20, HALL_Z1 - 2, seafoamTile, 'ashlar');
  }

  // =========================================================================
  // 2B. ARCHITECTURAL RELIEF (`wallFrame`, `steppedPier`, `archRing`)
  // =========================================================================
  const fFront = wallFrame(g, 'front', HALL_Z1);
  const fRear = wallFrame(g, 'rear', HALL_Z0);
  const fLeft = wallFrame(g, 'left', HALL_X0);
  const fRight = wallFrame(g, 'right', HALL_X1);

  // Corner & bay stepped stone pilasters across all 4 facades
  for (const px of [HALL_X0 + 2, HALL_X1 - 2]) {
    steppedPier(fFront, { center: px, base: FLOOR1 + 1, spring: EAVES - 2, half: 3, stone: limestoneShade, trim: limestoneWarm });
    steppedPier(fRear, { center: px, base: FLOOR1 + 1, spring: EAVES - 2, half: 3, stone: limestoneShade, trim: limestoneWarm });
  }
  for (const pz of [HALL_Z0 + 2, HALL_Z1 - 2]) {
    steppedPier(fLeft, { center: pz, base: FLOOR1 + 1, spring: EAVES - 2, half: 3, stone: limestoneShade, trim: limestoneWarm });
    steppedPier(fRight, { center: pz, base: FLOOR1 + 1, spring: EAVES - 2, half: 3, stone: limestoneShade, trim: limestoneWarm });
  }
  // Intermediate rear & side stepped piers framing windows and oven bays
  for (const px of [62, 134]) {
    steppedPier(fRear, { center: px, base: FLOOR1 + 1, spring: EAVES - 2, half: 2, stone: limestoneShade, trim: copperDark });
  }
  for (const pz of [61, 89]) {
    steppedPier(fLeft, { center: pz, base: FLOOR1 + 1, spring: EAVES - 2, half: 2, stone: limestoneShade, trim: copperDark });
    steppedPier(fRight, { center: pz, base: FLOOR1 + 1, spring: EAVES - 2, half: 2, stone: limestoneShade, trim: copperDark });
  }
  // Continuous wainscot cap, horizontal timber/copper belt courses, and dentil eave trims
  for (const [stamp, u0, u1] of [
    [fFront, HALL_X0, HALL_X1],
    [fRear, HALL_X0, HALL_X1],
    [fLeft, HALL_Z0, HALL_Z1],
    [fRight, HALL_Z0, HALL_Z1],
  ]) {
    stamp(u0, FLOOR1 + 21, 1, u1, FLOOR1 + 22, 2, limestoneWarm, 'ashlar');
    stamp(u0, FLOOR1 + 50, 1, u1, FLOOR1 + 51, 2, shipwoodDark, 'timber');
    stamp(u0, EAVES - 3, 1, u1, EAVES - 2, 2, shipwoodMid, 'timber');
    stamp(u0, EAVES - 1, 1, u1, EAVES, 3, copperDark, 'metal');
  }
  // Grand carved copper-and-stone archRing crowning the central front culinary stage bay
  archRing(fFront, {
    center: MID_X,
    spring: FLOOR1 + 36,
    radius: 21,
    thickness: 3,
    depth: 4,
    stone: limestoneWarm,
    joint: basaltMid,
    key: copperHood,
  });

  // North Rear Pantry & Seafood Delivery Door (X = 85..109, y = 7..43 -> 1.60m x 2.31m)
  g.clearBox(85, FLOOR1 + 1, HALL_Z0 - 3, 109, FLOOR1 + 37, HALL_Z0 + 5);
  g.box(82, FLOOR1 + 1, HALL_Z0 - 1, 84, FLOOR1 + 38, HALL_Z0 + 1, limestoneWarm, 'ashlar');
  g.box(110, FLOOR1 + 1, HALL_Z0 - 1, 112, FLOOR1 + 38, HALL_Z0 + 1, limestoneWarm, 'ashlar');
  archRing(fRear, {
    center: 97,
    spring: FLOOR1 + 28,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: limestoneWarm,
    joint: basaltMid,
    key: copperHood,
  });
  // Re-assert completely clear walkable front & rear portals
  g.clearBox(74, FLOOR1 + 1, HALL_Z1 - 5, 121, FLOOR1 + 48, HALL_Z1 + 3);
  g.clearBox(85, FLOOR1 + 1, HALL_Z0 - 3, 109, FLOOR1 + 37, HALL_Z0 + 5);

  // =========================================================================
  // 3. CENTRAL OPEN-FLAME IRON GRIDDLE & CANTILEVERED COPPER EXHAUST HOOD
  // =========================================================================
  // Red-brick & cast-iron culinary stage island (X = 72..123, Z = 70..90)
  g.box(72, FLOOR1 + 1, 70, 123, FLOOR1 + 13, 90, brickRed, 'ashlar');
  g.box(71, FLOOR1 + 14, 69, 124, FLOOR1 + 15, 91, ironForged, 'metal');
  // Recessed blazing open-flame ember hearth bed (`emissive_glow`)
  g.clearBox(78, FLOOR1 + 13, 74, 117, FLOOR1 + 15, 86);
  g.box(78, FLOOR1 + 13, 74, 117, FLOOR1 + 15, 86, PAL.hearthFlame, 'emissive_glow');
  g.box(84, FLOOR1 + 15, 76, 111, FLOOR1 + 16, 84, PAL.hearthGlow, 'emissive_glow');
  // Iron rotisserie stanchions flanking the glowing hearth (supporting `rotisserie_spit_wheel`)
  g.box(76, FLOOR1 + 15, 79, 78, FLOOR1 + 23, 81, ironForged, 'metal');
  g.box(117, FLOOR1 + 15, 79, 119, FLOOR1 + 23, 81, ironForged, 'metal');

  // Cantilevered Hammered-Copper & Brass Exhaust Hood suspended from roof trusses (y = 49..68)
  for (let hy = 0; hy <= 18; hy += 1) {
    const gy = 49 + hy;
    const insetX = Math.floor(hy * 1.1);
    const insetZ = Math.floor(hy * 0.45);
    const hx0 = 70 + insetX;
    const hx1 = 125 - insetX;
    const hz0 = 67 + insetZ;
    const hz1 = 93 - insetZ;
    const hMat = hy === 0 ? brassTrim : (hy % 3 === 0 ? copperDark : copperHood);
    g.box(hx0, gy, hz0, hx1, gy, hz1, hMat, 'metal');
  }
  // Central copper exhaust duct climbing into roof ridge monitor (y = 68..ROOF_TOP)
  g.box(90, 68, 75, 106, ROOF_TOP, 85, copperDark, 'metal');
  // Overhead interior timber tie-beams anchoring the hood to East/West walls
  g.box(HALL_X0 + 3, 74, 72, HALL_X1 - 3, 78, 75, shipwoodDark, 'timber');
  g.box(HALL_X0 + 3, 74, 85, HALL_X1 - 3, 78, 88, shipwoodDark, 'timber');

  // =========================================================================
  // 4. TWIN REAR RED-BRICK SEAFOOD OVENS & HOLLOW CHIMNEY TOWERS
  // =========================================================================
  for (const [cx0, cx1] of [[36, 58], [137, 159]]) {
    const cz0 = 13;
    const cz1 = 35;
    const fcx0 = cx0 + 7;
    const fcx1 = cx0 + 15;
    const fcz0 = cz0 + 7;
    const fcz1 = cz0 + 15;
    // Lower red-brick vaulted oven breast & upper tapered chimney shaft
    g.box(cx0, FLOOR1 + 1, cz0, cx1, FLOOR1 + 44, cz1, brickWarm, 'ashlar');
    g.box(cx0 + 1, FLOOR1 + 45, cz0 + 1, cx1 - 1, CHIMNEY_TOP, cz1 - 1, brickRed, 'ashlar');
    for (let by = EAVES + 5; by <= CHIMNEY_TOP - 8; by += 15) {
      g.box(cx0, by, cz0, cx1, by + 1, cz1, ironForged, 'metal');
      g.box(cx0, by + 2, cz0, cx1, by + 2, cz1, brassTrim, 'metal');
    }
    // Flared copper-and-iron chimney crown
    g.box(cx0 - 1, CHIMNEY_TOP - 3, cz0 - 1, cx1 + 1, CHIMNEY_TOP, cz1 + 1, copperHood, 'metal');
    // Unobstructed hollow vertical smoke flue
    g.clearBox(fcx0, FLOOR1 + 2, fcz0, fcx1, CHIMNEY_TOP + 2, fcz1);
    // Blazing brick oven hearth opening facing South (+Z) into culinary stage
    g.clearBox(fcx0 - 1, FLOOR1 + 9, cz1 - 8, fcx1 + 1, FLOOR1 + 26, cz1 + 3);
    g.box(fcx0, FLOOR1 + 9, fcz0, fcx1, FLOOR1 + 14, fcz1, PAL.hearthFlame, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + 15, fcz0 + 1, fcx1 - 1, FLOOR1 + 18, fcz1 - 1, PAL.hearthGlow, 'emissive_glow');
  }

  // =========================================================================
  // 5. SW DRY-CARVED GRANITE LIVE-SEAFOOD HOLDING TANK (`waterLayout` v2)
  // =========================================================================
  g.box(TANK.x0 - 3, FLOOR1 + 1, TANK.z0 - 3, TANK.x1 + 3, TANK.rimVox, TANK.z1 + 3, limestoneWarm, 'ashlar');
  g.box(TANK.x0 - 4, FLOOR1 + 5, TANK.z0 - 4, TANK.x1 + 4, FLOOR1 + 6, TANK.z1 + 4, copperDark, 'metal');
  g.box(TANK.x0 - 4, TANK.rimVox - 1, TANK.z0 - 4, TANK.x1 + 4, TANK.rimVox, TANK.z1 + 4, copperHood, 'metal');
  g.box(TANK.x0 - 3, FLOOR1 + 9, TANK.z0 - 3, TANK.x1 + 3, FLOOR1 + 11, TANK.z1 + 3, seafoamTile, 'ashlar');
  g.box(TANK.x0 - 4, FLOOR1 + 7, TANK.z0 - 4, TANK.x1 + 4, FLOOR1 + 8, TANK.z1 + 4, copperPatina, 'metal');
  g.clearBox(TANK.x0, TANK.bottomVox, TANK.z0, TANK.x1, TANK.rimVox + 3, TANK.z1);
  // Copper saltwater aerator standpipe & spout feeding `seafood_tank_aerator_pour`
  g.box(TANK.x0 - 3, FLOOR1 + 1, TANK.z0 + 8, TANK.x0, TANK.rimVox + 10, TANK.z0 + 10, copperHood, 'metal');
  g.box(TANK.x0, TANK.rimVox + 9, TANK.z0 + 8, TANK.x0 + 4, TANK.rimVox + 10, TANK.z0 + 10, brassTrim, 'metal');

  // =========================================================================
  // 6. FOUR-FACADE WINDBREAK GLASS SCREENS & CLERESTORY WINDOWS (14 PANES)
  // =========================================================================
  // South (+Z) upper clerestory windows above arcade beam (3 panes)
  for (const wx of [46, MID_X, 150]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 58, FLOOR1 + 70, HALL_Z1 - 1, 1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }
  // North (-Z) 1F prep windows (2 panes) + upper clerestory windows (3 panes)
  for (const wx of [70, 126]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 18, FLOOR1 + 36, HALL_Z0 + 1, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
    archRing(fRear, { center: wx, spring: FLOOR1 + 34, radius: 6, thickness: 2, depth: 3, stone: limestoneWarm, joint: basaltMid, key: copperPatina });
  }
  for (const wx of [70, MID_X, 126]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 54, FLOOR1 + 69, HALL_Z0 + 1, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }
  // West (-X) & East (+X) side harbor-breeze windbreak glass screens (3 + 3 = 6 panes -> total 14)
  for (const wz of [47, 75, 103]) {
    carveWindbreakScreenX(g, HALL_X0 + 1, FLOOR1 + 25, FLOOR1 + 46, wz, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
    carveWindbreakScreenX(g, HALL_X1 - 1, FLOOR1 + 25, FLOOR1 + 46, wz, 1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
    archRing(fLeft, { center: wz, spring: FLOOR1 + 44, radius: 8, thickness: 2, depth: 3, stone: limestoneWarm, joint: basaltMid, key: copperHood });
    archRing(fRight, { center: wz, spring: FLOOR1 + 44, radius: 8, thickness: 2, depth: 3, stone: limestoneWarm, joint: basaltMid, key: copperHood });
  }

  // =========================================================================
  // 7. WATERTIGHT DOUBLE-EAVE SEA-SLATE ROOF & VENTED RIDGE SMOKE MONITOR
  // =========================================================================
  // Flared lower eaves overhang & pitched main hipped roof (y = EAVES..ROOF_TOP)
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const flare = ry < 5 ? 6 - ry : 0;
    const insetX = Math.floor(ry * 1.45) - flare;
    const insetZ = Math.floor(ry * 1.15) - flare;
    const rx0 = HALL_X0 - 3 + insetX;
    const rx1 = HALL_X1 + 3 - insetX;
    const rz0 = HALL_Z0 - 3 + insetZ;
    const rz1 = HALL_Z1 + 3 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 6 === 0 ? copperDark : (ry % 2 === 0 ? roofSlateAlt : roofSlate);
    const rKind = ry % 6 === 0 ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-establish twin brick-oven chimney shafts & hollow flues cleanly through roof layers
  for (const [cx0, cx1] of [[36, 58], [137, 159]]) {
    g.box(cx0 + 1, EAVES, 14, cx1 - 1, ROOF_TOP, 34, brickRed, 'ashlar');
    g.clearBox(cx0 + 7, EAVES, 20, cx0 + 15, CHIMNEY_TOP + 2, 28);
  }

  // Raised Vented Ridge Smoke Monitor (y = ROOF_TOP..MONITOR_TOP) with warm hearth updraft glow
  const monX0 = MID_X - 28;
  const monX1 = MID_X + 28;
  const monZ0 = 66;
  const monZ1 = 84;
  g.box(monX0, ROOF_TOP, monZ0, monX1, ROOF_TOP + 10, monZ1, shipwoodDark, 'timber');
  g.box(monX0 + 3, ROOF_TOP + 3, monZ0 + 1, monX1 - 3, ROOF_TOP + 8, monZ1 - 1, PAL.hearthGlow, 'emissive_glow');
  for (let vx = monX0 + 3; vx <= monX1 - 3; vx += 5) {
    g.box(vx, ROOF_TOP + 1, monZ0, vx + 1, ROOF_TOP + 10, monZ0, ironForged, 'metal');
    g.box(vx, ROOF_TOP + 1, monZ1, vx + 1, ROOF_TOP + 10, monZ1, ironForged, 'metal');
  }
  for (let my = 0; my <= MONITOR_TOP - (ROOF_TOP + 11); my += 1) {
    const gy = ROOF_TOP + 11 + my;
    const mz0 = monZ0 - 2 + my;
    const mz1 = monZ1 + 2 - my;
    if (mz0 > mz1) break;
    g.box(monX0 - 3, gy, mz0, monX1 + 3, gy, mz1, my % 2 === 0 ? copperHood : roofSlate, my % 2 === 0 ? 'metal' : 'tile');
  }
  g.box(monX0 - 3, ROOF_TOP + 23, 74, monX1 + 3, ROOF_TOP + 25, 76, brassTrim, 'metal');

  // Wrought-iron festival pennant crossbars on front (+Z) & side (-X/+X) facades (for 6 clothParts)
  for (const bx of [36, 67, 129, 160]) {
    g.box(bx - 4, EAVES - 8, HALL_Z1 + 1, bx + 4, EAVES - 8, HALL_Z1 + 5, ironForged, 'metal');
  }
  g.box(HALL_X0 - 5, EAVES - 10, 71, HALL_X0 - 1, EAVES - 10, 79, ironForged, 'metal');
  g.box(HALL_X1 + 1, EAVES - 10, 71, HALL_X1 + 5, EAVES - 10, 79, ironForged, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRotisserieSpitSubGrid() {
  // Rotating cast-iron spit rod + brass crank wheel + seared deep-sea fish roast (38 x 8 x 8)
  const rg = new VoxelCraftGrid(38, 8, 8, { voxelSizeMeters: VS });
  const ironForged = paint('metal', PAL.ironForged);
  const brassTrim = paint('metal', PAL.brassTrim);
  const roastSkin = paint('timber', PAL.brickWarm);
  const roastGold = paint('timber', PAL.shipwoodWarm);

  rg.box(0, 3, 3, 37, 4, 4, ironForged, 'metal');
  rg.box(34, 0, 1, 36, 7, 6, brassTrim, 'metal');
  rg.box(9, 1, 1, 28, 6, 6, roastSkin, 'timber');
  rg.box(13, 0, 2, 24, 7, 5, roastGold, 'timber');
  return rg;
}

function buildPantryGateSubGrid() {
  // Iron-strapped shipwood pantry delivery gate leaf (13 x 36 x 4)
  const gg = new VoxelCraftGrid(13, 36, 4, { voxelSizeMeters: VS });
  const shipwoodDark = paint('timber', PAL.shipwoodDark);
  const shipwoodMid = paint('timber', PAL.shipwoodMid);
  const ironForged = paint('metal', PAL.ironForged);

  gg.box(0, 0, 0, 12, 35, 3, shipwoodDark, 'timber');
  gg.box(1, 1, 0, 11, 34, 3, shipwoodMid, 'timber');
  gg.box(0, 0, 0, 1, 35, 3, ironForged, 'metal');
  gg.box(11, 0, 0, 12, 35, 3, ironForged, 'metal');
  gg.box(0, 6, 0, 12, 8, 3, ironForged, 'metal');
  gg.box(0, 19, 0, 12, 21, 3, ironForged, 'metal');
  gg.box(0, 31, 0, 12, 35, 3, ironForged, 'metal');
  return gg;
}

function buildKitchenSignSubGrid() {
  // Hanging hammered-copper fish-and-flame kitchen signboard (13 x 15 x 3)
  const sg = new VoxelCraftGrid(13, 15, 3, { voxelSizeMeters: VS });
  const ironForged = paint('metal', PAL.ironForged);
  const copperHood = paint('metal', PAL.copperHood);
  const brassTrim = paint('metal', PAL.brassTrim);

  sg.box(3, 11, 1, 3, 14, 1, ironForged, 'metal');
  sg.box(9, 11, 1, 9, 14, 1, ironForged, 'metal');
  sg.box(0, 0, 0, 12, 10, 2, ironForged, 'metal');
  sg.box(1, 1, 0, 11, 9, 2, copperHood, 'metal');
  // Embossed brass fish & flame crest
  sg.box(3, 3, 0, 8, 7, 2, brassTrim, 'metal');
  sg.box(9, 2, 0, 10, 8, 2, brassTrim, 'metal');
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
  handle.object3D.getObjectByName = (name) => {
    if (name === handle.object3D.name) return handle.object3D;
    return handle.object3D.children.find((c) => c && c.name === name) || null;
  };
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "live_seafood_holding_tank",
    closedShell: true,
    initialMass: 0,
    capacityL: 1002,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "live_seafood_holding_tank_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.9688,
          y: 1.0625,
          z: 3.7188,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.475,
      }),
      Object.freeze({
        id: "live_seafood_holding_tank_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.9688,
          y: 1.2125,
          z: 3.275,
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
    id: "live_seafood_holding_tank_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.9688,
      y: 1.3125,
      z: 3.7188,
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
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildKitchenStageGrid(paneRecords);

  const spitGrid = buildRotisserieSpitSubGrid();
  const gateGrid = buildPantryGateSubGrid();
  const signGrid = buildKitchenSignSubGrid();

  // Mandatory grid inspection before meshing
  effectiveCtx?.inspectGrid?.(g, 'root');
  effectiveCtx?.inspectGrid?.(spitGrid, SPIT_NODE);
  effectiveCtx?.inspectGrid?.(gateGrid, GATE_NODE);
  effectiveCtx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(36), toLocalY(EAVES - 18), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(67), toLocalY(EAVES - 18), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(129), toLocalY(EAVES - 18), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(160), toLocalY(EAVES - 18), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - 4.5), toLocalY(EAVES - 22), toLocalZ(75)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + 4.5), toLocalY(EAVES - 22), toLocalZ(75)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 2.7,
    }),
  ]);

  const handle = finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.24,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  // Attach 3 real separable movable child submeshes (zero double offset)
  attachKineticChild(
    handle,
    SPIT_NODE,
    spitGrid,
    [toLocalX(SPIT_GX), toLocalY(SPIT_GY), toLocalZ(SPIT_GZ)],
    [toLocalX(SPIT_GX), toLocalY(SPIT_GY + 4), toLocalZ(SPIT_GZ)],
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,10.25,9.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.614,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.242,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.614,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.242,"z":0,"hx":2.408,"hz":3.7125,"floorY":0,"ceiling":3.92},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.428,"z":0,"hx":2.222,"hz":3.7125,"floorY":0,"ceiling":3.92},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.242,"z":0,"hx":2.408,"hz":3.7125,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.428,"z":0,"hx":2.222,"hz":3.7125,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.7972,0,0],[1.0948,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.7972,4.1,0],[1.0948,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.242,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.428,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.242,4.1,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.428,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.614,"z":0,"hx":2.036,"hz":3.7125,"floorY":0,"ceiling":3.92},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.056,"z":0,"hx":2.594,"hz":3.7125,"floorY":0,"ceiling":3.92},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.614,"z":0,"hx":2.036,"hz":3.7125,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.056,"z":0,"hx":2.594,"hz":3.7125,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.3924,0,0],[0.4996,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.3924,4.1,0],[0.4996,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.614,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.056,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.614,4.1,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.056,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
