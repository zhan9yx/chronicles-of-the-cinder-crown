/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_open_flame_kitchen_stage.js
 * Phase 4 (Wave P4B08 Seat neon02) Building Upgrade:
 * `c9_fpt_open_flame_kitchen_stage` (露天烈火厨台 / Open-Flame Culinary Show Kitchen).
 *
 * Freeport Harbor Night-Market Open-Flame Culinary Show Pavilion (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded harbor basalt & warm limestone plinth with semi-open 3-bay shipwood culinary arcade (+Z),
 *   flanking diner wood tasting bar counters & stools, and SW dry-carved granite live-seafood holding
 *   tank (`waterLayout` v2: `live_seafood_holding_tank` + `seafood_tank_aerator_pour`).
 * - Central red-brick & cast-iron open-flame teppan griddle island with blazing ember bed (`emissive_glow`),
 *   suspended cantilevered hammered-copper exhaust hood, and twin rear red-brick seafood ovens with
 *   glowing fireboxes (`emissive_glow`) and true hollow vertical chimney flues.
 * - Watertight ventilated double-eave sea-slate shingle hipped roof with glowing ridge smoke monitor
 *   (`emissive_glow`), 14 recessed windbreak & clerestory windows (`glassPanes`), 6 crimson-and-saffron
 *   night-market banners (`clothParts`), and warm hanging arcade lanterns (`emissive_glow`).
 * - 3 real separable kinetic submeshes (zero double offset): `rotisserie_spit_wheel` (`mode: 'rotate'`),
 *   `pantry_delivery_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`), and `kitchen_lantern_sign` (`oscillate`).
 * - Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *   `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_open_flame_kitchen_stage';

const VS = 0.08;
const GRID_W = 152;
const GRID_H = 136;
const GRID_D = 128;

// Grounded occupied footprint envelope: X = 4..147 (11.52m), Z = 4..123 (9.60m)
const ENV_X0 = 4;
const ENV_X1 = 147;
const ENV_Z0 = 4;
const ENV_Z1 = 123;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 76.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 64.0

const GRADE = 0;
const FLOOR1 = 5;         // 0.40m culinary stage & diner terrace floor
const EAVES = 64;         // 5.12m double-eave arcade plate
const ROOF_TOP = 94;      // 7.52m main hipped roof ridge
const MONITOR_TOP = 114;  // 9.12m vented smoke monitor crest
const CHIMNEY_TOP = 126;  // 10.08m twin brick-oven chimney crowns

// Main Culinary Arcade Footprint
const HALL_X0 = 14;
const HALL_X1 = 137;
const HALL_Z0 = 18;
const HALL_Z1 = 98;
const MID_X = 76;

// SW Dry-Carved Granite Live-Seafood Holding Tank (`waterLayout` v2)
const TANK = Object.freeze({
  x0: 16,
  x1: 36,
  z0: 103,
  z1: 117,
  bottomVox: 7,
  rimVox: 13,
});

// Kinetic submesh anchor coordinates (voxel space)
const SPIT_NODE = 'rotisserie_spit_wheel';
const SPIT_GX = MID_X;
const SPIT_GY = FLOOR1 + 13; // 18 -> centered at y = 21 above griddle hearth
const SPIT_GZ = 62;

const GATE_NODE = 'pantry_delivery_gate_leaf';
const GATE_GX = 83;
const GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const GATE_GZ = HALL_Z0 - 1; // 17

const SIGN_NODE = 'kitchen_lantern_sign';
const SIGN_GX = 138;
const SIGN_GY = 38; // top of 12v sign meets iron bracket at y = 50
const SIGN_GZ = HALL_Z1 + 4; // 102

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
      boundsVoxels: Object.freeze({ x0: 57, x1: 94, y0: FLOOR1 + 1, y1: FLOOR1 + 40, z0: HALL_Z1 - 3, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_pantry_supply_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.60,
      boundsVoxels: Object.freeze({ x0: 66, x1: 85, y0: FLOOR1 + 1, y1: FLOOR1 + 29, z0: HALL_Z0, z1: HALL_Z0 + 3 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_flame_culinary_stage_hall',
      name: '港口明火展演厨台与食客品鉴廊',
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
    node: SPIT_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.9,
    pivot: Object.freeze([toLocalX(SPIT_GX), toLocalY(SPIT_GY + 3), toLocalZ(SPIT_GZ)]),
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
  category: 'culinary_pavilion',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_culinary_stage_arch',
      label: '露天烈火厨台前敞轩入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 12) }) }),
    }),
    Object.freeze({
      id: 'sock_open_flame_griddle',
      label: '中央深海铁板明火展演灶',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1 + 11), z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'sock_west_brick_seafood_oven',
      label: '红砖穹顶深海鱼烤窑',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 10), z: toLocalZ(28) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'sock_live_seafood_tank',
      label: '自由港活鲜海产暂养水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(TANK.rimVox), z: toLocalZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
    }),
    Object.freeze({
      id: 'sock_daily_catch_menu_board',
      label: '今日渔获与炙烤菜牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1 + 15), z: toLocalZ(HALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 14) }) }),
    }),
    Object.freeze({
      id: 'sock_pantry_gate_control',
      label: '后厨海产备料门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_rotisserie_spit_control',
      label: '烈火烤鱼转叉摇柄',
      part: SPIT_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 18), y: toLocalY(FLOOR1), z: toLocalZ(62) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 14), y: toLocalY(SPIT_GY + 3), z: toLocalZ(SPIT_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 20), y: toLocalY(FLOOR1), z: toLocalZ(64) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 18), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_open_flame_griddle',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_open_flame_griddle',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 11), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'station_west_brick_seafood_oven',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_west_brick_seafood_oven',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 10), toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'water_live_seafood_tank',
      kind: 'water',
      socket: 'sock_live_seafood_tank',
      at: Object.freeze([toLocalX(26), toLocalY(TANK.rimVox - 1), toLocalZ(110)]),
    }),
    Object.freeze({
      id: 'text_daily_catch_menu',
      kind: 'text',
      socket: 'sock_daily_catch_menu_board',
      at: Object.freeze([toLocalX(52), toLocalY(FLOOR1 + 15), toLocalZ(HALL_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_pantry_gate',
      kind: 'control',
      socket: 'sock_pantry_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_rotisserie_spit',
      kind: 'control',
      socket: 'sock_rotisserie_spit_control',
      node: SPIT_NODE,
      at: Object.freeze([toLocalX(SPIT_GX), toLocalY(SPIT_GY + 3), toLocalZ(SPIT_GZ)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (SW live-seafood saltwater holding tank + copper aerator spout)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'live_seafood_holding_tank',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TANK.x0), toLocalZ(TANK.z0)]),
        Object.freeze([toLocalX(TANK.x1 + 1), toLocalZ(TANK.z0)]),
        Object.freeze([toLocalX(TANK.x1 + 1), toLocalZ(TANK.z1 + 1)]),
        Object.freeze([toLocalX(TANK.x0), toLocalZ(TANK.z1 + 1)]),
      ]),
      bottomY: toLocalY(TANK.bottomVox),
      levelY: toLocalY(TANK.rimVox - 1),
      rimY: toLocalY(TANK.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'seafood_tank_aerator_pour',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(TANK.x0 + 2),
        toLocalY(TANK.rimVox + 7),
        toLocalZ(TANK.z0 + 7),
      ]),
      receiver: 'live_seafood_holding_tank',
      landingXZ: Object.freeze([
        toLocalX(TANK.x0 + 5),
        toLocalZ(TANK.z0 + 7),
      ]),
      widthM: 0.16,
    }),
  ]),
});

// =============================================================================
// WINDOW & WINDBREAK SCREEN HELPERS
// =============================================================================

function carveKitchenWindowZ(g, cx, y0, y1, wallZ, zSign, stoneMat, woodMat, copperMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 1, y0 - 2, faceZ - 1, cx + halfW + 1, y0 - 1, faceZ + zSign, stoneMat, 'ashlar');
  g.box(cx - halfW - 1, y1 + 1, faceZ - 1, cx + halfW + 1, y1 + 2, faceZ + zSign, copperMat, 'metal');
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
  const halfW = 6;
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 1, faceX + xSign, y0 - 1, cz + halfW + 1, stoneMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 1, faceX + xSign, y1 + 2, cz + halfW + 1, copperMat, 'metal');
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

  // =========================================================================
  // 1. GROUNDED HARBOR BASALT PLINTH & DINER TERRACE PAVING (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, floorStoneA, 'ashlar');
  // Central diner approach terrace cobbles (+Z)
  g.box(50, FLOOR1, HALL_Z1, 101, FLOOR1, ENV_Z1, floorStoneB, 'ashlar');
  // Low harbor-stone terrace curbs flanking East & West diner edges
  g.box(ENV_X0 + 2, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + 5, FLOOR1 + 6, ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X1 - 5, FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 6, ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X0 + 1, FLOOR1 + 7, HALL_Z1 + 1, ENV_X0 + 6, FLOOR1 + 7, ENV_Z1 - 2, limestoneWarm, 'ashlar');
  g.box(ENV_X1 - 6, FLOOR1 + 7, HALL_Z1 + 1, ENV_X1 - 1, FLOOR1 + 7, ENV_Z1 - 2, limestoneWarm, 'ashlar');

  // =========================================================================
  // 2. SEMI-OPEN 3-BAY SHIPWOOD & STONE CULINARY ARCADE SHELL
  // =========================================================================
  // North Rear Kitchen Wall (solid masonry with timber upper frame)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 32, HALL_Z0 + 3, limestoneShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 33, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, limestoneWarm, 'ashlar');
  // West (-X) & East (+X) Side Walls (solid lower wainscot + upper windbreak wall)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR1 + 16, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 17, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, limestoneWarm, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR1 + 16, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 17, HALL_Z0, HALL_X1, EAVES, HALL_Z1, limestoneWarm, 'ashlar');

  // South (+Z) Front Open 3-Bay Culinary Stage Facade:
  // Upper clerestory spandrel beam (y = FLOOR1 + 41..EAVES) + 4 heavy shipwood columns
  g.box(HALL_X0, FLOOR1 + 41, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, limestoneWarm, 'ashlar');
  g.box(HALL_X0 - 1, FLOOR1 + 39, HALL_Z1 - 3, HALL_X1 + 1, FLOOR1 + 42, HALL_Z1 + 1, shipwoodDark, 'timber');
  for (const cx of [16, 54, 97, 135]) {
    g.box(cx - 2, FLOOR1 + 1, HALL_Z1 - 3, cx + 2, FLOOR1 + 9, HALL_Z1 + 1, limestoneWarm, 'ashlar');
    g.box(cx - 2, FLOOR1 + 10, HALL_Z1 - 2, cx + 2, FLOOR1 + 40, HALL_Z1, shipwoodDark, 'timber');
    g.box(cx - 3, FLOOR1 + 38, HALL_Z1 - 3, cx + 3, FLOOR1 + 40, HALL_Z1 + 1, copperHood, 'metal');
    // Warm hanging night-market arcade lantern on each front column (`emissive_glow` 2x2x2)
    g.box(cx, FLOOR1 + 32, HALL_Z1 + 1, cx, FLOOR1 + 33, HALL_Z1 + 4, ironForged, 'metal');
    g.box(cx - 1, FLOOR1 + 29, HALL_Z1 + 3, cx + 1, FLOOR1 + 31, HALL_Z1 + 5, PAL.lanternWarm, 'emissive_glow');
    g.box(cx - 1, FLOOR1 + 28, HALL_Z1 + 3, cx + 1, FLOOR1 + 28, HALL_Z1 + 5, ironForged, 'metal');
  }
  // Iron signboard bracket on SE front column (for `kitchen_lantern_sign`)
  g.box(135, 50, HALL_Z1, SIGN_GX + 1, 51, SIGN_GZ + 2, ironForged, 'metal');

  // Flanking Diner Tasting Wood Bar Counters & Stools (West & East front bays)
  for (const [bx0, bx1] of [[20, 50], [101, 131]]) {
    g.box(bx0, FLOOR1 + 1, HALL_Z1 - 5, bx1, FLOOR1 + 10, HALL_Z1 - 1, brickRed, 'ashlar');
    g.box(bx0 - 1, FLOOR1 + 11, HALL_Z1 - 6, bx1 + 1, FLOOR1 + 12, HALL_Z1 + 2, shipwoodWarm, 'timber');
    // Diner wooden bar stools seated cleanly on front terrace
    for (let sx = bx0 + 4; sx <= bx1 - 4; sx += 10) {
      g.box(sx, FLOOR1 + 1, HALL_Z1 + 6, sx + 1, FLOOR1 + 7, HALL_Z1 + 7, shipwoodDark, 'timber');
      g.box(sx - 1, FLOOR1 + 8, HALL_Z1 + 5, sx + 2, FLOOR1 + 8, HALL_Z1 + 8, shipwoodMid, 'timber');
    }
  }

  // Corner rusticated pilasters & horizontal timber/copper belt courses
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 3, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 3],
    [HALL_X1 - 3, HALL_Z1 - 3],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 4, EAVES, qz + 4, limestoneShade, 'ashlar');
  }
  for (const [by, mat, kind] of [
    [FLOOR1 + 39, shipwoodDark, 'timber'],
    [EAVES - 2, shipwoodMid, 'timber'],
    [EAVES, copperDark, 'metal'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z0 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
  }

  // North Rear Pantry & Seafood Delivery Door (X = 66..85, y = 6..34 -> 1.60m x 2.32m)
  g.clearBox(66, FLOOR1 + 1, HALL_Z0 - 2, 85, FLOOR1 + 29, HALL_Z0 + 4);
  g.box(64, FLOOR1 + 1, HALL_Z0 - 1, 65, FLOOR1 + 30, HALL_Z0 + 1, limestoneWarm, 'ashlar');
  g.box(86, FLOOR1 + 1, HALL_Z0 - 1, 87, FLOOR1 + 30, HALL_Z0 + 1, limestoneWarm, 'ashlar');
  g.box(64, FLOOR1 + 30, HALL_Z0 - 1, 87, FLOOR1 + 31, HALL_Z0 + 1, copperHood, 'metal');

  // =========================================================================
  // 3. CENTRAL OPEN-FLAME IRON GRIDDLE & CANTILEVERED COPPER EXHAUST HOOD
  // =========================================================================
  // Red-brick & cast-iron culinary stage island (X = 56..95, Z = 54..70)
  g.box(56, FLOOR1 + 1, 54, 95, FLOOR1 + 10, 70, brickRed, 'ashlar');
  g.box(55, FLOOR1 + 11, 53, 96, FLOOR1 + 12, 71, ironForged, 'metal');
  // Recessed blazing open-flame ember hearth bed (`emissive_glow` 30x3x10)
  g.clearBox(61, FLOOR1 + 10, 57, 90, FLOOR1 + 12, 67);
  g.box(61, FLOOR1 + 10, 57, 90, FLOOR1 + 12, 67, PAL.hearthFlame, 'emissive_glow');
  g.box(65, FLOOR1 + 12, 59, 86, FLOOR1 + 13, 65, PAL.hearthGlow, 'emissive_glow');
  // Iron rotisserie stanchions flanking the glowing hearth (supporting `rotisserie_spit_wheel`)
  g.box(59, FLOOR1 + 12, 61, 61, FLOOR1 + 18, 63, ironForged, 'metal');
  g.box(90, FLOOR1 + 12, 61, 92, FLOOR1 + 18, 63, ironForged, 'metal');

  // Cantilevered Hammered-Copper & Brass Exhaust Hood suspended from roof trusses (y = 38..66)
  for (let hy = 0; hy <= 14; hy += 1) {
    const gy = 38 + hy;
    const insetX = Math.floor(hy * 1.1);
    const insetZ = Math.floor(hy * 0.45);
    const hx0 = 54 + insetX;
    const hx1 = 97 - insetX;
    const hz0 = 52 + insetZ;
    const hz1 = 72 - insetZ;
    const hMat = hy === 0 ? brassTrim : (hy % 3 === 0 ? copperDark : copperHood);
    g.box(hx0, gy, hz0, hx1, gy, hz1, hMat, 'metal');
  }
  // Central copper exhaust duct climbing into roof ridge monitor (y = 53..94)
  g.box(70, 53, 58, 82, ROOF_TOP, 66, copperDark, 'metal');
  // Overhead interior timber tie-beams anchoring the hood to East/West walls
  g.box(HALL_X0 + 2, 58, 56, HALL_X1 - 2, 61, 58, shipwoodDark, 'timber');
  g.box(HALL_X0 + 2, 58, 66, HALL_X1 - 2, 61, 68, shipwoodDark, 'timber');

  // =========================================================================
  // 4. TWIN REAR RED-BRICK SEAFOOD OVENS & HOLLOW CHIMNEY TOWERS
  // =========================================================================
  for (const [cx0, cx1] of [[28, 45], [106, 123]]) {
    const cz0 = 10;
    const cz1 = 27;
    const fcx0 = cx0 + 6;
    const fcx1 = cx0 + 11;
    const fcz0 = cz0 + 6;
    const fcz1 = cz0 + 11;
    // Lower red-brick vaulted oven breast & upper tapered chimney shaft
    g.box(cx0, FLOOR1 + 1, cz0, cx1, FLOOR1 + 34, cz1, brickWarm, 'ashlar');
    g.box(cx0 + 1, FLOOR1 + 35, cz0 + 1, cx1 - 1, CHIMNEY_TOP, cz1 - 1, brickRed, 'ashlar');
    for (let by = EAVES + 4; by <= CHIMNEY_TOP - 6; by += 12) {
      g.box(cx0, by, cz0, cx1, by + 1, cz1, ironForged, 'metal');
      g.box(cx0, by + 2, cz0, cx1, by + 2, cz1, brassTrim, 'metal');
    }
    // Flared copper-and-iron chimney crown
    g.box(cx0 - 1, CHIMNEY_TOP - 2, cz0 - 1, cx1 + 1, CHIMNEY_TOP, cz1 + 1, copperHood, 'metal');
    // Unobstructed hollow vertical smoke flue
    g.clearBox(fcx0, FLOOR1 + 2, fcz0, fcx1, CHIMNEY_TOP + 2, fcz1);
    // Blazing brick oven hearth opening facing South (+Z) into culinary stage
    g.clearBox(fcx0 - 1, FLOOR1 + 7, cz1 - 6, fcx1 + 1, FLOOR1 + 20, cz1 + 2);
    g.box(fcx0, FLOOR1 + 7, fcz0, fcx1, FLOOR1 + 11, fcz1, PAL.hearthFlame, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + 12, fcz0 + 1, fcx1 - 1, FLOOR1 + 14, fcz1 - 1, PAL.hearthGlow, 'emissive_glow');
  }

  // =========================================================================
  // 5. SW DRY-CARVED GRANITE LIVE-SEAFOOD HOLDING TANK (`waterLayout` v2)
  // =========================================================================
  g.box(TANK.x0 - 2, FLOOR1 + 1, TANK.z0 - 2, TANK.x1 + 2, TANK.rimVox, TANK.z1 + 2, limestoneWarm, 'ashlar');
  g.box(TANK.x0 - 3, FLOOR1 + 4, TANK.z0 - 3, TANK.x1 + 3, FLOOR1 + 5, TANK.z1 + 3, copperDark, 'metal');
  g.box(TANK.x0 - 3, TANK.rimVox - 1, TANK.z0 - 3, TANK.x1 + 3, TANK.rimVox, TANK.z1 + 3, copperHood, 'metal');
  g.clearBox(TANK.x0, TANK.bottomVox, TANK.z0, TANK.x1, TANK.rimVox + 2, TANK.z1);
  // Copper saltwater aerator standpipe & spout feeding `seafood_tank_aerator_pour`
  g.box(TANK.x0 - 2, FLOOR1 + 1, TANK.z0 + 6, TANK.x0, TANK.rimVox + 8, TANK.z0 + 8, copperHood, 'metal');
  g.box(TANK.x0, TANK.rimVox + 7, TANK.z0 + 6, TANK.x0 + 3, TANK.rimVox + 8, TANK.z0 + 8, brassTrim, 'metal');

  // =========================================================================
  // 6. FOUR-FACADE WINDBREAK GLASS SCREENS & CLERESTORY WINDOWS (14 PANES)
  // =========================================================================
  // South (+Z) upper clerestory windows above arcade beam (3 panes)
  for (const wx of [36, MID_X, 116]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 45, FLOOR1 + 55, HALL_Z1 - 1, 1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }
  // North (-Z) 1F prep windows (2 panes) + upper clerestory windows (3 panes)
  for (const wx of [54, 98]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 14, FLOOR1 + 28, HALL_Z0 + 1, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }
  for (const wx of [54, MID_X, 98]) {
    carveKitchenWindowZ(g, wx, FLOOR1 + 42, FLOOR1 + 54, HALL_Z0 + 1, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }
  // West (-X) & East (+X) side harbor-breeze windbreak glass screens (3 + 3 = 6 panes -> total 14)
  for (const wz of [36, 58, 80]) {
    carveWindbreakScreenX(g, HALL_X0 + 1, FLOOR1 + 19, FLOOR1 + 36, wz, -1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
    carveWindbreakScreenX(g, HALL_X1 - 1, FLOOR1 + 19, FLOOR1 + 36, wz, 1, limestoneWarm, shipwoodDark, copperHood, paneRecords);
  }

  // =========================================================================
  // 7. WATERTIGHT DOUBLE-EAVE SEA-SLATE ROOF & VENTED RIDGE SMOKE MONITOR
  // =========================================================================
  // Flared lower eaves overhang & pitched main hipped roof (y = EAVES..ROOF_TOP)
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const flare = ry < 4 ? 5 - ry : 0;
    const insetX = Math.floor(ry * 1.45) - flare;
    const insetZ = Math.floor(ry * 1.15) - flare;
    const rx0 = HALL_X0 - 2 + insetX;
    const rx1 = HALL_X1 + 2 - insetX;
    const rz0 = HALL_Z0 - 2 + insetZ;
    const rz1 = HALL_Z1 + 2 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 5 === 0 ? copperDark : (ry % 2 === 0 ? roofSlateAlt : roofSlate);
    const rKind = ry % 5 === 0 ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-establish twin brick-oven chimney shafts & hollow flues cleanly through roof layers
  for (const [cx0, cx1] of [[28, 45], [106, 123]]) {
    g.box(cx0 + 1, EAVES, 11, cx1 - 1, ROOF_TOP, 26, brickRed, 'ashlar');
    g.clearBox(cx0 + 6, EAVES, 16, cx0 + 11, CHIMNEY_TOP + 2, 21);
  }

  // Raised Vented Ridge Smoke Monitor (y = ROOF_TOP..MONITOR_TOP) with warm hearth updraft glow
  const monX0 = MID_X - 22;
  const monX1 = MID_X + 22;
  const monZ0 = 51;
  const monZ1 = 65;
  g.box(monX0, ROOF_TOP, monZ0, monX1, ROOF_TOP + 8, monZ1, shipwoodDark, 'timber');
  g.box(monX0 + 2, ROOF_TOP + 2, monZ0 + 1, monX1 - 2, ROOF_TOP + 6, monZ1 - 1, PAL.hearthGlow, 'emissive_glow');
  for (let vx = monX0 + 2; vx <= monX1 - 2; vx += 4) {
    g.box(vx, ROOF_TOP + 1, monZ0, vx + 1, ROOF_TOP + 8, monZ0, ironForged, 'metal');
    g.box(vx, ROOF_TOP + 1, monZ1, vx + 1, ROOF_TOP + 8, monZ1, ironForged, 'metal');
  }
  for (let my = 0; my <= MONITOR_TOP - (ROOF_TOP + 9); my += 1) {
    const gy = ROOF_TOP + 9 + my;
    const mz0 = monZ0 - 2 + my;
    const mz1 = monZ1 + 2 - my;
    if (mz0 > mz1) break;
    g.box(monX0 - 2, gy, mz0, monX1 + 2, gy, mz1, my % 2 === 0 ? copperHood : roofSlate, my % 2 === 0 ? 'metal' : 'tile');
  }
  g.box(monX0 - 2, ROOF_TOP + 18, 57, monX1 + 2, ROOF_TOP + 19, 59, brassTrim, 'metal');

  // Wrought-iron festival pennant crossbars on front (+Z) & side (-X/+X) facades (for 6 clothParts)
  for (const bx of [28, 52, 100, 124]) {
    g.box(bx - 3, EAVES - 6, HALL_Z1 + 1, bx + 3, EAVES - 6, HALL_Z1 + 4, ironForged, 'metal');
  }
  g.box(HALL_X0 - 4, EAVES - 8, 55, HALL_X0 - 1, EAVES - 8, 61, ironForged, 'metal');
  g.box(HALL_X1 + 1, EAVES - 8, 55, HALL_X1 + 4, EAVES - 8, 61, ironForged, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRotisserieSpitSubGrid() {
  // Rotating cast-iron spit rod + brass crank wheel + seared deep-sea fish roast (30 x 6 x 6)
  const rg = new VoxelCraftGrid(30, 6, 6, { voxelSizeMeters: VS });
  const ironForged = paint('metal', PAL.ironForged);
  const brassTrim = paint('metal', PAL.brassTrim);
  const roastSkin = paint('timber', PAL.brickWarm);
  const roastGold = paint('timber', PAL.shipwoodWarm);

  // Horizontal spit skewer rod centered at (y=2..3, z=2..3)
  rg.box(0, 2, 2, 29, 3, 3, ironForged, 'metal');
  // Brass drive wheel on right end
  rg.box(27, 0, 1, 28, 5, 4, brassTrim, 'metal');
  // Skewered roasted deep-sea fish body in center
  rg.box(7, 1, 1, 22, 4, 4, roastSkin, 'timber');
  rg.box(10, 0, 2, 19, 5, 3, roastGold, 'timber');
  return rg;
}

function buildPantryGateSubGrid() {
  // Iron-strapped shipwood pantry delivery gate leaf (10 x 28 x 3)
  const gg = new VoxelCraftGrid(10, 28, 3, { voxelSizeMeters: VS });
  const shipwoodDark = paint('timber', PAL.shipwoodDark);
  const shipwoodMid = paint('timber', PAL.shipwoodMid);
  const ironForged = paint('metal', PAL.ironForged);

  gg.box(0, 0, 0, 9, 27, 2, shipwoodDark, 'timber');
  gg.box(1, 1, 0, 8, 26, 2, shipwoodMid, 'timber');
  gg.box(0, 0, 0, 1, 27, 2, ironForged, 'metal');
  gg.box(8, 0, 0, 9, 27, 2, ironForged, 'metal');
  gg.box(0, 5, 0, 9, 6, 2, ironForged, 'metal');
  gg.box(0, 15, 0, 9, 16, 2, ironForged, 'metal');
  gg.box(0, 24, 0, 9, 27, 2, ironForged, 'metal');
  return gg;
}

function buildKitchenSignSubGrid() {
  // Hanging hammered-copper fish-and-flame kitchen signboard (10 x 12 x 2)
  const sg = new VoxelCraftGrid(10, 12, 2, { voxelSizeMeters: VS });
  const ironForged = paint('metal', PAL.ironForged);
  const copperHood = paint('metal', PAL.copperHood);
  const brassTrim = paint('metal', PAL.brassTrim);

  sg.box(2, 9, 0, 2, 11, 1, ironForged, 'metal');
  sg.box(7, 9, 0, 7, 11, 1, ironForged, 'metal');
  sg.box(0, 0, 0, 9, 8, 1, ironForged, 'metal');
  sg.box(1, 1, 0, 8, 7, 1, copperHood, 'metal');
  // Embossed brass fish & flame crest
  sg.box(2, 3, 0, 6, 5, 1, brassTrim, 'metal');
  sg.box(7, 2, 0, 7, 6, 1, brassTrim, 'metal');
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
  const g = buildKitchenStageGrid(paneRecords);

  const spitGrid = buildRotisserieSpitSubGrid();
  const gateGrid = buildPantryGateSubGrid();
  const signGrid = buildKitchenSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(spitGrid, SPIT_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(28), toLocalY(EAVES - 14), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(EAVES - 14), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(100), toLocalY(EAVES - 14), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(124), toLocalY(EAVES - 14), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - 3.5), toLocalY(EAVES - 17), toLocalZ(58)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + 3.5), toLocalY(EAVES - 17), toLocalZ(58)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerSaffron,
      amplitude: 0.08,
      phase: 2.7,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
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
    waterLayout,
  });

  // Attach 3 real separable movable child submeshes (zero double offset)
  attachKineticChild(
    handle,
    SPIT_NODE,
    spitGrid,
    [toLocalX(SPIT_GX), toLocalY(SPIT_GY), toLocalZ(SPIT_GZ)],
    [toLocalX(SPIT_GX), toLocalY(SPIT_GY + 3), toLocalZ(SPIT_GZ)],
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
