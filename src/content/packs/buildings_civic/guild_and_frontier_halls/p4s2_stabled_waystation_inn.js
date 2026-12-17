/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stabled_waystation_inn.js
 * Phase 4 Wave P4B05 (Seat neon01) Building Upgrade:
 * `c6_guild_stabled_waystation_inn` - 马厩驿馆
 * (Stabled Waystation Inn).
 *
 * Architecture & Upgrades:
 *  - Two-story frontier coaching waystation inn with attached East timber-framed horse stable
 *    wing and hayloft (16.0m x 12.0m x 12.0m, VS = 0.1m, front +Z):
 *      * Grounded fieldstone foundation plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z)
 *        cantilevered 2nd-floor guest balcony over a timber-pillared porch, warm storm lanterns
 *        (`emissive_glow` >= 2x2x2), swinging wrought-iron `waystation_signboard` (`oscillate`),
 *        and operable `inn_tavern_door` (`mode: 'actuator', travel: 'rotate'`).
 *      * Grand tavern hearth fireplace with glowing fire core (`emissive_glow` >= 2x2x2) and tall
 *        rear masonry chimney stack rising above the solid watertight wood-shingle gable roof.
 *      * Continuous 36-step smooth timber staircase (`levels_disconnected = false`) rising from
 *        Floor 1 tavern common room (0.2m) to Floor 2 guest corridor, balcony & 30-slot supply vault (3.8m).
 *      * Attached East horse stable wing with arched carriage entry, interior passage, straw-bedded
 *        stalls, projecting 2F hayloft beam with rotating `stable_hayloft_pulley`, hitching rail,
 *        and recessed stone horse-watering trough paired with strict v2 `waterLayout` (1 pool + 1
 *        `pour` spout flow, zero static water voxels).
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

export const entryId = 'c6_guild_stabled_waystation_inn';

const VS = 0.1; // 0.10m per voxel
const W = 160;
const H = 120;
const D = 120;

const MID_X = 80;
const MID_Z = 60;

// Plinth bounds
const PLINTH_X0 = 10;
const PLINTH_X1 = 150;
const PLINTH_Z0 = 12;
const PLINTH_Z1 = 108;

// Main 2-story Coaching Inn (West wing)
const INN_X0 = 14;
const INN_X1 = 100;
const INN_Z0 = 18;
const INN_Z1 = 88;
const INN_CX = 57;
const INN_CZ = 53;

// Attached Horse Stable & Hayloft (East wing)
const STABLE_X0 = 100;
const STABLE_X1 = 144;
const STABLE_Z0 = 22;
const STABLE_Z1 = 86;
const STABLE_CX = 122;
const STABLE_CZ = 54;

const GRADE = 2;       // Plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;       // Floor 2 guest deck top at y=38 (3.8m)
const PLATE = 68;      // Inn eaves at y=68 (6.8m)
const RISE = 24;       // Inn gable apex at y=92
const STABLE_PLATE = 62;
const STABLE_RISE = 20;

// South-East forecourt dry-laid stone horse-watering trough (zero static water voxels)
const TROUGH_X0 = 114;
const TROUGH_X1 = 136;
const TROUGH_Z0 = 94;
const TROUGH_Z1 = 102;
const TROUGH_FLOOR_Y = 2;
const TROUGH_LEVEL_Y = 6;
const TROUGH_RIM_Y = 8;

const PULLEY_NODE = 'stable_hayloft_pulley';
const SIGN_NODE = 'waystation_signboard';
const DOOR_NODE = 'inn_tavern_door';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const PULLEY_PIVOT = Object.freeze([nToX(STABLE_CX), nToY(52), nToZ(STABLE_Z1 + 5)]);
const SIGN_PIVOT = Object.freeze([nToX(INN_CX + 18), nToY(24), nToZ(INN_Z1 + 12)]);
const DOOR_PIVOT = Object.freeze([nToX(INN_CX - 11), nToY(GRADE + 1), nToZ(INN_Z1 + 1)]);

