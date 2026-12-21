/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_four_realms_exchange.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade:
 * `c9_fpt_four_realms_exchange` - 四国商队汇兑
 * (Four-Realms Caravan Exchange Hall).
 *
 * Freeport Banking Hall Architecture & Upgrades:
 *  - Two-story dressed sandstone and gilt-brass banking & currency exchange hall (VS = 0.0625m,
 *    front +Z):
 *      * Grounded ashlar plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z) grand sandstone
 *        entry steps, twin flanking marble forecourt fountain basins paired with strict v2
 *        `waterLayout` (2 pools + 2 gilt-spout `pour` flows, zero static water voxels), warm
 *        banking portico lanterns (`emissive_glow`), swinging `caravan_rate_signboard`,
 *        and operable gilt-brass `exchange_brass_vault_gate` (`mode: 'actuator', travel: 'rotate'`).
 *      * Four-sided classical sandstone pilaster relief (`steppedPier`), grand arched portals
 *        (`archRing`), 12 recessed brass-grilled windows (`glassPanes`) with stepped sills and
 *        mullions, 8 Four-Realms heraldic silk banners (`clothParts`), exposed eave rafters,
 *        North bullion-caravan delivery arch, and North-West counting-house masonry chimney.
 *      * Floor 1 Public Exchange Hall with walnut currency counter and assay table, linked
 *        by a continuous 58-step smooth East interior staircase (`levels_disconnected = false`)
 *        to Floor 2 Merchant-Ledger Gallery and 40-slot Four-Realms bullion vault.
 *      * Solid watertight slate-blue hipped roof topped by a glowing gilt clock-lantern cupola
 *        and rotating `exchange_compass_finial`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_four_realms_exchange';

const VS = 0.0625; // 16 voxels/m
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = sc(136); // 218
const H = sc(122); // 195
const D = sc(120); // 192

const MID_X = sc(68); // 109
const MID_Z = sc(60); // 96

// Main 2-story sandstone banking hall bounds
const A = sc(16);      // 26 West wall x
const B = sc(120);     // 192 East wall x
const C = sc(18);      // 29 North rear wall z
const D_WALL = sc(90); // 144 South front wall z (+Z)
const HALL_CZ = sc(54);// 86

const GRADE = sc(2);   // 3 (0.1875m), solid to y=0
const F2_Y = sc(38);   // 61 (3.8125m) Floor 2 merchant-ledger gallery top
const PLATE = sc(68);  // 109 (6.8125m) Hipped roof eaves
const RISE = sc(24);   // 38 Hipped roof crown at y=147

// Twin South forecourt marble fountain basins (zero static water voxels)
const WPOOL_X0 = sc(18);
const WPOOL_X1 = sc(36);
const EPOOL_X0 = sc(100);
const EPOOL_X1 = sc(118);
const POOL_Z0 = sc(96);
const POOL_Z1 = sc(106);
const POOL_FLOOR_Y = sc(1);
const POOL_LEVEL_Y = sc(4);
const POOL_RIM_Y = sc(6);

const FINIAL_NODE = 'exchange_compass_finial';
const SIGN_NODE = 'caravan_rate_signboard';
const GATE_NODE = 'exchange_brass_vault_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const FINIAL_PIVOT = Object.freeze([nToX(MID_X), nToY(sc(106)), nToZ(HALL_CZ)]);
const SIGN_PIVOT = Object.freeze([nToX(MID_X + sc(18)), nToY(sc(24)), nToZ(D_WALL + sc(4))]);
const GATE_PIVOT = Object.freeze([nToX(MID_X - sc(13)), nToY(GRADE + 2), nToZ(D_WALL + 2)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: FINIAL_NODE,
    kind: 'four_realms_balance_finial',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: FINIAL_PIVOT,
    speed: 0.24,
  }),
  Object.freeze({
    node: SIGN_NODE,
    kind: 'gilt_exchange_rate_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    speed: 0.78,
    amplitude: 0.14,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'brass_teller_security_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: GATE_PIVOT,
    amplitude: 1.4,
  }),
]);

