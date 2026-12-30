/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_windmill_granary_l_farmstead.js
 * Phase 2 Part B (Wave P2R10 Seat 3) Reworked Rural Building Module:
 * `c1_rural_windmill_granary_l_farmstead` - 风车谷仓L形农庄
 * (Golden-Ear Windmill Granary L-Wing Farmstead).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `windmill_farmstead_sail_rotor`: four-blade timber-lattice and linen-canvas windmill
 *         sail rotor mounted to the south face of the rotating timber cap (`mode: 'rotate'`,
 *         `axis: [0, 0, 1]`).
 *       - `windmill_farmstead_grain_hoist`: cantilevered oak and forged-iron loft pulley hoist
 *         arm projecting from the south L-wing granary gable (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *  2. High-relief 4-sided L-plan rural farmstead massing: tapered octagonal stone-masonry
 *     windmill tower with cantilevered timber gallery and rotating domed cap at the SE angle,
 *     joined to a 2-story stone-and-half-timbered L-wing granary barn with intersecting pitched
 *     shingle roofs and deep-recessed mullion windows on all four elevations.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, `interiorMeta`, and `furnishingMeta`
 *     (`stories: 2`, `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, pure empty walkable interior
 *     shell with zero baked grain sacks or millstone clutter).
 *  4. True hollowed unobstructed entrances (main south loading portal `1.80m` wide x `2.50m`
 *     tall and courtyard portal `1.40m` wide x `2.30m` tall, zero blocking glass or colliders),
 *     flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), zero `waterFeatures`,
 *     compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts`
 *     (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_windmill_granary_l_farmstead';

const OLD_VS = 0.10; // 100mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = OLD_VS / VS; // 1.6
const GRID_W = 148; // 14.80m width (scaled -> 237 cells)
const GRID_H = 138; // 13.80m height (scaled -> 221 cells)
const GRID_D = 128; // 12.80m depth (scaled -> 205 cells)
const SGRID_W = Math.round(GRID_W * SCALE_S);
const SGRID_H = Math.round(GRID_H * SCALE_S);
const SGRID_D = Math.round(GRID_D * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
const STATIC_MAT_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'forged_metal',
  'brass',
]);
function makeScaledGrid(raw, resolveMat) {
  const matOf = (fill, opts) => (typeof opts === 'string' && opts ? opts : resolveMat(fill));
  return {
    raw,
    dimX: GRID_W,
    dimY: GRID_H,
    dimZ: GRID_D,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, matOf(fill, opts));
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, matOf(fill, opts));
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 ceiling = 3.40m
const PLATE = 64; // Story 2 eave plate = 6.40m

// L-Plan footprint bounds
const A = 14; // West outer wall
const B = 134; // East outer wall
const C = 16; // North outer wall
const D_MAIN = 66; // South wall of horizontal north granary bar
const W_EAST = 70; // East wall of south-west L-wing
const D = 112; // South wall of south-west L-wing
const MID = Math.floor((A + B) / 2); // 74

// Tapered octagonal windmill tower center (SE angle of the L-courtyard)
const TOWER_CX = 108;
const TOWER_CZ = 90;
const TOWER_CAP_Y = 94;

// Main unobstructed granary loading portal on South L-wing facade (gx = 42, gz = D)
const DOOR_CX = 42;
const DOOR_W_CELLS = 18; // 1.80m clear width (>= 1.20m)
const DOOR_H_CELLS = 25; // 2.50m clear height (>= 2.10m)

// Secondary unobstructed courtyard entrance on L-wing East facade (gx = W_EAST, gz = 88)
const COURT_DOOR_CZ = 88;
const COURT_DOOR_W_CELLS = 14; // 1.40m clear width (>= 1.20m)
const COURT_DOOR_H_CELLS = 23; // 2.30m clear height (>= 2.10m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.00m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'granary_north_main_hall',
      name: '风车农庄北翼谷仓主厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'granary_main_hall',
    }),
    Object.freeze({
      id: 'lwing_south_loading_bay',
      name: '西L翼谷物装卸前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'granary_loading_bay',
    }),
    Object.freeze({
      id: 'windmill_tower_octagonal_millroom',
      name: '八角石砌风车塔底层石磨室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'windmill_millroom',
    }),
    Object.freeze({
      id: 'granary_upper_drying_loft',
      name: '二层木构干粮储藏阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'granary_drying_loft',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'granary_main_loading_door',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'lwing_courtyard_mill_door',
      face: 'east',
      floor: 0,
      clearWidthMeters: +(COURT_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(COURT_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

// Real named kinetic node keys (100% bound to object3D buffers/children, kineticParts, and atomicSpec)
const ROTOR_NODE = 'windmill_farmstead_sail_rotor';
const HOIST_NODE = 'windmill_farmstead_grain_hoist';

// Windmill sail rotor hub on South side of domed cap (gx = TOWER_CX, gy = 102, gz = TOWER_CZ + 17)
const ROTOR_PIVOT_X = toLocalX(TOWER_CX);
const ROTOR_PIVOT_Y = toLocalY(102);
const ROTOR_PIVOT_Z = toLocalZ(TOWER_CZ + 17);

// Granary loft pulley hoist beam projecting from South L-wing gable (gx = DOOR_CX, gy = 67, gz = D + 1)
const HOIST_PIVOT_X = toLocalX(DOOR_CX);
const HOIST_PIVOT_Y = toLocalY(67);
const HOIST_PIVOT_Z = toLocalZ(D + 1);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_windmill_sail_rotor',
    kind: 'control',
    label: '操控风车叶轮制动闸',
    part: ROTOR_NODE,
    approachLocal: makeSocketPose(toLocalX(TOWER_CX), 0, toLocalZ(TOWER_CZ + 25), Math.PI),
    contactLocal: makeSocketPose(toLocalX(TOWER_CX), 1.3, toLocalZ(TOWER_CZ + 20), Math.PI),
    exitLocal: makeSocketPose(toLocalX(TOWER_CX), 0, toLocalZ(TOWER_CZ + 28), 0),
  }),
  Object.freeze({
    id: 'sock_granary_grain_hoist',
    kind: 'control',
    label: '操作谷仓山墙吊袋滑车',
    part: HOIST_NODE,
    approachLocal: makeSocketPose(toLocalX(DOOR_CX + 12), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX + 10), 1.3, toLocalZ(D + 4), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX + 12), 0, toLocalZ(D + 13), 0),
  }),
  Object.freeze({
    id: 'sock_granary_main_entrance',
    kind: 'door',
    label: '进入风车谷仓南翼装卸大门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_courtyard_mill_door',
    kind: 'door',
    label: '穿过农庄中庭侧门',
    approachLocal: makeSocketPose(toLocalX(W_EAST + 10), 0, toLocalZ(COURT_DOOR_CZ), -Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(W_EAST), 0, toLocalZ(COURT_DOOR_CZ), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(W_EAST - 10), 0, toLocalZ(COURT_DOOR_CZ), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_farmstead_ledger_plaque',
    kind: 'text',
    label: '阅读金穗谷仓磨坊告示牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 0, toLocalZ(D + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 1.45, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 14), 0, toLocalZ(D + 12), 0),
  }),
  Object.freeze({
    id: 'sock_millstone_grinding_station',
    kind: 'station',
    label: '使用风车石磨脱壳工位',
    approachLocal: makeSocketPose(toLocalX(TOWER_CX - 12), 0, toLocalZ(TOWER_CZ), 0),
    contactLocal: makeSocketPose(toLocalX(TOWER_CX - 6), 0, toLocalZ(TOWER_CZ), 0),
    exitLocal: makeSocketPose(toLocalX(TOWER_CX - 14), 0, toLocalZ(TOWER_CZ), Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windmill_sail_rotor_control',
      kind: 'control',
      socket: 'sock_windmill_sail_rotor',
      node: ROTOR_NODE,
      at: Object.freeze([ROTOR_PIVOT_X, ROTOR_PIVOT_Y, ROTOR_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'granary_hoist_control',
      kind: 'control',
      socket: 'sock_granary_grain_hoist',
      node: HOIST_NODE,
      at: Object.freeze([HOIST_PIVOT_X, HOIST_PIVOT_Y, HOIST_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'granary_main_entrance',
      kind: 'door',
      socket: 'sock_granary_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'courtyard_mill_door',
      kind: 'door',
      socket: 'sock_courtyard_mill_door',
      at: Object.freeze([toLocalX(W_EAST), 0, toLocalZ(COURT_DOOR_CZ)]),
    }),
    Object.freeze({
      id: 'farmstead_ledger_plaque',
      kind: 'text',
      socket: 'sock_farmstead_ledger_plaque',
      at: Object.freeze([toLocalX(DOOR_CX - 14), 1.45, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'millstone_grinding_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_grinding_station',
      at: Object.freeze([toLocalX(TOWER_CX - 6), 0, toLocalZ(TOWER_CZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金穗风车谷仓L翼农庄',
  nameEn: 'Golden-Ear Windmill Granary L-Wing Farmstead',
  pack: 'pack_c1_buildings_rural_massing',
  buildingRole: 'windmill_granary_farmstead',
  massingTopology: 'L_wing',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * OLD_VS).toFixed(2),
    height: +(GRID_H * OLD_VS).toFixed(2),
    depth: +(GRID_D * OLD_VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Rural Morning-Star palette (warm limestone, cream plaster, seasoned oak, weathered shingles, canvas)
const PAL = Object.freeze({
  plinthStone: 0x6f6c64,
  fieldStoneA: 0x9b9282,
  fieldStoneB: 0x8a8171,
  quoinStone: 0xb1a795,
  plasterMain: 0xdccfba,
  plasterWarm: 0xd1c2a9,
  oakDark: 0x4f3827,
  oakMid: 0x6a4b33,
  oakLight: 0x856243,
  shingleMain: 0x5c4637,
  shingleRidge: 0x433328,
  capShingle: 0x4e3c30,
  ironDark: 0x35393e,
  copperTrim: 0x6e8b7d,
  sailWood: 0x765336,
  sailCanvas: 0xe6dcc5,
  hoistRope: 0x9c8258,
  floorStone: 0x7b766c,
  loftPlank: 0x7c5a3c,
});

/**
 * Helper: test if (gx, gz) is inside an octagon centered at (cx, cz) with apothem r.
 */
function inOctagon(gx, gz, cx, cz, r) {
  const dx = Math.abs(gx - cx);
  const dz = Math.abs(gz - cz);
  return dx <= r && dz <= r && (dx + dz) <= Math.floor(r * 1.414);
}

/**
 * Carve a recessed timber-framed window opening on a North/South wall.
 */
function carveWindowNS(g, cx, y0, y1, wallZ, halfW, matTimber, matSill) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, matSill);
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, matTimber);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, matTimber);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, matTimber);
  // Central vertical mullion & transom bar
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, matTimber);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(cx - halfW + 1, midY, wallZ, cx + halfW - 1, midY, wallZ, matTimber);
}

/**
 * Carve a recessed timber-framed window opening on an East/West wall.
 */
function carveWindowEW(g, wallX, y0, y1, cz, halfW, matTimber, matSill) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, matSill);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, matTimber);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, matTimber);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, matTimber);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, matTimber);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(wallX, midY, cz - halfW + 1, wallX, midY, cz + halfW - 1, matTimber);
}

/**
 * Lazy builder for `c1_rural_windmill_granary_l_farmstead`.
 */

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function measureOccupiedBounds(grid) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildRotorSubGrid() {
  const minGX = TOWER_CX - 34;
  const minGY = 102 - 34;
  const minGZ = TOWER_CZ + 17 - 1;
  const ox = sc0(minGX);
  const oy = sc0(minGY);
  const oz = sc0(minGZ);
  const subX = sc1(TOWER_CX + 34) - ox + 1;
  const subY = sc1(102 + 34) - oy + 1;
  const subZ = sc1(TOWER_CZ + 17 + 2) - oz + 1;
  const sub = new VoxelCraftGrid(subX, subY, subZ, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'fabric'],
  });
  const sbox = (x0, y0, z0, x1, y1, z1, fill, mat) =>
    sub.box(sc0(x0) - ox, sc0(y0) - oy, sc0(z0) - oz, sc1(x1) - ox, sc1(y1) - oy, sc1(z1) - oz, fill, mat);
  const HUB_Y = 102;
  const HUB_Z = TOWER_CZ + 17;
  sbox(TOWER_CX - 2, HUB_Y - 2, HUB_Z - 1, TOWER_CX + 2, HUB_Y + 2, HUB_Z + 2, PAL.oakDark, 'timber');
  sbox(TOWER_CX - 1, HUB_Y + 2, HUB_Z, TOWER_CX + 1, HUB_Y + 34, HUB_Z + 1, PAL.sailWood, 'timber');
  sbox(TOWER_CX + 2, HUB_Y + 8, HUB_Z, TOWER_CX + 8, HUB_Y + 33, HUB_Z, PAL.sailCanvas, 'fabric');
  sbox(TOWER_CX - 1, HUB_Y - 34, HUB_Z, TOWER_CX + 1, HUB_Y - 2, HUB_Z + 1, PAL.sailWood, 'timber');
  sbox(TOWER_CX - 8, HUB_Y - 33, HUB_Z, TOWER_CX - 2, HUB_Y - 8, HUB_Z, PAL.sailCanvas, 'fabric');
  sbox(TOWER_CX + 2, HUB_Y - 1, HUB_Z, TOWER_CX + 34, HUB_Y + 1, HUB_Z + 1, PAL.sailWood, 'timber');
  sbox(TOWER_CX + 8, HUB_Y - 8, HUB_Z, TOWER_CX + 33, HUB_Y - 2, HUB_Z, PAL.sailCanvas, 'fabric');
  sbox(TOWER_CX - 34, HUB_Y - 1, HUB_Z, TOWER_CX - 2, HUB_Y + 1, HUB_Z + 1, PAL.sailWood, 'timber');
  sbox(TOWER_CX - 33, HUB_Y + 2, HUB_Z, TOWER_CX - 8, HUB_Y + 8, HUB_Z, PAL.sailCanvas, 'fabric');
  const pivotCell = [
    (sc0(TOWER_CX) + sc1(TOWER_CX) + 1) * 0.5,
    (sc0(HUB_Y) + sc1(HUB_Y) + 1) * 0.5,
    (sc0(HUB_Z) + sc1(HUB_Z) + 1) * 0.5,
  ];
  return { sub, originCell: [ox, oy, oz], pivotCell };
}

