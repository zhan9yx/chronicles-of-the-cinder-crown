/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_stabled_waystation_inn.js
 * Phase 4 Wave P4B05 (Seat neon01) Building Upgrade (Unified Variant B 0.0625m Upgrade):
 * `c6_guild_stabled_waystation_inn` - 马厩驿馆
 * (Stabled Waystation Inn).
 *
 * Architecture & Upgrades:
 *  - Unified 0.0625m (1/16m) lattice (`S = 1.6`) with `paint()` surface craft and `ArchitecturalRelief`
 *    (`wallFrame`, `steppedPier`, `archRing`) across the two-story frontier coaching waystation inn
 *    and attached East horse stable & hayloft wing (16.0m x 12.0m x 12.0m, front +Z):
 *      * Grounded fieldstone foundation plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z)
 *        cantilevered 2nd-floor guest balcony over a timber-pillared porch, warm storm lanterns
 *        (`emissive_glow`), swinging wrought-iron `waystation_signboard` (`oscillate`), and operable
 *        `inn_tavern_door` (`mode: 'actuator', travel: 'rotate'`).
 *      * Grand tavern hearth fireplace with glowing fire core and tall rear corbeled masonry chimney
 *        stack rising above the ribbed wood-shingle gable roofs with projecting rafter tails.
 *      * Continuous 58-step smooth timber staircase (`levels_disconnected = false`) rising from
 *        Floor 1 tavern common room to Floor 2 guest corridor, balcony & 30-slot supply vault.
 *      * Attached East horse stable wing with arched carriage entry, interior passage, straw-bedded
 *        stalls, projecting 2F hayloft beam with rotating `stable_hayloft_pulley`, hitching rail,
 *        and recessed stone horse-watering trough paired with strict v2 `waterLayout`.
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

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B lattice
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 256; // 16.00m
const H = 192; // 12.00m
const D = 192; // 12.00m

const MID_X = 128;
const MID_Z = 96;

// Plinth bounds
const PLINTH_X0 = sc(10); // 16
const PLINTH_X1 = sc(150); // 240
const PLINTH_Z0 = sc(12); // 19
const PLINTH_Z1 = sc(108); // 173

// Main 2-story Coaching Inn (West wing)
const INN_X0 = sc(14); // 22
const INN_X1 = sc(100); // 160
const INN_Z0 = sc(18); // 29
const INN_Z1 = sc(88); // 141
const INN_CX = sc(57); // 91
const INN_CZ = sc(53); // 85

// Attached Horse Stable & Hayloft (East wing)
const STABLE_X0 = sc(100); // 160
const STABLE_X1 = sc(144); // 230
const STABLE_Z0 = sc(22); // 35
const STABLE_Z1 = sc(86); // 138
const STABLE_CX = sc(122); // 195
const STABLE_CZ = sc(54); // 86

const GRADE = 3; // Plinth top at y=3 (0.1875m), solid to y=0
const F2_Y = sc(38); // 61 (3.8125m)
const PLATE = sc(68); // 109 (6.8125m)
const RISE = sc(24); // 38
const STABLE_PLATE = sc(62); // 99
const STABLE_RISE = sc(20); // 32

// South-East forecourt dry-laid stone horse-watering trough (zero static water voxels)
const TROUGH_X0 = sc(114);
const TROUGH_X1 = sc(136);
const TROUGH_Z0 = sc(94);
const TROUGH_Z1 = sc(102);
const TROUGH_FLOOR_Y = GRADE;
const TROUGH_LEVEL_Y = sc(6);
const TROUGH_RIM_Y = sc(8);

const PULLEY_NODE = 'stable_hayloft_pulley';
const SIGN_NODE = 'waystation_signboard';
const DOOR_NODE = 'inn_tavern_door';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const PULLEY_PIVOT = Object.freeze([nToX(STABLE_CX), nToY(sc(52)), nToZ(STABLE_Z1 + 8)]);
const SIGN_PIVOT = Object.freeze([nToX(INN_CX + sc(18)), nToY(sc(24)), nToZ(INN_Z1 + 19)]);
const DOOR_PIVOT = Object.freeze([nToX(INN_CX - sc(11)), nToY(GRADE + 2), nToZ(INN_Z1 + 2)]);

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