export const facadePlan = Object.freeze({
  a: INN_X0,
  b: STABLE_X1,
  c: INN_Z0,
  d: INN_Z1,
  mid: INN_CX,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    kind: 'stable_hoist_pulley',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: PULLEY_PIVOT,
    speed: 0.45,
  }),
  Object.freeze({
    node: SIGN_NODE,
    kind: 'hanging_waystation_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    speed: 0.8,
    amplitude: 0.14,
  }),
  Object.freeze({
    node: DOOR_NODE,
    kind: 'inn_oak_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: DOOR_PIVOT,
    amplitude: 1.45,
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
  buildingRole: 'guild_stabled_waystation_inn',
  storageProfile: Object.freeze({
    kind: 'waystation_luggage_and_supply_vault',
    slots: 30,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_inn_main_portal',
      'door',
      nToX(INN_CX), 0.2, nToZ(INN_Z1 + 14),
      nToX(INN_CX), 0.2, nToZ(INN_Z1),
      nToX(INN_CX), 0.2, nToZ(INN_Z1 - 8),
    ),
    makeSocket(
      'socket_stable_carriage_entry',
      'door',
      nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1 + 10),
      nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1),
      nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1 - 8),
    ),
    makeSocket(
      'socket_tavern_hearth_kitchen',
      'station',
      nToX(INN_CX), 0.2, nToZ(44),
      nToX(INN_CX), 1.0, nToZ(34),
      nToX(INN_CX), 0.2, nToZ(46),
    ),
    makeSocket(
      'socket_innkeeper_bar_counter',
      'counter',
      nToX(80), 0.2, nToZ(62),
      nToX(80), 1.1, nToZ(52),
      nToX(80), 0.2, nToZ(64),
    ),
    makeSocket(
      'socket_stable_horse_trough',
      'water',
      nToX(125), 0.2, nToZ(106),
      nToX(125), 0.7, nToZ(98),
      nToX(125), 0.2, nToZ(107),
    ),
    makeSocket(
      'socket_waystation_supply_vault',
      'storage',
      nToX(76), 3.8, nToZ(34),
      nToX(84), 4.4, nToZ(26),
      nToX(74), 3.8, nToZ(36),
    ),
    makeSocket(
      'socket_stable_pulley_control',
      'control',
      nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1 + 6),
      PULLEY_PIVOT[0], PULLEY_PIVOT[1], PULLEY_PIVOT[2],
      nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1 + 8),
      PULLEY_NODE,
    ),
    makeSocket(
      'socket_inn_door_control',
      'control',
      nToX(INN_CX - 14), 0.2, nToZ(INN_Z1 + 6),
      DOOR_PIVOT[0], DOOR_PIVOT[1] + 1.0, DOOR_PIVOT[2],
      nToX(INN_CX - 16), 0.2, nToZ(INN_Z1 + 8),
      DOOR_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_inn_main_portal',
      kind: 'door',
      socket: 'socket_inn_main_portal',
      at: Object.freeze([nToX(INN_CX), 0.2, nToZ(INN_Z1)]),
    }),
    Object.freeze({
      id: 'door_stable_carriage_entry',
      kind: 'door',
      socket: 'socket_stable_carriage_entry',
      at: Object.freeze([nToX(STABLE_CX), 0.2, nToZ(STABLE_Z1)]),
    }),
    Object.freeze({
      id: 'station_tavern_hearth_kitchen',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_tavern_hearth_kitchen',
      at: Object.freeze([nToX(INN_CX), 1.0, nToZ(34)]),
    }),
    Object.freeze({
      id: 'counter_innkeeper_bar',
      kind: 'counter',
      socket: 'socket_innkeeper_bar_counter',
      at: Object.freeze([nToX(80), 1.1, nToZ(52)]),
    }),
    Object.freeze({
      id: 'water_stable_horse_trough',
      kind: 'water',
      socket: 'socket_stable_horse_trough',
      at: Object.freeze([nToX(125), 0.7, nToZ(98)]),
    }),
    Object.freeze({
      id: 'storage_waystation_supply_vault',
      kind: 'storage',
      slots: 30,
      accepts: Object.freeze(['ration', 'beverage', 'luggage', 'feed', 'lantern']),
      socket: 'socket_waystation_supply_vault',
      at: Object.freeze([nToX(84), 4.4, nToZ(26)]),
    }),
    Object.freeze({
      id: 'control_stable_hayloft_pulley',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'socket_stable_pulley_control',
      at: PULLEY_PIVOT,
    }),
    Object.freeze({
      id: 'control_inn_tavern_door',
      kind: 'control',
      node: DOOR_NODE,
      socket: 'socket_inn_door_control',
      at: DOOR_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'stabled_waystation_inn',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([INN_X0, STABLE_X1, INN_Z0, INN_Z1]),
  minY: 0,
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tavern_common_room',
      name: '一层驿馆暖炉大堂',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(INN_X0 + 4), y: 0.2, z: nToZ(INN_Z0 + 4) }),
        max: Object.freeze({ x: nToX(INN_X1 - 4), y: 3.6, z: nToZ(INN_Z1 - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_guest_corridor_and_balcony',
      name: '二层旅人客房长廊与挑出木阳台',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(INN_X0 + 4), y: 3.8, z: nToZ(INN_Z0 + 4) }),
        max: Object.freeze({ x: nToX(INN_X1 - 4), y: 6.8, z: nToZ(INN_Z1 - 4) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_tavern_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(INN_CX), y: 0.2, z: nToZ(INN_Z1) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'stable_carriage_entry',
      face: 'front',
      position: Object.freeze({ x: nToX(STABLE_CX), y: 0.2, z: nToZ(STABLE_Z1) }),
      widthM: 2.6,
      heightM: 2.6,
    }),
    Object.freeze({
      id: 'rear_inn_service_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(80), y: 0.2, z: nToZ(INN_Z0) }),
      widthM: 2.0,
      heightM: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_guest_staircase',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(26), y: 0.2, z: nToZ(74) }),
      end: Object.freeze({ x: nToX(26), y: 3.8, z: nToZ(39) }),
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

function addInnWindow(g, face, plane, uCenter, vBase, halfW, winH, timberFn, shutterFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, timberFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, timberFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, timberFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, timberFn);
    g.box(u0 - 3, vBase, plane + dir * 1, u0 - 2, vTop, plane + dir * 1, shutterFn);
    g.box(u1 + 2, vBase, plane + dir * 1, u1 + 3, vTop, plane + dir * 1, shutterFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, timberFn);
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
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, timberFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, timberFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, timberFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, timberFn);
    g.box(plane + dir * 1, vBase, u0 - 3, plane + dir * 1, vTop, u0 - 2, shutterFn);
    g.box(plane + dir * 1, vBase, u1 + 2, plane + dir * 1, vTop, u1 + 3, shutterFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, timberFn);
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

function buildSolidGableRoof(g, x0, x1, z0, z1, plateY, rise, shingleFn, gableWallFn, trimFn, ridgeFn) {
  const halfSpan = Math.floor((z1 - z0) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  for (let dy = 0; dy <= rise; dy += 1) {
    const t = dy / rise;
    const zInset = Math.round(t * halfSpan);
    const zMin = z0 - 3 + zInset;
    const zMax = z1 + 3 - zInset;
    if (zMin + 3 <= zMax - 3) {
      g.box(x0, plateY + dy, zMin + 3, x0 + 3, plateY + dy, zMax - 3, gableWallFn);
      g.box(x1 - 3, plateY + dy, zMin + 3, x1, plateY + dy, zMax - 3, gableWallFn);
    }
    if (zMin <= zMax) {
      const zS1 = Math.min(zMax, zMin + 4);
      const zN0 = Math.max(zMin, zMax - 4);
      g.box(x0 - 3, plateY + dy, zMin, x1 + 3, plateY + dy + 1, zS1, shingleFn);
      g.box(x0 - 3, plateY + dy, zN0, x1 + 3, plateY + dy + 1, zMax, shingleFn);
      g.box(x0 - 3, plateY + dy, zMin, x0 - 2, plateY + dy + 1, zS1, trimFn);
      g.box(x0 - 3, plateY + dy, zN0, x0 - 2, plateY + dy + 1, zMax, trimFn);
      g.box(x1 + 2, plateY + dy, zMin, x1 + 3, plateY + dy + 1, zS1, trimFn);
      g.box(x1 + 2, plateY + dy, zN0, x1 + 3, plateY + dy + 1, zMax, trimFn);
    }
  }
  g.box(x0 - 3, plateY + rise - 1, cz - 1, x1 + 3, plateY + rise + 1, cz + 1, ridgeFn);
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

  // Immediately evaluated paint() shaders using Waystation Coaching Inn palette
  const fieldstone = paint('ashlar', 0x5e554b);
  const quoinStone = paint('ashlar', 0x8a7e6e);
  const ochreStucco = paint('plaster', 0xd4be9e);
  const timberDark = paint('timber', 0x593d26);
  const cedarTimber = paint('timber', 0x7d5432);
  const plankFloor = paint('timber', 0x9b7a52);
  const forecourtStone = paint('ashlar', 0x73685c);
  const roofShingle = paint('tile', 0x6b4f39);
  const roofRidge = paint('timber', 0x997759);
  const shutterBrown = paint('timber', 0x6b4529);
  const strawGold = paint('thatch', 0xdec06f);
  const ironDark = paint('metal', 0x332e29);
  const brassMetal = paint('metal', 0xd4a63e);

  // 1. Grounded Fieldstone Plinth & Forecourt Paving (y = 0..GRADE)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z1, fieldstone);
  g.box(PLINTH_X0 + 2, GRADE, PLINTH_Z0 + 2, PLINTH_X1 - 2, GRADE, PLINTH_Z1 - 2, forecourtStone);

  // 2. Main 2-Story Coaching Inn (West Wing: x = INN_X0..INN_X1, z = INN_Z0..INN_Z1)
  g.box(INN_X0, GRADE, INN_Z0, INN_X1, GRADE + 13, INN_Z1, fieldstone);
  g.box(INN_X0, GRADE + 14, INN_Z0, INN_X1, F2_Y, INN_Z1, ochreStucco);
  g.box(INN_X0, F2_Y + 1, INN_Z0, INN_X1, PLATE, INN_Z1, ochreStucco);
  // Carve Floor 1 Tavern Common Room (y = 3..35, 3.3m clear) & Floor 2 Guest Corridor (y = 39..66, 2.8m clear)
  g.clearBox(INN_X0 + 4, GRADE + 1, INN_Z0 + 4, INN_X1 - 4, F2_Y - 2, INN_Z1 - 4);
  g.box(INN_X0 + 4, GRADE, INN_Z0 + 4, INN_X1 - 4, GRADE, INN_Z1 - 4, plankFloor);
  g.clearBox(INN_X0 + 4, F2_Y + 1, INN_Z0 + 4, INN_X1 - 4, PLATE - 2, INN_Z1 - 4);
  g.box(INN_X0 + 4, F2_Y - 2, INN_Z0 + 4, INN_X1 - 4, F2_Y, INN_Z1 - 4, plankFloor);
  g.box(INN_X0 + 4, F2_Y - 2, INN_Z0 + 4, INN_X1 - 4, F2_Y - 2, INN_Z1 - 4, timberDark);

  // 3. Attached Timber-Framed Horse Stable Wing & Hayloft (East Wing: x = STABLE_X0..STABLE_X1)
  g.box(STABLE_X0, GRADE, STABLE_Z0, STABLE_X1, GRADE + 11, STABLE_Z1, fieldstone);
  g.box(STABLE_X0, GRADE + 12, STABLE_Z0, STABLE_X1, STABLE_PLATE, STABLE_Z1, cedarTimber);
  // Carve 1F Horse Stable & 2F Hayloft
  g.clearBox(STABLE_X0 + 3, GRADE + 1, STABLE_Z0 + 4, STABLE_X1 - 4, F2_Y - 4, STABLE_Z1 - 4);
  g.box(STABLE_X0 + 3, GRADE, STABLE_Z0 + 4, STABLE_X1 - 4, GRADE, STABLE_Z1 - 4, forecourtStone);
  g.clearBox(STABLE_X0 + 3, F2_Y - 1, STABLE_Z0 + 4, STABLE_X1 - 4, STABLE_PLATE - 2, STABLE_Z1 - 4);
  g.box(STABLE_X0 + 3, F2_Y - 3, STABLE_Z0 + 4, STABLE_X1 - 4, F2_Y - 2, STABLE_Z1 - 4, plankFloor);
  // Interior 1F passage connecting Tavern Common Room to Horse Stable
  g.clearBox(INN_X1 - 5, GRADE + 1, 66, STABLE_X0 + 5, GRADE + 24, 78);

  // 4. Continuous Smooth 36-Step Interior Timber Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 20..32, rising Northward z = 74..39 -> generous North landing z = 23..38
  g.clearBox(19, F2_Y - 3, 39, 33, F2_Y + 26, 76);
  g.clearBox(19, F2_Y + 1, 23, 33, F2_Y + 26, 39);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 74 - s;           // 74 down to 39
    g.box(20, GRADE + 1, sz, 32, syTop, sz, timberDark);
    g.box(20, syTop, sz, 32, syTop, sz, (s & 1) ? plankFloor : cedarTimber);
  }
  // Stairwell guardrail on East & South edges (z = 40..76), leaving North landing z = 23..38 open
  g.box(19, F2_Y + 1, 76, 34, F2_Y + 7, 77, cedarTimber);
  g.clearBox(20, F2_Y + 2, 76, 33, F2_Y + 5, 77);
  g.box(33, F2_Y + 1, 40, 34, F2_Y + 7, 76, cedarTimber);
  g.clearBox(33, F2_Y + 2, 42, 34, F2_Y + 5, 74);

  // 5. Four-Sided Classical Stone-and-Timber Relief + Arched Portals
  const innFront = wallFrame(g, 'front', INN_Z1);
  const innRear = wallFrame(g, 'rear', INN_Z0);
  const innLeft = wallFrame(g, 'left', INN_X0);
  const stableFront = wallFrame(g, 'front', STABLE_Z1);
  const stableRear = wallFrame(g, 'rear', STABLE_Z0);
  const stableRight = wallFrame(g, 'right', STABLE_X1);

  for (const stamp of [innFront, innRear]) {
    stamp(INN_X0, GRADE + 12, 0, INN_X1, GRADE + 13, 2, quoinStone);
    stamp(INN_X0, F2_Y - 1, 0, INN_X1, F2_Y + 1, 3, timberDark);
    stamp(INN_X0, PLATE - 2, 0, INN_X1, PLATE, 3, timberDark);
    for (const u of [INN_X0 + 3, 40, INN_CX + 17, INN_X1 - 3]) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }
  innLeft(INN_Z0, GRADE + 12, 0, INN_Z1, GRADE + 13, 2, quoinStone);
  innLeft(INN_Z0, F2_Y - 1, 0, INN_Z1, F2_Y + 1, 3, timberDark);
  innLeft(INN_Z0, PLATE - 2, 0, INN_Z1, PLATE, 3, timberDark);
  for (const u of [INN_Z0 + 3, INN_CZ, INN_Z1 - 3]) {
    steppedPier(innLeft, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
    steppedPier(innLeft, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
  }
  for (const stamp of [stableFront, stableRear]) {
    stamp(STABLE_X0, GRADE + 10, 0, STABLE_X1, GRADE + 11, 2, quoinStone);
    stamp(STABLE_X0, F2_Y - 3, 0, STABLE_X1, F2_Y - 1, 3, timberDark);
    stamp(STABLE_X0, STABLE_PLATE - 2, 0, STABLE_X1, STABLE_PLATE, 3, timberDark);
    for (const u of [STABLE_X0 + 3, STABLE_X1 - 3]) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: STABLE_PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }
  stableRight(STABLE_Z0, GRADE + 10, 0, STABLE_Z1, GRADE + 11, 2, quoinStone);
  stableRight(STABLE_Z0, F2_Y - 3, 0, STABLE_Z1, F2_Y - 1, 3, timberDark);
  for (const u of [STABLE_Z0 + 3, STABLE_CZ, STABLE_Z1 - 3]) {
    steppedPier(stableRight, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
    steppedPier(stableRight, { center: u, base: GRADE + 14, spring: STABLE_PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
  }

  // Hollow South (+Z) Main Tavern Portal, North (-Z) Service Portal, and East Stable Carriage Entry
  g.clearBox(INN_CX - 13, GRADE + 1, INN_Z1 - 5, INN_CX + 13, GRADE + 28, INN_Z1 + 5);
  archRing(innFront, {
    center: INN_CX, spring: GRADE + 16, radius: 13, thickness: 3, depth: 3,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });
  g.clearBox(70, GRADE + 1, INN_Z0 - 5, 90, GRADE + 26, INN_Z0 + 5);
  archRing(innRear, {
    center: 80, spring: GRADE + 16, radius: 10, thickness: 3, depth: 3,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });
  g.clearBox(STABLE_CX - 13, GRADE + 1, STABLE_Z1 - 5, STABLE_CX + 13, GRADE + 26, STABLE_Z1 + 5);
  archRing(stableFront, {
    center: STABLE_CX, spring: GRADE + 15, radius: 13, thickness: 3, depth: 3,
    stone: quoinStone, joint: timberDark, key: ironDark,
  });

  // 6. Cantilevered 2nd-Floor Guest Balcony, Timber Porch & Waystation Lanterns (+Z Front)
  g.box(20, F2_Y - 1, INN_Z1 + 1, 94, F2_Y, INN_Z1 + 10, plankFloor);
  g.box(20, F2_Y - 2, INN_Z1 + 1, 94, F2_Y - 2, INN_Z1 + 10, timberDark);
  // Porch support posts grounded to y = 0 + warm hanging porch lanterns (>= 2x2x2 emissive_glow)
  for (const px of [22, 42, 72, 92]) {
    g.box(px - 1, 0, INN_Z1 + 8, px + 1, F2_Y - 2, INN_Z1 + 10, timberDark);
    g.box(px - 2, 0, INN_Z1 + 7, px + 2, GRADE + 4, INN_Z1 + 11, fieldstone);
  }
  for (const lx of [42, 72]) {
    g.box(lx - 1, 25, INN_Z1 + 10, lx + 1, 27, INN_Z1 + 12, 0xffc24f, 'emissive_glow');
    g.box(lx - 2, 28, INN_Z1 + 9, lx + 2, 28, INN_Z1 + 13, ironDark);
  }
  // Projecting wrought-iron signboard bracket on East porch post (supports swinging signboard)
  g.box(72, 32, INN_Z1 + 9, 77, 33, INN_Z1 + 13, ironDark);
  // 2F Balcony cedar guardrail & hollow doorway
  g.box(20, F2_Y + 1, INN_Z1 + 9, 94, F2_Y + 8, INN_Z1 + 10, cedarTimber);
  g.clearBox(22, F2_Y + 2, INN_Z1 + 9, 92, F2_Y + 6, INN_Z1 + 10);
  for (let bx = 24; bx <= 90; bx += 6) {
    g.box(bx, F2_Y + 1, INN_Z1 + 9, bx, F2_Y + 8, INN_Z1 + 10, timberDark);
  }
  g.clearBox(INN_CX - 8, F2_Y + 1, INN_Z1 - 5, INN_CX + 8, F2_Y + 21, INN_Z1 + 5);

  // 2F Stable Hayloft Loading Doorway & Projecting Hoist Beam (supports rotating pulley)
  g.clearBox(STABLE_CX - 7, F2_Y - 1, STABLE_Z1 - 5, STABLE_CX + 7, F2_Y + 16, STABLE_Z1 + 5);
  g.box(STABLE_CX - 2, 58, STABLE_Z1 - 4, STABLE_CX + 2, 60, STABLE_Z1 + 9, timberDark);
  g.box(STABLE_CX - 1, 57, STABLE_Z1 + 4, STABLE_CX + 1, 58, STABLE_Z1 + 6, ironDark);

  // 7. Recessed Mullioned Shuttered Windows (`glassPanes = 10`)
  const glassRecords = [];
  addInnWindow(g, 'front', INN_Z1, 30, GRADE + 14, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, 30, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, 84, GRADE + 14, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, 84, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, 30, GRADE + 14, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, 30, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, 84, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'left', INN_X0, 36, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'left', INN_X0, 70, F2_Y + 6, 4, 14, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'right', STABLE_X1, STABLE_CZ, F2_Y + 2, 4, 12, timberDark, shutterBrown, glassRecords);

  // 8. Solid Watertight Pitched Wood-Shingle Gable Roofs (Inn + Stable Wing, zero slits)
  buildSolidGableRoof(g, INN_X0, INN_X1, INN_Z0, INN_Z1, PLATE, RISE, roofShingle, ochreStucco, timberDark, roofRidge);
  buildSolidGableRoof(g, STABLE_X0, STABLE_X1, STABLE_Z0, STABLE_Z1, STABLE_PLATE, STABLE_RISE, roofShingle, cedarTimber, timberDark, roofRidge);

  // 9. Grand Tavern Hearth Fireplace & Tall Masonry Chimney Stack (Rear North Wall, y = 0..104)
  g.box(INN_CX - 6, 0, INN_Z0 - 3, INN_CX + 6, GRADE + 28, INN_Z0 + 6, fieldstone);
  g.box(INN_CX - 4, GRADE + 29, INN_Z0 - 2, INN_CX + 4, 102, INN_Z0 + 5, quoinStone);
  g.box(INN_CX - 5, 102, INN_Z0 - 3, INN_CX + 5, 104, INN_Z0 + 6, fieldstone);
  // Glowing tavern hearth fire inside 1F (>= 2x2x2 emissive_glow)
  g.clearBox(INN_CX - 3, GRADE + 3, INN_Z0 + 4, INN_CX + 3, GRADE + 11, INN_Z0 + 6);
  g.box(INN_CX - 2, GRADE + 4, INN_Z0 + 2, INN_CX + 2, GRADE + 8, INN_Z0 + 4, 0xffc24f, 'emissive_glow');

  // 10. Interior Tavern Bar, Hearth Dining Table, Stable Stalls & 2F Supply Vault
  // Floor 1 Tavern hearth bench & dining table
  g.box(INN_CX - 9, GRADE + 1, 32, INN_CX + 9, GRADE + 8, 38, cedarTimber);
  g.box(INN_CX - 10, GRADE + 9, 31, INN_CX + 10, GRADE + 9, 39, plankFloor);
  // Floor 1 East Innkeeper Bar Counter
  g.box(72, GRADE + 1, 48, 88, GRADE + 9, 55, timberDark);
  g.box(71, GRADE + 10, 47, 89, GRADE + 10, 56, plankFloor);
  // Floor 1 Stable horse stall partitions & golden straw bedding
  g.box(106, GRADE + 1, 42, 138, GRADE + 12, 44, cedarTimber);
  g.box(122, GRADE + 1, 26, 124, GRADE + 12, 44, timberDark);
  g.box(108, GRADE + 1, 28, 120, GRADE + 4, 40, strawGold);
  g.box(126, GRADE + 1, 28, 138, GRADE + 4, 40, strawGold);
  // Floor 2 Hayloft golden hay bales & Inn North-East Supply Vault chest
  g.box(112, F2_Y - 1, 28, 132, F2_Y + 8, 42, strawGold);
  g.box(78, F2_Y + 1, 23, 90, F2_Y + 9, 30, timberDark);
  g.box(78, F2_Y + 5, 22, 90, F2_Y + 6, 31, brassMetal);

  // 11. Forecourt Hitching Rail & Dry-Laid Stone Horse-Watering Trough (v2 waterLayout)
  g.box(22, GRADE + 1, 102, 24, GRADE + 10, 104, timberDark);
  g.box(40, GRADE + 1, 102, 42, GRADE + 10, 104, timberDark);
  g.box(22, GRADE + 8, 103, 42, GRADE + 9, 103, cedarTimber);
  // Recessed stone horse-watering trough (zero static water voxels)
  g.box(TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, fieldstone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 2, TROUGH_Z1);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z0 - 1, quoinStone);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, quoinStone);
  // Timber water-barrel cistern & brass spout pouring into West end of trough
  g.box(TROUGH_X0 - 6, GRADE, TROUGH_Z0 + 1, TROUGH_X0 - 2, TROUGH_RIM_Y + 8, TROUGH_Z1 - 1, timberDark);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y + 4, 97, TROUGH_X0 + 1, TROUGH_RIM_Y + 5, 99, brassMetal);

  // 12. 8 Frontier Coaching Pennants & Porch Awnings (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: 22, y: 34, z: INN_Z1 + 11, w: 0.68, h: 1.50, tint: 0x9c5227, phase: 0.2 },
    { axis: 'z', x: 92, y: 34, z: INN_Z1 + 11, w: 0.68, h: 1.50, tint: 0xe8d6b7, phase: 1.0 },
    { axis: 'z', x: 40, y: F2_Y + 22, z: INN_Z1 + 3, w: 0.66, h: 1.50, tint: 0x9c5227, phase: 0.8 },
    { axis: 'z', x: INN_CX + 17, y: F2_Y + 22, z: INN_Z1 + 3, w: 0.66, h: 1.50, tint: 0xe8d6b7, phase: 1.7 },
    { axis: 'z', x: 40, y: F2_Y + 22, z: INN_Z0 - 3, w: 0.66, h: 1.50, tint: 0xe8d6b7, phase: 2.4 },
    { axis: 'z', x: INN_CX + 17, y: F2_Y + 22, z: INN_Z0 - 3, w: 0.66, h: 1.50, tint: 0x9c5227, phase: 3.1 },
    { axis: 'z', x: STABLE_X0 + 6, y: 34, z: STABLE_Z1 + 3, w: 0.66, h: 1.45, tint: 0x9c5227, phase: 1.3 },
    { axis: 'z', x: STABLE_X1 - 6, y: 34, z: STABLE_Z1 + 3, w: 0.66, h: 1.45, tint: 0xe8d6b7, phase: 2.8 },
  ];
  for (let i = 0; i < bannerAnchors.length; i += 1) {
    const b = bannerAnchors[i];
    const zWall = i < 2 ? INN_Z1 + 10 : (i >= 6 ? STABLE_Z1 : (b.z > INN_CZ ? INN_Z1 : INN_Z0));
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, timberDark);
    g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), timberDark);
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
        tint: 0xe6bc73,
        opacity: 0.44,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z + (b.z > cz ? 0.5 : -0.5)),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 horse-watering trough + 1 barrel spout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'stable_horse_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(TROUGH_X0 + 0.5), toZ(TROUGH_Z0 + 0.5)]),
          Object.freeze([toX(TROUGH_X1 + 0.5), toZ(TROUGH_Z0 + 0.5)]),
          Object.freeze([toX(TROUGH_X1 + 0.5), toZ(TROUGH_Z1 + 0.5)]),
          Object.freeze([toX(TROUGH_X0 + 0.5), toZ(TROUGH_Z1 + 0.5)]),
        ]),
        bottomY: toY(TROUGH_FLOOR_Y),
        levelY: toY(TROUGH_LEVEL_Y),
        rimY: toY(TROUGH_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'stable_trough_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(TROUGH_X0 + 1), toY(TROUGH_RIM_Y + 4), toZ(98)]),
        receiver: 'stable_horse_trough',
        landingXZ: Object.freeze([toX(TROUGH_X0 + 3), toZ(98)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 13. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Stable 2F Hayloft Hoist Pulley Wheel (4x8x8)
  const pulleyGrid = new VoxelCraftGrid(4, 8, 8, { voxelSizeMeters: VS });
  pulleyGrid.box(1, 0, 2, 2, 7, 5, ironDark);
  pulleyGrid.box(1, 2, 0, 2, 5, 7, ironDark);
  pulleyGrid.clearBox(1, 2, 2, 2, 5, 5);
  pulleyGrid.box(0, 3, 3, 3, 4, 4, brassMetal);
  const pulleyPivot = Object.freeze([toX(STABLE_CX), toY(50), toZ(STABLE_Z1 + 5)]);

  // Sub-mesh B: Swinging Waystation Coaching Signboard suspended under iron bracket (8x8x2)
  const signGrid = new VoxelCraftGrid(8, 8, 2, { voxelSizeMeters: VS });
  signGrid.box(0, 0, 0, 7, 6, 1, cedarTimber);
  signGrid.box(1, 1, 0, 6, 5, 1, brassMetal);
  signGrid.box(2, 7, 0, 2, 7, 1, ironDark);
  signGrid.box(5, 7, 0, 5, 7, 1, ironDark);
  const signPivot = Object.freeze([toX(75), toY(24), toZ(INN_Z1 + 12)]);

  // Sub-mesh C: Operable Iron-Banded Oak Tavern Main Door Leaf (11x24x2)
  const doorGrid = new VoxelCraftGrid(11, 24, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 10, 23, 1, timberDark);
  doorGrid.box(0, 3, 0, 10, 4, 1, ironDark);
  doorGrid.box(0, 19, 0, 10, 20, 1, ironDark);
  doorGrid.box(8, 11, 0, 9, 13, 1, brassMetal);
  const doorPivot = Object.freeze([toX(INN_CX - 11), toY(GRADE + 1), toZ(INN_Z1 + 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: pulleyPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: doorPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.16,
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

  const pulleyNode = buildKineticSubNode(PULLEY_NODE, pulleyGrid, pulleyPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    pulleyNode,
    signNode,
    doorNode,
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