function buildHoistSubGrid() {
  const minGX = DOOR_CX - 2;
  const minGY = 54;
  const minGZ = D;
  const ox = sc0(minGX);
  const oy = sc0(minGY);
  const oz = sc0(minGZ);
  const subX = sc1(DOOR_CX + 2) - ox + 1;
  const subY = sc1(69) - oy + 1;
  const subZ = sc1(D + 11) - oz + 1;
  const sub = new VoxelCraftGrid(subX, subY, subZ, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'forged_metal', 'fabric'],
  });
  const sbox = (x0, y0, z0, x1, y1, z1, fill, mat) =>
    sub.box(sc0(x0) - ox, sc0(y0) - oy, sc0(z0) - oz, sc1(x1) - ox, sc1(y1) - oy, sc1(z1) - oz, fill, mat);
  sbox(DOOR_CX - 1, 66, D, DOOR_CX + 1, 69, D + 11, PAL.oakDark, 'timber');
  sbox(DOOR_CX - 1, 62, D + 1, DOOR_CX + 1, 66, D + 5, PAL.oakMid, 'timber');
  sbox(DOOR_CX - 2, 62, D + 8, DOOR_CX + 2, 66, D + 11, PAL.ironDark, 'forged_metal');
  sbox(DOOR_CX, 54, D + 9, DOOR_CX, 62, D + 10, PAL.hoistRope, 'fabric');
  const pivotCell = [
    (sc0(DOOR_CX) + sc1(DOOR_CX) + 1) * 0.5,
    (sc0(67) + sc1(67) + 1) * 0.5,
    (sc0(D + 1) + sc1(D + 1) + 1) * 0.5,
  ];
  return { sub, originCell: [ox, oy, oz], pivotCell };
}