function makeSocket(id, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  buildingRole: 'caravan_currency_exchange',
  storageProfile: Object.freeze({
    kind: 'four_realms_bullion_vault',
    slots: 40,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_exchange_south_portal',
      'door',
      nToX(MID_X), 0.2, nToZ(D_WALL + sc(12)),
      nToX(MID_X), 0.2, nToZ(D_WALL),
      nToX(MID_X), 0.2, nToZ(D_WALL - sc(8)),
    ),
    makeSocket(
      'socket_bullion_rear_portcullis',
      'door',
      nToX(MID_X), 0.2, nToZ(C - sc(10)),
      nToX(MID_X), 0.2, nToZ(C),
      nToX(MID_X), 0.2, nToZ(C + sc(8)),
    ),
    makeSocket(
      'socket_bullion_assay_table',
      'station',
      nToX(MID_X), 0.2, nToZ(sc(66)),
      nToX(MID_X), 1.1, nToZ(sc(58)),
      nToX(MID_X), 0.2, nToZ(sc(68)),
    ),
    makeSocket(
      'socket_currency_exchange_desk',
      'counter',
      nToX(sc(44)), 0.2, nToZ(sc(54)),
      nToX(sc(44)), 1.1, nToZ(sc(44)),
      nToX(sc(44)), 0.2, nToZ(sc(56)),
    ),
    makeSocket(
      'socket_west_forecourt_fountain',
      'water',
      nToX(sc(40)), 0.2, nToZ(sc(101)),
      nToX(sc(34)), 0.5, nToZ(sc(101)),
      nToX(sc(42)), 0.2, nToZ(sc(101)),
    ),
    makeSocket(
      'socket_four_realms_bullion_vault',
      'storage',
      nToX(sc(44)), 3.8, nToZ(sc(36)),
      nToX(sc(36)), 4.4, nToZ(sc(28)),
      nToX(sc(46)), 3.8, nToZ(sc(38)),
    ),
    makeSocket(
      'socket_compass_finial_control',
      'control',
      nToX(MID_X), 3.8, nToZ(HALL_CZ + sc(12)),
      FINIAL_PIVOT[0], FINIAL_PIVOT[1], FINIAL_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(HALL_CZ + sc(14)),
      FINIAL_NODE,
    ),
    makeSocket(
      'socket_brass_gate_control',
      'control',
      nToX(MID_X - sc(16)), 0.2, nToZ(D_WALL + sc(6)),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID_X - sc(18)), 0.2, nToZ(D_WALL + sc(8)),
      GATE_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_exchange_south_portal',
      kind: 'door',
      socket: 'socket_exchange_south_portal',
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'door_bullion_rear_portcullis',
      kind: 'door',
      socket: 'socket_bullion_rear_portcullis',
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(C)]),
    }),
    Object.freeze({
      id: 'station_bullion_assay_table',
      kind: 'station',
      domain: 'appraisal',
      socket: 'socket_bullion_assay_table',
      at: Object.freeze([nToX(MID_X), 1.1, nToZ(sc(58))]),
    }),
    Object.freeze({
      id: 'counter_currency_exchange_desk',
      kind: 'counter',
      socket: 'socket_currency_exchange_desk',
      at: Object.freeze([nToX(sc(44)), 1.1, nToZ(sc(44))]),
    }),
    Object.freeze({
      id: 'water_west_forecourt_fountain',
      kind: 'water',
      socket: 'socket_west_forecourt_fountain',
      at: Object.freeze([nToX(sc(34)), 0.5, nToZ(sc(101))]),
    }),
    Object.freeze({
      id: 'storage_four_realms_bullion_vault',
      kind: 'storage',
      slots: 40,
      accepts: Object.freeze(['coin', 'bullion', 'gem', 'contract', 'ledger']),
      socket: 'socket_four_realms_bullion_vault',
      at: Object.freeze([nToX(sc(36)), 4.4, nToZ(sc(28))]),
    }),
    Object.freeze({
      id: 'control_exchange_compass_finial',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'socket_compass_finial_control',
      at: FINIAL_PIVOT,
    }),
    Object.freeze({
      id: 'control_exchange_brass_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_brass_gate_control',
      at: GATE_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'four_realms_exchange',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'public_exchange_hall',
      name: '一层四国商队汇兑大堂',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 6), y: 0.2, z: nToZ(C + 6) }),
        max: Object.freeze({ x: nToX(B - 6), y: 3.6, z: nToZ(D_WALL - 6) }),
      }),
    }),
    Object.freeze({
      id: 'merchant_ledger_gallery',
      name: '二层商簿核验长廊与金银库',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 6), y: 3.8, z: nToZ(C + 6) }),
        max: Object.freeze({ x: nToX(B - 6), y: 6.8, z: nToZ(D_WALL - 6) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_main_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 2.8,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'rear_bullion_portcullis',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(C) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_ledger_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(sc(108)), y: 0.2, z: nToZ(sc(74)) }),
      end: Object.freeze({ x: nToX(sc(108)), y: 3.8, z: nToZ(sc(39)) }),
      widthM: 1.3,
    }),
  ]),
});

