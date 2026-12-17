/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_four_realms_exchange.js
 * Phase 4 Wave P4B08 (Seat neon01) Building Upgrade:
 * `c9_fpt_four_realms_exchange` - 四国商队汇兑
 * (Four-Realms Caravan Exchange Hall).
 *
 * Freeport Banking Hall Architecture & Upgrades:
 *  - Two-story dressed sandstone and gilt-brass banking & currency exchange hall (13.6m x 12.0m
 *    x 12.0m, VS = 0.1m, front +Z):
 *      * Grounded ashlar plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z) grand sandstone
 *        entry steps, twin flanking marble forecourt fountain basins paired with strict v2
 *        `waterLayout` (2 pools + 2 gilt-spout `pour` flows, zero static water voxels), warm
 *        banking portico lanterns (`emissive_glow` >= 2x2x2), swinging `caravan_rate_signboard`,
 *        and operable gilt-brass `exchange_brass_vault_gate` (`mode: 'actuator', travel: 'rotate'`).
 *      * Four-sided classical sandstone pilaster relief, 12 recessed arched brass-grilled windows
 *        (`glassPanes`), 8 Four-Realms heraldic silk banners (`clothParts`), North bullion-caravan
 *        delivery arch, and North-West counting-house masonry chimney.
 *      * Floor 1 Public Exchange Hall (0.2m) with walnut currency counter and assay table, linked
 *        by a continuous 36-step smooth East interior staircase (`levels_disconnected = false`)
 *        to Floor 2 Merchant-Ledger Gallery (3.8m) and 40-slot Four-Realms bullion vault.
 *      * Solid watertight slate-blue hipped roof topped by a glowing gilt clock-lantern cupola
 *        (`emissive_glow` >= 2x2x2) and rotating `exchange_compass_finial`.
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

const VS = 0.1; // 0.10m per voxel
const W = 136;
const H = 122;
const D = 120;

const MID_X = 68;
const MID_Z = 60;

// Main 2-story sandstone banking hall bounds
const A = 16;      // West wall x
const B = 120;     // East wall x
const C = 18;      // North rear wall z
const D_WALL = 90; // South front wall z (+Z)
const HALL_CZ = 54;

const GRADE = 2;  // Plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;  // Floor 2 merchant-ledger gallery top at y=38 (3.8m)
const PLATE = 68; // Hipped roof eaves at y=68 (6.8m)
const RISE = 24;  // Hipped roof crown at y=92

// Twin South forecourt marble fountain basins (zero static water voxels)
const WPOOL_X0 = 18;
const WPOOL_X1 = 36;
const EPOOL_X0 = 100;
const EPOOL_X1 = 118;
const POOL_Z0 = 96;
const POOL_Z1 = 106;
const POOL_FLOOR_Y = 1;
const POOL_LEVEL_Y = 4;
const POOL_RIM_Y = 6;