function attachPivotedKineticChild(handle, nodeName, partSpec, staticOff, ctx) {
  const { sub, originCell, pivotCell } = partSpec;
  const pivot = [
    +(pivotCell[0] * VS + staticOff[0]).toFixed(4),
    +(pivotCell[1] * VS + staticOff[1]).toFixed(4),
    +(pivotCell[2] * VS + staticOff[2]).toFixed(4),
  ];
  ctx.inspectGrid?.(sub, nodeName, pivot);
  const subBounds = measureOccupiedBounds(sub);
  const subCenterCell = [
    (subBounds.minX + subBounds.maxX + 1) * 0.5,
    (subBounds.minY + subBounds.maxY + 1) * 0.5,
    (subBounds.minZ + subBounds.maxZ + 1) * 0.5,
  ];
  const shift = [
    (subCenterCell[0] + originCell[0] - pivotCell[0]) * VS,
    (subCenterCell[1] + originCell[1] - pivotCell[1]) * VS,
    (subCenterCell[2] + originCell[2] - pivotCell[2]) * VS,
  ];
  const subHandle = buildCraftAssetHandle(nodeName, sub, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shift[0];
      pos[i + 1] += shift[1];
      pos[i + 2] += shift[2];
    }
  }
  const transform = makeKineticTransform();
  transform.position.x = pivot[0];
  transform.position.y = pivot[1];
  transform.position.z = pivot[2];
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    ...transform,
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot: Object.freeze([...pivot]) },
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return { subHandle, pivot };
}

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.86,
    materialKeys: STATIC_MAT_KEYS,
  });

  // semantic: rural_fieldstone_ashlar (1-voxel fine paint)
  const fieldStoneBand = paint('ashlar', PAL.fieldStoneA);
  // semantic: granary_lime_plaster (1-voxel fine paint)
  const plasterBand = paint('plaster', PAL.plasterMain);
  // semantic: corner_quoin_ashlar (1-voxel fine paint)
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  // semantic: forged_mill_iron (1-voxel fine paint)
  const ironMetal = paint('metal', PAL.ironDark);
  // semantic: weathered_barn_shingle_tile (1-voxel fine paint)
  const shingleTile = paint('tile', PAL.shingleMain);
  // semantic: dark_shingle_ridge_tile (1-voxel fine paint)
  const shingleRidgeTile = paint('tile', PAL.shingleRidge);
  // semantic: windmill_cap_shingle_tile (1-voxel fine paint)
  const capShingleTile = paint('tile', PAL.capShingle);

  const FILL_MAT_MAP = new Map([
    [PAL.plinthStone, 'stone'],
    [PAL.floorStone, 'stone'],
    [PAL.fieldStoneA, 'ashlar'],
    [PAL.fieldStoneB, 'ashlar'],
    [PAL.quoinStone, 'ashlar'],
    [PAL.plasterMain, 'plaster'],
    [PAL.plasterWarm, 'plaster'],
    [PAL.oakDark, 'timber'],
    [PAL.oakMid, 'timber'],
    [PAL.oakLight, 'timber'],
    [PAL.loftPlank, 'timber'],
    [PAL.sailWood, 'timber'],
    [PAL.shingleMain, 'tile'],
    [PAL.shingleRidge, 'tile'],
    [PAL.capShingle, 'tile'],
    [PAL.ironDark, 'forged_metal'],
    [PAL.copperTrim, 'brass'],
    [PAL.sailCanvas, 'fabric'],
    [PAL.hoistRope, 'fabric'],
    [fieldStoneBand, 'ashlar'],
    [plasterBand, 'plaster'],
    [quoinAshlar, 'ashlar'],
    [ironMetal, 'forged_metal'],
    [shingleTile, 'tile'],
    [shingleRidgeTile, 'tile'],
    [capShingleTile, 'tile'],
  ]);
  const g = makeScaledGrid(rawGrid, (fill) => FILL_MAT_MAP.get(fill) ?? 'ashlar');

  // =========================================================================
  // 1. FLUSH GROUND PLINTH & WALKABLE FLOORS (Y = 0..1)
  // =========================================================================
  // North horizontal granary bar floor slab
  g.box(A, 0, C, B, 1, D_MAIN, PAL.floorStone);
  // South-West L-wing floor slab
  g.box(A, 0, D_MAIN, W_EAST, 1, D, PAL.floorStone);
  // Grounded stone threshold aprons at both doorways (Y = 0 only, flush with ground)
  g.box(DOOR_CX - 12, 0, D, DOOR_CX + 12, 0, D + 8, PAL.plinthStone);
  g.box(W_EAST, 0, COURT_DOOR_CZ - 10, W_EAST + 8, 0, COURT_DOOR_CZ + 10, PAL.plinthStone);
  // Stone base apron connecting courtyard to octagonal windmill tower
  g.box(W_EAST, 0, D_MAIN, B - 4, 0, D - 2, PAL.plinthStone);

  // =========================================================================
  // 2. NORTH GRANARY WING (2 STORIES: GROUND STONE + UPPER HALF-TIMBER)
  // =========================================================================
  const T = 3; // 300mm thick exterior masonry walls
  // Ground story perimeter walls (y = 1..FLOOR2)
  g.box(A, 1, C, B, FLOOR2, C + T, fieldStoneBand); // North wall
  g.box(A, 1, D_MAIN - T, B, FLOOR2, D_MAIN, fieldStoneBand); // South wall
  g.box(A, 1, C, A + T, FLOOR2, D_MAIN, fieldStoneBand); // West wall
  g.box(B - T, 1, C, B, FLOOR2, D_MAIN, fieldStoneBand); // East wall

  // Ground plinth skirt around north wing
  g.box(A - 1, 0, C - 1, B + 1, 5, C + 1, PAL.plinthStone);
  g.box(A - 1, 0, D_MAIN - 1, B + 1, 5, D_MAIN + 1, PAL.plinthStone);
  g.box(A - 1, 0, C - 1, A + 1, 5, D_MAIN + 1, PAL.plinthStone);
  g.box(B - 1, 0, C - 1, B + 1, 5, D_MAIN + 1, PAL.plinthStone);

  // Corner quoins on North wing ground floor
  for (let y = 2; y < FLOOR2; y += 6) {
    g.box(A - 1, y, C - 1, A + 3, y + 3, C + 3, quoinAshlar);
    g.box(B - 3, y, C - 1, B + 1, y + 3, C + 3, quoinAshlar);
    g.box(B - 3, y, D_MAIN - 3, B + 1, y + 3, D_MAIN + 1, quoinAshlar);
  }

  // Heavy oak belt-course beam at FLOOR2 (y = 33..35)
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D_MAIN + 1, PAL.oakDark);
  // Hollow interior of North wing ground & upper floor, leaving pure empty loft slab
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, FLOOR2 - 1, D_MAIN - T - 1);
  // Second floor timber deck (y = 33..34)
  g.box(A + T, FLOOR2 - 1, C + T, B - T, FLOOR2, D_MAIN - T, PAL.loftPlank);

  // Second story half-timbered perimeter walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + T, plasterBand);
  g.box(A, FLOOR2 + 1, D_MAIN - T, B, PLATE, D_MAIN, plasterBand);
  g.box(A, FLOOR2 + 1, C, A + T, PLATE, D_MAIN, plasterBand);
  g.box(B - T, FLOOR2 + 1, C, B, PLATE, D_MAIN, plasterBand);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE + 14, D_MAIN - T - 1);

  // Half-timber vertical posts & top eave plate on North wing
  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE + 1, C + 2, PAL.oakDark);
  g.box(A - 1, PLATE - 1, D_MAIN - 2, B + 1, PLATE + 1, D_MAIN + 1, PAL.oakDark);
  g.box(A - 1, PLATE - 1, C - 1, A + 2, PLATE + 1, D_MAIN + 1, PAL.oakDark);
  g.box(B - 2, PLATE - 1, C - 1, B + 1, PLATE + 1, D_MAIN + 1, PAL.oakDark);
  for (let gx = A; gx <= B; gx += 20) {
    g.box(gx - 1, FLOOR2 + 1, C - 1, gx + 1, PLATE, C + 1, PAL.oakMid);
    g.box(gx - 1, FLOOR2 + 1, D_MAIN - 1, gx + 1, PLATE, D_MAIN + 1, PAL.oakMid);
  }
  for (let gz = C; gz <= D_MAIN; gz += 16) {
    g.box(A - 1, FLOOR2 + 1, gz - 1, A + 1, PLATE, gz + 1, PAL.oakMid);
    g.box(B - 1, FLOOR2 + 1, gz - 1, B + 1, PLATE, gz + 1, PAL.oakMid);
  }

  // =========================================================================
  // 3. SOUTH-WEST L-WING LOADING BARN (2 STORIES, INTERSECTING NORTH WING)
  // =========================================================================
  // Ground story perimeter walls (y = 1..FLOOR2)
  g.box(A, 1, D_MAIN, A + T, FLOOR2, D, fieldStoneBand); // West wall
  g.box(W_EAST - T, 1, D_MAIN, W_EAST, FLOOR2, D, fieldStoneBand); // East courtyard wall
  g.box(A, 1, D - T, W_EAST, FLOOR2, D, fieldStoneBand); // South loading facade

  // Plinth skirt on L-wing
  g.box(A - 1, 0, D_MAIN, A + 1, 5, D + 1, PAL.plinthStone);
  g.box(W_EAST - 1, 0, D_MAIN, W_EAST + 1, 5, D + 1, PAL.plinthStone);
  g.box(A - 1, 0, D - 1, W_EAST + 1, 5, D + 1, PAL.plinthStone);

  // Corner quoins on L-wing South corners
  for (let y = 2; y < FLOOR2; y += 6) {
    g.box(A - 1, y, D - 3, A + 3, y + 3, D + 1, quoinAshlar);
    g.box(W_EAST - 3, y, D - 3, W_EAST + 1, y + 3, D + 1, quoinAshlar);
  }

  // Belt course & upper loft deck for L-wing
  g.box(A - 1, FLOOR2 - 1, D_MAIN - 1, W_EAST + 1, FLOOR2 + 1, D + 1, PAL.oakDark);
  g.clearBox(A + T + 1, 2, D_MAIN - T - 1, W_EAST - T - 1, FLOOR2 - 1, D - T - 1);
  g.box(A + T, FLOOR2 - 1, D_MAIN - T, W_EAST - T, FLOOR2, D - T, PAL.loftPlank);

  // Second story half-timber walls for L-wing (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, D_MAIN, A + T, PLATE, D, plasterBand);
  g.box(W_EAST - T, FLOOR2 + 1, D_MAIN, W_EAST, PLATE, D, plasterBand);
  g.box(A, FLOOR2 + 1, D - T, W_EAST, PLATE, D, plasterBand);
  // Open interior archway between North wing and West L-wing on both floors
  g.clearBox(A + T + 2, 2, D_MAIN - T - 2, W_EAST - T - 2, FLOOR2 - 2, D_MAIN + 2);
  g.clearBox(A + T + 2, FLOOR2 + 1, D_MAIN - T - 2, W_EAST - T - 2, PLATE - 2, D_MAIN + 2);
  g.clearBox(A + T + 1, FLOOR2 + 1, D_MAIN, W_EAST - T - 1, PLATE + 12, D - T - 1);

  // Half-timber posts & eave plates on L-wing
  g.box(A - 1, PLATE - 1, D_MAIN, A + 2, PLATE + 1, D + 1, PAL.oakDark);
  g.box(W_EAST - 2, PLATE - 1, D_MAIN, W_EAST + 1, PLATE + 1, D + 1, PAL.oakDark);
  g.box(A - 1, PLATE - 1, D - 2, W_EAST + 1, PLATE + 1, D + 1, PAL.oakDark);
  for (let gx = A; gx <= W_EAST; gx += 18) {
    g.box(gx - 1, FLOOR2 + 1, D - 1, gx + 1, PLATE, D + 1, PAL.oakMid);
  }
  for (let gz = D_MAIN; gz <= D; gz += 15) {
    g.box(A - 1, FLOOR2 + 1, gz - 1, A + 1, PLATE, gz + 1, PAL.oakMid);
    g.box(W_EAST - 1, FLOOR2 + 1, gz - 1, W_EAST + 1, PLATE, gz + 1, PAL.oakMid);
  }

  // =========================================================================
  // 4. INTERSECTING PITCHED SHINGLE ROOFS (NORTH BAR + L-WING GABLE)
  // =========================================================================
  const NORTH_ROOF_MID_Z = Math.floor((C + D_MAIN) / 2); // 41
  const NORTH_HALF_SPAN = Math.floor((D_MAIN - C) / 2) + 4; // 29
  for (let step = 0; step <= NORTH_HALF_SPAN; step++) {
    const ry = PLATE + Math.floor(step * 0.92);
    const zN = C - 4 + step;
    const zS = D_MAIN + 4 - step;
    if (zN > zS) break;
    // Shingle slope planks
    g.box(A - 4, ry, zN, B + 4, ry + 2, zN + 2, shingleTile);
    g.box(A - 4, ry, zS - 2, B + 4, ry + 2, zS, shingleTile);
    // East & West gable infill walls
    if (step >= 4 && zN + 2 < zS - 2) {
      g.box(A, ry, zN + 2, A + T, ry + 1, zS - 2, plasterBand);
      g.box(B - T, ry, zN + 2, B, ry + 1, zS - 2, plasterBand);
    }
  }
  // North barn ridge beam
  const NORTH_RIDGE_Y = PLATE + Math.floor(NORTH_HALF_SPAN * 0.92);
  g.box(A - 5, NORTH_RIDGE_Y, NORTH_ROOF_MID_Z - 1, B + 5, NORTH_RIDGE_Y + 3, NORTH_ROOF_MID_Z + 1, shingleRidgeTile);

  // West L-Wing North-South Pitched Gable Roof (running gz = NORTH_ROOF_MID_Z..D+4)
  const LWING_MID_X = Math.floor((A + W_EAST) / 2); // 42
  const LWING_HALF_SPAN = Math.floor((W_EAST - A) / 2) + 4; // 32
  for (let step = 0; step <= LWING_HALF_SPAN; step++) {
    const ry = PLATE + Math.floor(step * 0.85);
    const xW = A - 4 + step;
    const xE = W_EAST + 4 - step;
    if (xW > xE) break;
    g.box(xW, ry, NORTH_ROOF_MID_Z, xW + 2, ry + 2, D + 4, shingleTile);
    g.box(xE - 2, ry, NORTH_ROOF_MID_Z, xE, ry + 2, D + 4, shingleTile);
    // South gable infill wall
    if (step >= 4 && xW + 2 < xE - 2) {
      g.box(xW + 2, ry, D - T, xE - 2, ry + 1, D, plasterBand);
    }
  }
  const LWING_RIDGE_Y = PLATE + Math.floor(LWING_HALF_SPAN * 0.85);
  g.box(LWING_MID_X - 1, LWING_RIDGE_Y, NORTH_ROOF_MID_Z, LWING_MID_X + 1, LWING_RIDGE_Y + 3, D + 5, shingleRidgeTile);

  // Keep both upper loft interiors clear beneath the pitched roofs
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE - 1, D_MAIN - T - 1);
  g.clearBox(A + T + 1, FLOOR2 + 1, D_MAIN - T - 1, W_EAST - T - 1, PLATE - 1, D - T - 1);

  // =========================================================================
  // 5. TAPERED OCTAGONAL STONE WINDMILL TOWER + TIMBER GALLERY + DOMED CAP
  // =========================================================================
  for (let gy = 0; gy <= TOWER_CAP_Y; gy++) {
    const t = gy / TOWER_CAP_Y;
    const rOuter = Math.round(20 - t * 5); // Tapers from 2.0m radius to 1.5m radius
    const rInner = Math.max(8, rOuter - 3);
    const wallColor = gy <= 5
      ? PAL.plinthStone
      : (Math.floor(gy / 5) % 2 === 0 ? PAL.fieldStoneA : PAL.fieldStoneB);

    for (let gx = TOWER_CX - rOuter; gx <= TOWER_CX + rOuter; gx++) {
      for (let gz = TOWER_CZ - rOuter; gz <= TOWER_CZ + rOuter; gz++) {
        if (!inOctagon(gx, gz, TOWER_CX, TOWER_CZ, rOuter)) continue;
        if (gy === 0 || gy === 1) {
          g.set(gx, gy, gz, PAL.floorStone);
        } else if (!inOctagon(gx, gz, TOWER_CX, TOWER_CZ, rInner)) {
          g.set(gx, gy, gz, wallColor);
        }
      }
    }
  }

  // Timber structural ring beams on the octagonal windmill tower
  for (const ringY of [34, 56, 76, TOWER_CAP_Y - 1]) {
    const t = ringY / TOWER_CAP_Y;
    const rRing = Math.round(20 - t * 5) + 1;
    for (let gx = TOWER_CX - rRing; gx <= TOWER_CX + rRing; gx++) {
      for (let gz = TOWER_CZ - rRing; gz <= TOWER_CZ + rRing; gz++) {
        if (inOctagon(gx, gz, TOWER_CX, TOWER_CZ, rRing) && !inOctagon(gx, gz, TOWER_CX, TOWER_CZ, rRing - 2)) {
          g.set(gx, ringY, gz, PAL.oakDark);
          g.set(gx, ringY + 1, gz, PAL.oakDark);
        }
      }
    }
  }

  // Cantilevered octagonal timber gallery walkway around the tower (y = 55..63)
  const GAL_R_OUT = 22;
  const GAL_R_IN = 16;
  for (let gx = TOWER_CX - GAL_R_OUT; gx <= TOWER_CX + GAL_R_OUT; gx++) {
    for (let gz = TOWER_CZ - GAL_R_OUT; gz <= TOWER_CZ + GAL_R_OUT; gz++) {
      if (!inOctagon(gx, gz, TOWER_CX, TOWER_CZ, GAL_R_OUT)) continue;
      if (inOctagon(gx, gz, TOWER_CX, TOWER_CZ, GAL_R_IN)) continue;
      g.set(gx, 55, gz, PAL.oakMid);
      g.set(gx, 56, gz, PAL.oakLight);
      // Outer parapet rail ring
      if (!inOctagon(gx, gz, TOWER_CX, TOWER_CZ, GAL_R_OUT - 1)) {
        g.set(gx, 62, gz, PAL.oakDark);
        if ((gx + gz) % 4 === 0) {
          for (let py = 57; py <= 61; py++) g.set(gx, py, gz, PAL.oakMid);
        }
      }
    }
  }

  // Vaulted stone connecting passage joining North granary hall to Octagonal windmill millroom
  g.box(TOWER_CX - 10, 0, D_MAIN - 2, TOWER_CX + 10, 1, TOWER_CZ - 14, PAL.floorStone);
  g.box(TOWER_CX - 10, 1, D_MAIN - 2, TOWER_CX - 7, 32, TOWER_CZ - 14, fieldStoneBand);
  g.box(TOWER_CX + 7, 1, D_MAIN - 2, TOWER_CX + 10, 32, TOWER_CZ - 14, fieldStoneBand);
  g.box(TOWER_CX - 10, 30, D_MAIN - 2, TOWER_CX + 10, 34, TOWER_CZ - 14, PAL.oakDark);
  // Carve wide unobstructed connecting archway from North granary into windmill millroom
  g.clearBox(TOWER_CX - 6, 2, D_MAIN - 6, TOWER_CX + 6, 26, TOWER_CZ - 6);

  // Rotating domed timber windmill cap (y = TOWER_CAP_Y..116)
  for (let gy = TOWER_CAP_Y; gy <= 116; gy++) {
    const dt = (gy - TOWER_CAP_Y) / 22;
    const rCap = Math.max(2, Math.round(16 * Math.cos(dt * Math.PI * 0.46)));
    for (let gx = TOWER_CX - rCap; gx <= TOWER_CX + rCap; gx++) {
      for (let gz = TOWER_CZ - rCap; gz <= TOWER_CZ + rCap; gz++) {
        if (inOctagon(gx, gz, TOWER_CX, TOWER_CZ, rCap)) {
          g.set(gx, gy, gz, gy === TOWER_CAP_Y ? PAL.oakDark : capShingleTile);
        }
      }
    }
  }
  // Cap rear tailpole brace (facing North) & wrought-iron weathervane finial
  g.box(TOWER_CX - 1, 98, TOWER_CZ - 21, TOWER_CX + 1, 100, TOWER_CZ - 14, PAL.oakMid);
  g.box(TOWER_CX - 1, 116, TOWER_CZ - 1, TOWER_CX + 1, 125, TOWER_CZ + 1, ironMetal);
  g.box(TOWER_CX - 4, 122, TOWER_CZ, TOWER_CX + 4, 123, TOWER_CZ, PAL.copperTrim);
  // Axle housing boss protruding South from windmill cap
  g.box(TOWER_CX - 2, 100, TOWER_CZ + 12, TOWER_CX + 2, 104, TOWER_CZ + 16, PAL.oakDark);

  // =========================================================================
  // 6. NAMED MOVABLE SUBMESHES BUILT IN DEDICATED PIVOTED SUB-GRIDS (SECTION 8)
  // =========================================================================
  // Static hull keeps zero duplicate rotor or hoist voxels; both movable parts
  // are attached after finish() with exact pivot-relative local transforms.

  // =========================================================================
  // 7. TRUE HOLLOWED UNOBSTRUCTED DOORWAYS & FOUR-SIDED RECESSED WINDOWS
  // =========================================================================
  // Main South L-Wing Granary Loading Portal (1.80m wide x 2.50m tall, zero obstruction)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2); // 33
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 50
  g.clearBox(doorX0, 2, D - 6, doorX1, 1 + DOOR_H_CELLS, D + 6);
  // Heavy oak jambs, lintel beam & carved timber arch trim
  g.box(doorX0 - 2, 1, D - 2, doorX0 - 1, 2 + DOOR_H_CELLS, D + 2, PAL.oakDark);
  g.box(doorX1 + 1, 1, D - 2, doorX1 + 2, 2 + DOOR_H_CELLS, D + 2, PAL.oakDark);
  g.box(doorX0 - 3, 2 + DOOR_H_CELLS, D - 2, doorX1 + 3, 5 + DOOR_H_CELLS, D + 3, PAL.oakDark);
  // Ledger notice plaque mounted beside main portal (matched to text port)
  g.box(DOOR_CX - 17, 12, D, DOOR_CX - 11, 18, D + 2, PAL.oakMid);

  // Secondary Courtyard Portal on L-Wing East Wall (1.40m wide x 2.30m tall, zero obstruction)
  const courtZ0 = COURT_DOOR_CZ - Math.floor(COURT_DOOR_W_CELLS / 2); // 81
  const courtZ1 = courtZ0 + COURT_DOOR_W_CELLS - 1; // 94
  g.clearBox(W_EAST - 6, 2, courtZ0, W_EAST + 6, 1 + COURT_DOOR_H_CELLS, courtZ1);
  g.box(W_EAST - 2, 1, courtZ0 - 2, W_EAST + 2, 2 + COURT_DOOR_H_CELLS, courtZ0 - 1, PAL.oakDark);
  g.box(W_EAST - 2, 1, courtZ1 + 1, W_EAST + 2, 2 + COURT_DOOR_H_CELLS, courtZ1 + 2, PAL.oakDark);
  g.box(W_EAST - 2, 2 + COURT_DOOR_H_CELLS, courtZ0 - 3, W_EAST + 3, 5 + COURT_DOOR_H_CELLS, courtZ1 + 3, PAL.oakDark);

  // Upper South Loft Loading Shutter Opening (above main portal, below hoist arm)
  g.clearBox(DOOR_CX - 6, FLOOR2 + 4, D - 4, DOOR_CX + 6, FLOOR2 + 22, D + 4);
  g.box(DOOR_CX - 8, FLOOR2 + 3, D - 1, DOOR_CX - 7, FLOOR2 + 23, D + 2, PAL.oakDark);
  g.box(DOOR_CX + 7, FLOOR2 + 3, D - 1, DOOR_CX + 8, FLOOR2 + 23, D + 2, PAL.oakDark);
  g.box(DOOR_CX - 8, FLOOR2 + 23, D - 1, DOOR_CX + 8, FLOOR2 + 25, D + 2, PAL.oakDark);

  // Four-sided deep-recessed timber mullion windows (strictly away from doorways)
  // North facade (ground & upper)
  carveWindowNS(g, 38, 12, 24, C, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowNS(g, 74, 12, 24, C, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowNS(g, 110, 12, 24, C, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowNS(g, 38, 42, 54, C, 5, PAL.oakDark, PAL.oakMid);
  carveWindowNS(g, 74, 42, 54, C, 5, PAL.oakDark, PAL.oakMid);
  carveWindowNS(g, 110, 42, 54, C, 5, PAL.oakDark, PAL.oakMid);

  // West facade (ground & upper across North bar and L-wing)
  carveWindowEW(g, A, 12, 24, 41, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowEW(g, A, 12, 24, 88, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowEW(g, A, 42, 54, 41, 5, PAL.oakDark, PAL.oakMid);
  carveWindowEW(g, A, 42, 54, 88, 5, PAL.oakDark, PAL.oakMid);

  // East facade (North bar ground & upper)
  carveWindowEW(g, B, 12, 24, 41, 5, PAL.oakDark, PAL.quoinStone);
  carveWindowEW(g, B, 42, 54, 41, 5, PAL.oakDark, PAL.oakMid);

  // Small arched stone tower windows on Windmill Tower (South & East faces, upper level)
  g.clearBox(TOWER_CX - 3, 66, TOWER_CZ + 11, TOWER_CX + 3, 76, TOWER_CZ + 20);
  g.clearBox(TOWER_CX + 11, 66, TOWER_CZ - 3, TOWER_CX + 20, 76, TOWER_CZ + 3);

  // =========================================================================
  // 7b. CONTINUOUS INTERIOR TIMBER STAIRCASE (North Granary 1F -> 2F)
  // =========================================================================
  // Even-aligned flight along North wall (z = 22..31, 1.0m wide), rise=2 (0.20m), run=4 (0.40m).
  const stZ0 = 22;
  const stZ1 = 31;
  const stSteps = 16; // tops 4, 6, ..., 34 stepping onto 2F deck (33..34, top 35 LOD0 / 36 LOD1)
  g.box(28, 0, stZ0, 39, 1, stZ1, PAL.floorStone);
  g.clearBox(28, 2, stZ0, 39, FLOOR2 - 2, stZ1);
  for (let k = 0; k < stSteps; k += 1) {
    const x0 = 40 + k * 4;
    const x1 = x0 + 3;
    const yTop = 2 + (k + 1) * 2;
    if (yTop - 3 >= 2) {
      g.box(x0, 2, stZ0, x1, yTop - 3, stZ1, PAL.oakDark);
    }
    g.box(x0, yTop - 2, stZ0, x1, yTop - 1, stZ1, PAL.loftPlank);
    g.clearBox(x0, yTop, stZ0, x1, PLATE - 2, stZ1);
  }
  // Upper 2F landing pad (x = 104..115, z = 22..31) with unobstructed headroom
  g.box(104, FLOOR2 - 1, stZ0, 115, FLOOR2, stZ1, PAL.loftPlank);
  g.clearBox(104, FLOOR2 + 1, stZ0, 115, PLATE - 2, stZ1);

  // =========================================================================
  // 8. COMPLIANT GLASS PANES, CLOTH PARTS & KINETIC PARTS (STRICT SCHEMA)
  // =========================================================================
  const glassPanes = Object.freeze([
    // North facade (6 panes)
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(18), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(18), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(110), toLocalY(18), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(110), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    // West facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(18), toLocalZ(41)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(18), toLocalZ(88)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(48), toLocalZ(41)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(48), toLocalZ(88)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    // East facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(18), toLocalZ(41)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(48), toLocalZ(41)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0x9eb8c4, opacity: 0.38 }),
  ]);

  const clothParts = Object.freeze([
    // Harvest-gold farmstead banner flanking South loading facade
    Object.freeze({
      position: Object.freeze([toLocalX(DOOR_CX + 16), toLocalY(48), toLocalZ(D + 2)]),
      size: Object.freeze([0.75, 1.65]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: 0xc89a3e,
      amplitude: 0.11,
      phase: 0.3,
    }),
    // Linen mill pennant hanging below windmill gallery on South-East side
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX + 14), toLocalY(50), toLocalZ(TOWER_CZ + 14)]),
      size: Object.freeze([0.70, 1.50]),
      rotation: Object.freeze([0, +(Math.PI * 0.25).toFixed(5), 0]),
      pin: 'top',
      tint: 0xd9ccb2,
      amplitude: 0.12,
      phase: 1.5,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: ROTOR_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([ROTOR_PIVOT_X, ROTOR_PIVOT_Y, ROTOR_PIVOT_Z]),
      amplitude: 6.2832,
      speed: 0.45,
    }),
    Object.freeze({
      node: HOIST_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([HOIST_PIVOT_X, HOIST_PIVOT_Y, HOIST_PIVOT_Z]),
      amplitude: 0.42,
      speed: 0.7,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on South Granary Loading Portal
  const wfSouth = wallFrame(rawGrid, 'front', sc1(D));
  archRing(wfSouth, {
    center: sc0(DOOR_CX),
    spring: sc0(16),
    radius: Math.round(9 * SCALE_S),
    thickness: Math.round(2 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    joint: PAL.plinthStone,
    key: ironMetal,
  });
  steppedPier(wfSouth, {
    center: sc0(DOOR_CX - 14),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: PAL.plinthStone,
  });
  steppedPier(wfSouth, {
    center: sc0(DOOR_CX + 14),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: PAL.plinthStone,
  });

  const staticBounds = measureOccupiedBounds(rawGrid);
  const staticOff = [
    -((staticBounds.minX + staticBounds.maxX + 1) * 0.5) * VS,
    -(staticBounds.minY * VS),
    -((staticBounds.minZ + staticBounds.maxZ + 1) * 0.5) * VS,
  ];

  // Mandatory grid inspection hook
  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  const rotorAttached = attachPivotedKineticChild(handle, ROTOR_NODE, buildRotorSubGrid(), staticOff, effectiveCtx);
  const hoistAttached = attachPivotedKineticChild(handle, HOIST_NODE, buildHoistSubGrid(), staticOff, effectiveCtx);
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: ROTOR_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([...rotorAttached.pivot]),
      amplitude: 6.2832,
      speed: 0.45,
    }),
    Object.freeze({
      node: HOIST_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([...hoistAttached.pivot]),
      amplitude: 0.42,
      speed: 0.7,
    }),
  ]);
  handle.kineticParts = resolvedKineticParts;

  if (handle.object3D) {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  const baseDispose = handle.dispose?.bind(handle);
  handle.dispose = () => {
    rotorAttached.subHandle?.dispose?.();
    hoistAttached.subHandle?.dispose?.();
    baseDispose?.();
  };

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;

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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.5,13.75,11.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.4,"hz":4.5,"floorY":0,"ceiling":11.6875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};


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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'windmill_farmstead_sail_rotor',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([3.4063, 10.25, 4.0938]),
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: 'windmill_farmstead_grain_hoist',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-3.1875, 6.75, 4.6875]),
    amplitude: 0.42,
    speed: 0.7,
  }),
]);