const F1_M = nToY(GRADE);
const F2_M = nToY(F2_Y);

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
      nToX(INN_CX), F1_M, nToZ(INN_Z1 + sc(14)),
      nToX(INN_CX), F1_M, nToZ(INN_Z1),
      nToX(INN_CX), F1_M, nToZ(INN_Z1 - sc(8)),
    ),
    makeSocket(
      'socket_stable_carriage_entry',
      'door',
      nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1 + sc(10)),
      nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1),
      nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1 - sc(8)),
    ),
    makeSocket(
      'socket_tavern_hearth_kitchen',
      'station',
      nToX(INN_CX), F1_M, nToZ(sc(44)),
      nToX(INN_CX), 1.0, nToZ(sc(34)),
      nToX(INN_CX), F1_M, nToZ(sc(46)),
    ),
    makeSocket(
      'socket_innkeeper_bar_counter',
      'counter',
      nToX(sc(80)), F1_M, nToZ(sc(62)),
      nToX(sc(80)), 1.1, nToZ(sc(52)),
      nToX(sc(80)), F1_M, nToZ(sc(64)),
    ),
    makeSocket(
      'socket_stable_horse_trough',
      'water',
      nToX(sc(125)), F1_M, nToZ(sc(106)),
      nToX(sc(125)), 0.7, nToZ(sc(98)),
      nToX(sc(125)), F1_M, nToZ(sc(107)),
    ),
    makeSocket(
      'socket_waystation_supply_vault',
      'storage',
      nToX(sc(76)), F2_M, nToZ(sc(34)),
      nToX(sc(84)), 4.4, nToZ(sc(26)),
      nToX(sc(74)), F2_M, nToZ(sc(36)),
    ),
    makeSocket(
      'socket_stable_pulley_control',
      'control',
      nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1 + sc(6)),
      PULLEY_PIVOT[0], PULLEY_PIVOT[1], PULLEY_PIVOT[2],
      nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1 + sc(8)),
      PULLEY_NODE,
    ),
    makeSocket(
      'socket_inn_door_control',
      'control',
      nToX(INN_CX - sc(14)), F1_M, nToZ(INN_Z1 + sc(6)),
      DOOR_PIVOT[0], DOOR_PIVOT[1] + 1.0, DOOR_PIVOT[2],
      nToX(INN_CX - sc(16)), F1_M, nToZ(INN_Z1 + sc(8)),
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
      at: Object.freeze([nToX(INN_CX), F1_M, nToZ(INN_Z1)]),
    }),
    Object.freeze({
      id: 'door_stable_carriage_entry',
      kind: 'door',
      socket: 'socket_stable_carriage_entry',
      at: Object.freeze([nToX(STABLE_CX), F1_M, nToZ(STABLE_Z1)]),
    }),
    Object.freeze({
      id: 'station_tavern_hearth_kitchen',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_tavern_hearth_kitchen',
      at: Object.freeze([nToX(INN_CX), 1.0, nToZ(sc(34))]),
    }),
    Object.freeze({
      id: 'counter_innkeeper_bar',
      kind: 'counter',
      socket: 'socket_innkeeper_bar_counter',
      at: Object.freeze([nToX(sc(80)), 1.1, nToZ(sc(52))]),
    }),
    Object.freeze({
      id: 'water_stable_horse_trough',
      kind: 'water',
      socket: 'socket_stable_horse_trough',
      at: Object.freeze([nToX(sc(125)), 0.7, nToZ(sc(98))]),
    }),
    Object.freeze({
      id: 'storage_waystation_supply_vault',
      kind: 'storage',
      slots: 30,
      accepts: Object.freeze(['ration', 'beverage', 'luggage', 'feed', 'lantern']),
      socket: 'socket_waystation_supply_vault',
      at: Object.freeze([nToX(sc(84)), 4.4, nToZ(sc(26))]),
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
  levels: Object.freeze([F1_M, F2_M]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([F1_M, F2_M]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tavern_common_room',
      name: '一层驿馆暖炉大堂',
      floor: 0,
      floorY: F1_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(INN_X0 + 6), y: F1_M, z: nToZ(INN_Z0 + 6) }),
        max: Object.freeze({ x: nToX(INN_X1 - 6), y: 3.6, z: nToZ(INN_Z1 - 6) }),
      }),
    }),
    Object.freeze({
      id: 'upper_guest_corridor_and_balcony',
      name: '二层旅人客房长廊与挑出木阳台',
      floor: 1,
      floorY: F2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(INN_X0 + 6), y: F2_M, z: nToZ(INN_Z0 + 6) }),
        max: Object.freeze({ x: nToX(INN_X1 - 6), y: 6.8, z: nToZ(INN_Z1 - 6) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_tavern_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(INN_CX), y: F1_M, z: nToZ(INN_Z1) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'stable_carriage_entry',
      face: 'front',
      position: Object.freeze({ x: nToX(STABLE_CX), y: F1_M, z: nToZ(STABLE_Z1) }),
      widthM: 2.6,
      heightM: 2.6,
    }),
    Object.freeze({
      id: 'rear_inn_service_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(sc(80)), y: F1_M, z: nToZ(INN_Z0) }),
      widthM: 2.0,
      heightM: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_guest_staircase',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(sc(26)), y: F1_M, z: nToZ(sc(74)) }),
      end: Object.freeze({ x: nToX(sc(26)), y: F2_M, z: nToZ(sc(39)) }),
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
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 2, vBase - 2, plane, u1 + 2, vBase + 1, plane + dir * 3, timberFn);
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, timberFn);
    g.box(u0 - 2, vBase, plane, u0 + 1, vTop, plane + dir * 2, timberFn);
    g.box(u1 - 1, vBase, plane, u1 + 2, vTop, plane + dir * 2, timberFn);
    g.box(u0 - 5, vBase, plane + dir * 2, u0 - 3, vTop, plane + dir * 2, shutterFn);
    g.box(u1 + 3, vBase, plane + dir * 2, u1 + 5, vTop, plane + dir * 2, shutterFn);
    // Cross mullions
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, timberFn);
    g.box(u0 + 1, Math.floor((vBase + vTop) * 0.5), plane, u1 - 1, Math.floor((vBase + vTop) * 0.5), plane, timberFn);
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
    const xIn = Math.min(plane - dir * 6, plane + dir * 3);
    const xOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(xIn, vBase + 1, u0 + 1, xOut, vTop - 1, u1 - 1);
    g.box(plane, vBase - 2, u0 - 2, plane + dir * 3, vBase + 1, u1 + 2, timberFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, timberFn);
    g.box(plane, vBase, u0 - 2, plane + dir * 2, vTop, u0 + 1, timberFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 2, timberFn);
    g.box(plane + dir * 2, vBase, u0 - 5, plane + dir * 2, vTop, u0 - 3, shutterFn);
    g.box(plane + dir * 2, vBase, u1 + 3, plane + dir * 2, vTop, u1 + 5, shutterFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, timberFn);
    g.box(plane, Math.floor((vBase + vTop) * 0.5), u0 + 1, plane, Math.floor((vBase + vTop) * 0.5), u1 - 1, timberFn);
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