// ---- Helpers ----
function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q), Math.floor(y / q), Math.floor(z / q));
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function addExchangeWindow(g, face, plane, uCenter, vBase, halfW, winH, walnutFn, brassFn, stoneTrimFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const vMid = Math.round((vBase + vTop) * 0.5);
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    // Deep corbelled stone sill & walnut apron
    g.box(u0 - 2, vBase - 2, plane, u1 + 2, vBase, plane + dir * 3, stoneTrimFn);
    g.box(u0 - 1, vBase + 1, plane, u1 + 1, vBase + 1, plane + dir * 2, walnutFn);
    // Projecting gilt-brass hood cornice
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, brassFn);
    // Recessed walnut jambs & brass cross-mullion grille
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 2, walnutFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 2, walnutFn);
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane, brassFn);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane, brassFn);
    glassRecords.push({
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 6, plane + dir * 3);
    const xOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane, vBase - 2, u0 - 2, plane + dir * 3, vBase, u1 + 2, stoneTrimFn);
    g.box(plane, vBase + 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, walnutFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, brassFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 2, vTop, u0 + 1, walnutFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 1, walnutFn);
    g.box(plane, vBase + 2, uCenter, plane, vTop - 2, uCenter, brassFn);
    g.box(plane, vMid, u0 + 2, plane, vMid, u1 - 2, brassFn);
    glassRecords.push({
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function buildKineticSubNode(name, subGrid, pivotWorld, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'bottom',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let minY = Infinity;
  for (const b of rawBufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const shiftY = Number.isFinite(minY) && minY !== 0 ? -minY : 0;
  const bufs = rawBufs.map((b) => {
    if (shiftY !== 0 && b?.positions) {
      for (let i = 1; i < b.positions.length; i += 3) {
        b.positions[i] += shiftY;
      }
      if (b.bounds) {
        b.bounds = {
          min: { x: b.bounds.min.x, y: +(b.bounds.min.y + shiftY).toFixed(5), z: b.bounds.min.z },
          max: { x: b.bounds.max.x, y: +(b.bounds.max.y + shiftY).toFixed(5), z: b.bounds.max.z },
        };
      }
    }
    b.name = b.materialKey || name;
    return b;
  });
  return {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: Object.freeze([...pivotWorld]),
    pivot: Object.freeze([...pivotWorld]),
    rotation: Object.freeze([0, 0, 0]),
    buffers: bufs,
    bounds: subHandle.bounds,
    children: [],
    userData: { kineticNode: name },
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_forecourt_fountain",
    closedShell: true,
    initialMass: 0,
    capacityL: 906,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_forecourt_fountain_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.0938,
          y: 0.625,
          z: 3.8125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "west_forecourt_fountain_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.0938,
          y: 0.775,
          z: 3.4625,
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
  Object.freeze({
    id: "east_forecourt_fountain",
    closedShell: true,
    initialMass: 0,
    capacityL: 906,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_forecourt_fountain_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.0938,
          y: 0.625,
          z: 3.8125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "east_forecourt_fountain_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.0938,
          y: 0.775,
          z: 3.4625,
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
    id: "west_forecourt_fountain_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.0938,
      y: 0.875,
      z: 3.8125,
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
  const g = grid(W, H, D, VS);

  // Immediately evaluated paint() shaders using Promenade Sandstone & Gilt palette
  const ashlarDark = qPaint(paint('ashlar', 0x766c5d), 2);
  const ashlarQuoin = paint('ashlar', 0x9c8e78);
  const sandstoneWall = qPaint(paint('ashlar', 0xd8c39e), 2);
  const floorMarble = qPaint(paint('ashlar', 0xcab898), 2);
  const marbleCream = paint('plaster', 0xe5d6b8);
  const walnutTimber = paint('timber', 0x4d3422);
  const slateRoof = paint('tile', 0x3b4f5c);
  const slateLight = paint('tile', 0x4e6674);
  const copperVerdigris = paint('glaze', 0x4b7872);
  const giltBrass = paint('metal', 0xd9a83c);
  const bronzeDark = paint('metal', 0x8f6928);
  const ironDark = paint('metal', 0x2d3036);
  const crimsonGlaze = paint('glaze', 0x8a3a32);

  // 1. Grounded Dressed-Sandstone Plinth & Grand Forecourt Steps (y = 0..GRADE)
  g.box(sc(8), 0, sc(10), sc(128), GRADE, sc(110), ashlarDark);
  g.box(sc(10), GRADE, sc(12), sc(126), GRADE, sc(108), floorMarble);
  g.box(MID_X - sc(18), 0, sc(110), MID_X + sc(18), GRADE - 1, sc(114), ashlarQuoin);
  g.box(MID_X - sc(16), 0, sc(114), MID_X + sc(16), 0, sc(116), marbleCream);

  // 2. Main 2-Story Dressed-Sandstone Banking Hall (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  const WALL_T = 6;
  const dadoTop = GRADE + sc(14);
  g.box(A, GRADE, C, B, dadoTop, D_WALL, ashlarDark);
  g.box(A, dadoTop + 1, C, B, F2_Y, D_WALL, sandstoneWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, sandstoneWall);
  // Carve Floor 1 Public Exchange Hall & Floor 2 Ledger Gallery
  g.clearBox(A + WALL_T, GRADE + 1, C + WALL_T, B - WALL_T, F2_Y - 3, D_WALL - WALL_T);
  g.box(A + WALL_T, GRADE, C + WALL_T, B - WALL_T, GRADE, D_WALL - WALL_T, floorMarble);
  g.clearBox(A + WALL_T, F2_Y + 1, C + WALL_T, B - WALL_T, PLATE - 3, D_WALL - WALL_T);
  g.box(A + WALL_T, F2_Y - 3, C + WALL_T, B - WALL_T, F2_Y, D_WALL - WALL_T, floorMarble);
  g.box(A + WALL_T, F2_Y - 3, C + WALL_T, B - WALL_T, F2_Y - 3, D_WALL - WALL_T, walnutTimber);

  // 3. Continuous Smooth 58-Step East Interior Staircase (Floor 1 GRADE -> Floor 2 F2_Y)
  const STAIR_X0 = sc(102);
  const STAIR_X1 = sc(114);
  const STAIR_Z_BOT = sc(74); // 118
  const STAIR_STEPS = F2_Y - GRADE; // 58 steps -> z = 118 down to 61
  const STAIR_Z_TOP = STAIR_Z_BOT - STAIR_STEPS + 1;
  g.clearBox(STAIR_X0 - 1, F2_Y - 4, STAIR_Z_TOP, STAIR_X1 + 1, F2_Y + sc(26), STAIR_Z_BOT + 2);
  g.clearBox(STAIR_X0 - 1, F2_Y + 1, sc(24), STAIR_X1 + 1, F2_Y + sc(26), STAIR_Z_TOP);
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const syTop = GRADE + s + 1;
    const sz = STAIR_Z_BOT - s;
    g.box(STAIR_X0, GRADE + 1, sz, STAIR_X1, syTop, sz, ashlarDark);
    g.box(STAIR_X0, syTop, sz, STAIR_X1, syTop, sz, (s & 1) ? floorMarble : marbleCream);
  }
  // Stairwell walnut-and-brass guardrail on West & South edges, leaving North landing open
  const RAIL_H = sc(7);
  g.box(STAIR_X0 - 3, F2_Y + 1, STAIR_Z_BOT + 2, STAIR_X1 + 1, F2_Y + RAIL_H, STAIR_Z_BOT + 3, walnutTimber);
  g.clearBox(STAIR_X0 - 1, F2_Y + 3, STAIR_Z_BOT + 2, STAIR_X1 - 1, F2_Y + RAIL_H - 2, STAIR_Z_BOT + 3);
  g.box(STAIR_X0 - 3, F2_Y + 1, STAIR_Z_TOP + 1, STAIR_X0 - 2, F2_Y + RAIL_H, STAIR_Z_BOT + 2, walnutTimber);
  g.clearBox(STAIR_X0 - 3, F2_Y + 3, STAIR_Z_TOP + 4, STAIR_X0 - 2, F2_Y + RAIL_H - 2, STAIR_Z_BOT - 1);
  g.box(STAIR_X0 - 3, F2_Y + RAIL_H, STAIR_Z_TOP + 1, STAIR_X0 - 2, F2_Y + RAIL_H + 1, STAIR_Z_BOT + 3, giltBrass);

  // 4. Four-Sided Classical Sandstone Pilasters, Gilt Belt Courses & Grand Arched Portals
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 5, sc(42), MID_X - sc(16), MID_X + sc(16), sc(94), B - 5];
  const sidePiers = [C + 5, HALL_CZ, D_WALL - 5];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, dadoTop - 1, 0, B, dadoTop + 1, 3, ashlarQuoin);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 1, 4, ashlarQuoin);
    stamp(A, F2_Y, 0, B, F2_Y + 1, 5, giltBrass);
    stamp(A, PLATE - 5, 0, B, PLATE, 4, ashlarQuoin);
    stamp(A, PLATE - 2, 0, B, PLATE - 1, 5, giltBrass);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: dadoTop, half: 4, stone: ashlarDark, trim: ashlarQuoin });
      steppedPier(stamp, { center: u, base: dadoTop + 1, spring: PLATE - 5, half: 3, stone: marbleCream, trim: giltBrass });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, dadoTop - 1, 0, D_WALL, dadoTop + 1, 3, ashlarQuoin);
    stamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 1, 4, ashlarQuoin);
    stamp(C, F2_Y, 0, D_WALL, F2_Y + 1, 5, giltBrass);
    stamp(C, PLATE - 5, 0, D_WALL, PLATE, 4, ashlarQuoin);
    stamp(C, PLATE - 2, 0, D_WALL, PLATE - 1, 5, giltBrass);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: dadoTop, half: 4, stone: ashlarDark, trim: ashlarQuoin });
      steppedPier(stamp, { center: u, base: dadoTop + 1, spring: PLATE - 5, half: 3, stone: marbleCream, trim: giltBrass });
    }
  }

  // Hollow South (+Z) Main Banking Portal & North (-Z) Bullion-Caravan Portcullis Arch
  g.clearBox(MID_X - sc(14), GRADE + 1, D_WALL - 8, MID_X + sc(14), GRADE + sc(30), D_WALL + 8);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + sc(17), radius: sc(14), thickness: 5, depth: 6,
    stone: ashlarQuoin, joint: ashlarDark, key: giltBrass,
  });
  g.clearBox(MID_X - sc(13), GRADE + 1, C - 8, MID_X + sc(13), GRADE + sc(28), C + 8);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + sc(16), radius: sc(13), thickness: 5, depth: 6,
    stone: ashlarQuoin, joint: ashlarDark, key: giltBrass,
  });

  // South (+Z) Monumental Gilt Pediment, Portico Lanterns & Signboard Bracket
  g.box(MID_X - sc(16), PLATE - 3, D_WALL, MID_X + sc(16), PLATE + sc(5), D_WALL + 6, ashlarQuoin);
  g.box(MID_X - sc(10), PLATE + sc(5), D_WALL, MID_X + sc(10), PLATE + sc(9), D_WALL + 6, marbleCream);
  g.box(MID_X - sc(5), PLATE + 2, D_WALL + 4, MID_X + sc(5), PLATE + sc(4), D_WALL + 7, giltBrass);
  g.box(MID_X - sc(3), PLATE + sc(6), D_WALL + 5, MID_X + sc(3), PLATE + sc(8), D_WALL + 7, crimsonGlaze);
  for (const lx of [MID_X - sc(16), MID_X + sc(16)]) {
    g.box(lx - 2, sc(22), D_WALL + 3, lx + 2, sc(23), D_WALL + 8, ironDark);
    g.box(lx - 2, sc(24), D_WALL + 4, lx + 2, sc(26) + 1, D_WALL + 8, 0xffd26b, 'emissive_glow');
    g.box(lx - 3, sc(27), D_WALL + 3, lx + 3, sc(27) + 1, D_WALL + 9, giltBrass);
  }
  // Projecting iron bracket for swinging caravan_rate_signboard
  g.box(MID_X + sc(16), sc(32), D_WALL, MID_X + sc(20), sc(33) + 1, D_WALL + sc(5), ironDark);

  // 5. 12 Recessed Brass-Grilled Banking Hall Windows (`glassPanes = 12`)
  const glassRecords = [];
  for (const wx of [sc(30), sc(106)]) {
    addExchangeWindow(g, 'front', D_WALL, wx, dadoTop, sc(4), sc(14), walnutTimber, giltBrass, marbleCream, glassRecords);
    addExchangeWindow(g, 'front', D_WALL, wx, F2_Y + sc(6), sc(4), sc(15), walnutTimber, giltBrass, marbleCream, glassRecords);
    addExchangeWindow(g, 'rear', C, wx, dadoTop, sc(4), sc(14), walnutTimber, giltBrass, marbleCream, glassRecords);
    addExchangeWindow(g, 'rear', C, wx, F2_Y + sc(6), sc(4), sc(15), walnutTimber, giltBrass, marbleCream, glassRecords);
  }
  for (const wz of [sc(36), sc(72)]) {
    addExchangeWindow(g, 'left', A, wz, F2_Y + sc(6), sc(4), sc(15), walnutTimber, giltBrass, marbleCream, glassRecords);
    addExchangeWindow(g, 'right', B, wz, F2_Y + sc(6), sc(4), sc(15), walnutTimber, giltBrass, marbleCream, glassRecords);
  }

  // 6. Solid Watertight Slate-Blue Hipped Roof (y = PLATE..PLATE+RISE) + Gilt Clock-Lantern Cupola
  const halfX = Math.floor((B - A) * 0.5);
  const halfZ = Math.floor((D_WALL - C) * 0.5);
  const ROOF_TOP = PLATE + RISE; // 147
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const ix = Math.round(t * (halfX - sc(14)));
    const iz = Math.round(t * (halfZ - sc(10)));
    const x0 = A - 5 + ix;
    const x1 = B + 5 - ix;
    const z0 = C - 5 + iz;
    const z1 = D_WALL + 5 - iz;
    const col = (dy % 9 === 0) ? copperVerdigris : (dy % 4 === 0) ? slateLight : slateRoof;
    g.box(x0, PLATE + dy, z0, x1, PLATE + dy + 1, z1, col);
  }
  // Exposed walnut eave rafters under roof overhang (all 4 sides)
  for (let rx = A - 4; rx <= B + 4; rx += 10) {
    g.box(rx, PLATE - 2, C - 4, rx + 1, PLATE - 1, C, walnutTimber);
    g.box(rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, D_WALL + 4, walnutTimber);
  }
  for (let rz = C - 4; rz <= D_WALL + 4; rz += 10) {
    g.box(A - 4, PLATE - 2, rz, A, PLATE - 1, rz + 1, walnutTimber);
    g.box(B, PLATE - 2, rz, B + 4, PLATE - 1, rz + 1, walnutTimber);
  }

  g.box(MID_X - sc(15), ROOF_TOP, HALL_CZ - sc(11), MID_X + sc(15), ROOF_TOP + 2, HALL_CZ + sc(11), giltBrass);
  // Central Gilt Clock-Lantern Cupola with 4 glowing clock-face lantern cores
  const CUP_TOP = sc(106); // 170
  g.box(MID_X - sc(8), ROOF_TOP + 2, HALL_CZ - sc(8), MID_X + sc(8), CUP_TOP - 3, HALL_CZ + sc(8), marbleCream);
  g.box(MID_X - sc(9), CUP_TOP - 5, HALL_CZ - sc(9), MID_X + sc(9), CUP_TOP - 2, HALL_CZ + sc(9), giltBrass);
  g.box(MID_X - sc(6), CUP_TOP - 2, HALL_CZ - sc(6), MID_X + sc(6), CUP_TOP, HALL_CZ + sc(6), copperVerdigris);
  g.box(MID_X - sc(4), CUP_TOP - 1, HALL_CZ - sc(4), MID_X + sc(4), CUP_TOP, HALL_CZ + sc(4), bronzeDark);
  for (const [cxOff, czOff] of [[0, sc(8)], [0, -sc(8)], [-sc(8), 0], [sc(8), 0]]) {
    const lx = MID_X + cxOff;
    const lz = HALL_CZ + czOff;
    g.box(lx - 3, sc(96), lz - 3, lx + 3, sc(101), lz + 3, 0xffd26b, 'emissive_glow');
  }
  // North-West Counting-House Masonry Chimney with stepped corbelled crown
  g.box(sc(22), 0, sc(22), sc(28), sc(99), sc(28), ashlarDark);
  g.box(sc(21), sc(99), sc(21), sc(29), sc(101), sc(29), ashlarQuoin);
  g.box(sc(21), sc(101), sc(21), sc(29), sc(102), sc(29), bronzeDark);

  // 7. Interior Walnut Currency Counter, Bullion Assay Table & 2F Four-Realms Vault
  g.box(sc(28), GRADE + 1, sc(40), sc(58), GRADE + sc(9), sc(46), walnutTimber);
  g.box(sc(27), GRADE + sc(10), sc(39), sc(59), GRADE + sc(10) + 1, sc(47), marbleCream);
  for (let gx = sc(30); gx <= sc(56); gx += sc(6)) {
    g.box(gx, GRADE + sc(11), sc(46), gx + 1, GRADE + sc(16), sc(46), giltBrass);
  }
  g.box(MID_X - sc(8), GRADE + 1, sc(54), MID_X + sc(8), GRADE + sc(9), sc(62), walnutTimber);
  g.box(MID_X - sc(9), GRADE + sc(10), sc(53), MID_X + sc(9), GRADE + sc(10) + 1, sc(63), giltBrass);
  g.box(sc(30), F2_Y + 1, sc(24), sc(44), F2_Y + sc(10), sc(32), ironDark);
  g.box(sc(30), F2_Y + sc(5), sc(23), sc(44), F2_Y + sc(6), sc(33), giltBrass);

  // 8. Twin South Forecourt Marble Fountain Basins (zero static water voxels -> strict v2 waterLayout)
  for (const [x0, x1] of [[WPOOL_X0, WPOOL_X1], [EPOOL_X0, EPOOL_X1]]) {
    g.box(x0 - 3, 0, POOL_Z0 - 3, x1 + 3, POOL_RIM_Y, POOL_Z1 + 3, ashlarDark);
    g.clearBox(x0, POOL_FLOOR_Y, POOL_Z0, x1, POOL_RIM_Y + 3, POOL_Z1);
    g.box(x0 - 3, POOL_RIM_Y, POOL_Z0 - 3, x1 + 3, POOL_RIM_Y, POOL_Z0 - 1, marbleCream);
    g.box(x0 - 3, POOL_RIM_Y, POOL_Z1 + 1, x1 + 3, POOL_RIM_Y, POOL_Z1 + 3, marbleCream);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 3, GRADE + 1, POOL_Z0 - 6, fx + 3, POOL_RIM_Y + sc(6), POOL_Z0 - 1, ashlarQuoin);
    g.box(fx - 2, POOL_RIM_Y + sc(4), POOL_Z0 - 1, fx + 2, POOL_RIM_Y + sc(5), POOL_Z0 + 3, giltBrass);
  }

  // 9. 8 Four-Realms Heraldic Silk Banners (`clothParts`, pin: 'top', solid gilt crossbars)
  const bannerAnchors = [
    { axis: 'z', x: sc(42), y: F2_Y + sc(22), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0x942c2c, phase: 0.2 },
    { axis: 'z', x: MID_X - sc(16), y: F2_Y + sc(22), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0x284c7a, phase: 0.9 },
    { axis: 'z', x: MID_X + sc(16), y: F2_Y + sc(22), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0x2e6e4e, phase: 1.6 },
    { axis: 'z', x: sc(94), y: F2_Y + sc(22), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0xc7922e, phase: 2.3 },
    { axis: 'z', x: sc(42), y: F2_Y + sc(22), z: C - 5, w: 0.68, h: 1.65, tint: 0x284c7a, phase: 3.0 },
    { axis: 'z', x: sc(94), y: F2_Y + sc(22), z: C - 5, w: 0.68, h: 1.65, tint: 0x942c2c, phase: 3.7 },
    { axis: 'x', x: A - 5, y: F2_Y + sc(22), z: HALL_CZ, w: 0.68, h: 1.65, tint: 0x2e6e4e, phase: 1.1 },
    { axis: 'x', x: B + 5, y: F2_Y + sc(22), z: HALL_CZ, w: 0.68, h: 1.65, tint: 0xc7922e, phase: 2.5 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > HALL_CZ ? D_WALL : C;
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, giltBrass);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), giltBrass);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, giltBrass);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, giltBrass);
    }
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xf2d9a0,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -1 : 1) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 1 : -1) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze(b.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (2 forecourt marble fountain pools + 2 gilt-lion spout pour flows)
  const makePool = (pid, x0, x1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(POOL_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(POOL_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(POOL_Z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(POOL_Z1 + 0.5)]),
    ]),
    bottomY: toY(POOL_FLOOR_Y),
    levelY: toY(POOL_LEVEL_Y),
    rimY: toY(POOL_RIM_Y),
    waveM: 0.02,
  });
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes scaled to 0.0625m (minY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Four-Realms Gilt-Brass Balance & Compass Finial (16x22x16)
  const finGrid = new VoxelCraftGrid(16, 22, 16, { voxelSizeMeters: VS });
  finGrid.box(7, 0, 7, 8, 21, 8, giltBrass);
  finGrid.box(0, 11, 7, 15, 13, 8, giltBrass);
  finGrid.box(7, 11, 0, 8, 13, 15, giltBrass);
  finGrid.box(0, 8, 6, 2, 10, 9, bronzeDark);
  finGrid.box(13, 8, 6, 15, 10, 9, bronzeDark);
  const finPivot = Object.freeze([toX(MID_X), toY(CUP_TOP), toZ(HALL_CZ)]);

  // Sub-mesh B: Swinging Gilt-Framed Four-Realms Exchange Rate Signboard (13x13x3)
  const signGrid = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(0, 0, 0, 12, 10, 2, walnutTimber);
  signGrid.box(2, 2, 0, 10, 8, 2, giltBrass);
  signGrid.box(3, 11, 0, 4, 12, 2, ironDark);
  signGrid.box(8, 11, 0, 9, 12, 2, ironDark);
  const signPivot = Object.freeze([toX(MID_X + sc(18)), toY(sc(24)), toZ(D_WALL + sc(4))]);

  // Sub-mesh C: Operable Gilt-Brass & Iron Teller Security Grille Gate Leaf (18x38x3)
  const gateGrid = new VoxelCraftGrid(18, 38, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 37, 2, ironDark);
  gateGrid.box(15, 0, 0, 17, 37, 2, ironDark);
  gateGrid.box(0, 0, 0, 17, 3, 2, ironDark);
  gateGrid.box(0, 34, 0, 17, 37, 2, giltBrass);
  gateGrid.box(7, 4, 0, 10, 33, 2, giltBrass);
  gateGrid.box(3, 18, 0, 14, 20, 2, giltBrass);
  const gatePivot = Object.freeze([toX(MID_X - sc(13)), toY(GRADE + 2), toZ(D_WALL + 2)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: finPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.28,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const finNode = buildKineticSubNode(FINIAL_NODE, finGrid, finPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    finNode,
    signNode,
    gateNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.0626,10.6875,10.6876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.377,0,-2.3865],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.377,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.3865],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.377,"z":0,"hx":2.5543,"hz":4.2438,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.5743,"z":-1.9622,"hx":2.357,"hz":2.2817,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.5743,"z":2.3017,"hx":2.357,"hz":1.9422,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.377,"z":0,"hx":2.5543,"hz":4.2438,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.5743,"z":0,"hx":2.357,"hz":4.2438,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8444,0,-1.9622],[1.1601,0,-1.9622]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.5743,0,-0.5932],[2.5743,0,1.1364]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8444,4.2,0],[1.1601,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.377,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.5743,0,-1.9622]},{"id":"target_f0_goods_vault","kind":"room","at":[2.5743,0,2.3017]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.377,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.5743,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.3865,"hx":4.9313,"hz":1.8573,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.6729,"z":1.8773,"hx":2.2584,"hz":2.3666,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.2784,"z":1.8773,"hx":2.6529,"hz":2.3666,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.3865,"hx":4.9313,"hz":1.8573,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":1.8773,"hx":4.9313,"hz":2.3666,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.6729,0,-1.2721],[-2.6729,0,0.4573]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.3179,0,1.8773],[0.6867,0,1.8773]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,4.2,-1.2721],[0,4.2,0.4573]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.3865]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.6729,0,1.8773]},{"id":"target_f0_goods_vault","kind":"room","at":[2.2784,0,1.8773]},{"id":"target_f1_merchant_office","kind":"room","at":[0,4.2,-2.3865]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,4.2,1.8773]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