const FINIAL_NODE = 'exchange_compass_finial';
const SIGN_NODE = 'caravan_rate_signboard';
const GATE_NODE = 'exchange_brass_vault_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const FINIAL_PIVOT = Object.freeze([nToX(MID_X), nToY(106), nToZ(HALL_CZ)]);
const SIGN_PIVOT = Object.freeze([nToX(MID_X + 18), nToY(24), nToZ(D_WALL + 4)]);
const GATE_PIVOT = Object.freeze([nToX(MID_X - 13), nToY(GRADE + 1), nToZ(D_WALL + 1)]);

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
      nToX(MID_X), 0.2, nToZ(D_WALL + 12),
      nToX(MID_X), 0.2, nToZ(D_WALL),
      nToX(MID_X), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_bullion_rear_portcullis',
      'door',
      nToX(MID_X), 0.2, nToZ(C - 10),
      nToX(MID_X), 0.2, nToZ(C),
      nToX(MID_X), 0.2, nToZ(C + 8),
    ),
    makeSocket(
      'socket_bullion_assay_table',
      'station',
      nToX(MID_X), 0.2, nToZ(66),
      nToX(MID_X), 1.1, nToZ(58),
      nToX(MID_X), 0.2, nToZ(68),
    ),
    makeSocket(
      'socket_currency_exchange_desk',
      'counter',
      nToX(44), 0.2, nToZ(54),
      nToX(44), 1.1, nToZ(44),
      nToX(44), 0.2, nToZ(56),
    ),
    makeSocket(
      'socket_west_forecourt_fountain',
      'water',
      nToX(40), 0.2, nToZ(101),
      nToX(34), 0.5, nToZ(101),
      nToX(42), 0.2, nToZ(101),
    ),
    makeSocket(
      'socket_four_realms_bullion_vault',
      'storage',
      nToX(44), 3.8, nToZ(36),
      nToX(36), 4.4, nToZ(28),
      nToX(46), 3.8, nToZ(38),
    ),
    makeSocket(
      'socket_compass_finial_control',
      'control',
      nToX(MID_X), 3.8, nToZ(HALL_CZ + 12),
      FINIAL_PIVOT[0], FINIAL_PIVOT[1], FINIAL_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(HALL_CZ + 14),
      FINIAL_NODE,
    ),
    makeSocket(
      'socket_brass_gate_control',
      'control',
      nToX(MID_X - 16), 0.2, nToZ(D_WALL + 6),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID_X - 18), 0.2, nToZ(D_WALL + 8),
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
      at: Object.freeze([nToX(MID_X), 1.1, nToZ(58)]),
    }),
    Object.freeze({
      id: 'counter_currency_exchange_desk',
      kind: 'counter',
      socket: 'socket_currency_exchange_desk',
      at: Object.freeze([nToX(44), 1.1, nToZ(44)]),
    }),
    Object.freeze({
      id: 'water_west_forecourt_fountain',
      kind: 'water',
      socket: 'socket_west_forecourt_fountain',
      at: Object.freeze([nToX(34), 0.5, nToZ(101)]),
    }),
    Object.freeze({
      id: 'storage_four_realms_bullion_vault',
      kind: 'storage',
      slots: 40,
      accepts: Object.freeze(['coin', 'bullion', 'gem', 'contract', 'ledger']),
      socket: 'socket_four_realms_bullion_vault',
      at: Object.freeze([nToX(36), 4.4, nToZ(28)]),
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
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'merchant_ledger_gallery',
      name: '二层商簿核验长廊与金银库',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 3.8, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 6.8, z: nToZ(D_WALL - 4) }),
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
      start: Object.freeze({ x: nToX(108), y: 0.2, z: nToZ(74) }),
      end: Object.freeze({ x: nToX(108), y: 3.8, z: nToZ(39) }),
      widthM: 1.3,
    }),
  ]),
});

// ---- Helpers ----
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