function buildSolidGableRoof(g, x0, x1, z0, z1, plateY, rise, shingleFn, ribFn, solidUnder, gableWallFn, trimFn, ridgeFn) {
  const halfSpan = Math.floor((z1 - z0) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  // Projecting timber rafter tails under eaves
  for (let rx = x0; rx <= x1; rx += 10) {
    g.box(rx, plateY - 2, z0 - 4, rx + 1, plateY - 1, z0, trimFn);
    g.box(rx, plateY - 2, z1, rx + 1, plateY - 1, z1 + 4, trimFn);
  }
  for (let dy = 0; dy <= rise; dy += 1) {
    const t = dy / rise;
    const zInset = Math.round(t * halfSpan);
    const zMin = z0 - 4 + zInset;
    const zMax = z1 + 4 - zInset;
    if (zMin + 4 <= zMax - 4) {
      g.box(x0, plateY + dy, zMin + 4, x0 + 4, plateY + dy, zMax - 4, gableWallFn);
      g.box(x1 - 4, plateY + dy, zMin + 4, x1, plateY + dy, zMax - 4, gableWallFn);
    }
    if (zMin <= zMax) {
      // Solidified unwalkable roof interior volume (saves hidden inner-roof verts!)
      g.box(x0 - 4, plateY + dy, zMin, x1 + 4, plateY + dy, zMax, solidUnder);
      const zS1 = Math.min(zMax, zMin + 4);
      const zN0 = Math.max(zMin, zMax - 4);
      g.box(x0 - 4, plateY + dy + 1, zMin, x1 + 4, plateY + dy + 1, zS1, shingleFn);
      g.box(x0 - 4, plateY + dy + 1, zN0, x1 + 4, plateY + dy + 1, zMax, shingleFn);
      g.box(x0 - 4, plateY + dy, zMin, x0 - 3, plateY + dy + 1, zS1, trimFn);
      g.box(x0 - 4, plateY + dy, zN0, x0 - 3, plateY + dy + 1, zMax, trimFn);
      g.box(x1 + 3, plateY + dy, zMin, x1 + 4, plateY + dy + 1, zS1, trimFn);
      g.box(x1 + 3, plateY + dy, zN0, x1 + 4, plateY + dy + 1, zMax, trimFn);
      if (dy % 3 === 0 && dy < rise - 2) {
        for (let tx = x0; tx <= x1; tx += 12) {
          g.box(tx, plateY + dy + 2, zMin, tx, plateY + dy + 2, zMin + 1, ribFn);
          g.box(tx, plateY + dy + 2, zMax - 1, tx, plateY + dy + 2, zMax, ribFn);
        }
      }
    }
  }
  g.box(x0 - 4, plateY + rise, cz - 2, x1 + 4, plateY + rise + 2, cz + 2, ridgeFn);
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
    id: "stable_horse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1143,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "stable_horse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.5,
          y: 0.8125,
          z: 3.7813,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "stable_horse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.5,
          y: 0.9625,
          z: 3.525,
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
    id: "stable_horse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.5,
      y: 1.0625,
      z: 3.7813,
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

  // Immediately evaluated paint() shaders using Waystation Coaching Inn palette
  const fieldstone = paint('ashlar', 0x5e554b);
  const quoinStone = paint('ashlar', 0x8a7e6e);
  const ochreStucco = paint('plaster', 0xd4be9e);
  const timberDark = paint('timber', 0x593d26);
  const cedarTimber = paint('timber', 0x7d5432);
  const plankFloor = paint('timber', 0x9b7a52);
  const forecourtStone = paint('ashlar', 0x73685c);
  const roofShingle = paint('tile', 0x6b4f39);
  const roofShingleRib = paint('tile', 0x553d2b);
  const roofRidge = paint('timber', 0x997759);
  const shutterBrown = paint('timber', 0x6b4529);
  const strawGold = paint('thatch', 0xdec06f);
  const ironDark = paint('metal', 0x332e29);
  const brassMetal = paint('metal', 0xd4a63e);

  // Clean greedy-meshable interior wall linings & hidden slab soffits (keeps S=1.6 <= 335k verts)
  const INT_STONE = 0x5b5248;
  const INT_STUCCO = 0xcfb999;
  const INT_CEDAR = 0x78502f;
  const SOLID_TIMBER = paint('timber', 0x553a24);
  const SOLID_SHINGLE = paint('tile', 0x5c422f);
  const upperStucco = paint('plaster', 0xdfcaa9);
  const chimneyStone = paint('ashlar', 0x776b5e);
  const stableShingle = paint('tile', 0x78583e);
  const troughStone = paint('ashlar', 0x675d52);
  const copperTrim = paint('glaze', 0x4b7466);
  const tavernRunner = paint('silk', 0x9c3228);
  const hearthRug = paint('silk', 0x2d4b6e);
  const balconyPlank = paint('timber', 0xa68358);
  const capStone = paint('ashlar', 0x9a8d7b);
  const mossBase = paint('glaze', 0x456b4d);
  const guestRunner = paint('silk', 0x2f5e5a);

  // 1. Grounded Fieldstone Plinth & Forecourt Paving (y = 0..GRADE)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE - 1, PLINTH_Z1, fieldstone);
  g.box(PLINTH_X0, GRADE, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z1, fieldstone);
  g.box(PLINTH_X0 + 3, GRADE, PLINTH_Z0 + 3, PLINTH_X1 - 3, GRADE, PLINTH_Z1 - 3, forecourtStone);

  // 2. Main 2-Story Coaching Inn (West Wing: outer 2 cells painted, inner 4 cells solid lining)
  const dadoH = sc(13);
  g.box(INN_X0, GRADE, INN_Z0, INN_X1, GRADE + dadoH, INN_Z1, fieldstone);
  g.box(INN_X0, GRADE + dadoH + 1, INN_Z0, INN_X1, PLATE, INN_Z1, ochreStucco);
  

  // Carve Floor 1 Tavern Common Room & Floor 2 Guest Corridor
  g.clearBox(INN_X0 + 6, GRADE + 1, INN_Z0 + 6, INN_X1 - 6, F2_Y - 3, INN_Z1 - 6);
  g.box(INN_X0 + 6, GRADE, INN_Z0 + 6, INN_X1 - 6, GRADE, INN_Z1 - 6, plankFloor);
  g.clearBox(INN_X0 + 6, F2_Y + 1, INN_Z0 + 6, INN_X1 - 6, PLATE - 3, INN_Z1 - 6);
  g.box(INN_X0 + 6, F2_Y - 3, INN_Z0 + 6, INN_X1 - 6, F2_Y - 1, INN_Z1 - 6, SOLID_TIMBER);
  g.box(INN_X0 + 6, F2_Y, INN_Z0 + 6, INN_X1 - 6, F2_Y, INN_Z1 - 6, plankFloor);
  g.box(INN_X0 + 28, F2_Y, INN_Z0 + 28, INN_X1 - 14, F2_Y, INN_Z1 - 24, guestRunner);

  // 3. Attached Timber-Framed Horse Stable Wing & Hayloft (East Wing)
  const stDado = sc(11);
  g.box(STABLE_X0, GRADE, STABLE_Z0, STABLE_X1, GRADE + stDado, STABLE_Z1, fieldstone);
  g.box(STABLE_X0, GRADE + stDado + 1, STABLE_Z0, STABLE_X1, STABLE_PLATE, STABLE_Z1, cedarTimber);
  

  // Carve 1F Horse Stable & 2F Hayloft
  g.clearBox(STABLE_X0 + 5, GRADE + 1, STABLE_Z0 + 6, STABLE_X1 - 6, F2_Y - 6, STABLE_Z1 - 6);
  g.box(STABLE_X0 + 5, GRADE, STABLE_Z0 + 6, STABLE_X1 - 6, GRADE, STABLE_Z1 - 6, forecourtStone);
  g.clearBox(STABLE_X0 + 5, F2_Y - 2, STABLE_Z0 + 6, STABLE_X1 - 6, STABLE_PLATE - 3, STABLE_Z1 - 6);
  g.box(STABLE_X0 + 5, F2_Y - 5, STABLE_Z0 + 6, STABLE_X1 - 6, F2_Y - 4, STABLE_Z1 - 6, SOLID_TIMBER);
  g.box(STABLE_X0 + 5, F2_Y - 3, STABLE_Z0 + 6, STABLE_X1 - 6, F2_Y - 3, STABLE_Z1 - 6, plankFloor);
  // Interior 1F passage connecting Tavern Common Room to Horse Stable
  g.clearBox(INN_X1 - 8, GRADE + 1, sc(66), STABLE_X0 + 8, GRADE + sc(24), sc(78));

  // 4. Continuous Smooth 58-Step Interior Timber Staircase (GRADE=3 -> F2_Y=61)
  const ST_X0 = sc(20); // 32
  const ST_X1 = sc(32); // 51 (20 voxels = 1.25m wide)
  const STEPS = F2_Y - GRADE; // 58
  const ST_START_Z = sc(74); // 118 -> ends at 118 - 57 = 61 (North landing z = 35..60)
  g.clearBox(ST_X0 - 1, F2_Y - 4, ST_START_Z - STEPS, ST_X1 + 2, F2_Y + 42, ST_START_Z + 3);
  g.clearBox(ST_X0 - 1, F2_Y + 1, sc(23), ST_X1 + 2, F2_Y + 42, ST_START_Z - STEPS + 1);
  for (let s = 0; s < STEPS; s += 1) {
    const syTop = GRADE + s + 1;
    const sz = ST_START_Z - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, syTop - 1, sz, SOLID_TIMBER);
    g.box(ST_X0, syTop, sz, ST_X1, syTop, sz, (s & 1) ? plankFloor : cedarTimber);
  }
  // Stairwell guardrail on East & South edges
  g.box(ST_X0 - 1, F2_Y + 1, ST_START_Z + 2, ST_X1 + 3, F2_Y + 11, ST_START_Z + 3, SOLID_TIMBER);
  g.clearBox(ST_X0 + 1, F2_Y + 3, ST_START_Z + 2, ST_X1 + 1, F2_Y + 8, ST_START_Z + 3);
  g.box(ST_X1 + 2, F2_Y + 1, ST_START_Z - STEPS + 2, ST_X1 + 3, F2_Y + 11, ST_START_Z + 2, SOLID_TIMBER);
  g.clearBox(ST_X1 + 2, F2_Y + 3, ST_START_Z - STEPS + 4, ST_X1 + 3, F2_Y + 8, ST_START_Z, SOLID_TIMBER);

  // 5. Four-Sided Classical Stone-and-Timber Relief (`wallFrame`, `steppedPier`, `archRing`)
  const innFront = wallFrame(g, 'front', INN_Z1);
  const innRear = wallFrame(g, 'rear', INN_Z0);
  const innLeft = wallFrame(g, 'left', INN_X0);
  const stableFront = wallFrame(g, 'front', STABLE_Z1);
  const stableRear = wallFrame(g, 'rear', STABLE_Z0);
  const stableRight = wallFrame(g, 'right', STABLE_X1);

  for (const stamp of [innFront, innRear]) {
    stamp(INN_X0, GRADE + dadoH - 2, 0, INN_X1, GRADE + dadoH, 3, quoinStone);
    stamp(INN_X0, F2_Y - 2, 0, INN_X1, F2_Y + 1, 4, timberDark);
    stamp(INN_X0, PLATE - 3, 0, INN_X1, PLATE, 4, timberDark);
    for (const u of [INN_X0 + 5, sc(40), INN_CX + sc(17), INN_X1 - 5]) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + dadoH, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + dadoH + 1, spring: PLATE - 3, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }
  innLeft(INN_Z0, GRADE + dadoH - 2, 0, INN_Z1, GRADE + dadoH, 3, quoinStone);
  innLeft(INN_Z0, F2_Y - 2, 0, INN_Z1, F2_Y + 1, 4, timberDark);
  innLeft(INN_Z0, PLATE - 3, 0, INN_Z1, PLATE, 4, timberDark);
  for (const u of [INN_Z0 + 5, INN_CZ, INN_Z1 - 5]) {
    steppedPier(innLeft, { center: u, base: 0, spring: GRADE + dadoH, half: 3, stone: quoinStone, trim: fieldstone });
    steppedPier(innLeft, { center: u, base: GRADE + dadoH + 1, spring: PLATE - 3, half: 2, stone: timberDark, trim: cedarTimber });
  }
  for (const stamp of [stableFront, stableRear]) {
    stamp(STABLE_X0, GRADE + stDado - 2, 0, STABLE_X1, GRADE + stDado, 3, quoinStone);
    stamp(STABLE_X0, F2_Y - 5, 0, STABLE_X1, F2_Y - 2, 4, timberDark);
    stamp(STABLE_X0, STABLE_PLATE - 3, 0, STABLE_X1, STABLE_PLATE, 4, timberDark);
    for (const u of [STABLE_X0 + 5, STABLE_X1 - 5]) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + dadoH, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + dadoH + 1, spring: STABLE_PLATE - 3, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }
  stableRight(STABLE_Z0, GRADE + stDado - 2, 0, STABLE_Z1, GRADE + stDado, 3, quoinStone);
  stableRight(STABLE_Z0, F2_Y - 5, 0, STABLE_Z1, F2_Y - 2, 4, timberDark);
  for (const u of [STABLE_Z0 + 5, STABLE_CZ, STABLE_Z1 - 5]) {
    steppedPier(stableRight, { center: u, base: 0, spring: GRADE + dadoH, half: 3, stone: quoinStone, trim: fieldstone });
    steppedPier(stableRight, { center: u, base: GRADE + dadoH + 1, spring: STABLE_PLATE - 3, half: 2, stone: timberDark, trim: cedarTimber });
  }

  // Hollow South (+Z) Main Tavern Portal, North (-Z) Service Portal, and East Stable Carriage Entry
  const mainRad = sc(13); // 21
  const mainSpring = GRADE + sc(16); // 29
  g.clearBox(INN_CX - mainRad, GRADE + 1, INN_Z1 - 8, INN_CX + mainRad, GRADE + sc(28), INN_Z1 + 8);
  archRing(innFront, {
    center: INN_CX, spring: mainSpring, radius: mainRad, thickness: 4, depth: 4,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });

  const rearRad = sc(10); // 16
  g.clearBox(sc(80) - rearRad, GRADE + 1, INN_Z0 - 8, sc(80) + rearRad, GRADE + sc(26), INN_Z0 + 8);
  archRing(innRear, {
    center: sc(80), spring: mainSpring, radius: rearRad, thickness: 4, depth: 4,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });

  const stRad = sc(13); // 21
  g.clearBox(STABLE_CX - stRad, GRADE + 1, STABLE_Z1 - 8, STABLE_CX + stRad, GRADE + sc(26), STABLE_Z1 + 8);
  archRing(stableFront, {
    center: STABLE_CX, spring: GRADE + sc(15), radius: stRad, thickness: 4, depth: 4,
    stone: quoinStone, joint: timberDark, key: ironDark,
  });

  // 6. Cantilevered 2nd-Floor Guest Balcony, Timber Porch & Waystation Lanterns (+Z Front)
  g.box(sc(20), F2_Y - 3, INN_Z1 + 1, sc(94), F2_Y - 1, INN_Z1 + 16, SOLID_TIMBER);
  g.box(sc(20), F2_Y, INN_Z1 + 1, sc(94), F2_Y, INN_Z1 + 16, balconyPlank);
  for (const px of [sc(22), sc(42), sc(72), sc(92)]) {
    g.box(px - 2, 0, INN_Z1 + 13, px + 2, F2_Y - 3, INN_Z1 + 16, timberDark);
    g.box(px - 3, 0, INN_Z1 + 11, px + 3, GRADE + 6, INN_Z1 + 17, fieldstone);
  }
  for (const lx of [sc(42), sc(72)]) {
    g.box(lx - 2, sc(25), INN_Z1 + 16, lx + 2, sc(27), INN_Z1 + 19, 0xffc24f, 'emissive_glow');
    g.box(lx - 3, sc(28), INN_Z1 + 15, lx + 3, sc(28) + 1, INN_Z1 + 20, ironDark);
  }
  // Projecting wrought-iron signboard bracket on East porch post
  g.box(sc(72), sc(32), INN_Z1 + 14, sc(77), sc(33), INN_Z1 + 21, ironDark);
  // 2F Balcony cedar guardrail & hollow doorway
  g.box(sc(20), F2_Y + 1, INN_Z1 + 14, sc(94), F2_Y + 13, INN_Z1 + 16, cedarTimber);
  g.clearBox(sc(22), F2_Y + 3, INN_Z1 + 14, sc(92), F2_Y + 10, INN_Z1 + 16);
  for (let bx = sc(24); bx <= sc(90); bx += 10) {
    g.box(bx, F2_Y + 1, INN_Z1 + 14, bx + 1, F2_Y + 13, INN_Z1 + 16, timberDark);
  }
  g.clearBox(INN_CX - 13, F2_Y + 1, INN_Z1 - 8, INN_CX + 13, F2_Y + 34, INN_Z1 + 8);

  // 2F Stable Hayloft Loading Doorway & Projecting Hoist Beam
  g.clearBox(STABLE_CX - 11, F2_Y - 2, STABLE_Z1 - 8, STABLE_CX + 11, F2_Y + 26, STABLE_Z1 + 8);
  g.box(STABLE_CX - 3, sc(58), STABLE_Z1 - 6, STABLE_CX + 3, sc(60), STABLE_Z1 + 14, timberDark);
  g.box(STABLE_CX - 2, sc(57), STABLE_Z1 + 6, STABLE_CX + 2, sc(58), STABLE_Z1 + 10, ironDark);

  // 7. Recessed Mullioned Shuttered Windows (`glassPanes = 10`)
  const glassRecords = [];
  const winHW = sc(4); // 6
  const winH = sc(14); // 22
  addInnWindow(g, 'front', INN_Z1, sc(30), GRADE + sc(14), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, sc(30), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, sc(84), GRADE + sc(14), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'front', INN_Z1, sc(84), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, sc(30), GRADE + sc(14), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, sc(30), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'rear', INN_Z0, sc(84), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'left', INN_X0, sc(36), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'left', INN_X0, sc(70), F2_Y + sc(6), winHW, winH, timberDark, shutterBrown, glassRecords);
  addInnWindow(g, 'right', STABLE_X1, STABLE_CZ, F2_Y + sc(2), winHW, sc(12), timberDark, shutterBrown, glassRecords);

  // 8. Solid Watertight Pitched Wood-Shingle Gable Roofs with Ribs & Rafter Tails
  buildSolidGableRoof(g, INN_X0, INN_X1, INN_Z0, INN_Z1, PLATE, RISE, roofShingle, roofShingleRib, SOLID_SHINGLE, upperStucco, timberDark, roofRidge);
  buildSolidGableRoof(g, STABLE_X0, STABLE_X1, STABLE_Z0, STABLE_Z1, STABLE_PLATE, STABLE_RISE, stableShingle, roofShingleRib, SOLID_SHINGLE, cedarTimber, timberDark, copperTrim);

  // 9. Grand Tavern Hearth Fireplace & Corbeled Masonry Chimney Stack (Rear North Wall)
  const chimTop = sc(104); // 166
  g.box(INN_CX - 10, 0, INN_Z0 - 5, INN_CX + 10, GRADE + sc(28), INN_Z0 + 10, fieldstone);
  g.box(INN_CX - 6, GRADE + sc(28) + 1, INN_Z0 - 3, INN_CX + 6, chimTop - 5, INN_Z0 + 8, chimneyStone);
  // Multi-tier corbeled stone chimney crown
  g.box(INN_CX - 8, chimTop - 5, INN_Z0 - 4, INN_CX + 8, chimTop - 3, INN_Z0 + 9, fieldstone);
  g.box(INN_CX - 9, chimTop - 2, INN_Z0 - 5, INN_CX + 9, chimTop, INN_Z0 + 10, capStone);
  // Glowing tavern hearth fire inside 1F
  g.clearBox(INN_CX - 5, GRADE + 5, INN_Z0 + 6, INN_CX + 5, GRADE + 18, INN_Z0 + 10);
  g.box(INN_CX - 3, GRADE + 6, INN_Z0 + 3, INN_CX + 3, GRADE + 13, INN_Z0 + 6, 0xffc24f, 'emissive_glow');

  // 10. Interior Tavern Bar, Hearth Dining Table, Stable Stalls & 2F Supply Vault
  g.box(INN_CX - 14, GRADE + 1, sc(32), INN_CX + 14, GRADE + 13, sc(38), SOLID_TIMBER);
  g.box(INN_CX - 16, GRADE + 14, sc(31), INN_CX + 16, GRADE + 15, sc(39), plankFloor);
  g.box(INN_CX - 12, GRADE + 16, sc(33), INN_CX + 12, GRADE + 16, sc(37), tavernRunner);
  g.box(INN_CX - 22, GRADE, sc(42), INN_CX + 22, GRADE, sc(60), hearthRug);
  g.box(sc(72), GRADE + 1, sc(48), sc(88), GRADE + 14, sc(55), SOLID_TIMBER);
  g.box(sc(71), GRADE + 15, sc(47), sc(89), GRADE + 16, sc(56), plankFloor);
  g.box(sc(106), GRADE + 1, sc(42), sc(138), GRADE + 19, sc(44), cedarTimber);
  g.box(sc(122), GRADE + 1, sc(26), sc(124), GRADE + 19, sc(44), timberDark);
  g.box(sc(108), GRADE + 1, sc(28), sc(120), GRADE + 6, sc(40), strawGold);
  g.box(sc(126), GRADE + 1, sc(28), sc(138), GRADE + 6, sc(40), strawGold);
  g.box(sc(112), F2_Y - 2, sc(28), sc(132), F2_Y + 13, sc(42), strawGold);
  g.box(sc(78), F2_Y + 1, sc(23), sc(90), F2_Y + 14, sc(30), SOLID_TIMBER);
  g.box(sc(78), F2_Y + 8, sc(22), sc(90), F2_Y + 10, sc(31), brassMetal);

  // 11. Forecourt Hitching Rail & Dry-Laid Stone Horse-Watering Trough (v2 waterLayout)
  g.box(sc(22), GRADE + 1, sc(102), sc(24), GRADE + 16, sc(104), timberDark);
  g.box(sc(40), GRADE + 1, sc(102), sc(42), GRADE + 16, sc(104), timberDark);
  g.box(sc(22), GRADE + 13, sc(103), sc(42), GRADE + 14, sc(103) + 1, cedarTimber);
  // Recessed stone horse-watering trough (zero static water voxels)
  g.box(TROUGH_X0 - 3, 0, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, troughStone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 3, TROUGH_Z1);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z0 - 1, quoinStone);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, quoinStone);
  g.box(TROUGH_X0 - 4, GRADE, TROUGH_Z0 - 4, TROUGH_X1 + 4, GRADE + 2, TROUGH_Z1 + 4, mossBase);
  g.box(TROUGH_X0 - 3, GRADE, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y - 1, TROUGH_Z1 + 3, troughStone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 3, TROUGH_Z1);
  // Timber water-barrel cistern & brass spout pouring into West end of trough
  g.box(TROUGH_X0 - 10, GRADE, TROUGH_Z0 + 2, TROUGH_X0 - 3, TROUGH_RIM_Y + 13, TROUGH_Z1 - 2, timberDark);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y + 6, sc(97), TROUGH_X0 + 2, TROUGH_RIM_Y + 8, sc(99), brassMetal);

  // 12. 8 Frontier Coaching Pennants & Porch Awnings (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: sc(22), y: sc(34), z: INN_Z1 + 17, w: 0.68, h: 1.50, tint: 0x9c5227, phase: 0.2 },
    { axis: 'z', x: sc(92), y: sc(34), z: INN_Z1 + 17, w: 0.68, h: 1.50, tint: 0xe8d6b7, phase: 1.0 },
    { axis: 'z', x: sc(40), y: F2_Y + sc(22), z: INN_Z1 + 5, w: 0.66, h: 1.50, tint: 0x9c5227, phase: 0.8 },
    { axis: 'z', x: INN_CX + sc(17), y: F2_Y + sc(22), z: INN_Z1 + 5, w: 0.66, h: 1.50, tint: 0xe8d6b7, phase: 1.7 },
    { axis: 'z', x: sc(40), y: F2_Y + sc(22), z: INN_Z0 - 5, w: 0.66, h: 1.50, tint: 0xe8d6b7, phase: 2.4 },
    { axis: 'z', x: INN_CX + sc(17), y: F2_Y + sc(22), z: INN_Z0 - 5, w: 0.66, h: 1.50, tint: 0x9c5227, phase: 3.1 },
    { axis: 'z', x: STABLE_X0 + 10, y: sc(34), z: STABLE_Z1 + 5, w: 0.66, h: 1.45, tint: 0x9c5227, phase: 1.3 },
    { axis: 'z', x: STABLE_X1 - 10, y: sc(34), z: STABLE_Z1 + 5, w: 0.66, h: 1.45, tint: 0xe8d6b7, phase: 2.8 },
  ];
  for (let i = 0; i < bannerAnchors.length; i += 1) {
    const b = bannerAnchors[i];
    const zWall = i < 2 ? INN_Z1 + 16 : (i >= 6 ? STABLE_Z1 : (b.z > INN_CZ ? INN_Z1 : INN_Z0));
    g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 2, b.z + 1, SOLID_TIMBER);
    g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 2, Math.max(zWall, b.z), SOLID_TIMBER);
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
          toZ(b.z + (b.z > cz ? 1 : -1)),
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
  

  // 13. Build 3 Real Separable Kinetic Sub-Meshes (scaled to 0.0625m, minY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Stable 2F Hayloft Hoist Pulley Wheel (6x13x13)
  const pulleyGrid = new VoxelCraftGrid(6, 13, 13, { voxelSizeMeters: VS });
  pulleyGrid.box(2, 0, 3, 3, 12, 9, ironDark);
  pulleyGrid.box(2, 3, 0, 3, 9, 12, ironDark);
  pulleyGrid.clearBox(2, 3, 3, 3, 9, 9);
  pulleyGrid.box(0, 5, 5, 5, 7, 7, brassMetal);
  const pulleyPivot = Object.freeze([toX(STABLE_CX), toY(sc(50)), toZ(STABLE_Z1 + 8)]);

  // Sub-mesh B: Swinging Waystation Coaching Signboard suspended under iron bracket (13x13x3)
  const signGrid = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(0, 0, 0, 12, 10, 2, cedarTimber);
  signGrid.box(2, 2, 0, 10, 8, 2, brassMetal);
  signGrid.box(3, 11, 0, 4, 12, 2, ironDark);
  signGrid.box(8, 11, 0, 9, 12, 2, ironDark);
  const signPivot = Object.freeze([toX(sc(75)), toY(sc(24)), toZ(INN_Z1 + 19)]);

  // Sub-mesh C: Operable Iron-Banded Oak Tavern Main Door Leaf (18x38x3)
  const doorGrid = new VoxelCraftGrid(18, 38, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 17, 37, 2, timberDark);
  doorGrid.box(0, 5, 0, 17, 7, 2, ironDark);
  doorGrid.box(0, 30, 0, 17, 32, 2, ironDark);
  doorGrid.box(13, 17, 0, 15, 21, 2, brassMetal);
  const doorPivot = Object.freeze([toX(INN_CX - sc(11)), toY(GRADE + 2), toZ(INN_Z1 + 2)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.0626,10.4375,9.6876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.3316,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.857,0,0],"yaw":0,"sizeM":[0.99,4.375,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.3316,0,0],"yaw":0,"sizeM":[0.99,4.375,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.175,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.857,"z":0,"hx":3.0743,"hz":3.7438,"floorY":0,"ceiling":3.995},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":3.0943,"z":-1.7321,"hx":2.837,"hz":2.0117,"floorY":0,"ceiling":3.995},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":3.0943,"z":2.0317,"hx":2.837,"hz":1.7122,"floorY":0,"ceiling":3.995},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.857,"z":0,"hx":3.0743,"hz":3.7438,"floorY":4.175,"ceiling":3.995},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":3.0943,"z":0,"hx":2.837,"hz":3.7438,"floorY":4.175,"ceiling":3.995}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.0124,0,-1.7321],[1.3921,0,-1.7321]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[3.0943,0,-0.5251],[3.0943,0,1.0044]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.0124,4.175,0],[1.3921,4.175,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.857,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[3.0943,0,-1.7321]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[3.0943,0,2.0317]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.857,4.175,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[3.0943,4.175,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.175,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.3316,"z":0,"hx":2.5997,"hz":3.7438,"floorY":0,"ceiling":3.995},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.6198,"z":-2.0316,"hx":3.3116,"hz":1.7122,"floorY":0,"ceiling":3.995},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.6198,"z":1.7322,"hx":3.3116,"hz":2.0117,"floorY":0,"ceiling":3.995},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.3316,"z":0,"hx":2.5997,"hz":3.7438,"floorY":4.175,"ceiling":3.995},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.6198,"z":0,"hx":3.3116,"hz":3.7438,"floorY":4.175,"ceiling":3.995}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.7718,0,-2.0316],[0.6328,0,-2.0316]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.6198,0,-1.0043],[2.6198,0,0.5252]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.7718,4.175,0],[0.6328,4.175,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.3316,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.6198,0,-2.0316]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.6198,0,1.7322]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.3316,4.175,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.6198,4.175,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