function addExchangeWindow(g, face, plane, uCenter, vBase, halfW, winH, walnutFn, brassFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, walnutFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, brassFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, walnutFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, walnutFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, brassFn);
    glassRecords.push({
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 2) * VS).toFixed(4),
      h: +((winH - 2) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 4, plane + dir * 2);
    const xOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(xIn, vBase + 1, u0 + 1, xOut, vTop - 1, u1 - 1);
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, walnutFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, brassFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, walnutFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, walnutFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, brassFn);
    glassRecords.push({
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 2) * VS).toFixed(4),
      h: +((winH - 2) * VS).toFixed(4),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated paint() shaders using Promenade Sandstone & Gilt palette
  const ashlarDark = paint('ashlar', 0x766c5d);
  const ashlarQuoin = paint('ashlar', 0x9c8e78);
  const sandstoneWall = paint('ashlar', 0xd8c39e);
  const floorMarble = paint('ashlar', 0xcab898);
  const walnutTimber = paint('timber', 0x4d3422);
  const slateRoof = paint('tile', 0x3b4f5c);
  const slateLight = paint('tile', 0x4e6674);
  const giltBrass = paint('metal', 0xd9a83c);
  const bronzeDark = paint('metal', 0x8f6928);
  const ironDark = paint('metal', 0x2d3036);

  // 1. Grounded Dressed-Sandstone Plinth & Grand Forecourt Steps (y = 0..GRADE)
  g.box(8, 0, 10, 128, GRADE, 110, ashlarDark);
  g.box(10, GRADE, 12, 126, GRADE, 108, floorMarble);
  g.box(MID_X - 18, 0, 110, MID_X + 18, GRADE - 1, 114, ashlarQuoin);

  // 2. Main 2-Story Dressed-Sandstone Banking Hall (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + 14, D_WALL, ashlarDark);
  g.box(A, GRADE + 15, C, B, F2_Y, D_WALL, sandstoneWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, sandstoneWall);
  // Carve Floor 1 Public Exchange Hall (y = 3..35) & Floor 2 Ledger Gallery (y = 39..66)
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, floorMarble);
  g.clearBox(A + 4, F2_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, floorMarble);
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y - 2, D_WALL - 4, walnutTimber);

  // 3. Continuous Smooth 36-Step East Interior Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // East interior bay x = 102..114, rising Northward z = 74..39 -> generous North landing z = 24..38
  g.clearBox(101, F2_Y - 3, 39, 115, F2_Y + 26, 76);
  g.clearBox(101, F2_Y + 1, 24, 115, F2_Y + 26, 39);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 74 - s;           // 74 down to 39
    g.box(102, GRADE + 1, sz, 114, syTop, sz, ashlarDark);
    g.box(102, syTop, sz, 114, syTop, sz, (s & 1) ? floorMarble : sandstoneWall);
  }
  // Stairwell walnut-and-brass guardrail on West & South edges (z = 40..76), leaving North landing open
  g.box(100, F2_Y + 1, 76, 115, F2_Y + 7, 77, walnutTimber);
  g.clearBox(101, F2_Y + 2, 76, 114, F2_Y + 5, 77);
  g.box(100, F2_Y + 1, 40, 101, F2_Y + 7, 76, walnutTimber);
  g.clearBox(100, F2_Y + 2, 42, 101, F2_Y + 5, 74);
  g.box(100, F2_Y + 7, 40, 101, F2_Y + 7, 77, giltBrass);

  // 4. Four-Sided Classical Sandstone Pilasters, Gilt Belt Courses & Grand Arched Portals
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 3, 42, MID_X - 16, MID_X + 16, 94, B - 3];
  const sidePiers = [C + 3, HALL_CZ, D_WALL - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE + 13, 0, B, GRADE + 14, 2, ashlarQuoin);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, ashlarQuoin);
    stamp(A, F2_Y, 0, B, F2_Y, 4, giltBrass);
    stamp(A, PLATE - 3, 0, B, PLATE, 3, ashlarQuoin);
    stamp(A, PLATE - 1, 0, B, PLATE - 1, 4, giltBrass);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: ashlarDark, trim: ashlarQuoin });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: PLATE - 3, half: 2, stone: sandstoneWall, trim: giltBrass });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE + 13, 0, D_WALL, GRADE + 14, 2, ashlarQuoin);
    stamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, ashlarQuoin);
    stamp(C, F2_Y, 0, D_WALL, F2_Y, 4, giltBrass);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 3, ashlarQuoin);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: ashlarDark, trim: ashlarQuoin });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: PLATE - 3, half: 2, stone: sandstoneWall, trim: giltBrass });
    }
  }

  // Hollow South (+Z) Main Banking Portal & North (-Z) Bullion-Caravan Portcullis Arch
  g.clearBox(MID_X - 14, GRADE + 1, D_WALL - 5, MID_X + 14, GRADE + 30, D_WALL + 5);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 17, radius: 14, thickness: 3, depth: 4,
    stone: ashlarQuoin, joint: ashlarDark, key: giltBrass,
  });
  g.clearBox(MID_X - 13, GRADE + 1, C - 5, MID_X + 13, GRADE + 28, C + 5);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + 16, radius: 13, thickness: 3, depth: 4,
    stone: ashlarQuoin, joint: ashlarDark, key: giltBrass,
  });

  // South (+Z) Monumental Gilt Pediment, Portico Lanterns & Signboard Bracket
  g.box(MID_X - 16, PLATE - 2, D_WALL, MID_X + 16, PLATE + 5, D_WALL + 4, ashlarQuoin);
  g.box(MID_X - 10, PLATE + 5, D_WALL, MID_X + 10, PLATE + 9, D_WALL + 4, sandstoneWall);
  g.box(MID_X - 4, PLATE + 1, D_WALL + 3, MID_X + 4, PLATE + 4, D_WALL + 5, giltBrass);
  for (const lx of [MID_X - 16, MID_X + 16]) {
    g.box(lx - 1, 22, D_WALL + 2, lx + 1, 23, D_WALL + 5, ironDark);
    g.box(lx - 1, 24, D_WALL + 3, lx + 1, 26, D_WALL + 5, 0xffd26b, 'emissive_glow');
    g.box(lx - 2, 27, D_WALL + 2, lx + 2, 27, D_WALL + 6, giltBrass);
  }
  // Projecting iron bracket for swinging caravan_rate_signboard
  g.box(MID_X + 16, 32, D_WALL, MID_X + 20, 33, D_WALL + 5, ironDark);

  // 5. 12 Recessed Brass-Grilled Banking Hall Windows (`glassPanes = 12`)
  const glassRecords = [];
  for (const wx of [30, 106]) {
    addExchangeWindow(g, 'front', D_WALL, wx, GRADE + 14, 4, 14, walnutTimber, giltBrass, glassRecords);
    addExchangeWindow(g, 'front', D_WALL, wx, F2_Y + 6, 4, 15, walnutTimber, giltBrass, glassRecords);
    addExchangeWindow(g, 'rear', C, wx, GRADE + 14, 4, 14, walnutTimber, giltBrass, glassRecords);
    addExchangeWindow(g, 'rear', C, wx, F2_Y + 6, 4, 15, walnutTimber, giltBrass, glassRecords);
  }
  for (const wz of [36, 72]) {
    addExchangeWindow(g, 'left', A, wz, F2_Y + 6, 4, 15, walnutTimber, giltBrass, glassRecords);
    addExchangeWindow(g, 'right', B, wz, F2_Y + 6, 4, 15, walnutTimber, giltBrass, glassRecords);
  }

  // 6. Solid Watertight Slate-Blue Hipped Roof (y = PLATE..92) + Gilt Clock-Lantern Cupola (y = 92..106)
  const halfX = Math.floor((B - A) * 0.5);
  const halfZ = Math.floor((D_WALL - C) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const ix = Math.round(t * (halfX - 14));
    const iz = Math.round(t * (halfZ - 10));
    const x0 = A - 3 + ix;
    const x1 = B + 3 - ix;
    const z0 = C - 3 + iz;
    const z1 = D_WALL + 3 - iz;
    const col = (dy % 6 === 0) ? slateLight : slateRoof;
    g.box(x0, PLATE + dy, z0, x1, PLATE + dy + 1, z1, col);
  }
  g.box(MID_X - 15, 92, HALL_CZ - 11, MID_X + 15, 93, HALL_CZ + 11, giltBrass);
  // Central Gilt Clock-Lantern Cupola (y = 93..106) with 4 glowing clock-face lantern cores
  g.box(MID_X - 8, 93, HALL_CZ - 8, MID_X + 8, 104, HALL_CZ + 8, sandstoneWall);
  g.box(MID_X - 9, 103, HALL_CZ - 9, MID_X + 9, 105, HALL_CZ + 9, giltBrass);
  g.box(MID_X - 5, 105, HALL_CZ - 5, MID_X + 5, 106, HALL_CZ + 5, bronzeDark);
  for (const [cxOff, czOff] of [[0, 8], [0, -8], [-8, 0], [8, 0]]) {
    const lx = MID_X + cxOff;
    const lz = HALL_CZ + czOff;
    g.box(lx - 2, 96, lz - 2, lx + 2, 101, lz + 2, 0xffd26b, 'emissive_glow');
  }
  // North-West Counting-House Masonry Chimney (y = 0..102)
  g.box(22, 0, 22, 28, 100, 28, ashlarDark);
  g.box(21, 100, 21, 29, 102, 29, ashlarQuoin);

  // 7. Interior Walnut Currency Counter, Bullion Assay Table & 2F Four-Realms Vault
  // Floor 1 long walnut currency exchange counter with brass grille posts
  g.box(28, GRADE + 1, 40, 58, GRADE + 9, 46, walnutTimber);
  g.box(27, GRADE + 10, 39, 59, GRADE + 10, 47, floorMarble);
  for (let gx = 30; gx <= 56; gx += 6) {
    g.box(gx, GRADE + 11, 46, gx, GRADE + 16, 46, giltBrass);
  }
  // Floor 1 central bullion assay & weighing table
  g.box(MID_X - 8, GRADE + 1, 54, MID_X + 8, GRADE + 9, 62, walnutTimber);
  g.box(MID_X - 9, GRADE + 10, 53, MID_X + 9, GRADE + 10, 63, giltBrass);
  // Floor 2 North-West Four-Realms Bullion Vault chest
  g.box(30, F2_Y + 1, 24, 44, F2_Y + 10, 32, ironDark);
  g.box(30, F2_Y + 5, 23, 44, F2_Y + 6, 33, giltBrass);

  // 8. Twin South Forecourt Marble Fountain Basins (zero static water voxels -> strict v2 waterLayout)
  for (const [x0, x1] of [[WPOOL_X0, WPOOL_X1], [EPOOL_X0, EPOOL_X1]]) {
    g.box(x0 - 2, 0, POOL_Z0 - 2, x1 + 2, POOL_RIM_Y, POOL_Z1 + 2, ashlarDark);
    g.clearBox(x0, POOL_FLOOR_Y, POOL_Z0, x1, POOL_RIM_Y + 2, POOL_Z1);
    g.box(x0 - 2, POOL_RIM_Y, POOL_Z0 - 2, x1 + 2, POOL_RIM_Y, POOL_Z0 - 1, floorMarble);
    g.box(x0 - 2, POOL_RIM_Y, POOL_Z1 + 1, x1 + 2, POOL_RIM_Y, POOL_Z1 + 2, floorMarble);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 2, GRADE + 1, POOL_Z0 - 4, fx + 2, POOL_RIM_Y + 6, POOL_Z0 - 1, ashlarQuoin);
    g.box(fx - 1, POOL_RIM_Y + 4, POOL_Z0 - 1, fx + 1, POOL_RIM_Y + 5, POOL_Z0 + 2, giltBrass);
  }

  // 9. 8 Four-Realms Heraldic Silk Banners (`clothParts`, pin: 'top', solid gilt crossbars)
  const bannerAnchors = [
    // 4 South front banners representing the Four Realms (crimson, royal navy, emerald, amber-gold)
    { axis: 'z', x: 42, y: F2_Y + 22, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0x942c2c, phase: 0.2 },
    { axis: 'z', x: MID_X - 16, y: F2_Y + 22, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0x284c7a, phase: 0.9 },
    { axis: 'z', x: MID_X + 16, y: F2_Y + 22, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0x2e6e4e, phase: 1.6 },
    { axis: 'z', x: 94, y: F2_Y + 22, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0xc7922e, phase: 2.3 },
    // 4 Rear & Side heraldic banners
    { axis: 'z', x: 42, y: F2_Y + 22, z: C - 3, w: 0.68, h: 1.65, tint: 0x284c7a, phase: 3.0 },
    { axis: 'z', x: 94, y: F2_Y + 22, z: C - 3, w: 0.68, h: 1.65, tint: 0x942c2c, phase: 3.7 },
    { axis: 'x', x: A - 3, y: F2_Y + 22, z: HALL_CZ, w: 0.68, h: 1.65, tint: 0x2e6e4e, phase: 1.1 },
    { axis: 'x', x: B + 3, y: F2_Y + 22, z: HALL_CZ, w: 0.68, h: 1.65, tint: 0xc7922e, phase: 2.5 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > HALL_CZ ? D_WALL : C;
      g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, giltBrass);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), giltBrass);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 3, b.x + 1, b.y + 1, b.z + 3, giltBrass);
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
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -0.5 : 0.5) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 0.5 : -0.5) : b.z),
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makePool('west_forecourt_fountain', WPOOL_X0, WPOOL_X1),
      makePool('east_forecourt_fountain', EPOOL_X0, EPOOL_X1),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_lion_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(27), toY(POOL_RIM_Y + 4), toZ(POOL_Z0 + 1)]),
        receiver: 'west_forecourt_fountain',
        landingXZ: Object.freeze([toX(27), toZ(POOL_Z0 + 3)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'east_lion_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(109), toY(POOL_RIM_Y + 4), toZ(POOL_Z0 + 1)]),
        receiver: 'east_forecourt_fountain',
        landingXZ: Object.freeze([toX(109), toZ(POOL_Z0 + 3)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Four-Realms Gilt-Brass Balance & Compass Finial (10x14x10)
  const finGrid = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  finGrid.box(4, 0, 4, 5, 13, 5, giltBrass);
  finGrid.box(0, 7, 4, 9, 8, 5, giltBrass);
  finGrid.box(4, 7, 0, 5, 8, 9, giltBrass);
  finGrid.box(0, 5, 4, 1, 6, 5, bronzeDark);
  finGrid.box(8, 5, 4, 9, 6, 5, bronzeDark);
  const finPivot = Object.freeze([toX(MID_X), toY(106), toZ(HALL_CZ)]);

  // Sub-mesh B: Swinging Gilt-Framed Four-Realms Exchange Rate Signboard (8x8x2)
  const signGrid = new VoxelCraftGrid(8, 8, 2, { voxelSizeMeters: VS });
  signGrid.box(0, 0, 0, 7, 6, 1, walnutTimber);
  signGrid.box(1, 1, 0, 6, 5, 1, giltBrass);
  signGrid.box(2, 7, 0, 2, 7, 1, ironDark);
  signGrid.box(5, 7, 0, 5, 7, 1, ironDark);
  const signPivot = Object.freeze([toX(MID_X + 18), toY(24), toZ(D_WALL + 4)]);

  // Sub-mesh C: Operable Gilt-Brass & Iron Teller Security Grille Gate Leaf (11x24x2)
  const gateGrid = new VoxelCraftGrid(11, 24, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 23, 1, ironDark);
  gateGrid.box(9, 0, 0, 10, 23, 1, ironDark);
  gateGrid.box(0, 0, 0, 10, 2, 1, ironDark);
  gateGrid.box(0, 21, 0, 10, 23, 1, giltBrass);
  gateGrid.box(4, 3, 0, 6, 20, 1, giltBrass);
  gateGrid.box(2, 11, 0, 8, 12, 1, giltBrass);
  const gatePivot = Object.freeze([toX(MID_X - 13), toY(GRADE + 1), toZ(D_WALL + 1)]);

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
    waterLayout,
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
